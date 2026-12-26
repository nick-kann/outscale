// Offline calendar variants. Keep the original bosses, passives and pack eligibility.
import assert from 'node:assert/strict';
import { daily, eligible, solve } from '../gauntlet/rules.js';
import { generateCalendar } from './gauntlet-calendar.mjs';
import { audit, coverDeployments, sweepDeployments, trialCards } from './expansion-gauntlet.mjs';

const dateAt = i => new Date(Date.UTC(2026, 11, 23 + i)).toISOString().slice(0, 10);

function history(calendar, cards) {
  const dates = new Map([...cards.keys()].map(id => [id, new Set()]));
  calendar.forEach(({packs}, i) => {
    for (const id of packs.flat()) dates.get(id).add(i);
  });
  return dates;
}

function summary(calendar, cards) {
  const {days, counts} = audit(calendar, cards);
  const dates = history(calendar, cards);
  const slots = [...dates.values()].map(set => set.size);
  const mean = values => values.reduce((a,b) => a + b, 0) / values.length;
  const repeats = [...dates.values()].map(set => [...set].filter(i => set.has((i+1)%days.length)).length);
  const byPack = Object.fromEntries([...cards.keys()].map(id => [id,
    calendar[0].packs.map((_, p) => calendar.filter(day => day.packs[p].includes(id)).length)]));
  return {
    min: Math.min(...slots), max: Math.max(...slots), mean: mean(slots),
    deviation: Math.sqrt(mean(slots.map(n => (n - mean(slots)) ** 2))),
    repeats: repeats.reduce((a,b) => a + b, 0),
    pairs: mean(days.map(d => d.pairs)), routes: mean(days.map(d => d.sweeps)),
    probability: mean(days.map(d => d.probability)), greedy: days.filter(d => d.greedy).length,
    used: Object.values(counts).reduce((sum, c) => sum + c.used, 0),
    counts, byPack, days,
  };
}

function rebalance(source, cards, spacing) {
  const calendar = structuredClone(source);
  const dates = history(calendar, cards);
  const boards = calendar.map((_, i) => daily(dateAt(i), calendar, cards));
  const results = boards.map(b => solve(b, true));
  const used = boards.map((b, i) => sweepDeployments(b, results[i].sweeps));
  const size = calendar.length;
  const candidates = boards.map(({packs, bosses}) => packs.map((_, p) =>
    [...cards.values()].filter(card => eligible(card, p, bosses))));
  const finalPool = new Set(candidates.flatMap(day => day[5].map(card => card.id)));
  // At least one finalist must appear this many times even with perfect rotation.
  const cap = Math.ceil(size * boards[0].packs.at(-1).length / finalPool.size);
  const rejected = new Set();
  const swaps = [];
  let sparePairs = 0, spareUsed = 0, spareGreedy = 0;

  function penalty(id, i, adding) {
    const seen = dates.get(id);
    const neighbors = Number(seen.has((i+1)%size)) + Number(seen.has((i+size-1)%size));
    return seen.size + spacing * neighbors + (seen.size + Number(adding) > cap ? 6 : 0);
  }

  for (;;) {
    // Moving a slot from a to b reduces half the sum of squared counts by a-b-1.
    // Penalize consecutive days across the wrap too. At equal cost, only accept
    // improvements to opening choices or the number of days requiring planning.
    const moves = [];
    boards.forEach(({packs}, i) => packs.forEach((pack, p) => pack.forEach(({id}, slot) => {
      if (dates.get(id).size === 1) return;
      const remove = penalty(id, i, false);
      for (const card of candidates[i][p]) {
        if (dates.get(card.id).has(i)) continue;
        const gain = remove - penalty(card.id, i, true) - 1;
        if (gain >= 0) moves.push({i, p, slot, id, card, gain});
      }
    })));
    moves.sort((a, b) => b.gain - a.gain || Number(results[b.i].greedySweep) - Number(results[a.i].greedySweep));
    const changed = moves.some(({i, p, slot, id, card, gain}) => {
      const {bosses, packs} = boards[i];
      const trial = {bosses, packs: packs.with(p, packs[p].with(slot, card))};
      const key = i + '/' + id + ':' + trial.packs.flat().map(c => c.id).join(',');
      if (rejected.has(key) || (gain === 0 && rejected.has(key + ':neutral'))) return false;
      const result = solve(trial, true);
      if (result.openings.size !== 3 || result.pairs.size < 4 || result.probability > .0005) {
        rejected.add(key);
        return false;
      }
      const delta = result.pairs.size - results[i].pairs.size;
      const greedy = Number(results[i].greedySweep) - Number(result.greedySweep);
      if (gain === 0 && (greedy < 0 || delta < 0 || greedy + delta === 0)) {
        rejected.add(key + ':neutral');
        return false;
      }
      if (sparePairs + delta < 0 || spareGreedy + greedy < 0) return false;
      const next = sweepDeployments(trial, result.sweeps);
      if (spareUsed + next.size < used[i].size) return false;
      for (const k of used[i]) {
        if (!next.has(k) && !used.some((set, j) => i !== j && set.has(k))) return false;
      }
      spareGreedy += greedy;
      sparePairs += delta;
      spareUsed += next.size - used[i].size;
      used[i] = next;
      results[i] = result;
      boards[i] = trial;
      dates.get(id).delete(i);
      dates.get(card.id).add(i);
      calendar[i].packs[p][slot] = card.id;
      swaps.push({day: i+1, pack: p+1, from: id, to: card.id});
      return true;
    });
    if (!changed) break;
  }
  const report = summary(calendar, cards);
  assert.ok(Object.values(report.counts).every(c => c.used));
  return { ...report, calendar, swaps };
}

