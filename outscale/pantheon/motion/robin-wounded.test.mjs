import assert from 'node:assert/strict'
import test from 'node:test'
import { prepare } from './choreography.mjs'
import { flatten } from './paint.mjs'
import { pos } from './posture.mjs'
import { reviseWounded } from './wounded.mjs'

const { action } = prepare('robin')
const wounded = action('wounded', reviseWounded)

test('Robin’s lowered bow has solid wood above and below the fist on all seven keys', () => {
  assert.equal(wounded.keys.length, 7)
  for (const [i, [, pose]] of wounded.keys.entries()) {
    const parts = wounded.render(pose, i)
    const bow = parts['7 bow']
    const visible = flatten(parts)
    const top = [20, 19, 18, 20, 20, 20, 20][i]
    // Check the stave alone. Neither a finger nor the string may mask
    // a missing row, even where the top nock is hidden by the hood.
    let left = 36,
      right = 36
    for (let y = top; y <= top + 42; y++) {
      const row = []
      for (let x = 36; x <= 57; x++) if (bow[pos(x, y)] >= 0) row.push(x)
      const where = 'key ' + (i + 1) + ', row ' + y
      assert.ok(row.length && row[0] <= right && row.at(-1) >= left, 'bow break at ' + where)
      left = row[0]
      right = row.at(-1)
      assert.equal(row.length, right - left + 1, 'hole in wood at ' + where)
      if (y > top && y < top + 42)
        assert.ok(
          row.some((x) => [5, 7, 10].includes(bow[pos(x, y)])),
          'wood missing at ' + where
        )
      for (const x of row) assert.ok(visible[pos(x, y)] >= 0, 'visible gap at ' + where)
    }
    // The original arrow cut two empty rows into the upper limb.
    for (const y of [top + 16, top + 17]) assert.equal(visible[pos(53, y)], 10)
  }
})

test('Robin’s string runs straight between both nocks behind his bow arm', () => {
  for (const [i, [, pose]] of wounded.keys.entries()) {
    const parts = wounded.render(pose, i)
    const string = parts['-1 Lowered bowstring']
    const bow = parts['7 bow']
    const visible = flatten(parts)
    const top = 11 + pose.y + pose.lift
    for (let j = 0; j <= 42; j++) {
      const k = pos(36 + Math.round(j / 3), top + j)
      assert.equal(string[k], 1)
      if (j === 0 || j === 42) assert.ok(bow[k] >= 0)
      if (parts['5 arm'][k] >= 0) assert.equal(visible[k], parts['5 arm'][k])
    }
  }
})
