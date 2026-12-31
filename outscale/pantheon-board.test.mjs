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
      [['robin', 4, 1], ['blackbeard', 4, 5]]);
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
    const { tile, plans, runner } = raid(seat, [['robin', 5, 3]], [['mulan', 6, 2, 3]]);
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

function warned(seat, allies, caster = [6, 6, 8]) {
  const fixture = raid(seat, allies, [['buddha', ...caster]]);
  const { state } = fixture;
  const buddha = core.mine(state.board, 1 - seat)[0];
  buddha.ready = false;
  state.marks = [{ kind: 'palm', id: buddha.id, foe: buddha.foe }];
  return { ...fixture, buddha };
}

test('a runner braces for Palm unless it can survive or get help before crossing', () => {
  for (const seat of [0, 1]) {
    const { runner, plans, tile } = warned(seat, [['robin', 5, 1]]);
    assert.equal(plans()[0].orders[runner.id].kind, 'hold');
    runner.aegis = 1;
    assert.equal(plans()[0].orders[runner.id].to, tile(6, 1));
    const helped = warned(seat, [['robin', 5, 1, 2], ['athena', 4, 1], ['tin', 4, 0]]);
    const choices = helped.plans(10);
    assert.ok(choices.some(p => Object.values(p.orders).every(o => o.kind === 'hold')));
    assert.ok(choices.some(p => {
      const { next } = core.resolveRound(helped.state, seat ? [{}, p] : [p, {}]);
      return next.winner === seat;
    }));
  }
});

test('Hard and Expert can finish Buddha with two shots and save a crossing', () => {
  for (const seat of [0, 1]) {
    const { state, buddha } = warned(seat, [['mulan', 5, 0, 2], ['david', 2, 5], ['robin', 4, 6]], [5, 5, 6]);
    for (const method of ['lookahead', 'mcts']) {
      const stats = {};
      const plan = core.chooseLevel(method, core.publicView(state, seat), 'build', 17531, core.starter, stats, 672);
      if (method === 'mcts') assert.equal(stats.depth[0], 672);
      const { scene, next } = core.resolveRound(state, seat ? [{}, plan] : [plan, {}]);
      assert.equal(scene.attacks.filter(a => a.v === buddha.id).length, 2);
      assert.ok(!scene.events.some(e => e.phase === 'palm'));
      assert.equal(next.winner, seat);
    }
  }
});

test('a one-heart fighter takes its last shot even when a cast cannot be canceled', () => {
  for (const seat of [0, 1]) {
    const { state, runner, plans, buddha } = warned(seat, [['robin', 3, 3, 1]], [5, 3, 8]);
    const [plan] = plans();
    assert.equal(plan.orders[runner.id].victim, buddha.id);
    const { next } = core.resolveRound(state, seat ? [{}, plan] : [plan, {}]);
    assert.equal(next.board[buddha.id].hp, 6);
    assert.equal(next.board[runner.id], undefined);
  }
});

test('a threatened shooter gets Divine Phalanx against an advancing ranged pair', () => {
  for (const seat of [0, 1]) {
    const { state, runner } = raid(seat, [['robin', 2, 3], ['athena', 1, 3], ['tin', 0, 3]],
      [['robin', 4, 3], ['blackbeard', 2, 5]]);
    const v = core.publicView(state, seat);
    const context = core.tacticalBoard(v, seat);
    const [plan] = core.tacticalPlans(context, v.hand, core.styles.defense, core.randomStream(27), 1, false, true);
    const guarded = Object.values(plan.orders).find(o => o.kind === 'shield');
    assert.equal(guarded?.victim, runner.id);
    assert.ok(plan.orders[runner.id].hits);
    const orders = {};
    for (const enemy of core.mine(state.board, 1 - seat)) {
      orders[enemy.id] = core.legal(state.board, enemy, state.round).find(o => !o.skill && o.victim === runner.id);
    }
    const { next } = core.resolveRound(state, seat ? [{ orders }, plan] : [plan, { orders }]);
    assert.equal(next.board[runner.id].hp, 3);
  }
});
