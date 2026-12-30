// Check the visible pixels directly from the source poses, before atlas packing.
import assert from 'node:assert/strict'
import test from 'node:test'
import { prepare } from './choreography.mjs'
import { reviseDamage } from './hit.mjs'
import { reviseWounded } from './wounded.mjs'
import { flatten } from './paint.mjs'
import { pos } from './posture.mjs'

function clip(id, state) {
  const { action, neutral } = prepare(id)
  const { keys, render } = action(state, state === 'damage' ? reviseDamage : reviseWounded)
  return { neutral, frames: keys.map(([, p], i) => flatten(render(p, i))) }
}

function matches(source, frame, x, y, w, h, dx, dy) {
  for (let a = x; a < x + w; a++)
    for (let b = y; b < y + h; b++) {
      const color = source[pos(a, b)]
      if (color >= 0) assert.equal(frame[pos(a + dx, b + dy)], color, `source pixel ${a},${b}`)
    }
}

for (const [id, key, x, y, w, h, dx, dy] of [
  ['nightingale', 3, 32, 41, 10, 11, -6, -1],
  ['gingerbread', 3, 32, 25, 9, 10, -14, -1],
  ['midas', 4, 15, 36, 11, 6, -5, 6],
  ['michael', 1, 8, 8, 18, 10, 7, 5],
  ['gilgamesh', 6, 7, 2, 13, 10, 8, 18],
  ['pegasus', 6, 2, 6, 8, 19, 1, 17],
  ['robin', 6, 19, 29, 11, 4, 2, 5]
]) {
  test(`${id} keeps the original detail on key ${key}`, () => {
    const { neutral, frames } = clip(
      id,
      ['nightingale', 'gingerbread', 'midas'].includes(id) ? 'damage' : 'wounded'
    )
    matches(neutral, frames[key - 1], x, y, w, h, dx, dy)
  })
}

test('Holmes checks continue to the cuff without a spike above it', () => {
  const arm = clip('holmes', 'damage').frames[3]
  for (let x = 38; x <= 42; x++) for (let y = 33; y <= 36; y++) assert.equal(arm[pos(x, y)], -1)
  assert.equal(arm[pos(40, 39)], 7)
  assert.equal(arm[pos(40, 41)], 11)
})

test('Spartacus keeps openings and a silver edge on both chain links', () => {
  const { frames } = clip('spartacus', 'wounded')
  for (const [i, f] of frames.entries()) {
    const x = [11, 10, 9, 10, 11, 12, 12][i]
    const y = [29, 30, 29, 30, 29, 28, 28][i]
    for (let j of [4, 10]) {
      assert.equal(f[pos(x + 1, y + j)], -1)
      assert.ok([5, 8].includes(f[pos(x, y + j)]))
      assert.equal(f[pos(x + 3, y + j)], 2)
    }
  }
})

test('Wukong has a dark edge above and below the gold shaft on every key', () => {
  for (const f of clip('wukong', 'wounded').frames)
    for (let x = 50; x <= 62; x++) {
      let y = 50
      while (y <= 64 && f[pos(x, y)] !== 8) y++
      assert.ok(y <= 64)
      assert.equal(f[pos(x, y - 1)], 0)
      assert.equal(f[pos(x, y + 1)], 0)
    }
})
