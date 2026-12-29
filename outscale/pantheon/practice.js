import { cards, presets } from './cards.js';
import { setArena } from './arena.js';
import { animateDeal, animateReveal, animateCombat, previewMove } from './playback.js';
import { cardTap } from '../sounds.js';
import {
  createMatch, initial, formation, resolve, skills, orders, cells, basicTarget, clones, chain, caster, cost,
} from './duel.js';

const app = document.querySelector('#app');
const turn = document.querySelector('#turn');
const dialog = document.querySelector('dialog');
const historyButton = document.querySelector('#history');
const side = ['You', 'General'];
const name = id => cards[id].name;
const captain = (team, id) => team.captain === id ? '<span class="crown" aria-label="Captain">♛</span>' : '';
const portraitBoard = matchMedia('(max-width: 740px), (orientation: portrait) and (max-width: 1024px), (orientation: landscape) and (max-height: 540px)');
const lane = c => (portraitBoard.matches ? { L: 'Left', C: 'Center', R: 'Right' } :
  { L: 'Top', C: 'Center', R: 'Bottom' })[c];
const direction = c => portraitBoard.matches ? (c === 'L' ? '←' : '→') : (c === 'L' ? '↑' : '↓');
const cellName = pos => lane(pos[0]) + (pos[1] === 'F' ? ' front' : ' rear');
const sprite = id => `<img src="../art/sprites/${id}.png" alt="">`;
const portrait = id => {
  const prefix = ['athena','buddha','david','leonidas','mulan','odin','ra','robin','zeus'].includes(id) ? 'portrait' :
    ['blackbeard','hercules'].includes(id) ? 'action' : 'scene';
  return `<img class="portrait" src="../art/sizes/240/${prefix}-${id}.webp" alt="">`;
};
const stats = u => `<span class="hp">♥ ${u.hp}</span> <span class="atk">⚔ ${u.atk}</span>`;
const badge = n => `<span class="gain">ϟ ${n}</span>`;
const roll = () => crypto.getRandomValues(new Uint32Array(1))[0];

let mine = 0, rival = 1, match, view, reply, busy, selected, slide, arrival, queue;
let report, logs = [];
let worker;

function modal(title, html) {
  document.querySelector('#content').innerHTML = `<h2 id="dialog-title">${title}</h2>${html}`;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}

document.querySelector('#help').onclick = () => modal('How to play', `
  <p>Be the last team standing after five fighters have entered on each side. Take as long as you like.</p>
  <button class="wide" data-tutor="start">Try one turn · Save Robin</button>
  <h3>1 · Place</h3>
  <p>Start with your captain ♛ and two random cards. Play one fighter each round. In rounds 2–5, keep your other two cards and draw one from your shuffled deck. You can move one survivor before placing your new fighter. Both sides place in secret.</p>
  <h3>2 · Read the attacks</h3>
  <p>♥ is health. ⚔ is basic attack damage. Everyone attacks the nearest occupied lane, front first. Center ties go ${lane('L').toLowerCase()} on odd rounds and ${lane('R').toLowerCase()} on even rounds. Tap either side’s fighters during orders or results to trace a basic attack. Tap again to clear it.</p>
  <h3>3 · Spend or save</h3>
  <p>Each newcomer adds ϟ energy up to 6. Order up to two skills from different fighters or pass. Both sides reveal together. Skills rest next round. You’ll see attacks in groups, but everyone strikes together. Even a fighter who falls can land a hit.</p>
  <h3>4 · Finish</h3>
  <p>Keep your wounds and energy. A wipe before round five still allows reinforcements. From round six you only slide and gain 3 energy each round. If both teams survive combat, lose 1 HP in round seven and 2 in round eight. Survive together through nine to draw.</p>
  <button class="primary wide" data-close>Got it</button>`);

