import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { relicGame } from './relics/trial.js';
import { tidesDraft } from './harbor-tides.js';
import { createTrial, dailyOffers, relicsV2, relicsV4, unlockedRelics, versionV4 } from './relics/rules.js';

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url)));
const roster = read('roster-v6.json');
const ratings = read('ratings-v8.json');
const bosses = read('balance/tides-encounters.json');
const tides = read('balance/tides-v2.json');
const dayAt = offset => new Date(Date.UTC(2026, 11, 23 + offset)).toISOString().slice(0, 10);

function fixture(stat, catalog) {
  const draft = tidesDraft(dayAt(0), tides, roster, bosses);
  const weights = ratings.stats.map(name => name === stat ? 6 : 0);
  const lookup = { ...ratings.ratings };
  draft.roster.first = draft.roster.first.map((card, index) => {
    const values = [2, 3, 4, 1, 7];
    if (index < values.length) lookup[card.id] = ratings.stats.map(() => values[index]);
    return { ...card, price: index === 16 ? 6 : index === 17 ? 7 : card.price };
  });
  draft.encounter.phases = [weights, weights, weights, weights];
  return createTrial(draft, { ...ratings, ratings: lookup }, catalog);
}

test('Unlocked relics apply in every phase with immutable ratings and a 15-point cap', () => {
  for (const [relic, stat] of [['wings', 'Speed'], ['pelt', 'Defense'], ['thread', 'Tactics']]) {
    for (const catalog of [relicsV4, unlockedRelics(1), unlockedRelics(2)]) {
      const game = fixture(stat, catalog);
      const available = dailyOffers({ relics: [relic] }, catalog);
      const { item, price } = available[0];
      for (const route of [0, 1]) {
        for (const phase of [0, 1, 2]) {
          const picks = [[], [], []];
          picks[phase] = [0];
          const state = { route, picks };
          assert.equal(game.score(state).scores[phase], 60);
          const expected = relic === 'thread' && price === 1 ? 90 : 120;
          assert.equal(game.score(state, available, { item, wearer: 0 }).scores[phase], expected);
        }
      }
      const capped = game.score({ route: 0, picks: [[4], [], []] }, available, { item, wearer: 4 });
      assert.equal(capped.total, 150);
      assert.ok(game.cards[0].stats.every(rating => rating === 2));
      assert.ok(game.upgrades[item][4].stats.every(rating => rating === 7));
    }
  }
});

test('Relics 4 charges the selected Thread price against the shared budget', () => {
  const state = { route: 0, picks: [[16], [17], []] };
  const cheap = unlockedRelics(1);
  const expensive = unlockedRelics(2);
  const cheapGame = fixture('Tactics', cheap);
  const expensiveGame = fixture('Tactics', expensive);
  const [first] = dailyOffers({ relics: ['thread'] }, cheap);
  const [second] = dailyOffers({ relics: ['thread'] }, expensive);
  assert.equal(cheapGame.cost(state.picks), 13);
  assert.equal(first.price, 1);
  assert.equal(second.price, 2);
  assert.doesNotThrow(() => cheapGame.score(state, [first], { item: first.item, wearer: 16 }));
  assert.throws(() => expensiveGame.score(state, [second], { item: second.item, wearer: 16 }), /purchase/);
  assert.throws(() => cheapGame.score(state, [], { item: first.item, wearer: 16 }), /purchase/);
  assert.throws(() => cheapGame.score(state, [first], { item: first.item, wearer: 0 }), /purchase/);
});

test('Gungnir and Golden Fleece retain their solo and backup conditions', () => {
  const game = fixture('Combat', relicsV4);
  const offers = dailyOffers({ relics: ['spear', 'fleece'] }, relicsV4);
  const [spear, fleece] = offers.map(({ item }) => ({ item, wearer: 0 }));
  const solo = { route: 0, picks: [[0], [], []] };
  const group = { route: 1, picks: [[0, 1, 2], [], []] };
  assert.equal(game.score(solo, offers, spear).total, 120);
  assert.throws(() => game.score(solo, offers, fleece), /purchase/);
  assert.throws(() => game.score(group, offers, spear), /purchase/);
  assert.deepEqual(game.score(group, offers, fleece).parts[0], [
    { index: 2, points: 120 }, { index: 1, points: 23 }, { index: 0, points: 1 },
  ]);
});

test('Relics 2 preserves its published price, bonuses and phase restrictions', () => {
  const state = { route: 1, picks: [[0], [1], [2]] };
  for (const [id, slot, stat] of [['wings', 0, 'Speed'], ['pelt', 2, 'Defense'], ['thread', 1, 'Tactics']]) {
    const game = fixture(stat, relicsV2);
    const offers = dailyOffers({ relics: [id] }, relicsV2);
    const [{ item, price }] = offers;
    assert.equal(price, id === 'thread' ? 1 : 2);
    assert.throws(() => game.score(state, offers, { item, wearer: (slot + 1) % 3 }), /purchase/);
    const statIndex = ratings.stats.indexOf(stat);
    assert.equal(game.upgrades[item][slot].stats[statIndex], game.cards[slot].stats[statIndex] + 2);
  }
});

