// Each beat starts from the unmodified source cels. Small arcs use a
// character-specific hinge so the shoulder, ankle or prop contact stays put.
import { blank, flatten, W } from './paint.mjs'
import { each, pos } from './posture.mjs'

const hand = 'Hand and weapon',
  cloth = 'Trailing detail',
  back = 'Behind figure'
const near = 'Near leg',
  far = 'Far leg',
  second = 'Secondary motion'
const round = (n) => Math.sign(n) * Math.round(Math.abs(n))
// Use integer shears so every pixel of a narrow outline survives the
// turn. Connect diagonal steps where they open at a one-pixel contour.
function turn(cel, x, y, degrees, dx = 0, dy = 0) {
  const out = blank(),
    links = new Map()
  const sine = Math.sin((degrees * Math.PI) / 180)
  each(cel, (u, v, c) => {
    const a = u - round((v - y) * sine),
      b = v + round((a - x) * sine)
    const i = pos(u, v),
      j = pos(a + dx, b + dy)
    if (b + dy > 71) return
    out[j] = c
    links.set(i, j)
    for (const d of [1, W - 1, W, W + 1]) {
      const k = links.get(i - d)
      if (k === undefined) continue
      const ax = (k % W) - (j % W),
        ay = Math.floor(k / W) - Math.floor(j / W)
      if (Math.abs(ax) > 1 || Math.abs(ay) > 1) {
        const join = j + Math.sign(ax) + W * Math.sign(ay)
        if (out[join] < 0) out[join] = c
      }
    }
  })
  return out
}
function arc(layer, x, y, degrees, dx = 0, dy = 0) {
  return (parts, phase) => {
    if (!phase) return
    parts[layer] = turn(parts[layer], x, y, degrees * phase, round(dx * phase), round(dy * phase))
  }
}
const grip = (x, y, a, dx, dy) => arc(hand, x, y, a, dx, dy)
const trail = (x, y, a) => arc(cloth, x, y, a)
const both =
  (...moves) =>
  (parts, t) =>
    moves.forEach((move) => move(parts, t))

// Isolate just the end of a plume, the tip of a sleeve or a single ear.
// Leave the attached edge on the hinge. Parts in front still occlude it.
function tip(x, y, a, select, layer) {
  return (parts, t) => {
    if (!t) return
    for (const [name, cel] of Object.entries(parts)) {
      if (layer && name !== layer) continue
      const loose = blank()
      each(cel, (u, v, c) => {
        if (!select(u, v)) return
        loose[pos(u, v)] = c
        cel[pos(u, v)] = -1
      })
      if (!loose.some((c) => c >= 0)) continue
      const moved = turn(loose, x, y, a * t)
      each(loose, (u, v, c) => {
        const i = pos(u, v)
        if (moved[i] < 0 && [1, -1, W, -W].some((d) => cel[i + d] >= 0)) moved[i] = c
      })
      each(moved, (u, v, c) => {
        cel[pos(u, v)] = c
      })
    }
  }
}

