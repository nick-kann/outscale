import assert from 'node:assert/strict';
import { dailyGauntlet, generate, solve } from '../src/gauntlet/gauntlet-v4.js';
import { play } from './gauntlet-strategies.mjs';

const start = new Date(`${process.argv[2] ?? '2027-01-01'}T00:00:00Z`);
const count = Number(process.argv[3] ?? 365);
assert.ok(Number.isFinite(+start) && Number.isSafeInteger(count) && count > 0);

const planning = ({ result }) => !result.greedySweep;
const alternatives = ({ result }) => result.finaleChoices.alternatives > 0;
const both = candidate => planning(candidate) && alternatives(candidate);
const coverage = ({ finaleChoices }) => finaleChoices.alternatives / finaleChoices.sweepable;
const policies = [
  { name: 'V4', limit: 96, preferences: [planning] },
  { name: 'Planning first', limit: 96, preferences: [both, planning, alternatives] },
  { name: 'Finale first', limit: 96, preferences: [both, alternatives, planning] },
  { name: 'Finale first (192)', limit: 192, preferences: [both, alternatives, planning] },
  { name: 'Broadest finale', limit: 96, preferences: [planning], byCoverage: true },
  { name: 'Broadest finale (192)', limit: 192, preferences: [planning], byCoverage: true },
];

function candidatesFor(date) {
  const candidates = [];
  for (let attempt = 0; ; attempt++) {
    const day = generate(date, attempt);
    const result = solve(day, true);
    if (result.openings === 3 && result.openingDuos.size >= 4 &&
        result.sweepsWithoutFourthWall && result.probability <= 0.0005) {
      const candidate = { day, result };
      candidates.push(candidate);
    }
    if (attempt >= 191 && candidates.length) break;
  }
  return candidates;
}

function select(candidates, { limit, preferences, byCoverage }) {
  const withinBudget = candidates.filter(({ day }) => day.attempt < limit);
  if (byCoverage) {
    const best = withinBudget.filter(alternatives).reduce((best, candidate) => {
      if (!best || coverage(candidate.result) > coverage(best.result) ||
          (coverage(candidate.result) === coverage(best.result) && planning(candidate) && !planning(best))) return candidate;
      return best;
    }, undefined);
    if (best) return { ...best, searched: limit };
  }
  for (const [rank, predicate] of preferences.entries()) {
    const candidate = withinBudget.find(predicate);
    if (candidate) return { ...candidate, searched: rank === 0 && !byCoverage ? candidate.day.attempt + 1 : limit };
  }
  return { ...candidates[0], searched: Math.max(limit, candidates[0].day.attempt + 1) };
}

const totals = policies.map(() => ({
  finaleVariety: 0, alternatives: 0, sweepableFinales: 0, coverage: 0, forcedOnlyDays: 0,
  planningRequired: 0, both: 0, immediateSweeps: 0, plannerSweeps: 0, plannerFinaleVariety: 0,
  randomOdds: 0, searched: 0, maxSearched: 0, repeats: 0, previous: [], bosses: new Set(), heroes: new Set(),
}));

for (let i = 0; i < count; i++) {
  const date = new Date(+start + i * 86400000).toISOString().slice(0, 10);
  const candidates = candidatesFor(date);
  for (const [index, policy] of policies.entries()) {
    const { day, result, searched } = select(candidates, policy);
    if (index === 0) assert.equal(day.attempt, dailyGauntlet(date).attempt, date);
    const stats = totals[index];
    const finale = result.finaleChoices;
    const planner = play(day, 'planner');
    stats.finaleVariety += Number(finale.alternatives > 0);
    stats.alternatives += finale.alternatives;
    stats.sweepableFinales += finale.sweepable;
    stats.coverage += coverage(result);
    stats.forcedOnlyDays += Number(finale.forced === finale.sweepable);
    stats.planningRequired += Number(!result.greedySweep);
    stats.both += Number(!result.greedySweep && finale.alternatives > 0);
    stats.plannerSweeps += Number(planner.wins === 5);
    stats.plannerFinaleVariety += Number(planner.finaleAlternatives);
    stats.immediateSweeps += Number(play(day, 'immediate').wins === 5);
    stats.randomOdds += result.probability;
    stats.searched += searched;
    stats.maxSearched = Math.max(stats.maxSearched, searched);
    stats.repeats += day.bosses.filter((boss, round) => boss.id === stats.previous[round]).length;
    stats.previous = day.bosses.map(boss => boss.id);
    day.bosses.forEach(boss => stats.bosses.add(boss.id));
    day.packs.flat().forEach(card => stats.heroes.add(card.id));
  }
}

console.log(JSON.stringify({
  start: start.toISOString().slice(0, 10), count,
  policies: Object.fromEntries(policies.map(({ name }, index) => {
    const { previous, heroes, bosses, randomOdds, searched, coverage, ...stats } = totals[index];
    return [name, { ...stats, randomOdds: randomOdds / count, meanSearched: searched / count,
      meanCoverage: coverage / count, bosses: bosses.size, heroes: heroes.size }];
  })),
}, null, 2));
