// Run from root with node outscale/balance/gauntlet-calendar.mjs > /tmp/legends.json
import { readFileSync } from 'node:fs';
import { catalog, tiers, opponentsFor, eligible, solve } from '../gauntlet/rules.js';
const read = path => JSON.parse(readFileSync(new URL('../'+path,import.meta.url)));
export function generateCalendar(cards, observeCandidate) {
  let seed = 12345;
  const pick = list => {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
    return list[Math.floor(seed/2**32 * list.length)];
  };
  const calendar = [];
  const counts = new Map([...cards.keys()].map(id => [id,0]));
  const days = 28;
  const passes = result => result.openings.size === 3 && result.pairs.size >= 4 && result.probability <= .0005;
  for (let i=0; i<days; i++) {
    let best, rank = Infinity;
    for (let attempt=0; attempt<3000; attempt++) {
      const ids = tiers.map((pool,t) => {
        if (t === 4) return pool[i%2];
        if (t === 3) return pool[Math.floor(i/2)%2];
        return pick(pool.filter(id => id !== calendar.at(-1)?.bosses[t] &&
          (i !== days-1 || id !== calendar[0].bosses[t])));
      });
      const bosses = opponentsFor(ids,cards);
      const available = new Set(cards.values());
      const finalists = new Set([...available].filter(c => eligible(c,5,bosses)));
      const packs = [];
      for (let p=0; p<6; p++) {
        const pack = [];
        for (let j=0; j<3; j++) {
          const options = [...available].filter(c => eligible(c,p,bosses) &&
            (p === 5 || finalists.size > 3 || !finalists.has(c)));
          if (!options.length) throw Error('Insufficient offers');
          const card = pick(options);
          pack.push(card);
          available.delete(card);
          finalists.delete(card);
        }
        packs.push(pack);
      }
      const result = solve({bosses,packs},true);
      const qualified = passes(result);
      observeCandidate?.(packs, qualified);
      if (!qualified) continue;
      const offers = packs.map(pack => pack.map(c => c.id));
      const repeats = offers.flat().reduce((sum,id) => sum + (counts.get(id) || -18),0);
      const score = 6 * Number(result.greedySweep) + 9 - result.pairs.size + repeats/12;
      if (score < rank) { best = {bosses:ids, packs:offers}; rank = score; }
      if (attempt >= 300) break;
    }
    if (!best) throw Error('No screened board for ' + i);
    calendar.push(best);
    for (const id of best.packs.flat()) counts.set(id,counts.get(id)+1);
  }
  // Give missing recruits a slot only if the replacement still passes screening.
  missing: for (const [id,n] of counts) {
    if (n) continue;
    const card = cards.get(id);
    for (const entry of calendar) {
      const bosses = opponentsFor(entry.bosses,cards);
      const packs = entry.packs.map(pack => pack.map(key => cards.get(key)));
      for (const [p,pack] of packs.entries()) {
        if (!eligible(card,p,bosses)) continue;
        for (const [i,old] of pack.entries()) {
          if (counts.get(old.id) < 2) continue;
          pack[i] = card;
          if (passes(solve({bosses,packs},true))) {
            counts.set(old.id,counts.get(old.id)-1);
            counts.set(id,1);
            entry.packs[p][i] = id;
            continue missing;
          }
          pack[i] = old;
        }
      }
    }
    throw Error('No slot for '+id);
  }
  return calendar;
}

if (import.meta.main) {
  const cards = catalog(read('roster-v6.json'),read('ratings-v8.json'));
  const calendar = generateCalendar(cards);
  console.log('[\n  ' + calendar.map(day => JSON.stringify(day)).join(',\n  ') + '\n]');
}
