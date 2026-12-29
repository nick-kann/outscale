// Run with node outscale/balance/booster.mjs. Each opening pair gets equal weight.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { catalog, daily, fight, solve, formats } from '../gauntlet/rules.js';

const read = path => JSON.parse(readFileSync(new URL('../' + path, import.meta.url)));
const cards = catalog(read('roster-v8.json'), read('ratings-v9.json'));
const calendar = read('gauntlet/legends-2.json');

// Eligibility is independent of card identity. Explore all deployments,
// assigning equal probability to each legal pair at each decision.
function inventory(draws) {
  const forced = draws.map(() => 0), minimum = draws.map(() => Infinity);
  function visit(left, round, weight) {
    if (round === draws.length) return;
    const pool = left.concat(Array(draws[round]).fill(2)).filter(Boolean);
    const n = pool.length;
    minimum[round] = Math.min(minimum[round], n);
    if (n === 2) forced[round] += weight;
    for (let i=0; i<n; i++) for (let j=i+1; j<n; j++) {
      const next = pool.slice();
      next[i]--; next[j]--;
      visit(next, round+1, weight*2/(n*(n-1)));
    }
  }
  visit([], 0, 1);
  return {minimum, forced};
}

// Evaluate the six possible omissions against the full Reserve solution.
// Keep as many sweep-capable recruits as possible, then maximize opening
// wins, then pairs with a path to five wins. Break ties in original order.
function omission(board, pairs) {
  const opening = board.packs[0];
  const options = opening.map((_, skip) => {
    const starters = new Set();
    let wins = 0, viable = 0;
    for (let i=0; i<opening.length; i++) for (let j=i+1; j<opening.length; j++) {
      if (i === skip || j === skip) continue;
      if (fight(board.bosses[0], [opening[i],opening[j]], []).win) wins++;
      if (pairs.has(6*i+j)) {
        viable++;
        starters.add(i).add(j);
      }
    }
    return {skip, wins, viable, starters:starters.size};
  });
  options.sort((a,b) => b.starters-a.starters || b.wins-a.wins || b.viable-a.viable);
  return options[0].skip;
}

const omissions = [];
for (const trial of [null, ...formats.values()]) {
  let combinations = 0, lost = 0, viable = 0, sweeps = 0, minOpeningWins = Infinity, perfect = 0;
  for (let i=0; i<calendar.length; i++) {
    const date = new Date(Date.UTC(2026,11,23+i)).toISOString().slice(0,10);
    const board = daily(date, calendar, cards, trial);
    const [first,second] = board.packs;
    let wins = 0;
    for (const [index,a] of first.entries()) for (const b of trial ? first.slice(index+1) : second) {
      combinations++;
      if (fight(board.bosses[0], [a,b], []).win) wins++;
      else lost++;
    }
    minOpeningWins = Math.min(minOpeningWins, wins);
    const result = solve(board, true);
    viable += result.pairs.size;
    sweeps += result.probability;
    perfect += Number(result.best?.wins === 5);
    if (trial === formats.get('reserve-1')) omissions.push(omission(board, result.pairs));
  }
  console.log(trial?.name ?? 'Legends 2', {combinations, lost, minOpeningWins, viable, perfect,
    randomSweep:sweeps/calendar.length, ...inventory(trial?.draws ?? [2,1,1,1,1])});
}
assert.deepEqual(omissions, formats.get('reserve-2').omit);

// Screen the simple increase first. Raising only the stat hit by the boss
// leaves three unsweepable finales. Pin a different stat for those dates.
const blocked = {allTargets:[], penaltyStat:[]};
for (let i=0; i<calendar.length; i++) {
  const date = new Date(Date.UTC(2026,11,23+i)).toISOString().slice(0,10);
  const regular = daily(date, calendar, cards, formats.get('reserve-2'));
  const plus = daily(date, calendar, cards, formats.get('reserve-3'));
  const raised = regular.bosses.map((boss,n) => n < 3 ? boss : {...boss, target:boss.target+1});
  if (!solve({...regular,bosses:raised},true).best) blocked.allTargets.push(i+1);
  const penalty = regular.bosses.map((boss,n) => n < 3 ? boss : {...boss, boost:boss.hit});
  const changeFinale = !solve({...regular,bosses:penalty},true).best;
  if (changeFinale) blocked.penaltyStat.push(i+1);
  assert.equal(plus.bosses[3].boost, penalty[3].hit);
  assert.equal(plus.bosses[4].boost, changeFinale ? penalty[4].trigger : penalty[4].hit);
  assert.equal(solve(plus,true).openings.size, 5);
}
console.log('Unsweepable boards before adjustment', blocked);