// Milliseconds at rest, time between changes, duration at the extreme,
// leading action and its delayed response. The last value selects the phrasing.
const directions = {
  arthur: [1810, 260, 950, grip(36, 27, 4, 0, 1), trail(20, 28, -4)],
  achilles: [1230, 170, 340, grip(42, 36, -4), trail(27, 26, 4), 'watch'],
  thor: [2240, 295, 840, grip(40, 27, 4, 0, 1), trail(20, 28, -3)],
  spartacus: [
    1360,
    180,
    410,
    grip(34, 32, -5),
    tip(13, 13, -12, (x, y) => x < 13 && y > 10 && y < 27, cloth),
    'watch'
  ],
  ares: [1790, 235, 570, grip(39, 42, -3, 1, -1), trail(20, 32, 3)],
  beowulf: [1690, 215, 620, grip(41, 31, 5), trail(21, 29, 4), 'watch'],
  minotaur: [1430, 270, 480, grip(41, 32, -7, -1), trail(17, 26, -5)],
  hercules: [2030, 310, 780, grip(38, 33, 4), trail(16, 25, -3)],
  wukong: [1110, 155, 320, grip(39, 38, -4), tip(31, 11, 6, (x, y) => y < 17 && x < 32), 'flick'],
  anubis: [2410, 285, 680, trail(19, 27, -6), grip(45, 64, 1.35), 'watch'],
  musashi: [2370, 215, 650, grip(34, 36, -3), trail(24, 38, 5)],
  holmes: [1280, 195, 930, grip(43, 34, -5, -1), trail(28, 43, 4)],
  houdini: [1670, 160, 270, grip(37, 28, 9), grip(41, 27, 0, 0, -1), 'flick'],
  alice: [1480, 230, 790, grip(38, 32, -6, 0, 1), trail(25, 39, 4)],
  tesla: [1920, 120, 200, spark, tip(46, 11, 8, (x, y) => x > 46 && y >= 10 && y < 13, hand), 'flick'],
  earhart: [1620, 190, 590, grip(47, 23, -5), trail(28, 23, 5), 'watch'],
  david: [1180, 155, 400, tip(20, 11, 5, (x, y) => x > 20 && y < 17, hand), trail(33, 31, 4)],
  piper: [1260, 150, 500, arc(far, 40, 42, 13), grip(40, 23, -4), 'flick'],
  blackbeard: [1780, 240, 630, grip(40, 25, -5), trail(26, 41, 4), 'watch'],
  napoleon: [2460, 265, 700, trail(31, 40, 4), tip(37, 31, 6, (x, y) => x > 36 && y > 26 && y < 37, hand)],
  billy: [1290, 180, 430, grip(29, 38, 4), trail(20, 22, 6)],
  lupin: [1580, 185, 380, grip(40, 28, -6, -1), trail(28, 38, 4), 'flick'],
  jekyll: [1450, 225, 920, grip(36, 29, -6, -1), trail(18, 35, 3)],
  einstein: [1870, 200, 740, grip(33, 32, 6, 0, 1), trail(23, 33, 5), 'watch'],
  nemo: [2040, 240, 760, grip(36, 11, -5), trail(24, 39, 4)],
  bunyan: [2180, 310, 690, arc(back, 32, 16, -3), trail(51, 25, 5)],
  joan: [
    1710,
    220,
    380,
    tip(50, 9, 3, (x, y) => x < 50 && y < 20, hand),
    tip(25, 8, 6, (x, y) => x < 25 && y < 20, hand),
    'flick'
  ],
  odysseus: [1950, 250, 870, trail(50, 24, -7), tip(27, 20, 5, (x, y) => x < 28 && y < 30)],
  zorro: [1510, 165, 470, grip(36, 33, 4), trail(26, 32, 4), 'watch'],
  helsing: [1760, 250, 580, grip(40, 24, -4), trail(26, 42, 4)],
  genghis: [1720, 225, 485, grip(43, 39, 5), trail(22, 36, 4), 'watch'],
  tin: [2090, 240, 525, arc(back, 32, 19, -3), trail(43, 27, 6)],
  hannibal: [1990, 215, 910, grip(39, 24, 5, -1, 1), trail(24, 30, -4)],
  hook: [1690, 175, 540, grip(44, 30, -7), trail(28, 12, 5), 'flick'],
  ahab: [2390, 290, 730, grip(40, 28, -5, -1), trail(21, 44, 5)],
  gilgamesh: [2120, 280, 680, arc(back, 33, 16, -3), trail(19, 32, -5)],
  heimdall: [2010, 255, 815, grip(39, 22, -5), trail(22, 31, 4)],
  apollo: [1580, 210, 495, grip(33, 23, -3), trail(21, 36, 4), 'watch'],
  puss: [1170, 165, 340, grip(37, 41, -6), tip(47, 41, 10, (x, y) => y > 41 && x > 43, hand), 'flick'],
  hermes: [1150, 165, 365, arc(far, 38, 42, 10), grip(39, 34, -4)],
  aladdin: [1430, 200, 750, grip(38, 33, -6), trail(24, 26, 6), 'watch'],
  medusa: [1620, 185, 520, tip(20, 15, 10, (x, y) => x < 21 && y < 20), grip(37, 28, -5), 'watch'],
  dracula: [2260, 275, 910, grip(43, 28, -6), trail(28, 26, 4)],
  zeus: [1820, 145, 260, tip(40, 7, -6, (x, y) => x > 40 && y < 17, hand), trail(48, 37, -7), 'flick'],
  poseidon: [2020, 260, 680, tip(30, 17, -5, (x, y) => x < 30 && y < 23), trail(25, 47, 4)],
  merlin: [1670, 235, 700, grip(45, 29, -5, 0, -1), trail(27, 35, 4)],
  midas: [2120, 245, 560, grip(40, 27, -6), trail(26, 31, 4), 'watch'],
  ra: [2530, 310, 800, trail(25, 31, 4), tip(16, 50, -7, (x, y) => x < 16 && y > 42, cloth)],
  reaper: [2460, 360, 970, trail(26, 39, 4), tip(14, 57, -6, (x, y) => x < 14 && y > 53, cloth)],
  sandman: [1960, 275, 630, trail(25, 11, 4), grip(39, 34, 6)],
  snowqueen: [2360, 315, 970, grip(46, 29, -5, 0, -1), trail(28, 44, 3)],
  odin: [2470, 320, 850, trail(29, 32, 4), tip(40, 25, 7, (x, y) => x > 35 && x < 48 && y > 25 && y < 35)],
  hades: [1880, 200, 415, tip(10, 26, 10, (x, y) => y < 26, hand), grip(21, 31, 5), 'flick'],
  athena: [2370, 195, 445, tip(52, 18, 10, (x, y) => y < 18 && x > 44, hand), trail(24, 33, 3), 'watch'],
  nightingale: [
    1740,
    255,
    645,
    tip(37, 39, 6, (x, y) => x >= 32 && x < 42 && y >= 40 && y <= 52),
    grip(43, 33, -5)
  ],
  leonardo: [1460, 215, 885, grip(36, 31, -5), trail(22, 45, 4)],
  monster: [2350, 340, 870, grip(41, 30, 4, 1), trail(21, 36, 3)],
  invisible: [1500, 195, 460, grip(45, 28, -6), trail(36, 14, 4), 'watch'],
  santa: [1770, 250, 710, arc(near, 24, 56, 5), trail(23, 30, -4)],
  gingerbread: [990, 145, 280, arc(near, 27, 54, -12), trail(23, 40, 9), 'flick'],
  shere: [1580, 230, 620, grip(46, 44, 6), trail(12, 45, 8), 'watch'],
  cerberus: [1390, 170, 365, arc(second, 42, 25, -6), grip(42, 32, 6), 'watch'],
  cheshire: [2000, 240, 610, trail(20, 52, 4), grip(38, 54, -3)],
  wolf: [1870, 170, 240, puff, trail(15, 52, 6)],
  werewolf: [1390, 185, 430, grip(42, 32, -6), trail(24, 32, 5), 'watch'],
  bigfoot: [2330, 330, 890, grip(46, 31, 5), trail(21, 32, -5)],
  mummy: [2010, 270, 540, grip(32, 21, 4), trail(23, 14, 6)],
  tortoise: [2440, 350, 960, grip(43, 49, 5, 1), trail(22, 61, 5)],
  mowgli: [1470, 160, 470, tip(48, 50, -9, (x, y) => y < 50, second), trail(15, 46, 6), 'flick'],
  cyclops: [
    2200,
    300,
    850,
    both(grip(34, 15, 0, 0, 1), arc(cloth, 22, 29, 0, 0, 1)),
    tip(18, 25, 7, (x, y) => x < 18 && y > 24 && y < 37, cloth)
  ],
  loki: [1390, 195, 530, arc(far, 39, 49, 8), grip(43, 32, 5)],
  horseman: [1790, 190, 465, arc(second, 45, 56, 7), trail(26, 28, 3)],
  mermaid: [1080, 260, 415, arc(second, 29, 43, 5), trail(33, 20, -5)],
  peter: [1290, 200, 505, arc(second, 27, 47, 5), trail(26, 32, 6)],
  pigs: [1710, 195, 460, grip(39, 46, -6), trail(23, 44, 5)],
  michael: [2130, 300, 795, grip(41, 36, 4), trail(29, 29, -4)],
  suntzu: [2540, 285, 1010, grip(39, 44, -5), trail(29, 22, 5)],
  pegasus: [1680, 265, 480, arc(second, 48, 44, 7), trail(32, 34, 4)],
  tinker: [1180, 125, 230, trail(28, 36, 8), grip(41, 40, -7), 'flick'],
  buddha: [3150, 430, 1120, grip(39, 43, -4), trail(24, 44, 6)],
  witch: [1700, 230, 465, trail(29, 28, 5), grip(54, 39, -7)],
  alexander: [1870, 225, 610, arc(second, 46, 44, 8), trail(27, 21, 4)],
  toothfairy: [1270, 140, 280, trail(26, 35, 7), grip(39, 38, -6), 'flick'],
  frost: [1480, 205, 520, arc(near, 30, 49, -10), trail(30, 28, 5)],
  baba: [1730, 215, 490, grip(40, 35, -5), trail(28, 26, 5)],
  genie: [1800, 275, 610, smoke, trail(29, 14, 5)]
}

