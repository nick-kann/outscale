import assert from 'node:assert/strict';
import { remaining, usesSpent } from '../src/gauntlet/gauntlet.js';
import { eligible } from '../src/gauntlet/gauntlet-abilities.js';
import { selectDailyGauntlet } from '../src/gauntlet/gauntlet-v4.js';
import { dailyGauntlet, fight, generate, picking, replay, solve } from '../src/gauntlet/gauntlet-v6.js';
import { play } from './gauntlet-strategies.mjs';

const [dateArg = '2027-01-01', countArg = '365', mode = 'matched', ...requested] = process.argv.slice(2);
const start = new Date(`${dateArg}T00:00:00Z`);
const count = Number(countArg);
assert.ok(Number.isFinite(+start) && Number.isSafeInteger(count) && count > 0);
assert.ok(['matched', 'regenerate'].includes(mode));

const cases = {
  v6: {},
  'pack-four-5': { bands: { 3: [4, 5] } },
  'pack-five-5': { bands: { 4: [5, 7] } },
  'final-pack-5': { bands: { 5: [5, 7] } },
  'first-recruit-3': { firstStamina: 3 },
  'starter-rest-two': { restForFinale: 2 },
  'starter-rest-three': { restForFinale: 3 },
};
const names = requested.length ? requested : Object.keys(cases);
for (const name of names) assert.ok(Object.hasOwn(cases, name), name);

function candidateFor({ bands, firstStamina, restForFinale }) {
  return (date, attempt) => {
    const day = generate(date, attempt, bands);
    if (!firstStamina && !restForFinale) return day;
    const [first, ...later] = day.packs;
    const starters = first.map(card => {
      if (firstStamina) return { ...card, stamina: firstStamina };
      return card.stamina === 2 ? { ...card, restForFinale } : card;
    });
    return { ...day, packs: [starters, ...later] };
  };
}

function emptyUsage() {
  return { runs: 0, startersLate: 0, unused: Array(6).fill(0), late: Array(6).fill(0), finale: Array(6).fill(0) };
}

function recordUsage(stats, roster, fights) {
  stats.runs++;
  const fielded = new Set(fights.flatMap(entry => entry.duo));
  const late = new Set(fights.slice(3).flatMap(entry => entry.duo));
  stats.startersLate += Number(roster.slice(0, 2).some(card => late.has(card)));
  roster.forEach((card, i) => {
    stats.unused[i] += Number(!fielded.has(card));
    stats.late[i] += Number(late.has(card));
    stats.finale[i] += Number(fights.at(-1).duo.includes(card));
  });
}

function measureSweeps(day, expected, stats) {
  const roster = [], fights = [];
  let sweeps = 0;
  function walk() {
    const round = fights.length;
    if (round === 5) {
      sweeps++;
      recordUsage(stats, roster, fights);
      return;
    }
    if (picking({ roster, fights })) {
      for (const card of day.packs[roster.length]) {
        roster.push(card);
        walk();
        roster.pop();
      }
      return;
    }
    const available = roster.filter(card => remaining(card, fights) > 0);
    assert.ok(available.length >= 2, day.date);
    available.forEach((card, i) => available.slice(i + 1).forEach(partner => {
      const result = fight(day.bosses[round], [card, partner], fights);
      if (!result.win) return;
      fights.push({ duo: result.duo, roster: roster.slice() });
      walk();
      fights.pop();
    }));
  }
  walk();
  assert.equal(sweeps, expected.sweeps, day.date);
}

const forcedOddsByRoster = new Map();

function forcedOddsForRoster(recruits) {
  const key = recruits.map(card => [card.stamina, card.restForFinale ?? 0, Number(card.ability === 'Fourth Wall')].join(':')).join(',');
  if (forcedOddsByRoster.has(key)) return forcedOddsByRoster.get(key);

  const fights = [];
  function visit(recruited) {
    const roster = recruits.slice(0, recruited);
    if (picking({ roster, fights })) return visit(recruited + 1);
    const available = roster.filter(card => remaining(card, fights) > 0);
    assert.ok(available.length >= 2, key);
    if (fights.length === 4) return Number(available.length === 2);

    let odds = 0;
    available.forEach((card, i) => available.slice(i + 1).forEach(partner => {
      fights.push({ duo: [card, partner], roster });
      odds += visit(recruited);
      fights.pop();
    }));
    return odds / (available.length * (available.length - 1) / 2);
  }

  const odds = visit(0);
  forcedOddsByRoster.set(key, odds);
  return odds;
}

