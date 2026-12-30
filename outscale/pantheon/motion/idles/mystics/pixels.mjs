// Coordinates are on each 64 × 72 original. A plate is a cut of source
// pixels, in back-to-front order. Draw the overlap behind the two cut
// edges when they separate, never over the visible fabric or hardware.
import { blank } from '../../paint.mjs'
import { pos } from '../../posture.mjs'

const round = n => Math.sign(n) * Math.round(Math.abs(n))

// Integer steps across a fold, from its pinned edge to its free end.
// These are spatial offsets only. Each frame has its own drawing below.
export function fold(offset, distance, width) {
  return round(offset * Math.min(1, Math.max(0, distance / width)))
}

export function art(src, names, select, loose) {
  const cuts = names.map(() => [])
  const labels = new Int8Array(src.length).fill(-1)
  const joins = []
  src.forEach((color, i) => {
    if (color < 0) return
    const u = i % 64, v = i >> 6
    const label = labels[i] = select(u, v, color)
    cuts[label].push([i, u, v, color])
    if (u && labels[i - 1] >= 0) joins.push([i - 1, i])
    if (v && labels[i - 64] >= 0) joins.push([i - 64, i])
    // Cover the interior when two perpendicular cuts widen at once.
    // Only join diagonally inside a solid square of source fabric.
    if (u && v && labels[i-1] >= 0 && labels[i-64] >= 0 && labels[i-65] >= 0)
      joins.push([i-65, i], [i-64, i-1])
  })
  return (...offsets) => {
    const lining = blank()
    const parts = { Underpainting: lining }
    const xs = new Int16Array(src.length), ys = new Int16Array(src.length)
    cuts.forEach((pixels, index) => {
      const layer = parts[names[index]] = blank()
      const shift = offsets[index] || [0, 0]
      for (const [i, u, v, color] of pixels) {
        const [dx, dy] = typeof shift === 'function' ? shift(u, v) : shift
        const x = xs[i] = u + dx, y = ys[i] = v + dy
        if (y > 71 || y < -23 || x < -23 || x > 86) throw Error('Outside idle cell ' + [x, y])
        layer[pos(x, y)] = color
      }
    })
    for (const [a, b] of joins) {
      if (loose && labels[a] !== labels[b] &&
        (names[labels[a]] === loose || names[labels[b]] === loose)) continue
      const dx = xs[b] - xs[a], dy = ys[b] - ys[a]
      const n = Math.max(Math.abs(dx), Math.abs(dy))
      for (let k = 1; k < n; k++) {
        const i = pos(xs[a] + round(dx * k / n), ys[a] + round(dy * k / n))
        lining[i] = src[k * 2 < n ? a : b]
      }
    }
    return parts
  }
}

// Palette indices in hexadecimal. A period cuts a transparent pixel.
export function ink(cel, x, y, ...rows) {
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      const c = row[i]
      if (c !== ' ') cel[pos(x + i, y + j)] = c === '.' ? -1 : parseInt(c, 16)
    }
  })
}

export function frames(drawings, render) {
  return { still: 0, keys: drawings.map(([ms, ...pose]) => [ms, pose]), render }
}
