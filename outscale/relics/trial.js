import { expandedCalendars } from '../harbor.js?v=relics-6';
import { dayOffset } from '../harbor-tides.js';
import { createTrial, relics, versionV2, relicsV2, versionV4, relicsV4, dailyOffers, displayPairs } from './rules.js?v=6';
import { enumerate, selectOffers, solve } from './solve.js?v=3';
import { portraitSources } from '../images.js';
import { statIcon } from '../../src/shared/stat-icons.js';

const dailyRelics = challenge => challenge === versionV4 || expandedCalendars.has(challenge);
const points = n => (n / 10).toFixed(1);
// Adapt the relic rules to the same draft, playback and results as Tides.
export function relicGame(draft, ratings, challenge, calendar, day) {
  const triple = challenge === 'relics-3' || dailyRelics(challenge);
  const catalog = dailyRelics(challenge) ? relicsV4 : triple || challenge === versionV2 ? relicsV2 : relics;
  const expanded = expandedCalendars.has(challenge);
  if (expanded !== (draft.roster.version === 'proposal-8')) throw Error('Incompatible relic roster');
  const game = createTrial(draft, ratings, catalog, expanded ? challenge : 'tides-2');
  const offset = ((dayOffset(day) % calendar.length) + calendar.length) % calendar.length;
  const offers = triple ? dailyOffers(calendar[offset], catalog) :
    challenge === versionV2 ? dailyOffers({ relics: displayPairs(calendar)[offset] }) : selectOffers(enumerate(game));
  const price = state => offers.find(o => o.item === state.purchase?.item)?.price ?? 0;
  const valid = state => game.valid(state) &&
    (state.purchase == null || game.validPurchase(state, offers, state.purchase));

  // The optional suffix indexes the frozen relic catalog and the day's ordered shop.
  function encode(state) {
    if (!valid(state)) throw Error('Invalid lineup');
    const code = game.encode(state);
    if (!state.purchase) return code;
    const { item, wearer } = state.purchase;
    return code + '~' + String.fromCharCode(97 + item, 97 + wearer);
  }
  function decode(code) {
    if (typeof code !== 'string') return null;
    const parts = code.split('~');
    if (parts.length === 1) return game.decode(code);
    if (parts.length !== 2 || !/^[a-l][a-r]$/.test(parts[1])) return null;
    const state = game.decode(parts[0]);
    if (!state) return null;
    state.purchase = { item: parts[1].charCodeAt(0) - 97, wearer: parts[1].charCodeAt(1) - 97 };
    return valid(state) ? state : null;
  }
  function score(state) {
    const result = game.score(state, offers, state.purchase);
    if (!state.purchase) return result;
    const { item, wearer } = state.purchase;
    const relic = catalog[item];
    const slot = state.picks.findIndex(row => row.includes(wearer));
    const group = result.parts[slot];
    const before = game.cards[wearer], after = game.upgrades[item][wearer];
    const delta = result.total - game.score(state).total;
    const changes = ratings.stats.flatMap((name, i) => before.stats[i] === after.stats[i] ? [] :
      [name + ' ' + before.stats[i] + ' → ' + after.stats[i]]);
    if (relic.id === 'fleece') {
      group[1].divisor = 4;
      changes.push(game.cards[group[1].index].name + ' earns ¼ as backup');
    }
    // A relic can change the lead, so attach it by recruit, not by rank.
    const equipped = group.find(p => p.index === wearer);
    equipped.card = { ...after, portrait: before.portrait };
    equipped.relic = {
      id: relic.id, name: relic.name,
      effect: changes.join(', ') || 'No rating change',
      delta: (delta > 0 ? '+' : '') + points(delta),
    };
    return result;
  }
  let benchmark;
  function bestLineup() {
    if (benchmark) return benchmark;
    const threePhase = Array(451).fill(0);
    const { best, winner } = solve(enumerate(game, offers, threePhase), offers);
    const { masks, a, b, item, wearer } = winner;
    const picks = masks.map(mask => game.cards.filter(c => mask & (1 << c.index)).map(c => c.index));
    const purchase = item === undefined ? null : { item, wearer };
    benchmark = { best, threePhase, winner: { picks, route: Number(b > a), purchase } };
    return benchmark;
  }
  return { ...game, offers, price, valid, encode, decode, score, solve: bestLineup };
}

