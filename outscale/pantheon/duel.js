import { cards, VERSION } from './cards.js';

export const cells = ['LF', 'CF', 'RF', 'LR', 'CR', 'RR'];
export const seats = [0, 1];
export const wounded = u => u.hp < cards[u.id].hp;
export const column = pos => 'LCR'.indexOf(pos[0]);
export const caster = action => action.split(':')[0];
export const cost = plan => plan.reduce((sum, action) => sum + cards[caster(action)].cost, 0);

export function randomStream(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value + 0x6D2B79F5) >>> 0;
    let x = Math.imul(value ^ (value >>> 15), value | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

export function deal(deck, random) {
  if (deck.length !== 8 || new Set(deck).size !== 8 ||
      !deck.every(id => typeof id === 'string' && Object.hasOwn(cards, id))) {
    throw new Error('Choose eight distinct fighters');
  }
  const order = deck.slice();
  for (let i = 7; i > 1; i--) {
    const j = 1 + Math.floor(random() * i);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

export function initial(captains) {
  return {
    version: VERSION, round: 1, stage: 'place', winner: null,
    teams: captains.map(captain => ({ captain, played: [], units: [], energy: 0, mark: null, sun: null })),
  };
}

export function basicTarget(unit, enemies, round) {
  let target, best = Infinity;
  for (const other of enemies) {
    const c = column(other.pos);
    const rank = 10 * Math.abs(column(unit.pos) - c) + (round % 2 ? c : 2 - c) * 2 +
      Number(other.pos[1] === 'R');
    if (rank < best) { best = rank; target = other; }
  }
  return target;
}

// Placement strings are id:cell, in slide then arrival order. Empty means hold.
export function placements(state, seat, hand) {
  const { units } = state.teams[seat];
  if (state.round === 1) return hand.map(id => [id + ':CF']);
  const empty = cells.filter(pos => !units.some(u => u.pos === pos));
  const plans = [];
  function arrivals(slide, open) {
    if (state.round > 5) plans.push(slide);
    else for (const id of hand) for (const pos of open) plans.push([...slide, id + ':' + pos]);
  }
  arrivals([], empty);
  for (const u of units) for (const pos of empty) {
    arrivals([u.id + ':' + pos], [...empty.filter(p => p !== pos), u.pos]);
  }
  return plans;
}

// Pure transitions also serve the search. The referee validates both plans first.
export function formation(team, plan) {
  const units = team.units.map(u => ({ ...u }));
  let { energy, played } = team;
  let sun = null;
  for (const action of plan) {
    const [id, pos] = action.split(':');
    const survivor = units.find(u => u.id === id);
    if (survivor) { survivor.pos = pos; continue; }
    if (id === 'ra') sun = units.find(u => u.pos[0] === pos[0] && wounded(u))?.id ?? null;
    const { hp, atk, gain } = cards[id];
    units.push({ id, pos, hp, atk, ready: 1 });
    energy = Math.min(6, energy + gain);
    played = [...played, id];
  }
  return { ...team, units, played, energy, sun };
}

export function reveal(state, plans) {
  return { ...state, stage: 'order', teams: state.teams.map((team, s) => formation(team, plans[s])) };
}

export function clones(unit, enemies) {
  const targets = [];
  for (const c of 'LCR') {
    if (unit.pos[0] === c) continue;
    const hit = enemies.find(u => u.pos === c + 'R') ?? enemies.find(u => u.pos === c + 'F');
    if (hit) targets.push(hit);
  }
  return targets;
}

export function chain(enemies, first, direction) {
  const hits = [first];
  let c = column(first.pos);
  while (hits.length < 3) {
    c += direction === 'L' ? -1 : 1;
    const next = enemies.find(u => u.pos === 'LCR'[c] + first.pos[1]);
    if (!next) break;
    hits.push(next);
  }
  return hits;
}

// Paid action strings encode caster, target and optional direction or seal side.
export function skills(state, seat, unit) {
  const { id, pos } = unit;
  const team = state.teams[seat], enemies = state.teams[1 - seat].units;
  if (!cards[id].cost || unit.ready > state.round || cards[id].cost > team.energy) return [];
  const others = team.units.filter(u => u !== unit);
  const aim = targets => targets.map(u => id + ':' + u.id);
  switch (id) {
    case 'david': return aim(enemies.filter(u => cards[u.id].gain <= 2));
    case 'nightingale': return aim(others.filter(wounded));
    case 'leonidas': return pos[1] === 'F' ? [id] : [];
    case 'mulan': return aim(enemies.filter(u => u.pos[1] === 'F'));
    case 'robin': return aim(enemies.filter(wounded));
    case 'blackbeard': return [...new Set(enemies.map(u => id + ':' + u.pos[0]))];
    case 'athena': return aim(others);
    case 'medusa': return aim(enemies);
    case 'hercules': return enemies.some(u => u.pos[0] === pos[0]) ? [id] : [];
    case 'odin': return state.round < 9 ? cells.map(p => id + ':' + p) : [];
    case 'buddha': return [...aim(enemies), ...aim(others).map(a => a + ':ally')];
    case 'zeus': return aim(enemies).flatMap(a => [a + ':L', a + ':R']);
    case 'reaper': return aim(enemies.filter(u => u.hp <= 3));
    case 'wukong': return clones(unit, enemies).length ? [id] : [];
    default: return [];
  }
}

export function orders(state, seat) {
  const team = state.teams[seat], plans = [[]];
  const singles = [];
  for (const u of team.units) {
    const choices = skills(state, seat, u);
    for (const a of choices) {
      plans.push([a]);
      for (const b of singles) if (cost([b, a]) <= team.energy) plans.push([b, a]);
    }
    singles.push(...choices);
  }
  return plans;
}

// Mutate only the fresh copy. The old snapshot determines all target eligibility.
// 'events' is optional so simulated replies don't have to build recaps.
export function resolve(state, plans, events) {
  const round = state.round;
  const teams = state.teams.map((team, s) => ({
    ...team, mark: null, sun: null, energy: team.energy - cost(plans[s]),
    units: team.units.map(u => ({ ...u })),
  }));
  const effects = new Map();
  const targets = new Map();
  for (const s of seats) for (const u of teams[s].units) {
    effects.set(u, { shield: 0, basic: 0, skill: 0, pierce: 0 });
    targets.set(u, basicTarget(u, teams[1 - s].units, round));
  }
  const hits = [];
  for (const s of seats) {
    const team = teams[s], enemy = teams[1 - s].units;
    const mark = state.teams[s].mark;
    if (mark) {
      const occupant = enemy.find(u => u.pos === mark);
      if (occupant) hits.push({ s, to: occupant, amount: 4, type: 'skill' });
      else events?.push({ s, kind: 'miss', mark });
    }
    for (const u of team.units) {
      if (targets.get(u)) hits.push({ s, from: u, to: targets.get(u), amount: u.atk, type: 'basic' });
    }
    for (const action of plans[s]) {
      const [id, target, option] = action.split(':');
      const from = team.units.find(u => u.id === id);
      const foe = enemy.find(u => u.id === target);
      const friend = team.units.find(u => u.id === target);
      const hit = (to, amount, type = 'skill') => hits.push({ s, from, to, amount, type });
      from.ready = id === 'nightingale' ? 10 : round + 2;
      switch (id) {
        case 'robin': case 'david': hit(foe, 3); break;
        case 'nightingale': {
          const amount = Math.min(3, cards[target].hp - friend.hp);
          friend.hp += amount;
          events?.push({ s, kind: 'heal', id: target, amount });
          break;
        }
        case 'leonidas': effects.get(from).shield = Math.max(2, effects.get(from).shield); break;
        case 'athena': effects.get(friend).shield = 3; break;
        case 'mulan': hit(foe, 2); break;
        case 'blackbeard': for (const u of enemy) if (u.pos[0] === target) hit(u, 2); break;
        case 'medusa': effects.get(foe).stopped = true; break;
        case 'hercules': hit(targets.get(from), 2); break;
        case 'odin': team.mark = target; break;
        case 'buddha': effects.get(option === 'ally' ? friend : foe).sealed = true; break;
        case 'zeus': chain(enemy, foe, option).forEach((u, i) => hit(u, 3 - i)); break;
        case 'reaper': hit(foe, 3, 'pierce'); break;
        case 'wukong': for (const u of clones(from, enemy)) hit(u, 2); break;
      }
    }
  }
  for (const { s, from, to, amount, type } of hits) {
    const source = effects.get(from), victim = effects.get(to);
    const blocked = source?.sealed || victim.sealed || (type === 'basic' && source.stopped);
    if (!blocked) {
      victim[type] += amount;
      if (type === 'basic') source.connected = true;
    }
    events?.push({ s, kind: 'hit', type, from: from?.id ?? 'spear', to: to.id, amount,
      blocked: blocked ? (source?.sealed || victim.sealed ? 'seal' : 'suppression') : null });
  }
  for (const s of seats) for (const u of teams[s].units) {
    const { basic, shield, skill, pierce } = effects.get(u);
    const resist = Number(u.id === 'tin' && skill + pierce > 0);
    const absorb = Math.min(shield, basic + skill - (pierce ? 0 : resist));
    const damage = basic + skill + pierce - resist - absorb;
    u.hp = Math.max(0, u.hp - damage);
    events?.push({ s, kind: 'damage', id: u.id, damage, resist, absorb, hp: u.hp });
  }
  // Award kills before either seat returns a fighter.
  for (const s of seats) {
    const wolf = teams[s].units.find(u => u.id === 'werewolf' && u.hp && u.atk === 2);
    if (wolf && effects.get(wolf).connected && !targets.get(wolf).hp) {
      wolf.atk++;
      events?.push({ s, kind: 'growth', id: wolf.id });
    }
  }
  for (const s of seats) {
    const team = teams[s], sun = state.teams[s].sun;
    if (sun) {
      const ra = team.units.find(u => u.id === 'ra');
      const ally = team.units.find(u => u.id === sun);
      if (!ally.hp && ra.hp >= 4) {
        ra.hp -= 3;
        ally.hp = 3;
        events?.push({ s, kind: 'revive', id: sun });
      }
    }
    team.units = team.units.filter(u => u.hp);
    if (!team.units.length) team.mark = null;
  }
  const finish = () => {
    const [a, b] = teams.map(t => t.units.length > 0);
    if (a && b && round < 9) return null;
    return a === b ? -1 : a ? 0 : 1;
  };
  let winner = round >= 5 ? finish() : null;
  if (winner === null && (round === 7 || round === 8)) {
    for (const s of seats) {
      for (const u of teams[s].units) {
        u.hp = Math.max(0, u.hp - (round - 6));
        events?.push({ s, kind: 'pulse', id: u.id, damage: round - 6, hp: u.hp });
      }
      teams[s].units = teams[s].units.filter(u => u.hp);
    }
    winner = finish();
  }
  if (winner !== null) {
    for (const t of teams) t.mark = null;
    return { ...state, stage: 'end', winner, teams };
  }
  if (round >= 5) for (const team of teams) team.energy = Math.min(6, team.energy + 3);
  return { ...state, stage: 'place', round: round + 1, teams };
}

// Only this boundary owns the deals and pending locks. No hidden fields on state.
export function createMatch(decks, seed) {
  if (!Array.isArray(decks) || decks.length !== 2 || !decks.every(Array.isArray)) {
    throw new Error('Two seats required');
  }
  decks = decks.map(deck => deck.slice());
  const random = randomStream(seed);
  const deals = decks.map(d => deal(d, random));
  let state = initial(deals.map(d => d[0]));
  let pending = [null, null];
  const log = [];
  function view(seat) {
    const hand = deals[seat].slice(0, Math.min(7, state.round + 2))
      .filter(id => !state.teams[seat].played.includes(id));
    return structuredClone({ state, hand, seat });
  }
  function lock(seat, round, stage, plan) {
    if (!seats.includes(seat) || pending[seat] || round !== state.round ||
        stage !== state.stage || stage === 'end') throw new Error('Stale or duplicate lock');
    const legal = stage === 'place' ? placements(state, seat, view(seat).hand) : orders(state, seat);
    const choice = Array.isArray(plan) && legal.find(p => p.length === plan.length &&
      (p.every((a, i) => a === plan[i]) || (stage === 'order' && p.every(a => plan.includes(a)))));
    if (!choice) throw new Error('Illegal plan');
    pending[seat] = choice;
    if (!pending.every(Boolean)) return null;
    const entry = { round, stage, plans: pending, events: [] };
    state = stage === 'place' ? reveal(state, pending) : resolve(state, pending, entry.events);
    log.push(entry);
    pending = [null, null];
    return structuredClone(entry);
  }
  // Only the local referee keeps this record. UI logs and worker messages
  // never contain a shuffle seed or an opponent's undeployed cards.
  function privateRecord() {
    if (state.stage !== 'end') throw new Error('Match still active');
    return structuredClone({ version: VERSION, seed, decks, deals, log });
  }
  return { view, lock, history: () => structuredClone(log), privateRecord };
}
