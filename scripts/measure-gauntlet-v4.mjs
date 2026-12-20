import assert from 'node:assert/strict';
import { remaining } from '../src/gauntlet/gauntlet.js';
import { abilities, eligible, heroes } from '../src/gauntlet/gauntlet-abilities.js';
import { dailyGauntlet, fight, picking, solve } from '../src/gauntlet/gauntlet-v4.js';

const start = new Date(`${process.argv[2] ?? '2027-01-01'}T00:00:00Z`);
const count = Number(process.argv[3] ?? 365);
assert.ok(Number.isFinite(+start) && Number.isSafeInteger(count) && count > 0);

// Walk only undefeated prefixes, but weight each branch by all legal choices.
// Use the production scorer and verify the sweep count, odds and top score.
function measureDay(day, expected, bossRates) {
  const roster = [], fights = [];
  const usage = new Map();
  const neverFielded = Array(6).fill(0);
  const finaleChoices = { prefixes: 0, forced: 0, multipleWinners: 0 };
  let sweeps = 0, bestScore = -1, bestTies = 0, probability = 0;
  let sweepsWithForcedFinale = 0, perfect = 0;

  function visit(score, weight) {
    if (picking({ roster, fights })) {
      for (const card of day.packs[roster.length]) {
        roster.push(card);
        visit(score, weight / 3);
        roster.pop();
      }
      return;
    }
    const round = fights.length;
    const boss = day.bosses[round];
    const available = roster.filter(card => remaining(card, fights) > 0);
    const pairs = available.flatMap((a, i) => available.slice(i + 1).map(b => [a, b]));
    assert.ok(pairs.length > 0, day.date);
    const winners = pairs.map(duo => fight(boss, duo, fights)).filter(result => result.win);
    const pairWeight = weight / pairs.length;
    const rates = bossRates.get(boss.name) ?? { fight: round + 1, entered: 0, won: 0 };
    rates.entered += weight;
    rates.won += winners.length * pairWeight;
    bossRates.set(boss.name, rates);

    if (round === 4 && winners.length) {
      finaleChoices.prefixes++;
      finaleChoices.forced += Number(pairs.length === 1);
      finaleChoices.multipleWinners += Number(winners.length > 1);
    }
    for (const result of winners) {
      fights.push({ duo: result.duo, roster: roster.slice() });
      const total = score + result.score;
      if (round === 4) {
        sweeps++;
        probability += pairWeight;
        sweepsWithForcedFinale += Number(pairs.length === 1);
        perfect += Number(total === 75);
        if (total > bestScore) {
          bestScore = total;
          bestTies = 0;
        }
        bestTies += Number(total === bestScore);
        const fielded = new Set(fights.flatMap(entry => entry.duo));
        roster.forEach((card, i) => {
          if (fielded.has(card)) usage.set(card.id, (usage.get(card.id) ?? 0) + 1);
          else neverFielded[i]++;
        });
      } else {
        visit(total, pairWeight);
      }
      fights.pop();
    }
  }

  visit(0, 1);
  assert.equal(sweeps, expected.sweeps, day.date);
  assert.equal(bestScore, expected.best.total, day.date);
  assert.ok(Math.abs(probability - expected.probability) < 1e-12, day.date);
  assert.deepEqual(expected.finaleChoices, {
    sweepable: finaleChoices.prefixes, alternatives: finaleChoices.multipleWinners, forced: finaleChoices.forced,
  }, day.date);
  return { usage, neverFielded, finaleChoices, sweepsWithForcedFinale, bestTies, perfect };
}

const trials = [
  { label: 'Mastery at 6+', name: 'Mastery', bonus: ({ rating }) => Number(rating >= 6) },
  { label: 'Heavy Hitter +1', name: 'Heavy Hitter', bonus: ({ stat }) => Number(stat === 0) },
];
for (const trial of trials) {
  trial.results = { noSweep: 0, loseOpeningGuarantee: 0, ineligibleOffers: 0, changedOdds: 0, randomOdds: 0 };
}

const bosses = new Map();
const heroRates = new Map(heroes.map(({id, name, ability}) => [id, {name, ability, offers: 0, every: 0, none: 0}]));
const metrics = {
  sweeps: 0, sweepsWithForcedFinale: 0, tiedBestDays: 0, bestRoutes: 0,
  perfectDays: 0, randomOdds: 0, forcedOnlyDays: 0, daysWithMultipleWinningFinalPairs: 0,
};
const finale = { prefixes: 0, forced: 0, multipleWinners: 0 };
const unused = Array(6).fill(0);
const easierFinale = { daysWithMultipleWinningFinalPairs: 0, aboveRandomCap: 0, randomOdds: 0 };
const easierBossRates = new Map();

