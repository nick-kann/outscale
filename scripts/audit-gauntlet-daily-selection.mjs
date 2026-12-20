import assert from 'node:assert/strict';
import { hashSeed } from '../src/shared/game.js';
import { tiers } from '../src/gauntlet/gauntlet-v3.js';
import { dailyGauntlet, generate, solve } from '../src/gauntlet/gauntlet-v6.js';
import { dailyGauntlet as rotatingDaily, generate as generateWithRotation } from '../src/gauntlet/gauntlet-v7.js';
import { play } from './gauntlet-strategies.mjs';

const [dateArg = '2027-01-01', countArg = '365', ...requested] = process.argv.slice(2);
const first = new Date(`${dateArg}T00:00:00Z`);
const count = Number(countArg);
assert.ok(Number.isFinite(+first) && Number.isSafeInteger(count) && count > 0);

const millisecondsPerDay = 86400000;
const limit = 96;
const availablePolicies = ['v6', 'openings-first', 'scheduled', 'pair-planning', 'week-planning', 'week-rotation',
  'finale-preferred', 'finale-planning', 'finale-locked', 'pair-finales', 'week-finales', 'direct-finales', 'direct-openings'];
const policies = requested.length ? requested : availablePolicies;
for (const policy of policies) assert.ok(availablePolicies.includes(policy), policy);

function candidatesFor(date, generateDay, preferredFinale) {
  const candidates = [];
  for (let attempt = 0; ; attempt++) {
    const day = generateDay(date, attempt);
    const result = solve(day, true);
    if (result.openings === 3 && result.openingDuos.size >= 4 &&
        result.sweepsWithoutFourthWall && result.probability <= 0.0005) {
      candidates.push({ day, result });
    }
    if (attempt >= limit - 1 && candidates.some(({ day }) => !preferredFinale || day.bosses.at(-1).id === preferredFinale)) return candidates;
  }
}

// Each tier runs through its three favorites in three days. The first slot is
// fixed for that tier so shuffling the other two never repeats a favorite.
function scheduledBosses(dayIndex) {
  return tiers.map((tier, round) => {
    const slot = dayIndex + round;
    const block = Math.floor(slot / tier.length);
    const firstBoss = round % tier.length;
    const order = [firstBoss, (firstBoss + 1) % tier.length, (firstBoss + 2) % tier.length];
    if (hashSeed(`gauntlet/rotation/${round}/${block}`) % 2) [order[1], order[2]] = [order[2], order[1]];
    return tier[order[slot - block * tier.length]].id;
  });
}

function repeats(bosses, previous) {
  return bosses.filter((boss, round) => boss.id === previous[round]).length;
}

function select(candidates, policy, previous, scheduled) {
  const preferredFinale = scheduled.at(-1);
  const eligible = policy === 'finale-locked'
    ? candidates.filter(({ day }) => day.bosses.at(-1).id === preferredFinale)
    : candidates;
  const inBudget = eligible.filter(({ day }) => day.attempt < limit);
  function rank({ day, result }) {
    const greedy = Number(result.greedySweep);
    const duplicate = repeats(day.bosses, previous);
    if (policy === 'v6' || policy === 'finale-locked') return greedy;
    if (policy === 'openings-first') return 6 * greedy + 9 - result.openingDuos.size;
    if (policy === 'scheduled') return 6 * greedy + day.bosses.length - repeats(day.bosses, scheduled);
    const differentFinale = Number(day.bosses.at(-1).id !== preferredFinale);
    if (policy === 'finale-preferred') return 2 * differentFinale + greedy;
    if (policy === 'finale-planning') return 2 * greedy + differentFinale;
    if (policy === 'week-rotation') return 2 * duplicate + greedy;
    return 6 * greedy + duplicate;
  }

  let best = eligible[0], bestRank = Infinity;
  for (const candidate of inBudget) {
    const value = rank(candidate);
    if (value === 0) return { ...candidate, searched: candidate.day.attempt + 1 };
    if (value >= bestRank) continue;
    best = candidate;
    bestRank = value;
  }
  return { ...best, searched: Math.max(limit, best.day.attempt + 1) };
}

// Keep the V6 choice unless it would repeat the preceding finale inside a
// group. Only replace it with at least as many sweepable openings.
function avoidFinaleRepeat(candidates, baseline, previous) {
  const previousFinale = previous.at(-1);
  if (baseline.day.bosses.at(-1).id !== previousFinale) return baseline;
  const replacement = candidates.find(({ day, result }) => day.attempt < limit &&
    day.bosses.at(-1).id !== previousFinale && result.greedySweep === baseline.result.greedySweep &&
    result.openingDuos.size >= baseline.result.openingDuos.size);
  return replacement
    ? { ...replacement, searched: Math.max(baseline.searched, replacement.day.attempt + 1) }
    : { ...baseline, searched: Math.max(baseline.searched, limit) };
}

