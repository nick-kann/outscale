import assert from 'node:assert/strict';
import { dailyGauntlet, generate, solve } from '../src/gauntlet/gauntlet-v4.js';
import { play } from './gauntlet-strategies.mjs';

const [dateArg = '2027-01-01', countArg = '365', mode = 'fixed', ...requested] = process.argv.slice(2);
const start = new Date(`${dateArg}T00:00:00Z`);
const count = Number(countArg);
assert.ok(Number.isFinite(+start) && Number.isSafeInteger(count) && count > 0);
assert.ok(['fixed', 'regenerate', 'clues'].includes(mode));

const rules = new Map([
  ['v4', { modifiers: {} }],
  ['flat-one', { modifiers: { penalty: 1 } }],
  ['rest-one', { modifiers: { restedPenalty: 1 } }],
  ['rest-zero', { modifiers: { restedPenalty: 0 } }],
  ['v4-choice', { modifiers: {}, preferAlternatives: true }],
  ['rest-zero-choice', { modifiers: { restedPenalty: 0 }, preferAlternatives: true }],
  ['thanos-defense', { modifiers: { hit: 2 }, finalBoss: '655-thanos' }],
  ['thanos-rest-zero', { modifiers: { restedPenalty: 0 }, finalBoss: '655-thanos' }],
  ['opener-five', { modifiers: { target: 5 }, round: 0 }],
  ['fight-two-one', { modifiers: { penalty: 1 }, round: 1 }],
  ['fight-two-seven', { modifiers: { target: 7 }, round: 1 }],
]);
for (const name of requested) assert.ok(rules.has(name), name);
const variants = requested.length ? requested : mode === 'clues' ? ['v4'] : [...rules.keys()]
  .filter(name => mode === 'regenerate' || !rules.get(name).preferAlternatives);

function withRule(day, { modifiers, finalBoss, round = 4 }) {
  const boss = day.bosses[round];
  if (finalBoss && boss.id !== finalBoss) return day;
  const bosses = day.bosses.map((entry, index) => index === round ? { ...boss, ...modifiers } : entry);
  return { ...day, bosses };
}

function eligible(result) {
  return result.openings === 3 && result.openingDuos.size >= 4 &&
    result.sweepsWithoutFourthWall > 0 && result.probability <= 0.0005;
}

// Match V4's search order and preference when regenerating a rule variant.
function regenerate(date, rule) {
  let fallback;
  for (let attempt = 0; ; attempt++) {
    const day = withRule(generate(date, attempt), rule);
    const result = solve(day, true);
    if (eligible(result)) {
      if (!result.greedySweep) return { day, result, searched: attempt + 1 };
      if (!fallback || (rule.preferAlternatives && result.finaleChoices.alternatives && !fallback.result.finaleChoices.alternatives)) {
        fallback = { day, result };
      }
    }
    if (attempt >= 95 && fallback) return { ...fallback, searched: attempt + 1 };
  }
}

function empty() {
  return { count: 0, variety: 0, coverage: 0, plannerVariety: 0, plannerSweeps: 0, immediateSweeps: 0,
    hiddenPlannerVariety: 0, hiddenPlannerSweeps: 0, hiddenImmediateSweeps: 0,
    hiddenFirstLoss: Array(5).fill(0), hiddenDeadOpening: 0,
    clues: {},
    odds: 0, aboveCap: 0, noSweep: 0, passesOpeningScreen: 0, planningRequired: 0, searched: 0, maxSearched: 0,
    repeats: 0, previous: [], heroes: new Set() };
}