for (let i = 0; i < count; i++) {
  const date = new Date(+start + i * 86400000).toISOString().slice(0, 10);
  const day = dailyGauntlet(date);
  const baseline = solve(day, true);
  assert.ok(baseline.openings === 3 && baseline.openingDuos.size >= 4 &&
    baseline.sweepsWithoutFourthWall && baseline.probability <= 0.0005, date);
  const measured = measureDay(day, baseline, bosses);
  metrics.sweeps += baseline.sweeps;
  metrics.randomOdds += baseline.probability;
  metrics.sweepsWithForcedFinale += measured.sweepsWithForcedFinale;
  metrics.forcedOnlyDays += Number(measured.sweepsWithForcedFinale === baseline.sweeps);
  metrics.daysWithMultipleWinningFinalPairs += Number(measured.finaleChoices.multipleWinners > 0);
  metrics.tiedBestDays += Number(measured.bestTies > 1);
  metrics.bestRoutes += measured.bestTies;
  metrics.perfectDays += Number(measured.perfect > 0);
  for (const key of Object.keys(finale)) finale[key] += measured.finaleChoices[key];
  day.packs.forEach((pack, i) => {
    unused[i] += measured.neverFielded[i];
    for (const card of pack) {
      const rates = heroRates.get(card.id);
      const fielded = measured.usage.get(card.id) ?? 0;
      rates.offers++;
      rates.every += Number(fielded === baseline.sweeps);
      rates.none += Number(fielded === 0);
    }
  });

  const easierDay = { ...day, bosses: [...day.bosses.slice(0, -1), { ...day.bosses.at(-1), target: 11 }] };
  const easierResult = solve(easierDay, true);
  const easierMeasured = measureDay(easierDay, easierResult, easierBossRates);
  easierFinale.daysWithMultipleWinningFinalPairs += Number(easierMeasured.finaleChoices.multipleWinners > 0);
  easierFinale.aboveRandomCap += Number(easierResult.probability > 0.0005);
  easierFinale.randomOdds += easierResult.probability;

  for (const {name, bonus, results} of trials) {
    const ability = abilities[name];
    const original = ability.bonus;
    ability.bonus = bonus;
    try {
      const changed = solve(day, true);
      results.noSweep += Number(!changed.sweeps);
      results.loseOpeningGuarantee += Number(changed.openings < 3 || changed.openingDuos.size < 4);
      results.changedOdds += Number(Math.abs(changed.probability - baseline.probability) > 1e-12);
      results.randomOdds += changed.probability;
      results.ineligibleOffers += day.packs.reduce((sum, pack, index) => sum + pack.filter(card =>
        card.ability === name && !eligible(card, index + 1, day.bosses)).length, 0);
    } finally {
      ability.bonus = original;
    }
  }
}

const byFight = Array.from({ length: 5 }, () => ({ entered: 0, won: 0 }));
for (const { fight, entered, won } of bosses.values()) {
  byFight[fight - 1].entered += entered;
  byFight[fight - 1].won += won;
}
const rate = ({ entered, won }) => won / entered;
const passives = new Map();
for (const {ability, offers, every, none} of heroRates.values()) {
  const totals = passives.get(ability) ?? { offers: 0, every: 0, none: 0 };
  totals.offers += offers;
  totals.every += every;
  totals.none += none;
  passives.set(ability, totals);
}

console.log(JSON.stringify({
  start: start.toISOString().slice(0, 10), count, ...metrics, randomOdds: metrics.randomOdds / count,
  finale, unused, fightWinRates: byFight.map(rate),
  bosses: Object.fromEntries([...bosses].map(([name, stats]) => [name, { ...stats, winRate: rate(stats) }])),
  easierFinale: { ...easierFinale, randomOdds: easierFinale.randomOdds / count },
  trials: Object.fromEntries(trials.map(({label, results}) => [label, {...results, randomOdds: results.randomOdds / count}])),
  passives: Object.fromEntries(passives), heroes: Object.fromEntries(heroRates),
}, null, 2));
