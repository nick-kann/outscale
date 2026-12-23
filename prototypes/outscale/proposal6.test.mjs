import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = file => JSON.parse(readFileSync(new URL(file, import.meta.url)));
const { version, ...groups } = read('roster-v6.json');
const model = read('ratings-v8.json');
const cards = Object.values(groups).flat();

test('proposal 6 keeps the original Kraken draft and the daily tier mix', () => {
  const published = read('roster.json');
  const previous = read('ratings-v7.json');
  assert.equal(version, 'proposal-6');
  assert.equal(model.rosterVersion, version);
  assert.equal(model.version, 'outscale-ratings-v8');
  assert.deepEqual(model.stats, previous.stats);
  assert.deepEqual(groups.first, published.first);
  for (const { id } of groups.first) assert.deepEqual(model.ratings[id], previous.ratings[id]);
  assert.equal(cards.length, 72);
  assert.equal(new Set(cards.map(c => c.id)).size, 72);
  assert.equal(new Set(cards.map(c => c.name)).size, 72);
  assert.ok(!cards.some(c => c.id === 'cthulhu'));
  for (const [key, batch] of Object.entries(groups)) {
    const counts = [0, 0, 0];
    for (const card of batch) {
      assert.ok(card.id && card.name && card.role && card.source);
      assert.ok(Number.isInteger(card.price) && card.price >= 2 && card.price <= 7);
      counts[Math.floor(card.price / 2) - 1]++;
    }
    assert.deepEqual(counts, key === 'first' ? [8, 6, 4] : [4, 3, 2]);
  }
});

test('no recruit is matched or beaten on all six stats for the same price or less', () => {
  assert.deepEqual(Object.keys(model.ratings).sort(), cards.map(c => c.id).sort());
  for (const { id, price } of cards) {
    const ratings = model.ratings[id];
    assert.equal(ratings.length, 6);
    assert.ok(ratings.every(n => Number.isInteger(n) && n >= 1 && n <= 7));
    for (const rival of cards) {
      if (rival.id === id || rival.price > price) continue;
      assert.ok(ratings.some((n, i) => n > model.ratings[rival.id][i]), id + ' outclassed by ' + rival.id);
    }
  }
});

test('proposal 7 changes only the three premium prices and preserves 8/6/4', () => {
  const trial = read('prices-v7.json');
  assert.equal(trial.version, 'proposal-7');
  assert.equal(trial.baseRoster, version);
  assert.equal(trial.ratings, model.version);
  assert.deepEqual(trial.prices, { anubis: 6, ra: 6, reaper: 6 });
  const prices = cards.map(({ id, price }) => {
    if (id in trial.prices) assert.equal(price, 7);
    return trial.prices[id] ?? price;
  });
  assert.equal(prices.filter(n => n === 6).length, 8);
  assert.equal(prices.filter(n => n === 7).length, 8);
  assert.equal(prices.slice(0, 18).filter(n => n >= 6).length, 4);
});