// One optional mid-round exercise, isolated from the current match.
function rescue(choice) {
  const puzzle = initial(['robin','hercules']);
  puzzle.stage = 'order';
  puzzle.round = 3;
  puzzle.teams[0] = formation(puzzle.teams[0], ['robin:CF','athena:LF']);
  puzzle.teams[1] = formation(puzzle.teams[1], ['hercules:CF']);
  puzzle.teams[0].units[0].hp = 2;
  puzzle.teams[0].energy = 2;
  const picture = `<div class="rescue">${sprite('hercules')} ⚔ 3 → ${sprite('robin')} ♥ 2</div>`;
  if (choice === 'start') {
    return modal('Save Robin', picture + `
      <p>Hercules is attacking Robin. The General has promised to pass this turn.
      You have 2 energy and Athena can shield one ally for 3. What will you do?</p>
      <button class="wide primary" data-tutor="shield">Shield Robin · ϟ 2</button>
      <button class="wide" data-tutor="pass">Pass · Save energy</button>`);
  }
  const result = resolve(puzzle, [choice === 'shield' ? ['athena:robin'] : [], []]);
  const robin = result.teams[0].units.find(u => u.id === 'robin');
  modal(robin ? 'Robin survives' : 'Robin falls', picture + `
    <p>${robin ? 'Athena blocks all 3 damage. Robin keeps both HP.' :
      'Hercules deals 3 damage to Robin’s 2 HP. A shield would have saved him.'}
    Both allies still attack, leaving Hercules on ${result.teams[1].units[0].hp} HP.</p>
    <button class="wide primary" data-close>Back to practice</button>
    <button class="wide" data-tutor="start">Try again</button>`);
}

historyButton.onclick = () => modal('Battle log', logs.slice().reverse().join('') || '<p>Finish an exchange to see the attacks.</p>');

function lobby() {
  worker?.terminate();
  worker = null;
  match = null;
  turn.replaceChildren();
  historyButton.hidden = true;
  app.innerHTML = `
  <section class="lobby">
    <h1>Pantheon <small>Beta</small></h1>
    <div class="kicker">Choose your deck</div>
    <div class="decks">${presets.map(({name: title, tip, deck}, i) => {
      const fan = [[ 'medusa','david','hercules' ], [ 'athena','leonidas','ra' ], ['zeus','odin','wukong']][i];
      return `<article class="deck" data-theme="${i}">
        <button class="pick" aria-pressed="${mine === i}" data-deck="${i}" aria-label="${title}, captain ${name(deck[0])}">
          <strong>${title}</strong>
        </button>
        <div class="deckBody">
          <div class="fan">${fan.map(portrait).join('')}</div>
          <div class="captain">♛ Captain · ${name(deck[0])}</div>
          <p class="tip">${tip}</p>
          <button class="roster" data-roster="${i}" aria-label="Inspect ${title}">
            ${deck.map(sprite).join('')} <span aria-hidden="true">›</span>
          </button>
        </div>
      </article>`;
    }).join('')}</div>
    <div class="start">
      <label><small>Vs. General <span>· Bot</span></small><select id="opponent" aria-label="Opponent deck">
        ${presets.map((p,i) => `<option value="${i}" ${rival === i ? 'selected' : ''}>${p.name}</option>`).join('')}
      </select></label>
      <button class="primary" data-start>Start duel &nbsp; →</button>
    </div>
  </section>`;
  document.querySelector('#opponent').onchange = e => { rival = Number(e.target.value); };
}

function start() {
  worker?.terminate();
  worker = null;
  match = createMatch([presets[mine].deck, presets[rival].deck], roll());
  logs = [];
  historyButton.hidden = false;
  begin();
  window.scrollTo(0, 0);
}

// Commit the bot from a private view at the beginning of the decision window.
// A worker failure can use the same deterministic search locally.
function think(observation) {
  const seed = roll();
  return new Promise(resolve => {
    const fallback = async () => {
      worker?.terminate();
      worker = null;
      const { choose } = await import('./general.js');
      resolve(choose(observation, seed));
    };
    try {
      worker ??= new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
      worker.onmessage = e => resolve(e.data);
      worker.onerror = fallback;
      worker.postMessage({ view: observation, seed });
    } catch { fallback(); }
  });
}

async function begin(reveal) {
  view = match.view(0);
  const { state } = view;
  selected = slide = arrival = report = null;
  queue = [];
  busy = !!reveal;
  reply = think(match.view(1));
  render();
  if (state.stage === 'place' && state.round <= 5) animateDeal(state.round);
  if (reveal) {
    const layout = portraitBoard.matches;
    await animateReveal(reveal.before, state, reveal.entry);
    if (layout !== portraitBoard.matches) render();
    busy = false;
  }
  if (state.stage === 'order' && orders(state, 0).length === 1 && orders(state, 1).length === 1) lock();
}

