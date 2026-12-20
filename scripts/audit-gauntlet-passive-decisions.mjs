import assert from 'node:assert/strict';
import { remaining } from '../src/gauntlet/gauntlet.js';
import { abilities, eligible } from '../src/gauntlet/gauntlet-abilities.js';
import { dailyGauntlet, fight, generate, picking, selectDailyGauntlet, solve } from '../src/gauntlet/gauntlet-v4.js';
import { bossOverrides as speedPreview } from '../src/gauntlet/gauntlet-v6.js';
import { play } from './gauntlet-strategies.mjs';

const [dateArg = '2027-01-01', countArg = '365', mode = 'decisions', ...requested] = process.argv.slice(2);
const start = new Date(`${dateArg}T00:00:00Z`);
const count = Number(countArg);
assert.ok(Number.isFinite(+start) && Number.isSafeInteger(count) && count > 0);
assert.ok(['decisions', 'fixed', 'regenerate'].includes(mode));

const masteryFollowUp = ({ rating, used }) => Number(rating >= (used ? 6 : 5));
const heavyFollowUp = ({ stat, used }) => stat === 0 ? 2 - used : 0;
const heavyRest = ({ stat, consecutive }) => stat === 0 ? (consecutive ? 1 : 2) : 0;
const darkseid = '204-darkseid';
const thanos = '655-thanos';
const doomsday = '230-doomsday';
const doctorDoom = '222-doctor-doom';
const speedEleven = { tests: [1, 2, 4], challengeTargets: { 1: 11 } };
const utilityEleven = { tests: [0, 3, 4], challengeTargets: { 4: 11 } };
const evasion = { tests: [1, 3, 4], challengeTargets: { 1: 10 },
  rule: 'Lose 2 Utility unless you clear Tactics.', trigger: context => context.miss(3) };
const variants = {
  v4: {},
  'mastery-follow-up': { bonuses: { Mastery: masteryFollowUp } },
  'heavy-follow-up': { bonuses: { 'Heavy Hitter': heavyFollowUp } },
  'heavy-rest': { bonuses: { 'Heavy Hitter': heavyRest } },
  combined: { bonuses: { Mastery: masteryFollowUp, 'Heavy Hitter': heavyRest } },
  'darkseid-speed': { bosses: { [darkseid]: { tests: [1, 2, 4] } } },
  'darkseid-tactics': { bosses: { [darkseid]: { tests: [3, 2, 4] } } },
  'darkseid-speed-11': { bosses: { [darkseid]: speedEleven } },
  'darkseid-speed-10': { bosses: speedPreview },
  'darkseid-evasion': { bosses: { [darkseid]: evasion } },
  'darkseid-evasion-11': { bosses: { [darkseid]: { ...evasion, challengeTargets: { 1: 10, 3: 11 } } } },
  'thanos-utility-11': { bosses: { [thanos]: utilityEleven } },
  'diverse-finales': { bosses: { [darkseid]: speedEleven, [thanos]: utilityEleven } },
  'doomsday-speed': { bosses: { [doomsday]: { tests: [1, 2, 3], hit: 1, rule: 'Lose 2 Speed if either hero fought last time.' } } },
  'doom-utility': { bosses: { [doctorDoom]: { tests: [4, 3, 5], hit: 4, rule: 'Lose 2 Utility unless you clear Tech.' } } },
};
const names = requested.length ? requested : Object.keys(variants);
for (const name of names) assert.ok(Object.hasOwn(variants, name), name);

function withVariant({ bonuses = {} }, run) {
  const saved = Object.keys(bonuses).map(name => [name, abilities[name].bonus]);
  for (const [name, bonus] of Object.entries(bonuses)) abilities[name].bonus = bonus;
  try {
    return run();
  } finally {
    for (const [name, bonus] of saved) abilities[name].bonus = bonus;
  }
}

function applyOverrides(bosses, overrides = {}) {
  return bosses.map(boss => overrides[boss.id] ? { ...boss, ...overrides[boss.id] } : boss);
}

function observe(stats, round, lost, winning) {
  stats.opportunities++;
  const fight = stats.byFight[round];
  fight.opportunities++;
  if (!lost) return;
  stats.changed++;
  fight.changed++;
  if (lost === winning) {
    stats.essential++;
    fight.essential++;
  }
}

function emptyDecisions() {
  return { opportunities: 0, changed: 0, essential: 0,
    byFight: Array.from({ length: 5 }, () => ({ opportunities: 0, changed: 0, essential: 0 })) };
}

const passiveNames = Object.keys(abilities);
const newDecisionTotals = () => Object.fromEntries(passiveNames.map(name => [name, emptyDecisions()]));
const passives = newDecisionTotals();
const neutral = 'Audit control';
abilities[neutral] = {};

// Removing a stat bonus preserves the hero's identity throughout this prefix.
function lostPairs(boss, card, fights, winners) {
  const ownPairs = winners.filter(result => result.duo.includes(card));
  if (!ownPairs.length) return 0;
  if (card.ability === 'Regeneration') return remaining(card, fights) === 1 ? ownPairs.length : 0;

  const control = { ...card, ability: neutral };
  const replace = list => list.map(member => member === card ? control : member);
  const history = fights.map(entry => ({ duo: replace(entry.duo), roster: replace(entry.roster) }));
  return ownPairs.filter(result => !fight(boss, replace(result.duo), history).win).length;
}

