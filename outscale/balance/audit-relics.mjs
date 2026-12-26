// Compare each new shop with exactly the same recruits and missions without relics.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { tidesDraft } from '../harbor-tides.js';
import { createTrial, dailyOffers, relicsV2 } from '../relics/rules.js';
import { enumerate, solve } from '../relics/solve.js';

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url)));
const calendar = read('relics-v2.json'), bosses = read('tides-encounters.json');
const roster = read('../roster-v6.json'), ratings = read('../ratings-v8.json');
const items = relicsV2.map(({ id, price }) => ({ id, price, offers: 0, wins: 0, sole: 0,
  ...Object.fromEntries(bosses.map(b => [b.id, 0])) }));
const dates = [], pairs = new Map(), players = new Map();
const forced = teams => Boolean([...teams].reduce((a, b) => a & b, -1));
const premium = (game, teams) => [...teams].some(m => game.cards.some(c => c.price >= 6 && m & (1 << c.index)));
for (const [index, entry] of calendar.entries()) {
  const day = new Date(Date.UTC(2026, 11, 23 + index)).toISOString().slice(0, 10);
  const game = createTrial(tidesDraft(day, calendar, roster, bosses), ratings, relicsV2);
  const offers = dailyOffers(entry);
  const key = [...entry.relics].sort().join('/');
  pairs.set(key, (pairs.get(key) ?? 0) + 1);
  const options = enumerate(game, offers);
  const control = solve(options, []), r = solve(options, offers);
  assert.ok(r.pass && r.plain.size && control.best >= 380, day);
  const leaders = options.filter(x => x.total === r.best && x.green);
  const equipped = leaders.some(x => x.item !== undefined);
  const plain = leaders.some(x => x.item === undefined);
  const winningMask = leaders.reduce((m, x) => m | x.mask, 0);
  const competitive = [...r.teams].reduce((m, t) => m | t, 0);
  const required = [...r.teams].reduce((m, t) => m & t, -1);
  for (const c of game.cards) {
    if (!players.has(c.id)) players.set(c.id, { id: c.id, offers: 0, near: 0, forced: 0, wins: 0, year: 0 });
    const p = players.get(c.id);
    p.offers++;
    if (competitive & (1 << c.index)) p.near++;
    if (required & (1 << c.index)) p.forced++;
    if (winningMask & (1 << c.index)) {
      p.wins++;
      if (index < 365) p.year++;
    }
  }
  const sets = offers.map(({ item }) => {
    const stats = items[item];
    stats.offers++;
    stats[entry.boss]++;
    if (leaders.some(x => x.item === item)) stats.wins++;
    if (leaders.every(x => x.item === item)) stats.sole++;
    const newTeams = new Set(options.filter(x => x.item === item && x.green && x.total >= r.best - 10
      && !control.teams.has(x.mask)).map(x => x.mask));
    assert.ok(newTeams.size, day);
    return newTeams;
  });
  const distinct = sets.every((set, i) => [...set].some(m => !sets[1 - i].has(m)));
  const overlap = [...sets[0]].some(m => sets[1].has(m));
  for (const x of options) {
    if (x.total < r.best - 10) continue;
    const picks = x.masks.map(m => game.cards.filter(c => m & (1 << c.index)).map(c => c.index));
    const score = game.score({ route: Number(x.b > x.a), picks }, offers, x.item === undefined ? null : x);
    assert.equal(score.total, x.total, day);
    assert.equal(Math.min(...score.scores) >= 120, x.green, day);
  }
  dates.push({ boss: entry.boss, best: r.best, base: control.best, near: r.near, teams: r.teams.size,
    controlTeams: control.teams.size, forced: forced(r.teams), baseForced: forced(control.teams),
    premium: premium(game, r.teams), controlPremium: premium(game, control.teams),
    raised: r.best > control.best, equipped, tie: equipped && plain, plainOnly: !equipped, distinct, overlap,
    openingA: Math.max(...options.map(x => x.a)) > Math.max(...options.map(x => x.b)),
    openingB: Math.max(...options.map(x => x.b)) > Math.max(...options.map(x => x.a)) });
}
function summarize(rows) {
  const summary = { count: rows.length };
  for (const field of Object.keys(rows[0]).slice(1)) {
    const values = rows.map(row => row[field]).sort((a, b) => a - b);
    summary[field] = typeof values[0] === 'boolean' ? values.filter(Boolean).length :
      [values[0], (values[Math.floor((values.length - 1) / 2)] + values[Math.floor(values.length / 2)]) / 2, values.at(-1)].join('/');
  }
  return summary;
}
console.table({ all: summarize(dates), year: summarize(dates.slice(0, 365)), holdout: summarize(dates.slice(365)),
  ...Object.fromEntries(bosses.map(b => [b.id, summarize(dates.filter(d => d.boss === b.id))])) });
console.table(items);
console.log('Pairs', pairs.size, 'most frequent', [...pairs].sort((a,b) => b[1]-a[1]).slice(0,5));
const recruits = [...players.values()];
console.log('First-year winners', recruits.filter(r => r.year).length, 'missing', recruits.filter(r => !r.year).map(r => r.id));
console.log('Recruit offers', Math.min(...recruits.map(r => r.offers)), Math.max(...recruits.map(r => r.offers)));
console.table(recruits.sort((a,b) => a.near/a.offers - b.near/b.offers).slice(0,5));
console.table(recruits.sort((a,b) => b.forced/b.offers - a.forced/a.offers).slice(0,5));
