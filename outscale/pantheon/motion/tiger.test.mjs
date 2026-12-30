import assert from 'node:assert/strict'
import { test } from 'node:test'
import { prepare } from './choreography.mjs'
import { flatten, W, H } from './paint.mjs'
import { tiger } from './tiger.mjs'

const { neutral, action } = prepare('shere')
const { keys, render } = action('walk', tiger)
const frames = keys.map(([, pose], i) => render(pose, i))
const legs = ['Near foreleg', 'Far foreleg', 'Near hind leg', 'Far hind leg']

function connected(layer) {
  const ink = new Set()
  layer.forEach((c, i) => {
    if (c >= 0) ink.add(i)
  })
  if (!ink.size) return false
  const start = ink.values().next().value
  const queue = [start]
  ink.delete(start)
  for (const at of queue) {
    for (const dx of [-1, 0, 1])
      for (const dy of [-W, 0, W]) {
        const next = at + dx + dy
        if (ink.delete(next)) queue.push(next)
      }
  }
  return !ink.size
}

// Coordinates of the paw artwork relative to the bottom left of its
// bounding box, preserving the actual colour and spacing of every toe.
function paw(layer, rows = 5) {
  const floor = Math.floor(layer.findLastIndex((c) => c >= 0) / W)
  const pixels = []
  for (let y = floor - rows + 1; y <= floor; y++) {
    for (let x = 0; x < W; x++) {
      const index = y * W + x
      if (layer[index] >= 0) pixels.push([x, y - floor, layer[index]])
    }
  }
  const x = Math.min(...pixels.map((p) => p[0]))
  return { floor, x, ink: pixels.map(([u, v, c]) => [u - x, v, c]) }
}

test('Shere Khan changes the leading paw on each side with a hind plant one beat before the forefoot', () => {
  assert.equal(frames.length, 8)
  const poses = frames.map((parts) => legs.map((name) => paw(parts[name])))
  for (const [i, pose] of poses.entries()) {
    const [near, far, nearHind, farHind] = pose
    assert.equal(Math.max(near.floor, far.floor), H - 1)
    assert.equal(Math.max(nearHind.floor, farHind.floor), H - 1)
    assert.ok(Math.abs(near.x - far.x) >= 9, 'forepaws merge at key ' + (i + 1))
    for (let j = 0; j < 4; j++) {
      const phase = (i + [0, 4, 1, 5][j]) % 8
      assert.equal(pose[j].floor === H - 1, phase <= 4)
      if (phase > 0 && phase <= 4) assert.equal(pose[j].x, poses[(i + 7) % 8][j].x - 5)
    }
  }
  assert.ok(poses[0][0].x > poses[0][1].x && poses[4][1].x > poses[4][0].x)
})

test('Shere Khan keeps four visible paws and attached legs across every walk key', () => {
  for (const [i, parts] of frames.entries()) {
    assert.ok(connected(flatten(parts)), 'floating pixels at key ' + (i + 1))
    for (const name of legs) {
      const layer = parts[name]
      assert.ok(connected(layer), name + ' splits at key ' + (i + 1))
      const { floor, x, ink } = paw(layer)
      assert.deepEqual(ink, paw(frames[0][name]).ink)
      const above = Object.values(parts).slice(Object.keys(parts).indexOf(name) + 1)
      const visible = ink.filter(([u, v]) => above.every((a) => a[(v + floor) * W + x + u] < 0))
      assert.ok(visible.length >= 0.85 * ink.length, name + ' hidden at key ' + (i + 1))
    }
  }
})

test('Near forepaw keeps the source wrist stripe and all four claws', () => {
  const source = neutral.slice()
  source.forEach((_, i) => {
    if (i % W < 24 + 31) source[i] = -1
  })
  const expected = paw(source, 12).ink
  for (const frame of frames) assert.deepEqual(paw(frame['Near foreleg'], 12).ink, expected)
})
