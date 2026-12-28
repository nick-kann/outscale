import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { tidesDraft } from './harbor-tides.js';
import { createTrial, relics } from './relics/rules.js';
import { enumerate, solve, selectOffers } from './relics/solve.js';

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url)));
const roster = read('roster-v6.json'), ratings = read('ratings-v8.json');
const calendar = read('balance/tides-v2.json'), bosses = read('balance/tides-encounters.json');
const draft = day => createTrial(tidesDraft(day, calendar, roster, bosses), ratings);

test('Relics use the shared budget and leave the original lineup and ratings intact', () => {
  const game = draft('2027-01-12');
  const options = enumerate(game);
  const offers = selectOffers(options);
  assert.deepEqual(offers, [{ item: 0, price: 2 }, { item: 1, price: 2 }]);
  const state = { route: 0, picks: [[3], [15], [5]] };
  assert.equal(game.cost(state.picks), 12);
  const wings = { item: 0, wearer: 3 };
  assert.equal(game.score(state, offers, wings).total, 393);
  assert.equal(solve(options, offers).best, 393);
  assert.equal(game.score(state).total, 363);
  assert.equal(solve(options, []).best, 390);
  assert.equal(game.cards[3].stats[1], 2);
  assert.throws(() => game.score({ ...state, picks: [[3, 0], [15], [5]] }, offers, wings), /purchase/);
  assert.throws(() => game.score(state, offers, { item: 0, wearer: 15 }), /purchase/);
  assert.throws(() => game.score(state, offers, { item: 1, wearer: 10 }), /purchase/);
  assert.throws(() => game.score(state, offers, { item: 2, wearer: 5 }), /purchase/);
});

test('The draught has a cost, the hide is saved for last and the spear requires a solo phase', () => {
  const game = draft('2027-01-12');
  const offers = relics.map((_, item) => ({ item, price: 2 }));
  for (const card of game.cards) {
    const changed = game.upgrades[1][card.index].stats;
    assert.equal(changed[3], Math.max(1, card.stats[3] - 1));
    assert.equal(changed[4], Math.min(7, card.stats[4] + 2));
  }
  const state = { route: 1, picks: [[0, 1], [2], [3]] };
  for (const item of [2, 3]) {
    assert.throws(() => game.score(state, offers, { item, wearer: 0 }), /purchase/);
    const result = game.score(state, offers, { item, wearer: 3 });
    assert.ok(result.scores.every(n => n <= 150));
  }
});

test('Screened practice shops retain a competitive unequipped route and all-green optimum', () => {
  for (const day of ['2026-12-24', '2026-12-25', '2026-12-26', '2027-01-05', '2027-01-12']) {
    const options = enumerate(draft(day));
    const offers = selectOffers(options);
    const result = solve(options, offers);
    assert.ok(result.pass && result.plain.size > 0, day);
    assert.equal(offers.length === 0, day === '2026-12-24');
    if (offers.length) assert.ok([...result.teams].some(m => !solve(options, []).teams.has(m)));
  }
});

test('Team Draft practice ranks all filled lineups and reveals the equipped winning card', async () => {
  const { relicGame } = await import('./relics/trial.js');
  const day = '2026-12-24';
  const days = read('balance/relics-v2.json');
  const board = tidesDraft(day, days, roster, bosses);
  const game = relicGame(board, ratings, 'relics-2', days, day);
  const { winner, best, threePhase } = game.solve();
  const revealed = game.score(winner);
  assert.equal(best, 397);
  assert.equal(revealed.total, best);
  const { wearer, item } = winner.purchase;
  const part = revealed.parts.flat().find(p => p.index === wearer);
  assert.equal(part.relic.name, 'Philosopher’s Stone');
  assert.deepEqual(part.card.stats, game.upgrades[item][wearer].stats);
  assert.ok(threePhase[best] > 0);
  assert.ok(threePhase.slice(0, 365).some(Boolean));
  assert.ok(threePhase.slice(best + 1).every(n => n === 0));
});

test('Relics 4 keeps an unlocked purchase when its recruit changes phase', async () => {
  const { relicGame } = await import('./relics/trial.js');
  const days = read('balance/relics-v4.json');
  for (const id of ['thread', 'wings', 'pelt']) {
    const index = days.findIndex(entry => entry.relics.includes(id));
    const day = new Date(Date.UTC(2026, 11, 23 + index)).toISOString().slice(0, 10);
    const board = tidesDraft(day, days, roster, bosses);
    const game = relicGame(board, ratings, 'relics-4', days, day);
    assert.deepEqual(game.offers.map(o => game.catalog[o.item].id), days[index].relics);
    const item = game.catalog.findIndex(r => r.id === id);
    const purchase = { item, wearer: 0 };
    for (let slot = 0; slot < 3; slot++) {
      const picks = [[], [], []];
      picks[slot].push(0);
      const state = { route: 0, picks, purchase };
      assert.equal(game.price(state), id === 'thread' ? 1 : 2);
      assert.ok(game.eligible(item, picks, 0));
      assert.equal(game.score(state).parts[slot][0].relic.id, id);
    }
  }
});

test('Results attach the actual relic effect only to its wearer', async () => {
  const { relicGame } = await import('./relics/trial.js');
  const day = '2026-12-28';
  const days = read('balance/relics-v5.json');
  const board = tidesDraft(day, days, read('roster-v8.json'), bosses);
  const game = relicGame(board, read('ratings-v9.json'), 'relics-5', days, day);
  const lineup = { route: 1, picks: [[2], [7], [14]] };
  const equipped = game.score({ ...lineup, purchase: { item: 0, wearer: 7 } });
  const wearers = equipped.parts.flat().filter(p => p.relic);
  assert.deepEqual(wearers.map(p => p.card.id), ['musashi']);
  assert.deepEqual(wearers[0].relic, {
    id: 'wings', name: 'Icarus’s Wings', effect: 'Speed 3 → 5', delta: '+1.5',
  });
  assert.equal(equipped.total, 392);
  assert.ok(game.score(lineup).parts.flat().every(p => !p.relic));
});