async function lock() {
  if (busy) return;
  const { state } = view;
  const placing = state.stage === 'place';
  if (placing && state.round <= 5 && !arrival) return;
  const plan = placing ? [slide, arrival].filter(Boolean) : queue;
  clearAim();
  busy = true;
  const button = document.querySelector('[data-lock]');
  button.disabled = true;
  button.textContent = 'Resolving…';
  const rivalPlan = await reply;
  match.lock(0, state.round, state.stage, plan);
  const entry = match.lock(1, state.round, state.stage, rivalPlan);
  if (placing && state.round <= 5) cardTap();
  window.scrollTo(0, 0);
  if (placing) {
    await begin({before: state, entry});
  } else {
    await animateCombat(state, entry);
    const after = match.view(0).state;
    const placement = match.history().at(-2);
    report = recap(state, after, placement, entry);
    logs.push(report.detail);
    busy = false;
    render();
  }
}

function cardInfo(id, titled = false) {
  const c = cards[id];
  return `<div class="bio">${portrait(id)}<div>${titled ? '' : '<b>' + c.name + '</b> &nbsp; '}${stats(c)} &nbsp; ${badge('+' + c.gain)}
    <p><b>${c.skill} ${c.cost ? badge(c.cost) : '· Free'}</b> ${c.text}</p></div></div>`;
}

function actionText(action, team, enemy) {
  const [id, to, option] = action.split(':');
  const source = team.units.find(u => u.id === id);
  const foe = enemy.units.find(u => u.id === to);
  if (id === 'blackbeard') return lane(to) + ' lane';
  if (id === 'odin') {
    const occupant = enemy.units.find(u => u.pos === to);
    return cellName(to) + ' · ' + (occupant ? name(occupant.id) : 'Empty');
  }
  if (id === 'leonidas') return 'Shield self';
  if (id === 'hercules') return name(basicTarget(source, enemy.units, 1).id);
  if (id === 'wukong') return clones(source, enemy.units).map(u => name(u.id)).join(' + ');
  if (id === 'zeus') return direction(option) + ' ' +
    chain(enemy.units, foe, option).map((u,i) => name(u.id) + ' ' + (3-i)).join(' · ');
  return (id === 'buddha' ? (option ? 'Ally ' : 'Enemy ') : '') + name(to);
}

function status(u, round) {
  if (u.ready > round) return u.id === 'nightingale' ? 'Spent' : 'Resting';
  if (!cards[u.id].cost) return u.id === 'ra' ? 'Arrival' : 'Passive';
  return 'Ready';
}

function inspect(s, id, teams) {
  const u = teams[s].units.find(f => f.id === id);
  const state = view.state;
  const target = basicTarget(u, teams[1-s].units, state.round);
  const incoming = teams[1-s].units.filter(f => basicTarget(f,teams[s].units,state.round) === u);
  const tracking = state.stage === 'order' && !report;
  modal(name(id), cardInfo(id,true) + `
    <p>${side[s]} · ${cellName(u.pos)} · ${u.hp}/${cards[id].hp} HP · ${u.atk} ATK · ${status(u,state.round)}</p>
    ${tracking ? `<p>Basic → ${target ? name(target.id) + ' for ' + u.atk : 'No target'}</p>
    <p>Incoming basics · ${incoming.map(f => name(f.id) + ' ' + f.atk).join(', ') || 'None'}</p>` : ''}
    ${tracking && s === 0 ? actionsFor(u) : ''}`);
}

function actionsFor(u) {
  const { state } = view;
  const options = skills(state,0,u);
  const used = queue.find(a => caster(a) === u.id);
  const remaining = state.teams[0].energy - cost(queue);
  if (used) return `<button class="wide" data-action="${used}">Remove order</button>`;
  if (!options.length || queue.length === 2 || cards[u.id].cost > remaining) return '';
  return options.map(a => `<button class="target" data-action="${a}">${cards[u.id].skill} · ${actionText(a,...state.teams)} ${badge(cards[u.id].cost)}</button>`).join('');
}

