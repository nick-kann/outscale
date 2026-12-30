// Look at the exported cels, including linked drawings, so a key table with
// good coordinates cannot mask a mistake in an exported foot or weapon.
import Aseprite from 'ase-parser'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { groups } from './groups.mjs'

function bounds(cel) {
  let top = Infinity,
    bottom = -Infinity,
    left = Infinity,
    right = -Infinity
  let soleStart = Infinity,
    soleEnd = -Infinity
  for (let i = 0; i < cel.rawCelData.length; i++) {
    if (!cel.rawCelData[i]) continue
    const x = cel.xpos + (i % cel.w),
      y = cel.ypos + Math.floor(i / cel.w)
    left = Math.min(left, x)
    right = Math.max(right, x)
    top = Math.min(top, y)
    if (y > bottom) {
      bottom = y
      soleStart = x
    }
    if (y === bottom) soleEnd = x
  }
  return { left, right, top, bottom, sole: (soleStart + soleEnd) / 2 }
}
export function measure(id) {
  if (!groups.flat().includes(id)) throw Error('Unknown fighter ' + id)
  const a = new Aseprite(readFileSync(new URL('./source/' + id + '.aseprite', import.meta.url)), id)
  a.parse()
  return Object.fromEntries(
    a.tags.map((tag) => [
      tag.name,
      a.frames.slice(tag.from, tag.to + 1).map((f) => {
        const layers = {}
        for (const c of f.cels) {
          const layer = a.layers[c.layerIndex]
          if (layer.flags.visible) layers[layer.name] = bounds(c)
        }
        return { ms: f.frameDuration, layers }
      })
    ])
  )
}
export function contacts(walk) {
  return walk.map(({ layers }, i) => {
    const near = layers['Near leg'],
      far = layers['Far leg']
    if (!near || !far) return null
    return {
      key: i + 1,
      near: near.sole,
      far: far.sole,
      lead: near.sole - far.sole,
      nearLift: 95 - near.bottom,
      farLift: 95 - far.bottom
    }
  })
}
export function switchesLead(rows) {
  const both = rows.filter((r) => r && r.nearLift === 0 && r.farLift === 0)
  return both.some((r) => r.lead > 0) && both.some((r) => r.lead < 0)
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const input = process.argv.slice(2)
  const ids = input.includes('--all') ? groups.flat() : input.length ? input : ['leonidas', 'perseus']
  for (const id of ids) {
    const steps = contacts(measure(id).Walk)
    const report = steps.some((r) => !r)
      ? 'check gait manually'
      : switchesLead(steps)
        ? 'opposing contacts'
        : 'no opposing double contact'
    console.log(id, report)
    if (!input.includes('--all')) console.table(steps)
  }
  console.log('For side-view, grounded bipeds only. Inspect obscured feet and non-walking gaits by eye.')
}
