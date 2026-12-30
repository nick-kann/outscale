import assert from 'node:assert/strict';
import test from 'node:test';
import { cards, clear, distance, newState, recruit, resolve } from './pantheon/playtests/palm-board.mjs';
import { play } from './pantheon/playtests/palm-trial.mjs';

function warning(...enemies) {
  const buddha = recruit('Buddha', 0, 3);
  const state = newState([buddha, ...enemies]);
  resolve(state, 4, new Map([[buddha, { type: 'palm' }]]));
  assert.equal(buddha.ready, false);
  assert.equal(buddha.palm, 5);
  assert.equal(state.stats.landed, 0);
  return { state, buddha };
}

test('Palm warns for a full round, ignores distance, hits once, and respects Hold and arrival protection', () => {
  const archer = recruit('Robin Hood', 1, 48);
  const guard = recruit('Hercules', 1, 24);
  const { state } = warning(archer, guard);
  assert.equal(archer.hp, 3);
  const fresh = recruit('David', 1, 42, 5);
  state.units.push(fresh);
  resolve(state, 5, new Map([[archer, { type: 'move', to: 41 }]]));
  assert.deepEqual([archer.hp, guard.hp, fresh.hp], [0, 6, 3]);
  resolve(state, 6, new Map());
  assert.equal(guard.hp, 6);
  assert.equal(state.stats.landed, 1);
});

test('Palm resolves before scoring, including a collision and a surviving runner', () => {
  for (const [name, expected] of [['David', 0], ['Mulan', -1]]) {
    const runner = recruit(name, 1, 7);
    const blocked = recruit('Robin Hood', 1, 11);
    const { state, buddha } = warning(runner, blocked);
    const win = resolve(state, 5, new Map([
      [runner, { type: 'move', to: 0 }], [blocked, { type: 'move', to: 4 }], [buddha, { type: 'move', to: 4 }]
    ]));
    assert.equal(win, expected);
    assert.equal(blocked.p, 11);
    assert.equal(blocked.hp, 0);
    assert.equal(state.stats.denied, Number(name === 'David'));
  }
});

test('Unused shield and ranged resistance apply to the strike', () => {
  const tin = recruit('Tin Woodman', 1, 42);
  const athena = recruit('Athena', 1, 43);
  const david = recruit('David', 1, 44);
  const { state } = warning(tin, athena, david);
  resolve(state, 5, new Map([
    [athena, { type: 'aegis', target: david }], [david, { type: 'move', to: 37 }], [tin, { type: 'move', to: 35 }]
  ]));
  assert.deepEqual([tin.hp, athena.hp, david.hp, david.aegis], [6, 2, 3, 0]);
});

test('Defeating Buddha during the warning cancels the entire impact', () => {
  const hero = recruit('Hercules', 1, 10);
  const { state, buddha } = warning(hero);
  buddha.hp = 5;
  resolve(state, 5, new Map([[hero, { type: 'lion', hits: [[buddha, 5]] }]]));
  assert.equal(state.stats.landed, 0);
  assert.equal(hero.hp, 7);
});

test('Petrification can stop the cast and a final-round cast is illegal', () => {
  const medusa = recruit('Medusa', 1, 10);
  const buddha = recruit('Buddha', 0, 3);
  const state = newState([buddha, medusa]);
  const orders = new Map([[buddha, { type: 'palm' }], [medusa, { type: 'stone', target: buddha }]]);
  resolve(state, 4, orders);
  assert.equal(state.stats.cast, 0);
  assert.equal(buddha.ready, false);
  const late = recruit('Buddha', 0, 3);
  assert.throws(() => resolve(newState([late]), 20, new Map([[late, { type: 'palm' }]])), /impact round/);
});

test('Matched deals replay deterministically with legal positions, charge use and moves', () => {
  assert.equal(cards.size, 17);
  function check({ units }, round, orders) {
    const board = Array(49);
    for (const f of units) {
      assert.ok(f.p >= 0 && f.p < 49 && !board[f.p]);
      if (f.born < round) board[f.p] = f;
      else assert.ok(!orders.has(f));
    }
    assert.equal(new Set(units.map(f => f.p)).size, units.length);
    for (const side of [0, 1]) {
      const team = units.filter(f => f.side === side);
      assert.ok(team.length <= 5);
      assert.equal(team.length, new Set(team.map(f => f.name)).size);
      const reserved = new Set(team.filter(f => f.born === round).map(f => f.p));
      for (const f of team) {
        const action = orders.get(f);
        if (!action) continue;
        if (!['hold', 'basic', 'move'].includes(action.type)) assert.ok(f.ready);
        if (action.type === 'basic') assert.ok(clear(board, f.p, action.target.p, f.range));
        if (action.to != null) {
          assert.ok(!board[action.to] && !reserved.has(action.to));
          assert.equal(distance(f.p, action.to), action.type === 'flank' ? 2 : 1);
          reserved.add(action.to);
        }
      }
    }
  }
  for (const variant of ['palm', 'seal', 'off', 'zeus']) {
    for (let i = 0; i < 90; i++) {
      const args = [81001 + i, ['shuffled', 'bank', 'escort', 'late'][i % 4], variant, 'adapt'];
      assert.deepEqual(play(...args, check), play(...args));
    }
  }
});

test('Two simultaneous palms both land even when both casters fall', () => {
  const a = recruit('Buddha', 0, 3);
  const b = recruit('Buddha', 1, 45);
  a.hp = b.hp = 1;
  const state = newState([a, b]);
  resolve(state, 4, new Map([[a, { type: 'palm' }], [b, { type: 'palm' }]]));
  resolve(state, 5, new Map());
  assert.equal(state.stats.landed, 2);
  assert.equal(state.units.length, 0);
});
