// Cross-check prototype experiments against the actual public scorer without editing it.
// The v17 path accepts variable-length weights. These fixtures have no boss twists.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { scoreTeam } from '../../src/team-draft/team.js';
import { tideCalendars } from '../harbor.js';

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url)));
const version = process.argv[2] ?? 'v5';
const model = read('../ratings-' + version + '.json');
const roster = read(model.rosterVersion === 'proposal-6' ? '../roster-v6.json' :
  model.rosterVersion ? '../roster.json' : 'roster-v4.json');
assert.equal(roster.version, model.rosterVersion ?? 'proposal-4');
const priceTrial = process.argv[3];
const tides = tideCalendars.has(priceTrial);
if (priceTrial && !tides) {
  assert.equal(priceTrial, 'proposal-7');
  const { baseRoster, ratings, prices } = read('../prices-v7.json');
  assert.equal(baseRoster, roster.version);
  assert.equal(ratings, model.version);
  const cards = Object.values(roster).filter(Array.isArray).flat();
  for (const [id, price] of Object.entries(prices)) {
    const card = cards.find(c => c.id === id);
    assert.equal(card.price, 7);
    card.price = price;
  }
}
const jobs = version === 'v8' ? 'v7' : version;
const encounters = read(model.stats.length === 6 ? `encounters-${jobs}.json` : 'encounters.json');
const { ratings } = model;
const candidates = [...roster.first, ...roster.rotation1, ...roster.rotation2];
const cases = [
  ['kraken', 12, roster.first],
  ['kraken', 13, roster.first],
  ['kraken', 14, roster.first],
  ['cthulhu', 13, candidates.slice(18)],
  ['kraken', 13, [...roster.rotation3, ...roster.rotation4]],
];
if (version === 'v8') cases.push(['hydra', 14, [...roster.rotation5, ...roster.rotation6]]);

if (priceTrial && !tides) {
  const mixed = [...roster.first];
  mixed[5] = roster.rotation2.find(c => c.id === 'ra');
  mixed[6] = roster.rotation3.find(c => c.id === 'reaper');
  cases.push(['ares', 14, mixed]);
}

function exhaustive(draft) {
  const { shop } = draft;
  const picks = [[], [], []];
  const counts = new Uint32Array(451);
  const greens = new Set();
  const scores = [0, 0];
  const strict = [0, 0];
  const union = new Uint32Array(451);
  const common = new Uint32Array(451).fill((1 << shop.length) - 1);
  const greenCommon = common.slice();
  let best = 0;
  function visit(start, money, mask) {
    for (let i = start; i < shop.length; i++) {
      const { id, price } = shop[i];
      if (price > money) continue;
      for (const group of picks) {
        group.push(id);
        const used = mask | (1 << i);
        const totals = [];
        for (const opening of [0, 1]) {
          const result = scoreTeam(draft, picks, opening);
          const total = Math.round(result.total * 10);
          if (result.scores.every(score => score >= 12)) {
            greens.add(total);
            greenCommon[total] &= used;
          }
          scores[opening] = Math.max(scores[opening], total);
          totals.push(total);
        }
        const top = Math.max(...totals);
        if (totals[0] !== totals[1]) {
          const winner = totals.indexOf(top);
          strict[winner] = Math.max(strict[winner], top);
        }
        union[top] |= used;
        common[top] &= used;
        counts[top]++;
        best = Math.max(best, top);
        visit(i + 1, money - price, used);
        group.pop();
      }
    }
  }
  visit(0, draft.budget, 0);
  const sum = (a, b) => a + b;
  const required = delta => common.slice(best - delta, best + 1).reduce((a, b) => a & b);
  return {
    calls: 2 * counts.reduce(sum, 0),
    histogram: Array.from(counts),
    expected: {
      best, scores, ties: counts[best], near: counts.slice(best - 10).reduce(sum, 0), green: greens.has(best),
      og_gap: best - Math.min(...strict), optimal_mask: union[best],
      any_mask: union.slice(best - 10).reduce((a, b) => a | b),
      all_mask: required(10), all_mask_13: required(13),
      green_all_mask_13: greenCommon.slice(best - 13).reduce((a, b) => a & b),
    },
  };
}