function shownTeams() {
  const { state } = view;
  if (state.stage !== 'place') return state.teams;
  return [formation(state.teams[0], [slide,arrival].filter(Boolean)), state.teams[1]];
}

function attackArrow(s, from, to) {
  const offset = Math.sign('LCR'.indexOf(to[0]) - 'LCR'.indexOf(from[0]));
  // Draw the arrow so narrow nameplates don't depend on diagonal font glyphs.
  const angle = portraitBoard.matches ? (s ? 90 - offset * 45 : -90 + offset * 45) :
    (s ? 180 - offset * 45 : offset * 45);
  return `<svg class="aim-arrow" aria-hidden="true" viewBox="0 0 12 12" style="transform:rotate(${angle}deg)">
    <path d="M1 6h10M6 1l5 5-5 5" stroke="currentColor" stroke-width="2" fill="none"/></svg>`;
}

function tied(u, enemies) {
  return u.pos[0] === 'C' && !enemies.some(f => f.pos[0] === 'C') &&
    ['L','R'].every(c => enemies.some(f => f.pos[0] === c));
}

function attackHint() {
  const { teams, round } = view.state;
  for (const s of [0, 1]) {
    const enemies = teams[1-s].units;
    const center = teams[s].units.find(u => tied(u, enemies));
    if (center) {
      const target = basicTarget(center, enemies, round);
      return `${lane(target.pos[0])} wins the tie. ${s ? 'Their' : 'Your'} center targets ${name(target.id)}. Tap a fighter to trace.`;
    }
  }
  return 'Tap a fighter to trace their attack. ↓ shows incoming damage before skills.';
}

function field(s, teams) {
  const { state } = view, team = teams[s], enemy = teams[1-s];
  const placing = state.stage === 'place';
  const pending = s === 0 && selected && placing;
  const squares = cells.map(pos => {
    const u = team.units.find(f => f.pos === pos);
    const marked = enemy.mark === pos;
    const mark = marked && !report ? '<em class="mark">Spear 4</em>' : '';
    if (!u) {
      const active = pending && (state.round > 1 || pos === 'CF');
      const opening = state.round === 1 && pos === 'CF';
      return `<button class="cell empty ${opening ? 'opening' : ''}" data-pos="${pos}" data-place="${pos}" aria-label="${cellName(pos)}" ${active ? '' : 'disabled'}>${mark}<span class="pad">${active ? '+' : ''}</span></button>`;
    }
    const attackers = placing ? [] : enemy.units.filter(f => basicTarget(f,team.units,state.round) === u);
    const damage = attackers.reduce((a,f) => a + f.atk, marked ? 4 : 0);
    // Results still show the revealed formation, including fighters who fell.
    const target = !placing && basicTarget(u,enemy.units,state.round);
    const result = report?.hits[s].find(hit => hit.id === u.id);
    const after = report?.after.teams[s].units.find(f => f.id === u.id);
    const fallen = report && !after;
    const label = report ? (fallen ? 'KO' : result.hp === 0 ? 'Revived' : result.damage ? '−' + result.damage : '') :
      damage ? '↓ ' + damage : '';
    return `<button class="cell ${!report && !s && queue.some(a=>caster(a)===u.id) ? 'queued' : ''} ${fallen ? 'fallen' : ''} ${selected === u.id && !s ? 'selected' : ''}"
      data-unit="${u.id}" data-side="${s}" data-pos="${pos}" ${target ? `data-aim="${target.id}"` : ''} aria-label="${name(u.id)}, ${cellName(pos)}, ${fallen ? 0 : (after || u).hp} HP${target ? ', attacks ' + name(target.id) : ''}" style="--lag:-${cells.indexOf(pos)*.37+s*.2}s">
      <span class="pad"></span><span class="actor">${sprite(u.id)}</span><span class="plate"><b>${captain(team,u.id)}${name(u.id)}</b><span>${stats(fallen ? { ...u, hp: 0 } : after || u)}</span>
        <small>${target && !report ? (u.ready > state.round ? '☾ ' : '') + attackArrow(s,pos,target.pos) + ' ' + name(target.id) :
          fallen ? 'Knocked out' : status(after || u,report?.after.round ?? state.round)}</small></span>
      ${report ? '' : mark}${!report && team.sun === u.id ? '<em class="sun">Sunrise</em>' : ''}
      ${label ? `<em class="flag ${fallen || (!report && damage >= u.hp) ? 'danger' : ''}">${label}</em>` : ''}
    </button>`;
  }).join('');
  return `<section class="side side${s}"><div class="squares">${squares}</div></section>`;
}

