import { test } from 'node:test'
import assert from 'node:assert/strict'
import { prepare } from './choreography.mjs'
import { reviseWalk } from './stride.mjs'
import { W, flatten } from './paint.mjs'

const at = (x, y) => (y + 24) * W + x + 24

// The hanging objects move with the body. Check both the layer and the
// composite so that a passing leg cannot erase a finger or holster.
for (const [id, left, top, right, bottom] of [
  ['billy', 10, 46, 12, 51],
  ['tin', 14, 44, 20, 48],
  ['jekyll', 15, 45, 19, 50]
]) {
  test(id + ' keeps hanging details out of the walk leg masks', () => {
    const { action, neutral } = prepare(id)
    const { keys, render } = action('walk', reviseWalk)
    for (const [i, [, pose]] of keys.entries()) {
      const parts = render(pose, i)
      const composite = flatten(parts)
      for (let y = top; y <= bottom; y++) {
        for (let x = left; x <= right; x++) {
          const c = neutral[at(x, y)]
          if (c < 0) continue
          const pos = at(x, y + pose.y)
          assert.equal(parts['Head, neck and chest'][pos], c)
          assert.equal(composite[pos], c, 'key ' + (i + 1) + ' at ' + [x, y])
        }
      }
    }
  })
}

// Match a whole swatch by translation within a leg cel. The armor or
// cuff can pass behind cloth, so checking just the final image loses it.
function hasSwatch(layer, swatch) {
  for (let y = 43; y <= 68; y++) {
    for (let x = 4; x <= 57; x++) {
      if (swatch.every(([u, v, c]) => layer[at(x + u, y + v)] === c)) return true
    }
  }
  return false
}

for (const [id, side, sample] of [
  ['mulan', 'Near leg', (u, v) => [13 + u, 57 + v]],
  // The trailing fur band is vertical in the neutral running pose.
  ['santa', 'Near leg', (u, v) => [19 - v, 55 + u]],
  ['santa', 'Far leg', (u, v) => [44 + u, 56 + v - Math.round((u - 4) * 0.77)]],
  ['gingerbread', 'Far leg', (u, v) => [38 + u, 64 + v]]
]) {
  test(id + ' carries its original walk detail on the ' + side.toLowerCase(), () => {
    const { action, neutral } = prepare(id)
    const { keys, render } = action('walk', reviseWalk)
    const swatch = []
    const height = id === 'gingerbread' ? 3 : 4
    for (let u = 0; u < 6; u++)
      for (let v = 0; v < height; v++) {
        const color = neutral[at(...sample(u, v))]
        if (color >= 0) swatch.push([u, v, color])
      }
    assert.ok(new Set(swatch.map(([, , color]) => color)).size >= 3)
    for (const [i, [, pose]] of keys.entries()) {
      const parts = render(pose, i)
      assert.ok(hasSwatch(parts[side], swatch), 'key ' + (i + 1))
    }
  })
}