// A direct replacement can hit the frequency limit. Exchange the two dates
// instead, retaining the same pack position and overall counts for each recruit.
function spaceRemainingOffers(result, cards, original) {
  const { calendar } = result;
  const n = calendar.length;
  const offered = (i, id) => calendar[(i + n) % n].packs.some(pack => pack.includes(id));
  const adjacent = (i, id) => offered(i-1, id) || offered(i+1, id);
  const boards = calendar.map((_, i) => daily(dateAt(i), calendar, cards));
  const dates = history(calendar, cards);
  // Once adjacent repeats are gone, spread the small final-pack pool over
  // both bosses. Prefer shorter, more regular gaps between appearances.
  function cost(id, from, to) {
    const days = [...dates.get(id)].map(d => d === from ? to : d).sort((a,b) => a-b);
    const fenrir = days.filter(d => calendar[d].bosses[4] === 'fenrir').length;
    const gaps = days.map((d, i) => (days[i+1] ?? days[0] + n) - d);
    return gaps.reduce((sum,gap) => sum + gap*gap, 0) + (2*fenrir - days.length)**2;
  }
  const moves = [];
  for (const [i, day] of calendar.entries()) {
    for (const [p, pack] of day.packs.entries()) {
      for (const [slot, id] of pack.entries()) {
        if (result.repeats ? !adjacent(i, id) : p !== day.packs.length - 1) continue;
        for (const [j, other] of calendar.entries()) {
          if (offered(j, id) || adjacent(j, id) || !eligible(cards.get(id), p, boards[j].bosses)) continue;
          for (const [t, replacement] of other.packs[p].entries()) {
            if (offered(i, replacement) || adjacent(i, replacement) ||
                !eligible(cards.get(replacement), p, boards[i].bosses)) continue;
            const gain = cost(id, i, i) + cost(replacement, j, j) - cost(id, i, j) - cost(replacement, j, i);
            if (result.repeats || (i < j && gain > 0)) moves.push({ gain, i, j, p, slot, t, id, replacement });
          }
        }
      }
    }
  }
  for (const {i, j, p, slot, t, id, replacement} of moves.sort((a,b) => b.gain - a.gain)) {
    const trial = structuredClone(calendar);
    trial[i].packs[p][slot] = replacement;
    trial[j].packs[p][t] = id;
    if (![i,j].every(k => {
      const s = solve(daily(dateAt(k), trial, cards), true);
      return s.openings.size === 3 && s.pairs.size >= 4 && s.probability <= .0005;
    })) continue;
    const next = summary(trial, cards);
    if (next.pairs < original.pairs || next.greedy > original.greedy || next.used < original.used ||
        Object.values(next.counts).some(c => !c.used)) continue;
    const exchange = { days: [i+1, j+1], pack: p+1, id, replacement };
    return spaceRemainingOffers({ ...result, ...next, calendar: trial,
      exchanges: [...(result.exchanges ?? []), exchange] }, cards, original);
  }
  return result;
}

// Count the natural supply of each recruit before and after screening.
const trace = { drawn: 0, passed: 0, finalOffers: {}, passedFinalOffers: {} };
const initial = trialCards({ initial: true });
const source = generateCalendar(initial, (packs, passed) => {
  trace.drawn++;
  if (passed) trace.passed++;
  for (const { id } of packs.at(-1)) {
    trace.finalOffers[id] = (trace.finalOffers[id] ?? 0) + 1;
    if (passed) trace.passedFinalOffers[id] = (trace.passedFinalOffers[id] ?? 0) + 1;
  }
});
coverDeployments(source, initial);
const cards = trialCards();
const original = summary(source, cards);
const countsOnly = rebalance(source, cards, 0);
const spaced = spaceRemainingOffers(rebalance(source, cards, 3), cards, original);
assert.deepEqual(spaced.calendar.map(row => row.bosses), source.map(row => row.bosses));
assert.equal(spaced.repeats, 0);
assert.ok(spaced.min >= 4 && spaced.max <= 9);
assert.ok(spaced.pairs >= original.pairs && spaced.greedy <= original.greedy && spaced.used >= original.used);
assert.ok(Object.values(spaced.counts).every(c => c.used));
console.log(JSON.stringify({ trace, original, countsOnly, spaced }, null, 2));
