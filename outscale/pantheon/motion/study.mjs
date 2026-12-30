// Render a single state without overwriting any preview files.
// node study.mjs walk 1 2    or    node study.mjs attack robin mulan
import { mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { groups } from './groups.mjs'
import { PNG } from 'pngjs'
import { prepare, studies } from './choreography.mjs'
import { flatten, W, H } from './paint.mjs'
const [state, ...args] = process.argv.slice(2)
const file = {
  walk: 'stride',
  attack: 'strikes',
  victory: 'salute',
  idle: 'idle',
  damage: 'hit',
  wounded: 'wounded',
  defeat: 'defeat'
}[state]
if (typeof file !== 'string') throw Error('Choose a motion state')
const mod = new URL('./' + file + '.mjs', import.meta.url)
const revise = (await import(mod))['revise' + state[0].toUpperCase() + state.slice(1)]
const output = process.env.STUDY_DIR || join(tmpdir(), 'pantheon-motion', state)
const scale = Number(process.env.SCALE || 1)
if (!Number.isInteger(scale) || scale < 1 || scale > 8) throw Error('SCALE must be an integer from 1 to 8')
mkdirSync(output, { recursive: true })
console.log('Writing sheets to', output)
const ids = args.filter((a) => isNaN(a))
const sets = ids.length ? [ids] : args.length ? args.map((i) => studies[i - 1]) : studies
if (ids.length && ids.length !== args.length) throw Error('Choose fighter IDs or batch numbers separately')
for (const rows of sets) {
  if (!rows || rows.some((id) => !groups.flat().includes(id))) throw Error('Unknown batch or fighter')
  const n = ids.length ? ids.join('-') : String(studies.indexOf(rows) + 1)
  const strips = rows.map((id) => {
    const { action, palette, neutral } = prepare(id)
    try {
      const { still, keys, render } = action(state, revise)
      const frames = [neutral, ...keys.map(([, pose], i) => flatten(render(pose, i)))]
      console.log(n, id, still + 1, keys.map((k) => k[0]).join('/'))
      return { frames, palette }
    } catch (e) {
      console.error(id)
      throw e
    }
  })
  const out = new PNG({
    width: W * scale * Math.max(...strips.map((s) => s.frames.length)),
    height: H * scale * rows.length
  })
  for (const [j, { frames, palette }] of strips.entries())
    frames.forEach((frame, k) => {
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          const color =
            palette[frame[y * W + x]] ??
            (y === H - 1 ? 0x515972ff : k === 0 ? 0x666d85ff : (j + k) % 2 ? 0xa2a9b5ff : 0x9295a6ff)
          for (let v = 0; v < scale; v++)
            for (let u = 0; u < scale; u++)
              out.data.writeUInt32BE(color, 4 * (((j * H + y) * scale + v) * out.width + (k * W + x) * scale + u))
        }
    })
  writeFileSync(output + '/' + n + '.png', PNG.sync.write(out))
}
