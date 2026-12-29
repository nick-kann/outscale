import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { catalog, daily, editions, replay, solve, version } from './gauntlet/rules.js';
import { encodeGauntletRun, readGauntletRun } from '../src/gauntlet/gauntlet-share.js';
import { audit, trialCards } from './balance/expansion-gauntlet.mjs';
import { effects } from './harbor-playback.js';
import { rotation } from './harbor.js';

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url)));
const edition = editions.get('legends-2');
const roster = read(edition.roster), ratings = read(edition.ratings);
const cards = catalog(roster, ratings);

test('The 90-card roster preserves the screened prices, stats and passives', () => {
  assert.equal(rotation, 'relics-5');
  assert.equal(version, 'reserve-4');
  assert.equal(editions.get(version).calendar, 'legends-2');
  assert.equal(cards.size, 90);
  for (const [id, expected] of trialCards()) {
    const actual = cards.get(id);
    for (const key of ['name', 'price', 'stats', 'ability', 'text', 'affected']) {
      assert.deepEqual(actual[key], expected[key], id + ' ' + key);
    }
  }
  assert.throws(() => catalog(roster, read('ratings-v8.json')));
  assert.throws(() => catalog(read('roster-v6.json'), ratings));
});

test('All 18 newcomers have their reviewed stories, portraits, bitmap sprites and effects', () => {
  const sprites = read('art/expansion-sprite-prompts.json').sprites;
  const stories = read('gauntlet/stories.json');
  const drafts = read('art/expansion-stories.json');
  const unique = new Set();
  assert.deepEqual(new Set(sprites.map(s => s.id)), new Set(read('balance/expansion-v3.json').recruits.map(c => c.id)));
  for (const { id, file, suggestedEffect } of sprites) {
    assert.deepEqual(stories[id], drafts[id], id);
    assert.equal(readFileSync(new URL(cards.get(id).portrait)).toString('ascii', 8, 12), 'WEBP', id);
    assert.equal(effects[id], suggestedEffect, id);
    assert.equal(file, 'sprites/' + id + '.png');
    const png = readFileSync(new URL('art/' + file, import.meta.url));
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [64, 72], id);
    unique.add(png.toString('base64'));
  }
  assert.equal(unique.size, 18);
});

test('Legends 2 rotates all 90 recruits and every one can fight on a five-win route', () => {
  const calendar = read('gauntlet/legends-2.json');
  assert.deepEqual(calendar, read('balance/gauntlet-distribution-v1.json'));
  const { counts } = audit(calendar, cards);
  for (const [id, { offers, used }] of Object.entries(counts)) {
    assert.ok(offers >= 4 && offers <= 9 && used > 0, id);
  }
  for (const [i, row] of calendar.entries()) {
    const previous = calendar.at(i - 1).packs.flat();
    assert.ok(row.packs.flat().every(id => !previous.includes(id)));
    const date = new Date(Date.UTC(2026, 11, 23 + i)).toISOString().slice(0, 10);
    const board = daily(date, calendar, cards);
    assert.equal(board.bosses.at(-1).id, i % 2 ? 'cthulhu' : 'fenrir');
    const result = solve(board, true);
    const run = readGauntletRun(encodeGauntletRun(result.bestActions), board, replay);
    assert.equal(run.wins, 5);
    assert.equal(run.total, result.best.total);
  }
});
