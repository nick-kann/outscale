import { newYorkDay } from './harbor-tides.js';

// PostHog's public, write-only project token. No SDK, autocapture or session replay.
const token = 'phc_pYSreQZkZtp3VTHrisC2XhYe58wyyHPt4AVTN5rfsxW3';
const endpoint = 'https://us.i.posthog.com/i/v0/e/';
const preference = 'outscale:analytics:v1';
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const fields = {
  game_opened: ['progress'],
  challenge_opened: [],
  first_pick: ['recruit'],
  fight_completed: ['fight', 'opponent', 'won'],
  game_completed: ['score', 'wins', 'phases_cleared', 'budget_left', 'opening', 'relic'],
  results_viewed: ['comparison'],
  result_copied: ['invitation_id'],
  result_shared: ['invitation_id'],
};

export function createMetrics({ mode, version, day, boss, shared, progress }, env = window) {
  const key = [mode, version, day].join('/');
  const params = new URLSearchParams(env.location.search);
  const incoming = shared && params.get('invite');
  const live = env.location.origin === 'https://playoutscale.com';
  const preview = ['localhost', '127.0.0.1'].includes(env.location.hostname) && params.has('analytics-preview');
  if ((!live && !preview) || params.has('og') || ['mega','doomsday'].includes(params.get('map'))) return;

  function read() {
    try {
      const value = JSON.parse(env.localStorage.getItem(preference));
      if (value === false) return false;
      if (uuid.test(value?.id) && Array.isArray(value.games)) return value;
    } catch { /* A blocked store always leaves tracking off. */ }
    return null;
  }

  // Read consent again for every action, including after another tab opts out.
  function track(event, details = {}) {
    try {
      const player = read();
      if (!player || !Object.hasOwn(fields, event)) return;
      let game = player.games.find(entry => entry.key === key);
      if (!game) {
        game = { key, seen: [], first_game: !player.games.length && progress === 'new' };
        player.games = [...player.games.slice(-59), game];
      }
      if (uuid.test(incoming) && !game.invite && !game.seen.includes('first_pick') && progress === 'new') {
        game.invite = incoming;
      }
      const exporting = event === 'result_copied' || event === 'result_shared';
      const marker = event === 'fight_completed' ? event + details.fight : event;
      if (!exporting && game.seen.includes(marker)) return;
      if (!exporting) game.seen.push(marker);
      env.localStorage.setItem(preference, JSON.stringify(player));
      const properties = {
        mode, version, puzzle_day: day, boss, play_day: newYorkDay(),
        first_game: game.first_game, shared_challenge: !!shared || !!game.invite,
        $process_person_profile: false, $geoip_disable: true,
      };
      if (game.invite) properties.referred_by = game.invite;
      for (const field of fields[event]) properties[field] = details[field];
      if (!live) return;
      // Discard failures. Gameplay and sharing never wait for the network.
      env.fetch(endpoint, {
        method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error',
        keepalive: true, headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ api_key: token, distinct_id: player.id, event, properties }),
      }).catch(() => {});
    } catch { /* Analytics is optional, including when storage fills up. */ }
  }

  function open() {
    track('game_opened', { progress });
    if (shared) track('challenge_opened');
  }

  function choose(allow) {
    try {
      const value = allow ? read() || { id: env.crypto.randomUUID(), games: [] } : false;
      env.localStorage.setItem(preference, JSON.stringify(value));
      if (allow) open();
      return true;
    } catch { return false; }
  }

  function invite(url) {
    try {
      const player = read();
      if (!player) return;
      const id = env.crypto.randomUUID();
      url.searchParams.set('invite', id);
      return method => {
        if (read()?.id === player.id) track(method, { invitation_id: id });
      };
    } catch { /* Preserve the original link if analytics is unavailable. */ }
  }
  return { read, choose, open, track, invite };
}

export function setupAnalytics(config) {
  const metrics = createMetrics(config);
  if (!metrics) return;
  const prompt = document.createElement('aside');
  prompt.className = 'stats-choice';
  prompt.setAttribute('aria-label', 'Optional gameplay analytics');
  const buttons = '<button type="button" data-choice="no">No thanks</button><button type="button" data-choice="yes">Allow</button>';
  prompt.innerHTML = '<span>Share gameplay stats with PostHog to improve OUTSCALE?</span><div><button type="button" class="stats-info">Details</button>' + buttons + '</div>';
  const footer = document.createElement('footer');
  footer.className = 'stats-footer';
  footer.innerHTML = '<button type="button" class="stats-info">Privacy settings</button>';
  const dialog = document.createElement('dialog');
  dialog.className = 'stats-details';
  dialog.setAttribute('aria-labelledby', 'stats-title');
  dialog.innerHTML = `
    <h2 id="stats-title">Gameplay analytics</h2>
    <p role="status"></p>
    <p>If you allow analytics, we store a random ID in this browser to see how often players return. We send PostHog in the US your game mode, puzzle date, version, boss, first recruit, progress, scores, relic and sharing actions.</p>
    <p>Shared links can include a random invitation code so we can count completed challenges. We don’t send full links, lineups, contacts or recordings. PostHog discards IP addresses.</p>
    <p>Turning analytics off removes the ID and stops future tracking in both games. Previous events stay in PostHog. Your saves and ability to share stay the same.</p>
    <p><a href="https://posthog.com/privacy" target="_blank" rel="noreferrer">PostHog privacy policy</a></p>
    <div><button type="button" class="stats-info">Close</button>${buttons}</div>`;
  function update() {
    const choice = metrics.read();
    prompt.hidden = choice !== null;
    dialog.querySelector('[role=status]').textContent = 'Analytics is ' + (choice ? 'on' : 'off') + ' in this browser.';
    dialog.querySelector('[data-choice=no]').textContent = choice ? 'Turn off' : 'No thanks';
    dialog.querySelector('[data-choice=yes]').hidden = !!choice;
  }
  function handle(e) {
    const button = e.target.closest('button');
    if (!button) return;
    if (!button.dataset.choice) {
      if (dialog.open) dialog.close();
      else { update(); dialog.showModal(); }
      return;
    }
    if (!metrics.choose(button.dataset.choice === 'yes')) {
      if (!dialog.open) dialog.showModal();
      dialog.querySelector('[role=status]').textContent = 'Could not save this choice. Check browser storage settings.';
      return;
    }
    if (dialog.open) dialog.close();
    update();
  }
  for (const element of [prompt, footer, dialog]) element.onclick = handle;
  update();
  document.querySelector('.site-header').after(prompt);
  document.body.append(footer, dialog);
  window.addEventListener('storage', e => {
    if (!e.key || e.key === preference) update();
  });
  metrics.open();
  return metrics;
}
