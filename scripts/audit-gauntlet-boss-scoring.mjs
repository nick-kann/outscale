import assert from 'node:assert/strict';
import { remaining } from '../src/gauntlet/gauntlet.js';
import { challengeTarget } from '../src/gauntlet/gauntlet-v3.js';
import { generate, selectDailyGauntlet } from '../src/gauntlet/gauntlet-v4.js';
import { bossOverrides, dailyGauntlet, fight, picking, replay, solve } from '../src/gauntlet/gauntlet-v6.js';
import { play } from './gauntlet-strategies.mjs';

const [dateArg = '2027-01-01', countArg = '365', mode = 'fixed', ...requested] = process.argv.slice(2);
const start = new Date(`${dateArg}T00:00:00Z`);
const count = Number(countArg);
assert.ok(Number.isFinite(+start) && Number.isSafeInteger(count) && count > 0);
assert.ok(['fixed', 'regenerate'].includes(mode));

const deathstroke = '216-deathstroke', magneto = '423-magneto';
const softerAim = { penalty: 1, rule: 'Lose 1 Defense unless you clear Speed.' };
const softerField = { penalty: 1, rule: 'Lose 1 Speed if either hero has 5+ base Tech.' };
const variants = {
  v6: {},
  'deathstroke-penalty-one': { [deathstroke]: softerAim },
  'deathstroke-speed-seven': { [deathstroke]: { challengeTargets: { 1: 7 } } },
  'magneto-penalty-one': { [magneto]: softerField },
  'magneto-tech-six': { [magneto]: {
    rule: 'Lose 2 Speed if either hero has 6+ base Tech.', trigger: context => context.duo.some(card => card.stats[5] >= 6),
  } },
  combined: { [deathstroke]: softerAim, [magneto]: softerField },
};
const names = requested.length ? requested : Object.keys(variants);
for (const name of names) assert.ok(Object.hasOwn(variants, name), name);

function targetScale(bosses) {
  const targets = new Set(bosses.flatMap(boss => boss.tests.map(stat => challengeTarget(boss, stat))));
  function gcd(a, b) {
    while (b) [a, b] = [b, a % b];
    return a;
  }
  return [...targets].reduce((scale, target) => scale * target / gcd(scale, target), 1);
}

function bestBy(routes, scoreFor) {
  const best = routes.reduce((maximum, route) => Math.max(maximum, scoreFor(route)), -Infinity);
  return routes.filter(route => scoreFor(route) === best);
}

function measureRoutes(day, expected, bossStats) {
  const roster = [], fights = [], routes = [];
  const counters = day.bosses.map(() => new Set());
  const scale = targetScale(day.bosses);
  let probability = 0;

  function walk(weight, points, cleared, precise, roundedPerFight) {
    const round = fights.length;
    if (round === day.bosses.length) {
      const fielded = [...new Set(fights.flatMap(result => result.duo.map(card => card.id)))].sort();
      routes.push({ points, cleared, precise, roundedPerFight,
        roster: roster.map(card => card.id).join(','), fielded: fielded.join(',') });
      fights.forEach((result, i) => counters[i].add(result.duo.map(card => card.id).sort().join(',')));
      probability += weight;
      return;
    }
    if (picking({ roster, fights })) {
      for (const card of day.packs[roster.length]) {
        roster.push(card);
        walk(weight / 3, points, cleared, precise, roundedPerFight);
        roster.pop();
      }
      return;
    }

    const boss = day.bosses[round];
    const rates = bossStats.get(boss.name).random;
    const targets = boss.tests.map(stat => challengeTarget(boss, stat));
    const available = roster.filter(card => remaining(card, fights) > 0);
    const pairs = available.flatMap((card, i) => available.slice(i + 1).map(partner => [card, partner]));
    assert.ok(pairs.length > 0, day.date);
    const pairWeight = weight / pairs.length;
    rates.entered += weight;
    for (const duo of pairs) {
      const result = fight(boss, duo, fights);
      if (!result.win) continue;
      rates.won += pairWeight;
      const exact = result.values.reduce((sum, value, i) => sum +
        5 * Math.min(value, targets[i]) * (scale / targets[i]), 0);
      fights.push({ ...result, roster: roster.slice() });
      walk(pairWeight, points + result.score, cleared + result.cleared, precise + exact,
        roundedPerFight + Math.floor(exact / scale));
      fights.pop();
    }
  }

  walk(1, 0, 0, 0, 0);
  assert.equal(routes.length, expected.sweeps, day.date);
  assert.ok(Math.abs(probability - expected.probability) < 1e-12, day.date);
  const best = bestBy(routes, result => result.points);
  if (best.length) assert.equal(best[0].points, expected.best.total, day.date);
  return { routes, best, counters };
}

