import assert from 'node:assert/strict';
import { dailyGauntlet as original, solve } from '../src/gauntlet/gauntlet-v3.js';
import { abilities, eligible, heroes } from '../src/gauntlet/gauntlet-abilities.js';
import { play } from './gauntlet-strategies.mjs';
import { dailyGauntlet as balanced } from '../src/gauntlet/gauntlet-v4.js';

const v4 = process.argv.includes('--v4');
const dailyGauntlet = v4 ? balanced : original;

// Replay matched days with one offered hero stripped of their passive.
// Leave all other recruits, targets and bosses intact.
abilities.Control = {};
const effects = new Map();
function measurePassives(day, baseline) {
  for (const card of day.packs.flat()) {
    const name = card.ability;
    if (!effects.has(name)) effects.set(name, {offers:0, changed:0, essential:0});
    const effect = effects.get(name);
    const without = {...card, ability:'Control', stamina:2};
    const packs = day.packs.map(pack => pack.map(c => c === card ? without : c));
    const control = solve({...day,packs}, true);
    effect.offers++;
    if (Math.abs(control.probability - baseline.probability) > 1e-12) effect.changed++;
    if (!control.sweeps) effect.essential++;
  }
}

const offered = new Set();
const ranges = process.argv.includes('--fresh') ? [[2029,120]] : [[2027,365],[2028,120]];
for (const [year, count] of ranges) {
  let random = 0, immediate = 0, planned = 0, forced = 0, early = 0, maxAttempt = 0;
  const bosses = new Set();
  let previous = [], repeats = 0, strongest = 0, deadOpening = 0, greedy = 0;
  for (let i=0; i<count; i++) {
    const date = new Date(Date.UTC(year,0,i+1)).toISOString().slice(0,10);
    const day = dailyGauntlet(date);
    repeats += day.bosses.filter((boss, index) => previous[index]?.id === boss.id).length;
    previous = day.bosses;
    day.bosses.forEach(b => bosses.add(b.id));
    assert.equal(new Set(day.packs.flat().map(c => c.id)).size, 18);
    day.packs.forEach((pack,index) => pack.forEach(card => {
      assert.ok(eligible(card, index+1, day.bosses));
      offered.add(card.id);
    }));
    const result = solve(day, true);
    assert.ok(result.openings >= 2 && result.best.wins === 5 && result.probability <= (v4 ? 0.0005 : 0.00025), date);
    if (v4) assert.ok(result.openings === 3 && result.openingDuos.size >= 4 && result.sweepsWithoutFourthWall, date);
    greedy += Number(result.greedySweep);
    measurePassives(day, result);
    random += result.probability;
    strongest += Number(play(day,'strongest').wins === 5);
    immediate += Number(play(day,'immediate').wins === 5);
    const planner = play(day,'planner');
    deadOpening += Number(!result.openingDuos.has(planner.opening));
    planned += Number(planner.wins === 5);
    forced += Number(planner.forced);
    early += Number(day.packs.flat().some(c => c.ability === 'Fourth Wall'));
    maxAttempt = Math.max(maxAttempt,day.attempt);
  }
  console.log({year,count,random:random/count,strongest,repeats,deadOpening,greedy,immediate,planned,forced,early,maxAttempt,bosses:bosses.size});
}
console.log('Never offered:', heroes.filter(c => !offered.has(c.id)).map(c => c.name));
console.table(Object.fromEntries(effects));