const art = new URL('art.svg', import.meta.url);
export const illustration = id => `<svg class="relic-illustration" viewBox="0 0 128 112" aria-hidden="true">
  <use href="${art}#${id}"/></svg>`;
// Older calendars still restrict three relics to a single phase.
function phaseOnly(relic) {
  const slots = [0, 1, 2].filter(slot => relic.allows(slot, 1));
  return slots.length === 1 ? slots[0] : undefined;
}

function relicBonuses(relic) {
  const bonuses = Object.entries(relic.changes).map(([stat, n]) =>
    `<span class="${n < 0 ? 'penalty' : ''}">${statIcon(stat)}${n > 0 ? '+' : '−'}${Math.abs(n)} ${stat}</span>`);
  const slot = phaseOnly(relic);
  if (slot !== undefined) bonuses.push(`<span>Phase ${slot + 1} only</span>`);
  if (relic.id === 'spear') bonuses.push('<span>Fight alone</span>');
  if (relic.id === 'fleece') bonuses.push('<span>2× first backup’s share</span>', '<span>Team up</span>');
  if (relic.id === 'stone') bonuses.push(`<span>${relic.effect}</span>`);
  return bonuses.join('');
}

function relicActions(game, state, item, cost) {
  const relic = game.catalog[item];
  const shortfall = game.cost(state.picks) + cost - game.budget;
  if (shortfall > 0) return `<p>Free up $${shortfall} in your lineup to equip this relic.</p>`;
  const targets = state.picks.flat().filter(i => game.eligible(item, state.picks, i));
  if (!targets.length) {
    const slot = phaseOnly(relic);
    const hint = relic.id === 'fleece' ? 'Draft two recruits into the same phase.' :
      relic.id === 'spear' ? 'Assign one recruit to a phase on their own.' : '';
    if (slot !== undefined) {
      return `<button class="relic-draft" data-slot="${slot}">Draft for phase ${slot + 1}</button>`;
    }
    return `${hint ? `<p>${hint}</p>` : ''}
      <button class="relic-draft" data-close>${hint ? 'Back to shop' : 'Draft a recruit'}</button>`;
  }
  const selected = state.purchase?.item === item;
  const swap = state.purchase && !selected;
  return `${swap ? `<p>Replaces ${game.catalog[state.purchase.item].name}</p>` : ''}
    <div class="relic-targets">${targets.map(i => {
      const equipped = selected && state.purchase.wearer === i;
      const phase = state.picks.findIndex(row => row.includes(i)) + 1;
      return `<button data-equip="${i}" ${equipped ? 'disabled' : ''}>
        <img class="mini" ${portraitSources(game.cards[i].portrait, '32px')} src="${game.cards[i].portrait}" alt="">
        <span>${game.cards[i].name}<small>Phase ${phase}</small></span>
        <b>${equipped ? '✓ Equipped' : selected ? 'Move here' : swap ? 'Swap' : 'Equip'}</b>
      </button>`;
    }).join('')}</div>
    ${selected ? `<button class="relic-refund" data-equip="">Remove relic · +$${cost}</button>` : ''}`;
}

