// Robin lets his bow dip, blinks and sights along the arrow again.
// Both boots stay planted. The nock stays at his cheek while his bow
// hand drops, then the red feather and the tail of his cloak catch up.
import { blank, W } from '../paint.mjs'

const at = (x, y) => (y + 24) * W + x + 24
const key = (ms, x, y, bow, tip, cloak, blink = false) =>
  [ms, { x, y, bow, tip, cloak, blink }]

const keys = [
  key(285,  0,  0, 0,  0,  0),
  key(165,  0,  0, 1, -1, -1),
  key(120,  0,  1, 2, -2, -2),
  key(110, -1,  1, 4, -1, -3),
  key(145, -1,  1, 5,  1, -3),
  key(100, -1,  1, 5,  2, -2, true),
  key(130, -1,  1, 5,  1, -1),
  key(110, -1,  0, 4,  1,  0),
  key(100, -1, -1, 3,  2,  1),
  key(100,  0, -1, 2,  2,  1),
  key(105,  0, -2, 1,  1,  0),
  key(150,  1, -2, 0,  0, -1),
  key(220,  1, -2, 0, -2, -2),
  key(180,  1, -1, 0, -2, -3),
  key(175,  0, -1, 0, -1, -1)
]

// Pixel cuts for each drawing, indexed by the drop at the grip.
// Work from the cheek out to the point, then from the hand to
// each horn. Keep the glove, the bindings and arrowhead intact.
const drawings = [
  { shaft: [], arm: [], upper: [], lower: [] },
  { shaft: [43], arm: [45], upper: [18], lower: [41] },
  { shaft: [38, 49, 60], arm: [41, 50], upper: [24, 13], lower: [37, 48] },
  { shaft: [37, 44, 52, 60], arm: [40, 45, 50], upper: [26, 18, 11], lower: [36, 44, 51] },
  { shaft: [37, 42, 48, 54, 60], arm: [39, 43, 47, 51], upper: [26, 20, 14, 9], lower: [36, 42, 47, 52] },
  { shaft: [37, 41, 46, 50, 54, 59], arm: [39, 42, 46, 49, 52], upper: [26, 21, 17, 13, 9], lower: [36, 40, 45, 49] }
]
const steps = (u, cuts) => cuts.filter(c => c <= u).length
const folds = [[], [16], [12, 21], [9, 15, 22]]
const flutter = (u, bend) => Math.sign(bend) * folds[Math.abs(bend)].filter(c => c >= u).length

export function robin({ clip }) {
  const source = clip.render({}, 0)
  return {
    still: 0,
    keys,
    render({ x, y, bow, tip, cloak, blink }, i) {
      if (i === 0) return source
      const parts = Object.fromEntries(Object.keys(source).map(name => [name, blank()]))
      const { shaft, arm, upper, lower } = drawings[bow]
      function copy(name, place) {
        const out = parts[name]
        source[name].forEach((ink, index) => {
          if (ink < 0) return
          const u = index % W - 24, v = Math.floor(index / W) - 24
          const [a, b] = place(u, v)
          out[at(a, b)] = ink
        })
      }

      parts['1 Far leg'] = source['1 Far leg']
      parts['2 Near leg'] = source['2 Near leg']
      // Absorb the breath in the two green folds just above the belt.
      for (const name of ['0 cloth', '3 body']) {
        const out = parts[name]
        source[name].forEach((ink, index) => {
          if (ink < 0) return
          const u = index % W - 24, v = Math.floor(index / W) - 24
          const drift = name === '0 cloth' ? flutter(u + 7, cloak) : 0
          const pinned = name === '3 body' || u >= 16
          if (v < 39 && pinned) out[at(u + x, v + y)] = ink
          else if (v === 39 && pinned) {
            for (let row = v + y; row <= v; row++) out[at(u, row)] = ink
          } else out[at(u, v + drift)] = ink
        })
      }
      // The lifted lining meets the original dark hem behind the tunic.
      const lining = parts['0 cloth']
      if (cloak <= -2) lining[at(14, 53)] = 1
      if (cloak === -3) lining[at(15, 51)] = 1
      if (x === 1 && y === -1) lining[at(16, 36)] = lining[at(16, 37)] = 1

      copy('8 draw', (u, v) => [u + x, v + y])
      copy('9 head', (u, v) => [u + x, v + y])
      if (blink) parts['9 head'].fill(3, at(x + 32, y + 25), at(x + 35, y + 25))
      copy('10 feather', (u, v) => [u + x, v + y + flutter(u, tip)])

      copy('4 arm', (u, v) => [u + x, v + y + steps(u, arm)])
      copy('7 arrow', (u, v) => [u + x, v + y + steps(u, shaft)])
      copy('6 bow', (u, v) => [
        u + x + upper.filter(c => c >= v).length - steps(v, lower),
        v + y + bow
      ])
      // Carry the bow through the arrow and let the knee occlude the lower horn.
      const wood = parts['6 bow']
      for (const row of [27, 28]) {
        const p = at(55 + x, row + y + bow)
        wood[p - 1] = 3
        wood[p] = 7
        wood[p + 1] = 1
      }
      if (bow >= 4) wood[at(53 + x, 28 + y + bow)] = 3
      wood.forEach((ink, p) => {
        if (ink >= 0 && parts['1 Far leg'][p] >= 0) wood[p] = -1
      })
      const string = parts['5 string']
      // Only the spans clear of the hood and tunic are visible.
      for (const [a, b] of [[43 + upper.length, 9 + bow], [47 - lower.length, 51 + bow]]) {
        let previous = a
        for (let v = b; v !== 28; v += b < 28 ? 1 : -1) {
          const u = Math.round(31 + (a - 31) * (v - 28) / (b - 28))
          for (let col = u; col <= Math.max(u, previous - 1); col++) {
            const p = at(col + x, v + y)
            if (parts['3 body'][p] < 0 && parts['1 Far leg'][p] < 0 && parts['4 arm'][p] < 0) string[p] = 1
          }
          previous = u
        }
      }
      return parts
    }
  }
}
