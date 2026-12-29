// Normal difficulty. Pure functions, fixed work limits, no access to the referee.
import { cards, presets } from './cards.js';
import { placements, orders, formation, resolve, randomStream, basicTarget, caster } from './duel.js';

function strength(team, round) {
  let value = Math.min(team.energy, 4) * 0.65 + team.energy * 0.1;
  for (const u of team.units) {
    const ready = u.ready <= round && cards[u.id].cost && cards[u.id].cost <= team.energy;
    value += u.atk * 3 + u.hp * 1.5 + 3 + (ready ? 1.5 : 0);
  }
  return value;
}

export function utility(state) {
  if (state.winner !== null) return state.winner === -1 ? 0 : state.winner === 0 ? 120 : -120;
  function score(team, opponent) {
    let value = strength(team, state.round);
    // A visible spear can be dodged. Credit pressure, never a guaranteed KO.
    if (team.mark) {
      const target = opponent.units.find(u => u.pos === team.mark);
      value += target ? (target.hp <= 4 ? 2.5 : 1.5) : 0.3;
    }
    return value;
  }
  const [us, them] = state.teams;
  return score(us, them) - score(them, us);
}

// Both players update from the same matrix. Average the second half of the
// iterations to avoid overweighting the uniform opening strategy.
function strategy(regret) {
  const weights = regret.map(x => Math.max(0, x));
  const sum = weights.reduce((a, b) => a + b, 0);
  return weights.map(w => sum ? w / sum : 1 / weights.length);
}

// Each block of columns belongs to a different possible rival hand. Nature
// chooses a block uniformly. The rival can condition its strategy on that
// hand, but our single distribution over rows cannot see which was dealt.
export function equilibrium(matrix, iterations = 48, hands = 1) {
  const row = matrix.map(() => 0), col = matrix[0].map(() => 0);
  const width = col.length / hands;
  const mix = row.slice();
  let value = 0;
  for (let k = 0; k < iterations; k++) {
    const p = strategy(row), q = [];
    for (let j = 0; j < col.length; j += width) q.push(...strategy(col.slice(j, j + width)));
    const a = row.map(() => 0), b = col.map(() => 0);
    let mean = 0;
    for (let i = 0; i < row.length; i++) for (let j = 0; j < col.length; j++) {
      const score = matrix[i][j];
      a[i] += score * q[j] / hands;
      b[j] += score * p[i];
      mean += score * p[i] * q[j] / hands;
    }
    for (let i = 0; i < row.length; i++) row[i] += a[i] - mean;
    for (let start = 0; start < col.length; start += width) {
      let local = 0;
      for (let j = start; j < start + width; j++) local += b[j] * q[j];
      for (let j = start; j < start + width; j++) col[j] += local - b[j];
    }
    if (k >= Math.floor(iterations / 2)) {
      value += mean;
      for (let i = 0; i < p.length; i++) mix[i] += p[i];
    }
  }
  const count = Math.ceil(iterations / 2);
  return { mix: mix.map(x => x / count), value: value / count };
}

function sample(list, n, random) {
  const a = list.slice();
  for (let i = 0; i < n && i < a.length; i++) {
    const j = i + Math.floor(random() * (a.length - i));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, n);
}

// The practice lobby announces both presets. Guess plausible cards from what
// remains in the public list. Never use a deal or even the shuffle seed here.
function guessHand(team, random) {
  const preset = presets.find(p => p.deck[0] === team.captain && team.played.every(id => p.deck.includes(id)));
  const remaining = (preset?.deck ?? Object.keys(cards)).filter(id => !team.played.includes(id));
  const captain = team.played.includes(team.captain) ? [] : [team.captain];
  return captain.concat(sample(remaining.filter(id => id !== team.captain), 3 - captain.length, random));
}

