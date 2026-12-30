// Victory gestures on the original 64 × 72 grid. Keep the feet, neck and
// face on the source cel. The wrist travels with its prop. The elbow and
// newly visible part of the sleeve are inked between that cel and the body.
import { W, H, blank } from './paint.mjs'
import { incline } from './posture.mjs'

const { round, hypot, cos, sin, PI, min, max } = Math
const index = (x, y) => (y + 24) * W + x + 24
const hand = 'Hand and weapon'
const rear = 'Trailing detail'
const back = 'Behind figure'
const other = 'Secondary motion'
const put = (layer, x, y, c) => {
  if (x <= -24 || x >= 87 || y <= -24 || y >= 72) throw Error('Salute beyond frame ' + [x, y])
  layer[index(x, y)] = c
}

// Ink perpendicular to the joint. A one-pixel dark contour follows the
// taper and the lit edge stays on top as the limb changes direction.
function join(layer, [x, y], [u, v], [ink, shade, light, width = 5], taper = 0) {
  const dx = u - x,
    dy = v - y,
    d = dx * dx + dy * dy || 1
  const pad = Math.ceil(width / 2)
  for (let j = min(y, v) - pad; j <= max(y, v) + pad; j++)
    for (let i = min(x, u) - pad; i <= max(x, u) + pad; i++) {
      const t = max(0, min(1, ((i - x) * dx + (j - y) * dy) / d))
      const a = i - x - t * dx,
        b = j - y - t * dy
      const r = hypot(a, b),
        radius = (width - t * taper) / 2
      if (r < radius) put(layer, i, j, r >= radius - 1 ? ink : b + 0.4 * a < 0 ? light : shade)
    }
}

// Sample the cel backwards, including the dark contour under the grip.
function turn(source, [x, y], [u, v], angle) {
  const out = blank()
  const c = cos((angle * PI) / 180),
    s = sin((angle * PI) / 180)
  for (let j = -23; j < 72; j++)
    for (let i = -23; i < 87; i++) {
      const a = x + round((i - u) * c + (j - v) * s)
      const b = y + round((j - v) * c - (i - u) * s)
      if (a >= -23 && a < 87 && b >= -23 && b < 72) out[index(i, j)] = source[index(a, b)]
    }
  // A diagonal one-pixel line can fall between two inverse samples.
  // Rescue only a missed contour pixel adjacent to an original neighbour.
  for (let j = 0; j < 72; j++)
    for (let i = 0; i < 64; i++) {
      const k = index(i, j)
      if (source[k] < 0) continue
      const a = u + round((i - x) * c - (j - y) * s),
        b = v + round((j - y) * c + (i - x) * s)
      if (out[index(a, b)] < 0) put(out, a, b, source[k])
    }
  return out
}

// Each gesture specifies a wrist or other visible joint, its final offset
// and turn, arm inks, and an optional shoulder and offset for the elbow arc.
const lift = (x, y, dx, dy, a, inks, shoulder = [x, y], arc = 0, layer = hand) => ({
  x,
  y,
  dx,
  dy,
  a,
  inks,
  shoulder,
  arc,
  layer
})
const pivot = (x, y, a, layer = hand) => lift(x, y, 0, 0, a, null, undefined, 0, layer)
// Sampling lines down the original fabric, bracers or skin. Sample
// across the old line at native resolution and along it at the new
// length. Keep the inked outline even when a fold ends at transparency.
const sleeves = {
  musashi: [30, 31, 33, 33],
  poseidon: [31, 27, 24, 25],
  achilles: [45, 40, 51, 34],
  ares: [22, 34, 13, 40],
  hercules: [24, 27, 18, 32],
  wukong: [36, 35, 43, 37],
  tesla: [18, 25, 25, 32],
  jekyll: [40, 30, 45, 26],
  holmes: [43, 37, 47, 32],
  hook: [43, 33, 52, 28],
  gilgamesh: [44, 30, 47, 22],
  puss: [38, 42, 43, 40],
  aladdin: [35, 37, 40, 35],
  ra: [36, 37, 46, 35],
  reaper: [54, 37, 53, 31],
  merlin: [43, 39, 47, 33],
  cyclops: [12, 27, 14, 18],
  monster: [23, 38, 26, 27],
  napoleon: [23, 36, 28, 29],
  billy: [13, 32, 21, 26],
  alexander: [24, 27, 24, 19],
  buddha: [19, 51, 26, 56],
  snowqueen: [39, 35, 46, 30],
  apollo: [38, 26, 50, 26],
  genie: [24, 30, 36, 29]
}
function sleeve(layer, from, to, inks, src, line, taper = 0) {
  join(layer, from, to, inks, taper)
  if (!line) return
  const [x, y] = from,
    [u, v] = to,
    [a, b, h, k] = line
  const dx = u - x,
    dy = v - y,
    d = hypot(dx, dy),
    len = hypot(h - a, k - b)
  if (d < 3) return
  const pad = Math.ceil(inks[3] / 2)
  for (let j = min(y, v) - pad; j <= max(y, v) + pad; j++)
    for (let i = min(x, u) - pad; i <= max(x, u) + pad; i++) {
      const t = ((i - x) * dx + (j - y) * dy) / (d * d)
      const r = ((j - y) * dx - (i - x) * dy) / d
      if (t < 0 || t > 1 || Math.abs(r) >= (inks[3] - t * taper) / 2 - 1) continue
      const c =
        src[round(a + t * (h - a) - (r * (k - b)) / len) + 64 * round(b + t * (k - b) + (r * (h - a)) / len)]
      if (c >= 0) put(layer, i, j, c)
    }
}
function move(parts, spec, t, src, id) {
  const { x, y, dx, dy, a, inks, shoulder, arc, layer } = spec
  const to = [x + round(dx * t + arc * 4 * t * (1 - t)), y + round(dy * t)]
  if (inks && t)
    sleeve(
      parts.Underpainting,
      shoulder,
      to,
      inks,
      src,
      layer === rear && id !== 'ares' ? null : sleeves[id],
      inks[3] > 6 ? 2 : 0
    )
  parts[layer] = turn(parts[layer], [x, y], to, round(a * t))
}

