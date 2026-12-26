import { readFileSync } from 'node:fs';
import { tidesDraft } from '../harbor-tides.js';
import { createTrial, relics } from '../relics/rules.js';
import { enumerate, solve, selectOffers } from '../relics/solve.js';

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url)));
const calendar = read('tides-v2.json'), bosses = read('tides-encounters.json');
const roster = read('../roster-v6.json'), ratings = read('../ratings-v8.json');
const trials = { control: [], allOne: [], allTwo: [] };
for (const [item, { id }] of relics.entries()) {
  trials.allOne.push({ item, price: 1 });
  trials.allTwo.push({ item, price: 2 });
  for (const price of [1, 2]) trials[id + price] = [{ item, price }];
}
const rows = [], winners = new Set();
for (let i = 0; i < calendar.length; i++) {
  const day = new Date(Date.UTC(2026, 11, 23 + i)).toISOString().slice(0, 10);
  const game = createTrial(tidesDraft(day, calendar, roster, bosses), ratings);
  const options = enumerate(game);
  const base = solve(options, []);
  if (!base.pass) throw Error(day);
  trials.screened = selectOffers(options);
  trials.mixed = selectOffers(options, [2, 2, 1, 1]);
  trials.low = selectOffers(options, [1, 1, 1, 1]);
  const screened = solve(options, trials.screened);
  if (!screened.pass || !screened.plain.size) throw Error(day);
  for (const x of options) {
    if (!x.green || x.total !== screened.best) continue;
    if (x.item !== undefined && !trials.screened.some(o => o.item === x.item && o.price <= x.left)) continue;
    const picks = x.masks.map(mask => game.cards.filter(c => mask & (1 << c.index)).map(c => c.index));
    const state = { picks, route: Number(x.b > x.a) };
    const result = game.score(state, trials.screened, x.item === undefined ? null : x);
    if (result.total !== x.total || Math.min(...result.scores) < 120) throw Error(day);
    if (i < 365) for (const j of picks.flat()) winners.add(game.cards[j].id);
  }
  const row = {};
  for (const [key, offers] of Object.entries(trials)) {
    const r = solve(options, offers);
    row[key] = { best: r.best, teams: r.teams.size, forced: +!![...r.teams].reduce((a, b) => a & b, -1),
      newTeam: +[...r.teams].some(m => !base.teams.has(m)), raised: +(r.best > base.best),
      mandatory: +!r.plain.size, noGreen: +!r.winner.green, overTen: +(r.near > 10),
      gap: +(r.gap > 15), ties: +(r.ties > 3), required: +!!r.required, pass: +r.pass };
  }
  rows.push(row);
  for (const key of ['screened','mixed','low']) {
    const offers = trials[key];
    row[key].pair = +(offers.length === 2);
    for (const [item, relic] of relics.entries()) row[key][relic.id] = +offers.some(o => o.item === item);
  }
}
console.log('First-year all-green winners', winners.size);
console.log('Screened range', Math.min(...rows.map(r => r.screened.best)), Math.max(...rows.map(r => r.screened.best)));
function summary(rows) {
  const table = {};
  for (const key of Object.keys(rows[0])) {
    table[key] = {};
    for (const field of Object.keys(rows[0][key])) {
      const values = rows.map(r => r[key][field]).sort((a, b) => a - b);
      table[key][field] = ['best', 'teams'].includes(field)
        ? (values[Math.floor((rows.length - 1) / 2)] + values[Math.floor(rows.length / 2)]) / 2
        : values.reduce((a, b) => a + b);
    }
  }
  console.table(table);
}
summary(rows);
summary(rows.slice(0, 365));
summary(rows.slice(365));
