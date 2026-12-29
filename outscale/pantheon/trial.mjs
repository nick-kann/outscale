// Local comparison, deliberately outside the Pages bundle.
// node outscale/pantheon/trial.mjs [deals per ordered preset pair] [self]
import { presets } from './cards.js';
import { createMatch, placements, orders, formation, resolve, seats } from './duel.js';
import { choose, utility } from './general.js';

// A one-exchange baseline. Pick against the visible formation, assuming no
// enemy move or skill. Reconsider skills once both arrivals have appeared.
function greedy({ state, hand, seat }) {
  const board = seat ? { ...state, teams: state.teams.slice().reverse() } : state;
  const placing = board.stage === 'place';
  const candidates = placing ? placements(board, 0, hand) : orders(board, 0);
  let best, high = -Infinity;
  for (const plan of candidates) {
    const prospect = placing ? {
      ...board, teams: [formation(board.teams[0], plan), board.teams[1]],
    } : board;
    const score = utility(resolve(prospect, [placing ? [] : plan, []]));
    if (score > high) {
      high = score;
      best = plan;
    }
  }
  return best;
}

const count = Number(process.argv[2] ?? 4);
const selfPlay = process.argv[3] === 'self';
if (!Number.isInteger(count) || count < 1) throw new Error('Use a positive number of deals');
const totals = presets.map(p => ({ preset: p.name, wins: 0, draws: 0, losses: 0 }));
const timings = [], lengths = [];
for (let a = 0; a < presets.length; a++) for (let b = 0; b < presets.length; b++) {
  if (a === b) continue;
  for (let k = 0; k < count; k++) for (const general of selfPlay ? [0] : seats) {
    // Swap policies only. Both games in the pair have identical shuffles.
    const seed = 100 * k + 10 * a + b;
    const match = createMatch([presets[a].deck, presets[b].deck], seed);
    for (;;) {
      const { round, stage, winner } = match.view(0).state;
      if (winner !== null) {
        for (const s of selfPlay ? seats : [general]) {
          const stats = totals[s ? b : a];
          stats[winner === s ? 'wins' : winner === -1 ? 'draws' : 'losses']++;
        }
        lengths.push(round);
        break;
      }
      for (const s of seats) {
        const view = match.view(s);
        const start = performance.now();
        const isGeneral = selfPlay || s === general;
        const stream = selfPlay && s ? 200000 : 100000;
        const plan = isGeneral ?
          choose(view, stream + seed * 32 + round * 2 + Number(stage === 'order')) : greedy(view);
        if (isGeneral) timings.push(performance.now() - start);
        match.lock(s, round, stage, plan);
      }
    }
  }
}
timings.sort((a,b) => a-b);
console.table(totals);
console.log(lengths.length, 'games. Mean rounds', (lengths.reduce((a,b) => a+b,0)/lengths.length).toFixed(2));
console.log('General decision p95 (ms)', timings[Math.floor(timings.length * .95)].toFixed(2));
