import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { PNG } from 'pngjs'
import { prepare } from './choreography.mjs'
import { reviseWalk } from './stride.mjs'
import { W, H } from './paint.mjs'
import { pos } from './posture.mjs'

const read = (file) => readFileSync(new URL('./preview/' + file, import.meta.url))
const atlas = JSON.parse(read('art/motion.json'))
const reviewed = JSON.parse(read('audit/selected/clips.json'))
const directions = [-1, 1, -W, W]

// Check the actual PNG, including mounts and alternate gaits. A detached
// limb may be internally unbroken, but it cannot be a separate island.
// Tiny motes and diagonal single-pixel lines can sit outside the figure.
function islands(ink) {
  const areas = []
  for (let i = 0; i < ink.length; i++) {
    if (!ink[i]) continue
    const region = [i]
    ink[i] = 0
    for (const p of region)
      for (const d of directions) {
        const q = p + d
        if (ink[q] && (Math.abs(d) === W || Math.floor(p / W) === Math.floor(q / W))) {
          ink[q] = 0
          region.push(q)
        }
      }
    areas.push(region)
  }
  return areas.sort((a, b) => b.length - a.length)
}
test('No separate lower-body mass in any of the 720 exported walk frames', () => {
  let count = 0
  for (const [id, { walk }] of Object.entries(atlas.fighters)) {
    const png = PNG.sync.read(read('art/' + id + '.png'))
    for (const [i, [frame]] of walk.sequence.entries()) {
      const ink = new Uint8Array(W * H)
      const top = Math.floor(frame / atlas.columns) * H,
        left = (frame % atlas.columns) * W
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          ink[y * W + x] = png.data[4 * ((top + y) * png.width + left + x) + 3]
        }
      const [body, ...other] = islands(ink)
      assert.ok(body?.length, id)
      for (const region of other) {
        if (region.some((k) => k >= pos(-24, 52)))
          assert.ok(
            region.length < 6,
            id + ' walk key ' + (i + 1) + ' has a separated cluster of ' + region.length + ' pixels'
          )
      }
      count++
    }
  }
  assert.equal(count, 720)
})

function longest(row, other, start) {
  let length = 0,
    best = 0
  for (let x = 0; x < W; x++) {
    length = row[x] >= 0 && other[start + x] >= 0 ? length + 1 : 0
    best = Math.max(best, length)
  }
  return best
}

// A touching shoe, the other leg or even a weapon can mask a bad hip in
// the composite. Measure the overlap with the pelvis on EACH leg in
// isolation. A rounded limb can begin with one or two short hidden rows.
function joint(layer, torso, label) {
  const top = Math.floor(layer.findIndex((c) => c >= 0) / W)
  const bottom = Math.floor(layer.findLastIndex((c) => c >= 0) / W)
  let last = 0,
    root
  for (let y = top; y < bottom - 4; y++) {
    const row = layer.subarray(y * W, (y + 1) * W)
    const hidden = longest(row, torso, y * W)
    if (root === undefined && last >= 4 && hidden >= 4) {
      assert.ok(y <= top + 5, label + ' hip starts outside the pelvis')
      root = (row.findIndex((c) => c >= 0) + row.findLastIndex((c) => c >= 0)) / 2
    }
    if (root !== undefined)
      assert.ok(longest(row, layer, (y + 1) * W) >= 3, label + ' narrows or breaks above row ' + (y - 23))
    last = hidden
  }
  assert.notEqual(root, undefined, label + ' needs two consecutive rows under the pelvis')
  const [leg] = islands(Uint8Array.from(layer, (c) => Number(c >= 0)))
  assert.ok(
    leg.some((k) => k <= (top + 3) * W) && leg.some((k) => k >= bottom * W),
    label + ' does not reach the sole'
  )
  return root
}
const otherGaits = new Set(['tinker', 'shere', 'nightingale', 'hades'])
for (const id of Object.keys(reviewed.walk).filter((id) => !otherGaits.has(id))) {
  test(id + ' keeps both thighs attached independently through the walk', () => {
    const { keys, render } = prepare(id).action('walk', reviseWalk)
    const leads = keys.map(([, p], i) => {
      const parts = render(p, i)
      const body = parts['Head, neck and chest'] ?? parts['Tunic and collar']
      const [near, far] = ['Near leg', 'Far leg'].map((side) =>
        joint(parts[side], body, id + ' ' + side + ' ' + (i + 1))
      )
      return near - far
    })
    assert.ok(leads[0] >= 5 && leads[4] <= -5, 'contact hips collapse into one point')
  })
}

// Leave only the coat or cloak on the fixed layer at passing. A triangle
// of original trouser pixels here would read as a third, stationary leg.
test('The old thigh is absent behind both passing steps', () => {
  for (const [id, x0, y0, x1, y1] of [
    ['napoleon', 30, 52, 35, 56],
    ['monster', 33, 44, 38, 48],
    ['spartacus', 16, 50, 20, 53],
    ['bunyan', 39, 47, 43, 50]
  ]) {
    const { keys, render } = prepare(id).action('walk', reviseWalk)
    for (const i of [2, 6]) {
      const p = keys[i][1]
      const body = render(p, i)['Head, neck and chest']
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++)
          assert.equal(body[pos(x, y + p.y)], -1, id + ' fixed thigh at ' + [x, y] + ' key ' + (i + 1))
    }
  }
})