function shortlist(candidates, limit, score, group) {
  if (candidates.length <= limit) return candidates;
  const ranked = candidates.map(plan => ({ plan, value: score(plan) })).sort((a, b) => b.value - a.value);
  const chosen = new Set(), seen = new Set();
  for (const { plan } of ranked) {
    const key = group(plan);
    if (!seen.has(key)) { seen.add(key); chosen.add(plan); }
    if (chosen.size >= Math.ceil(limit / 2)) break;
  }
  for (const { plan } of ranked) {
    if (chosen.size >= limit) break;
    chosen.add(plan);
  }
  return [...chosen];
}

function skillPlans(board, seat, width) {
  const all = orders(board, seat);
  if (all.length <= width) return all;
  const top = shortlist(all.slice(1), width - 1, plan => {
    const score = utility(resolve(board, seat ? [[], plan] : [plan, []]));
    return seat ? -score : score;
  }, plan => plan.map(caster).join('+'));
  return [[], ...top];
}

function orderSearch(board, width, future) {
  const us = skillPlans(board, 0, width), them = skillPlans(board, 1, width);
  const matrix = us.map(a => them.map(b => {
    const result = resolve(board, [a, b]);
    return future && result.winner === null ? future(result) : utility(result);
  }));
  return { plans: us, ...equilibrium(matrix, width === 8 ? 48 : 16) };
}

// Favor positions that concentrate lethal damage, avoid marks and preserve
// attacks. Shortlist only. Every retained pair then plays through actual orders.
function pressure(team, other, round) {
  const incoming = new Map();
  for (const u of other.units) {
    const t = basicTarget(u, team.units, round);
    if (t) incoming.set(t, (incoming.get(t) ?? 0) + u.atk);
  }
  let result = strength(team, round);
  for (const u of team.units) {
    const amount = (incoming.get(u) ?? 0) + (other.mark === u.pos ? 4 : 0);
    result -= Math.min(amount, u.hp) * 1.5;
    if (amount >= u.hp && team.sun !== u.id) result -= 3 + u.atk * 3;
  }
  return result;
}

function placementSearch(board, hand, random, width) {
  const [us, them] = board.teams;
  const own = placements(board, 0, hand);
  const rival = board.round > 5 ? [placements(board, 1, [])] :
    Array.from({ length: 3 }, () => placements(board, 1, guessHand(them, random)));
  function select(team, plans, opponent, responses, limit) {
    const probes = sample(responses, 4, random).map(plan => formation(opponent, plan));
    return shortlist(plans, limit, plan => {
      const deployed = formation(team, plan);
      let score = 0;
      for (const p of probes) score += pressure(deployed, p, board.round) - pressure(p, deployed, board.round);
      return score;
    }, p => p.length ? caster(p.at(-1)) : 'hold');
  }
  const plans = select(us, own, them, rival.flat(), width);
  const replies = rival.flatMap(group => select(them, group, us, own, rival.length > 1 ? 5 : width));
  const ourBoards = plans.map(p => formation(us, p));
  const theirBoards = replies.map(p => formation(them, p));
  const matrix = ourBoards.map(a => theirBoards.map(b => {
    const position = { ...board, stage: 'order', teams: [a, b] };
    return orderSearch(position, width === 8 ? 5 : 3).value;
  }));
  return { plans, ...equilibrium(matrix, 48, rival.length) };
}

export function choose({ state, hand, seat }, seed) {
  if (state.stage === 'end') throw new Error('Duel finished');
  const random = randomStream(seed);
  const board = seat ? { ...state, teams: state.teams.slice().reverse() } : state;
  // Beyond the last deployment, try another full round in small order trees.
  // Reuse a common seed across outcomes so identical positions get equal scores.
  const extend = state.stage === 'order' && state.round >= 5 && state.round < 9 &&
    board.teams.every((_, s) => orders(board, s).length <= 5);
  const future = extend ? next => placementSearch(next, [], randomStream(seed), 4).value : null;
  const { plans, mix } = board.stage === 'place'
    ? placementSearch(board, hand, random, 8)
    : orderSearch(board, 8, future);
  let roll = random();
  for (let i = 0; i < plans.length; i++) {
    roll -= mix[i];
    if (roll <= 0) return plans[i];
  }
  return plans.at(-1);
}
