// Exhaust the affordable assignments and purchases on one shop per encounter variant.
// Use the original Team Draft scorer as an independent reference for both openings.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isAbsolute } from 'node:path';
import { scoreTeam } from './reference.mjs';
import { tidesDraft } from '../harbor-tides.js';
import { createTrial, relicsV4, unlockedRelics } from '../relics/rules.js';
import { enumerate } from '../relics/solve.js';

const read = path => JSON.parse(readFileSync(isAbsolute(path) ? path : new URL(path, import.meta.url)));
// Optional arguments let the same oracle test either Thread variant on an older calendar.
const v6 = process.argv[2] === '--v6';
const expanded = v6 || process.argv[2] === '--v5';
const calendar = read(v6 ? 'relics-v6.json' : expanded ? 'relics-v5.json' : process.argv[2] ?? 'relics-v4.json');
const catalog = process.argv[3] ? unlockedRelics(Number(process.argv[3])) : relicsV4;
const thread = catalog.find(relic => relic.id === 'thread');
const bosses = read('tides-encounters.json');
const roster = read(expanded ? '../roster-v8.json' : '../roster-v6.json');
const ratings = read(expanded ? '../ratings-v9.json' : '../ratings-v8.json');
const offers = catalog.map(({ price }, item) => ({ item, price }));
const key = (masks, item, wearer) => [masks.join('/'), item, wearer].join(':');
const minimum = 365;

function eligible(id, size) {
  switch (id) {
    case 'spear': return size === 1;
    case 'fleece': return size >= 2;
    case 'wings':
    case 'pelt':
    case 'thread':
    case 'excalibur':
    case 'armor':
    case 'helm':
    case 'belt':
    case 'box':
    case 'stone':
    case 'well': return true;
    default: throw Error('Unknown relic ' + id);
  }
}

function referenceCard(card, id) {
  const changes = {
    wings: { Speed: 2 },
    well: { Intelligence: 2, Combat: -1 },
    pelt: { Defense: 2 },
    spear: { Combat: 2 },
    thread: { Tactics: thread.price },
    excalibur: { Power: 1, Combat: 1 },
    armor: { Defense: 2, Speed: -1 },
    helm: { Tactics: 2, Defense: -1 },
    fleece: {},
    belt: { Power: 2 },
    box: { Power: 3, Intelligence: -2 },
  };
  const lowest = Math.min(...card.stats);
  const stats = card.stats.map((rating, index) => {
    const delta = id === 'stone' ? Number(rating === lowest) * 2 : changes[id][ratings.stats[index]] ?? 0;
    return Math.max(1, Math.min(7, rating + delta));
  });
  return { ...card, stats };
}

let calls = 0, retained = 0;
const checkedItems = new Map(catalog.map(({ id }) => [id, 0]));
const variants = new Set();
for (const [offset, entry] of calendar.entries()) {
  const variant = entry.boss + '/' + entry.middle;
  if (variants.has(variant)) continue;
  variants.add(variant);
  const day = new Date(Date.UTC(2026, 11, 23 + offset)).toISOString().slice(0, 10);
  const game = createTrial(tidesDraft(day, calendar, roster, bosses), ratings, catalog, v6 ? 'relics-6' : undefined);
  const [first, second, middle, finale] = game.encounter.phases.map(weights => ({ weights }));
  const approaches = [first, second];
  const missions = [first, middle, finale];
  const boost = mission => ({ ...mission, twist: { kind: 'backup' } });
  const boostedApproaches = approaches.map(boost);
  const boostedMissions = missions.map(boost);
  const draft = { version: '17', missions: missions.slice(), approaches, budget: game.budget, shop: game.cards.slice() };
  const reference = catalog.map(({ id }) => game.cards.map(card => referenceCard(card, id)));
  const rows = [[], [], []];
  const indices = [[], [], []];
  const masks = [0, 0, 0];
  const options = enumerate(game, offers);
  const pending = new Map(options.map(option => [key(option.masks, option.item, option.wearer), option]));
  assert.equal(pending.size, options.length, day + ' duplicate options');

  function check(left, item, wearer) {
    const aResult = scoreTeam(draft, rows, 0);
    const bResult = scoreTeam(draft, rows, 1);
    calls += 2;
    const a = Math.round(aResult.total * 10);
    const b = Math.round(bResult.total * 10);
    const total = Math.max(a, b);
    if (total < minimum) return;
    const id = key(masks, item, wearer);
    const actual = pending.get(id);
    assert.ok(actual, day + ' missing ' + id);
    const green = (a >= b ? aResult : bResult).scores.every(score => score >= 12);
    assert.deepEqual([actual.a, actual.b, actual.total, actual.green, actual.left, actual.mask],
      [a, b, total, green, left, masks.reduce((mask, row) => mask | row, 0)], day + ' ' + id);
    const equipped = item === undefined ? undefined : { item, wearer };
    for (const [route, expected] of [aResult, bResult].entries()) {
      const score = game.score({ route, picks: indices }, offers, equipped);
      assert.deepEqual(score.scores, expected.scores.map(points => Math.round(points * 10)), day + ' scoring ' + id);
    }
    retained++;
    if (item !== undefined) {
      const name = catalog[item].id;
      checkedItems.set(name, checkedItems.get(name) + 1);
    }
    pending.delete(id);
  }

  function purchase(left, slot, item, wearer) {
    const { id, price } = catalog[item];
    draft.budget = game.budget - price;
    draft.shop[wearer] = reference[item][wearer];
    if (id === 'fleece') {
      if (slot === 0) draft.approaches = boostedApproaches;
      else draft.missions[slot] = boostedMissions[slot];
    }
    check(left, item, wearer);
    draft.budget = game.budget;
    draft.shop[wearer] = game.cards[wearer];
    if (id === 'fleece') {
      draft.approaches = approaches;
      draft.missions[slot] = missions[slot];
    }
  }

  function visit(start, money) {
    for (let i = start; i < game.cards.length; i++) {
      const left = money - game.cards[i].price;
      if (left < 0) continue;
      for (let slot = 0; slot < rows.length; slot++) {
        rows[slot].push(game.cards[i].id);
        indices[slot].push(i);
        masks[slot] |= 1 << i;
        check(left);
        for (const { item, price } of offers) {
          if (left < price) continue;
          for (const [phase, group] of indices.entries()) {
            if (!eligible(catalog[item].id, group.length)) continue;
            for (const wearer of group) purchase(left, phase, item, wearer);
          }
        }
        visit(i + 1, left);
        masks[slot] ^= 1 << i;
        indices[slot].pop();
        rows[slot].pop();
      }
    }
  }

  visit(0, game.budget);
  assert.equal(pending.size, 0, day + ' unexpected solver options');
  console.log(day, variant, options.length, 'retained assignments matched,', calls, 'cumulative scorer calls');
}
assert.equal(variants.size, 12);
for (const [item, assignments] of checkedItems) {
  assert.ok(assignments, item + ' was never checked in the retained score range');
}
console.log('Retained assignments by relic:', Object.fromEntries(checkedItems));
console.log({ retained, calls, threadPrice: thread.price });
