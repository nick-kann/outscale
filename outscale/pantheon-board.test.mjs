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

function raid(seat, allies, enemies) {
  const state = core.createMatch([core.starter, core.starter], 73);
  state.round = 14;
  const tile = (x, y) => core.at(seat ? 6 - x : x, y);
  for (const [side, rows] of [[seat, allies], [1 - seat, enemies]]) {
    for (const [id, x, y, hp] of rows) {
      const u = core.spawn(id, tile(x, y), !!side, hp);
      state.board[u.id] = u;
      state.teams[side].played.push(id);
    }
    state.teams[side].hand = [];
    state.teams[side].pile = [];
  }
  function plans(limit = 1) {
    const view = core.publicView(state, seat);
    const context = core.tacticalBoard(view, seat);
    const choices = core.tacticalPlans(context, view.hand, core.styles.rush,
      core.randomStream(17), limit, false, limit === 1);
    return choices.map(plan => core.validate(state, seat, plan));
  }
  return { state, tile, plans, runner: core.mine(state.board, seat)[0] };
}

test('Raider weighs combined fire before walking and respects shields and blocked rays', () => {
  for (const seat of [0, 1]) {
    const { state, tile, plans, runner } = raid(seat, [['robin', 4, 3]],
      [['robin', 5, 2], ['blackbeard', 5, 5]]);
    const pick = () => plans()[0].orders[runner.id];
    assert.ok(pick().hits);
    runner.aegis = 3;
    assert.equal(pick().to, tile(5, 3));
    runner.aegis = 0;
    state.marks = [{ kind: 'cover', k: tile(4, 4), life: 1 }];
    assert.equal(pick().to, tile(5, 3));
  }
});

test('Raider considers clearing an interceptor as well as racing for the goal', () => {
  for (const seat of [0, 1]) {
    const { tile, plans, runner } = raid(seat, [['robin', 5, 3]], [['mulan', 6, 2]]);
    const choices = plans(10).map(p => p.orders[runner.id]);
    assert.equal(choices[0].to, tile(6, 3));
    assert.ok(choices.some(o => o.hits?.length));
    const clear = raid(seat, [['robin', 5, 3]], []);
    for (const level of ['easy', 'tactics', 'lookahead', 'mcts']) {
      const plan = core.chooseLevel(level, core.publicView(clear.state, seat), 'rush', 89, core.starter, null, 672);
      assert.equal(core.resolveRound(clear.state, seat ? [{}, plan] : [plan, {}]).next.winner, seat);
    }
  }
});

test('Raider chooses a flank against a longer weapon and lines up its own covering shot', () => {
  for (const seat of [0, 1]) {
    const { state, plans } = raid(seat, [], [['robin', 5, 3]]);
    state.round = 2;
    state.teams[seat].hand = ['mulan'];
    assert.notEqual(core.Y(plans()[0].drops[0].k), 3);
    state.teams[seat].hand = ['robin'];
    assert.equal(core.Y(plans()[0].drops[0].k), 3);
  }
});

test('Raider decisions ignore the actual opposing hand and future draw order', () => {
  const deck = 'werewolf tin tortoise invisible hannibal beowulf bigfoot hercules buddha musashi'.split(' ');
  const state = core.createMatch([deck, core.starter], 151);
  const view = core.publicView(state, 0);
  const rival = state.teams[1];
  [rival.hand[1], rival.pile[0]] = [rival.pile[0], rival.hand[1]];
  for (const level of ['easy', 'tactics', 'lookahead', 'mcts']) {
    const plan = core.chooseLevel(level, view, 'rush', 103, deck, null, 672);
    const same = core.chooseLevel(level, core.publicView(state, 0), 'rush', 103, deck.slice().reverse(), null, 672);
    assert.deepEqual(plan, same);
    core.validate(state, 0, plan);
  }
});
