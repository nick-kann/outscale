import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { dayOffset, tidesDraft } from './harbor-tides.js';
import { createTrial, dailyOffers, displayPairs, relicsV2, versionV2 } from './relics/rules.js';
import { enumerate, solve } from './relics/solve.js';

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url)));
const roster = read('roster-v6.json');
const ratings = read('ratings-v8.json');
const bosses = read('balance/tides-encounters.json');
const dayAt = offset => new Date(Date.UTC(2026, 11, 23 + offset)).toISOString().slice(0, 10);
const asOffer = id => {
  const item = relicsV2.findIndex(relic => relic.id === id);
  assert.ok(item >= 0, id);
  return { item, price: relicsV2[item].price };
};
const purchase = (id, wearer) => ({ item: asOffer(id).item, wearer });
const offers = relicsV2.map(({ id }) => asOffer(id));

function fixture() {
  const draft = tidesDraft(dayAt(0), read('balance/tides-v2.json'), roster, bosses);
  const combat = ratings.stats.indexOf('Combat');
  const weights = ratings.stats.map((_, i) => i === combat ? 6 : 0);
  const custom = { ...ratings, ratings: { ...ratings.ratings } };
  for (const [i, recruit] of draft.roster.first.slice(0, 3).entries()) {
    custom.ratings[recruit.id] = ratings.stats.map(() => 4 - i);
  }
  draft.roster.first = draft.roster.first.map((card, index) =>
    index === 16 || index === 17 ? { ...card, price: 7 } : card);
  draft.encounter.phases = [weights, weights, weights, weights];
  return createTrial(draft, custom, relicsV2);
}

test('Relics 2 reranks modified recruits and boosts solely the first backup in the fleece phase', () => {
  const game = fixture();
  for (const route of [0, 1]) {
    for (const phase of [0, 1, 2]) {
      const picks = [[], [], []];
      picks[phase] = [2, 0, 1];
      const state = { route, picks };
      assert.equal(game.score(state).scores[phase], 132);
      for (const wearer of [0, 1, 2]) {
        const result = game.score(state, offers, purchase('fleece', wearer));
        assert.deepEqual(result.scores, picks.map((_, i) => i === phase ? 144 : 0));
        assert.deepEqual(result.parts[phase], [
          { index: 0, points: 120 }, { index: 1, points: 23 }, { index: 2, points: 1 },
        ]);
      }
      const stone = game.score(state, offers, purchase('stone', 1));
      assert.equal(stone.parts[phase][0].index, 1);
      assert.equal(stone.scores[phase], 150);
    }
  }
  assert.deepEqual(game.cards[1].stats, [3, 3, 3, 3, 3, 3]);
  assert.deepEqual(game.upgrades[asOffer('stone').item][1].stats, [5, 5, 5, 5, 5, 5]);
});

test('Relics 2 validates the offered item, bearer, phase and remaining shared budget', () => {
  const game = fixture();
  const state = { route: 0, picks: [[0, 1], [2], []] };
  for (const [id, wearer] of [['wings', 2], ['pelt', 0], ['spear', 1], ['thread', 0], ['fleece', 2], ['stone', 3]]) {
    assert.throws(() => game.score(state, offers, purchase(id, wearer)), /purchase/);
  }
  assert.throws(() => game.score(state, [], purchase('well', 2)), /purchase/);
  assert.throws(() => game.score({ ...state, picks: [[0], [0], []] }, offers, purchase('stone', 0)), /lineup/);
  const costly = { route: 1, picks: [[16, 17], [], []] };
  assert.equal(game.cost(costly.picks), 14);
  assert.throws(() => game.score(costly, offers, purchase('stone', 16)), /purchase/);
});

test('Relics 2 rotates all encounter variants and recruits with two distinct offers per date', () => {
  const calendar = read('balance/relics-v2.json');
  assert.equal(versionV2, 'relics-2');
  assert.equal(calendar.length, 504);
  assert.equal(new Set(calendar.map(row => row.boss + '/' + row.middle)).size, 12);
  assert.equal(dayOffset(dayAt(calendar.length)), calendar.length);
  assert.deepEqual(tidesDraft(dayAt(calendar.length), calendar, roster, bosses),
    tidesDraft(dayAt(0), calendar, roster, bosses));

  const offered = new Set();
  for (const [offset, row] of calendar.entries()) {
    const day = dayAt(offset);
    assert.equal(row.relics.length, 2, day);
    assert.equal(new Set(row.relics).size, 2, day);
    for (const id of row.relics) {
      assert.ok(Number.isInteger(asOffer(id).price) && asOffer(id).price > 0, day);
      offered.add(id);
    }
    const earlier = calendar[(offset + calendar.length - 1) % calendar.length];
    assert.notEqual(row.boss, earlier.boss, day);
    assert.ok(row.relics.every(id => !earlier.relics.includes(id)), day);
    assert.ok(row.ids.every(id => !earlier.ids.includes(id)), day);
    const week = Array.from({ length: 7 }, (_, step) => calendar[(offset + step) % calendar.length].ids);
    assert.equal(new Set(week.flat()).size, 72, day);
  }
  assert.deepEqual([...offered].sort(), relicsV2.map(({ id }) => id).sort());
});

