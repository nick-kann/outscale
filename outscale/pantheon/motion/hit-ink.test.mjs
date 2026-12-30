// Run directly with node --test hit-ink.test.mjs before regenerating the atlas.
import test from 'node:test'
import assert from 'node:assert/strict'
import { prepare } from './choreography.mjs'
import { reviseDamage } from './hit.mjs'
import { flatten } from './paint.mjs'
import { pos } from './posture.mjs'

function damage(id) {
  const { action, neutral } = prepare(id)
  const { keys, render } = action('damage', reviseDamage)
  const frames = keys.map(([, pose], i) => flatten(render(pose, i)))
  return { neutral, frames }
}

test('Ares keeps the same rim and scratches when his shield recoils', () => {
  const { neutral, frames } = damage('ares')
  const recoil = frames[2]
  for (let y = 35; y <= 53; y++)
    for (let x = 40; x <= 61; x++) {
      const original = neutral[pos(x, y)]
      if (original >= 0) assert.equal(recoil[pos(x - 9, y - 6)], original)
    }
})

test('Robin keeps the shaded hand and bracer under the arrow', () => {
  const { neutral, frames } = damage('robin')
  for (let y = 29; y <= 33; y++)
    for (let x = 18; x <= 29; x++) {
      assert.equal(frames[3][pos(x - 2, y + 6)], neutral[pos(x, y)])
    }
})

test('Take-hit overlaps stay covered when anchored gear and moving limbs part', () => {
  // Fighter, one-based key (zero checks every key), inclusive source bounds.
  for (const [id, key, x0, y0, x1, y1] of [
    ['athena', 0, 28, 40, 34, 67],
    ['pigs', 0, 39, 56, 51, 58],
    ['zeus', 0, 29, 54, 35, 57],
    ['anubis', 3, 35, 30, 40, 33],
    ['joan', 3, 34, 26, 38, 29],
    ['santa', 4, 21, 55, 26, 59]
  ]) {
    const { frames } = damage(id)
    for (const [i, f] of frames.entries()) {
      if (key && i + 1 !== key) continue
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          assert.ok(f[pos(x, y)] >= 0, id + ' key ' + (i + 1) + ' gap at ' + [x, y])
        }
    }
  }
})
