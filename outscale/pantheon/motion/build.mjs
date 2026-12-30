import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { PNG } from 'pngjs'
import { groups } from './groups.mjs'
import { flatten, W, H } from './paint.mjs'
import { encode, decode } from './ase.mjs'
import { prepare } from './choreography.mjs'
import { reviseWalk } from './stride.mjs'
import { reviseAttack } from './strikes.mjs'
import { reviseVictory } from './salute.mjs'
import { reviseDefeat } from './defeat.mjs'
import { reviseWounded } from './wounded.mjs'
import { reviseIdle } from './idle.mjs'
import { reviseDamage } from './hit.mjs'
const directions = {
  idle: reviseIdle,
  damage: reviseDamage,
  wounded: reviseWounded,
  walk: reviseWalk,
  attack: reviseAttack,
  victory: reviseVictory,
  defeat: reviseDefeat
}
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
  assert(
    ids.includes(input) || groups.some((_, i) => String(i + 1) === input),
    'Unknown fighter or batch ' + input
  )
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
  const { neutral, original, palette, action } = prepare(id)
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
  for (const state of Object.keys(title)) {
    const start = frames.length
    const { still, keys, render } = action(state, directions[state])
    const sequence = keys.map(([ms, pose], i) => add({ ms, parts: render(pose, i) }))
    tags.push([title[state], start, frames.length - 1])
    animation[state] = { loop: ['idle', 'walk', 'wounded'].includes(state), still, sequence }
  }
  assert(same(unique[0], neutral), id + ' neutral pose differs')
  // Aseprite has one layer stack for all tags. Insert action-specific
  // layers before their first foreground neighbor, including the raised hem.
  const order = []
  for (const { parts } of frames) {
    let before = order.length
    for (const name of Object.keys(parts).reverse()) {
      if (!order.includes(name)) order.splice(before, 0, name)
      before = order.indexOf(name)
    }
  }
  if (original) order.sort((a, b) => (parseInt(a) || 0) - (parseInt(b) || 0))
  for (const frame of frames) frame.parts = Object.fromEntries(order.map((name) => [name, frame.parts[name]]))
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
