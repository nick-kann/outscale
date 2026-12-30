import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { PNG } from 'pngjs'
import { groups } from './groups.mjs'
import { rigs } from './rigs.mjs'
import { makePainter, blank, flatten, W, H } from './paint.mjs'
import { encode, decode, leonidas } from './ase.mjs'
import { trio } from './trio.mjs'
import { clips } from './poses.mjs'
import { makePerseus, perseusClips } from './perseus.mjs'
import { score } from './timing.mjs'
process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const roster = Object.values(JSON.parse(readFileSync('../../roster-v8.json')))
  .filter(Array.isArray)
  .flat()
const ids = groups.flat()
assert.deepEqual([...ids].sort(), roster.map((c) => c.id).sort())
const columns = 8
const meta = 'preview/art/motion.json'
const manifest = {
  width: W,
  height: H,
  columns,
  anchor: [56, 96],
  source: [64, 72],
  groups,
  names: Object.fromEntries(roster.map(({ id, name }) => [id, name])),
  fighters: {}
}
const args = process.argv.slice(2)
for (const input of args) {
  assert(ids.includes(input) || groups.some((_, i) => String(i + 1) === input), 'Unknown fighter or batch ' + input)
}
if (args.length && existsSync(meta)) manifest.fighters = JSON.parse(readFileSync(meta)).fighters
mkdirSync('source', { recursive: true })
const same = (a, b) => a.every((v, i) => v === b[i])
const title = {
  idle: 'Idle',
  walk: 'Walk',
  attack: 'Attack',
  damage: 'Take hit',
  wounded: 'Wounded idle',
  victory: 'Victory',
  defeat: 'Defeat'
}
function generate(id) {
  const src = PNG.sync.read(readFileSync('../../art/sprites/' + id + '.png')).data
  const colors = Array.from({ length: 64 * 72 }, (_, i) => src.readUInt32BE(i * 4))
  const palette = [...new Set(colors.filter((c) => c & 255))].sort((a, b) => a - b)
  const grid = Int8Array.from(colors, (c) => palette.indexOf(c))
  const neutral = blank()
  grid.forEach((v, i) => (neutral[(24 + (i >> 6)) * W + (i % 64) + 24] = v))
  const original = trio(id, grid)
  const approved = id === 'leonidas' ? leonidas(palette) : null
  const paint = id === 'perseus' ? makePerseus(grid) : rigs[id] ? makePainter(rigs[id], grid, palette) : null
  const states = id === 'perseus' ? perseusClips : original ? clips[id] : score(rigs[id], ids.indexOf(id) + 1)
  const frames = [],
    unique = [],
    index = new Map(),
    tags = [],
    animation = {}
  const add = ({ ms, parts }) => {
    const art = flatten(parts)
    const hash = Buffer.from(art).toString('base64')
    if (!index.has(hash)) {
      index.set(hash, unique.length)
      unique.push(art)
    }
    frames.push({ ms, parts, art })
    return [index.get(hash), ms]
  }
  for (const [state, { still, keys }] of Object.entries(states)) {
    const start = frames.length
    let sequence
    if (approved && ['walk', 'victory'].includes(state)) {
      const group = state === 'walk' ? approved.slice(1, 9) : approved.slice(9)
      sequence = group.map(add)
    } else if (original && state !== 'walk') {
      sequence = keys.map((_, i) => add(original(state, i, blank)))
    } else {
      const timeline = original ? score(rigs[id], ids.indexOf(id) + 1).walk.keys : keys
      sequence = timeline.map(([ms, pose]) => add({ ms, parts: paint(pose) }))
    }
    tags.push([title[state], start, frames.length - 1])
    animation[state] = { loop: ['idle', 'walk', 'wounded'].includes(state), still, sequence }
  }
  assert(same(unique[0], neutral), id + ' neutral pose differs')
  // Cel order is constant in the file. Preserve local drawing order where the
  // three original studies use different stacks for different motions.
  if (original) {
    const order = [...new Set(frames.flatMap((f) => Object.keys(f.parts)))]
    order.sort((a, b) => (parseInt(a) || 0) - (parseInt(b) || 0))
    for (const frame of frames) frame.parts = Object.fromEntries(order.map((k) => [k, frame.parts[k]]))
  }
  const ase = encode(frames, palette, tags, W, H)
  const back = decode(ase, palette)
  frames.forEach((f, t) => {
    assert.equal(f.ms, back[t].ms)
    assert(same(f.art, flatten(back[t].parts)), id + ' cel mismatch ' + t)
  })
  writeFileSync('source/' + id + '.aseprite', ase)
  const w = W * columns,
    h = H * Math.ceil(unique.length / columns)
  const sheet = Buffer.alloc(w * h * 4)
  unique.forEach((pixels, n) =>
    pixels.forEach((p, i) => {
      if (p < 0) return
      const x = (n % columns) * W + (i % W),
        y = Math.floor(n / columns) * H + Math.floor(i / W)
      sheet.writeUInt32BE(palette[p], 4 * (y * w + x))
    })
  )
  execFileSync(
    'magick',
    [
      '-size',
      w + 'x' + h,
      '-depth',
      '8',
      'rgba:-',
      '-strip',
      '-define',
      'png:exclude-chunk=date,time',
      'PNG8:preview/art/' + id + '.png'
    ],
    { input: sheet }
  )
  manifest.fighters[id] = animation
  return unique.length
}
for (const id of ids) {
  const batch = 1 + groups.findIndex((g) => g.includes(id))
  if (args.length && !args.includes(String(batch)) && !args.includes(id)) continue
  try {
    console.log(id, generate(id))
  } catch (err) {
    console.error(id)
    throw err
  }
}
manifest.fighters = Object.fromEntries(
  ids.filter((id) => manifest.fighters[id]).map((id) => [id, manifest.fighters[id]])
)
writeFileSync(meta, JSON.stringify(manifest) + '\n')

// One small neutral contact sheet for the picker, no animation decodes.
const thumbs = new PNG({ width: 640, height: 648 })
for (const [i, id] of ids.entries()) {
  const src = PNG.sync.read(readFileSync('../../art/sprites/' + id + '.png'))
  PNG.bitblt(src, thumbs, 0, 0, 64, 72, (i % 10) * 64, Math.floor(i / 10) * 72)
}
execFileSync('magick', ['png:-', '-strip', '-define', 'webp:lossless=true', 'preview/art/cast.webp'], {
  input: PNG.sync.write(thumbs)
})
