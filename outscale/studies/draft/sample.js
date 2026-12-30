import { budget, versionV5 } from '../../harbor.js?v=relics-5';
import { tidesDraft } from '../../harbor-tides.js';
import { illustration, relicGame } from '../../relics/trial.js?v=7';
import { statIcon } from '../../../src/shared/stat-icons.js';
import { variant } from '../../images.js';
import { directions, secondRound } from './directions.js';

const day = '2027-01-04';
const root = document.querySelector('#game');
const sheet = document.querySelector('#sheet');
const asset = path => new URL('../../' + path, import.meta.url).href;
const load = async path => (await fetch(asset(path))).json();

const glyphs = {
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 5 2.25C12.5 12.5 12 13 12 14m0 3h.01',
  check:'m4 12 5 5L20 6', lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 5v2',
  plus:'M4 12h16M12 4v16', sort:'M3 6h18M3 12h12M3 18h6',
  swap:'M3 8h18l-4-4M21 16H3l4 4', close:'M5 5l14 14M19 5 5 19',
  arrow:'M3 12h17m-7-7 7 7-7 7', undo:'M4 10h10a6 6 0 0 1 0 12H9M10 4l-6 6 6 6',
};
const icon = id => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${glyphs[id]}"/></svg>`;

async function start() {
  const style = new URLSearchParams(location.search).get('style') ?? 'strip';
  const design = directions.find(d => d.id === style);
  if (!design) throw Error('Unknown design');
  document.title = design.number + ' ' + design.name + ' · OUTSCALE';
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  const source = secondRound.includes(design) ? 'voyage' : style;
  css.href = source + '.css';
  const loaded = new Promise((resolve, reject) => {
    css.onload = resolve;
    css.onerror = reject;
  });
  document.head.append(css);
  const [{render}, roster, ratings, bosses, calendar] = await Promise.all([
    import('./' + source + '.js'), load('roster-v8.json'), load('ratings-v9.json'),
    load('balance/tides-encounters.json'), load('balance/relics-v5.json'), loaded,
  ]);
  const draft = tidesDraft(day, calendar, roster, bosses);
  const game = relicGame(draft, ratings, versionV5, calendar, day);
  const { jobs, briefs, phases } = draft.encounter;
  const missions = jobs.map((name, i) => ({name, brief:briefs[i], weights:phases[i]}));
  const cards = game.cards.map(({id, index, name, price, portrait, source}) =>
    ({id, index, name, price, portrait:variant(asset(portrait), 384), source}));
  const offers = game.offers.map(({item}) => {
    const relic = game.catalog[item];
    return {...relic, item, art:illustration(relic.id)};
  });
  function weights(mission) {
    const stats = mission.weights.map((n, i) => ({n, name:ratings.stats[i]}))
      .filter(x => x.n).sort((a,b) => b.n - a.n);
    return `<span class="weights">${stats.map(({name,n}) =>
      `<span title="${name} × ${n}" aria-label="${name}, weight ${n}">${statIcon(name)}<b>${name}</b><i aria-hidden="true">${'•'.repeat(n)}</i></span>`).join('')}</span>`;
  }

  // This is a disposable draft. Never touch the player's dated saves or the live shop.
  const state = {picks:[[],[],[]], route:0};
  let active = 0, order = 'low';
  const remaining = () => budget - game.cost(state.picks) - game.price(state);
  const phase = i => missions[i === 0 ? state.route : i + 1];
  function draw(publish = true) {
    const focus = document.activeElement;
    const wasFocused = root.contains(focus) && focus.matches(':focus-visible');
    const focusIndex = wasFocused ? [...root.querySelectorAll('button')].indexOf(focus) : -1;
    for (const c of cards) {
      c.slot = state.picks.findIndex(row => row.includes(c.index));
      c.equipped = c.index === state.purchase?.wearer;
    }
    for (const o of offers) o.equipped = state.purchase?.item === o.item;
    const sorted = [...cards].sort((a,b) => order === 'alpha' ? a.name.localeCompare(b.name)
      : (a.price - b.price) * (order === 'low' ? 1 : -1));
    root.innerHTML = render({
      style, cards:sorted, active, route:state.route, remaining:remaining(), count:state.picks.flat().length,
      phases:state.picks.map((row,i) => ({...phase(i), picks:row.map(j => cards[j])})),
      openings:missions.slice(0,2), offers, order, boss:asset('art/generated/kraken.webp'),
      logo:asset('brand/wordmark.svg'), weights, icon,
    });
    for (const button of root.querySelectorAll('button')) {
      const d = button.dataset;
      if (d.card != null) {
        const c = cards[d.card];
        button.disabled = c.slot < 0 && c.price > remaining();
        const verb = c.slot === active ? 'Remove' : c.slot < 0 ? 'Draft' : 'Move';
        button.setAttribute('aria-label', `${verb} ${c.name}, $${c.price}, ${c.slot === active ? 'from' : 'to'} phase ${active+1}`);
      }
      if (d.phase != null) button.setAttribute('aria-pressed', +d.phase === active);
      if (d.route != null) button.setAttribute('aria-pressed', +d.route === state.route);
      if (d.lock != null) button.disabled = !state.picks.flat().length;
      if (d.offer != null) button.setAttribute('aria-label', offers[d.offer].name + ', $' + offers[d.offer].price);
      if (d.help != null) button.setAttribute('aria-label','How to play');
      if (d.sort === '') button.setAttribute('aria-label','Change recruit order');
    }
    if (focusIndex >= 0) root.querySelectorAll('button')[focusIndex]?.focus({preventScroll:true});
    if (publish && frameElement) {
      frameElement.dispatchEvent(new CustomEvent('draft-change', {
        bubbles:true, detail:structuredClone({state, active, order}),
      }));
    }
  }

  // Keep the same picks as the viewer switches between studies.
  function restore(snapshot) {
    sheet.close();
    const next = structuredClone(snapshot);
    state.picks = next?.state.picks ?? [[], [], []];
    state.route = next?.state.route ?? 0;
    state.purchase = next?.state.purchase;
    active = next?.active ?? 0;
    order = next?.order ?? 'low';
    draw(false);
  }

  function show(title, content) {
    sheet.innerHTML = `<button data-close aria-label="Close">${icon('close')}</button>
      <h2 id="sheet-title">${title}</h2>${content}`;
    sheet.showModal();
    sheet.scrollTop = 0;
  }
  function equip(o) {
    const targets = state.picks.flat().filter(wearer => game.validPurchase(state, game.offers, {item:o.item, wearer}));
    const prompt = !state.picks.flat().length ? 'Draft someone first to equip this relic.'
      : !targets.length ? 'Free up $' + (o.price - remaining() - game.price(state)) + ' to equip this relic.'
      : state.purchase && !o.equipped ? 'Replaces ' + game.catalog[state.purchase.item].name + '.' : 'Equip one recruit.';
    show(o.name, `${o.art}<b>$${o.price} · ${o.effect}</b><p>${prompt}</p>` +
      targets.map(i => `<button class="row" data-equip="${o.item}" data-wearer="${i}">
        <img src="${cards[i].portrait}" alt="">${cards[i].name}
        <b>${o.equipped && cards[i].equipped ? 'Equipped' : 'Equip'}</b></button>`).join('') +
      (o.equipped ? `<button class="action" data-refund>Return for $${o.price}</button>` : ''));
  }
  function review(reveal) {
    const result = reveal && game.score(state);
    const points = n => (n/10).toFixed(1);
    show(reveal ? points(result.total) + ' / 45' : 'Review lineup',
      `<p>${reveal ? 'Team Draft #13 · The Kraken' : '$' + remaining() + ' left. Empty phases score zero.'}</p>` +
      state.picks.map((row,i) => `<div class="mission"><b>${i+1} · ${phase(i).name}</b>
        ${reveal ? `<strong>${points(result.scores[i])} / 15</strong>` : ''}</div>
        ${row.map(j => {
          const card = cards[j];
          const relic = card.equipped && game.catalog[state.purchase.item];
          const stats = relic ? game.upgrades[state.purchase.item][j].stats : game.cards[j].stats;
          return `<small>${card.name}${relic ? ' + ' + relic.name : ''}${reveal ? '<br>' +
            ratings.stats.map((name,k) => name + ' ' + stats[k]).join(' · ') : ''}</small>`;
        }).join('') || '<small>Unassigned</small>'}`).join('') +
      (reveal ? '<button class="action" data-reset>New preview</button>' :
        '<button class="action" data-reveal>Lock &amp; reveal</button><button class="row" data-close>Keep drafting</button>'));
  }
  root.addEventListener('click', event => {
    const btn = event.target.closest('button');
    if (!btn || btn.disabled) return;
    const d = btn.dataset;
    if (d.help != null) return show('Team Draft', `<p>Spend up to $14 across three phases. Pick an opening, select a phase and tap a recruit to assign them.</p>
      <p>More dots mean that stat matters more. Aim for 12 of 15 in each phase. Your strongest recruit leads, and backups earn fewer points.</p>
      <p>Tap a pick again to remove them or change phase first to move them. You can equip one recruit with one relic.</p>
      <p>Lock your lineup to see your score and ratings. This preview never saves your picks.</p>`);
    if (d.lock != null) return review(false);
    if (d.offer != null) return equip(offers[d.offer]);
    if (d.phase != null) active = +d.phase;
    else if (d.route != null) { state.route = +d.route; active = 0; }
    else if (d.sort != null) order = d.sort || {low:'high',high:'alpha',alpha:'low'}[order];
    else if (d.card != null) {
      const {index,slot} = cards[d.card];
      if (slot >= 0) state.picks[slot] = state.picks[slot].filter(j => j !== index);
      if (slot !== active) state.picks[active].push(index);
      if (!game.valid(state)) delete state.purchase;
    } else return;
    draw();
  });
  sheet.addEventListener('click', event => {
    const d = event.target.closest('button')?.dataset;
    if (!d) return;
    if (d.reset != null) {
      restore(null);
      frameElement?.dispatchEvent(new CustomEvent('draft-change', {bubbles:true, detail:null}));
      return;
    }
    if (d.reveal != null) return review(true);
    sheet.close();
    if (d.equip != null) state.purchase = {item:+d.equip, wearer:+d.wearer};
    else if (d.refund != null) delete state.purchase;
    else return;
    draw();
  });
  draw(false);
  frameElement?.addEventListener('draft-restore', event => restore(event.detail));
  frameElement?.dispatchEvent(new CustomEvent('draft-ready', {bubbles:true}));
  document.documentElement.dataset.ready = style;
}
start().catch(error => {
  root.textContent = 'Unable to load the draft. ' + error.message;
  document.documentElement.dataset.ready = 'error';
  console.error(error);
});