test('Relics 2 shows each relic equally often in both positions', () => {
  const calendar = read('balance/relics-v2.json');
  const pairs = displayPairs(calendar);
  assert.equal(pairs.length, calendar.length);
  const positions = new Map(relicsV2.map(({ id }) => [id, [0, 0]]));
  for (const [offset, pair] of pairs.entries()) {
    assert.deepEqual([...pair].sort(), [...calendar[offset].relics].sort(), dayAt(offset));
    pair.forEach((id, position) => positions.get(id)[position]++);
  }
  for (const [id, count] of positions) assert.deepEqual(count, [42, 42], id);
});

test('Each Relics 2 date passes the screen and each relic enables a distinct competitive team', () => {
  const calendar = read('balance/relics-v2.json');
  const firstYearWinners = new Set();
  for (const [offset, row] of calendar.entries()) {
    const day = dayAt(offset);
    const game = createTrial(tidesDraft(day, calendar, roster, bosses), ratings, relicsV2);
    const tierCounts = [0, 0, 0];
    for (const card of game.cards) tierCounts[Math.floor(card.price / 2) - 1]++;
    assert.deepEqual(tierCounts, [8, 6, 4], day);

    const available = dailyOffers(row);
    assert.deepEqual(available, row.relics.map(asOffer), day);
    const options = enumerate(game, available);
    const plain = solve(options, []);
    const result = solve(options, available);
    assert.ok(result.pass, day);
    assert.ok(result.plain.size > 0, day);
    const newTeams = available.map(({ item }) => new Set(options.filter(option => option.item === item
      && option.green && option.total >= result.best - 10 && !plain.teams.has(option.mask))
      .map(option => option.mask)));
    newTeams.forEach((teams, index) => {
      assert.ok([...teams].some(mask => !newTeams[1 - index].has(mask)), day + ' ' + relicsV2[available[index].item].id);
    });

    if (offset < 365) {
      for (const option of options) {
        if (option.total !== result.best || !option.green) continue;
        for (const card of game.cards) {
          if (option.mask & (1 << card.index)) firstYearWinners.add(card.id);
        }
      }
    }

    const { a, b, masks, item, wearer } = result.winner;
    const state = { route: Number(b > a),
      picks: masks.map(mask => game.cards.filter(card => mask & (1 << card.index)).map(card => card.index)) };
    const received = game.score(state, available, item === undefined ? undefined : { item, wearer });
    assert.equal(received.total, result.best, day);
    assert.ok(received.scores.every(points => points >= 120 && points <= 150), day);
  }
  const allRecruits = Object.values(roster).filter(Array.isArray).flat().map(card => card.id);
  assert.deepEqual([...firstYearWinners].sort(), allRecruits.sort());
});

test('Three-relic samples offer one exclusive competitive roster per item across all twelve missions', () => {
  const calendar = read('balance/relics-v3.json');
  assert.equal(calendar.length, 12);
  assert.equal(new Set(calendar.map(e => e.boss + e.middle)).size, 12);
  for (const [offset, entry] of calendar.entries()) {
    const game = createTrial(tidesDraft(dayAt(offset), calendar, roster, bosses), ratings, relicsV2);
    const offered = dailyOffers(entry);
    assert.equal(new Set(entry.relics).size, 3);
    const options = enumerate(game, offered);
    const plain = solve(options, []);
    const result = solve(options, offered);
    assert.ok(result.pass && result.plain.size);
    const rosters = offered.map(({ item }) => new Set(options.filter(x =>
      x.item === item && x.green && x.total >= result.best - 10 && !plain.teams.has(x.mask)).map(x => x.mask)));
    rosters.forEach((teams, i) => assert.ok([...teams].some(m => rosters.every((s,j) => j === i || !s.has(m)))));
  }
});
