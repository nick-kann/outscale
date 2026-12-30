// Offline contact sheets for review. One row per fighter. Overview shows
// the source, held idle, two walk keys, attack, hit, wounded, victory, defeat.
import { PNG } from 'pngjs'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { groups } from './groups.mjs'
const [dir, ...which] = process.argv.slice(2)
const { fighters } = JSON.parse(readFileSync('preview/art/motion.json'))
if (!dir || !which.length) throw Error('Usage: node review.mjs output-directory batch-numbers-or-fighter-ids')
const cache = {}
mkdirSync(dir, { recursive: true })
function sheet(name, rows, scale, w = 94, h = 88) {
  const columns = Math.max(...rows.map((r) => r.length))
  const out = new PNG({ width: columns * w * scale, height: rows.length * h * scale })
  for (const [j, row] of rows.entries())
    for (let k = 0; k < columns; k++) {
      const [id, n] = row[k] || []
      const sheet = id && (cache[id] ??= PNG.sync.read(readFileSync('preview/art/' + id + '.png')))
      const bg = j % 2 ? (k % 2 ? 0x898497ff : 0x968fa1ff) : k % 2 ? 0x97a5adff : 0xa6b2baff
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const sx = (n % 8) * 112 + x + 56 - w / 2,
            sy = Math.floor(n / 8) * 96 + 96 - h + y
          const c = sheet && sheet.data.readUInt32BE(4 * (sy * sheet.width + sx))
          const v = !sheet ? 0x373845ff : c & 255 ? c : y === h - 1 ? 0x62647aff : bg
          for (let u = 0; u < scale; u++)
            for (let v1 = 0; v1 < scale; v1++)
              out.data.writeUInt32BE(v, 4 * (((j * h + y) * scale + v1) * out.width + (k * w + x) * scale + u))
        }
    }
  writeFileSync(dir + '/' + name + '.png', PNG.sync.write(out))
}
for (const g of which) {
  if (!groups[+g - 1] && !Object.hasOwn(fighters, g)) throw Error('Unknown fighter or batch ' + g)
  const ids = groups[+g - 1] || [g]
  const pick = (id, state, i = fighters[id][state].still) => [id, fighters[id][state].sequence[i][0]]
  const cells = (id, s) => fighters[id][s].sequence.map(([n]) => [id, n])
  if (ids.length === 1) {
    sheet(
      g,
      Object.keys(fighters[g]).map((s) => cells(g, s)),
      2,
      112,
      96
    )
    continue
  }
  for (let i = 0; i < 3; i++) {
    const slice = ids.slice(i * 5, i * 5 + 5)
    sheet(
      'batch' + g + '-' + i,
      slice.map((id) => [
        pick(id, 'idle', 0),
        pick(id, 'idle', 7),
        pick(id, 'walk', 2),
        pick(id, 'walk', 6),
        pick(id, 'attack'),
        pick(id, 'damage'),
        pick(id, 'wounded'),
        pick(id, 'victory'),
        pick(id, 'defeat')
      ]),
      2
    )
  }
  for (const s of Object.keys(fighters[ids[0]]))
    sheet(
      'batch' + g + '-' + s,
      ids.map((id) => cells(id, s)),
      1,
      112,
      96
    )
}