export function mountRelics(game, state, day, challenge, dialog, onChange, drawRelic = illustration) {
  const shelf = document.createElement('div');
  shelf.id = 'relics';
  document.getElementById('cards').before(shelf);
  const triple = challenge === 'relics-3' || dailyRelics(challenge);
  if (triple) {
    if (dailyRelics(challenge)) document.body.dataset.layout = 'b';
    else positionShelf(shelf);
  }
  if (!dailyRelics(challenge)) {
    const choose = document.querySelector('.draft-intro .eyebrow');
    const link = (step, label) => {
      const date = new Date(day + 'T12:00:00Z');
      date.setUTCDate(date.getUTCDate() + step);
      return `<a aria-label="${label} day" href="?v=${challenge}&day=${date.toISOString().slice(0, 10)}${triple ? location.hash : ''}">${step < 0 ? '‹' : '›'}</a>`;
    };
    choose.classList.add('trial-date');
    choose.innerHTML = link(-1, 'Previous') + choose.textContent + link(1, 'Next');
  }
  const modal = document.getElementById('modal');
  modal.addEventListener('click', event => {
    if (event.target !== modal || !modal.querySelector('.relic-art')) return;
    const { left, right, top, bottom } = modal.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) modal.close();
  });
  shelf.onclick = event => {
    const button = event.target.closest('[data-relic]');
    if (!button) return;
    const item = Number(button.dataset.relic);
    const relic = game.catalog[item], cost = game.offers.find(o => o.item === item).price;
    if (shelf.hasAttribute('popover') && shelf.matches(':popover-open')) shelf.hidePopover();
    dialog(`<span class="relic-art ${relic.id}">${drawRelic(relic.id)}</span>
      <span class="relic-name">${relic.name}</span> <span class="relic-price">$${cost}</span>`,
      `<p class="relic-lore">${relic.lore}</p>
       <div class="relic-bonuses">${relicBonuses(relic)}</div>
       ${relicActions(game, state, item, cost)}`);
    // Let the draft's normal phase selection handler process the click.
    const draft = modal.querySelector('[data-slot]');
    if (draft) draft.onclick = () => modal.close();
    modal.querySelectorAll('[data-equip]').forEach(target => {
      target.onclick = () => {
        state.purchase = target.dataset.equip === '' ? null : { item, wearer: Number(target.dataset.equip) };
        modal.close();
        onChange();
      };
    });
  };
  function summary() {
    if (!state.purchase) return '';
    const { item, wearer } = state.purchase;
    return `${game.catalog[item].name} · $${game.price(state)} · ${game.cards[wearer].name}`;
  }
  function refresh() {
    shelf.innerHTML = game.offers.map(({ item, price }) => {
      const r = game.catalog[item], selected = state.purchase?.item === item;
      if (triple) {
        const owner = selected ? game.cards[state.purchase.wearer].name : '';
        const label = `${r.name} · $${price} · ${r.effect}${owner ? ' · ' + owner : ''}`;
        return `<button id="relic-${item}" class="token ${r.id}" data-relic="${item}" aria-haspopup="dialog"
          title="${label}" aria-label="${label}" aria-pressed="${selected}">
          ${drawRelic(r.id)}
          <span class="r-text">${r.name}<small>${owner || r.effect}</small></span>
          <b>${selected ? '✓' : '$' + price}</b></button>`;
      }
      return `<button id="relic-${item}" data-relic="${item}" aria-haspopup="dialog" aria-pressed="${selected}" class="secondary-button ${r.id}">
        ${drawRelic(r.id)}
        <span>${r.name} · $${price}<small>${selected ? '✓ ' + game.cards[state.purchase.wearer].name : r.effect}</small></span></button>`;
    }).join('');
    if (challenge === 'relics-3') {
      const trigger = document.getElementById('open-relics');
      trigger.querySelector('b').textContent = state.purchase ? '✓' : '3';
      trigger.title = summary() || 'Choose one of three relics';
    }
  }
  return { refresh, summary };
}

// Switch placements without rebuilding the draft or losing the current picks.
function positionShelf(shelf) {
  const byId = id => document.getElementById(id);
  const trigger = document.createElement('button');
  trigger.id = 'open-relics';
  trigger.className = 'secondary-button';
  trigger.setAttribute('popovertarget', 'relics');
  trigger.innerHTML = '<span>Relics</span><b>3</b>';
  const heading = document.querySelector('.shop-heading');
  heading.prepend(trigger);
  const narrow = matchMedia('(max-width: 700px)');
  function place() {
    const layout = /^#[a-f]$/.test(location.hash) ? location.hash.slice(1) : 'b';
    document.body.dataset.layout = layout;
    trigger.hidden = layout !== 'd';
    if (layout === 'd') shelf.setAttribute('popover', 'auto');
    else shelf.removeAttribute('popover');
    if (layout === 'a') byId('sort').before(shelf);
    else if (layout === 'c' && !narrow.matches) byId('phases').before(shelf);
    else if (layout === 'e') byId('lock-team').before(shelf);
    else byId('cards').before(shelf);
    document.querySelectorAll('.trial-date a').forEach(a => a.hash = layout);
  }
  place();
  window.addEventListener('hashchange', place);
  narrow.addEventListener('change', place);
}