function teamHud(s,teams) {
  const team=teams[s], placing=view.state.stage==='place';
  const total = report ? report.balance[s] : team.energy;
  const e = !s && !placing && !report ? total - cost(queue) : total;
  const meter = `<span class="energy">${badge(e)} ${[0,1,2,3,4,5].map(n => `<i class="${n < e ? 'lit' : ''}"></i>`).join('')}</span>`;
  return `<div class="sideName side${s}">${portrait(team.captain)}<div>
    <b>${side[s]} <small>· ${presets[s ? rival : mine].name}</small></b>${meter}</div></div>`;
}

function placePanel() {
  const { state, hand } = view, round = state.round;
  const pick = selected || (arrival && caster(arrival));
  const card = pick && cards[pick];
  const gain = card && hand.includes(pick) ? state.teams[0].energy + card.gain : 0;
  const prompt = selected ? 'Pick a space' : arrival ? 'Ready to lock' :
    round > 5 ? 'Last stand' : round === 1 ? 'Pick your opener' : 'Pick a fighter';
  // The shuffled hand keeps the two carried cards in order, then appends the draw.
  const drawn = round > 1 && round <= 5 ? hand.at(-1) : null;
  const tie = 'Center ties go ' + lane(round % 2 ? 'L' : 'R').toLowerCase() + '.';
  const hint = round > 5 ? 'No more draws. Move one survivor or hold. Each side gains 3 energy per round. ' + tie :
    round === 1 ? 'Tap a card to start in the center. Its ϟ adds to your team’s energy.' :
    slide || !state.teams[0].units.length ? 'Choose a card, then an open space. ' + tie :
    'Tap a survivor to move first, or play a card. ' + tie;
  return `<div class="decision"><h2>${prompt}</h2>
    ${round <= 5 ? `<div class="draw" role="status">${drawn ? 'Random draw · ' + name(drawn) : 'Captain + 2 random cards'}<i class="pile" aria-hidden="true"></i></div>` : ''}</div>
    ${round <= 5 ? `<div class="hand">${hand.map(id => `<button data-hand="${id}" aria-pressed="${pick === id}">
      ${portrait(id)}${badge('+' + cards[id].gain)}
      ${drawn === id ? '<span class="fresh">New</span>' : ''}
      <b>${captain(state.teams[0],id)}${name(id)}</b><span>${stats(cards[id])}</span></button>`).join('')}</div>` : ''}
    <div class="hint">${card ? `<button data-card="${pick}" aria-label="Inspect ${name(pick)}">
      <span><b>${card.skill} ${card.cost ? badge(card.cost) : ''}</b> ${card.text}
      ${gain > 6 ? `<b> · ${gain-6} energy lost at cap</b>` : ''}</span><span class="info" aria-hidden="true">i</span></button>` : hint}</div>
    <div class="controls"><button data-clear ${slide || arrival || selected ? '' : 'disabled'}>Reset</button>
    <button class="primary" data-lock ${!arrival && round <= 5 || selected ? 'disabled' : ''}>${round > 5 && !slide ? 'Hold position' : 'Lock formation'}</button></div>`;
}

function orderPanel() {
  const { state } = view;
  const team = state.teams[0], remaining = team.energy - cost(queue);
  const rows = team.units.map(u => {
    const c = cards[u.id], used = queue.find(a => caster(a) === u.id);
    const options = skills(state,0,u);
    const reason = !c.cost || u.ready > state.round ? status(u,state.round) :
      c.cost > remaining ? 'Low energy' : !options.length ? 'No target' : queue.length >= 2 ? 'Full' : '';
    const label = used ? actionText(used,...state.teams) : reason || c.skill;
    return `<button class="order" data-order="${u.id}" aria-pressed="${!!used}" ${reason && !used ? 'disabled' : ''}
      aria-label="${name(u.id)}, ${c.skill}, ${used ? 'remove ' + label : reason || c.cost + ' energy'}">
      <span class="face">${portrait(u.id)}${used ? '<b>✓</b>' : c.cost ? badge(c.cost) : ''}</span>
      <span class="skill-name">${name(u.id)}</span>
      <small>${used ? 'Undo' : label}</small></button>`;
  }).join('');
  return `<div class="decision"><h2>Choose skills <small>${queue.length} / 2</small></h2>
      <p>${queue.length ? queue.map(a => cards[caster(a)].skill + ' → ' + actionText(a,...state.teams)).join(' · ') : attackHint()}</p></div>
    <div class="orders">${rows}</div>
    <div class="controls"><button data-clear ${!queue.length ? 'disabled' : ''}>Clear</button>
    <button class="primary" data-lock>${queue.length ? 'Lock orders' : 'Pass'}</button></div>`;
}

