// Offline feasibility study only. No changes to the published OG rules or Tides calendar.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { eligible } from '../../src/gauntlet/gauntlet-abilities.js';
import { solve, fight, replay } from '../../src/gauntlet/gauntlet-v7.js';

const read = file => JSON.parse(readFileSync(new URL('../' + file, import.meta.url)));
const { version, ...groups } = read('roster-v6.json');
assert.equal(version, 'proposal-6');
const { ratings, stats } = read('ratings-v8.json');
// Keep OG Tactics at index 3. Borrow the Utility and Tech bonus formulas for
// Combat and Intelligence. Never expose the OG effect strings to players.
const names = ['Power', 'Speed', 'Defense', 'Tactics', 'Combat', 'Intelligence'];
const [P, S, D, T, C, I] = names.map((_, i) => i);
const assignments = {
  'Heavy Hitter': 'hercules zeus blackbeard monster poseidon wolf bunyan cyclops minotaur thor',
  'Burst Speed': 'santa horseman peter earhart gingerbread pegasus tinker hermes',
  Armor: 'medusa pigs leonidas tin cerberus buddha anubis',
  Strategist: 'piper odysseus napoleon suntzu genghis hannibal loki',
  'Wild Card': 'robin mulan achilles david zorro shere musashi billy perseus hook beowulf',
  Overclock: 'holmes houdini tesla leonardo nemo helsing nightingale',
  Leadership: 'arthur joan michael athena odin',
  'Quick Start': 'alice puss mermaid invisible mowgli lupin cheshire',
  'Prep Time': 'sandman merlin snowqueen hades witch',
  Momentum: 'dracula wukong midas ra reaper',
};
const pool = Object.values(groups).flat().map(({id, price}) => {
  const matches = Object.keys(assignments).filter(key => assignments[key].split(' ').includes(id));
  assert.equal(matches.length, 1, id);
  return { id, price: ['ra','anubis'].includes(id) ? 6 : price, stamina: 2,
    ability: matches[0], stats: names.map(name => ratings[id][stats.indexOf(name)]) };
});
assert.equal(pool.length, 72);
const bands = [[2,4],[3,5],[3,5],[4,6],[4,7],[6,7]];
const miss = stat => ctx => ctx.miss(stat);
const early = [
  [['hook',[S,C,T],C,miss(T)], ['wolf',[P,D,I],D,miss(I)], ['shere',[S,D,C],D,miss(S)]],
  [['witch',[S,T,I],S,miss(I)], ['minotaur',[P,C,T],P,miss(T)], ['horseman',[S,D,C],C,miss(S)]],
  [['medusa',[C,D,I],C,miss(I)], ['dracula',[S,C,T],S,ctx => ctx.debuts === 0],
    ['snowqueen',[P,D,I],D,ctx => ctx.returning === 2]],
];
const monsters = [
  ['kraken',[P,D,T],P,miss(T)],
  ['hydra',[P,C,I],C,miss(I)],
  ['fenrir',[S,D,C],D,miss(S)],
  ['cthulhu',[D,T,I],T,miss(I)],
];

const reserve = process.argv.includes('--reserve');
function draw(finale, attempt) {
  let seed = 1 + 96 * finale + attempt;
  function pick(list) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return list[Math.floor(seed / 2**32 * list.length)];
  }
  // Mix the adjacent seeds before choosing among the small opening pools.
  for (let i = 0; i < 4; i++) pick(early);
  const line = [...early.map(pick), pick(monsters.filter((_, i) => i !== finale)), monsters[finale]];
  const bosses = line.map(([id, tests, hit, trigger], i) =>
    ({id, tests, hit, trigger, target: [6,8,9,10,12][i]}));
  const used = new Set(bosses.map(b => b.id));
  const packs = [];
  const finalists = new Set(pool.filter(c => !used.has(c.id) && c.price >= 6 && eligible(c, 6, bosses)));
  for (const [low, high] of bands) {
    const options = pool.filter(c => !used.has(c.id) && c.price >= low && c.price <= high &&
      eligible(c, packs.length + 1, bosses));
    if (options.length < 3) return null;
    packs.push(Array.from({length: 3}, () => {
      const protect = reserve && packs.length < 5 && finalists.size <= 3;
      const card = pick(protect ? options.filter(c => !finalists.has(c)) : options);
      assert.ok(card, 'No eligible recruit');
      finalists.delete(card);
      options.splice(options.indexOf(card), 1);
      used.add(card.id);
      return card;
    }));
  }
  return { bosses, packs };
}