function record(stats, { day, result, planner, immediate, hiddenPlanner, hiddenImmediate, clues, searched, repeats }) {
  stats.count++;
  stats.variety += Number(result.finaleChoices.alternatives > 0);
  if (result.finaleChoices.sweepable) stats.coverage += result.finaleChoices.alternatives / result.finaleChoices.sweepable;
  stats.plannerVariety += Number(planner.finaleAlternatives);
  stats.plannerSweeps += Number(planner.wins === 5);
  stats.immediateSweeps += Number(immediate.wins === 5);
  stats.hiddenPlannerVariety += Number(hiddenPlanner.finaleAlternatives);
  stats.hiddenPlannerSweeps += Number(hiddenPlanner.wins === 5);
  stats.hiddenImmediateSweeps += Number(hiddenImmediate.wins === 5);
  if (hiddenPlanner.firstLoss) stats.hiddenFirstLoss[hiddenPlanner.firstLoss - 1]++;
  stats.hiddenDeadOpening += Number(!result.openingDuos.has(hiddenPlanner.opening));
  for (const [hint, play] of Object.entries(clues)) {
    const counts = stats.clues[hint] ??= { sweeps: 0, variety: 0, deadOpening: 0, firstLoss: Array(5).fill(0) };
    counts.sweeps += Number(play.wins === 5);
    counts.variety += Number(play.finaleAlternatives);
    counts.deadOpening += Number(!result.openingDuos.has(play.opening));
    if (play.firstLoss) counts.firstLoss[play.firstLoss - 1]++;
  }
  stats.odds += result.probability;
  stats.aboveCap += Number(result.probability > 0.0005);
  stats.noSweep += Number(!result.sweeps);
  stats.passesOpeningScreen += Number(result.openings === 3 && result.openingDuos.size >= 4 && result.sweepsWithoutFourthWall > 0);
  stats.planningRequired += Number(result.sweeps > 0 && !result.greedySweep);
  stats.searched += searched;
  stats.maxSearched = Math.max(stats.maxSearched, searched);
  stats.repeats += repeats;
  day.packs.flat().forEach(card => stats.heroes.add(card.id));
}

function results({ count, previous, heroes, odds, coverage, searched, ...stats }) {
  return { count, ...stats, meanRandomOdds: odds / count, meanCoverage: coverage / count,
    meanSearched: searched / count, heroes: heroes.size };
}

const totals = new Map(variants.map(name => [name, { calendar: empty(), bosses: new Map() }]));
for (let i = 0; i < count; i++) {
  const date = new Date(+start + i * 86400000).toISOString().slice(0, 10);
  const baseline = dailyGauntlet(date);
  for (const name of variants) {
    const rule = rules.get(name);
    const day = withRule(baseline, rule);
    const measured = mode === 'regenerate' ? regenerate(date, rule) : { day, result: solve(day, true), searched: 0 };
    const { day: candidate, result, searched } = measured;
    if (name === 'v4') assert.equal(candidate.attempt, baseline.attempt, date);
    if (mode === 'regenerate') assert.ok(eligible(result), date);
    const planner = play(candidate, 'planner');
    const immediate = play(candidate, 'immediate');
    const hiddenPlanner = play(candidate, 'planner', { hiddenRatings: true });
    const hiddenImmediate = play(candidate, 'immediate', { hiddenRatings: true });
    const clues = mode === 'clues' ? Object.fromEntries(['strengths', 'bands'].map(hint =>
      [hint, play(candidate, 'planner', { hiddenRatings: true, clues: hint })])) : {};
    const { calendar, bosses } = totals.get(name);
    const boss = candidate.bosses.at(-1).name;
    if (!bosses.has(boss)) bosses.set(boss, empty());
    const repeats = candidate.bosses.filter((boss, round) => boss.id === calendar.previous[round]).length;
    calendar.previous = candidate.bosses.map(boss => boss.id);
    const measurement = { day: candidate, result, planner, immediate, hiddenPlanner, hiddenImmediate, clues, searched, repeats };
    record(calendar, measurement);
    record(bosses.get(boss), measurement);
  }
}

console.log(JSON.stringify({
  start: start.toISOString().slice(0, 10), count, mode,
  variants: Object.fromEntries([...totals].map(([name, { calendar, bosses }]) => [name, {
    ...results(calendar), bosses: Object.fromEntries([...bosses].map(([boss, stats]) => [boss, results(stats)])),
  }])),
}, null, 2));