function recap(state, after, placement, { events, plans }) {
  const hits = [[],[]];
  const bodies = [0,1].map(s => {
    const team = state.teams[s], enemy = state.teams[1-s];
    const calls = plans[s].map(a => cards[caster(a)].skill + ' → ' + actionText(a,team,enemy));
    const placed = placement.plans[s].map(a => name(caster(a)) + ' · ' + cellName(a.split(':')[1]));
    hits[s] = events.filter(e => e.kind === 'damage' && e.s === s);
    const lines = hits[s].map(({id, hp, damage, absorb, resist}) => {
      const sources = events.filter(e => e.kind === 'hit' && e.s !== s && e.to === id)
        .map(e => (e.from === 'spear' ? 'Spear' : name(e.from)) + (e.type === 'basic' ? '' : ' skill') +
          ' ' + (e.blocked || e.amount));
      const modifiers = [];
      for (const e of events.filter(e => e.s === s && e.id === id)) {
        if (e.kind === 'heal') modifiers.push('heal +' + e.amount);
        if (e.kind === 'pulse') modifiers.push('pulse −' + e.damage);
        if (e.kind === 'growth') modifiers.push('attack +1');
        if (e.kind === 'revive') modifiers.push('revived by Ra');
      }
      if (id === 'ra' && events.some(e => e.s === s && e.kind === 'revive')) modifiers.push('Sunrise −3');
      if (resist) modifiers.push('resisted ' + resist);
      if (absorb) modifiers.push('shielded ' + absorb);
      const left = after.teams[s].units.find(f => f.id === id);
      return `<li><b>${name(id)} · ${left ? left.hp + ' HP' : 'KO'}</b>
        <small>${sources.join(' + ') || 'No hits'}${modifiers.length ? ' · ' + modifiers.join(', ') : ''}</small></li>`;
    }).join('');
    const miss = events.some(e => e.kind === 'miss' && e.s === s);
    const sun = team.sun && hits[s].some(h => h.id === team.sun && !h.hp) &&
      !events.some(e => e.kind === 'revive' && e.s === s);
    return `<div class="record"><h3>${side[s]} · ${placed.join(', ') || 'Hold'}</h3>
      <p>${calls.join(' · ') || 'Pass'}${miss ? ' · Spear missed' : ''}${sun ? ' · Ra fell below 4 HP' : ''}</p>
      <ul>${lines}</ul></div>`;
  });
  const detail = `<article class="log"><h3>Round ${state.round}</h3>${bodies.join('')}</article>`;
  const balance = plans.map((plan,s) => state.teams[s].energy - cost(plan));
  const basics = events.filter(e => e.kind === 'hit' && e.type === 'basic');
  return { hits, after, detail, bodies, balance, basics, plans };
}

