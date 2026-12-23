import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lineupRankLabel, scoreTeam } from '../../src/team-draft/team.js';
import { budget, challenge, challenges, createGame, rankLabel } from './harbor.js';
import { outcome } from './harbor-playback.js';

const read = path => readFileSync(new URL(path, import.meta.url));
const data = path => JSON.parse(read(path));
function fixtureFor(version) {
  const rules = challenges.get(version);
  const encounter = data(rules.encounters).find(e => e.id === 'kraken');
  return { encounter, game: createGame(data('roster.json'), data(rules.ratings), encounter, version) };
}
const { game } = fixtureFor(challenge);

test('Combat is the default and old links keep Skill and their original missions', () => {
  assert.equal(challenge, 'harbor-3');
  assert.equal(game.cards[2].stats.length, 6);
  assert.deepEqual(fixtureFor(challenge).encounter.phases[2], [2, 2, 0, 2, 0, 0]);
  const skill = fixtureFor('harbor-2');
  assert.deepEqual(skill.encounter.phases[2], [2, 1, 0, 3, 0, 0]);
  assert.equal(skill.game.cards.find(c => c.id === 'houdini').stats[3], 6);
  assert.equal(game.cards.find(c => c.id === 'houdini').stats[3], 1);
  assert.throws(() => createGame(data('roster.json'), data('ratings-v6.json'), skill.encounter));
  const legacy = fixtureFor('harbor-1');
  assert.equal(legacy.game.cards[2].stats.length, 7);
  assert.throws(() => createGame(data('roster.json'), data('ratings-v6.json'), legacy.encounter));
  assert.throws(() => createGame(data('roster.json'), data('ratings-v5.json'), legacy.encounter));
});

test('Combat covers all 72 recruits and uses six weight dots on every job', () => {
  const { stats, ratings } = data('ratings-v7.json');
  assert.deepEqual(stats, ['Power', 'Speed', 'Defense', 'Combat', 'Intelligence', 'Tactics']);
  const { version, ...groups } = data('roster.json');
  const cards = Object.values(groups).flat();
  assert.equal(cards.length, 72);
  assert.equal(Object.keys(ratings).length, cards.length);
  for (const { id, price } of cards) {
    assert.equal(ratings[id].length, stats.length);
    assert.ok(ratings[id].every(n => Number.isInteger(n) && n >= 1 && n <= 7));
    for (const other of cards) {
      if (other.id === id || other.price > price) continue;
      assert.ok(ratings[id].some((n, i) => n > ratings[other.id][i]), id + ' outclassed by ' + other.id);
    }
  }
  for (const { jobs, phases } of data('balance/encounters-v7.json')) {
    assert.equal(jobs.length, 4);
    assert.equal(phases.length, 4);
    for (const weights of phases) {
      assert.equal(weights.length, stats.length);
      assert.ok(['33', '123', '222'].includes(weights.filter(Boolean).sort().join('')));
    }
  }
});

test('fixed shop identity, portrait and sprite coverage', () => {
  assert.equal(game.cards.map(c => c.id).join(' '),
    'holmes medusa santa dracula hercules wukong zeus anubis houdini puss alice robin mulan blackbeard tesla arthur monster horseman');
  const sprites = new Set();
  for (const { id, portrait } of game.cards) {
    assert.equal(read(portrait).toString('ascii', 8, 12), 'WEBP');
    const sprite = read('art/sprites/' + id + '.png');
    assert.equal(sprite.readUInt32BE(16), 64);
    assert.equal(sprite.readUInt32BE(20), 72);
    sprites.add(sprite.toString('base64'));
  }
  assert.equal(sprites.size, game.cards.length);
});

test('challenge codes preserve order and allow underspending but reject illegal picks', () => {
  const state = { route: 1, picks: [[], [17, 0], [10]] };
  assert.deepEqual(game.decode(game.encode(state)), state);
  for (const bad of ['0--', '0a--a', '0f-gh-', '2a--', '0s--', '0a-', '', null]) {
    assert.equal(game.decode(bad), null);
  }
});

for (const version of challenges.keys()) test(version + ' matches the original scorer on every assignment and opening', () => {
  const { game, encounter } = fixtureFor(version);
  const [a, b, middle, last] = encounter.phases.map(weights => ({ weights }));
  const fixture = {
    version: '17', budget, missions: [a, middle, last], approaches: [a, b], shop: game.cards,
  };
  const histogram = Array(451).fill(0);
  const covered = Array(451).fill(0);
  let allGreen = 0;
  const picks = [[], [], []];
  const ids = [[], [], []];
  function visit(start, left) {
    for (let i = start; i < game.cards.length; i++) {
      const card = game.cards[i];
      if (card.price > left) continue;
      for (let slot = 0; slot < 3; slot++) {
        picks[slot].push(i);
        ids[slot].push(card.id);
        let best = 0;
        let clears = false;
        for (const route of [0, 1]) {
          const expected = scoreTeam(fixture, ids, route);
          const actual = game.score({ route, picks });
          assert.deepEqual(actual.scores, expected.scores.map(n => Math.round(n * 10)));
          assert.equal(actual.total, Math.round(expected.total * 10));
          if (expected.scores.every(n => n >= 12)) clears = true;
          best = Math.max(best, actual.total);
        }
        histogram[best]++;
        if (clears) allGreen++;
        if (ids.every(group => group.length)) covered[best]++;
        visit(i + 1, left - card.price);
        ids[slot].pop();
        picks[slot].pop();
      }
    }
  }
  visit(0, budget);
  const solved = game.solve();
  assert.equal(allGreen, version === 'harbor-3' ? 82 : 2);
  assert.deepEqual(solved.histogram, histogram);
  assert.deepEqual(solved.threePhase, covered);
  assert.equal(covered.reduce((a, b) => a + b), 50586);
  const threePhaseScores = covered.map((count, n) => [n / 10, count]);
  for (let n = 0; n <= solved.best; n++) {
    assert.equal(rankLabel(solved.threePhase, n), lineupRankLabel({ benchmark: { threePhaseScores } }, n / 10));
  }
  assert.equal(histogram.reduce((a, b) => a + b), 109620);
  assert.deepEqual(solved.openings, version === 'harbor-3' ? [396, 386] : [386, 375]);
  assert.equal(solved.best, Math.max(...solved.openings));
  assert.equal(histogram[solved.best], 1);
  assert.ok(solved.green && game.score(solved.winner).scores.every(n => n >= 120));
});

test('playback and score panels use the original outcome thresholds in tenths', () => {
  assert.deepEqual([0, 79, 80, 119, 120, 150].map(n => outcome(n).grade),
    ['failed', 'failed', 'partial', 'partial', 'clear', 'clear']);
});
