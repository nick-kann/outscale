// The same cels feed the single-state study and the sheet/Aseprite export.
import { readFileSync } from 'node:fs'
import { PNG } from 'pngjs'
import { groups } from './groups.mjs'
import { rigs } from './rigs.mjs'
import { makePainter, blank, W } from './paint.mjs'
import { leonidas } from './ase.mjs'
import { trio } from './trio.mjs'
import { clips } from './poses.mjs'
import { makePerseus, perseusClips } from './perseus.mjs'
import { score } from './timing.mjs'
import { finale } from './finale.mjs'

const ids = groups.flat().filter((id) => id !== 'perseus')
export const studies = Array.from({ length: Math.ceil(ids.length / 5) }, (_, i) => ids.slice(5 * i, 5 * i + 5))

export function prepare(id) {
  const raw = PNG.sync.read(readFileSync(new URL('../../art/sprites/' + id + '.png', import.meta.url))).data
  const colors = Array.from({ length: 64 * 72 }, (_, i) => raw.readUInt32BE(i * 4))
  const palette = [...new Set(colors.filter((c) => c & 255))].sort((a, b) => a - b)
  const src = Int8Array.from(colors, (c) => palette.indexOf(c))
  const neutral = blank()
  src.forEach((v, i) => (neutral[(24 + (i >> 6)) * W + (i % 64) + 24] = v))
  const original = trio(id, src)
  const approved = id === 'leonidas' ? leonidas(palette) : null
  const rig = rigs[id] && { ...rigs[id], id }
  const paint = id === 'perseus' ? makePerseus(src) : rig ? makePainter(rig, src, palette) : null
  const base = rig && score(rig, groups.flat().indexOf(id) + 1)
  const states = id === 'perseus' ? perseusClips : original ? clips[id] : base
  function action(state, revise) {
    const initial = states[state]
    const special = finale(id, state, original, neutral)
    if (special) return special
    if (approved && ['walk', 'victory'].includes(state)) {
      const strip = state === 'walk' ? approved.slice(1, 9) : approved.slice(9)
      return { still: initial.still, keys: strip.map((f) => [f.ms, {}]), render: (_, i) => strip[i].parts }
    }
    const clip = { ...initial, render: paint }
    if (original && state !== 'walk') {
      const frames = initial.keys.map((_, i) => original(state, i, blank))
      clip.keys = initial.keys.map(([, p], i) => [frames[i].ms, p])
      clip.render = (_, i) => frames[i].parts
    } else if (original) clip.keys = base.walk.keys
    return revise && (id !== 'perseus' || state === 'idle') ? revise({ id, rig, src, palette, clip, paint }) : clip
  }
  return { action, original, neutral, palette }
}
