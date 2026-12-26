// Same-price swaps isolate recruit and passive effects on the original Legends 1 packs.
import { readFileSync } from 'node:fs';
import { daily, eligible, solve } from '../gauntlet/rules.js';
import { trialCards, sweepDeployments } from './expansion-gauntlet.mjs';

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url)));
const calendar = read('../gauntlet/legends-1.json');
const cards = trialCards();
const recruits = read('expansion-v3.json').recruits.map(({ id }) => cards.get(id));
const totals = Object.fromEntries(recruits.map(card => [card.id, {
  ability: card.ability, slots: 0, originalUsed: 0, used: 0, passes: 0, passesAndUsed: 0,
  lostOpening: 0, fewerPairs: 0, tooEasy: 0, byFinale: {},
}]));

for (const [i] of calendar.entries()) {
  const day = new Date(Date.UTC(2026, 11, 23 + i)).toISOString().slice(0, 10);
  const board = daily(day, calendar, cards);
  const baseline = sweepDeployments(board);
  const finale = board.bosses.at(-1).id;
  for (const [p, pack] of board.packs.entries()) {
    for (const [slot, original] of pack.entries()) {
      for (const card of recruits) {
        if (card.price !== original.price || !eligible(card, p, board.bosses)) continue;
        const trial = { ...board, packs: board.packs.with(p, pack.with(slot, card)) };
        const result = solve(trial, true);
        const used = sweepDeployments(trial, result.sweeps).has(card.id);
        const row = totals[card.id];
        const boss = row.byFinale[finale] ??= { slots: 0, used: 0 };
        row.slots++;
        boss.slots++;
        row.originalUsed += Number(baseline.has(original.id));
        row.used += Number(used);
        boss.used += Number(used);
        const lost = result.openings.size < 3;
        const few = result.pairs.size < 4;
        const easy = result.probability > .0005;
        row.lostOpening += Number(lost);
        row.fewerPairs += Number(few);
        row.tooEasy += Number(easy);
        if (!lost && !few && !easy) {
          row.passes++;
          row.passesAndUsed += Number(used);
        }
      }
    }
  }
}
console.log(JSON.stringify(totals, null, 2));