const body = 'Head, neck and chest'
function transfer(parts, from, to, test) {
  const src = parts[from],
    dst = (parts[to] ??= blank())
  for (let j = 0; j < 72; j++)
    for (let i = 0; i < 64; i++) {
      const k = index(i, j)
      if (src[k] !== -1 && test(i, j, src[k])) {
        dst[k] = src[k]
        src[k] = -1
      }
    }
}

// Separate overlaps along the grip and keep the pixels of a neighbouring
// face, belt, or thigh on their original cel when a forearm swings clear.
function seams(id, parts, src) {
  const under = parts.Underpainting
  if (id === 'bunyan') transfer(parts, body, back, (x, y) => x === 14 && y === 17)
  if (id === 'joan') transfer(parts, body, hand, (x, y) => x === 36 && y === 14)
  if (id === 'odysseus') transfer(parts, body, rear, (x, y) => x >= 50 && x <= 53 && y === 16)
  if (id === 'tin') transfer(parts, body, rear, (x, y) => x >= 47 && x <= 48 && y === 20)
  if (id === 'apollo') transfer(parts, body, hand, (x, y) => x === 35 && y === 18)
  if (id === 'zeus') {
    transfer(parts, hand, body, (x, y) => x >= 42 && y === 12)
    transfer(
      parts,
      hand,
      'Thunderbolt',
      (x, y) => y <= 6 || (x >= 24 && y <= 11) || (x <= 14 && y >= 11) || (x >= 28 && y === 12)
    )
    transfer(parts, body, rear, (x, y) => y >= 38 && y <= 44 && x >= (y < 42 ? 47 : 46))
    join(under, [48, 35], [42, 33], [1, 7, 10, 7])
    transfer(parts, body, hand, (x, y) => x >= 22 && x <= 23 && y >= 13 && y <= 14)
  }
  if (id === 'poseidon') {
    transfer(parts, body, hand, (x, y) => x === 45 && y >= 37 && y <= 39)
    transfer(parts, hand, body, (x, y) => x === 44 && y === 22)
  }
  if (id === 'reaper') {
    transfer(parts, body, back, (x, y) => x === 19 && y === 9)
    transfer(parts, back, body, (x, y) => x === 48 && [13, 23, 24].includes(y))
  }
  if (id === 'nightingale') {
    transfer(parts, body, other, (x, y) => y >= 30 && y <= 52 && x >= 32 && x <= (y < 40 ? 40 : 41))
    join(under, [33, 42], [37, 47], [1, 4, 11, 11])
    for (let y = 30; y <= 52; y++)
      for (let x = 32; x <= 41; x++)
        put(parts.Underpainting, x, y, y < 39 ? src[64 * (26 + ((y - 30) % 5)) + x - 7] : src[64 * y + 64 - x])
  }
  if (id === 'nightingale') {
    // Bring the dark sleeve around the wrist and the lamp hook.
    for (let y = 30; y <= 35; y++)
      for (let x = 28; x <= 31; x++) {
        const k = index(x, y)
        if (parts[body][k] >= 4) parts[body][k] = src[64 * (y - 3) + x - 2]
      }
  }
  if (id === 'monster') transfer(parts, body, hand, (x, y) => x === 44 && y === 39)
  if (id === 'werewolf') {
    transfer(
      parts,
      body,
      hand,
      (x, y) =>
        (x === 49 && y === 22) || (x === 39 && y >= 37 && y <= 39) || (x >= 41 && x <= 42 && y >= 40 && y <= 41)
    )
  }
  if (id === 'wolf') transfer(parts, hand, 'Breath', (x, y) => x > 52 || (x >= 50 && y >= 48))
  if (id === 'wolf') delete parts.Breath
  if (id === 'mummy') {
    transfer(parts, hand, body, (x, y) => (y <= 16 && x < 42) || (x === 32 && y === 23))
    transfer(parts, hand, other, (x, y) => x === 51 && y === 24)
    transfer(parts, body, other, (x, y) => x === 36 && y === 44)
  }
  if (id === 'mowgli') {
    join(under, [48, 55], [50, 54], [0, 2, 7, 8])
    transfer(parts, other, 'Companion', (x, y) => x >= 47 && y <= 55)
    transfer(parts, hand, other, (x, y) => (y >= 62 && x <= 30) || y >= 69)
  }
  if (id === 'achilles') {
    transfer(parts, 'Near leg', hand, (x, y) => y >= 55 && y <= 66 && Math.abs(x - 18 - (66 - y) * 0.75) < 2)
    join(parts[hand], [44, 42], [19, 65], [3, 4, 6, 3])
  }
  if (id === 'houdini') {
    sleeve(under, [30, 22], [31, 35], [0, 1, 2, 11], src, [32, 35, 32, 42])
    join(under, [28, 23], [26, 33], [0, 1, 2, 5])
  }
  if (id === 'baba') {
    join(under, [37, 43], [39, 43], [0, 5, 8, 7])
    join(under, [32, 39], [40, 36], [0, 3, 6, 6])
  }
  if (id === 'anubis') {
    join(parts[hand], [47, 33], [44, 58], [1, 10, 10, 3])
    for (const y of [37, 44, 52, 58]) {
      const x = round(47 - ((y - 33) * 3) / 25)
      put(parts[hand], x - 1, y, 7)
      put(parts[hand], x, y, 8)
    }
  }
  if (id === 'dracula') {
    transfer(parts, hand, body, (x, y) => x <= 50 && y <= 21)
    join(under, [23, 41], [14, 52], [0, 4, 7, 12])
  }
  if (id === 'monster') {
    const claw = (x, y) =>
      y >= 27 &&
      y <= 39 &&
      x >= [39, 38, 37, 34, 33, 28, 28, 28, 28, 28, 35, 36, 37][y - 27] &&
      x <= [42, 43, 44, 44, 44, 44, 44, 44, 44, 43, 42, 41, 40][y - 27]
    for (const name of [body, hand]) transfer(parts, name, 'Lower hand', claw)
    transfer(parts, hand, 'Old cuff', (x, y) => y >= 33 && x >= 44)
    delete parts['Old cuff']

    sleeve(under, [30, 28], [31, 40], [0, 2, 3, 11], src, [26, 26, 25, 40])
    join(under, [37, 28], [37, 38], [0, 2, 3, 8])
    join(under, [40, 29], [40, 34], [0, 2, 3, 8])
  }
  if (id === 'werewolf') {
    transfer(
      parts,
      rear,
      'Claw',
      (x, y) => y > 30 && y <= 55 && (y >= 43 || x >= (y < 39 ? 14 : 12)) && x <= (y < 38 ? 20 : 23)
    )
    transfer(
      parts,
      body,
      'Claw',
      (x, y) => x <= 23 && y > 30 && y <= 55 && (y >= 43 || x >= (y < 39 ? 14 : 12)) && (y >= 38 || x <= 20)
    )
    transfer(parts, 'Claw', body, (x, y) => x >= (y >= 54 ? 18 : 21))
    join(under, [22, 29], [18, 32], [0, 3, 5, 7])
    join(parts.Claw, [19, 32], [15, 45], [0, 2, 5, 4])
    join(parts.Claw, [15, 44], [18, 50], [0, 2, 5, 3])
  }
  if (id === 'mermaid') {
    transfer(parts, body, 'Fin arm', (x, y) => y >= 37 && x <= (y >= 40 ? 23 : 26))
    transfer(parts, rear, 'Fin arm', (x, y) => y === 37 && x >= 21)
  }
  if (id === 'cyclops') {
    join(under, [30, 21], [45, 21], [1, 4, 6, 15])
    join(under, [34, 19], [43, 15], [1, 4, 6, 8])
    for (let y = 14; y <= 19; y++)
      for (let x = 29; x < 50; x++) if (under[index(x, y)] >= 0) put(under, x, y, src[(y + 6) * 64 + x - 7])
  }
  if (id === 'buddha') {
    transfer(parts, rear, body, (x, y) => y > 39)
    for (const layer of [body, 'Near leg'])
      transfer(parts, layer, 'Fold', (x, y, c) => x >= 18 && x < 34 && y >= 50 && y < 59 && c >= 8 && x <= y - 28)
    delete parts.Fold
    join(under, [22, 51], [28, 56], [4, 7, 9, 8])
  }
  if (id === 'tortoise') transfer(parts, 'Near leg', rear, (x, y) => x >= 5 && x <= 8 && y === 66)
  if (id === 'horseman') transfer(parts, rear, body, (x, y) => x < 4 && y === 44)
  if (id === 'sandman') transfer(parts, hand, body, (x, y) => x <= 41 && y <= 32)
  if (id === 'michael') {
    transfer(parts, body, rear, (x, y) => (x === 29 && y >= 10 && y <= 13) || (x === 13 && y === 35))
  }
  if (id === 'pegasus') transfer(parts, body, rear, (x, y) => x === 25 && y === 40)
  if (id === 'tinker') transfer(parts, body, 'Hammer', (x, y) => x >= 39 && y <= 24)
  if (id === 'witch') transfer(parts, body, hand, (x, y) => x === 50 && y === 39)
  if (id === 'toothfairy') transfer(parts, body, hand, (x, y) => x === 41 && y === 41)
  if (id === 'baba') transfer(parts, body, hand, (x, y) => x === 41 && y === 30)
  if (id === 'hercules') transfer(parts, body, hand, (x, y) => x === 39 && y === 42)
  if (id === 'piper') transfer(parts, body, hand, (x, y) => x >= 42 && x <= 44 && y === 33)
  if (id === 'musashi') {
    transfer(parts, hand, body, (x, y) => x === 38 && y === 45)
    transfer(parts, body, hand, (x, y) => x >= 37 && y >= 33 && y <= 35)
  }
  if (id === 'anubis') transfer(parts, 'Far leg', hand, (x, y) => x === 44 && y >= 52 && y <= 54)
  // The braid crosses the sleeve at rest. Keep its tail with the beard.
  if (id === 'blackbeard') transfer(parts, hand, body, (x, y) => x <= 44 && y >= 27)
  if (id === 'apollo') {
    for (let y = 21; y <= 24; y++)
      for (let x = 34; x <= 60; x++)
        if ((y === 22 || y === 23 || x >= 55) && (x < 50 || x > 52)) parts[hand][index(x, y)] = -1
    join(parts[hand], [36, 24], [52, 24], [0, 7, 8, 4])
  }
  if (id === 'ares') {
    transfer(parts, body, hand, (x, y) => x === 46 && y === 29)
    transfer(parts, 'Near leg', rear, (x, y) => x === 2 && y === 62)
  }
  if (id === 'spartacus') {
    transfer(parts, rear, body, (x, y) => x >= 21 && y <= 16)
    transfer(parts, body, hand, (x, y) => x === 38 && y === 45)
  }
  if (id === 'minotaur') transfer(parts, rear, body, (x, y) => x > 11 && y >= 44)
  if (id === 'beowulf') transfer(parts, hand, body, (x, y) => x <= 36 && y >= 16 && y < 19)
}

