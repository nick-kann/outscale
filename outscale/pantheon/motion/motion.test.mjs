import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PNG } from 'pngjs'
import Aseprite from 'ase-parser'
import { readFileSync } from 'node:fs'
import { sample } from './preview/player.js'
import { clips } from './poses.mjs'

const local = (name) => new URL(name, import.meta.url)
const atlas = JSON.parse(readFileSync(local('preview/art/motion.json')))
const { width, height, anchor, columns, fighters } = atlas
const rgba = (name) => PNG.sync.read(readFileSync(local(name))).data
const airborne = new Set(['mermaid', 'peter', 'tinker', 'toothfairy', 'witch'])

test('six review batches cover exactly the current roster', () => {
  const roster = Object.values(JSON.parse(readFileSync(local('../../roster-v8.json'))))
    .filter(Array.isArray)
    .flat()
  assert.deepEqual(
    atlas.groups.map((g) => g.length),
    [15, 15, 15, 15, 15, 15]
  )
  assert.deepEqual(atlas.groups.flat(), Object.keys(fighters))
  assert.deepEqual(Object.keys(fighters).sort(), roster.map(({ id }) => id).sort())
  const durations = new Set(
    Object.values(fighters).map(({ idle }) => idle.sequence.reduce((sum, [, ms]) => sum + ms, 0))
  )
  assert.ok(durations.size > 60)
})

for (const id of Object.keys(fighters)) {
  test(id + ' has seven clips with deterministic boundaries and stills', () => {
    const states = fighters[id]
    assert.deepEqual(Object.keys(states), ['idle', 'walk', 'attack', 'damage', 'wounded', 'victory', 'defeat'])
    const file = new Aseprite(readFileSync(local('source/' + id + '.aseprite')), id)
    file.parse()
    assert.deepEqual([file.width, file.height], [width, height])
    assert.equal(file.layers.at(-1).flags.visible, false)
    assert.deepEqual(
      file.tags.map((t) => t.name),
      ['Idle', 'Walk', 'Attack', 'Take hit', 'Wounded idle', 'Victory', 'Defeat']
    )
    let cursor = 0
    for (const [i, [state, clip]] of Object.entries(states).entries()) {
      assert.equal(clip.loop, ['idle', 'walk', 'wounded'].includes(state))
      assert.equal(file.tags[i].from, cursor)
      const { sequence, still } = clip
      assert.ok(sequence[still])
      assert.ok(new Set(sequence.map(([frame]) => frame)).size > 3)
      let time = 0
      for (const [index, [frame, ms]] of sequence.entries()) {
        assert.equal(file.frames[cursor++].frameDuration, ms)
        assert.ok(ms > 0)
        assert.deepEqual(sample(clip, time), { frame, index, remaining: ms })
        assert.equal(sample(clip, time + ms - 1).index, index)
        time += ms
      }
      assert.equal(file.tags[i].to, cursor - 1)
      assert.equal(sample(clip, time).index, clip.loop ? 0 : sequence.length - 1)
      assert.equal(sample(clip, time, false).remaining, Infinity)
      assert.equal(sample(clip, 2 * time, true).index, 0)
    }
  })

  test(id + ' keeps the original neutral pose, palette and ground contact', () => {
    const source = rgba('../../art/sprites/' + id + '.png')
    const sheet = rgba('preview/art/' + id + '.png')
    const palette = new Set()
    for (let i = 0; i < source.length; i += 4) palette.add(source.readUInt32BE(i))
    const frames = new Set(Object.values(fighters[id]).flatMap((c) => c.sequence.map(([f]) => f)))
    for (const frame of frames) {
      const ox = (frame % columns) * width,
        oy = Math.floor(frame / columns) * height
      let feet = 0
      for (let y = 0; y < height; y++)
        for (let x = 0; x < width; x++) {
          const color = sheet.readUInt32BE(4 * ((oy + y) * width * columns + ox + x))
          if (color & 255) {
            assert.equal(color & 255, 255)
            assert.ok(palette.has(color))
            assert.ok(x > 0 && x < width - 1 && y > 0)
            if (y === anchor[1] - 1) feet++
          }
          if (frame === fighters[id].idle.sequence[0][0]) {
            const u = x - anchor[0] + 32,
              v = y - anchor[1] + 72
            const pixel = u >= 0 && u < 64 && v >= 0 ? source.readUInt32BE(4 * (v * 64 + u)) : 0
            assert.equal(color & 255 ? color : 0, pixel & 255 ? pixel : 0)
          }
        }
      if (!airborne.has(id)) assert.ok(feet >= 1, 'frame ' + frame + ' must contact the baseline')
    }
  })
}

