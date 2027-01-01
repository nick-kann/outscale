import { newYorkDay } from './harbor-tides.js';

// PostHog's public, write-only project token. No SDK, autocapture or session replay.
const token = 'phc_pYSreQZkZtp3VTHrisC2XhYe58wyyHPt4AVTN5rfsxW3';
const endpoint = 'https://us.i.posthog.com/i/v0/e/';
const preference = 'outscale:analytics:v1';
const fields = {
  game_opened: ['progress'],
  challenge_opened: [],
  first_pick: ['recruit'],
  fight_completed: ['fight', 'opponent', 'won'],
  game_completed: ['score', 'wins', 'phases_cleared', 'budget_left', 'opening', 'relic'],
  results_viewed: ['comparison'],
  result_copied: [],
  result_shared: [],
};

// Only fixed labels leave the page. Never forward a referring hostname,
// path, search term, or the value supplied in a campaign link.
// The first tag is the canonical value passed from the picker to either game.
const directories = [
  ['DLES.gg', ['dles.gg'], ['dlesgg']],
  ['DLEs.io', ['dles.io'], ['dlesio']],
  ['Alldle', ['alldle.net'], ['alldle']],
  ['Wordleverse', ['wordleverse.net'], ['wordleverse']],
  ['The DLES', ['dles.aukspot.com'], ['aukspot']],
  ['Dailydles', ['dailydles.com'], ['dailydles']],
  ['Daily Games Hub', ['dailygameshub.com'], ['dailygameshub', 'directory-dailygameshub']],
  ['Daily Games List', ['dailygameslist.com'], ['dailygameslist']],
  ['Daily Web Games', ['dailywebgames.com'], ['dailywebgames']],
  ['Daily Games Atlas', ['dailygamesatlas.com'], ['dailygamesatlas', 'daily-games-atlas']],
  ['Daily Game Hub', ['dailygamehub.com'], ['dailygamehub', 'daily-game-hub']],
  ['Other daily game directory', [], ['daily-directory']],
];
const channels = [
  ...directories,
  ['Email', ['mail.google.com', 'outlook.live.com', 'mail.yahoo.com'], ['email', 'newsletter']],
  ['Reddit', ['reddit.com', 'redd.it', 'redditmedia.com'], ['reddit']],
  ['Google', ['google.com', 'google.co.uk', 'google.ca', 'google.com.au', 'google.de', 'google.fr', 'google.co.in', 'google.co.jp', 'google.com.br', 'google.es', 'google.it', 'google.nl', 'google.co.nz', 'google.com.sg'], ['google']],
  ['Bing', ['bing.com'], ['bing']],
  ['DuckDuckGo', ['duckduckgo.com'], ['duckduckgo', 'ddg']],
  ['X / Twitter', ['x.com', 'twitter.com', 't.co'], ['x', 'twitter']],
  ['Facebook', ['facebook.com', 'fb.me'], ['facebook', 'fb']],
  ['Instagram', ['instagram.com'], ['instagram', 'ig']],
  ['TikTok', ['tiktok.com'], ['tiktok']],
  ['YouTube', ['youtube.com', 'youtu.be'], ['youtube', 'yt']],
  ['Discord', ['discord.com', 'discord.gg'], ['discord']],
  ['Bluesky', ['bsky.app'], ['bluesky', 'bsky']],
  ['WhatsApp', ['whatsapp.com', 'wa.me'], ['whatsapp']],
];

function trafficSource(params, referrer, shared) {
  const tag = params.get('utm_source')?.trim().toLowerCase();
  const campaign = tag && channels.find(([, domains, tags]) => tags.includes(tag) || domains.includes(tag));
  if (campaign) return campaign[0];
  if (referrer) {
    try {
      const url = new URL(referrer);
      if (url.protocol === 'http:' || url.protocol === 'https:') {
        const host = url.hostname.replace(/\.$/, '');
        const matches = domain => host === domain || host.endsWith('.' + domain);
        if (matches('playoutscale.com')) return 'Internal navigation';
        const source = channels.find(([, domains]) => domains.some(matches));
        return source?.[0] ?? 'Other website';
      }
    } catch { /* A missing or unusable referrer is common in apps. */ }
  }
  if (tag) return 'Other campaign';
  return shared ? 'Shared challenge' : 'Direct / unknown';
}

// Keep prior refusals. Retire the old ID and play history without touching saves.
function analyticsStatus(env) {
  try {
    const value = env.localStorage.getItem(preference);
    if (value !== null && value !== 'false') {
      if (!JSON.parse(value)?.id) return 'unavailable';
      env.localStorage.removeItem(preference);
    }
    if (env.navigator.globalPrivacyControl || env.navigator.doNotTrack === '1') return 'blocked';
    return value === 'false' ? 'off' : 'on';
  } catch { return 'unavailable'; }
}

