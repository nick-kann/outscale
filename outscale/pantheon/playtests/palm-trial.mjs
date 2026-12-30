// Run locally with node outscale/pantheon/playtests/palm-trial.mjs [deals per cohort]
import { pathToFileURL } from 'node:url';
import { adjacent, cards, clear, column, distance, forward, newState, recruit, remaining, resolve } from './palm-board.mjs';

function shuffled(items, seed) {
  const result = items.slice();
  // Mix adjacent deal numbers before the first shuffle choice.
  seed = Math.imul(seed ^ (seed >>> 16), 0x7feb352d);
  seed = Math.imul(seed ^ (seed >>> 15), 0x846ca68b);
  seed ^= seed >>> 16;
  for (let i = result.length - 1; i; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = Math.floor(seed / 2 ** 32 * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function best(items, score) {
  let pick, high = -Infinity;
  for (const item of items) {
    const value = score(item);
    if (value > high) { high = value; pick = item; }
  }
  return pick;
}

const pool = [...cards.keys()].filter(name => name !== 'Buddha' && name !== 'Zeus');
const styles = ['rush', 'build', 'guard'];
const files = [0, 1, 2, 3, 4, 5, 6];

function deal(seed, captain, variant) {
  const special = variant === 'zeus' ? 'Zeus' : 'Buddha';
  const others = shuffled(pool, seed).slice(0, 9);
  const deck = captain !== 'shuffled' ? [special, ...others] : shuffled([special, ...others], seed ^ 92183);
  const rival = shuffled([...pool, 'Zeus'], seed ^ 1810921).slice(0, 10);
  const trialSide = seed % 2;
  return [0, 1].map(side => {
    const trial = side === trialSide;
    const order = trial ? deck : rival;
    return {
      side, trial, variant, bank: trial && captain !== 'shuffled' ? captain : null, energy: 0, hand: order.slice(0, 4), pile: order.slice(4),
      style: styles[Math.floor(seed / (trial ? 2 : 6)) % 3],
      home: shuffled(files, seed ^ (trial ? 317 : 5102)).map(x => x + (side ? 42 : 0))
    };
  });
}

function deploy(player, ctx) {
  const { hand, pile, side, style } = player;
  const { board, friends, foes, round } = ctx;
  const arrivals = [];
  if (round > 12) return arrivals;
  player.energy = Math.min(9, player.energy + 3);
  if (round > 1 && hand.length < 5 && pile.length) hand.push(pile.shift());
  const free = player.home.filter(p => !board[p] && !foes.some(e => e.p + forward(e.side) === p));
  while (friends.length + arrivals.length < 5 && free.length && hand.length) {
    // Keep the seven-cost captain in hand until the selected opening releases it.
    const early = player.bank === 'escort' && round === 1;
    const delay = player.bank === 'late' && round <= 3;
    let choices = hand;
    if (early) choices = hand.slice(1).filter(n => cards.get(n).cost <= 2);
    else if (delay) choices = hand.slice(1);
    else if (player.bank) choices = [hand[0]];
    const name = best(choices, n => {
      const c = cards.get(n);
      if (c.cost > player.energy) return -Infinity;
      if (style === 'rush') return c.attack + c.range - 1.1 * c.cost;
      return c.attack + c.hp * 0.6 + c.range * (style === 'guard' ? 2 : 0.4);
    });
    if (!name) break;
    const p = best(free, q => {
      const lane = foes.filter(e => column(e.p) === column(q));
      const threat = lane.some(e => remaining(e) <= 2);
      const crowded = friends.some(f => column(f.p) === column(q));
      return (threat ? 10 : 0) - Number(crowded) + lane.length * (style === 'rush' ? -1 : 1);
    });
    if (!early && !delay) player.bank = null;
    player.energy -= cards.get(name).cost;
    hand.splice(hand.indexOf(name), 1);
    free.splice(free.indexOf(p), 1);
    arrivals.push(recruit(name, side, p, round));
    if (early) break;
  }
  return arrivals;
}

const hit = (type, target, amount) => ({ type, target, hits: [[target, amount]] });
const hold = { type: 'hold' };

function signature(f, ctx, basic) {
  const { foes, friends, board, round, priority, variant, warning } = ctx;
  const choose = eligible => best(foes.filter(eligible), priority);
  const near = (target, n) => distance(f.p, target.p) <= n * n;
  let target;
  switch (f.name) {
    case 'Buddha':
      if (variant === 'seal') {
        target = choose(e => near(e, 2) && (remaining(e) === 1 || !basic && e.attack >= 3 && e.hp >= 3));
        if (target) return { type: 'seal', target };
      } else if (variant !== 'off' && round < 20 && foes.length &&
        (foes.length >= 3 || foes.some(e => e.hp <= 3 && remaining(e) <= 2) || round >= 12)) {
        return { type: 'palm' };
      }
      break;
    case 'Medusa':
      target = choose(e => [1, 2].includes((e.p - f.p) / forward(f.side)) && clear(board, f.p, e.p, 2));
      if (target && target.hp > 1) return { type: 'stone', target };
      break;
    case 'Athena':
    case 'Florence Nightingale': {
      const heal = f.name === 'Florence Nightingale';
      target = best(friends.filter(a => a !== f && near(a, 2) && (heal ? a.hp < a.max :
        warning || foes.some(e => clear(board, e.p, a.p, e.range)))), a => 2 * (a.max - a.hp) - remaining(a));
      if (target) return { type: heal ? 'heal' : 'aegis', target };
      break;
    }
    case 'Leonidas':
      if (basic || warning || foes.some(e => clear(board, e.p, f.p, e.range)))
        return basic ? hit('wall', basic, 2) : { type: 'wall' };
      break;
    case 'Hercules':
      if (basic && basic.hp > 3) return hit('lion', basic, 5);
      break;
    case 'David':
    case 'Robin Hood':
    case 'Grim Reaper': {
      const reaper = f.name === 'Grim Reaper';
      target = choose(e => near(e, 3) && (reaper ? e.hp <= 3 : f.name === 'David' ? e.cost >= 5 : e.hp < e.max));
      if (target) return hit(reaper ? 'execute' : 'shot', target, 3);
      break;
    }
    case 'Odin':
      target = choose(e => clear(board, f.p, e.p, 3));
      if (round < 20 && target) return hit('spear', target, 2);
      break;
    case 'Blackbeard':
      for (const step of [7, -7, 1, -1]) {
        const line = foes.filter(e => [1, 2, 3].includes((e.p - f.p) / step) && near(e, 3));
        if (line.length > 1 || line.length && !basic) return { type: 'broadside', hits: line.map(e => [e, 2]) };
      }
      break;
    case 'Zeus': {
      const path = [];
      let next = choose(e => clear(board, f.p, e.p, 3));
      while (next && path.length < 3) {
        path.push(next);
        next = choose(e => !path.includes(e) && distance(next.p, e.p) <= 2);
      }
      if (path.length > 1) return { type: 'chain', hits: path.map((e, i) => [e, 3 - i]) };
      break;
    }
    case 'Sun Wukong': {
      const hits = [];
      for (const offset of [-1, 0, 1]) {
        const file = foes.filter(e => column(e.p) === column(f.p) + offset && Math.abs(e.p - f.p - offset) <= 14);
        const enemy = offset ? best(file, remaining) : file.find(e => clear(board, f.p, e.p, 2));
        if (enemy) hits.push([enemy, offset ? 2 : 3]);
      }
      if (hits.length && (!basic || hits.length > 1)) return { type: 'army', hits };
      break;
    }
  }
}

function order(f, ctx) {
  const { board, friends, foes, reserved, priority, warning, response, style, round, marks } = ctx;
  const open = p => !board[p] && !reserved.has(p);
  const step = forward(f.side);
  const landing = f.p + step;
  const basic = best(foes.filter(e => clear(board, f.p, e.p, f.range)), priority);
  const special = f.ready && signature(f, ctx, basic);
  if (warning && response === 'brace') return hold;
  if (warning && response === 'cover') {
    // Take a safe crossing, use protection or secure a knockout, otherwise brace.
    if (remaining(f) === 1 && f.hp + f.aegis > 3 && open(landing)) return { type: 'move', to: landing };
    if (['heal', 'aegis', 'wall'].includes(special?.type)) return special;
    if (basic && basic.hp <= f.attack) return hit('basic', basic, f.attack);
    return hold;
  }
  const careful = warning && response === 'adapt';
  const threatened = careful && f.hp <= 3 && !f.aegis;
  if (remaining(f) === 1 && !threatened && open(landing)) return { type: 'move', to: landing };
  if (f.name === 'Mulan' && f.ready && !threatened && (remaining(f) === 1 || !open(landing))) {
    const flank = [landing - 1, landing + 1].find(p => distance(f.p, p) === 2 && open(p));
    if (flank != null) return { type: 'flank', to: flank };
  }
  if (warning && response !== 'ignore') {
    if (special?.target === warning && special.hits) return special;
    if (basic === warning && (!threatened || response === 'focus' || warning.hp <= f.attack))
      return hit('basic', basic, f.attack);
    if (threatened) return hold;
  }
  if (special) return special;
  const marked = marks.some(m => m.side !== f.side && m.file === column(f.p));
  if (basic && !marked) return hit('basic', basic, f.attack);
  const urgent = foes.some(e => remaining(e) <= 2);
  if (!marked && !urgent && round < 7 && remaining(f) <= 4 &&
      (style === 'build' && friends.length < 4 || style === 'guard')) return hold;
  if (!marked && open(landing)) return { type: 'move', to: landing };
  const sideStep = best(adjacent[f.p].filter(p => column(p) !== column(f.p) && open(p)), p =>
    3 * Number(open(p + step)) + Number(foes.some(e => column(e.p) === column(p))));
  if (sideStep != null) return { type: 'move', to: sideStep };
  return basic ? hit('basic', basic, f.attack) : hold;
}

export function play(seed, captain, variant, response, check) {
  const players = deal(seed, captain, variant);
  const state = newState();
  let fielded = false;
  for (let round = 1; round <= 20; round++) {
    const board = Array(49);
    for (const f of state.units) board[f.p] = f;
    const orders = new Map(), arrivals = [];
    for (const player of players) {
      const friends = state.units.filter(f => f.side === player.side);
      const foes = state.units.filter(f => f.side !== player.side);
      const warning = foes.find(f => f.palm === round);
      if (warning) {
        state.stats.warned++;
        if (friends.some(f => clear(board, f.p, warning.p, f.range))) state.stats.inRange++;
      }
      const priority = e => (e === warning && response !== 'ignore' ? 50 : 0)
        + (remaining(e) === 1 ? 20 : 0) - remaining(e) - e.hp + e.attack;
      const ctx = { ...player, board, round, friends, foes, warning, priority, response, marks: state.marks, reserved: new Set() };
      const recruits = deploy(player, ctx);
      if (player.trial && recruits.some(f => f.name === (variant === 'zeus' ? 'Zeus' : 'Buddha'))) fielded = true;
      for (const f of recruits) ctx.reserved.add(f.p);
      arrivals.push(...recruits);
      for (const f of friends) {
        const action = order(f, ctx);
        orders.set(f, action);
        if (action.to != null) ctx.reserved.add(action.to);
      }
    }
    state.units.push(...arrivals);
    check?.(state, round, orders);
    const win = resolve(state, round, orders);
    if (win || round === 20 || round >= 12 && !state.units.length) {
      const score = (1 + (players[0].trial ? win : -win)) / 2;
      return { score, fielded: Number(fielded), ...state.stats };
    }
  }
}

function summarize(n, captain) {
  const trials = ['seal', 'off', 'zeus', 'ignore', 'brace', 'focus', 'adapt', 'cover'];
  const rows = Object.fromEntries(trials.map(key => [key, { wins: 0, draws: 0, squares: 0 }]));
  for (let seed = 81001; seed < 81001 + n; seed++) {
    let baseline;
    for (const key of trials) {
      const control = ['seal', 'off', 'zeus'].includes(key);
      const game = play(seed, captain, control ? key : 'palm', control ? 'ignore' : key);
      if (key === 'seal') baseline = game.score;
      const row = rows[key];
      row.wins += Number(game.score === 1);
      row.draws += Number(game.score === 0.5);
      row.squares += (game.score - baseline) ** 2;
      for (const [name, value] of Object.entries(game)) row[name] = (row[name] ?? 0) + value;
    }
  }
  for (const row of Object.values(rows)) {
    const diff = (row.score - rows.seal.score) / n;
    row.delta = +(100 * diff).toFixed(2);
    row.margin = +(196 * Math.sqrt(Math.max(0, row.squares / n - diff ** 2) / (n - 1))).toFixed(2);
    row.points = +(100 * row.score / n).toFixed(2);
  }
  return rows;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const n = Number(process.argv[2] ?? 9000);
  if (!Number.isSafeInteger(n) || n < 2) throw Error('Expected at least two deals');
  for (const captain of ['shuffled', 'bank', 'escort', 'late']) console.log(JSON.stringify({ n, captain, rows: summarize(n, captain) }));
}