// Coverage is measured relative to the shoulders, so moving the torso
// cannot conceal a missing neck or the holes exposed by a moving hand.
const coverage = {
  leonidas: [
    [31, 35, 35, 45],
    [34, 29, 39, 37],
    [36, 39, 40, 44]
  ],
  robin: [
    [24, 30, 32, 39],
    [16, 32, 25, 36]
  ],
  mulan: [
    [31, 26, 37, 41],
    [27, 36, 37, 45]
  ]
}
for (const [id, boxes] of Object.entries(coverage)) {
  const sheet = rgba('preview/art/' + id + '.png')
  function solid(frame, u, v) {
    const col = (frame % columns) * width + anchor[0] - 32 + u
    const row = Math.floor(frame / columns) * height + anchor[1] - 72 + v
    return sheet[(row * columns * width + col) * 4 + 3] === 255
  }
  test(id + ' keeps the torso covered under moving layers', () => {
    for (const [name, clip] of Object.entries(fighters[id])) {
      for (const [key, [frame]] of clip.sequence.entries()) {
        // The shield uncovers a pixel at (39,31) on the approved salute's
        // second key. Compare that clip to the entire approved sheet below.
        if (id === 'leonidas' && name === 'victory') continue
        const { x = 0, y = 0 } = name === 'walk' ? { y: [0, 1, 0, -1][key % 4] } : clips[id][name].keys[key][1]
        for (const [l, t, r, b] of boxes) {
          for (let v = t; v <= b; v++)
            for (let u = l; u <= r; u++) {
              if (solid(0, u, v))
                assert.ok(solid(frame, u + x, v + y), name + ' key ' + (key + 1) + ' gap at ' + [u, v])
            }
        }
      }
    }
  })
  test(id + ' keeps the leading shin near its source width on both walk contacts', () => {
    // At each double contact the leading leg is the rightmost opaque
    // run below the knee. The cape can overlap the trailing leg.
    function leadingWidth(frame, v) {
      let u = 63
      while (u >= 0 && !solid(frame, u, v)) u--
      const edge = u
      while (u >= 0 && solid(frame, u, v)) u--
      return edge - u
    }
    for (const key of [0, 4]) {
      const [frame] = fighters[id].walk.sequence[key]
      for (let v = 63; v <= 66; v++) {
        const size = leadingWidth(frame, v)
        assert.ok(Math.abs(size - leadingWidth(0, v)) <= 2, 'key ' + (key + 1) + ' row ' + v + ' width ' + size)
      }
    }
  })
}

test('every pixel and hold matches the approved Leonidas walk and victory', () => {
  const ref = rgba('../../art/animation/leonidas-frames.png')
  const sheet = rgba('preview/art/leonidas.png')
  const { walk, victory } = fighters.leonidas
  assert.deepEqual(
    walk.sequence.map(([, ms]) => ms),
    Array(8).fill(115)
  )
  assert.deepEqual(
    victory.sequence.map(([, ms]) => ms),
    [160, 125, 80, 85, 140, 590, 160, 105, 370]
  )
  function pixel(data, stride, frame, x, y) {
    const offset = x + (frame % stride) * width + (y + Math.floor(frame / stride) * height) * stride * width
    const color = data.readUInt32BE(offset * 4)
    return color & 255 ? color : 0
  }
  const poses = [[0], ...walk.sequence, ...victory.sequence]
  for (const [key, [frame]] of poses.entries()) {
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        assert.equal(
          pixel(sheet, columns, frame, x, y),
          pixel(ref, 9, key, x, y),
          'frame ' + (key + 1) + ' at ' + [x, y]
        )
      }
  }
})
