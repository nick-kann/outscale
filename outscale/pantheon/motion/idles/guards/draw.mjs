// Source coordinates on 64 × 72. Frame rows are [duration, ...drawing
// choices]. Each cut takes the remaining pixels inside its mask. Keep
// all placement and timing decisions in the individual drawings.
import { W, blank } from '../../paint.mjs'

export const at = (x, y) => (24 + y) * W + x + 24

export function ink(layer, x, y, ...rows) {
  rows.forEach((row, v) => {
    for (let u = 0; u < row.length; u++) {
      if (row[u] !== ' ') layer[at(x + u, y + v)] = parseInt(row[u], 16)
    }
  })
}

// Position on a stepped contour. Negative coordinates count from the
// other end of the horizontal or vertical strip.
export function steps(axis, cuts) {
  return cuts.filter(mark => axis >= mark).length
}

export function drawing(src, frames, draw) {
  const pixels = []
  src.forEach((c, i) => {
    if (c >= 0) pixels.push([i % 64, i >> 6, c])
  })
  return {
    still: 0,
    keys: frames.map(([ms, ...choice]) => [ms, choice]),
    render(choice) {
      const under = blank()
      const parts = { 'Guard lining': under }
      let left = pixels
      function cut(name, mask, place) {
        const sheet = parts[name] = blank()
        const mapped = new Map()
        left = left.filter(([x, y, c]) => {
          if (!mask(x, y, c)) return true
          const offset = place(x, y, c)
          if (offset) {
            const [dx, dy, color = c] = offset
            const here = at(x + dx, y + dy)
            sheet[here] = color
            // On a turned surface the old adjacent pixels can land on
            // opposite corners. Ink their common edge under the two strips.
            for (const step of [1, W]) {
              const prev = mapped.get(at(x, y) - step)
              if (prev === undefined) continue
              const u = here % W - prev % W
              const v = Math.floor(here/W) - Math.floor(prev/W)
              if (Math.abs(u) + Math.abs(v) === 2) {
                const corner = prev + (step === 1 ? Math.sign(u) : W * Math.sign(v))
                if (sheet[corner] < 0) sheet[corner] = color
              }
            }
            mapped.set(at(x, y), here)
          }
          return false
        })
        return sheet
      }
      // Extend a selected row under a belt or cuff as it uncovers a fold.
      function join(name, seam, dx, dy) {
        return cut(name, () => true, (x, y, c) => {
          if (y === seam) {
            for (let j = dy; j < 0; j++) under[at(x + dx, y + j)] = c
          }
          return y < seam ? [dx, dy] : [0, 0]
        })
      }
      draw({ under, cut, join, parts }, ...choice)
      return parts
    }
  }
}
