// Rebuild the comparison notes from specialist observations and actual
// visible pixels. Repacking or deduplicating the atlas can renumber a frame.
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { PNG } from 'pngjs'
import { studies as batches } from './choreography.mjs'

const file = (name) => new URL(name, import.meta.url)
const json = (name) => JSON.parse(readFileSync(file(name + '.json')))
const atlas = json('preview/art/motion')
const old = { ...json('preview/audit/before/clips'), perseus: json('preview/audit/perseus') }
const { width, height, columns } = atlas
const current = { batches, notes: {} }
const previous = json('preview/audit/previous/clips')
const endings = ['victory', 'defeat']
const idles = json('preview/audit/idles/clips')
const changes = {
  idle: 'He raises the mirror as a glint crosses the glass. The sword stays low and both sandals hold.',
  walk: 'Watch the sandals at steps 1 and 5. The near leg changes from leading to trailing. Steps 3 and 7 are the passes.',
  attack: 'Perseus winds up behind his shoulder, then cuts past the rim of the mirror and finishes low.',
  damage: 'The shield recoils toward his chest and his weight shifts onto the rear leg.',
  wounded: 'The mirror rests on the ground. He bends over it and the blade hangs beside the rear leg.',
  victory: 'The shield drops away from his face. He straightens and holds the curved sword above his helmet.',
  defeat: 'The rear knee folds to the ground. He sinks onto the shield and the sword settles by his hand.'
}
const ids = atlas.groups.flat()
const states = Object.keys(atlas.fighters.perseus)
const reviews = {}
for (const state of states) {
  const notes = json('audit/' + state)
  assert.deepEqual(Object.keys(notes).sort(), batches.flat().sort(), state + ' reviews')
  reviews[state] = { ...notes, perseus: [changes[state], ''] }
  if (state === 'idle') reviews.idle.perseus[1] = 'The broad diagonal reflection stays in place on the mirror.'
  if (endings.includes(state)) {
    reviews[state] = json('audit/finale-' + state)
    assert.deepEqual(Object.keys(reviews[state]).sort(), [...ids].sort(), state + ' ending reviews')
  }
  current.notes[state] = {}
}

function load(path) {
  const image = PNG.sync.read(readFileSync(file('preview/' + path + '.png')))
  // Transparent pixels can acquire different RGB values after PNG optimization.
  for (let i = 0; i < image.data.length; i += 4) if (!image.data[i + 3]) image.data.writeUInt32BE(0, i)
  return image
}
function row(sheet, index, y) {
  const offset = ((Math.floor(index / columns) * height + y) * sheet.width + (index % columns) * width) * 4
  return sheet.data.subarray(offset, offset + 4 * width)
}
function differs(a, b, previous, next) {
  if (previous.length !== next.length) return true
  return previous.some(([frame, ms], i) => {
    const [newFrame, duration] = next[i]
    if (ms !== duration) return true
    for (let y = 0; y < height; y++) if (!row(a, frame, y).equals(row(b, newFrame, y))) return true
    return false
  })
}
for (const id of ids) {
  const a = load(id === 'perseus' ? 'audit/perseus' : 'audit/before/' + id)
  const b = load('art/' + id)
  const prior = load('audit/previous/' + id)
  for (const state of states) {
    const changed = differs(a, b, old[id][state].sequence, atlas.fighters[id][state].sequence)
    const [note, caveat] = reviews[state][id]
    assert(note?.trim() && typeof caveat === 'string', id + '/' + state)
    const row = [note, caveat, changed]
    if (state === 'idle') row.push(differs(load('audit/idles/' + id), b, idles[id], atlas.fighters[id].idle.sequence))
    if (endings.includes(state))
      row.push(differs(prior, b, previous[id][state].sequence, atlas.fighters[id][state].sequence))
    current.notes[state][id] = row
  }
}
for (const state of states) {
  const total = batches.flat().filter((id) => current.notes[state][id][2]).length
  console.log(state, total, 'changes in', batches.length, 'batches')
}
for (const state of endings)
  console.log(state, ids.filter((id) => current.notes[state][id][3]).length, 'changed since last review')
writeFileSync(file('preview/audit/current.json'), JSON.stringify(current, null, 2) + '\n')