// The picker sends no events. Carry only a recognized directory's fixed tag
// on the two daily links so the next page can distinguish it from an internal visit.
export function attributeDirectoryLinks(env = window) {
  if (env.location.origin !== 'https://playoutscale.com' || analyticsStatus(env) !== 'on') return;
  const source = trafficSource(new URLSearchParams(env.location.search), env.document.referrer);
  const directory = directories.find(([label]) => label === source);
  if (!directory) return;
  const [, , [tag]] = directory;
  for (const link of env.document.querySelectorAll('a.game.draft, a.game.gauntlet')) {
    const url = new URL(link.href);
    if (url.origin !== env.location.origin) continue;
    url.searchParams.set('utm_source', tag);
    link.href = url.href;
  }
}

export function createMetrics({ mode, version, day, boss, shared, progress }, env = window) {
  const params = new URLSearchParams(env.location.search);
  const live = env.location.origin === 'https://playoutscale.com';
  const preview = ['localhost', '127.0.0.1'].includes(env.location.hostname) && params.has('analytics-preview');
  if ((!live && !preview) || params.has('og') || ['mega','doomsday'].includes(params.get('map'))) return;

  const status = () => analyticsStatus(env);

  function setEnabled(enabled) {
    try {
      if (enabled) env.localStorage.removeItem(preference);
      else env.localStorage.setItem(preference, 'false');
      return true;
    } catch { return false; }
  }

  // Deduplicate renders within this page only. Never store analytics IDs or events.
  const seen = new Set();
  function track(event, details = {}) {
    try {
      if (!live || !Object.hasOwn(fields, event) || status() !== 'on') return;
      const marker = event === 'fight_completed' ? event + details.fight : event;
      if (seen.has(marker)) return;
      if (event !== 'result_copied' && event !== 'result_shared') seen.add(marker);
      const properties = {
        mode, version, puzzle_day: day, boss, play_day: newYorkDay(),
        shared_challenge: !!shared, $cookieless_mode: true,
        $process_person_profile: false, $geoip_disable: true,
        // PostHog uses these with the request IP for its daily hash, then strips the UA and IP.
        $host: env.location.hostname, $raw_user_agent: env.navigator.userAgent,
      };
      if (event === 'game_opened' || event === 'first_pick') {
        properties.traffic_source = trafficSource(params, env.document?.referrer, shared);
      }
      for (const field of fields[event]) properties[field] = details[field];
      env.fetch(endpoint, {
        method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error',
        keepalive: true, headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          api_key: token, distinct_id: '$posthog_cookieless', event, properties,
          timestamp: new Date().toISOString(),
        }),
      }).catch(() => {});
    } catch { /* Analytics must never block gameplay or sharing. */ }
  }

  function open() {
    track('game_opened', { progress });
    if (shared) track('challenge_opened');
  }
  return { status, setEnabled, open, track };
}

export function setupAnalytics(config) {
  const metrics = createMetrics(config);
  if (!metrics) return;
  const footer = document.createElement('footer');
  footer.className = 'stats-footer';
  footer.innerHTML = '<button type="button" class="stats-info" aria-haspopup="dialog">Privacy</button>';
  const dialog = document.createElement('dialog');
  dialog.className = 'stats-details';
  dialog.setAttribute('aria-labelledby', 'stats-title');
  dialog.innerHTML = `
    <h2 id="stats-title">Gameplay analytics</h2>
    <p role="status"></p>
    <p>We use PostHog in the US to count games, first picks, fights, scores and shares. We also count how players arrive, using broad labels like Reddit or Google. We don’t send full links, search terms, lineups or recordings.</p>
    <p>PostHog uses your IP address and browser information to estimate daily players, then discards those details. The ID changes daily. We use no analytics cookies or permanent player ID.</p>
    <p>Turning this off stops future gameplay analytics for both games in this browser. We remember your choice separately from your game saves.</p>
    <p><a href="https://posthog.com/privacy" target="_blank" rel="noreferrer">PostHog privacy policy</a></p>
    <div><button type="button" class="stats-info">Close</button><button type="button" class="stats-toggle"></button></div>`;
  const message = dialog.querySelector('[role=status]');
  const toggle = dialog.querySelector('.stats-toggle');
  function update() {
    const state = metrics.status();
    message.textContent = {
      on: 'Cookieless analytics is on.',
      off: 'Gameplay analytics is off.',
      blocked: 'Your browser privacy settings have turned gameplay analytics off.',
      unavailable: 'Gameplay analytics is off because the preference could not be read.',
    }[state];
    toggle.hidden = state === 'blocked' || state === 'unavailable';
    toggle.textContent = state === 'on' ? 'Turn off analytics' : 'Turn on analytics';
  }
  footer.querySelector('button').onclick = () => { update(); dialog.showModal(); };
  dialog.querySelector('.stats-info').onclick = () => dialog.close();
  toggle.onclick = () => {
    if (metrics.setEnabled(metrics.status() === 'off')) update();
    else message.textContent = 'Could not save this choice. Check browser storage settings.';
  };
  document.body.append(footer, dialog);
  window.addEventListener('storage', e => {
    if (dialog.open && (!e.key || e.key === preference)) update();
  });
  metrics.open();
  return metrics;
}