function reportPanel() {
  const { winner } = report.after;
  const end = winner !== null;
  const title = end ? ['Victory','Defeat'][winner] || 'Draw' : 'Exchange';
  const survivors = report.after.teams.map(t => t.units.length);
  const pulse = report.hits.flat().some(h => h.hp && !report.after.teams[h.s].units.some(u => u.id === h.id));
  const endText = winner === -1 ? (survivors[0] ? 'Both teams survived nine rounds.' : 'Both teams fell together.') :
    (winner === 0 ? 'Your team' : 'The General') + ' won in round ' + view.state.round + '.';
  const summary = report.plans.map((plan,s) => {
    const moves = plan.map(a => cards[caster(a)].skill).join(' + ') || 'Pass';
    const losses = report.hits[s].length - survivors[s];
    return `<div class="side${s}"><b>${side[s]}</b><span>${moves}</span><strong>${losses ? losses + ' lost' : 'No losses'}</strong></div>`;
  }).join('');
  return `<div class="decision"><h2 role="status">${title}</h2>
    <p>${end ? endText : 'Standing · You ' + survivors[0] + ' / General ' + survivors[1]}${pulse ? ' Closing damage caused a knockout.' : ''}</p></div>
    <div class="summary">${summary}</div>
    <div class="controls"><button data-log>Battle log</button>${end ?
      '<button data-home>Decks</button><button class="primary" data-start>Rematch</button>' :
      '<button class="primary" data-next>Next round →</button>'}</div>
    <div class="details">${report.bodies.join('')}</div>`;
}

function render() {
  const { round, stage } = view.state;
  const teams = shownTeams();
  const phase = report ? 'Result' : stage === 'place' ? 'Formation' : 'Skills';
  const warning = round === 7 || round === 8 ? 'Pulse −' + (round - 6) : round === 9 ? 'Final' : '';
  turn.innerHTML = `<div class="round"><button data-exit aria-label="Leave duel">‹ Decks</button>
    <strong>Round ${round}/9 <span>· ${phase}</span></strong>${warning ? `<small>${warning}</small>` : ''}</div>`;
  app.innerHTML = `<div class="match">
    <div class="arena">
      <div class="hud">${teamHud(0,teams)}<div class="vs">VS</div>${teamHud(1,teams)}</div>
      <div class="stage">
        ${field(0,teams)}
        <div class="divide">${['L','C','R'].map(c=>`<span>${lane(c)}</span>`).join('')}</div>
        ${field(1,teams)}
        <div class="fx" aria-hidden="true"></div>
      </div>
    </div>
    <section class="panel ${report ? 'result' : stage === 'order' ? 'skills' : stage}">
      ${stage === 'order' ? '<div class="trace" hidden><div role="status"></div><button data-inspect>Card</button></div>' : ''}
      ${report ? reportPanel() : stage === 'place' ? placePanel() : orderPanel()}
    </section>
  </div>`;
  setArena(app.querySelector('.stage'));
}

portraitBoard.addEventListener('change', () => {
  if (match && !busy) {
    dialog.close();
    render();
  }
});

function toggle(action) {
  queue = queue.includes(action) ? queue.filter(a => a !== action) : [...queue,action];
}

// A tap pins one basic attack. Never infer pending orders from the preview.
function clearAim() {
  app.querySelector('.trajectory')?.remove();
  app.querySelector('.aimed')?.classList.remove('aimed');
  app.querySelector('.aiming')?.classList.remove('aiming');
  const trace = app.querySelector('.trace');
  if (trace) trace.hidden = true;
}

function traceAttack(cell) {
  const wasPinned = cell.classList.contains('aiming');
  clearAim();
  if (wasPinned) return;
  cell.classList.add('aiming');
  drawAim(cell);
  const s = Number(cell.dataset.side);
  const { teams, round } = view.state;
  const source = teams[s].units.find(u => u.id === cell.dataset.unit);
  const enemies = teams[1-s].units;
  const target = enemies.find(u => u.id === cell.dataset.aim);
  const where = lane(target.pos[0]).toLowerCase();
  const reason = tied(source, enemies) ?
    `Center is empty. Round ${round} breaks the tie toward the ${where}.` :
    source.pos[0] === target.pos[0] ? 'Same lane.' : `Nearest occupied lane is ${where}.`;
  const guarded = enemies.some(u => u !== target && u.pos[0] === target.pos[0]);
  const row = guarded ? ' Front row takes priority.' : '';
  const blocked = report?.basics.find(e => e.s === s && e.from === source.id)?.blocked;
  const power = blocked ? 'Stopped by ' + blocked : source.atk + ' damage before shields';
  const trace = app.querySelector('.trace');
  trace.querySelector('[role=status]').innerHTML =
    `<b>${side[s]} · ${name(source.id)} → ${name(target.id)}</b><p>${power} · ${reason}${row}</p>`;
  trace.querySelector('button').hidden = !!report;
  trace.hidden = false;
}