function emptyStats() {
  return { previous: [], selectedBefore: [], groupWork: 0, attempts: 0, maxAttempts: 0, coldWork: 0, maxColdWork: 0,
    repeatedByRound: Array(5).fill(0), repeatedDayPairs: 0, longestStreak: Array(5).fill(0), streaks: Array(5).fill(0),
    plannerSweeps: 0, immediateSweeps: 0, plannerOnly: 0, immediateOnly: 0, plannerDeadOpening: 0,
    plannerForced: 0, immediateForced: 0, plannerAlternative: 0, forcedOnlyDays: 0, daysWithAlternative: 0,
    planningRequired: 0, viableOpeningDuos: 0, randomOdds: 0, bosses: {}, heroes: new Set() };
}

const totals = Object.fromEntries(policies.map(name => [name, emptyStats()]));

function record(stats, day, result, searched) {
  const settings = { hiddenRatings: true, clues: 'bands' };
  const planner = play(day, 'planner', settings);
  const immediate = play(day, 'immediate', settings);
  const planned = planner.wins === 5, current = immediate.wins === 5;
  stats.plannerSweeps += Number(planned);
  stats.immediateSweeps += Number(current);
  stats.plannerOnly += Number(planned && !current);
  stats.immediateOnly += Number(current && !planned);
  stats.plannerDeadOpening += Number(!result.openingDuos.has(planner.opening));
  stats.plannerForced += Number(planner.forced);
  stats.immediateForced += Number(immediate.forced);
  stats.plannerAlternative += Number(planner.finaleAlternatives);
  const finale = result.finaleChoices;
  stats.forcedOnlyDays += Number(finale.forced === finale.sweepable);
  stats.daysWithAlternative += Number(finale.alternatives > 0);
  stats.planningRequired += Number(!result.greedySweep);
  stats.viableOpeningDuos += result.openingDuos.size;
  stats.randomOdds += result.probability;
  stats.attempts += searched;
  stats.maxAttempts = Math.max(stats.maxAttempts, searched);
  stats.coldWork += stats.groupWork;
  stats.maxColdWork = Math.max(stats.maxColdWork, stats.groupWork);
  stats.repeatedDayPairs += Number(repeats(day.bosses, stats.previous) > 0);
  day.bosses.forEach((boss, round) => {
    const repeated = stats.previous[round] === boss.id;
    stats.repeatedByRound[round] += Number(repeated);
    stats.streaks[round] = repeated ? stats.streaks[round] + 1 : 1;
    stats.longestStreak[round] = Math.max(stats.longestStreak[round], stats.streaks[round]);
    stats.bosses[boss.name] = (stats.bosses[boss.name] ?? 0) + 1;
  });
  stats.previous = day.bosses.map(boss => boss.id);
  day.packs.flat().forEach(card => stats.heroes.add(card.id));
}

const firstDay = +first / millisecondsPerDay;
// Pre-roll enough days for both anchored selectors. Calendar reporting begins
// at the requested start, including for the first repeat comparison.
for (let offset = -7; offset < count; offset++) {
  const dayIndex = firstDay + offset;
  const clock = new Date(dayIndex * millisecondsPerDay);
  const date = clock.toISOString().slice(0, 10);
  const scheduled = scheduledBosses(dayIndex);
  const candidates = candidatesFor(date, generate, policies.includes('finale-locked') ? scheduled.at(-1) : undefined);
  const baseline = select(candidates, 'v6', [], scheduled);
  const direct = policies.some(name => name.startsWith('direct-'))
    ? candidatesFor(date, generateWithRotation) : undefined;
  for (const name of policies) {
    const stats = totals[name];
    const anchor = name.startsWith('pair-') ? dayIndex % 2 === 0 :
      name.startsWith('week-') ? clock.getUTCDay() === 1 : true;
    if (anchor) {
      stats.selectedBefore = [];
      stats.groupWork = 0;
    }
    let choice;
    if (name.startsWith('direct-')) {
      choice = select(direct, name === 'direct-openings' ? 'openings-first' : 'v6', [], scheduled);
    } else if (name === 'pair-finales' || name === 'week-finales') {
      choice = avoidFinaleRepeat(candidates, baseline, stats.selectedBefore);
    } else {
      choice = select(candidates, name, stats.selectedBefore, scheduled);
    }
    const { day, result, searched } = choice;
    if (name === 'v6') assert.equal(day.attempt, dailyGauntlet(date).attempt, date);
    if (name === 'direct-openings') {
      assert.equal(day.attempt, rotatingDaily(date).attempt, date);
      assert.equal(day.bosses.at(-1).id, scheduled.at(-1), date);
    }
    stats.selectedBefore = day.bosses.map(boss => boss.id);
    stats.groupWork += searched;
    if (offset >= 0) record(stats, day, result, searched);
  }
}

console.log(JSON.stringify({
  start: dateArg, count,
  policies: Object.fromEntries(Object.entries(totals).map(([name, stats]) => {
    const { previous, selectedBefore, groupWork, streaks, attempts, coldWork, randomOdds, viableOpeningDuos, heroes, ...rest } = stats;
    return [name, { ...rest, meanSearched: attempts / count, meanColdSearch: coldWork / count,
      meanRandomOdds: randomOdds / count, meanViableOpeningDuos: viableOpeningDuos / count, uniqueHeroes: heroes.size }];
  })),
}, null, 2));