const totals = Object.fromEntries(names.map(name => [name, {
  bosses: new Map(), scoring: { sweepable: 0, tied: 0, differentRosters: 0, differentFieldedTeams: 0,
    tiedAfterClears: 0, tiedAfterPrecision: 0, tiedWithFightRounding: 0, bestScoreSum: 0,
    topRoutes: 0, plannerDailyBest: 0, plannerSweeps: 0, immediateSweeps: 0 },
  noSweep: 0, openingMiss: 0, fourthWallRequired: 0, aboveCap: 0, randomOdds: 0, attemptSum: 0, maxAttempt: 0,
}]));

function record(stats, day, result) {
  const settings = { hiddenRatings: true, clues: 'bands' };
  const strategies = {
    planner: play(day, 'planner', settings), immediate: play(day, 'immediate', settings), known: play(day, 'planner'),
  };
  day.bosses.forEach((boss, i) => {
    if (!stats.bosses.has(boss.name)) {
      const ready = { round: i + 1, appearances: 0, counterDays: 0, random: { entered: 0, won: 0 } };
      for (const name of Object.keys(strategies)) ready[name] = { entered: 0, won: 0 };
      stats.bosses.set(boss.name, ready);
    }
    const rates = stats.bosses.get(boss.name);
    rates.appearances++;
    for (const [name, plan] of Object.entries(strategies)) {
      rates[name].entered += Number(!plan.firstLoss || plan.firstLoss >= i + 1);
      rates[name].won += Number(!plan.firstLoss || plan.firstLoss > i + 1);
    }
  });

  stats.noSweep += Number(!result.sweeps);
  stats.openingMiss += Number(result.openings < 3 || result.openingDuos.size < 4);
  stats.fourthWallRequired += Number(result.sweeps > 0 && !result.sweepsWithoutFourthWall);
  stats.aboveCap += Number(result.probability > 0.0005);
  stats.randomOdds += result.probability;
  stats.attemptSum += day.attempt;
  stats.maxAttempt = Math.max(stats.maxAttempt, day.attempt);
  stats.scoring.plannerSweeps += Number(strategies.planner.wins === 5);
  stats.scoring.immediateSweeps += Number(strategies.immediate.wins === 5);
  const { routes, best, counters } = measureRoutes(day, result, stats.bosses);
  counters.forEach((set, i) => { stats.bosses.get(day.bosses[i].name).counterDays += Number(set.size > 1); });
  if (!best.length) return;

  const scoring = stats.scoring;
  scoring.sweepable++;
  scoring.tied += Number(best.length > 1);
  scoring.differentRosters += Number(new Set(best.map(route => route.roster)).size > 1);
  scoring.differentFieldedTeams += Number(new Set(best.map(route => route.fielded)).size > 1);
  scoring.tiedAfterClears += Number(bestBy(best, route => route.cleared).length > 1);
  scoring.tiedAfterPrecision += Number(bestBy(best, route => route.precise).length > 1);
  scoring.tiedWithFightRounding += Number(bestBy(routes, route => route.roundedPerFight).length > 1);
  scoring.bestScoreSum += best[0].points;
  scoring.topRoutes += best.length;
  if (strategies.planner.wins === 5) {
    scoring.plannerDailyBest += Number(replay(day, strategies.planner.actions).total === best[0].points);
  }
}

for (let i = 0; i < count; i++) {
  const date = new Date(+start + i * 86400000).toISOString().slice(0, 10);
  const baseline = mode === 'fixed' ? dailyGauntlet(date) : undefined;
  for (const name of names) {
    const overrides = variants[name];
    const day = baseline
      ? { ...baseline, bosses: baseline.bosses.map(boss => overrides[boss.id] ? { ...boss, ...overrides[boss.id] } : boss) }
      : selectDailyGauntlet(date, (date, attempt) => generate(date, attempt, { ...bossOverrides, ...overrides }));
    const result = solve(day, true);
    if (mode === 'regenerate') assert.ok(result.openings === 3 && result.openingDuos.size >= 4 &&
      result.sweepsWithoutFourthWall && result.probability <= 0.0005, `${date}, ${name}`);
    record(totals[name], day, result);
  }
}

console.log(JSON.stringify({
  start: dateArg, count, mode,
  variants: Object.fromEntries(Object.entries(totals).map(([name, stats]) => {
    const { bosses, randomOdds, attemptSum, ...rest } = stats;
    return [name, { ...rest, bosses: Object.fromEntries(bosses),
      meanRandomOdds: randomOdds / count, meanAcceptedAttempt: attemptSum / count }];
  })),
}, null, 2));
