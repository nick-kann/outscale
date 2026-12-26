// Price and power change together. Match the recruits, encounter and both
// companion relics across variants, before screening new shops for either.
import { readFileSync } from 'node:fs';
import { tidesDraft } from '../harbor-tides.js';
import { createTrial, unlockedRelics } from '../relics/rules.js';
import { enumerate, solve } from '../relics/solve.js';

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url)));
const roster = read('../roster-v6.json'), ratings = read('../ratings-v8.json');
const bosses = read('tides-encounters.json'), days = read(process.argv[2] || 'tides-v2.json');
const catalog = unlockedRelics(1);
catalog.push(unlockedRelics(2).find(r => r.id === 'thread'));
const offers = catalog.map(({ price }, item) => ({ price, item }));
const threads = offers.filter(o => catalog[o.item].id === 'thread');
const others = offers.filter(o => !threads.includes(o));
const stats = threads.map(({ price }) => ({ price, tested: 0, useful: 0, best: 0, required: 0,
  plain: 0, tooMany: 0, allDistinct: 0, pass: 0, passDays: 0, bestAmongPassing: 0 }));
for (const [i, entry] of days.entries()) {
  const day = new Date(Date.UTC(2026, 11, 23 + i)).toISOString().slice(0, 10);
  const game = createTrial(tidesDraft(day, days, roster, bosses), ratings, catalog);
  const options = enumerate(game, offers);
  const base = solve(options, []);
  const plain = options.filter(x => x.item === undefined);
  const equipped = offers.map(o => options.filter(x => x.item === o.item));
  for (const [j, thread] of threads.entries()) {
    const s = stats[j], before = s.pass;
    for (const a of others) for (const b of others) {
      if (a.item >= b.item) continue;
      const trio = [thread, a, b];
      const groups = trio.map(o => equipped[o.item]);
      const set = plain.concat(...groups);
      const r = solve(set, trio);
      const wins = set.filter(x => x.green && x.total === r.best);
      const best = wins.some(x => x.item === thread.item);
      const masks = groups.map(g => new Set(g.filter(x => x.green && x.total >= r.best - 10 &&
        !base.teams.has(x.mask)).map(x => x.mask)));
      const distinct = masks.map((m, k) => [...m].some(t => masks.every((v, l) => k === l || !v.has(t))));
      s.tested++;
      if (distinct[0]) s.useful++;
      if (best) s.best++;
      if (best && wins.every(x => x.item === thread.item)) s.required++;
      if (r.plain.size) s.plain++;
      if (r.near > 10) s.tooMany++;
      if (distinct.every(Boolean)) s.allDistinct++;
      if (base.best >= 380 && r.pass && r.plain.size && distinct.every(Boolean)) {
        s.pass++;
        if (best) s.bestAmongPassing++;
      }
    }
    if (s.pass > before) s.passDays++;
  }
}
console.table(stats);
