import assert from 'node:assert/strict';
import test from 'node:test';
import core from './pantheon/board/core.cjs';

test('shared board sight, orders, signatures, scoring and private hands', async () => {
  await import('./pantheon/board/tests/rules.cjs');
});

test('the optimized forecast matches playback on both seats through a whole duel', () => {
  const decks = [core.starter, core.styles.defense.deck];
  let state = core.createMatch(decks, 490049);
  let decisions = 0;
  const levels = ['easy', 'tactics', 'lookahead', 'mcts'];
  for (let turn = 0; turn < 20 && state.winner === null; turn++) {
    const initial = structuredClone(state);
    const plans = decks.map((deck, seat) => {
      const level = levels[(turn + seat) % levels.length];
      const stats = {};
      const raw = core.chooseLevel(level, core.publicView(state, seat), seat ? 'defense' : 'rush',
        709 * (turn + 1) + seat, deck, stats, 672);
      if (stats.depth) {
        assert.equal(stats.depth[0], 672);
        decisions++;
      }
      return core.validate(state, seat, raw);
    });
    const forecast = core.exchange(state, plans, false);
    const {scene, next} = core.resolveRound(state, plans);
    assert.deepEqual(forecast, {final: scene.final, marks: scene.marks, winner: scene.winner, dead: scene.dead, energy: scene.energy, spent: scene.spent});
    assert.deepEqual(state, initial);
    state = next;
  }
  assert.ok(decisions > 0);
  assert.notEqual(state.winner, null);
});
