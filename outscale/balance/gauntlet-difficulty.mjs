// Run with node outscale/balance/gauntlet-difficulty.mjs. No player data.
// Measure how much choosing pairs matters after fixing all recruitment choices.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { availableFighters, catalog, daily, fight, formats, nextPack, solve } from '../gauntlet/rules.js';

const read = path => JSON.parse(readFileSync(new URL('../' + path + '.json', import.meta.url)));
const cards = catalog(read('roster-v8'), read('ratings-v9'));
const calendar = read('gauntlet/legends-2');
const pairs = list => list.flatMap((a,i) => list.slice(i+1).map(b => [a,b]));

function audit(board) {
  const drafts = board.packs.reduce((n,pack,i) =>
    n * (board.format?.draws[i] === 2 ? pairs(pack).length : pack.length), 1);
  const successful = new Set();
  let sweeps = 0, immediate = 0;

  // Enumerate all winning paths without using the game's solver cache. Each
  // draft has weight one. For the immediate policy split ties equally at
  // each fight, even if only one of those choices can win a later fight.
  function visit(roster, fights, weight) {
    if (fights.length === board.bosses.length) {
      successful.add(roster.map(c => c.id).join('/'));
      sweeps++;
      immediate += weight;
      return;
    }
    const pack = nextPack(board,{roster,fights});
    if (pack) {
      const picks = pack.take === 2 ? pairs(pack.cards) : pack.cards;
      for (const pick of picks) visit(roster.concat(pick),fights,weight);
      return;
    }
    const boss = board.bosses[fights.length];
    const ready = availableFighters({roster,fights}).map(i => roster[i]);
    const winners = pairs(ready).map(duo => fight(boss,duo,fights)).filter(f => f.win);
    if (!winners.length) return;
    const high = Math.max(...winners.map(f => f.score));
    const share = weight / winners.filter(f => f.score === high).length;
    for (const result of winners) {
      visit(roster,fights.concat({duo:result.duo,roster}),result.score === high ? share : 0);
    }
  }
  visit([],[],1);
  assert.equal(sweeps,solve(board,true).sweeps);
  assert.ok(immediate <= successful.size + 1e-8 && successful.size <= drafts);
  return {drafts, possible:successful.size, immediate, sweeps};
}

for (const id of ['legends-2','reserve-2','reserve-3','reserve-4']) {
  const totals = {drafts:0, possible:0, immediate:0, sweeps:0};
  for (let i=0; i<calendar.length; i++) {
    const date = new Date(Date.UTC(2026,11,23+i)).toISOString().slice(0,10);
    const result = audit(daily(date,calendar,cards,formats.get(id)));
    for (const key of Object.keys(totals)) totals[key] += result[key];
  }
  console.log(id, {
    drafts:totals.drafts, canSweep:totals.possible, winningPaths:totals.sweeps,
    optimalPercent:100*totals.possible/totals.drafts,
    immediatePercent:100*totals.immediate/totals.drafts,
  });
}