function measureDecisions(day, expected, totals, firstRound = 0) {
  const roster = [], fights = [];
  let sweeps = 0;
  function visit() {
    const round = fights.length;
    if (round === 5) {
      sweeps++;
      return;
    }
    if (picking({ roster, fights })) {
      for (const card of day.packs[roster.length]) {
        roster.push(card);
        visit();
        roster.pop();
      }
      return;
    }

    const boss = day.bosses[round];
    const available = roster.filter(card => remaining(card, fights) > 0);
    const winners = available.flatMap((card, i) => available.slice(i + 1).map(partner =>
      fight(boss, [card, partner], fights))).filter(result => result.win);
    if (!winners.length) return;
    if (round >= firstRound) {
      for (const card of available) {
        if (card.ability === 'Fourth Wall') continue;
        observe(totals[card.ability], round, lostPairs(boss, card, fights, winners), winners.length);
      }
      if (roster.length > round + 2) {
        const earlyRecruit = roster.at(-1);
        const lost = winners.filter(result => result.duo.includes(earlyRecruit)).length;
        observe(totals['Fourth Wall'], round, lost, winners.length);
      }
    }
    for (const { duo } of winners) {
      fights.push({ duo, roster: roster.slice() });
      visit();
      fights.pop();
    }
  }
  visit();
  assert.equal(sweeps, expected.sweeps, day.date);
}

const trials = Object.fromEntries(names.map(name => [name, {
  noSweep: 0, lostOpeningGuarantee: 0, fourthWallRequired: 0, aboveCap: 0,
  ineligibleOffers: 0, daysWithAlternatives: 0, plannerSweeps: 0, immediateSweeps: 0,
  deadOpeningDuos: 0, randomOdds: 0, attemptSum: 0, maxAttempt: 0, bossRepeats: 0, previousBosses: [],
  lateAbilities: newDecisionTotals(), matchups: {},
}]));

function measureTrial(day, result, stats) {
  const planner = play(day, 'planner', { hiddenRatings: true, clues: 'bands' });
  const immediate = play(day, 'immediate', { hiddenRatings: true, clues: 'bands' });
  stats.noSweep += Number(!result.sweeps);
  stats.lostOpeningGuarantee += Number(result.openings < 3 || result.openingDuos.size < 4);
  stats.fourthWallRequired += Number(result.sweeps > 0 && !result.sweepsWithoutFourthWall);
  stats.aboveCap += Number(result.probability > 0.0005);
  stats.ineligibleOffers += day.packs.reduce((sum, pack, index) => sum + pack.filter(card =>
    !eligible(card, index + 1, day.bosses)).length, 0);
  stats.daysWithAlternatives += Number(result.finaleChoices.alternatives > 0);
  stats.plannerSweeps += Number(planner.wins === 5);
  stats.immediateSweeps += Number(immediate.wins === 5);
  stats.deadOpeningDuos += Number(!result.openingDuos.has(planner.opening));
  stats.randomOdds += result.probability;
  stats.attemptSum += day.attempt;
  stats.maxAttempt = Math.max(stats.maxAttempt, day.attempt);
  stats.bossRepeats += day.bosses.filter((boss, round) => boss.id === stats.previousBosses[round]).length;
  stats.previousBosses = day.bosses.map(boss => boss.id);
  day.bosses.forEach((boss, round) => {
    const fightNumber = round + 1;
    const matchup = stats.matchups[boss.name] ??= { fightNumber, days: 0, plannerEnteredUndefeated: 0, plannerWonUndefeated: 0 };
    matchup.days++;
    matchup.plannerEnteredUndefeated += Number(!planner.firstLoss || planner.firstLoss >= fightNumber);
    matchup.plannerWonUndefeated += Number(!planner.firstLoss || planner.firstLoss > fightNumber);
  });
}

for (let i = 0; i < count; i++) {
  const date = new Date(+start + i * 86400000).toISOString().slice(0, 10);
  const baseline = mode === 'regenerate' ? undefined : dailyGauntlet(date);
  if (mode === 'decisions') {
    measureDecisions(baseline, solve(baseline, true), passives);
    continue;
  }
  for (const name of names) {
    const variant = variants[name];
    withVariant(variant, () => {
      const day = baseline
        ? { ...baseline, bosses: applyOverrides(baseline.bosses, variant.bosses) }
        : selectDailyGauntlet(date, (date, attempt) => generate(date, attempt, variant.bosses));
      const result = solve(day, true);
      if (mode === 'regenerate') {
        assert.ok(result.openings === 3 && result.openingDuos.size >= 4 &&
          result.sweepsWithoutFourthWall > 0 && result.probability <= 0.0005, date);
      }
      measureTrial(day, result, trials[name]);
      measureDecisions(day, result, trials[name].lateAbilities, 3);
    });
  }
}

console.log(JSON.stringify({
  start: start.toISOString().slice(0, 10), count, mode,
  ...(mode === 'decisions' ? { passives } : { trials: Object.fromEntries(Object.entries(trials).map(([name, stats]) => {
    const { randomOdds, attemptSum, previousBosses, lateAbilities, ...rest } = stats;
    const abilitiesAt = round => Object.fromEntries(Object.entries(lateAbilities).map(([ability, { byFight }]) => [ability, byFight[round]]));
    return [name, { ...rest, fightFour: abilitiesAt(3), finale: abilitiesAt(4),
      meanRandomOdds: randomOdds / count, meanAcceptedAttempt: attemptSum / count }];
  })) }),
}, null, 2));
