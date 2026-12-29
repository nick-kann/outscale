import assert from 'node:assert/strict';
import test from 'node:test';
import { setImmediate } from 'node:timers/promises';
import { prepareBattle, playDuel } from './harbor-playback.js';

const duo = [{ id: 'mulan' }, { id: 'zeus' }];
const duel = { duel: true };

function browser(t) {
  const requests = [], labels = [];
  const connection = { saveData: false };
  const ctx = new Proxy({ fillText(text) { labels.push(text); } }, {
    get: (target, key) => target[key] ?? (() => {}),
  });
  const canvas = { getContext: () => ctx };
  const motion = { matches: false };
  let idle, frame;
  const globals = {
    window: { requestIdleCallback(callback) { idle = callback; } },
    document: { createElement: () => canvas },
    navigator: { connection },
    matchMedia: () => motion,
    requestAnimationFrame(callback) { frame = callback; },
    cancelAnimationFrame() { frame = null; },
    Image: class {
      async decode() {
        const path = this.src.pathname.split('/art/')[1];
        requests.push({ path, priority: this.fetchPriority });
        if (path === 'harbor/outcomes.png') throw Error('Stamp unavailable');
      }
    },
  };
  for (const [name, value] of Object.entries(globals)) {
    const old = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, { value, configurable: true });
    t.after(() => {
      if (old) Object.defineProperty(globalThis, name, old);
      else delete globalThis[name];
    });
  }
  return { requests, labels, connection, motion, canvas, idle: () => idle(), tick: ms => frame(ms) };
}

test('warm-up respects data saver, reduced motion and hidden tabs at idle time', t => {
  const page = browser(t);
  for (const [target, key] of [[page.connection, 'saveData'], [page.motion, 'matches'], [document, 'hidden']]) {
    prepareBattle('fenrir', duo);
    target[key] = true;
    page.idle();
    target[key] = false;
  }
  assert.deepEqual(page.requests, []);
});

test('a duel reuses only the selected art and can stamp the score without the sheet', async t => {
  const page = browser(t);
  prepareBattle('medusa', duo, duel);
  assert.deepEqual(page.requests, []);
  page.idle();
  assert.ok(page.requests.every(req => req.priority === 'low'));
  const paths = () => page.requests.map(req => req.path);
  assert.deepEqual(paths().sort(), [
    'harbor/arrow.png', 'harbor/impact.png', 'harbor/slash.png', 'harbor/spray.png',
    'sprites/medusa.png', 'sprites/mulan.png', 'sprites/zeus.png',
  ]);
  let finished = false;
  playDuel(page.canvas, { id: 'medusa' }, { duo, win: true, score: 12 }, () => { finished = true; });
  await setImmediate();
  page.tick(0);
  page.tick(200);
  assert.equal(page.requests.length, 7);
  page.tick(300);
  await setImmediate();
  assert.equal(paths().at(-1), 'harbor/outcomes.png');
  page.tick(2160);
  assert.deepEqual(page.labels, ['VICTORY', '12/15']);
  page.tick(3360);
  assert.equal(finished, true);
});

test('a Kraken draft prepares the boat and arm while a duel needs only the finale', t => {
  const page = browser(t);
  prepareBattle('kraken', duo, duel);
  page.idle();
  const paths = () => page.requests.map(req => req.path);
  assert.ok(paths().includes('harbor/kraken.png'));
  assert.ok(!paths().includes('harbor/boat.png') && !paths().includes('harbor/arm.png'));
  const count = paths().length;
  prepareBattle('kraken', duo);
  page.idle();
  assert.deepEqual(paths().slice(count).sort(), ['harbor/arm.png', 'harbor/boat.png']);
});