// Preserve the overlap at a cut. Only extend ink into the old joint
// where a stationary neighbour would otherwise expose the background.
function seams(parts, source) {
  const overlap = parts.Underpainting
  const labels = new Int8Array(overlap.length).fill(-1)
  const original = Object.values(source)
  original.forEach((cel, k) =>
    cel.forEach((c, i) => {
      if (c >= 0) labels[i] = k
    })
  )
  const changed = Object.values(parts)
  labels.forEach((k, i) => {
    if (k < 0 || changed[k][i] >= 0 || changed.some((cel) => cel[i] >= 0)) return
    for (const d of [1, -1, W, -W]) {
      const other = labels[i + d]
      if (other == null || other < 0 || k === other || changed[other][i + d] < 0) continue
      overlap[i] = original[k][i]
      break
    }
  })
}

// The cloth hinge separates by more than a pixel at the hem. Follow the
// actual cut through the sprite. Keep an overlap behind it wide enough
// for the largest swing without copying the free edge or pinning the tip.
// [first row, last row, seam x at top, seam x at bottom, overlap]
const linings = {
  lupin: [[44, 58, 22, 12, 2]],
  dracula: [
    [36, 41, 22, 13, 2],
    [42, 62, 13, 8, 2]
  ],
  merlin: [
    [45, 62, 20, 10, 2],
    [34, 54, 43, 45, 4]
  ],
  ra: [[50, 65, 21, 13, 2]],
  odin: [
    [46, 62, 22, 9, 3],
    [61, 64, 6, 6, 6]
  ],
  witch: [[40, 52, 26, 10, 3]]
}
function lineFold(under, original, bands) {
  for (const [top, bottom, start, end, width] of bands) {
    for (let y = top; y <= bottom; y++) {
      const x = round(start + ((end - start) * (y - top)) / (bottom - top))
      for (let u = x - width; u <= x + width; u++) {
        const i = pos(u, y)
        if (original[i] >= 0) under[i] = original[i]
      }
    }
  }
}

