// Shere Khan stalks. A hind foot lands one beat before the forefoot on
// the same side. The back flexes between the hips and the loaded shoulder.
import { W, blank, makePainter } from './paint.mjs'

const at = (x, y) => (y + 24) * W + x + 24
const { round } = Math

// Each row is paw centre, lift and elbow or hock. The opposite side
// reaches under the chest just before the near paw leaves the ground.
const fore = [
  [56, 0, 40],
  [51, 0, 37],
  [46, 0, 34],
  [41, 0, 31],
  [36, 0, 29],
  [31, 4, 27],
  [33, 6, 30],
  [54, 4, 40]
]
const farFore = [
  [54, 0, 44],
  [49, 0, 42],
  [44, 0, 39],
  [39, 0, 36],
  [34, 0, 33],
  [28, 3, 31],
  [27, 5, 30],
  [54, 4, 41]
]
const hind = [
  [21, 0, 14],
  [16, 0, 11],
  [11, 0, 8],
  [6, 0, 7],
  [1, 0, 4],
  [0, 3, 4],
  [1, 5, 5],
  [14, 4, 9]
]

// The resting tiger hides the far forefoot entirely. Draw its flexed
// wrist and padded toes in the shadow colours of the far hind paw.
const farPad = [
  '  025882210',
  '  0255555210',
  '  12252555521',
  '  12256677761',
  '  126773767761',
  '  167376376361',
  '  176316314171',
  '   11301101010',
  '     0  0  0'
]
const stripes = [
  ' 102558885220',
  ' 0255888552120',
  ' 0255885551000',
  ' 0258855200251',
  ' 0588552005851',
  ' 0585520058851',
  ' 025120058851',
  ' 01200588852',
  ' 00025885551',
  '  0258855210',
  '  025552210'
]
function ink(out, pattern, left, y) {
  for (let u = 0; u < pattern.length; u++)
    if (pattern[u] !== ' ') out[at(left + u, y)] = parseInt(pattern[u], 16)
}

function stamp(out, src, left, right, y, dx, dy) {
  for (let x = left; x <= right; x++) {
    const c = src[y * 64 + x]
    if (c >= 0) out[at(x + dx, y + dy)] = c
  }
}

const lerp = (a, b, t) => a + (b - a) * t
function bend(a, b, c, t) {
  return round(t <= 0.5 ? lerp(a, b, t * 2) : lerp(b, c, t * 2 - 1))
}

function front(src, near, phase, rise) {
  const out = blank()
  const [x, lift, elbow] = (near ? fore : farFore)[phase]
  const top = near ? 49 + rise : 48 + rise
  const bottom = 71 - lift
  const pad = near ? bottom - 11 : bottom - 8
  for (let y = top; y < pad; y++) {
    const t = (y - top) / (pad - top)
    if (near) {
      const v = round(49 + 11 * t)
      const dx = bend(0, elbow - 37, x - 49, t)
      const left = v < 58 ? 27 : 28
      stamp(out, src, left, v <= 52 ? 42 : v <= 57 ? 49 : 58, v, dx, y - v)
    } else {
      const mid = bend(38, elbow, x - 2, t)
      ink(out, stripes[round(t * 10)], mid - 6, y)
    }
  }
  if (near) {
    // The last stripe, cream wrist and four claws translate together.
    for (let v = 60; v <= 71; v++) stamp(out, src, 31, 60, v, x - 49, -lift)
  } else {
    farPad.forEach((line, i) => ink(out, line, x - 7, pad + i))
  }
  return out
}

const haunch = [
  ' 0112222210',
  ' 0125552210',
  ' 0255555210',
  ' 0255521000',
  ' 1252100220',
  ' 1210025520',
  ' 1002555520',
  ' 025555520',
  ' 02555520',
  '  0252520',
  '  015520',
  '  0155520',
  '  1255521'
]
function back(src, near, phase, rise) {
  const out = blank()
  const [x, lift, hock] = hind[phase]
  const top = (near ? 50 : 49) + rise
  const pad = 71 - lift - (near ? 5 : 4)
  for (let y = top; y < pad; y++) {
    const t = (y - top) / (pad - top)
    if (near) {
      const v = round(50 + 12 * t)
      const dx = bend(0, hock - 9, x - 5, t)
      stamp(out, src, 0, v <= 54 ? 17 : 15, v, dx, y - v)
    } else {
      const mid = bend(18, hock + 3, x - 2, t)
      ink(out, haunch[round(12 * t)], mid - 5, y)
    }
  }
  if (near) {
    for (let v = 62; v <= 67; v++) stamp(out, src, 0, 10, v, x - 5, 4 - lift)
  } else {
    for (let v = 61; v <= 65; v++) stamp(out, src, 19, 30, v, x - 26, 6 - lift)
  }
  return out
}

export function tiger({ rig, src, palette, clip }) {
  const torso = makePainter({ ...rig, legs: [72, 32, 64], extra: null }, src, palette)
  return {
    ...clip,
    render(p, i) {
      const parts = torso(p)
      const body = parts['Head, neck and chest']
      const hip = [1, 0, -1, 0, 1, 0, -1, 0][i]
      const chest = p.y
      // Split the original leg masks along the belly and below the jaw.
      for (let y = 49; y <= Math.min(71, 71 - chest); y++)
        for (let x = 0; x < 64; x++) {
          if (x < 19 ? y >= 50 : x < 27 ? y >= 51 : x < 43 ? y >= 49 : x < 50 ? y >= 54 : y >= 58)
            body[at(x, y + chest)] = -1
        }
      if (hip !== chest) {
        for (const layer of [body, parts['Trailing detail']]) {
          const old = layer.slice()
          for (let x = -10; x < 32; x++) {
            const shift = round((hip - chest) * Math.min(1, (32 - x) / 17))
            if (!shift) continue
            for (let y = 20; y <= 53; y++) layer[at(x, y)] = old[at(x, y - shift)]
          }
        }
      }
      return {
        'Far hind leg': back(src, false, (i + 5) % 8, hip),
        'Far foreleg': front(src, false, (i + 4) % 8, chest),
        'Near hind leg': back(src, true, (i + 1) % 8, hip),
        ...parts,
        'Near foreleg': front(src, true, i, chest)
      }
    }
  }
}