function drawAim(cell) {
  const target=app.querySelector(`[data-side="${1-cell.dataset.side}"][data-unit="${cell.dataset.aim}"]`);
  target.classList.add('aimed');
  const p=cell.querySelector('.actor').getBoundingClientRect();
  const q=target.querySelector('.actor').getBoundingClientRect();
  const layer=app.querySelector('.fx'), base=layer.getBoundingClientRect();
  const x=p.x+p.width/2, y=p.y+p.height/2;
  const dx=q.x+q.width/2-x, dy=q.y+q.height/2-y;
  const line=document.createElement('i');
  line.className='trajectory';
  line.style.cssText=`top:${y-base.y}px;left:${x-base.x}px;width:${Math.hypot(dx,dy)}px;
    transform:rotate(${Math.atan2(dy,dx)}rad);color:var(--accent)`;
  layer.append(line);
}
function aim(e) {
  const cell = e.target.closest('[data-aim]');
  if (!cell || busy || e.pointerType === 'touch' || cell.contains(e.relatedTarget) || app.querySelector('.aiming')) return;
  clearAim();
  if (e.type === 'pointerover' || e.type === 'focusin') drawAim(cell);
}
for (const type of ['pointerover','pointerout','focusin','focusout']) app.addEventListener(type,aim);
window.addEventListener('resize', () => {
  const cell = app.querySelector('.aiming');
  if (!busy && cell) {
    app.querySelector('.trajectory')?.remove();
    drawAim(cell);
  }
});
app.addEventListener('click', e => {
  if (!busy && e.target.closest('.arena') && !e.target.closest('[data-aim]')) clearAim();
});

document.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b || busy || b.disabled || b.closest('form') || b === historyButton || b.id === 'help' || b.matches('.sound-toggle')) return;
  const d = b.dataset;
  if (dialog.open) dialog.close();
  if ('close' in d) return;
  if ('log' in d) return historyButton.click();
  if (d.card) return modal(name(d.card),cardInfo(d.card,true));
  if (d.tutor) return rescue(d.tutor);
  if (d.deck) {
    mine = +d.deck;
    for (const btn of document.querySelectorAll('[data-deck]')) btn.setAttribute('aria-pressed', btn === b);
    return;
  }
  if (d.roster) {
    const p = presets[+d.roster];
    return modal(p.name,p.deck.map(id => cardInfo(id)).join(''));
  }
  if ('start' in d) return start();
  if ('home' in d) return lobby();
  if ('exit' in d) return modal('Leave this duel?', '<p>Your current match will end.</p><div class="controls"><button data-close>Stay</button><button data-home>Leave duel</button></div>');
  if ('next' in d) { window.scrollTo(0, 0); return begin(); }
  if ('lock' in d) return lock();
  if ('inspect' in d) {
    const {side, unit} = app.querySelector('.aiming').dataset;
    return inspect(Number(side), unit, view.state.teams);
  }
  if (d.aim) return traceAttack(b);
  const moving = d.place ? selected : d.hand && view.state.round === 1 ? d.hand : null;
  const source = moving && app.querySelector(`[data-hand="${moving}"], [data-side="0"][data-unit="${moving}"]`)?.getBoundingClientRect();
  if ('clear' in d) { slide = arrival = selected = null; queue = []; }
  if (d.hand) {
    selected = d.hand;
    arrival = null;
    if (view.state.round === 1) {
      arrival = selected + ':CF';
      selected = null;
    }
  }
  if (d.unit) {
    const teams = shownTeams();
    if (report) return historyButton.click();
    if (+d.side || view.state.stage !== 'place' || slide || arrival || view.state.round === 1) {
      return inspect(Number(d.side),d.unit,teams);
    }
    selected = selected === d.unit ? null : d.unit;
  }
  if (d.place && selected) {
    if (view.hand.includes(selected)) arrival = selected + ':' + d.place;
    else slide = selected + ':' + d.place;
    selected = null;
  }
  if (d.order) {
    const used = queue.find(a => caster(a) === d.order);
    if (used) toggle(used);
    else return inspect(0,d.order,view.state.teams);
  }
  if (d.action) toggle(d.action);
  render();
  if (source) previewMove(moving,source,view.hand.includes(moving));
});

lobby();
