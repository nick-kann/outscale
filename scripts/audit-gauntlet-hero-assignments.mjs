import assert from 'node:assert/strict';
import { remaining } from '../src/gauntlet/gauntlet.js';
import { abilities, eligible, heroes } from '../src/gauntlet/gauntlet-abilities.js';
import { dailyGauntlet, fight, picking, replay, solve } from '../src/gauntlet/gauntlet-v7.js';
import { play } from './gauntlet-strategies.mjs';

const [dateArg = '2027-01-01', countArg = '365', mode = 'offers', ...requested] = process.argv.slice(2);
const start = new Date(`${dateArg}T00:00:00Z`);
const count = Number(countArg);
assert.ok(Number.isFinite(+start) && Number.isSafeInteger(count) && count > 0);
assert.ok(['offers', 'fixed', 'regenerate'].includes(mode));

const armorTech = { '697-vision': 'Overclock', '635-steel': 'Overclock', '703-war-machine': 'Overclock' };
const armorFlex = { '360-jessica-cruz': 'Wild Card', 'superman-dcu': 'Burst Speed' };
const utilityTech = { '261-firestorm': 'Wild Card', 'mister-miracle': 'Wild Card', '145-cable': 'Overclock' };
const variants = {
  v7: {},
  'armor-tech': armorTech,
  'armor-flex': armorFlex,
  'jessica-wild': { '360-jessica-cruz': 'Wild Card' },
  'superman-speed': { 'superman-dcu': 'Burst Speed' },
  'mastery-specialists': { '583-sentry': 'Burst Speed', '517-phoenix': 'Wild Card' },
  'utility-tech': utilityTech,
  'terrific-overclock': { 'mister-terrific-dcu': 'Overclock' },
  'firestorm-wild': { '261-firestorm': 'Wild Card' },
  'miracle-wild': { 'mister-miracle': 'Wild Card' },
  'miracle-prep': { 'mister-miracle': 'Prep Time' },
  'cable-overclock': { '145-cable': 'Overclock' },
  'rogue-wild': { '567-rogue': 'Wild Card' },
  combined: { ...armorFlex, ...utilityTech },
};
const names = requested.length ? requested : Object.keys(variants);
for (const name of names) assert.ok(Object.hasOwn(variants, name), name);
const targets = new Set(Object.values(variants).flatMap(assignments => Object.keys(assignments)));

const neutral = 'Audit control';
abilities[neutral] = {};
const strategy = { hiddenRatings: true, clues: 'bands' };

