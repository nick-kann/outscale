import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PNG } from 'pngjs'
import Aseprite from 'ase-parser'
import { readFileSync } from 'node:fs'
import { sample } from './preview/player.js'
import { measure, contacts, switchesLead } from './inspect.mjs'
import { decode } from './ase.mjs'
import { prepare } from './choreography.mjs'
import { reviseIdle } from './idle.mjs'
import { clips } from './poses.mjs'

const local = (name) => new URL(name, import.meta.url)
const atlas = JSON.parse(readFileSync(local('preview/art/motion.json')))
const { width, height, anchor, columns, fighters } = atlas
const rgba = (name) => PNG.sync.read(readFileSync(local(name))).data
const airborne = new Set(['mermaid', 'peter', 'tinker', 'toothfairy', 'witch'])

const flightWalk = new Set(['pegasus', 'buddha', 'baba', 'genie'])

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
  assert.equal(durations.size, roster.length)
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
      const hovering = flightWalk.has(id) && fighters[id].walk.sequence.some(([key]) => key === frame)
      if (!airborne.has(id) && !hovering) assert.ok(feet >= 1, 'frame ' + frame + ' must contact the baseline')
    }
  })
}

test('idles change frequently and keep their supporting feet, paws or base planted', () => {
  // First invariant row in the 64 × 72 source, including the surrounding transparent pixels.
  const fixed = { leonidas: 60, robin: 61, mulan: 58, shere: 59, genie: 57, baba: 42, buddha: 56, pigs: 54 }
  for (const id of Object.keys(fighters)) {
    const top = airborne.has(id) ? 72 : fixed[id] ?? 69
    const sheet = rgba('preview/art/' + id + '.png')
    const { sequence, still } = fighters[id].idle
    assert.equal(sequence[still][0], 0)
    const distinct = new Set(sequence.map(([frame]) => frame))
    assert.ok(distinct.size >= (id in fixed ? 14 : 13), id + ' idle poses')
    for (const [frame, ms] of sequence) {
      assert.ok(ms <= 350, id + ' holds a pose too long')
      const offset = 4 * width * ((frame % columns) + Math.floor(frame / columns) * height * columns)
      for (let row = height - 72 + top; row < height; row++) {
        const start = 4 * row * columns * width
        // The Piper taps his raised foot. Check the supporting boot on the left.
        const end = start + 4 * (id === 'piper' ? 24 + 38 : width)
        assert.deepEqual(sheet.subarray(start + offset, end + offset), sheet.subarray(start, end), id + ' frame ' + frame)
      }
      if (id === 'shere') {
        // The ruff slides across the shoulder. The opening under the jaw starts below this box.
        for (let y = 38; y <= 46; y++)
          for (let x = 40; x <= 50; x++)
            assert.equal(sheet[offset + 4 * ((24 + y) * columns * width + 24 + x) + 3], 255, 'neck gap on frame ' + frame)
      }
    }
  }
})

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
    const idle = prepare(id).action('idle', reviseIdle)
    for (const [name, clip] of Object.entries(fighters[id])) {
      for (const [key, [frame]] of clip.sequence.entries()) {
        // The shield uncovers a pixel at (39,31) on the approved salute's
        // second key. Compare that clip to the entire approved sheet below.
        if (id === 'leonidas' && name === 'victory') continue
        const poses = name === 'idle' ? idle : clips[id][name]
        const { x = 0, y = 0 } = name === 'walk' ? { y: [0, 1, 0, -1][key % 4] } : poses.keys[key][1]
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

test('each first-pass specialist reviewed the same 90 fighters', () => {
  const audit = JSON.parse(readFileSync(local('preview/audit/first-pass.json')))
  assert.deepEqual(Object.keys(audit), Object.keys(fighters.perseus))
  for (const row of Object.values(audit)) {
    assert.deepEqual(Object.keys(row), atlas.groups.flat())
    for (const [verdict, note] of Object.values(row)) {
      assert.ok(['redraw', 'revise', 'keep'].includes(verdict))
      assert.ok(note.trim().length > 0)
    }
  }
})

// Opt in one reworked biped at a time. A robe, horse or floating figure
// has a different motion problem and needs a different acceptance test.
for (const id of ['leonidas', 'perseus']) {
  test(id + ' exchanges leads and lifts each passing foot over a supporting foot', () => {
    const steps = contacts(measure(id).Walk)
    assert.ok(switchesLead(steps))
    assert.ok(steps[0].lead * steps[4].lead < 0)
    assert.ok(steps.every(({ nearLift, farLift }) => Math.min(nearLift, farLift) === 0))
    for (const i of [2, 6]) {
      assert.ok(Math.abs(steps[i].lead) <= 4)
      assert.ok(Math.max(steps[i].nearLift, steps[i].farLift) >= 3)
    }
    assert.ok(steps[2].nearLift !== steps[6].nearLift)
    for (const [i, step] of steps.entries()) {
      const next = steps[(i + 1) % steps.length]
      for (const foot of ['near', 'far']) assert.ok(Math.abs(next[foot] - step[foot]) <= 11)
    }
  })
}
test('Perseus keeps his original sandals and greaves throughout the salute', () => {
  const sprite = rgba('../../art/sprites/perseus.png')
  const sheet = rgba('preview/art/perseus.png')
  for (const [i, [frame]] of fighters.perseus.victory.sequence.entries()) {
    const ox = (frame % columns) * width + anchor[0] - 32
    const oy = Math.floor(frame / columns) * height + anchor[1] - 72
    for (let y = 60; y < 72; y++)
      for (let x = 0; x < 64; x++) {
        // The sword tip can pass between the two greaves.
        if (x >= 18 && x < 43) continue
        const actual = sheet.readUInt32BE(4 * ((oy + y) * width * columns + ox + x))
        const src = sprite.readUInt32BE(4 * (y * 64 + x))
        assert.equal(actual & 255 ? actual : 0, src & 255 ? src : 0, 'victory key ' + (i + 1) + ' at ' + [x, y])
      }
  }
})

test('Perseus retains each sandal through weight shifts, lifts and overlaps', () => {
  // Read each exported layer even where the blade, shield or other leg covers it.
  const source = rgba('../../art/sprites/perseus.png')
  const pixels = Array.from({ length: 64 * 72 }, (_, i) => source.readUInt32BE(4 * i))
  const palette = [...new Set(pixels.filter((p) => p & 255))].sort((a, b) => a - b)
  const frames = decode(readFileSync(local('source/perseus.aseprite')), palette)
  const stride = [
    [44, 71],
    [38, 71],
    [32, 71],
    [26, 71],
    [20, 71],
    [21, 68],
    [29, 65],
    [39, 67]
  ]
  let cursor = 0
  for (const [state, { sequence }] of Object.entries(fighters.perseus)) {
    for (let i = 0; i < sequence.length; i++) {
      const { parts } = frames[cursor++]
      function check(side, [cx, ground]) {
        const leg = parts[side + ' leg']
        const center = side === 'Near' ? 10 : 54
        const base = side === 'Near' ? 71 : 70
        for (let y = 64; y <= base; y++)
          for (let dx = -7; dx <= 7; dx++) {
            const expected = palette.indexOf(pixels[y * 64 + center + dx])
            const x = anchor[0] - 32 + cx + dx
            const row = anchor[1] - 72 + ground + y - base
            assert.equal(leg[row * width + x], expected, [state, i + 1, side, dx, y].join(' '))
          }
      }
      if (state === 'walk') {
        check('Near', stride[i])
        check('Far', stride[(i + 4) % 8])
      } else if (state === 'wounded' || (state === 'defeat' && i === 2)) {
        check('Near', [16, 71])
        check('Far', [47, 71])
      } else if (state === 'defeat' && i >= 3) {
        if (i === 3) check('Near', [11, 71])
        // After the toe roll, the rear straps face down the screen.
        if (i >= 5) {
          for (let y = 64; y < 72; y++)
            for (let x = 5; x <= 15; x++) {
              const pixel = pixels[y * 64 + x]
              if (!(pixel & 255)) continue
              const u = anchor[0] - 32 + 8 + (71 - y)
              const v = anchor[1] - 72 + 61 + (x - 5)
              assert.equal(
                parts['Near leg'][v * width + u],
                palette.indexOf(pixel),
                'folded sandal ' + [x, y, u - 24, v - 24]
              )
            }
        }
        check('Far', [52, 71])
      } else {
        check('Near', [10, 71])
        check('Far', [state === 'attack' && i >= 4 && i <= 6 ? 58 : 54, 70])
      }
    }
  }
})

const study = measure('perseus')
test('Perseus strikes with his sword past the rim, then finishes low', () => {
  const impact = study.Attack[fighters.perseus.attack.still].layers
  const blade = impact['Curved sword']
  assert.ok(blade.right - impact['Mirror shield'].right >= 15)
  assert.ok(blade.right - blade.left > blade.bottom - blade.top)
  assert.ok(blade.bottom + 12 < study.Attack[6].layers['Curved sword'].bottom)
})
test('Perseus raises the blade above his helmet and lowers his mirror for the held salute', () => {
  const salute = study.Victory[fighters.perseus.victory.still]
  assert.ok(salute.ms >= 500)
  const blade = salute.layers['Curved sword'],
    face = salute.layers['Winged helm and face']
  assert.ok(face.top - blade.top >= 14)
  assert.ok(blade.right < face.left)
  assert.ok(salute.layers['Mirror shield'].top > face.bottom)
})
test('Perseus stays low with a planted mirror when wounded and folds onto the rear knee in defeat', () => {
  const normal = study.Idle[0].layers
  const weak = study['Wounded idle']
  for (const { layers } of weak) {
    assert.deepEqual(layers['Mirror shield'], weak[0].layers['Mirror shield'])
    assert.equal(layers['Mirror shield'].bottom, height - 1)
    assert.ok(layers['Winged helm and face'].bottom >= normal['Winged helm and face'].bottom + 8)
    assert.ok(layers['Curved sword'].bottom >= height - 3)
  }
  const fallen = study.Defeat.at(-1).layers
  const rear = fallen['Near leg']
  assert.equal(rear.bottom, height - 1)
  assert.ok(rear.right - rear.left > rear.bottom - rear.top)
  assert.ok(fallen['Winged helm and face'].bottom > weak[0].layers['Winged helm and face'].bottom + 8)
  assert.ok(fallen['Curved sword'].bottom === height - 1)
})

// These characters have an explicit pair of alternating foot contacts.
// The rest swim, hover, fly, glide, ride or use a non-biped gait.
const otherGaits = new Set(
  'reaper snowqueen shere cerberus cheshire wolf tortoise mowgli horseman mermaid peter pegasus tinker buddha witch alexander toothfairy frost baba genie'.split(
    ' '
  )
)

// Exposed boots should also match the neutral cel. In a few source
// poses the same layer includes robe trim, part of the other boot or a
// foreshortened sole. Those shoes still have to match across all eight keys.
const coveredShoes = new Set('merlin midas odin hades athena nightingale suntzu tesla'.split(' '))
const coveredNear = new Set('robin hermes poseidon medusa santa gingerbread'.split(' '))
const coveredFar = new Set('piper loki pigs'.split(' '))

function solePrint(cel) {
  // Read the bottom four rows of an exported leg before compositing.
  // Ignore translations, preserve spacing and the actual indexed ink.
  const pixels = []
  const start = Math.max(0, cel.h - 4) * cel.w
  for (let i = start; i < cel.rawCelData.length; i++) {
    const ink = cel.rawCelData[i]
    if (ink) pixels.push([i % cel.w, Math.floor((i - start) / cel.w), ink])
  }
  assert.ok(pixels.length)
  const left = Math.min(...pixels.map(([x]) => x))
  return pixels.map(([x, y, ink]) => [x - left, y, ink])
}

for (const id of Object.keys(fighters).filter((id) => !otherGaits.has(id))) {
  test(id + ' alternates planted feet and preserves the ink of each travelling shoe', () => {
    const steps = contacts(measure(id).Walk)
    assert.ok(steps.every(Boolean))
    assert.ok(switchesLead(steps))
    assert.ok(steps[0].lead * steps[4].lead < 0)
    for (const step of steps) assert.equal(Math.min(step.nearLift, step.farLift), 0)
    // The projected centers of asymmetric soles differ even if the
    // ankles line up. Eliminate that fixed bias using the opposite pass.
    assert.ok(Math.abs(steps[2].lead - steps[6].lead) / 2 <= 4.5)
    assert.ok(steps[2].nearLift !== steps[6].nearLift)
    for (const i of [2, 6]) assert.ok(Math.max(steps[i].nearLift, steps[i].farLift) >= 3)
    // The approved Spartan has hand-edited toe rolls checked separately
    // against every frame of the original reference sheet.
    if (id === 'leonidas') return
    const file = new Aseprite(readFileSync(local('source/' + id + '.aseprite')), id)
    file.parse()
    const { from, to } = file.tags.find((tag) => tag.name === 'Walk')
    for (const side of ['Near leg', 'Far leg']) {
      const prints = file.frames
        .slice(from, to + 1)
        .map((f) => solePrint(f.cels.find((c) => file.layers[c.layerIndex].name === side)))
      for (const print of prints) assert.deepEqual(print, prints[0], side)
      const obscured = coveredShoes.has(id) || (side === 'Near leg' ? coveredNear : coveredFar).has(id)
      if (!obscured) {
        const original = file.frames[0].cels.find((c) => file.layers[c.layerIndex].name.endsWith(side))
        assert.deepEqual(prints[0], solePrint(original), side + ' matches source')
      }
    }
  })
}

test('all seven specialists have notes for the 18 batches and the reference study', () => {
  const { batches, notes } = JSON.parse(readFileSync(local('preview/audit/current.json')))
  assert.deepEqual(
    batches.flat(),
    atlas.groups.flat().filter((id) => id !== 'perseus')
  )
  assert.deepEqual(
    batches.map((batch) => batch.length),
    [...Array(17).fill(5), 4]
  )
  assert.deepEqual(Object.keys(notes), Object.keys(fighters.perseus))
  for (const [state, rows] of Object.entries(notes)) {
    const ending = ['victory', 'defeat'].includes(state)
    const source = JSON.parse(readFileSync(local('audit/' + (ending ? 'finale-' : '') + state + '.json')))
    assert.deepEqual(Object.keys(source).sort(), (ending ? atlas.groups : batches).flat().sort())
    assert.deepEqual(Object.keys(rows), atlas.groups.flat())
    for (const [id, [note, caveat, changed]] of Object.entries(rows)) {
      assert.ok(note.trim())
      assert.equal(typeof caveat, 'string')
      assert.equal(typeof changed, 'boolean')
      if (ending) assert.equal(typeof rows[id][3], 'boolean')
      if (ending || id !== 'perseus') assert.deepEqual([note, caveat], source[id], id + '/' + state)
    }
  }
  assert.equal(notes.walk.leonidas[2], false)
  assert.equal(notes.victory.leonidas[2], false)
})

// Compare both the composite on the battlefield and the hidden leg cels.
// Robin's bow crosses his far knee, but the leather under it must not change.
for (const id of ['robin', 'santa', 'mulan']) {
  test(id + ' keeps the planted legs and hem in every victory key', () => {
    const sheet = rgba('preview/art/' + id + '.png')
    const source = rgba('../../art/sprites/' + id + '.png')
    const pixel = (data, at) => (data[at + 3] ? data.readUInt32BE(at) : 0)
    for (const [frame] of fighters[id].victory.sequence) {
      for (let v = { robin: 48, santa: 50, mulan: 46 }[id]; v < 72; v++)
        for (let u = 0; u < 64; u++) {
          if (id === 'robin' && u >= 39 && v < 64) continue
          const x = (frame % columns) * width + 24 + u
          const y = Math.floor(frame / columns) * height + 24 + v
          assert.equal(
            pixel(sheet, (y * columns * width + x) * 4),
            pixel(source, (v * 64 + u) * 4),
            id + ' ' + [frame, u, v]
          )
        }
    }
  })
  test(id + ' carries original detail through both ending poses', () => {
    const file = new Aseprite(readFileSync(local('source/' + id + '.aseprite')), id)
    file.parse()
    const get = (frame, layer) => file.frames[frame].cels.find((c) => file.layers[c.layerIndex].name === layer)
    const colors = (cel) =>
      Array.from(cel.rawCelData)
        .filter(Boolean)
        .sort((a, b) => a - b)
    const win = file.tags[5],
      fall = file.tags[6]
    if (id !== 'santa')
      for (let k = win.from; k <= win.to; k++) {
        for (const side of ['1 Far leg', '2 Near leg']) {
          const cel = get(k, side),
            n = get(0, side)
          assert.deepEqual(
            [cel.xpos, cel.ypos, cel.w, cel.h, cel.rawCelData],
            [n.xpos, n.ypos, n.w, n.h, n.rawCelData],
            side
          )
        }
      }
    // Integer turns preserve every color count even as the silhouette rotates.
    const rigid = {
      robin: [['4 arm', '22 Bow arm'], ['25 Leather bracer'], ['26 Drawing hand']],
      mulan: [
        ['6 hands', '22 Sword hands'],
        ['7 blade', '23 Curved sword']
      ],
      santa: [
        ['32 Mitten', '32 Mitten', '36 Fallen mitten'],
        ['31 White cuff', '31 White cuff', null]
      ]
    }[id]
    for (const [source, raised = source, lowered = raised] of rigid) {
      const n = colors(get(0, source) ?? get(win.from + 1, source))
      assert.ok(new Set(n).size >= 4)
      for (const [tag, key] of [
        [win, raised],
        [fall, lowered]
      ]) {
        if (!key) continue
        for (let k = tag.from + 1; k <= tag.to; k++) {
          if (id === 'santa' && k === win.to) continue // returns to the complete neutral cel
          assert.deepEqual(colors(get(k, key)), n, key + ' frame ' + k)
        }
      }
    }
    const boots =
      id === 'santa' ? ['27 Boot under sack', '28 Leading boot'] : ['12 Tucked boot', '13 Supporting boot']
    for (const key of boots) {
      const original = colors(get(fall.from + 1, key))
      for (let k = fall.from + 2; k <= fall.to; k++) {
        const actual = colors(get(k, key))
        const expected = new Map()
        for (const color of original) expected.set(color, (expected.get(color) ?? 0) + 1)
        for (const color of actual) expected.set(color, (expected.get(color) ?? 0) - 1)
        // The inside crease of a turning ankle can reveal extra pixels.
        assert.ok(
          [...expected.values()].every((value) => value <= 0),
          key + ' loses source material on ' + k
        )
      }
    }
  })
}

test('victory keeps each planted sole or floor-length hem in place beneath props', () => {
  let checked = 0
  for (const id of Object.keys(fighters)) {
    // Leonidas has an approved toe roll. Santa's intact lower half is
    // checked on the composite above. Flights can leave the ground.
    if (id === 'leonidas' || id === 'santa' || airborne.has(id)) continue
    const file = new Aseprite(readFileSync(local('source/' + id + '.aseprite')), id)
    file.parse()
    const { from, to } = file.tags[5]
    for (const side of ['Near leg', 'Far leg']) {
      function base(index) {
        const cel = file.frames[index].cels.find((c) => file.layers[c.layerIndex].name.endsWith(side))
        const pixels = []
        if (cel)
          for (let k = 0; k < cel.rawCelData.length; k++) {
            const y = cel.ypos + Math.floor(k / cel.w)
            if (y >= height - 4 && cel.rawCelData[k]) pixels.push([cel.xpos + (k % cel.w), y, cel.rawCelData[k]])
          }
        return pixels
      }
      const original = base(0)
      if (!original.length) continue
      checked++
      for (let i = from; i <= to; i++) assert.deepEqual(base(i), original, id + ' ' + side + ' ' + (i - from + 1))
    }
  }
  assert.ok(checked >= 130, 'expected both feet on most of the roster')
})