function randomForcedOdds(packs, recruits = []) {
  if (recruits.length === packs.length) return forcedOddsForRoster(recruits);
  return packs[recruits.length].reduce((sum, card) => sum + randomForcedOdds(packs, [...recruits, card]), 0) / 3;
}

function emptyStats() {
  return { noSweep: 0, openingMiss: 0, fourthWallRequired: 0, aboveCap: 0,
    plannerSweeps: 0, immediateSweeps: 0, plannerForced: 0, immediateForced: 0, plannerAlternatives: 0,
    plannerThirdUse: 0,
    daysWithAlternativeFinale: 0, daysAllSweepFinalesForced: 0, randomOdds: 0, randomForced: 0,
    attemptSum: 0, maxAttempt: 0, offered: Array.from({ length: 6 }, () => new Set()),
    plannerUsage: emptyUsage(), sweepUsage: emptyUsage() };
}

function record(stats, day, result) {
  const settings = { hiddenRatings: true, clues: 'bands' };
  const planner = play(day, 'planner', settings);
  const immediate = play(day, 'immediate', settings);
  const { roster, fights } = replay(day, planner.actions);
  recordUsage(stats.plannerUsage, roster, fights);
  measureSweeps(day, result, stats.sweepUsage);
  stats.noSweep += Number(!result.sweeps);
  stats.openingMiss += Number(result.openings < 3 || result.openingDuos.size < 4);
  stats.fourthWallRequired += Number(result.sweeps > 0 && !result.sweepsWithoutFourthWall);
  stats.aboveCap += Number(result.probability > 0.0005);
  stats.plannerSweeps += Number(planner.wins === 5);
  stats.immediateSweeps += Number(immediate.wins === 5);
  stats.plannerForced += Number(planner.forced);
  stats.immediateForced += Number(immediate.forced);
  stats.plannerAlternatives += Number(planner.finaleAlternatives);
  stats.plannerThirdUse += Number(usesSpent(roster[0], fights) === 3);
  stats.daysWithAlternativeFinale += Number(result.finaleChoices.alternatives > 0);
  stats.daysAllSweepFinalesForced += Number(result.sweeps > 0 && result.finaleChoices.sweepable === result.finaleChoices.forced);
  stats.randomOdds += result.probability;
  stats.randomForced += randomForcedOdds(day.packs);
  stats.attemptSum += day.attempt;
  stats.maxAttempt = Math.max(stats.maxAttempt, day.attempt);
  day.packs.forEach((pack, i) => pack.forEach(card => {
    assert.ok(eligible(card, i + 1, day.bosses), `${day.date}, ${card.name}`);
    assert.ok(card.stamina >= 2 && card.stamina <= 3, card.name);
    stats.offered[i].add(card.id);
  }));
}

const totals = Object.fromEntries(names.map(name => [name, emptyStats()]));
const generateCandidate = Object.fromEntries(names.map(name => [name, candidateFor(cases[name])]));
for (let i = 0; i < count; i++) {
  const date = new Date(+start + i * 86400000).toISOString().slice(0, 10);
  const baseline = mode === 'matched' ? dailyGauntlet(date) : undefined;
  for (const name of names) {
    const generateDay = generateCandidate[name];
    const day = baseline ? generateDay(date, baseline.attempt) : selectDailyGauntlet(date, generateDay);
    if (baseline) {
      assert.deepEqual(day.bosses, baseline.bosses);
      const firstChanged = Object.keys(cases[name].bands ?? {}).map(Number)[0] ?? day.packs.length;
      const ids = ({ packs }) => packs.slice(0, firstChanged).map(pack => pack.map(card => card.id));
      assert.deepEqual(ids(day), ids(baseline));
    }
    const result = solve(day, true);
    if (mode === 'regenerate') {
      assert.ok(result.openings === 3 && result.openingDuos.size >= 4 &&
        result.sweepsWithoutFourthWall && result.probability <= 0.0005, `${date}, ${name}`);
    }
    record(totals[name], day, result);
  }
}

console.log(JSON.stringify({
  start: dateArg, count, mode,
  cases: Object.fromEntries(Object.entries(totals).map(([name, stats]) => {
    const { attemptSum, randomOdds, randomForced, offered, ...rest } = stats;
    return [name, { ...rest, meanAcceptedAttempt: attemptSum / count, meanRandomOdds: randomOdds / count,
      meanRandomForcedOdds: randomForced / count,
      uniqueOffersByPack: offered.map(set => set.size), uniqueOffers: new Set(offered.flatMap(set => [...set])).size }];
  })),
}, null, 2));