const directions = {
  dracula: [lift(44, 31, 5, -11, -22, [0, 2, 3, 7], [42, 27], 4), pivot(27, 30, 21, rear)],
  zeus: [
    lift(20, 11, 0, -7, 0, [1, 7, 10, 9], [25, 29]),
    lift(20, 11, 0, -7, 0, null, undefined, 0, 'Thunderbolt'),
    lift(47, 37, 7, -7, -38, [1, 7, 10, 8], [46, 35], 2, rear)
  ],
  poseidon: [lift(46, 28, 5, -15, 2, [2, 6, 10, 6], [44, 28], 2)],
  merlin: [lift(46, 34, 8, -17, 0, [1, 3, 5, 8], [42, 29], 2)],
  midas: [lift(41, 27, 5, -15, -12, [0, 2, 10, 6], [39, 27], 3)],
  ra: [lift(46, 35, 3, -21, 0, [0, 6, 9, 6], [43, 30], 3)],
  reaper: [lift(51, 26, 3, -12, -7, [0, 2, 4, 6], [47, 32], 2, back)],
  sandman: [lift(40, 35, 4, -15, -42, [0, 2, 3, 6], [37, 33], 4)],
  snowqueen: [lift(47, 29, 4, -15, -9, [1, 8, 12, 6], [44, 27], 4)],
  odin: [lift(52, 33, 2, -18, 0, [0, 1, 11, 6], [48, 30], 2)],
  hades: [lift(19, 33, -6, -20, 9, [0, 2, 4, 7], [22, 29], -2)],
  nightingale: [lift(36, 33, -22, -21, 0, null, [28, 30], -3, other), pivot(43, 34, 24)],
  leonardo: [lift(38, 31, 6, -17, -12, [0, 2, 3, 7], [37, 32], 5)],
  monster: [lift(42, 31, 6, -12, -26, [0, 3, 4, 9], [39, 29], 3)],
  invisible: [lift(47, 30, 4, -14, -30, [0, 7, 11, 7], [44, 28], 4), pivot(35, 14, 14, rear)],
  gingerbread: [
    lift(39, 44, 5, -6, -29, [0, 4, 7, 6], [38, 43], 1),
    lift(24, 41, -3, -3, 73, [0, 4, 7, 6], [24, 42], -1, rear)
  ],
  shere: [lift(46, 45, 0, -7, -50, [0, 8, 11, 13], [41, 44]), pivot(12, 45, 21, rear)],
  cerberus: [
    lift(37, 22, 0, -1, -32, [1, 2, 3, 12], [36, 25], 0, other),
    pivot(43, 32, -20),
    pivot(14, 44, 18, rear)
  ],
  cheshire: [pivot(17, 55, -35, rear), pivot(31, 57, -14)],
  wolf: [lift(35, 47, 0, -3, -55, [0, 2, 4, 12], [33, 49]), pivot(16, 50, 18, rear)],
  werewolf: [
    lift(42, 34, 9, -7, -22, [0, 2, 5, 7], [39, 33], 2),
    lift(21, 31, -3, -2, 126, [0, 2, 5, 7], [24, 30], 0, 'Claw')
  ],
  bigfoot: [pivot(46, 30, -126)],
  mummy: [lift(34, 21, 3, -5, -37, [2, 6, 9, 5], [33, 20], 2), pivot(32, 28, 14, other)],
  tortoise: [lift(44, 49, 2, -6, -27, [1, 2, 6, 9], [42, 51]), pivot(26, 59, 12, rear)],
  mowgli: [pivot(32, 49, -77), pivot(49, 54, -51, 'Companion')],
  cyclops: [lift(16, 16, 0, -14, 0, [1, 7, 11, 10], [14, 22])],
  loki: [lift(45, 33, 7, -14, 0, [0, 2, 6, 6], [42, 30], 3)],
  horseman: [lift(41, 24, 3, -13, -11, [0, 1, 2, 6], [39, 26], 2)],
  mermaid: [
    lift(44, 25, 1, -5, -29, [3, 4, 10, 5], [42, 27]),
    lift(25, 37, -12, -7, 65, [3, 4, 9, 5], [28, 33], -3, 'Fin arm'),
    pivot(28, 46, 24, other)
  ],
  peter: [pivot(40, 33, -32), pivot(26, 31, 58, rear)],
  pigs: [lift(40, 46, 6, -5, -91, [0, 5, 10, 6], [38, 44], 1)],
  michael: [lift(44, 38, 7, -18, -27, [0, 2, 9, 6], [40, 31], 3), pivot(23, 23, 31, rear)],
  suntzu: [lift(40, 43, 6, -17, -10, [0, 3, 5, 8], [37, 39], 4)],
  pegasus: [pivot(29, 32, 31, rear), pivot(43, 24, -27)],
  tinker: [
    lift(42, 40, 5, -15, 0, [0, 7, 11, 5], [40, 39], 4),
    lift(42, 22, 8, -17, 0, null, undefined, 0, 'Hammer')
  ],
  buddha: [lift(40, 44, -4, -3, -7, [0, 7, 10, 6], [38, 44])],
  witch: [lift(52, 38, 2, -17, 0, [0, 2, 7, 5], [46, 40], 3)],
  alexander: [],
  toothfairy: [lift(41, 39, 5, -14, -11, [0, 4, 8, 5], [38, 38], 3)],
  frost: [lift(42, 29, 2, -12, -24, [1, 4, 6, 5], [39, 28], 4), pivot(29, 27, 17, rear)],
  baba: [lift(40, 35, 5, -13, -19, [0, 3, 6, 7], [39, 33], 3)],
  genie: [],
  anubis: [lift(40, 33, 3, -12, -7, [4, 6, 7, 6], [38, 31], 2)],
  jekyll: [lift(39, 30, 6, -16, 0, [0, 1, 2, 6], [38, 29], 5)],
  einstein: [lift(34, 32, 4, -9, -26, [0, 1, 3, 6], [32, 31], 3)],
  nemo: [lift(39, 23, 7, -10, -14, [1, 3, 4, 7], [37, 23], 3)],
  bunyan: [
    lift(51, 16, 0, -14, 9, null, undefined, 0, back),
    lift(50, 25, 0, -14, 0, [0, 7, 10, 9], [48, 25], 0, rear)
  ],
  joan: [lift(42, 28, 3, -15, 0, [0, 5, 12, 5], [40, 28], 1)],
  odysseus: [lift(52, 29, 2, -13, 22, [0, 6, 10, 7], [47, 29], 4, rear)],
  zorro: [lift(38, 32, 5, -6, -58, [0, 1, 3, 6], [36, 32], 4)],
  genghis: [lift(45, 39, 6, -18, 0, [0, 2, 7, 8], [42, 32], 4)],
  tin: [
    lift(48, 24, 0, -16, 14, null, undefined, 0, back),
    lift(43, 32, 0, -16, 0, [0, 4, 7, 7], [41, 31], 2, rear)
  ],
  hannibal: [lift(40, 23, 2, -4, -59, [0, 4, 10, 5], [38, 24], 2)],
  hook: [lift(45, 30, 5, -18, -17, [0, 4, 7, 7], [43, 29], 4), pivot(28, 12, 8, rear)],
  ahab: [lift(40, 29, 8, -6, -54, [0, 1, 2, 7], [38, 29], 3)],
  gilgamesh: [lift(47, 19, 0, -13, 15, null, undefined, 0, back)],
  heimdall: [lift(41, 22, 1, -4, -23, [0, 3, 4, 5], [39, 23])],
  apollo: [lift(36, 26, 4, 9, 18, [0, 7, 8, 6], [34, 25], 1)],
  puss: [lift(39, 41, 6, -21, 0, [0, 1, 3, 5], [36, 39], 5)],
  hermes: [lift(40, 35, 3, -15, -18, [0, 7, 10, 5], [39, 32], 4)],
  aladdin: [lift(40, 33, 7, -16, -12, [0, 1, 3, 6], [38, 31], 5)],
  medusa: [pivot(37, 28, -44)],
  hercules: [lift(40, 35, 9, -21, -27, [1, 5, 9, 8], [36, 31], 5)],
  wukong: [lift(41, 37, 10, -20, -24, [0, 7, 10, 6], [39, 32], 4), pivot(22, 30, 21, rear)],
  musashi: [lift(38, 38, 8, -17, -36, [0, 1, 3, 7], [34, 32], 4)],
  holmes: [lift(45, 35, 6, -19, 3, [0, 5, 7, 7], [43, 33], 5)],
  houdini: [
    lift(39, 29, 5, -10, -24, [0, 3, 12, 6], [36, 25], 5),
    lift(27, 24, -7, -2, 115, [0, 3, 12, 8], [27, 24], -2, rear)
  ],
  alice: [lift(39, 30, 2, -9, -7, [0, 7, 8, 5], [37, 29], 2)],
  tesla: [lift(34, 32, 10, -17, 0, [0, 2, 3, 6], [31, 31], 4)],
  earhart: [lift(46, 21, 3, -10, 19, [0, 4, 7, 6], [43, 23], 4), pivot(26, 22, 18, rear)],
  david: [pivot(17, 27, -79), lift(35, 31, 1, -3, -57, [0, 7, 9, 5], [32, 31], 0, rear)],
  piper: [lift(42, 27, 6, -11, -27, [0, 7, 10, 6], [39, 27], 3)],
  blackbeard: [lift(42, 26, 3, -8, -53, [0, 4, 6, 8], [40, 25], 2)],
  napoleon: [],
  billy: [pivot(31, 39, 13)],
  lupin: [lift(43, 28, 3, -12, -20, [0, 1, 4, 6], [39, 28], 4)],
  achilles: [lift(45, 38, 8, -18, -25, [3, 7, 9, 6], [42, 30], 4)],
  spartacus: [pivot(33, 31, -48), lift(22, 24, -3, -5, 12, [0, 7, 10, 7], [23, 25], -2, rear)],
  ares: [lift(13, 44, -10, -23, 136, [0, 7, 10, 7], [18, 34], -6, rear), lift(39, 42, 5, 3, 6, [0, 5, 7, 7])],
  beowulf: [lift(43, 29, 2, -10, 22, [0, 7, 11, 11], [40, 30], 3)],
  minotaur: [lift(43, 34, 9, -6, -68, [0, 5, 10, 9], [40, 34], 2), pivot(13, 27, 132, rear)]
}

