// Audit the production solver against explicit screening rules for every frozen shop.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isAbsolute } from 'node:path';
import { tidesDraft } from '../harbor-tides.js';
import { createTrial, dailyOffers, relicsV4, unlockedRelics } from '../relics/rules.js';
import { enumerate, solve } from '../relics/solve.js';

const read = path => JSON.parse(readFileSync(isAbsolute(path) ? path : new URL(path, import.meta.url)));
const v6 = process.argv[2] === '--v6';
const expanded = v6 || process.argv[2] === '--v5';
const calendar = read(v6 ? 'relics-v6.json' : expanded ? 'relics-v5.json' : process.argv[2] ?? 'relics-v4.json');
const catalog = process.argv[3] ? unlockedRelics(Number(process.argv[3])) : relicsV4;
const roster = read(expanded ? '../roster-v8.json' : '../roster-v6.json');
const ratings = read(expanded ? '../ratings-v9.json' : '../ratings-v8.json');
const bosses = read('tides-encounters.json');
const firstYearWinners = new Set();
const stats = catalog.map(({ id, price }) => ({
  id, price, offers: 0, first: 0, second: 0, third: 0, optimum: 0, onlyOptimum: 0, exclusiveTeams: 0,
}));
const triplets = new Set();
const report = [];
const fives = { available: 0, competitive: 0, optimal: 0 };
if (v6) assert.equal(calendar.length, 504);

for (const [offset, entry] of calendar.entries()) {
  const day = new Date(Date.UTC(2026, 11, 23 + offset)).toISOString().slice(0, 10);
  const game = createTrial(tidesDraft(day, calendar, roster, bosses), ratings, catalog, v6 ? 'relics-6' : undefined);
  const offers = dailyOffers(entry, catalog);
  assert.equal(offers.length, 3, day);
  assert.equal(new Set(offers.map(offer => offer.item)).size, 3, day);
  triplets.add([...entry.relics].sort().join('/'));
  const options = enumerate(game, offers);
  const control = solve(options, []);
  const result = solve(options, offers);
  const winning = options.filter(option => option.total === result.best);
  const greenWinners = winning.filter(option => option.green);
  const near = options.filter(option => option.total >= result.best - 10);
  const replacements = options.filter(option => option.green && option.total >= result.best - 13);
  assert.equal(result.best, Math.max(...options.map(option => option.total)), day);
  assert.ok(result.pass && result.best >= 380 && control.best >= 380, day);
  assert.ok(greenWinners.length > 0 && winning.length <= 3 && near.length <= 10, day);
  assert.ok(replacements.reduce((mask, option) => mask & option.mask, -1) === 0, day);
  assert.ok(options.some(option => option.a > option.b && option.a >= result.best - 15), day);
  assert.ok(options.some(option => option.b > option.a && option.b >= result.best - 15), day);
  assert.ok(near.some(option => option.item === undefined && option.green), day);

  const newTeams = offers.map(({ item }) => new Set(near.filter(option => option.item === item
    && option.green && !control.teams.has(option.mask)).map(option => option.mask)));
  for (const [position, { item }] of offers.entries()) {
    const exclusive = [...newTeams[position]].filter(mask =>
      newTeams.every((teams, i) => i === position || !teams.has(mask)));
    assert.ok(exclusive.length > 0, day + ' ' + catalog[item].id);
    const row = stats[item];
    row.offers++;
    row[['first', 'second', 'third'][position]]++;
    row.exclusiveTeams += exclusive.length;
    if (greenWinners.some(option => option.item === item)) row.optimum++;
    if (greenWinners.every(option => option.item === item)) row.onlyOptimum++;
  }

  if (offset < 365) {
    const winningMask = greenWinners.reduce((mask, option) => mask | option.mask, 0);
    for (const card of game.cards) {
      if (winningMask & (1 << card.index)) firstYearWinners.add(card.id);
    }
  }
  for (const option of near) {
    const picks = option.masks.map(mask => game.cards.filter(card => mask & (1 << card.index)).map(card => card.index));
    for (const [route, expected] of [option.a, option.b].entries()) {
      const score = game.score({ route, picks }, offers, option.item === undefined ? undefined : option);
      assert.equal(score.total, expected, day);
      assert.ok(score.scores.every(points => points <= 150), day);
      if (route === Number(option.b > option.a)) {
        assert.equal(score.scores.every(points => points >= 120), option.green, day);
      }
    }
  }
  if (v6) {
    const cards = game.cards.filter(c => c.price === 5);
    const mask = cards.reduce((bits, c) => bits | (1 << c.index), 0);
    // A full clear using only $5 recruits must use exactly three of them.
    const allFives = x => x.green && !(x.mask & ~mask);
    if (cards.length >= 3) fives.available++;
    if (near.some(allFives)) fives.competitive++;
    if (greenWinners.some(allFives)) fives.optimal++;
  }
  const plainWins = greenWinners.some(option => option.item === undefined);
  const itemWins = greenWinners.some(option => option.item !== undefined);
  report.push({
    best: result.best, base: control.best, gap: result.gap, tied: result.ties, near: near.length,
    teams: result.teams.size, baseTeams: control.teams.size, raised: result.best > control.best,
    plainOnly: plainWins && !itemWins, mixedOptimum: plainWins && itemWins, equippedOnly: itemWins && !plainWins,
    competitivePlain: result.plain.size > 0, forced: Boolean([...result.teams].reduce((mask, team) => mask & team, -1)),
  });
}

function summarize(rows) {
  const summary = { days: rows.length };
  for (const field of Object.keys(rows[0])) {
    const values = rows.map(row => row[field]).sort((a, b) => a - b);
    summary[field] = typeof values[0] === 'boolean' ? values.filter(Boolean).length :
      [values[0], (values[Math.floor((values.length - 1) / 2)] + values[Math.floor(values.length / 2)]) / 2, values.at(-1)].join('/');
  }
  return summary;
}

console.table({ all: summarize(report), year: summarize(report.slice(0, 365)),
  ...(report.length > 365 ? { holdout: summarize(report.slice(365)) } : {}) });
console.table(stats);
const recruits = Object.values(roster).filter(Array.isArray).flat().map(card => card.id);
console.log('Distinct offer trios:', triplets.size);
const missing = recruits.filter(id => !firstYearWinners.has(id));
console.log('First-year all-green optimum coverage:', firstYearWinners.size, 'missing:', missing);
if (calendar.length === 504) assert.deepEqual(missing, []);
if (v6) {
  for (const row of stats) assert.ok(row.optimum > 0, row.id);
  console.log('Days with three $5 recruits:', fives);
}
