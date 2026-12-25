import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createGame, rotation, tideCalendars, tidesRules } from './harbor.js';
import { newYorkDay, tidesDraft } from './harbor-tides.js';

const read = path => readFileSync(new URL(path, import.meta.url));
const json = path => JSON.parse(read(path));
const roster = json('roster-v6.json');
const bosses = json(tidesRules.encounters);
const ratings = json(tidesRules.ratings);
const calendar = json(tideCalendars.get(rotation));
const draft = day => tidesDraft(day, calendar, roster, bosses);

test('Fenrir preserves the original challenge and allows every winning pick to be replaced in Tides 2', () => {
  assert.equal(rotation, 'tides-2');
  const day = '2026-12-24';
  const old = tidesDraft(day, json(tideCalendars.get('tides-1')), roster, bosses);
  const legacy = createGame(old.roster, ratings, old.encounter, 'tides-1');
  const saved = legacy.decode('1n-k-l');
  assert.deepEqual(saved.picks.flat().map(i => legacy.cards[i].id), ['shere', 'beowulf', 'minotaur']);
  assert.equal(legacy.score(saved).total, 387);

  const current = draft(day);
  const game = createGame(current.roster, ratings, current.encounter, rotation);
  const { winner, best, histogram } = game.solve();
  assert.equal(game.encode(winner), '1n-i-j');
  assert.equal(best, 380);
  assert.ok(histogram.slice(best - 10).reduce((a, b) => a + b) <= 10);
  const alternatives = ['1m-i-j', '1n-m-j', '1n-m-i'].map(code => game.decode(code));
  for (const i of winner.picks.flat()) {
    assert.ok(alternatives.some(team => {
      const { scores, total } = game.score(team);
      return !team.picks.flat().includes(i) && scores.every(s => s >= 120) && total >= best - 13;
    }));
  }
});

test('Tides rolls over at New York midnight and repeats across the calendar boundary', () => {
  assert.equal(newYorkDay(new Date('2027-07-04T03:59Z')), '2027-07-03');
  assert.equal(newYorkDay(new Date('2027-07-04T04:00Z')), '2027-07-04');
  assert.throws(() => draft('2027-02-29'));
  const wrap = new Date(Date.UTC(2026, 11, 23 + calendar.length)).toISOString().slice(0, 10);
  assert.deepEqual(draft(wrap), draft('2026-12-23'));
  assert.deepEqual(draft('2026-12-22').roster.first.map(c => c.id), calendar.at(-1).ids);
});

test('All 72 Tides recruits appear in legal shops with art and six stats', () => {
  const seen = new Set();
  const variants = new Set();
  assert.equal(calendar.length, 504);
  for (const [i, row] of calendar.entries()) {
    const day = new Date(Date.UTC(2026, 11, 23 + i)).toISOString().slice(0, 10);
    const { roster, encounter } = draft(day);
    assert.equal(encounter.id, row.boss);
    variants.add(row.boss + row.middle);
    const game = createGame(roster, ratings, encounter, rotation);
    assert.deepEqual(game.cards.map(c => c.id), row.ids);
    const counts = [0, 0, 0];
    for (const card of game.cards) {
      counts[Math.floor(card.price / 2) - 1]++;
      if (seen.has(card.id)) continue;
      seen.add(card.id);
      assert.ok(card.stats.every(n => Number.isInteger(n) && n >= 1 && n <= 7));
      assert.equal(read(card.portrait).toString('ascii', 8, 12), 'WEBP');
      const sprite = read('art/sprites/' + card.id + '.png');
      assert.deepEqual([sprite.readUInt32BE(16), sprite.readUInt32BE(20)], [64, 72]);
      if (['anubis', 'ra'].includes(card.id)) assert.equal(card.price, 6);
      if (card.id === 'reaper') assert.equal(card.price, 7);
    }
    assert.deepEqual(counts, [8, 6, 4]);
    for (const weights of encounter.phases) assert.equal(weights.reduce((a, b) => a + b), 6);
  }
  assert.equal(seen.size, 72);
  assert.equal(variants.size, 12);
  for (const boss of bosses) {
    assert.ok(read('art/generated/' + boss.id + '.webp').length);
    assert.ok(read('art/harbor/' + boss.id + '.png').length);
  }
});
