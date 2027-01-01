import { accent, flyCard, takeCard } from './card-motion.js?v=2';
import { loadShopFaces, portraitSources } from './images.js';
import { cardTap } from './sounds.js';
import { rotation, expandedCalendars, tideCalendars, tidesRules, expansionRules, challenges, createGame, fitRating } from './harbor.js?v=relics-6';
import { estimates, performanceRank, distribution, rankGuide } from './estimates/index.js?v=5';
import { tidesDraft, newYorkDay, dayLabel } from './harbor-tides.js';
import { playHarbor, outcome, prepareBattle } from './harbor-playback.js?v=92';
import { watchDaily } from './brand/daily.js';
import { gameTheme, mountHeader } from './brand/theme.js?v=2';
import { challengeLabel, resultButtons, resultTitle, resultRankLine, shareResults } from './results-share.js?v=6';
import { statIcon as icon } from '../src/shared/stat-icons.js';

const byId = id => document.getElementById(id);
const modal = byId('modal');
const params = new URLSearchParams(location.search);
const challenge = params.get('v') ?? rotation;
const practice = ['relics-1', 'relics-2', 'relics-3'].includes(challenge);
const expanded = expandedCalendars.has(challenge);
const withRelics = expanded || practice || challenge === 'relics-4';
const rotating = withRelics || tideCalendars.has(challenge);
const day = rotating ? params.get('day') ?? (challenge === 'relics-1' ? '2027-01-12' : newYorkDay()) : null;
const key = 'outscale:prototype:' + challenge + (rotating ? ':' + day : '');
const empty = () => ({ route: 0, picks: [[], [], []] });
const format = n => (n / 10).toFixed(1);

