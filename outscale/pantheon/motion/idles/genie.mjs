// The lamp holds fast. Lift the crossed arms on the inhale, then let the
// broad crest of the smoke travel left after the shoulders start back down.
import { blank } from '../paint.mjs'
import { pos } from '../posture.mjs'

// The outer edge of the curl, one x coordinate per row, from the spout
// (y=56) up to the wide band below the sash. The wisp thins at full height.
const keys = [
  // ms   x   y   arms   smoke contour, bottom to top
  [240,  0,  0,  0, []],
  [160,  1, -1,  0, [16,14,13,12,11,11,11,11,12,12,13,14]],
  [140,  2, -2, -1, [16,14,13,12,11,11,11,12,12,13,14,15,15]],
  [130,  2, -3, -1, [16,14,13,12,12,12,13,14,14,14,14,14,15,15]],
  [140,  2, -4, -1, [16,14,13,13,13,14,15,15,15,14,13,13,13,14,15]],
  [160,  1, -5, -1, [16,14,14,14,15,16,17,17,16,15,13,12,12,12,13,14]],
  [210,  0, -6, -1, [16,15,15,16,17,18,18,17,16,14,12,11,10,10,11,12,13]],
  [160, -1, -6,  0, [16,16,17,18,19,19,18,17,15,13,11,10, 9, 9,10,11,12]],
  [160, -2, -5,  0, [16,16,17,18,19,18,17,15,13,11, 9, 8, 8, 8, 9,11]],
  [120, -3, -4,  0, [16,16,17,18,17,16,14,11, 9, 7, 6, 6, 7, 8,10]],
  [130, -3, -3,  1, [16,16,16,15,14,12,10, 8, 6, 5, 5, 6, 8,10]],
  [140, -3, -2,  1, [16,15,14,13,11, 9, 7, 6, 5, 5, 6, 8,10]],
  [150, -2, -1,  1, [16,14,13,11, 9, 8, 7, 6, 6, 7, 9,11]],
  [170, -2,  0,  1, [16,14,12,10, 9, 8, 7, 7, 8, 9,11]],
  [170, -1,  1,  0, [16,14,12,11, 9, 8, 8, 9,10,12]],
  [190,  0,  1,  0, [16,14,13,11,10,10,10,11,12,13]]
].map(([ms, x, y, arms, edge]) => [ms, { x, y, arms, edge }])

const flare = ['26663100000000000222', '26660000000222', '36600000022', '56000002', '2610002']
const wisp = ['21522', '2652', '5632', '3632', '26602', '261002']

export function genie({ src }) {
  return {
    still: 0, keys,
    render({ x, y, arms, edge }) {
      const lamp = blank(), smoke = blank(), chest = blank(), cuffs = blank()
      src.forEach((c, i) => {
        if (c < 0) return
        const u = i % 64, v = i >> 6
        if (v >= 57 || (v >= 50 && u >= 27)) lamp[pos(u, v)] = c
        else if (v >= 45) {
          if (!edge.length) smoke[pos(u, v)] = c
        } else if (v >= 35) smoke[pos(u + x, v + y)] = c
        else if (v >= 27 || (v >= 23 && (u <= 28 || u >= 44))) {
          cuffs[pos(u + x, v + y + arms)] = c
          // A dark fold under each gold band and along the lower arm.
          if (arms) chest[pos(u + x, v + y)] = 0
        } else chest[pos(u + x, v + y)] = c
      })
      for (const [i, left] of edge.entries()) {
        const row = flare[edge.length - 1 - i] ?? wisp[i] ?? '26002'
        for (let j = 0; j < row.length; j++) smoke[pos(left + j, 56 - i)] = Number(row[j])
      }
      return { Lamp: lamp, Smoke: smoke, 'Head and chest': chest, 'Folded arms': cuffs }
    }
  }
}