async function verifyTides() {
  const { budget, createGame, tidesRules } = await import('../harbor.js');
  const { tidesDraft } = await import('../harbor-tides.js');
  const published = read('../' + tideCalendars.get(priceTrial));
  const bosses = read('../' + tidesRules.encounters);
  const { cycle, expansion: profiles, calendar = published } = JSON.parse(readFileSync(process.argv[4]));
  const pool = new Map(Object.values(roster).filter(Array.isArray).flat().map(card => [card.id, card]));
  if (profiles) {
    // Offline expansion data has no portraits or playable version. Use the original
    // encounter for each day and supply the experimental shop to the solver only.
    assert.equal(profiles.base, priceTrial);
    assert.deepEqual(profiles.stats, model.stats);
    assert.equal(profiles.recruits.length, 18);
    for (const card of profiles.recruits) {
      assert.ok(!pool.has(card.id));
      pool.set(card.id, card);
      ratings[card.id] = card.ratings;
    }
  }
  assert.equal(calendar.length, 504);
  assert.equal(Object.keys(cycle.benchmarks).length, calendar.length);
  const variants = new Set();
  const seen = new Set();
  let calls = 0;
  for (const [index, [day, reference]] of Object.entries(cycle.benchmarks).entries()) {
    const { roster: shop, encounter } = tidesDraft(day, published, roster, bosses);
    if (profiles) {
      assert.equal(calendar[index].boss, published[index].boss);
      assert.equal(calendar[index].middle, published[index].middle);
      shop.first = calendar[index].ids.map(id => {
        const card = pool.get(id);
        return id === 'ra' || id === 'anubis' ? { ...card, price: 6 } : card;
      });
    }
    const game = createGame(shop, model, encounter, priceTrial);
    const solved = game.solve();
    const winner = game.score(solved.winner);
    assert.deepEqual(game.cards.map(card => card.id), calendar[index].ids);
    assert.ok(reference.green && solved.green && winner.scores.every(score => score >= 120), day);
    if (priceTrial === 'tides-2') {
      assert.equal(reference.green_all_mask_13, 0, day);
      assert.ok(reference.near <= 10, day);
    }
    assert.equal(winner.total, reference.best, day);
    assert.equal(solved.best, reference.best, day);
    assert.deepEqual(solved.openings, reference.scores, day);
    assert.equal(solved.histogram[solved.best], reference.ties, day);
    assert.equal(solved.histogram.slice(solved.best - 10).reduce((a, b) => a + b), reference.near, day);
    // Exercise both openings for every assignment on the first shop of each variant.
    const variant = encounter.id + '-' + calendar[index].middle;
    if (variants.has(variant) && game.cards.every(card => seen.has(card.id))) continue;
    variants.add(variant);
    for (const card of game.cards) seen.add(card.id);
    const [a, b, middle, finale] = encounter.phases.map(weights => ({ weights }));
    const result = exhaustive({
      version: '17', budget, missions: [a, middle, finale], approaches: [a, b], shop: game.cards,
    });
    assert.deepEqual(solved.histogram, result.histogram, day);
    for (const [key, value] of Object.entries(result.expected)) {
      assert.deepEqual(reference[key], value, day + ' ' + key);
    }
    calls += result.calls;
    console.log(day, variant, result.calls, 'scoreTeam calls matched');
  }
  assert.equal(variants.size, 12);
  assert.equal(seen.size, pool.size);
  console.log(calendar.length, 'optima checked,', calls, 'exhaustive calls across', seen.size, 'recruits');
}

function verifyCase([boss, budget, shop]) {
  const { phases } = encounters.find(e => e.id === boss);
  const [first, second, middle, last] = phases.map(weights => ({ weights }));
  const { expected, calls } = exhaustive({
    version: '17', budget, missions: [first, middle, last], approaches: [first, second],
    shop: shop.map(({ id, price }) => ({ id, price, stats: ratings[id] })),
  });
  const input = [shop.map(c => c.price), shop.map(c => ratings[c.id]), phases, budget];
  const actual = JSON.parse(execFileSync('python3', ['-B', '-c',
    'import json,sys,solver;print(json.dumps(solver.solve(*json.load(sys.stdin))))'],
    { cwd: new URL('.', import.meta.url), input: JSON.stringify(input) }));
  for (const key of Object.keys(expected)) assert.deepEqual(actual[key], expected[key], boss + ' ' + budget + ' ' + key);
  console.log(boss, budget, calls, 'scoreTeam calls matched', expected);
}

if (tides) await verifyTides();
else cases.forEach(verifyCase);