export function reviseVictory({ id, rig, clip, paint, src }) {
  // The owl rises above the shield. Keep the floor-length robe at its
  // source height through the preparation and return.
  if (id === 'athena') {
    const robe = paint({})['Near leg']
    return { ...clip, render: (p) => ({ ...paint({ ...p, y: 0 }), 'Near leg': robe }) }
  }
  const direction = directions[id]
  if (!direction) return clip
  const beat = rig.beat
  // Stately displays decelerate into the high pose. Lighter characters
  // pump a second time before recovering. Heavy lifts get a deeper dip.
  const curve = [
    'gingerbread',
    'alice',
    'peter',
    'bigfoot',
    'genie',
    'midas',
    'invisible',
    'david',
    'piper'
  ].includes(id)
    ? [0, -0.09, 0.46, 0.91, 1, 0.68, 0.95, 0.45, 0.15, 0]
    : ['cyclops', 'bunyan', 'tin', 'beowulf', 'hercules', 'gilgamesh', 'minotaur'].includes(id)
      ? [0, -0.18, 0.12, 0.58, 1, 0.96, 0.75, 0.32, 0]
      : ['odin', 'joan', 'ra', 'buddha', 'suntzu', 'mermaid', 'baba', 'mowgli', 'zeus'].includes(id)
        ? [0, 0.14, 0.42, 0.84, 1, 0.95, 0.59, 0.22, 0]
        : [0, -0.12, 0.34, 0.77, 1, 0.96, 0.63, 0.2, 0]
  const keys = curve.map((t, i) => [
    i === curve.length - 1
      ? 400
      : round(
          [135, beat * 1.3, beat * 0.82, beat * 0.94, 500 + beat * 1.4, beat * 1.6, beat * 1.2, beat * 1.4, beat][
            i
          ]
        ),
    { t }
  ])
  return {
    still: 4,
    keys,
    render: ({ t }, i) => {
      const parts = paint({})
      if (!t) return parts
      seams(id, parts, src)
      if (id === 'reaper') {
        sleeve(
          parts.Underpainting,
          [47, 36],
          [52 + round(3 * t), 26 - round(12 * t)],
          [0, 2, 4, 9],
          src,
          sleeves.reaper,
          2
        )
        join(parts.Underpainting, [42, 37], [53 + round(3 * t), 26 - round(12 * t)], [1, 8, 8, 3])
      }

      if (id === 'tinker')
        join(
          parts.Underpainting,
          [42 + round(8 * t), 22 - round(17 * t)],
          [49 + round(5 * t), 33 - round(15 * t)],
          [0, 4, 7, 3]
        )
      if (id === 'genie' && t > 0) {
        // Undo the crossed arms. Reuse the lower rib shading beneath
        // the beard, leaving the turban, neck and gold trim untouched.
        for (let y = 26; y <= 35; y++)
          for (let x = 19; x <= 51; x++)
            for (const layer of [hand, body]) {
              const k = index(x, y)
              if (parts[layer][k] < 0) continue
              if ((x > 45 && y > 28) || (x < 23 && y >= 30)) parts[layer][k] = -1
              else if (x <= 29 && y < 29) parts[layer][k] = src[(y - 6) * 64 + x]
              else if (x > 41 && y < 29) parts[layer][k] = src[(y - 6) * 64 + x]
              else if (x <= 45) parts[layer][k] = src[(35 + round((y - 26) * 0.44)) * 64 + min(43, max(25, x))]
            }
        const ribs = [
          '2206665512220556660022',
          '2100000000000000000022',
          ' 21055555115555551002 ',
          ' 22100666020006651022 ',
          '  210000012100000022  ',
          '  22100155555000122   ',
          '   2250660020665022   ',
          '   2210000010000022   '
        ]
        for (const [j, line] of ribs.entries())
          for (let i = 0; i < line.length; i++) if (line[i] !== ' ') put(parts[hand], 23 + i, 26 + j, +line[i])
      }
      if (id === 'cyclops')
        sleeve(parts.Underpainting, [56, 22], [56, 16 - round(14 * t)], [1, 7, 11, 10], src, [57, 26, 56, 18], 2)
      if (id === 'joan') join(parts[hand], [45, 42], [40, 70], [0, 6, 6, 3])
      if (id === 'bunyan') join(parts[back], [12, 14], [58, 17], [0, 4, 7, 5])
      if (id === 'tin') join(parts[back], [14, 16], [54, 25], [0, 9, 9, 3])
      if (id === 'gilgamesh') {
        join(parts[back], [16, 14], [54, 20], [1, 7, 7, 3])
        transfer(parts, body, hand, (x, y) => x >= 44 && x < 50 && y >= 16 && y < 23)
        transfer(parts, body, hand, (x, y) => x >= 49 && x <= 50 && y >= 23 && y <= 25)
        move(parts, lift(47, 20, 0, -13, 0, [1, 7, 10, 6], [46, 27]), t, src, id)
      }
      for (const spec of direction) move(parts, spec, t, src, id)
      if (id === 'reaper') {
        // Keep the lower grip over the shaft, and the shaft ahead of
        // the hanging cuff. Fill the opening left in the cloak.
        sleeve(parts.Underpainting, [46, 42], [50, 35], [1, 1, 4, 10], src, [48, 51, 47, 43], 2)
        join(parts[hand], [43, 38], [52 + round(3 * t), 27 - round(12 * t)], [1, 8, 8, 3])
        for (let y = 36; y <= 40; y++) for (let x = 39; x <= 46; x++) put(parts[hand], x, y, src[y * 64 + x])
      }
      if (id === 'nightingale') {
        const wrist = [36 + round(-22 * t - 12 * t * (1 - t)), 33 - round(21 * t)]
        const elbow = [round((wrist[0] + 26) / 2 - 3 * t), round((wrist[1] + 30) / 2 + 2 * t)]
        const l = parts[hand]
        sleeve(l, [26, 30], elbow, [0, 1, 1, 7], src, [26, 27, 30, 32], 1)
        sleeve(l, elbow, wrist, [0, 1, 1, 6], src, [28, 28, 31, 33], 1)
        for (let y = -2; y <= 1; y++)
          for (let x = -2; x <= 2; x++) put(l, wrist[0] + x, wrist[1] + y, src[(32 + y) * 64 + 36 + x])
      }
      if (id === 'holmes') {
        // Straighten out of the examining stoop with the lens held aloft.
        incline(parts, {
          pivot: 29,
          base: 53,
          degrees: round(-21 * t),
          exclude: (name) => name.endsWith('leg')
        })
      }
      if (t > 0 && ['medusa', 'alice'].includes(id)) {
        // Lift the lowered hand as a whole, including the cuff and
        // fingers. The bottom of Alice's hand pinches the skirt.
        const alice = id === 'alice'
        const mask = alice
          ? (x, y) =>
              y >= 32 &&
              y <= 46 &&
              x <= [29, 29, 29, 29, 29, 29, 28, 27, 25, 24, 24, 23, 21, 20, 19][y - 32] &&
              x >= 16
          : (x, y) =>
              y >= 29 && y <= 43 && x <= [27, 27, 26, 25, 24, 22, 21, 20, 18, 17, 16, 16, 15, 15, 14][y - 29]
        for (const name of Object.keys(parts)) transfer(parts, name, 'Cheer', mask)
        const joint = alice ? [28, 32] : [27, 30]
        const to = [joint[0] - round((alice ? 3 : 6) * t), joint[1] - round(2 * t)]
        join(parts.Underpainting, joint, to, alice ? [0, 7, 8, 5] : [2, 3, 6, 5])
        parts.Cheer = turn(parts.Cheer, joint, to, round((alice ? 103 : 68) * t))
      }
      if (id === 'monster' && t <= 0) delete parts['Lower hand']
      if (
        t > 0 &&
        ['napoleon', 'billy', 'apollo', 'monster', 'snowqueen', 'alexander', 'buddha', 'genie'].includes(id)
      ) {
        const [x, y, dx, dy, colors, skin] = {
          alexander: [26, 20, -12, -16, [0, 7, 11, 6], [0, 9, 11, 6]],
          buddha: [24, 42, 16, -13, [0, 7, 9, 6], [0, 9, 10, 5]],
          genie: [22, 23, -14, -15, [2, 0, 6, 9], [2, 0, 6, 9]],
          monster: [25, 28, -16, -13, [0, 2, 4, 8], [0, 9, 11, 7]],
          snowqueen: [30, 29, -24, -18, [1, 8, 12, 7], [1, 8, 12, 5]],
          apollo: [23, 25, -13, -17, [0, 7, 8, 6], [0, 8, 12, 5]],
          napoleon: [42, 28, 9, -24, [0, 2, 5, 7], [0, 8, 9, 6]],
          billy: [34, 26, 12, -15, [0, 2, 4, 6], [0, 7, 11, 5]]
        }[id]
        const u = x + round(dx * t),
          v = y + round(dy * t)
        const elbow = [
          round((x + u) / 2 + Math.sign(dx) * (id === 'napoleon' ? 7 : 4) * t),
          round((y + v) / 2 + 2 * t)
        ]
        const l = (parts['Salute'] = blank())
        if (id === 'monster') {
          const claw = parts['Lower hand']
          delete parts['Lower hand']
          parts['Lower hand'] = turn(claw, [31, 34], [u, v], round(-95 * t))
        }
        const upper = id === 'genie' ? [20, 21, 24, 28] : sleeves[id]
        sleeve(l, [x, y], elbow, colors, src, upper)
        if (id === 'billy') sleeve(l, elbow, [u, v], skin, src, [17, 34, 24, 37], 1)
        else sleeve(l, elbow, [u, v], colors, src, sleeves[id], 1)
        // A short thumb, curled fingertips, knuckle highlights and a
        // dark lower edge read in the five pixels available for a hand.
        const fist = (x, y, side) => {
          const rows =
            id === 'genie'
              ? [' 00000 ', '0221220', '0212220', '0122120', '0111110', ' 01110 ', '  000  ']
              : [' 000  ', '02220 ', '021220', '012110', ' 0100 ']
          rows.forEach((line, j) =>
            Array.from(line, (n, i) => {
              if (n !== ' ') put(l, x + side * (i - (line.length >> 1)), y + j - (rows.length >> 1) - 1, skin[+n])
            })
          )
        }
        if (id === 'snowqueen') {
          sleeve(l, [u, v], [u - 4, v - 2], [1, 11, 12, 4], src, [48, 26, 53, 24])
          put(l, u - 2, v - 3, 11)
        } else if (id !== 'monster') fist(u, v, Math.sign(dx))
        if (id === 'napoleon') join(l, [u - 2, v + 2], [u + 2, v + 2], [0, 8, 9, 3])
        if (id === 'alexander') join(l, [u - 2, v + 3], [u + 2, v + 2], [0, 6, 10, 3])
        if (id === 'genie') {
          const ex = 41 + round(15 * t),
            ey = 24 - round(16 * t)
          const right = [ex + 2, 24 - round(3 * t)]
          sleeve(l, [41, 25], right, [2, 0, 6, 11], src, [21, 21, 29, 29], 1)
          sleeve(l, right, [ex, ey], colors, src, [41, 30, 50, 30], 1)
          fist(ex, ey, 1)
          for (const [cx, cy] of [
            [ex, ey],
            [u, v]
          ]) {
            for (let j = 0; j < 5; j++)
              for (let i = -4; i <= 4; i++) {
                const c = src[(24 + j) * 64 + 25 + i]
                put(l, cx + i, cy + 3 + j, i === -4 || i === 4 || j === 0 || j === 4 ? 2 : c >= 4 ? c : 7)
              }
          }
        }
      }

      return parts
    }
  }
}