// Redraw the high fork in two steps, starting at the same coil terminal.
function spark(parts, t) {
  if (!t) return
  const cel = parts[hand],
    ink = cel[pos(51, 2)]
  each(cel, (x, y) => {
    if (x >= 45 && y <= 6) cel[pos(x, y)] = -1
  })
  const path =
    t < 1
      ? [
          [45, 6],
          [46, 5],
          [47, 4],
          [48, 4],
          [49, 4],
          [49, 3],
          [50, 2],
          [51, 1],
          [49, 5],
          [50, 5]
        ]
      : [
          [45, 6],
          [46, 6],
          [47, 6],
          [48, 5],
          [49, 5],
          [50, 5],
          [51, 4],
          [52, 4],
          [53, 3],
          [47, 5],
          [47, 4],
          [46, 3]
        ]
  for (const [x, y] of path) cel[pos(x, y)] = ink
}

function puff(parts, t) {
  if (!t) return
  const cel = parts[hand]
  each(cel, (x, y) => {
    if ((x > 52 || (x >= 50 && y >= 48)) && x > 62 - round(14 * t)) cel[pos(x, y)] = -1
  })
}
function smoke(parts, t) {
  const cel = parts[near]
  const out = (parts[near] = blank())
  each(cel, (x, y, c) => {
    const dx = y > 37 && y < 56 ? round(2 * t * Math.sin(((y - 37) * Math.PI) / 19)) : 0
    out[pos(x + dx, y)] = c
  })
}

export function reviseIdle({ id, clip, paint }) {
  const direction = directions[id]
  if (!direction) {
    // These three have separate hand-drawn blinks and equipment changes.
    const pause = { leonidas: 310, robin: 175, mulan: 235 }[id]
    if (!pause) throw Error('Missing idle for ' + id)
    return { ...clip, keys: clip.keys.map(([ms, p], i) => [i === 0 ? ms + pause : ms, p]) }
  }
  const [rest, beat, linger, lead, follow, rhythm] = direction
  const key = (ms, a = 0, b = 0) => [Math.round(ms), { a, b }]
  const keys = [key(rest), key(beat, 0.5), key(linger, 1, rhythm ? 0 : 0.5)]
  if (rhythm === 'watch') {
    keys.push(key(beat, 0.5), key(rest * 0.56), key(beat, 0, 0.5), key(linger * 0.8, 0, 1))
  } else if (rhythm === 'flick') {
    keys.push(key(beat * 0.7, 0.5, 0.5), key(beat, 1, 1), key(beat * 0.9, 0.5, 1))
  } else {
    keys.push(key(beat, 1, 1), key(beat * 1.3, 0.5, 1))
  }
  keys.push(key(beat * 1.25, 0, 0.5), key(rest * 0.4))
  const source = paint({})
  const lining = linings[id] && flatten(source)
  return {
    still: 0,
    keys,
    render({ a, b }) {
      const parts = paint({})
      lead(parts, a)
      follow(parts, b)
      if (a || b) {
        seams(parts, source)
        if (lining) lineFold(parts.Underpainting, lining, linings[id])
      }
      return parts
    }
  }
}