for (const [version, file, rosterData, ratingData] of [
  [versionV4, 'balance/relics-v4.json', roster, ratings],
  ['relics-6', 'balance/relics-v6.json', read('roster-v8.json'), read('ratings-v9.json')],
  ['relics-5', 'balance/relics-v5.json', read('roster-v8.json'), read('ratings-v9.json')],
]) {
  test(version + ' rotates 18 recruits and three relics across a 504-day calendar', () => {
    const calendar = read(file);
    assert.equal(calendar.length, 504);
    assert.equal(new Set(calendar.map(row => row.boss + '/' + row.middle)).size, 12);
    const positionCounts = new Map(relicsV4.map(({ id }) => [id, [0, 0, 0]]));
    const pool = Object.values(rosterData).filter(Array.isArray).flat().map(card => card.id).sort();
    for (const [offset, row] of calendar.entries()) {
      const day = dayAt(offset);
      const earlier = calendar[(offset + calendar.length - 1) % calendar.length];
      assert.notEqual(row.boss, earlier.boss, day);
      assert.ok(row.relics.every(id => !earlier.relics.includes(id)), day);
      assert.ok(row.ids.every(id => !earlier.ids.includes(id)), day);
      assert.equal(new Set(row.ids).size, 18, day);
      assert.equal(row.relics.length, 3, day);
      assert.equal(new Set(row.relics).size, 3, day);
      row.relics.forEach((id, position) => positionCounts.get(id)[position]++);

      const draft = tidesDraft(day, calendar, rosterData, bosses);
      const tiers = [0, 0, 0];
      for (const card of draft.roster.first) tiers[Math.floor(card.price / 2) - 1]++;
      assert.deepEqual(tiers, [8, 6, 4], day);
      const week = Array.from({ length: 7 }, (_, step) => calendar[(offset + step) % calendar.length].ids);
      assert.deepEqual([...new Set(week.flat())].sort(), pool, day);
    }
    for (const [id, counts] of positionCounts) {
      assert.ok(Math.min(...counts) > 0 && Math.max(...counts) - Math.min(...counts) <= 1, id);
    }
    assert.deepEqual(tidesDraft(dayAt(calendar.length), calendar, rosterData, bosses),
      tidesDraft(dayAt(0), calendar, rosterData, bosses));
  });

  test(version + ' restores purchases and shares the same score for every daily offer', () => {
    const days = read(file);
    for (const offset of days.keys()) {
      const day = dayAt(offset);
      const game = relicGame(tidesDraft(day, days, rosterData, bosses), ratingData, version, days, day);
      const team = { route: offset % 2, picks: [[0, 1], [2], [3]] };
      assert.deepEqual(game.decode(game.encode(team)), team);
      for (const { item } of game.offers) {
        const wearer = game.catalog[item].id === 'spear' ? 2 : 1;
        const state = { ...team, purchase: { item, wearer } };
        const saved = JSON.parse(JSON.stringify(state));
        assert.ok(game.valid(saved), day);
        const shared = game.decode(game.encode(saved));
        assert.deepEqual(shared, state);
        assert.deepEqual(game.score(shared), game.score(state));
        if (['spear', 'fleece'].includes(game.catalog[item].id)) {
          assert.equal(game.valid({ ...team, purchase: { item, wearer: wearer === 2 ? 1 : 2 } }), false);
        }
      }
    }
  });
}

test('Relics 4 rejects malformed, unavailable, unassigned and unaffordable purchases', () => {
  const days = read('balance/relics-v4.json');
  const day = '2026-12-29';
  const game = relicGame(tidesDraft(day, days, roster, bosses), ratings, versionV4, days, day);
  assert.equal(game.decode('0a-b-c~ea').purchase.item, 4);
  assert.equal(game.decode('0q-r-').picks[0][0], 16);
  for (const code of [null, '0a-b-c~', '0a-b-c~ea~ea', '0a-b-c~ea!', '0a-b-c~aa',
    '0a-b-c~ed', '0a-b-c~za', '0a-a-c~ea', '0q-r-~eq', '0--~ea']) {
    assert.equal(game.decode(code), null, code);
  }
  for (const purchase of [false, {}, { item: 12, wearer: 0 }, { item: 4, wearer: 3 }]) {
    const state = { route: 0, picks: [[0], [], []], purchase };
    assert.equal(game.valid(state), false);
    assert.throws(() => game.encode(state), /Invalid lineup/);
  }
});

test('Relics 6 accepts $15 including equipment while Relics 5 still stops at $14', () => {
  // Hold card indices and offers fixed to isolate the versioned spending limit.
  const day = dayAt(0);
  const days = [{ ...read('balance/relics-v5.json')[0], relics: ['thread', 'wings', 'belt'] }];
  const draft = tidesDraft(day, days, read('roster-v8.json'), bosses);
  const ratings = read('ratings-v9.json');
  const current = relicGame(draft, ratings, 'relics-6', days, day);
  const previous = relicGame(draft, ratings, 'relics-5', days, day);
  assert.equal(current.budget, 15);
  assert.equal(previous.budget, 14);
  const picks = current.cards.filter(card => card.price === 5).slice(0, 3).map(card => [card.index]);
  const team = { route: 0, picks };
  assert.equal(current.cost(picks), 15);
  const code = current.encode(team);
  assert.deepEqual(current.decode(code), team);
  assert.equal(previous.decode(code), null);
  const purchase = { item: current.offers[0].item, wearer: picks[0][0] };
  assert.equal(current.valid({ ...team, purchase }), false);
  const cheaper = current.cards.find(card => card.price === 4);
  const equipped = { route: 0, picks: [picks[0], picks[1], [cheaper.index]], purchase };
  const shared = current.encode(equipped);
  assert.deepEqual(current.decode(shared), equipped);
  assert.equal(previous.decode(shared), null);
  const plain = { route: 0, picks: equipped.picks };
  assert.deepEqual(previous.decode(previous.encode(plain)), plain);
});
