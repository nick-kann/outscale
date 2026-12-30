import { test } from 'node:test'
import assert from 'node:assert/strict'
import { prepare } from './choreography.mjs'
import { reviseWalk } from './stride.mjs'
import { flatten, W } from './paint.mjs'
import { pos } from './posture.mjs'

const { keys, render } = prepare('bunyan').action('walk', reviseWalk)
const denim = (c) => c === 1 || c === 3

// The previous outline connected both legs even when the blue fabric
// separated from the belt on the far side, especially on key six.
test('Paul carries the blue denim below both hips without a disconnected thigh', () => {
  for (const [i, [, p]] of keys.entries()) {
    const parts = render(p, i)
    const layer = flatten(parts)
    const seed = pos(33, 39 + p.y)
    assert.ok(denim(layer[seed]))
    const reached = new Set([seed])
    for (const n of reached)
      for (const step of [-1, 1, -W, W]) {
        if (denim(layer[n + step])) reached.add(n + step)
      }
    const label = 'Bunyan key ' + (i + 1)
    for (let y = 40 + p.y; y < 47 + p.y; y++) {
      const waist = [...reached].filter((n) => Math.floor(n / W) === y + 24)
      assert.ok(waist.length >= 12, label + ' pinched below the belt on row ' + y)
    }
    // Ignore isolated single stitches along the top of the roll.
    const detached = layer.reduce(
      (sum, c, n) => sum + Number(n >= pos(0, 39 + p.y) && denim(c) && !reached.has(n)),
      0
    )
    assert.ok(detached <= 10, label + ' has ' + detached + ' detached denim pixels')
    for (const side of ['Near leg', 'Far leg']) {
      const leg = parts[side]
      const roll = Math.floor(leg.findIndex((c) => c === 8) / W) - 24
      const exposed = Array.from({ length: W }, (_, n) => pos(n - 24, roll - 3)).filter(
        (n) => denim(leg[n]) && (side === 'Near leg' || parts['Near leg'][n] < 0)
      )
      if (exposed.length > 3)
        assert.ok(
          exposed.some((n) => reached.has(n)),
          label + ' loose cuff on ' + side
        )
    }
  }
})
