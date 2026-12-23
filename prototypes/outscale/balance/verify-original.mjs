// Cross-check prototype experiments against the actual public scorer without editing it.
// The v17 path accepts variable-length weights. These fixtures have no boss twists.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { scoreTeam } from '../../../src/team-draft/team.js';

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url)));
const version = process.argv[2] ?? 'v5';
const model = read('../ratings-' + version + '.json');
const roster = read(model.rosterVersion === 'proposal-6' ? '../roster-v6.json' :
  model.rosterVersion ? '../roster.json' : 'roster-v4.json');
assert.equal(roster.version, model.rosterVersion ?? 'proposal-4');
const priceTrial = process.argv[3];
if (priceTrial) {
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

if (priceTrial) {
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
          if (result.scores.every(score => score >= 12)) greens.add(total);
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
    expected: {
      best, scores, ties: counts[best], near: counts.slice(best - 10).reduce(sum, 0), green: greens.has(best),
      og_gap: best - Math.min(...strict), optimal_mask: union[best],
      any_mask: union.slice(best - 10).reduce((a, b) => a | b),
      all_mask: required(10), all_mask_13: required(13),
    },
  };
}

for (const [boss, budget, shop] of cases) {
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