function sweepUsage(day, expected) {
  const roster = [], fights = [];
  const fielded = new Map(), finale = new Map();
  let sweeps = 0;

  function visit() {
    const round = fights.length;
    if (round === 5) {
      sweeps++;
      for (const card of new Set(fights.flatMap(result => result.duo))) {
        fielded.set(card, (fielded.get(card) ?? 0) + 1);
      }
      for (const card of fights.at(-1).duo) finale.set(card, (finale.get(card) ?? 0) + 1);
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
    const available = roster.filter(card => remaining(card, fights) > 0);
    available.forEach((card, i) => available.slice(i + 1).forEach(partner => {
      const result = fight(day.bosses[round], [card, partner], fights);
      if (!result.win) return;
      fights.push({ duo: result.duo, roster: roster.slice() });
      visit();
      fights.pop();
    }));
  }

  visit();
  assert.equal(sweeps, expected.sweeps, day.date);
  return { fielded, finale };
}

function withoutPassive(day, matches) {
  return { ...day, packs: day.packs.map(pack => pack.map(card => matches(card)
    ? { ...card, ability: neutral, stamina: 2 } : card)) };
}

function newCardStats(assignments = {}) {
  return new Map(heroes.filter(card => mode === 'offers' || targets.has(card.id))
    .map(({ id, name, price, ability }) => [id, { name, price, ability: assignments[id] ?? ability, offers: 0,
      mustField: 0, unusedOnSweeps: 0, finaleOnSweep: 0, passiveEssential: 0, passiveChangedOdds: 0,
      plannerPicks: 0, offeredByPack: Array(6).fill(0) }]));
}

function recordCards(cards, day, result, planner) {
  const { fielded, finale } = sweepUsage(day, result);
  const recruited = new Set(replay(day, planner.actions).roster);
  day.packs.forEach((pack, packIndex) => pack.forEach(card => {
    const stats = cards.get(card.id);
    if (!stats) return;
    const uses = fielded.get(card) ?? 0;
    stats.offers++;
    stats.offeredByPack[packIndex]++;
    stats.plannerPicks += Number(recruited.has(card));
    if (!result.sweeps) return;
    stats.mustField += Number(uses === result.sweeps);
    stats.unusedOnSweeps += Number(uses === 0);
    stats.finaleOnSweep += Number(finale.has(card));
    if (!fielded.has(card) && card.ability !== 'Fourth Wall') return;
    const control = solve(withoutPassive(day, candidate => card === candidate), true);
    stats.passiveEssential += Number(!control.sweeps);
    stats.passiveChangedOdds += Number(Math.abs(control.probability - result.probability) > 1e-12);
  }));
}

const byId = new Map(heroes.map(card => [card.id, card]));

// The trials run synchronously in the audit process. Restore original cards so
// every baseline and every comparison starts with its own intended roster.
function withAssignments(assignments, run) {
  const edits = Object.entries(assignments).map(([id, ability]) => {
    const card = byId.get(id);
    const previous = { ability: card.ability, text: card.text, stamina: card.stamina };
    const { text, stamina = 2 } = abilities[ability];
    return { card, previous, next: { ability, text, stamina } };
  });
  try {
    for (const { card, next } of edits) Object.assign(card, next);
    return run();
  } finally {
    for (const { card, previous } of edits) Object.assign(card, previous);
  }
}

const cards = mode === 'offers' ? newCardStats() : undefined;
const trials = mode === 'offers' ? undefined : Object.fromEntries(names.map(name => [name, { cards: newCardStats(variants[name]),
  affected: 0, noSweep: 0, changedSweepOdds: 0, openingMiss: 0, fourthWallRequired: 0, aboveCap: 0,
  ineligibleOffers: 0, armorEssentialDays: 0, masteryEssentialDays: 0, alternativeFinales: 0,
  plannerSweeps: 0, immediateSweeps: 0, plannerForced: 0, randomOdds: 0 }]));

function measureVariant(stats, day, result, original, assignments) {
  const planner = play(day, 'planner', strategy);
  const immediate = play(day, 'immediate', strategy);
  stats.affected += Number(day.packs.flat().some(card => Object.hasOwn(assignments, card.id)));
  stats.noSweep += Number(!result.sweeps);
  if (original) stats.changedSweepOdds += Number(Math.abs(result.probability - original.probability) > 1e-12);
  stats.openingMiss += Number(result.openings < 3 || result.openingDuos.size < 4);
  stats.fourthWallRequired += Number(result.sweeps > 0 && !result.sweepsWithoutFourthWall);
  stats.aboveCap += Number(result.probability > 0.0005);
  stats.ineligibleOffers += day.packs.reduce((sum, pack, i) => sum + pack.filter(card => !eligible(card, i + 1, day.bosses)).length, 0);
  if (result.sweeps) {
    stats.armorEssentialDays += Number(!solve(withoutPassive(day, card => card.ability === 'Armor'), true).sweeps);
    stats.masteryEssentialDays += Number(!solve(withoutPassive(day, card => card.ability === 'Mastery'), true).sweeps);
  }
  stats.alternativeFinales += Number(result.finaleChoices.alternatives > 0);
  stats.plannerSweeps += Number(planner.wins === 5);
  stats.immediateSweeps += Number(immediate.wins === 5);
  stats.plannerForced += Number(planner.forced);
  stats.randomOdds += result.probability;
  recordCards(stats.cards, day, result, planner);
}

for (let i = 0; i < count; i++) {
  const date = new Date(+start + i * 86400000).toISOString().slice(0, 10);
  const baseline = mode === 'regenerate' ? undefined : dailyGauntlet(date);
  const original = baseline && solve(baseline, true);
  if (mode === 'offers') {
    recordCards(cards, baseline, original, play(baseline, 'planner', strategy));
    continue;
  }
  for (const name of names) {
    const assignments = variants[name];
    withAssignments(assignments, () => {
      const day = baseline ?? dailyGauntlet(date);
      const result = solve(day, true);
      if (mode === 'regenerate') assert.ok(result.openings === 3 && result.openingDuos.size >= 4 &&
        result.sweepsWithoutFourthWall && result.probability <= 0.0005, `${date}, ${name}`);
      measureVariant(trials[name], day, result, original, assignments);
    });
  }
}

console.log(JSON.stringify({
  start: dateArg, count, mode,
  ...(mode === 'offers' ? { cards: Object.fromEntries(cards) } : {
    trials: Object.fromEntries(Object.entries(trials).map(([name, { cards, randomOdds, ...stats }]) =>
      [name, { ...stats, cards: Object.fromEntries(cards), meanRandomOdds: randomOdds / count }])),
  }),
}, null, 2));
