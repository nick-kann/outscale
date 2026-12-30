// Ink on the original 64 × 72 grid. Each row of a score is a complete
// drawing with its own duration. The cuts and extra ink belong to the artist.
import { blank } from '../../paint.mjs'
import { pos } from '../../posture.mjs'

const split = (n, ...cuts) => cuts.filter(v => n >= v).length
// Step an edge away from its pinned end, one pixel per listed cut.
export const edge = (n, shift, ...cuts) =>
  Math.sign(shift) * split(n, ...cuts.slice(0, Math.abs(shift)))

export function cels(src, names, frames, draw) {
  const keys = frames.map(([ms, ...pose]) => [ms, pose])
  return {
    still: 0, keys,
    render(pose) {
      const parts = Object.fromEntries(['Lining', 'Stance', ...names, 'Ink'].map(n => [n, blank()]))
      function row(x, y, pattern, layer = 'Lining') {
        for (const [j, c] of [...pattern].entries()) {
          if (c !== ' ') parts[layer][pos(x + j, y)] = parseInt(c, 16)
        }
      }
      function pixels(place) {
        src.forEach((color, p) => {
          if (color >= 0) place(p % 64, p >> 6, color)
        })
      }
      // Carry a row through an opening under a moving overlap. The last
      // argument only extends this strip, never the entire drawing.
      function put(name, x, y, c, through = y) {
        for (let v = y; v <= through; v++) parts[name][pos(x, v)] = c
      }
      if (!pose.length) pixels((u, v, c) => put('Stance', u, v, c))
      else draw({ pixels, put, row }, ...pose)
      return parts
    }
  }
}
