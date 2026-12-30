import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PNG } from 'pngjs'
import { prepare } from './choreography.mjs'
import { reviseIdle } from './idle.mjs'
import { reviseAttack } from './strikes.mjs'
import { reviseWounded } from './wounded.mjs'
import { flatten } from './paint.mjs'
import { pos } from './posture.mjs'

function poses(id, state, revise) {
  const { keys, render } = prepare(id).action(state, revise)
  return keys.map(([, pose], i) => render(pose, i))
}

test('Idle keeps the lining under the moving folds and the tunic under the collar', () => {
  const seams = {
    lupin: [
      [20, 47],
      [19, 48],
      [18, 50],
      [17, 51],
      [16, 52]
    ],
    dracula: [
      [20, 37],
      [18, 38],
      [16, 39],
      [14, 40],
      [13, 42]
    ],
    merlin: [
      [43, 36],
      [44, 38],
      [45, 41],
      [46, 43],
      [19, 46]
    ],
    ra: [
      [19, 53],
      [19, 54],
      [18, 55],
      [18, 56],
      [17, 57]
    ],
    odin: [
      [21, 47],
      [20, 48],
      [19, 49],
      [18, 50],
      [17, 51]
    ],
    witch: [
      [23, 42],
      [22, 43],
      [21, 44],
      [19, 45],
      [20, 45]
    ],
    perseus: Array.from({ length: 17 }, (_, i) => [25 + i, 33])
  }
  for (const [id, points] of Object.entries(seams)) {
    for (const [i, parts] of poses(id, 'idle', reviseIdle).entries()) {
      const cel = flatten(parts)
      for (const [x, y] of points)
        assert.ok(cel[pos(x, y)] >= 0, id + ' key ' + (i + 1) + ' seam at ' + [x, y])
    }
  }
})

test('Perseus keeps the blue shadow, silver plane and white reflection on the turning sword', () => {
  for (const [s, revise] of [['walk'], ['damage'], ['attack', reviseAttack], ['wounded', reviseWounded]]) {
    for (const [i, parts] of poses('perseus', s, revise).entries()) {
      const sword = parts['Curved sword']
      for (const c of [3, 6, 10])
        assert.ok(sword.filter((p) => p === c).length >= 12, s + ' key ' + (i + 1) + ' lost facet ' + c)
    }
  }
})

test('Shere Khan keeps the five rows of the rear paw intact when wounded', () => {
  const { neutral } = prepare('shere')
  for (const parts of poses('shere', 'wounded', reviseWounded)) {
    for (let y = 63; y <= 67; y++)
      for (let x = 0; x <= 9; x++) {
        assert.equal(parts['Near leg'][pos(x + 1, y + 4)], neutral[pos(x, y)])
      }
  }
})

test('The outstretched foreleg keeps its stripes and cream underside, and Nemo keeps his cuff and elbow fold', () => {
  const foreleg = flatten(poses('shere', 'attack', reviseAttack)[4])
  const sleeve = flatten(poses('nemo', 'attack', reviseAttack)[4])
  const row = (cel, x, y, len) => cel.slice(pos(x, y), pos(x, y) + len)
  assert.equal(row(foreleg, 47, 54, 14).filter((c) => c === 0).length, 3)
  assert.ok(row(foreleg, 47, 59, 15).filter((c) => c === 10).length >= 10)
  assert.deepEqual([...row(sleeve, 26, 32, 3)], [4, 4, 4])
  assert.deepEqual([...row(sleeve, 36, 25, 4)], [5, 11, 3, 11])
})

const read = (name) => readFileSync(new URL('preview/' + name, import.meta.url))
const json = (name) => JSON.parse(read(name))
for (const archive of ['repairs', 'selected', 'four']) {
  test(archive + ' pairs the original pixels and revised key at matching times', () => {
    const dir = 'audit/' + archive + '/'
    const atlas = json('art/motion.json')
    const prior = json(dir + 'clips.json')
    const notes = json(dir + 'notes.json')
    const locked = json('audit/four/clips.json')
    const priorIdles = json('audit/idles/clips.json')
    const reports = json('audit/textures.json')
    const { width: w, height: h, columns } = atlas
    function pixels(sheet, frame) {
      const cell = new PNG({ width: w, height: h })
      PNG.bitblt(sheet, cell, (frame % columns) * w, Math.floor(frame / columns) * h, w, h, 0, 0)
      // Transparent PNG palette entries can have different hidden RGB values.
      for (let i = 3; i < cell.data.length; i += 4) if (!cell.data[i]) cell.data.writeUInt32BE(0, i - 3)
      return cell.data
    }
    let count = 0
    for (const [id, actions] of Object.entries(atlas.fighters)) {
      let old, current, frozen
      for (const [s, report] of Object.entries(reports)) {
        const finding = report[id],
          key = id + '/' + s
        const before = prior[s]?.[id]
        if (archive === 'repairs') assert.equal(!!before, finding?.[1] === 'clear', key)
        else if (before) assert.equal(finding?.[1], 'possible', key)
        assert.equal(!!notes[s]?.[id]?.[0], !!before, key)
        if (!before) continue
        count++
        const historical = s === 'idle' ? priorIdles[id] : archive === 'selected' && locked[s]?.[id]
        const now = historical || actions[s].sequence
        assert.deepEqual(
          before.map((p) => p[1]),
          now.map((p) => p[1]),
          key
        )
        const k = finding[0] - 1
        old ??= PNG.sync.read(read(dir + id + '.png'))
        current ??= PNG.sync.read(read('art/' + id + '.png'))
        if (historical) {
          frozen = PNG.sync.read(read((s === 'idle' ? 'audit/idles/' : 'audit/four/') + id + '.png'))
          assert.deepEqual(pixels(frozen, 0), pixels(current, 0), key + ' neutral reference')
        }
        assert.ok(
          !pixels(old, before[k][0]).equals(pixels(historical ? frozen : current, now[k][0])),
          key + ' still shows its original issue frame'
        )
      }
    }
    assert.equal(count, { repairs: 91, selected: 43, four: 4 }[archive])
    if (archive === 'four')
      assert.deepEqual(
        Object.fromEntries(Object.entries(prior).map(([s, records]) => [s, Object.keys(records).sort()])),
        { walk: ['bunyan', 'shere'], attack: ['beowulf'], wounded: ['robin'] }
      )
    if (archive === 'selected')
      assert.deepEqual(
        Object.fromEntries(Object.entries(prior).map(([state, clips]) => [state, Object.keys(clips).length])),
        { walk: 25, attack: 7, damage: 5, wounded: 6 }
      )
  })
}
