import { budget, rotation, tidesRules, challenges, createGame, fitRating, rankLabel } from './harbor.js';
import { tidesDraft, newYorkDay } from './harbor-tides.js';
import { playHarbor, outcome } from './harbor-playback.js';
import { copyResultsButton, copyResults } from '../../src/shared/results-copy.js';
import { statIcon } from '../../src/shared/stat-icons.js';

// Match the original stat set's 24px grid and stroke.
const extraIcons = {
  Combat: 'M5 19 18 6m-7 1 4-4h6v6l-4 4m-7-3 4 4m-12 0 8 8M3 21l3-3',
  Intelligence: 'M9 17v-1c0-3-4-4-4-8a7 7 0 0 1 14 0c0 4-4 5-4 8v1H9Zm1 4h4M12 17v-6m-2-2 2 2 2-2',
  Support: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z',
};
function icon(stat) {
  if (stat === 'Skill') stat = 'Combat'; // Legacy challenges use the same sword.
  if (!extraIcons[stat]) return statIcon(stat);
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
    stroke-linejoin="round" aria-hidden="true"><path d="${extraIcons[stat]}"/></svg>`;
}

const statHelp = {
  Power: 'Raw force, like smashing through a barricade.',
  Speed: 'Moving or reacting quickly, like dodging a tentacle as it strikes.',
  Defense: 'Withstanding hits or shielding others, like bracing a ship against a wave.',
  Combat: 'Fighting with weapons or bare hands, like parrying a strike or landing a shot.',
  Skill: 'Precision in a tricky task, like cutting a sailor free without hurting them.',
  Intelligence: 'Solving problems, like figuring out why the lighthouse went dark.',
  Tactics: 'Anticipating an opponent’s moves, like baiting the Kraken into a trap.',
  Support: 'Helping others, like treating wounded sailors or getting them to safety.',
};

const byId = id => document.getElementById(id);
const modal = byId('modal');
const params = new URLSearchParams(location.search);
const challenge = params.get('v') ?? rotation;
const rotating = challenge === rotation;
const day = rotating ? params.get('day') ?? newYorkDay() : null;
const key = 'outscale:prototype:' + challenge + (rotating ? ':' + day : '');
const empty = () => ({ route: 0, picks: [[], [], []] });
const format = n => (n / 10).toFixed(1);

// The briefing, mobile bar and results redraw their buttons as the draft changes.
function setupStatHelp(stats) {
  for (const name of stats) {
    const tip = document.createElement('div');
    tip.id = 'help-' + name;
    tip.className = 'stat-tip';
    tip.setAttribute('role', 'tooltip');
    tip.hidden = true;
    tip.innerHTML = `<b>${icon(name)}${name}</b>${statHelp[name]}`;
    document.body.append(tip);
  }
  let current;
  function hide() {
    if (!current) return;
    current.tip.hidden = true;
    current.button.classList.remove('explaining');
    current = null;
  }
  function show(button, hover = false) {
    hide();
    const tip = byId(button.getAttribute('aria-describedby'));
    const rect = button.getBoundingClientRect();
    button.classList.add('explaining');
    tip.hidden = false;
    const center = rect.left + rect.width / 2;
    const left = Math.max(10, Math.min(center - tip.offsetWidth / 2, document.documentElement.clientWidth - tip.offsetWidth - 10));
    tip.style.left = left + 'px';
    tip.style.top = (rect.top >= tip.offsetHeight + 8 ? rect.top - tip.offsetHeight : rect.bottom) + 'px';
    current = { button, tip, hover };
  }
  document.addEventListener('pointerover', event => {
    const button = event.target.closest('.stat-info');
    if (button && event.pointerType === 'mouse' && button !== current?.button) show(button, true);
  });
  document.addEventListener('pointerout', event => {
    if (!current?.hover || event.pointerType !== 'mouse') return;
    const { button, tip } = current;
    if (!button.contains(event.relatedTarget) && !tip.contains(event.relatedTarget)) hide();
  });
  let usingPointer = false;
  document.addEventListener('pointerdown', () => { usingPointer = true; });
  document.addEventListener('focusin', event => {
    if (!usingPointer && event.target.matches('.stat-info')) show(event.target);
  });
  document.addEventListener('focusout', event => {
    if (event.target === current?.button) hide();
  });
  document.addEventListener('click', event => {
    const button = event.target.closest('.stat-info');
    if (!button || (button === current?.button && !current.hover)) hide();
    else show(button, event.pointerType === 'mouse');
  });
  document.addEventListener('keydown', event => {
    usingPointer = false;
    if (event.key === 'Escape') hide();
  });
  window.addEventListener('scroll', hide);
  window.addEventListener('resize', hide);
}

const frame = (title, body) => `<div class="line"><h2 id="dialog-title">${title}</h2>
  <button class="close" data-close aria-label="Close">×</button></div>${body}`;

function dialog(title, body) {
  byId('content').innerHTML = frame(title, body);
  modal.showModal();
  modal.scrollTop = 0;
}
let timeout;
function notify(message) {
  clearTimeout(timeout);
  byId('notice').textContent = message;
  timeout = setTimeout(() => byId('notice').textContent = '', 2400);
}

async function load(path) {
  const response = await fetch(new URL(path, import.meta.url));
  if (!response.ok) throw Error(path);
  return response.json();
}

async function start() {
  const rules = rotating ? tidesRules : challenges.get(challenge);
  if (!rules) {
    byId('status').hidden = false;
    byId('status').textContent = 'Unknown challenge version. Open the shop without the link to play the current draft.';
    return;
  }
  const [roster, ratings, encounters, calendar] = await Promise.all([
    load(rotating ? 'roster-v6.json' : 'roster.json'), load(rules.ratings), load(rules.encounters),
    rotating ? load('balance/tides-v1.json') : null,
  ]);
  const draft = rotating ? tidesDraft(day, calendar, roster, encounters) :
    { roster, encounter: encounters.find(e => e.id === 'kraken') };
  const { encounter } = draft;
  const game = createGame(draft.roster, ratings, encounter, challenge);
  const bossName = encounter.name ?? 'The Kraken';
  const banner = document.querySelector('.draft-boss-art');
  banner.src = new URL('art/generated/' + encounter.id + '.webp', import.meta.url);
  byId('atmosphere').dataset.boss = encounter.id;
  byId('atmosphere').style.setProperty('--portrait', 'url("' + banner.src + '")');
  document.querySelector('.draft-boss-copy strong').textContent = bossName;
  byId('playback-encounter').textContent = bossName;
  document.title = 'OUTSCALE · ' + bossName;
  if (rotating) {
    const date = new Date(day + 'T12:00:00Z');
    const label = date.toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
    });
    const changeDay = (offset, name, symbol) => {
      const link = document.createElement('a');
      const target = new Date(date.getTime() + offset * 86400000).toISOString().slice(0, 10);
      link.href = '?v=' + rotation + '&day=' + target;
      link.setAttribute('aria-label', name);
      link.textContent = symbol;
      return link;
    };
    const calendarBar = document.querySelector('.draft-intro .eyebrow');
    calendarBar.classList.add('draft-calendar');
    calendarBar.replaceChildren(changeDay(-1, 'Previous draft', '‹'), label, changeDay(1, 'Next draft', '›'));
  }
  setupStatHelp(ratings.stats);
  const { cards } = game;
  for (const card of cards) card.portrait = new URL(card.portrait, import.meta.url).href;
  const shared = params.get('v') === challenge && (!rotating || params.has('day')) && game.decode(params.get('team'));
  let state = empty(), locked = false, active = 0, blind = false;
  try {
    const save = JSON.parse(localStorage.getItem(key));
    if (game.valid(save?.state)) {
      state = save.state;
      locked = Boolean(save.locked && game.cost(state.picks));
    }
  } catch { /* Storage may be unavailable. */ }
  function save() {
    try { localStorage.setItem(key, JSON.stringify({ state, locked })); }
    catch { notify('Local saves unavailable. Keep this tab open.'); }
  }
  const remaining = () => budget - game.cost(state.picks);
  const phase = slot => slot === 0 ? state.route : slot + 1;
  const job = slot => encounter.jobs[phase(slot)];
  const findSlot = i => state.picks.findIndex(row => row.includes(i));
  const thumbnail = i => `<img class="mini" src="${cards[i].portrait}" draggable="false" alt="">`;
  const title = i => blind ? `Card ${i + 1}` : cards[i].name;

  const bar = byId('draft-budget');
  const phone = matchMedia('(max-width: 700px)');
  function placeBar() {
    if (phone.matches) document.body.append(bar);
    else byId('draft').before(bar);
    document.querySelectorAll('[data-drag-card]').forEach(el => el.draggable = !phone.matches);
  }
  placeBar();
  phone.addEventListener('change', placeBar);

  function weights(slot, route = phase(slot), compact = false) {
    const stats = encounter.phases[route];
    const chips = stats.map((n, i) => ({ n, name: ratings.stats[i] })).filter(x => x.n)
      .sort((a, b) => b.n - a.n).map(({ n, name }) => {
        const dots = compact ? '<span></span>'.repeat(n) : '•'.repeat(n);
        return `<li><button type="button" class="stat-info" aria-describedby="help-${name}"
          aria-label="${name}, weight ${n}">${icon(name)}${compact ? '' : `<span>${name}</span>`}
          <span class="stat-weight" aria-hidden="true">${dots}</span>
          </button></li>`;
      }).join('');
    return `<ul class="${compact ? '' : 'phase-stat-hints'}" aria-label="Phase ${slot + 1} stat weights">${chips}</ul>`;
  }

  function renderCards() {
    const order = cards.map(card => card.index);
    const sort = byId('sort').value;
    if (sort === 'alpha') order.sort((a, b) => cards[a].name.localeCompare(cards[b].name));
    else order.sort((a, b) => (cards[a].price - cards[b].price) * (sort === 'low' ? 1 : -1));
    byId('cards').innerHTML = order.map(i => {
      const { id, price, source, portrait } = cards[i];
      const slot = findSlot(i);
      const chosen = slot >= 0;
      const expensive = !chosen && price > remaining();
      const action = chosen ? `✓ Phase ${slot + 1} · Edit` : expensive ? 'Over budget' : '<span aria-hidden="true">+</span> Draft';
      return `<article class="shop-card price-tier ${chosen ? 'chosen' : expensive ? 'expensive' : ''}" data-price="${price}"
          ${chosen || expensive ? '' : `data-drag-card="${i}" draggable="${!phone.matches}"`}>
        <div class="shop-portrait"><img src="${portrait}" alt="" draggable="false"></div>
        <div class="shop-content">
          <div class="shop-title"><h3 class="recruit">${title(i)}</h3>
            <p class="shop-meta">${blind ? '' : source}</p><strong>$${price}</strong>
          </div>
          <button id="card-${id}" class="secondary-button" data-card="${i}" ${expensive ? 'disabled' : ''}>
            ${action}<span class="sr-only"> ${title(i)}</span>
          </button>
        </div>
      </article>`;
    }).join('');
  }

  function openings() {
    const descriptions = encounter.briefs?.slice(0, 2) ?? ['Get the last sailors ashore before the docks collapse.', 'Brace the hulls against the first strike.'];
    return `<div class="draft-approaches" role="group" aria-label="Opening approach">${descriptions.map((text, i) =>
      `<div class="draft-approach">
        <label class="draft-approach-option">
          <input type="radio" id="route-${i}" name="opening" value="${i}" ${state.route === i ? 'checked' : ''}>
          ${encounter.jobs[i]}
        </label>
        <p>${text}</p>${weights(0, i)}
      </div>`).join('')}</div>`;
  }

  function lineup(row, slot) {
    if (!row.length) return '<p class="phase-empty">No characters assigned.</p>';
    return `<ul class="phase-lineup">${row.map(i => `<li>
      <div class="assignment-name" data-drag-card="${i}" draggable="${!phone.matches}">
        ${thumbnail(i)} <b>${title(i)}</b> <small>$${cards[i].price}</small>
      </div>
      <div class="assignment-controls">
        <details class="assignment-move"><summary>Move</summary>
          <div class="assignment-destinations">${state.picks.map((_, to) => to === slot ? '' :
            `<button data-move="${i}" data-to="${to}">Phase ${to + 1}</button>`).join('')}</div>
        </details>
        <button data-move="${i}" data-to="-1">Remove</button>
      </div>
    </li>`).join('')}</ul>`;
  }

  function render() {
    const focus = document.activeElement.id;
    byId('results').hidden = true;
    byId('results').replaceChildren();
    byId('draft').hidden = bar.hidden = byId('jump-to-shop').hidden = false;
    const jobs = [encounter.opening ?? 'Protect the harbor', job(1), job(2)];
    const briefs = encounter.briefs ? ['', ...encounter.briefs.slice(2)] : ['', 'Cut the fleet free without hitting the ships.', 'Draw the Kraken away from the harbor and hold it in open water.'];
    byId('phases').innerHTML = state.picks.map((row, i) =>
      `<article class="draft-mission ${active === i ? 'active' : ''}" data-drop="${i}">
        <span class="phase-label">Phase ${i + 1}</span><h2>${jobs[i]}</h2>
        ${i === 0 ? openings() : `<p>${briefs[i]}</p>${weights(i)}`}
        ${lineup(row, i)}
        <button class="secondary-button phase-select" id="phase-${i}" data-slot="${i}" aria-pressed="${active === i}">
          ${active === i ? 'Drafting here' : 'Draft here'}
        </button>
      </article>`).join('');
    byId('tabs').innerHTML = state.picks.map((row, i) =>
      `<button class="secondary-button" id="tab-${i}" data-slot="${i}" data-drop="${i}" aria-pressed="${active === i}"
        title="${job(i)}" aria-label="Draft into phase ${i + 1}, ${row.length} assigned">
        <span class="phase-tab-label">Phase </span><span class="phase-tab-short">P</span>${i + 1}<span class="phase-tab-count"> · ${row.length}</span></button>`).join('');
    byId('sticky-phase-weights').innerHTML = weights(active, phase(active), true);
    byId('budget').innerHTML = `<span id="balance">$${remaining()}</span><span class="budget-left"> left</span><span class="budget-detail">of $${budget} · ${state.picks.flat().length} drafted</span>`;
    byId('shop-instruction').textContent = 'Drafting for ' + job(active);
    const unfilled = state.picks.filter(row => !row.length).length;
    byId('draft-rule').textContent = unfilled ? `${unfilled} unassigned ${unfilled === 1 ? 'phase scores' : 'phases score'} zero if left empty.` : 'Three phases, up to 15 points each.';
    byId('lock-team').disabled = remaining() === budget;
    byId('names').textContent = blind ? 'Show names' : 'Hide names';
    byId('names').setAttribute('aria-pressed', blind);
    renderCards();
    if (focus) byId(focus)?.focus({ preventScroll: true });
  }

  function place(i, slot) {
    const picks = state.picks.map(row => row.filter(index => i !== index));
    if (slot >= 0) picks[slot].push(i);
    if (!game.valid({ ...state, picks })) return notify(`You need $${cards[i].price - remaining()} more.`);
    state.picks = picks;
    if (slot >= 0) active = slot;
    save();
    render();
    notify(slot < 0 ? `${title(i)} removed` : `${title(i)} → Phase ${slot + 1}`);
  }

  function edit(i) {
    dialog(title(i), `<p>Assigned to ${job(findSlot(i))} · $${cards[i].price}</p>` +
      state.picks.map((_, slot) => slot === findSlot(i) ? '' :
        `<p><button data-move="${i}" data-to="${slot}">Move to ${job(slot)}</button></p>`).join('') +
      `<div class="actions"><button data-move="${i}" data-to="-1">Remove</button><button data-close>Keep here</button></div>`);
  }

  function review() {
    dialog('Lock this lineup?', `<p>$${budget - remaining()} of $${budget} spent. ${remaining() ? 'You can leave money unspent.' : ''}</p>` +
      state.picks.map((row, i) => `<div class="placement"><strong>${i + 1}. ${job(i)}</strong>
        ${row.map(index => `<button data-card="${index}">${thumbnail(index)}${title(index)}</button>`).join('') || '<span class="failed">Empty · 0 points</span>'}</div>`).join('') +
      '<div class="actions"><button data-close>Keep drafting</button><button class="primary" id="confirm">Lock & reveal</button></div>');
  }

  const resultsNode = byId('results');
  const playbackNode = byId('draft-playback');
  let displayedPicks = [];

  function collectible(card) {
    return `<article class="result-card-collectible price-tier printed" data-price="${card.price}" aria-label="${card.name}">
      <div class="shop-portrait result-card-art"><img src="${card.portrait}" alt=""></div>
      <header class="result-card-identity"><div><p>${card.source}</p><h2>${card.name}</h2></div>
        <strong class="result-card-price">$${card.price}</strong></header>
      <dl class="result-card-ratings" aria-label="Character ratings">${ratings.stats.map((name, i) =>
        `<div><dt>${icon(name)}${name}</dt><dd>${card.stats[i]}</dd></div>`).join('')}</dl>
    </article>`;
  }

  function calculation(card, mission, rank, points) {
    const terms = encounter.phases[mission].map((weight, i) => ({
      name: ratings.stats[i], weight, rating: card.stats[i], value: fitRating(card.stats[i]),
    })).filter(term => term.weight).sort((a, b) => b.weight - a.weight);
    const fit = card.fits[mission] / 40;
    const divisor = 8 ** rank;
    const capped = Math.round(fit * 10 / divisor) - points;
    const adjusted = terms.filter(t => t.rating !== t.value).map(t => `${t.name} ${t.rating} → ${t.value}`);
    return `<section class="result-card-phase">
      <p class="result-card-role">${rank ? 'Backup' : 'Lead'} pick</p>
      <h3>${encounter.jobs[mission]}</h3>
      <p class="result-card-points"><strong>+${format(points)}</strong> points added</p>
      <table class="result-card-math">
        <thead><tr><th scope="col">Stat</th><th scope="col">Calculation</th><th scope="col">Subtotal</th></tr></thead>
        <tbody>${terms.map(({ name, value, weight }) =>
          `<tr><th scope="row">${name}</th><td>${value} × <strong class="stat-weight">${weight}</strong> ÷ 2</td><td>${value * weight / 2}</td></tr>`).join('')}</tbody>
        <tfoot><tr><th scope="row" colspan="2">Stat total</th><td>${fit}</td></tr></tfoot>
      </table>
      ${adjusted.length ? `<p>Curved ratings · ${adjusted.join(' · ')}</p>` : ''}
      ${rank ? `<p>Backup share · 1/${divisor}</p>` : ''}
      ${capped ? `<p>Phase cap · −${format(capped)} points</p>` : ''}
    </section>`;
  }

  function toggleCard(button) {
    const open = resultsNode.querySelector('[aria-expanded="true"]');
    if (open) {
      open.setAttribute('aria-expanded', 'false');
      open.removeAttribute('aria-controls');
      byId('result-card').remove();
    }
    if (open === button) return;
    const { card, mission, rank, points } = displayedPicks[button.dataset.pick];
    const panel = document.createElement('div');
    panel.id = 'result-card';
    panel.className = 'result-card';
    panel.innerHTML = collectible(card) + calculation(card, mission, rank, points);
    button.closest('.compare-picks').append(panel);
    button.setAttribute('aria-controls', panel.id);
    button.setAttribute('aria-expanded', 'true');
    if (panel.getBoundingClientRect().bottom > innerHeight) button.scrollIntoView({ block: 'start' });
  }

  function pickButton({ index, points }, rank, mission) {
    const card = cards[index];
    const id = displayedPicks.push({ card, points, rank, mission }) - 1;
    return `<button class="pick result-pick" data-pick="${id}" aria-expanded="false">
      ${thumbnail(index)}${card.name} <b class="pick-points">+${format(points)}</b></button>`;
  }

  function phasePicks(lineup, slot, label) {
    const mission = slot ? slot + 1 : lineup.route;
    const points = lineup.scores[slot];
    const { grade, text } = outcome(points);
    const heading = label ? `<span class="compare-label">${label} <small>${encounter.jobs[mission]}</small></span>` :
      `<h3>${encounter.jobs[mission]}</h3>`;
    return `<div class="draft-phase-result">${heading}
        <span class="mission-outcome ${grade}">${text} <strong>${format(points)}/15</strong></span></div>
      <div class="compare-picks">${weights(slot, mission)}<div class="compare-pick-buttons">
        ${lineup.parts[slot].map((pick, rank) => pickButton(pick, rank, mission)).join('') ||
          '<span class="compare-pick">Unassigned</span>'}</div></div>`;
  }

  function results() {
    playbackNode.hidden = true;
    resultsNode.hidden = false;
    displayedPicks = [];
    const scored = team => ({ ...game.score(team), route: team.route });
    const own = scored(state);
    const rival = shared && scored(shared);
    const { winner, threePhase, best } = game.solve();
    const optimal = scored(winner);
    const top = rankLabel(threePhase, own.total);
    const total = (label, score, style = '') => `<p class="draft-total ${style}"><span>${label}</span>${format(score)} <small>/ ${format(best)}</small></p>`;
    resultsNode.innerHTML = `<header class="draft-result-header">
      <h2 id="draft-result-title" tabindex="-1">Encounter results</h2>${copyResultsButton('share')}</header>
      <div class="draft-score-summary results-score-strip">
        <div class="draft-scores">${total(rival ? 'You' : 'Your score', own.total)}
          ${rival ? total('Them', rival.total, 'rival-total') : ''}</div>
        <div class="draft-score-context">
          <p class="draft-score-caption">Challenge best ${own.total === best ? 'matched' : `<strong>${format(best)}</strong>`}</p>
          <p class="draft-rank"><strong>${top}</strong> of possible three-phase lineups.</p>
        </div>
      </div>
      <ol class="draft-breakdown">${own.parts.map((_, i) => `<li class="results-panel">
        ${rival ? `<h3>Phase ${i + 1}</h3><div class="draft-compare">
          <div class="compare-row">${phasePicks(own, i, 'You')}</div>
          <div class="compare-row">${phasePicks(rival, i, 'Them')}</div></div>` : phasePicks(own, i)}
      </li>`).join('')}</ol>
      <details class="draft-best"><summary>Show the challenge best lineup (spoiler)</summary>
        <div class="draft-compare">${optimal.parts.map((_, i) =>
          `<div class="compare-row">${phasePicks(optimal, i, 'P' + (i + 1))}</div>`).join('')}</div></details>
      <details class="draft-score-rules"><summary>How scoring works</summary>
        <p>Tap a portrait to see the calculation. Each phase clears at 12 and caps at 15. The encounter ceiling is 45. Your score is shown against the best possible lineup for this shop.</p>
        <p>For each stat, multiply the adjusted rating by its weight and divide by two. The lead earns that total. Backups earn one eighth, then one sixty-fourth, and so on. Each contribution rounds to the nearest tenth.</p>
        <p>Rating curve · ${[1,2,3,4,5,6,7].map(n => `${n} → ${fitRating(n)}`).join(' · ')}</p>
        <p>Rank counts lineups that fill all three phases. Each counts once at its better opening, including ties.</p>
      </details>`;
    byId('draft-result-title').focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  function showLocked(justLocked = false) {
    clearTimeout(timeout);
    byId('notice').textContent = '';
    byId('draft').hidden = bar.hidden = byId('jump-to-shop').hidden = byId('status').hidden = true;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!justLocked || reduced) return results();
    resultsNode.hidden = true;
    playbackNode.hidden = false;
    byId('playback-title').focus({ preventScroll: true });
    const { scores, parts } = game.score(state);
    playHarbor(playbackNode, parts.map((row, slot) => ({
      name: job(slot), mission: phase(slot), points: scores[slot], crew: row.map(p => cards[p.index]),
    })), results, encounter.id);
  }

  async function share() {
    const { scores, total } = game.score(state);
    const url = new URL('./', location.href);
    url.search = '?v=' + challenge + (rotating ? '&day=' + day : '') + '&team=' + game.encode(state);
    const { best, threePhase } = game.solve();
    const top = rankLabel(threePhase, total);
    const result = `OUTSCALE · ${bossName}\n${scores.map(n => n >= 120 ? '🟩' : n >= 80 ? '🟨' : '🟥').join('')} ${format(total)}/${format(best)} challenge best · ${top} of three-phase lineups\n${url}`;
    if (!await copyResults(byId('share'), result)) {
      dialog('Copy your result', '<textarea readonly aria-label="Your result" rows="5"></textarea>');
      const field = modal.querySelector('textarea');
      field.value = result;
      field.select();
    }
  }

  // The sticky tabs remain drop targets when the phase panels scroll off screen.
  let dragging = null;
  const shop = byId('shop-section');
  function clearDrag() {
    dragging = null;
    delete shop.dataset.drop;
    document.querySelectorAll('.can-drop,.drop-target,.dragging-card').forEach(node =>
      node.classList.remove('can-drop', 'drop-target', 'dragging-card'));
  }
  document.addEventListener('dragstart', event => {
    const source = event.target.closest('[data-drag-card]');
    if (!source || phone.matches || locked) return;
    dragging = Number(source.dataset.dragCard);
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', title(dragging));
    source.classList.add('dragging-card');
    if (findSlot(dragging) >= 0) shop.dataset.drop = '-1';
    document.querySelectorAll('[data-drop]').forEach(node => node.classList.add('can-drop'));
  });
  document.addEventListener('dragover', event => {
    if (dragging === null) return;
    const target = event.target.closest('[data-drop]');
    document.querySelector('.drop-target')?.classList.remove('drop-target');
    if (!target) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    target.classList.add('drop-target');
  });
  document.addEventListener('dragend', clearDrag);
  document.addEventListener('drop', event => {
    if (dragging === null) return;
    const target = event.target.closest('[data-drop]');
    const index = dragging;
    clearDrag();
    event.preventDefault();
    if (target) place(index, Number(target.dataset.drop));
  });
  byId('phases').addEventListener('change', event => {
    if (event.target.name !== 'opening') return;
    state.route = Number(event.target.value);
    active = 0;
    save();
    render();
  });
  byId('cards').addEventListener('click', event => {
    if (!event.target.closest('button')) event.target.closest('.shop-card')?.querySelector('button').click();
  });

  byId('sort').onchange = renderCards;
  byId('names').onclick = () => { blind = !blind; render(); };
  byId('lock-team').onclick = review;
  byId('guide').onclick = () => dialog('How to play', `
    <p>Choose an opening, select a phase, then tap a recruit to assign them. Tap them again to move or remove them.</p>
    <p>Split $${budget} across three phases. You can leave money unspent. Each recruit can serve once.</p>
    <p>Hover over a stat or tap its icon to see what it means. More gold dots give it more weight. Recruit ratings stay hidden until you lock in.</p>
    <p>Your strongest match leads. The next recruit adds one eighth of their usual score, then one sixty-fourth. A phase clears at 12 and caps at 15. Score 8 for a partial success.</p>
    <p>Try to clear all three phases and get as close to 45 as possible.</p>
    <div class="actions"><button data-close>Got it</button></div>`);
  document.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const data = button.dataset;
    if ('close' in data) return modal.close();
    if (locked) {
      if ('pick' in data) return toggleCard(button);
      if (button.id === 'share') return share();
      return;
    }
    if ('slot' in data) {
      active = Number(data.slot);
      save();
      render();
    } else if ('card' in data) {
      const index = Number(data.card);
      if (findSlot(index) < 0) place(index, active);
      else edit(index);
    } else if ('move' in data) {
      modal.close();
      place(Number(data.move), Number(data.to));
    } else if (button.id === 'confirm') {
      modal.close();
      locked = true;
      save();
      showLocked(true);
    }
  });
  byId('status').hidden = !shared && !params.has('team');
  byId('status').textContent = shared ? 'Challenge accepted. Lock your lineup to compare scores.' : 'Invalid challenge link. Showing your own draft.';
  if (locked) showLocked();
  else render();
}

start().catch(error => {
  console.error(error);
  byId('status').hidden = false;
  byId('status').innerHTML = 'Unable to load this encounter. <a href="./">Open today’s draft</a>';
});