// Keep the full source on the revealed card. Use short labels in the shop
// so one long attribution cannot stretch every card in its row.
const shopSources = {
  pigs: 'Three Little Pigs', wolf: 'Three Little Pigs', snowqueen: 'Andersen', mermaid: 'Andersen',
  sandman: 'Andersen', david: '1 Samuel 17', shere: 'Kipling', mowgli: 'Kipling', bunyan: 'Folk hero',
  helsing: 'Stoker', reaper: 'Folklore', michael: 'Revelation 12', tinker: 'Barrie', billy: 'Wild West',
  leonidas: 'Spartan king', minotaur: 'Greek myth', perseus: 'Greek myth', hermes: 'Greek myth',
  hannibal: 'Carthage', tin: 'Baum', witch: 'Baum', dorothy: 'Baum', houdini: 'Escape artist',
  bigfoot: 'Folklore', cleopatra: 'Egyptian queen', mummy: 'Conan Doyle',
  einstein: 'Physicist', tortoise: 'Aesop', aladdin: 'Arabian Nights', alexander: 'Macedon',
  ahab: 'Moby-Dick', spartacus: 'Gladiator', toothfairy: 'Folklore', jekyll: 'Stevenson',
  gilgamesh: 'King of Uruk', frost: 'Folklore', werewolf: 'Ovid', apollo: 'Greek myth',
  baba: 'Slavic folklore', heimdall: 'Norse myth', genie: 'Arabian Nights',
};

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
  const { layout, useAstrolabe, gameLink } = gameTheme();
  // Keep the rollback path independent of the optional presentation module.
  const chartModule = rotating && !practice && useAstrolabe
    ? import('./brand/astrolabe.js?v=3').catch(error => { console.warn('Using classic Team Draft', error); })
    : null;
  const rules = expanded ? expansionRules : rotating ? tidesRules : challenges.get(challenge);
  if (!rules) {
    byId('status').hidden = false;
    byId('status').textContent = 'Unknown challenge version. Open the shop without the link to play the current draft.';
    return;
  }
  const calendarPath = expanded ? expandedCalendars.get(challenge) :
    challenge === 'relics-4' ? 'balance/relics-v4.json' :
    challenge === 'relics-3' ? 'balance/relics-v3.json' :
    challenge === 'relics-2' ? 'balance/relics-v2.json' :
    tideCalendars.get(practice ? 'tides-2' : challenge);
  const [roster, ratings, encounters, calendar, trial, counts] = await Promise.all([
    load(expanded ? 'roster-v8.json' : rotating ? 'roster-v6.json' : 'roster.json'), load(rules.ratings), load(rules.encounters),
    rotating ? load(calendarPath) : null,
    withRelics ? import('./relics/trial.js?v=8') : null,
    estimates(challenge, day),
  ]);
  const draft = rotating ? tidesDraft(day, calendar, roster, encounters) :
    { roster, encounter: encounters.find(e => e.id === 'kraken') };
  const { encounter } = draft;
  const chartView = await chartModule;
  const game = trial ? trial.relicGame(draft, ratings, challenge, calendar, day) :
    createGame(draft.roster, ratings, encounter, challenge);
  byId('draft-limit').textContent = '$' + game.budget;
  const bossName = encounter.name ?? 'The Kraken';
  const banner = document.querySelector('.draft-boss-art');
  banner.src = new URL('art/generated/' + encounter.id + '.webp', import.meta.url);
  byId('atmosphere').dataset.boss = encounter.id;
  byId('atmosphere').style.setProperty('--portrait', 'url("' + banner.src + '")');
  document.querySelector('.draft-boss-copy strong').textContent = bossName;
  byId('playback-encounter').textContent = bossName;
  if (rotating) {
    document.querySelector('.draft-intro .eyebrow').textContent = dayLabel(day);
  }
  const { cards, budget } = game;
  for (const card of cards) card.portrait = new URL(card.portrait, import.meta.url).href;
  const shared = !practice && params.get('v') === challenge && (!rotating || params.has('day')) && game.decode(params.get('team'));
  let state = empty(), locked = false, active = 0;
  if (rotating && !practice) watchDaily(day, 'Team Draft', gameLink('./team-draft'));
  let stored = null;
  try {
    if (!practice) stored = localStorage.getItem(key);
    const save = JSON.parse(stored);
    if (game.valid(save?.state)) {
      state = save.state;
      locked = save.locked === true && game.cost(state.picks) > 0;
      if ([0, 1, 2].includes(save.active)) active = save.active;
    }
  } catch { /* Storage may be unavailable. */ }
  let metrics;
  let hasPicked = state.picks.some(row => row.length);
  if (!practice) import('./analytics.js?v=4').then(({ setupAnalytics }) => {
    metrics = setupAnalytics({
      mode: 'draft', version: challenge, day, boss: encounter.id, shared: !!shared,
      progress: locked ? 'finished' : hasPicked ? 'resumed' : 'new',
    });
    if (locked) metrics?.track('results_viewed', { comparison: !!shared });
  }).catch(() => {});
  // A challenge and the daily draft can be open in different tabs. Restore
  // the latest snapshot before a stale tab can overwrite a newer lineup.
  function syncDraft() {
    if (practice) return true;
    const current = localStorage.getItem(key);
    if (stored === current) return true;
    const latest = JSON.parse(current);
    if (!game.valid(latest?.state)) return true;
    stored = current;
    // Relic controls retain a reference to state.
    Object.assign(state, { purchase:null }, latest.state);
    active = [0, 1, 2].includes(latest.active) ? latest.active : 0;
    locked = latest.locked === true && game.cost(state.picks) > 0;
    hasPicked ||= game.cost(state.picks) > 0;
    modal.close();
    if (locked) showLocked();
    else render();
    notify('Updated from another tab');
    return false;
  }
  function refreshDraft() {
    if (locked) return;
    try { syncDraft(); } catch { /* Local storage may be unavailable. */ }
  }
  window.addEventListener('storage', event => { if (event.key === key) refreshDraft(); });
  window.addEventListener('pageshow', refreshDraft);
  function save() {
    if (practice) return true;
    try {
      if (!syncDraft()) return false;
      const next = JSON.stringify({ state, locked, active });
      localStorage.setItem(key, next);
      stored = next;
    } catch { notify('Local saves unavailable. Keep this tab open.'); }
    return true;
  }
  const shelf = trial?.mountRelics(game, state, day, challenge, dialog, () => {
    if (!save()) return;
    render();
  });
  const remaining = () => budget - game.cost(state.picks) - (withRelics ? game.price(state) : 0);
  const phase = slot => slot === 0 ? state.route : slot + 1;
  const job = slot => encounter.jobs[phase(slot)];
  const findSlot = i => state.picks.findIndex(row => row.includes(i));
  function thumbnail(i) {
    // Reuse the exact face already downloaded for the grid, including for the return flight.
    const face = byId('card-' + cards[i].id)?.closest('.shop-card').querySelector('img');
    const src = face?.currentSrc || cards[i].portrait;
    const sources = face?.currentSrc ? '' : portraitSources(src, '48px');
    return `<img class="mini" ${sources} src="${src}" draggable="false" alt="">`;
  }
  const title = i => cards[i].name;

  const bar = byId('draft-budget');
  if (chartView) {
    mountHeader(dayLabel(day), challengeLabel(day), layout);
    const boss = encounters.find(b => b.id === encounter.id);
    chartView.setPhaseArt(encounter, boss.middles.findIndex(m => m.name === job(1)));
  }
  const revised = chartView && layout === 'revised';
  const chart = !locked && chartView?.mountAstrolabe({ encounter, thumbnail, weights, lineup, revised });
  const phone = matchMedia(chart ? '(max-width: 940px)' : '(max-width: 700px)');
  const phaseControl = slot => byId((chart && !phone.matches ? 'phase-' : 'tab-') + slot);
  function placeBar() {
    if (phone.matches) document.body.append(bar);
    else if (chart) document.querySelector('.draft-briefing').append(bar);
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
        return `<li aria-label="${name}, weight ${n}">${icon(name)}${compact ? '' : `<span>${name}</span>`}
          <span class="stat-weight" aria-hidden="true">${dots}</span></li>`;
      }).join('');
    return `<ul class="${compact ? '' : 'phase-stat-hints'}" aria-label="Phase ${slot + 1} stat weights">${chips}</ul>`;
  }

  // Build each face once. Picking and changing phases only update its controls.
  const grid = byId('cards');
  let tiles, sortedBy;
  function renderCards() {
    if (!tiles) {
      grid.innerHTML = cards.map(({ id, price, source }, i) => `
        <article class="shop-card price-tier" data-price="${price}">
          <div class="shop-portrait">
            <img data-face="${i}" loading="lazy" decoding="async" sizes="auto, (max-width: 700px) 33vw, 220px"
              alt="" draggable="false">
            <span class="assigned-phase" hidden></span>
          </div>
          <div class="shop-content">
            <div class="shop-title"><h3 class="recruit">${title(i)}</h3>
              <p class="shop-meta">${shopSources[id] ?? source}</p><strong>$${price}</strong>
            </div>
            <button id="card-${id}" class="secondary-button" data-card="${i}"></button>
          </div>
        </article>`).join('');
      tiles = Array.from(grid.children);
      loadShopFaces(tiles, cards);
    }
    const sort = byId('sort').querySelector(':checked').value;
    if (sort !== sortedBy) {
      const order = cards.map(card => card.index);
      if (sort === 'alpha') order.sort((a, b) => cards[a].name.localeCompare(cards[b].name));
      else order.sort((a, b) => (cards[a].price - cards[b].price) * (sort === 'low' ? 1 : -1));
      grid.replaceChildren(...order.map(i => tiles[i]));
      sortedBy = sort;
    }
    const balance = remaining();
    tiles.forEach((tile, i) => {
      const slot = findSlot(i);
      const chosen = slot >= 0;
      const expensive = !chosen && cards[i].price > balance;
      const action = chosen
        ? (slot === active ? 'Remove' : `Move to P${active + 1}`)
        : expensive ? 'Over budget' : 'Draft';
      const button = tile.querySelector('button');
      const badge = tile.querySelector('.assigned-phase');
      const label = chosen ? '✓ Phase ' + (slot + 1) : '';
      if (badge.textContent !== label) {
        badge.hidden = !chosen;
        badge.textContent = label;
      }
      if (button.dataset.action === action) return;
      button.dataset.action = action;
      button.disabled = expensive;
      const plus = action === 'Draft' ? '<span aria-hidden="true">+</span> ' : '';
      button.innerHTML = plus + action + `<span class="sr-only"> ${title(i)}</span>`;
      tile.classList.toggle('chosen', chosen);
      tile.classList.toggle('expensive', expensive);
      if (chosen || expensive) {
        delete tile.dataset.dragCard;
        tile.removeAttribute('draggable');
      } else {
        tile.dataset.dragCard = i;
        tile.draggable = !phone.matches;
      }
    });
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

  function renderClassic() {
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
  }

  function render() {
    const focus = document.activeElement.id;
    byId('results').hidden = true;
    byId('results').replaceChildren();
    byId('draft').hidden = bar.hidden = byId('jump-to-shop').hidden = false;
    if (chart) chart.render(state, active);
    else renderClassic();
    byId('sticky-phase-weights').innerHTML = weights(active, phase(active), true);
    byId('budget').innerHTML = `<span id="balance">$${remaining()}</span><span class="budget-left"> left</span><span class="budget-detail">of $${budget} · ${state.picks.flat().length} drafted</span>`;
    if (revised) {
      byId('shop-instruction').innerHTML = `<span>Draft to</span> <b>Phase ${active + 1}</b> · ${job(active)}`;
    } else byId('shop-instruction').textContent = 'Drafting for ' + job(active);
    byId('active-mission').textContent = 'Phase ' + (active + 1) + ' · ' + job(active);
    const fleece = withRelics && state.purchase && game.catalog[state.purchase.item].id === 'fleece'
      && state.picks[active].includes(state.purchase.wearer);
    const backup = 'Best match leads. First backup adds <strong>' + (fleece ? '¼' : '⅛') + '</strong> of its score.';
    const nextEmpty = [1, 2].map(offset => (active + offset) % 3).find(slot => !state.picks[slot].length);
    byId('draft-hint').innerHTML = state.picks[active].length && nextEmpty !== undefined
      ? `<span>${backup}</span><button type="button" class="secondary-button" id="next-empty" data-slot="${nextEmpty}"
          aria-label="Draft into empty phase ${nextEmpty + 1}">Go to P${nextEmpty + 1} →</button>`
      : '<strong>Tap a card to draft.</strong> Ratings appear at lock-in. ' +
        (revised && !state.picks.some(row => row.length) ? `<span class="backup-hint">${backup}</span>` : backup);
    const unfilled = state.picks.filter(row => !row.length).length;
    byId('draft-rule').textContent = unfilled ? `${unfilled} unassigned ${unfilled === 1 ? 'phase scores' : 'phases score'} zero if left empty.` : 'Three phases, up to 15 points each.';
    byId('lock-team').disabled = remaining() === budget;
    shelf?.refresh();
    renderCards();
    if (focus) byId(focus)?.focus({ preventScroll: true });
  }

  function place(i, slot) {
    const picks = state.picks.map(row => row.filter(index => i !== index));
    if (slot >= 0) picks[slot].push(i);
    // A change of crew can invalidate a solo or backup relic. Refund it before checking the budget.
    const purchase = withRelics && state.purchase && !game.eligible(state.purchase.item, picks, state.purchase.wearer)
      ? null : state.purchase;
    if (!game.valid({ ...state, picks, purchase })) return notify(`You need $${cards[i].price - remaining()} more.`);
    const previous = findSlot(i);
    const newPick = slot >= 0 && previous < 0;
    const assigned = () => document.querySelector(`.assignment-name[data-drag-card="${i}"] .mini`);
    const portrait = () => byId('card-' + cards[i].id).closest('.shop-card').querySelector('img');
    // Reverse the trip to the sticky phase tab when the lineup is offscreen.
    let card = takeCard(assigned());
    if (!card && slot >= 0) card = takeCard(portrait());
    if (!card && slot < 0 && phone.matches && previous >= 0) {
      card = takeCard(portrait(), byId('tab-' + previous));
    }
    if (withRelics) state.purchase = purchase;
    state.picks = picks;
    if (slot >= 0) active = slot;
    if (!save()) return;
    if (newPick && !hasPicked) {
      hasPicked = true;
      metrics?.track('first_pick', { recruit: cards[i].id });
    }
    render();
    let landing = 0;
    if (card) {
      const target = slot < 0 ? portrait() : assigned();
      const box = target.getBoundingClientRect();
      const sticky = bar.getBoundingClientRect();
      const inView = box.height && box.top >= 0 && box.bottom <= innerHeight &&
        (box.bottom <= sticky.top || box.top >= sticky.bottom);
      landing = flyCard(card, inView ? target : slot >= 0 ? phaseControl(slot) : null);
    }
    if (newPick) {
      cardTap(landing);
      prepareBattle(encounter.id, picks.flat().map(index => cards[index]));
    }
    accent(byId('balance'));
    notify(slot < 0 ? `${title(i)} removed` : `${title(i)} → Phase ${slot + 1}`);
  }

  function review() {
    // Also cover saved lineups that went straight to review.
    prepareBattle(encounter.id, state.picks.flat().map(index => cards[index]));
    dialog('Lock this lineup?', `<p>$${budget - remaining()} of $${budget} spent. ${remaining() ? 'You can leave money unspent.' : ''}</p>` +
      state.picks.map((row, i) => `<div class="placement"><strong>${i + 1}. ${job(i)}</strong>
        ${row.map(index => `<button data-review="${index}" aria-label="Edit ${title(index)} in phase ${i + 1}">${thumbnail(index)}${title(index)}</button>`).join('') || '<span class="failed">Empty · 0 points</span>'}</div>`).join('') +
      (state.picks.some(row => row.length > 1) ? '<p>Best match leads. The first backup adds ⅛ of its score' +
        (state.purchase && game.catalog[state.purchase.item].id === 'fleece' ? ' (¼ in the Golden Fleece phase)' : '') + '.</p>' : '') +
      (withRelics && state.purchase ? `<p>${shelf.summary()}</p>` : '') +
      '<div class="actions"><button data-close>Keep drafting</button><button class="primary" id="confirm">Lock & reveal</button></div>');
  }

  const resultsNode = byId('results');
  const playbackNode = byId('draft-playback');
  let displayedPicks = [];

  function collectible(card, detail, relic) {
    return `<article class="result-card-collectible price-tier printed" data-price="${card.price}" aria-label="${card.name}">
      <div class="shop-portrait result-card-art"><img src="${card.portrait}" alt=""></div>
      <header class="result-card-identity"><div><p>${card.source}</p><h2>${card.name}</h2></div>
        <strong class="result-card-price">$${card.price}</strong></header>
      ${relic ? `<div class="result-relic ${relic.id}">
        ${trial.illustration(relic.id)}
        <span><strong>${relic.name}</strong>${relic.effect}</span>
        <span class="relic-delta"><strong>${relic.delta}</strong>phase pts</span>
      </div>` : ''}
      <dl class="result-card-ratings" aria-label="Character ratings">${ratings.stats.map((name, i) =>
        `<div><dt>${icon(name)}${name}</dt><dd>${card.stats[i]}</dd></div>`).join('')}</dl>
      ${detail}
    </article>`;
  }

  function statTerms(card, mission) {
    return encounter.phases[mission].map((weight, i) => ({
      name: ratings.stats[i], weight, rating: card.stats[i], value: fitRating(card.stats[i]),
    })).filter(term => term.weight).sort((a, b) => b.weight - a.weight);
  }

  function calculation(card, mission, rank, points, divisor = 8 ** rank) {
    const terms = statTerms(card, mission);
    const fit = card.fits[mission] / 40;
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

  const pickDetail = byId('pick-detail');
  pickDetail.onclick = event => {
    if (event.target === pickDetail) pickDetail.close();
  };

  function showPick(button) {
    const { card, mission, rank, points, divisor, relic } = displayedPicks[button.dataset.pick];
    byId('pick-content').innerHTML = collectible(card, calculation(card, mission, rank, points, divisor), relic);
    pickDetail.setAttribute('aria-label', card.name);
    // Safari can leave focus on <main> after a tap. Give the dialog the right return target.
    button.focus({ preventScroll: true });
    pickDetail.showModal();
    pickDetail.scrollTop = 0;
  }

  function resultCrew(lineup, slot, mission) {
    const group = lineup.parts[slot];
    const faces = [], names = [];
    for (const [rank, pick] of group.entries()) {
      const { index, points, card = cards[index], relic } = pick;
      const id = displayedPicks.push({ ...pick, card, rank, mission }) - 1;
      const controls = `data-pick="${id}" aria-haspopup="dialog" aria-controls="pick-detail" title="View stats for ${card.name}"`;
      const badge = relic ? `<span class="pick-relic ${relic.id}" title="${relic.name} · ${relic.effect} · ${relic.delta} phase points">
        ${trial.illustration(relic.id)}</span>` : '';
      faces.push(`<button class="tally-face price-tier" data-price="${card.price}" ${controls}
        aria-label="View stats for ${card.name}${relic ? ' with ' + relic.name : ''}">${thumbnail(index)}${badge}</button>`);
      names.push(`<button class="tally-name" ${controls}><span>${card.name}</span>${group.length > 1 ? `<b>+${format(points)}</b>` : ''}</button>`);
    }
    return {
      faces: faces.length ? `<div class="tally-faces">${faces.join('')}</div>` : '',
      names: names.join('') || '<span class="unassigned">Unassigned</span>',
    };
  }

  function soloPhase(lineup, slot) {
    const mission = slot ? slot + 1 : lineup.route;
    const { faces, names } = resultCrew(lineup, slot, mission);
    const points = lineup.scores[slot];
    const { grade, text } = outcome(points);
    return `<li class="tally-row">${faces}
      <div class="tally-info">
        <div class="tally-stage ${grade}"><span>Phase ${slot + 1}</span> · ${text}</div>
        <h2>${encounter.jobs[mission]}</h2>${names}
      </div>
      <div class="phase-total">${format(points)}<small>/15</small>${grade === 'clear' ? '' : '<span class="clear-at">Clear at 12</span>'}</div>
      ${weights(slot, mission)}</li>`;
  }

  function comparisonPhase(own, rival, slot) {
    const split = !slot && own.route !== rival.route;
    const heading = mission => `<div class="match-mission">
      <h2><span>0${slot + 1}</span>${encounter.jobs[mission]}</h2>${weights(slot, mission)}</div>`;
    function side(team, other, label) {
      const mission = slot ? slot + 1 : team.route;
      const { faces, names } = resultCrew(team, slot, mission);
      const points = team.scores[slot];
      return `<div class="match-side${points > other.scores[slot] ? ' winner' : ''}">
        ${faces}<div class="tally-info"><div class="tally-stage">${label}</div>
        <div class="phase-total">${format(points)}<small>/15</small></div>${names}</div></div>`;
    }
    // Players can take different openings. Keep each mission's weights above its team.
    return `<li class="tally-match${split ? ' split' : ''}">
      ${split ? heading(own.route) + heading(rival.route) : heading(slot ? slot + 1 : own.route)}
      ${side(own, rival, 'You')}${side(rival, own, 'Them')}</li>`;
  }

  function scoreBanner(own, rival, best, top) {
    const margin = rival && own.total - rival.total;
    const verdict = !margin ? 'Tie' : `You ${margin > 0 ? 'won' : 'lost'} by ${format(Math.abs(margin))}`;
    const score = rival ? `<div class="versus-score">
      <div${margin > 0 ? ' class="winner"' : ''}><small>You</small>${format(own.total)}</div> <em>vs</em>
      <div${margin < 0 ? ' class="winner"' : ''}><small>Them</small>${format(rival.total)}</div></div>` :
      `<div class="tally-score">${format(own.total)} <small class="board-best">Board best · ${format(best)}</small></div>`;
    return `<header class="tally-banner">
      <img src="${banner.src}" alt="">
      <div class="tally-kicker">Team Draft &nbsp; ${challengeLabel(day)}</div>
      <h1 id="draft-result-title" tabindex="-1">${bossName}</h1>${score}
      <div class="tally-rank">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v5c0 5-2 8-6 8s-6-3-6-8V3zm0 2H2c0 4 1 6 5 7m11-7h4c0 4-1 6-5 7m-5 4v5m-4 0h8" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>
        ${rival ? verdict + ' · ' : ''}${top || 'Rank unavailable'}
      </div>
    </header>`;
  }

  function scoringGuide(own, best, top) {
    const slot = own.parts.findIndex(group => group.length);
    let example = '';
    if (slot >= 0) {
      const { index, card = cards[index] } = own.parts[slot][0];
      const terms = statTerms(card, slot ? slot + 1 : own.route);
      const { name, rating, value, weight } = terms.find(t => t.rating > 4) ?? terms[0];
      example = `<div class="score-example"><b>${card.name} · ${name} ${rating}</b>
        <span>${value} × ${weight} ÷ 2 = <b>${value * weight / 2} pts</b></span></div>`;
    }
    return `<details class="draft-score-rules"><summary>How scoring works</summary>
      <div class="score-guide">
        <section><h3>Your three phases <strong>${format(own.total)} / 45</strong></h3>
          <div class="score-sum">${own.scores.map(format).join(' + ')} = <b>${format(own.total)}</b></div>
          <p>Each phase clears at <b>12</b> and caps at <b>15</b>. The best lineup in this shop scores <b>${format(best)}</b>.</p>
        </section>
        <section><h3>Rating curve</h3>
          <p>Ratings up to 4 keep their full value. Higher ratings still help, but each step adds less.</p>
          <table aria-label="Rating curve">
            <thead><tr><th scope="row">Rating</th><th scope="col">1–4</th><th scope="col">5</th><th scope="col">6</th><th scope="col">7</th></tr></thead>
            <tbody><tr><th scope="row">Adjusted</th><td>Same</td>${[5,6,7].map(n => `<td>${fitRating(n)}</td>`).join('')}</tr></tbody>
          </table>
          <p>Multiply the adjusted rating by the number of gold dots beside that stat, then divide by 2.</p>
          ${example}
        </section>
        <section><h3>Lead &amp; backups</h3>
          <p>Add up each recruit’s stats for the phase. The <b>lead</b> earns the full total.</p>
          <p>Backups earn a share of their own total. The first gets <b>1/8</b>, the second gets <b>1/64</b> and so on.${withRelics ? ' <b>Golden Fleece</b> boosts the first backup to <b>1/4</b>.' : ''}</p>
          <p>We round each recruit’s points to the nearest tenth. Tap a portrait or name to see the math.</p>
        </section>
        ${counts === undefined ? '<section><h3>Your rank</h3><p>We count each lineup that fills all three phases once, using its better opening. Ties count toward your rank.</p></section>' : rankGuide(counts, own.total, top)}
      </div></details>`;
  }

  function results() {
    playbackNode.hidden = true;
    resultsNode.hidden = false;
    metrics?.track('results_viewed', { comparison: !!shared });
    displayedPicks = [];
    const scored = team => ({ ...game.score(team), route: team.route });
    const own = scored(state);
    const rival = shared && scored(shared);
    const { winner, threePhase, best } = game.solve();
    const optimal = scored(winner);
    const top = performanceRank(counts, threePhase, own.total);
    resultsNode.innerHTML = `${scoreBanner(own, rival, best, top)}
      ${distribution(counts, own.total)}
      <ol class="tally-list">${own.parts.map((_, slot) =>
        rival ? comparisonPhase(own, rival, slot) : soloPhase(own, slot)).join('')}</ol>
      <div class="tally-actions">${practice ? '<button class="secondary-button" id="reset-practice">New practice run</button>' : resultButtons('share')}</div>
      <details class="draft-best"><summary>Challenge best lineup <small>Spoiler</small></summary>
        <h2>Challenge best · ${format(best)}</h2>
        <ol class="tally-list">${optimal.parts.map((_, slot) => soloPhase(optimal, slot)).join('')}</ol></details>
      ${scoringGuide(own, best, top)}`;
    if (practice) byId('reset-practice').onclick = () => location.reload();
    byId('draft-result-title').focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  function showLocked(justLocked = false) {
    if (chart) chart.finish();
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

  async function share(button) {
    const { scores, total } = game.score(state);
    const url = new URL('./team-draft', location.href);
    url.search = '?v=' + challenge + (rotating ? '&day=' + day : '') + '&team=' + game.encode(state);
    const { best, threePhase } = game.solve();
    const top = performanceRank(counts, threePhase, total);
    const phases = scores.map(n => n >= 120 ? '🟩' : n >= 80 ? '🟨' : '🟥').join('');
    const result = `${resultTitle(day, bossName)}\n${phases}  ${format(total)} / ${format(best)}\n\n${resultRankLine(top)}${url}`;
    if (!await shareResults(button, result, metrics?.track)) {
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
    if (!save()) return;
    render();
  });
  byId('cards').addEventListener('click', event => {
    if (!event.target.closest('button')) event.target.closest('.shop-card')?.querySelector('button').click();
  });

  function selectPhase(slot) {
    if (slot === active) return true;
    active = slot;
    if (!save()) return false;
    render();
    return true;
  }

  byId('sort').onchange = renderCards;
  byId('lock-team').onclick = review;
  byId('guide').onclick = () => dialog('How to play', `
    <p>Choose an opening, select a phase, then tap a card to add a recruit. Tap it again to remove it. To move a recruit, select another phase and tap their card.</p>
    <p>Split $${budget} across three phases. You can leave money unspent. Each recruit can serve once.</p>
    ${withRelics ? '<p>Choose a relic in the shop to see its effect and equip a drafted recruit. Buy at most one with your shared budget. Moving or removing a recruit refunds any relic that no longer applies. Ratings stay between 1 and 7.</p>' : ''}
    <p>More gold dots give a stat more weight. Recruit ratings stay hidden until you lock in.</p>
    <p>Your strongest match leads. The next recruit adds one eighth of their usual score, then one sixty-fourth. A phase clears at 12 and caps at 15. Score 8 for a partial success.</p>
    <p>Try to clear all three phases and get as close to 45 as possible.</p>
    <div class="actions"><button data-close>Got it</button></div>`);
  document.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const data = button.dataset;
    if ('close' in data) return modal.close();
    if (locked) {
      if ('pick' in data) return showPick(button);
      if (button.classList.contains('results-copy')) return share(button);
      return;
    }
    if ('slot' in data) {
      if (!selectPhase(Number(data.slot))) return;
      if (button.id === 'next-empty') phaseControl(active).focus({ preventScroll: true });
    } else if ('card' in data) {
      const index = Number(data.card);
      place(index, findSlot(index) === active ? -1 : active);
    } else if ('review' in data) {
      modal.close();
      if (chart && !selectPhase(findSlot(Number(data.review)))) return;
      const row = byId('phases').querySelector(`[data-drag-card="${data.review}"]`).closest('li');
      row.scrollIntoView({ block: 'center' });
      row.querySelector('summary').focus({ preventScroll: true });
    } else if ('move' in data) {
      place(Number(data.move), Number(data.to));
    } else if (button.id === 'confirm') {
      modal.close();
      locked = true;
      if (!save()) return;
      if (metrics) {
        const { scores, total } = game.score(state);
        metrics.track('game_completed', {
          score: total / 10, phases_cleared: scores.filter(n => n >= 120).length,
          budget_left: remaining(), opening: state.route, relic: state.purchase?.item ?? null,
        });
      }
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
  byId('status').innerHTML = 'Unable to load this encounter. <a href="./team-draft">Open today’s draft</a>';
});
