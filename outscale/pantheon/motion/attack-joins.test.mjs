import test from 'node:test'
import assert from 'node:assert/strict'
import { prepare } from './choreography.mjs'
import { reviseAttack } from './strikes.mjs'
import { flatten, W } from './paint.mjs'
import { pos } from './posture.mjs'

function attacks(id) {
  const { keys, render } = prepare(id).action('attack', reviseAttack)
  return keys.map(([, pose], i) => render(pose, i))
}

function patch(layer, x, y, w, h) {
  const pixels = []
  for (let v = y; v < y + h; v++) for (let u = x; u < x + w; u++) pixels.push(layer[pos(u, v)])
  return pixels
}

function connected(layer, start, matches) {
  const joined = new Set([start])
  for (const i of joined) {
    for (const step of [-W - 1, -W, -W + 1, -1, 1, W - 1, W, W + 1]) {
      if (matches(layer[i + step])) joined.add(i + step)
    }
  }
  return joined
}

test('Musashi raises both hands, extends them together and follows through below the belt', () => {
  const poses = attacks('musashi')
  for (const [i, back, front] of [
    [2, [31, 10], [27, 6]],
    [4, [48, 29], [54, 29]],
    [5, [44, 41], [48, 45]]
  ]) {
    const near = poses[i]['Hand and weapon']
    const far = poses[i]['Secondary motion']
    for (const [x, y] of [back, front]) {
      assert.ok(
        patch(near, x - 1, y - 1, 3, 3).filter((p) => p === 10 || p === 11).length >= 3,
        'grip on key ' + (i + 1)
      )
    }
    assert.ok(
      patch(far, front[0] - 2, front[1] - 2, 5, 5).includes(10),
      'second forearm reaches fist on key ' + (i + 1)
    )
  }
})

test('The pale katana edge stays continuous from the guard to the tip throughout the turn', () => {
  for (const [i, parts] of attacks('musashi').entries()) {
    if (!i || i === 8) continue
    const layer = parts['Hand and weapon']
    const start = layer.indexOf(12)
    const edge = connected(layer, start, (c) => c === 12)
    assert.ok(edge.size >= 22, 'short edge on key ' + (i + 1))
    assert.equal(edge.size, layer.filter((v) => v === 12).length, 'broken edge on key ' + (i + 1))
    const sword = connected(layer, start, (c) => c >= 0)
    assert.ok(
      sword.has(layer.indexOf(9)) && sword.has(layer.indexOf(10)) && sword.has(layer.indexOf(3)),
      'disconnected guard, grip or sleeve on key ' + (i + 1)
    )
  }
})

test('Mulan’s scarf moves independently of the white edge and blue pattern on the thigh', () => {
  const original = prepare('mulan').neutral
  const poses = attacks('mulan')
  for (const [i, x, y] of [
    [2, -3, 2],
    [3, 2, 1],
    [4, 6, 2],
    [5, 5, 4],
    [6, 2, 2]
  ]) {
    const cel = flatten(poses[i])
    for (let v = 48; v <= 54; v++) {
      const start = 18 - (v - 48)
      assert.deepEqual(
        patch(cel, start + x, v + y, 6, 1),
        patch(original, start, v, 6, 1),
        'plate row ' + v + ' on key ' + (i + 1)
      )
    }
  }
})

test('Athena’s owl keeps buff markings on both outstretched wings', () => {
  const owl = attacks('athena')[5]['Hand and weapon']
  for (const wing of [patch(owl, 61, 14, 11, 10), patch(owl, 79, 14, 8, 8)]) {
    assert.ok(wing.includes(4) && wing.includes(5) && wing.includes(7))
  }
})

test('Beowulf keeps the elbow shadow and Bigfoot’s extended arm has a continuous fur contour', () => {
  const muscle = patch(flatten(attacks('beowulf')[5]), 44, 33, 6, 6)
  assert.ok(muscle.includes(8) && muscle.includes(7) && muscle.includes(4))
  const fur = patch(flatten(attacks('bigfoot')[4]), 51, 30, 7, 4)
  assert.ok(!fur.includes(-1) && fur.includes(7) && fur.includes(4) && fur.includes(2))
})

test('The Horseman retains his warm cuff, and Merlin’s fingers have separate outlines', () => {
  const cuff = patch(flatten(attacks('horseman')[5]), 54, 18, 6, 6)
  assert.ok(cuff.includes(9) && cuff.includes(10) && cuff.includes(4))
  const fingers = patch(flatten(attacks('merlin')[5]), 55, 27, 1, 7)
  assert.deepEqual(fingers, [11, 3, 3, 11, 9, 3, 9])
})

test('Beowulf rolls both shoulders forward and down relative to his belt, then draws them back', () => {
  const { action, neutral } = prepare('beowulf')
  const { keys, render } = action('attack', reviseAttack)
  assert.deepEqual(
    keys.map(([ms]) => ms),
    [130, 150, 325, 72, 102, 224, 150, 110, 290]
  )
  const arms = keys.map(([, p], i) => render(p, i))
  for (const i of [0, 8]) assert.deepEqual(flatten(arms[i]), neutral)

  // On each side the leftmost four columns of skin are the deltoid,
  // away from the bracer and raised forearm. Subtract the belt travel.
  function shoulder(i, side) {
    const { x, y } = keys[i][1]
    const skin = []
    arms[i][side + ' arm'].forEach((c, j) => {
      if (c === 7 || c === 11) skin.push([(j % W) - 24 - x, Math.floor(j / W) - 24 - y])
    })
    const left = Math.min(...skin.map(([a]) => a))
    const joint = skin.filter(([a]) => a < left + 4)
    assert.ok(joint.length > 8, side + ' deltoid key ' + (i + 1))
    return [left, joint.reduce((s, [, b]) => s + b, 0) / joint.length]
  }

  for (const side of ['Near', 'Far']) {
    const [x0, y0] = shoulder(2, side)
    const [x1, y1] = shoulder(5, side)
    const [x2, y2] = shoulder(7, side)
    assert.ok(x1 - x0 >= (side === 'Near' ? 8 : 4), side + ' shoulder should drive forward')
    assert.ok(y1 - y0 >= 6, side + ' shoulder should drop with the chop')
    assert.ok(x2 < x1 && y2 < y1, side + ' shoulder should recover')
  }

  for (let i = 1; i <= 7; i++) {
    const grip = arms[i]['Hand and weapon']
    assert.ok(grip.filter((c) => c === 10).length >= 12, 'gold wrist guard key ' + (i + 1))
    for (const side of ['Near', 'Far']) {
      const layer = arms[i][side + ' arm']
      const arm = connected(layer, layer.indexOf(11), (c) => c >= 0)
      const overlap = [...arm].filter((k) => grip[k] >= 0)
      assert.ok(overlap.length >= 6, side + ' wrist missed the grip on key ' + (i + 1))
    }
  }
})
