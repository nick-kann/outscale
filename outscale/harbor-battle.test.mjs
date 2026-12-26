import assert from 'node:assert/strict';
import test from 'node:test';
import { battleMotion, bindings, counterattack } from './harbor-battle.js';
import { outcome } from './harbor-playback.js';

const frame = (t, points) => battleMotion(t, outcome(points).grade, true);

test('the same attack plays up to contact without giving away the result', () => {
  for (const t of [0, .42, .98, 1.13]) {
    assert.deepEqual(frame(t, 79), frame(t, 80));
    assert.deepEqual(frame(t, 119), frame(t, 120));
  }
  assert.ok(frame(1.13, 120).strike > .95);
  assert.equal(battleMotion(1.13, 'failed', false).strike, 0);
});

test('the charge resolves to three distinct poses before the stamp', () => {
  const [loss, partial, clear] = [79, 80, 120].map(points => frame(2, points));
  assert.ok(clear.advance < 0 && partial.advance < loss.advance && partial.advance > 0);
  assert.ok(clear.sink > partial.sink && partial.sink > loss.sink);
  assert.equal(clear.push, 0);
  assert.ok(partial.push > 0 && loss.push > partial.push);
  assert.deepEqual([loss.fall, partial.fall, clear.fall], [1, 0, 0]);
  for (const points of [79, 80, 119, 120]) {
    assert.deepEqual(frame(2, points), frame(2.16, points));
  }
});

test('every boss attacks even on a clear and reaches farther on worse outcomes', () => {
  for (const boss of ['kraken', 'fenrir', 'hydra', 'cthulhu']) {
    for (const finale of [true, false]) {
      const [clear, partial, loss] = ['clear', 'partial', 'failed'].map(grade => {
        const xs = [];
        const ctx = {
          drawImage: (_, x) => xs.push(x),
          fillRect: x => xs.push(x),
        };
        counterattack(ctx, boss, 1.44, grade, finale);
        assert.ok(xs.length, boss);
        return Math.min(...xs);
      });
      assert.ok(clear > partial && partial > loss, boss);
    }
  }
  const [clear, partial, loss] = [120, 80, 79].map(n => frame(1.6, n).push);
  assert.ok(clear > 0 && clear < partial && partial < loss);
});

test('Fenrir moves both chain ends while the ice anchors stay put', () => {
  function pins(x, y) {
    const centers = [];
    const ctx = {
      save() {}, restore() {}, translate() {}, rotate() {}, drawImage() {},
      fillRect(left, top, width, height) {
        if (width === 4 && height === 4) centers.push([left + 2, top + 2]);
      },
    };
    bindings(ctx, {}, 1.46, 'clear', x, y);
    return centers;
  }
  const start = pins(140, 16);
  assert.equal(start.length, 4);
  assert.deepEqual(pins(117, 6), start.map(([x, y], i) => i % 2 ? [x - 23, y - 10] : [x, y]));
});