// Independently enumerate complete action histories for the selected boards.
// This trial has no extra uses or early recruitment.
function verify(day, result) {
  let runs = 0, sweeps = 0, best = 0, probability = 0;
  const openings = new Set();
  const sweepPrefixes = new Set();
  function visit(actions, weight) {
    const { roster, fights, wins, total } = replay(day, actions);
    if (fights.length === 5) {
      runs++;
      if (wins === 5) {
        probability += weight;
        sweeps++;
        for (let n = 3; n <= actions.length; n += 2) {
          sweepPrefixes.add(JSON.stringify(actions.slice(0, n)));
        }
        best = Math.max(best, total);
        openings.add(3 * actions[0] + actions[1]);
      }
      return;
    }
    if (roster.length < fights.length + 2) {
      for (let i = 0; i < 3; i++) visit([...actions, i], weight / 3);
      return;
    }
    const pairs = [];
    const available = roster.map((c, i) => i).filter(i =>
      fights.filter(f => f.duo.includes(roster[i])).length < 2);
    for (const i of available) for (const j of available) if (i < j) pairs.push([i, j]);
    assert.ok(pairs.length);
    for (const pair of pairs) visit([...actions, pair], weight / pairs.length);
  }
  visit([], 1);
  assert.equal(result.sweeps, sweeps);
  assert.equal(result.best.total, best);
  assert.deepEqual(result.openingDuos, openings);
  assert.ok(Math.abs(result.probability - probability) < 1e-10);
  console.log('Verified', runs, 'legal runs');
  return sweepPrefixes;
}

function example(day, result, sweepPrefixes) {
  const { fights, total } = replay(day, result.bestActions);
  console.log('Packs', day.packs.map(pack => pack.map(c => c.id).join('/')).join(' '));
  console.log('Best', total, 'points across', result.sweeps, 'sweep routes');
  for (const [i, f] of fights.entries()) {
    const prior = fights.slice(0, i);
    const available = f.roster.filter(c => prior.filter(prev => prev.duo.includes(c)).length < 2);
    const better = [];
    for (const [j, a] of available.entries()) for (const b of available.slice(j+1)) {
      const alt = fight(day.bosses[i], [a,b], prior);
      if (alt.win && alt.score > f.score) {
        const prefix = result.bestActions.slice(0, 2 + i * 2);
        prefix.push([f.roster.indexOf(a), f.roster.indexOf(b)]);
        better.push([a.id, b.id, alt.score, { canSweep: sweepPrefixes.has(JSON.stringify(prefix)) }]);
      }
    }
    console.log(day.bosses[i].id, f.duo.map(c => c.id), f.values, f.score, 'higher scoring wins', better);
  }
}

for (const [index, [id]] of monsters.entries()) {
  let short = 0, sweepable = 0, fair = 0, accepted = 0, trade = 0, best;
  for (let attempt = 0; attempt < 96; attempt++) {
    const day = draw(index, attempt);
    if (!day) { short++; continue; }
    const result = solve(day, true);
    if (!result.sweeps) continue;
    sweepable++;
    if (result.openings !== 3 || result.openingDuos.size < 4) continue;
    fair++;
    if (result.probability > 0.0005) continue;
    accepted++;
    if (!result.greedySweep) trade++;
    const rank = 6 * Number(result.greedySweep) + 9 - result.openingDuos.size;
    if (!best || rank < best.rank) best = {day, result, rank, attempt};
  }
  console.log(id, {short, sweepable, fair, accepted, trade, attempt: best?.attempt, duos: best?.result.openingDuos.size});
  if (best && process.argv.includes('--examples')) {
    const prefixes = verify(best.day, best.result);
    example(best.day, best.result, prefixes);
  }
}
