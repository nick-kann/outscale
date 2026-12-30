// Walking studies, in roster order. All coordinates are on the source grid.
// Pelvis x, half stride, heel lift, original near and far knee x, original
// ankle x at the cuff, passing knee advance. Measure each side independently.
import { lumberjack } from './bunyan.mjs'
import { tiger } from './tiger.mjs'
import { fittedLeg, waist } from './walk-joints.mjs'
import { makePainter, blank, W, flight } from './paint.mjs'
import { fabric, clothing, trimLeg, liftHem, gaiter } from './walk-surfaces.mjs'
const steps = {
  piper: [33, 12, 8, 26, 46, 22, 49, 7],
  hermes: [28, 15, 8, 15, 41, 4, 37, 9],
  loki: [26, 14, 8, 18, 40, 6, 30, 8],
  santa: [32, 13, 6, 21, 45, 8, 52, 7],
  gingerbread: [30, 11, 6, 23, 40, 14, 41, 6],
  poseidon: [32, 13, 6, 16, 43, 11, 44, 7],
  medusa: [31, 11, 5, 16, 43, 12, 47, 6],
  robin: [25, 13, 6, 17, 42, 9, 45, 7],
  mulan: [29, 13, 5, 15, 46, 8, 52, 6],
  arthur: [31, 12, 6, 19, 43, 15, 43, 6],
  achilles: [25, 14, 7, 17, 41, 7, 39, 7],
  thor: [30, 11, 5, 22, 40, 20, 42, 5],
  spartacus: [25, 11, 6, 14, 32, 12, 33, 6],
  ares: [26, 10, 5, 15, 37, 10, 35, 5],
  beowulf: [35, 13, 5, 21, 50, 19, 51, 6],
  minotaur: [26, 14, 6, 14, 41, 5, 41, 7],
  hercules: [26, 12, 7, 13, 35, 9, 36, 6],
  wukong: [27, 12, 6, 16, 40, 12, 39, 7],
  anubis: [29, 11, 6, 14, 40, 10, 44, 6],
  musashi: [29, 11, 4, 14, 42, 8, 46, 5],
  holmes: [31, 10, 4, 14, 44, 10, 46, 4],
  houdini: [30, 13, 7, 23, 40, 18, 40, 8],
  alice: [29, 7, 4, 22, 37, 21, 38, 4],
  tesla: [24, 9, 5, 21, 26, 17, 26, 5],
  earhart: [36, 14, 7, 29, 44, 23, 46, 7],
  david: [25, 12, 6, 15, 38, 10, 37, 6],
  blackbeard: [30, 11, 4, 18, 39, 15, 42, 5],
  napoleon: [36, 10, 6, 31, 44, 23, 47, 7],
  billy: [26, 13, 7, 14, 38, 10, 41, 6],
  lupin: [30, 15, 8, 24, 42, 15, 47, 8],
  jekyll: [28, 11, 6, 22, 36, 17, 33, 6],
  einstein: [26, 9, 5, 22, 29, 20, 28, 5],
  nemo: [27, 10, 5, 17, 33, 14, 34, 5],
  joan: [33, 12, 6, 18, 45, 17, 48, 6],
  odysseus: [35, 12, 5, 26, 51, 18, 50, 5],
  zorro: [26, 14, 7, 14, 43, 6, 42, 8],
  helsing: [33, 12, 6, 24, 40, 20, 39, 7],
  genghis: [30, 11, 5, 16, 42, 11, 45, 5],
  tin: [31, 12, 6, 25, 42, 17, 45, 7],
  hannibal: [31, 11, 5, 23, 40, 19, 42, 6],
  hook: [30, 10, 4, 16, 43, 15, 41, 4],
  ahab: [28, 10, 5, 17, 38, 15, 38, 5],
  gilgamesh: [30, 10, 5, 17, 41, 16, 43, 5],
  heimdall: [31, 10, 5, 24, 39, 21, 41, 5],
  apollo: [28, 11, 6, 19, 36, 15, 38, 6],
  puss: [28, 8, 5, 25, 32, 23, 34, 4],
  aladdin: [24, 10, 6, 18, 33, 12, 31, 6],
  dracula: [32, 14, 6, 20, 48, 17, 52, 6],
  zeus: [31, 14, 6, 15, 52, 8, 54, 7],
  ra: [34, 11, 5, 25, 44, 24, 45, 6],
  sandman: [29, 8, 4, 19, 37, 16, 38, 4],
  leonardo: [25, 10, 5, 16, 33, 11, 33, 5],
  monster: [27, 10, 4, 15, 35, 12, 37, 4],
  invisible: [30, 14, 7, 18, 47, 11, 48, 7],
  werewolf: [30, 13, 7, 21, 39, 15, 40, 7],
  bigfoot: [31, 14, 6, 18, 38, 13, 39, 7],
  mummy: [22, 9, 4, 17, 30, 10, 28, 4],
  cyclops: [29, 13, 5, 13, 44, 6, 45, 6],
  michael: [32, 12, 6, 20, 47, 14, 50, 6]
}
const at = (x, y) => (y + 24) * W + x + 24
const dot = (layer, x, y, c) => {
  if (c >= 0 && y <= 71) layer[at(x, y)] = c
}
const { round, min, max, abs } = Math
const mix = (a, b, t) => round(a + (b - a) * t)
const legName = ['Near leg', 'Far leg']
// Detached cloth and prop pixels in the old leg masks stay above the moving legs.
const drape = {
  beowulf: (x, y) => x >= 25 && x <= 40 && y < 64,
  medusa: (x, y) => y > 44 && x < 34 && y <= 65,
  poseidon: (x, y) => x <= 33 && y < 66,
  piper: (x, y) => x < 22 && y <= 57,
  loki: (x, y) => x < 9 && y <= 57,
  hermes: (x, y) => x <= 15 && y < 52,
  wukong: (x, y) => (x >= 26 && x <= 30 && y < 61) || (x < 18 && y <= 53),

  robin: (x, y) => x < 11 && y < 58,
  mulan: (x, y) => x < 9 && y < 56,
  achilles: (x, y) => x <= 28 && x >= 18 && y >= 57 && x + y >= 82 && x + y <= 84,
  minotaur: (x, y) => (x <= 10 && y <= 53) || (x <= 6 && y < 59) || (y >= 52 && x >= 22 && x <= 33),
  anubis: (x, y) => y >= 57 && x >= 21 && x <= 34,
  tesla: (x, y) => y < 60 && x < 17,
  napoleon: (x, y) => x < 20 && y < 63,
  joan: (x, y) => (x > 22 && x < 39) || (x < 17 && y < 55),
  puss: (x, y) => x < 19,
  dracula: (x, y) => (x < 12 && y < 64) || (x > 28 && x < 40),
  zeus: (x, y) => (x < 7 && y <= 58) || (x >= 23 && x <= 45),
  ra: (x, y) => (x < 19 && y < 65) || (y >= 61 && y < 67 && x >= 30 && x <= 39),
  monster: (x, y) => y >= 60 && x >= 21 && x <= 30,
  invisible: (x, y) => x < 16 && y < 56,
  cyclops: (x, y) => x >= 22 && x <= 35 && y >= 58,
  michael: (x, y) => x < 12 && y <= 61
}
// The original sprint and high kick show the sole edge on. Draw the
// exposed upper and heel in that side's own leather, piping and trim.
const returns = {
  piper: [1, [' 0477760', ' 0466760', ' 066777600', ' 00046676660', '    00000000']],
  hermes: [0, [' 04440', ' 04a470', ' 0447740', ' 077447740', ' 000000000']],
  loki: [1, ['  04110', '  05440', '  044410', ' 004554110', ' 000000000']],
  santa: [0, [' 01222110', ' 012221110', ' 01222221100', ' 011112222110', ' 000000000000']],
  gingerbread: [0, [' 081bb410', ' 044444410', ' 0444444440', ' 0111111110', '  00000000']]
}
const cutAbove = {
  robin: [45, 32, 14],
  mulan: [50, 37, 11],
  achilles: [45, 33, 19],
  wukong: [49, 29, 15],
  minotaur: [45, 27, 13],
  beowulf: [51, 34, 18],
  ares: [52, 26, 14],
  cyclops: [48, 30],
  odysseus: [47, 33, 16],
  zorro: [44, 32, 18],
  invisible: [43, 33, 10],
  joan: [46, 33, 13],
  hermes: [42, 30, 17],
  loki: [40, 27, 12],
  santa: [49, 34, 14],
  piper: [41, 41, 20],
  michael: [50, 31, 10],
  bigfoot: [46, 31],
  werewolf: [44, 31],
  david: [48, 28],
  dracula: [44, 33, 14],
  zeus: [44, 29, 12],
  medusa: [44, 36],
  poseidon: [43, 36]
}
function tailor(args) {
  const { id, rig, src, palette } = args
  const entry = cutAbove[id]
  if (!entry) return args
  const [top, split, edge = 0] = entry
  const legs = [top, split, rig.legs[2], edge]
  const cut = { ...rig, legs, highStep: false }

  if (id === 'hermes') cut.keep = (x, y) => x > 28 && y <= 41
  if (id === 'piper') cut.keep = (x, y) => (y < 51 && x < 40) || (x < 22 && y <= 57)
  if (id === 'loki') cut.keep = (x, y) => y < 49 && x < 23
  if (edge) {
    legs[3] = [edge, top, edge, id === 'piper' ? 50 : top + 1, 0, id === 'piper' ? 53 : top + 7]
  }
  return { ...args, rig: cut, paint: makePainter(cut, src, palette) }
}
function extract({ id, rig, src, palette }) {
  // Zero rotation and no toe alignment. Preserve both original sole drawings,
  // including the boot whose bottom row is a little higher in the source.
  const base = makePainter(
    { ...rig, airLeg: true, highStep: false, free: null, robe: false, prop: null },
    src,
    palette
  )({})
  const skirt = []
  const legs = legName.map((name, j) => {
    const rows = []
    for (let y = 0; y < 72; y++) {
      rows[y] = []
      for (let x = 0; x < 64; x++) {
        const c = base[name][at(x, y)]
        if (c < 0) continue
        if (id === 'poseidon' && !j && x >= 18 && y >= 66) continue
        if (id === 'ra' && ((!j && x > 30 && y >= 67) || (j && x >= 51 && y === 66))) continue
        if (id === 'musashi' && y >= 66 && x >= 13 && x <= 42) continue
        if (id === 'robin' && y >= 67 && x >= 11 && x < 20) continue
        if (id === 'piper' && x >= 42 && y < 51) continue
        if (id === 'hermes' && x >= 31 && y >= 42 && y <= 49) continue
        if (id === 'cyclops' && x >= 38 && y >= 48 && y < 55) continue
        if (id === 'medusa' && x >= 37 && y >= 45 && y < 53) continue
        if (id === 'poseidon' && x >= 38 && y >= 44 && y < 49) continue
        if (id === 'santa' && x >= 37 && y >= 50 && y < 55) continue
        if (id === 'zeus' && x >= 45 && y >= 46 && y < 50) continue
        if (id === 'zeus' && x >= 13 && x <= 23 && y >= 54 && y <= 63) continue
        if (drape[id]?.(x, y)) skirt.push([x, y, c])
        else if (y < fit[id][0]) {
          const cx = steps[id][0]
          const span = fit[id][1]
          const maxWidth = span + 1 + max(0, fit[id][0] - y - 1) * 2
          if (abs(x - cx) <= maxWidth) skirt.push([x, y, c])
        } else if (id === 'tesla' && x === 23 && y >= 60 && j === 0) continue
        else rows[y].push([x, c])
      }
    }
    const shoe = returns[id]
    if (shoe && shoe[0] === j) {
      const ax = steps[id][j + 5]
      shoe[1].forEach((line, n) => {
        rows[67 + n] = []
        for (let i = 0; i < line.length; i++)
          if (line[i] !== ' ') rows[67 + n].push([ax - 4 + i, parseInt(line[i], 16)])
      })
    }
    return rows
  })
  // These three border pixels sit on the leg split in the original mask.
  // They outline the left edge of the forward boot.
  if (id === 'tesla') {
    for (let y = 69; y <= 71; y++) legs[1][y].unshift([23, src[y * 64 + 23]])
  }
  fabric(id, src, legs)
  return { legs, skirt }
}
function path([center, reach, lift, , , , , bend], phase) {
  // Constant speed on the floor. Finish pushing off before swinging through.
  const x = round(center + reach * [1, 0.5, 0, -0.5, -1, -0.9, -0.22, 0.59][phase])
  const h = round(lift * [0, 0, 0, 0, 0, 0.55, 1, 0.65][phase])
  const k = round(
    center +
      reach * [0.64, 0.45, 0.18, -0.14, -0.41, -0.22, 0, 0.44][phase] +
      bend * [0, 0.16, 0.15, 0.1, 0.1, 0.6, 1, 0.65][phase]
  )
  return [x, h, k]
}
// The overlap below the belt belongs to the garment. The visible thigh
// emerges from beneath it. Widths are limits on each leg, not brush sizes.
const fit = {
  piper: [51, 6, 5],
  hermes: [46, 8, 6],
  loki: [44, 9, 7],
  santa: [55, 12, 10],
  gingerbread: [54, 8, 7],
  poseidon: [49, 9, 6],
  medusa: [53, 7, 5],
  robin: [51, 10, 8],
  mulan: [55, 14, 7],
  arthur: [48, 8, 6],
  achilles: [48, 10, 6],
  thor: [54, 9, 7],
  spartacus: [52, 7, 5],
  ares: [56, 9, 6],
  beowulf: [55, 12, 9],
  minotaur: [49, 12, 9],
  hercules: [49, 9, 6],
  wukong: [53, 8, 5],
  anubis: [56, 8, 6],
  musashi: [56, 16, 13],
  holmes: [56, 8, 6],
  houdini: [41, 9, 6],
  alice: [61, 5, 4],
  tesla: [43, 6, 5],
  earhart: [42, 9, 6],
  david: [53, 7, 5],
  blackbeard: [57, 10, 8],
  napoleon: [53, 9, 6],
  billy: [46, 10, 6],
  lupin: [45, 10, 7],
  jekyll: [45, 7, 5],
  einstein: [48, 7, 6],
  nemo: [56, 8, 6],
  joan: [50, 8, 6],
  odysseus: [54, 10, 7],
  zorro: [50, 9, 6],
  helsing: [49, 8, 6],
  genghis: [59, 10, 8],
  tin: [45, 9, 7],
  hannibal: [51, 7, 5],
  hook: [58, 7, 6],
  ahab: [53, 7, 5],
  gilgamesh: [56, 7, 6],
  heimdall: [55, 8, 6],
  apollo: [52, 7, 5],
  puss: [58, 7, 5],
  aladdin: [52, 10, 7],
  dracula: [49, 9, 7],
  zeus: [50, 11, 7],
  ra: [53, 9, 7],
  sandman: [60, 5, 4],
  leonardo: [54, 8, 6],
  monster: [56, 10, 9],
  invisible: [48, 11, 8],
  werewolf: [48, 8, 6],
  bigfoot: [49, 13, 9],
  mummy: [46, 6, 4],
  cyclops: [55, 13, 9],
  michael: [55, 8, 6]
}
function contour(row, center, width) {
  if (!row.length) return []
  const groups = []
  for (const [x, c] of row) {
    if (!groups.length || x > groups.at(-1).at(-1)[0] + 1) groups.push([])
    groups.at(-1).push([x, c])
  }
  const rank = (a) => abs((a[0][0] + a.at(-1)[0]) / 2 - center) - 0.6 * a.length
  const line = groups.sort((a, b) => rank(a) - rank(b))[0]
  const left = min(line.length - width, max(0, round(center - line[0][0] - width / 2)))
  const ink = line.slice(max(0, left), max(0, left) + width).map(([x, c]) => c)
  if (line.length > width) {
    ink[0] = line[0][1]
    ink[width - 1] = line.at(-1)[1]
  }
  return ink
}
function articulate(id, out, rows, top, knee, kx, ax, [foot, lift, bend], dy, j) {
  const [hem, thigh, shin] = fit[id]
  const center = steps[id][0]
  const sole = rows.findLastIndex((r) => r.length)
  const cuff = sole - 4
  const end = 71 - lift - 4
  const start = min(end - 2, hem + dy)
  const hinge = min(end - 1, start + max(1, round(((knee - hem) * (end - start)) / (cuff - hem))))
  const hip = center + (j ? 1 : -1)
  const peg = id === 'ahab' && !j
  // Stamp each boot intact and move its shin to match the original cuff.
  for (let y = start; y <= end + 4; y++) {
    const u = (y - start) / (hinge - start),
      v = (y - hinge) / (end - hinge)
    const from = y >= end ? cuff + y - end : y <= hinge ? mix(hem, knee, u) : mix(knee, cuff, v)
    if (y >= end) {
      for (const [x, c] of rows[from]) dot(out, x + foot - ax, y, c)
      continue
    }
    const cx = peg
      ? mix(hip, foot, (y - start) / (end - start))
      : y <= hinge
        ? mix(hip, bend, u)
        : mix(bend, foot, v)
    const original =
      from < knee ? mix(hip, kx, (from - hem) / (knee - hem)) : mix(kx, ax, (from - knee) / (cuff - knee))
    const width =
      id === 'mulan' && from >= 63 ? 7 : peg ? 3 : y <= hinge ? thigh : mix(thigh, shin, min(1, v * 1.6))
    let ink = contour(rows[from], original, width)
    if (!ink.length)
      ink = contour(
        rows.slice(0, from).findLast((r) => r.length) || rows.find((r) => r.length) || [],
        original,
        width
      )

    if (ink.length && ink.length < shin - 1 && y < end - 1 && !peg) {
      while (ink.length < shin - 1) ink.splice(1, 0, ink[Math.floor(ink.length / 2)])
    }
    const left = cx - Math.floor(ink.length / 2)
    for (let x = 0; x < ink.length; x++) dot(out, left + x, y, ink[x])
  }
  // On push-off the calf can be nearly horizontal. Reconstruct the
  // cross-sections perpendicular to the shin so the trouser cuff and knee
  // still have their full depth even when only three scanlines separate them.
  const run = foot - bend,
    rise = end - hinge
  if (lift && !peg && abs(run) > rise * 0.65) {
    const length = Math.hypot(run, rise)
    const radius = (shin - 1) / 2
    const cap = min(thigh, shin + 2)
    for (let y = hinge - Math.ceil(radius); y < end; y++) {
      for (let x = min(foot, bend) - cap; x <= max(foot, bend) + cap; x++) {
        const d = ((x - bend) * run + (y - hinge) * rise) / length
        const cross = ((x - bend) * rise - (y - hinge) * run) / length
        const t = max(0, min(1, d / length))
        const distance = Math.hypot(cross, d - t * length)
        const width = mix(cap, shin, min(1, t * 1.6))
        if (distance > width / 2) continue
        const v = mix(knee, cuff - 1, t)
        const ink = contour(rows[v], mix(kx, ax, t), width)
        if (!ink.length) continue
        const shade = ink[round((ink.length - 1) * min(1, max(0, cross / width + 0.5)))]
        if (out[at(x, y)] < 0 || (y >= hinge && d > 0)) dot(out, x, y, shade)
      }
    }
  }
}
// Where the folded calf covers more columns than rows, continue its ink
// under the knee. Do not stretch or replace the sole row.
function connect(out) {
  let prev
  for (let y = 32; y <= 71; y++) {
    const r = out.subarray(at(-12, y), at(76, y))
    const l = r.findIndex((c) => c >= 0),
      h = r.findLastIndex((c) => c >= 0)
    if (l < 0) continue
    if (prev && y === prev.y + 1) {
      const gap = l - prev.h > 0 ? l - prev.h : prev.l - h
      if (gap > 0 && gap < 13) {
        const right = l > prev.h
        const x = right ? prev.h : prev.l,
          delta = right ? 1 : -1
        for (let k = 1; k <= gap; k++) {
          dot(out, x - 12 + delta * k, y - 1, prev.r[x - delta] === undefined ? prev.r[x] : prev.r[x - delta])
          dot(out, x - 12 + delta * k, y - 2, prev.r[x])
        }
      }
    }
    prev = { y, l, h, r }
  }
}
export function reviseWalk(args) {
  args = tailor(args)
  const { id, rig, clip, paint } = args
  const spec = steps[id]
  if (!spec) return alternate(args)
  const { legs, skirt } = extract(args)
  const [top, , knee] = rig.legs
  function render(p, i) {
    const parts = paint(id === 'joan' && i === 2 ? { ...p, gy: 1 } : p)
    if (id === 'anubis') {
      // The old rear-arm mask cut through the knuckles. Move the whole
      // fist with the cuff, flexing above it at the elbow.
      const arm = parts['Trailing detail']
      const dx = [-1, 0, 1, 0, -1, -2, -3, -2][i]
      for (let y = 31; y <= 47; y++) {
        const edge = y <= 32 ? 17 : y <= 44 ? 16 : 15
        for (const layer of [arm, parts.Underpainting, parts['Head, neck and chest']])
          layer.fill(-1, at(5, y + p.y), at(edge + 1, y + p.y))
        const reach = round(dx * min(1, (y - 31) / 6))
        for (let x = 9; x <= edge; x++) dot(arm, x + reach, y + p.y, args.src[y * 64 + x])
      }
    }
    if (id === 'werewolf') {
      for (let k = 0; k < 3; k++) dot(parts.Underpainting, 18 + k, 52 + p.y + k, 0)
    }
    for (let j = 0; j < 2; j++) {
      const out = parts[legName[j]]
      out.fill(-1)
      const phase = (i + 4 * j) % 8
      const target = path(spec, phase)
      if (fittedLeg(id, j, out, legs[j], spec[j + 5], phase, target, p.y)) continue
      articulate(id, out, legs[j], top, knee, spec[j + 3], spec[j + 5], target, p.y, j)
      trimLeg(id, j, args.src, out, target, p.y)
      connect(out)
    }
    for (const [x, y, c] of skirt) dot(parts['Head, neck and chest'], x, y + p.y, c)
    clothing(id, args.src, parts, p)
    waist(id, parts, args.src, p.y)
    return parts
  }
  return { ...clip, render }
}

// Long hems. Cut the shoes out before moving the skirt, draw the shins
// underneath, and lift the leading folds as the knee passes.
const robes = {
  merlin: [31, 10, 64, [11, 21, 71], [36, 49, 70]],
  midas: [30, 9, 65, [17, 24, 71], [35, 44, 71]],
  odin: [33, 11, 64, [19, 26, 71], [41, 52, 71]],
  hades: [32, 11, 65, [12, 20, 71], [44, 54, 71]],
  athena: [28, 10, 64],
  nightingale: [31, 10, 64, [11, 15, 71], [41, 51, 71]],
  suntzu: [31, 10, 65, [12, 23, 71], [40, 51, 71]]
}
function covered({ id, clip, rig, src, palette }) {
  const [cx, r, hem, ...shoes] = robes[id]
  const paint = makePainter({ ...rig, robe: 0.58 }, src, palette)
  return {
    ...clip,
    render(p, i) {
      const pose = id === 'athena' ? { ...p, gy: p.gy - 4 } : p
      const parts = paint(pose)
      const folds = parts['Near leg']
      parts['Near leg'] = blank()
      const trim = blank()
      // Lift the edge above the passing ankle. Keep a continuous dark piped hem.
      const wave = [0, 1, 2, 1, 0, -1, -2, -1][i]
      liftHem(id, folds, trim, rig.legs[0], p.y, wave)
      const layers = {}
      for (const [key, layer] of Object.entries(parts)) {
        layers[key] = layer
        if (key === 'Near leg') layers['Rising hem'] = trim
      }
      for (let j = 0; j < 2; j++) {
        const phase = (i + 4 * j) % 8
        const [x, h] = path([cx, r, 4, 0, 0, 0, 0, 0], phase)
        const leg = parts[legName[j]]
        const bottom = 71 - h
        const [l, u, v] = shoes[j] || [0, 9, 71]
        const mid = Math.floor((l + u) / 2)
        const ink = id === 'athena' || id === 'merlin' ? 1 : src[64 * v + mid] >= 0 ? src[64 * v + mid] : 0
        for (let y = hem - 7; y <= bottom - 3; y++) {
          const xx = mix(cx + round((x - cx) * 0.5), x, (y - hem + 7) / (bottom - hem + 4))
          for (let dx = -2; dx <= 2; dx++) dot(leg, xx + dx, y, ink)
        }
        gaiter(id, j, src, leg, x, bottom)
        if ((id === 'hades' && !j) || id === 'athena') {
          // Hades' train hides the rear boot at rest. Continue the grey
          // leather and sole of the lit boot in shade.
          const pattern =
            id === 'hades'
              ? [' 0125200', ' 01533530', ' 033333330', ' 000000000']
              : j
                ? ['  14491', '  14991', ' 14999491', ' 11111111']
                : ['  13991', '  19441', ' 149999491', ' 111111111']
          pattern.forEach((s, q) =>
            [...s].forEach((c, t) => {
              if (c !== ' ') dot(leg, x + t - 4, bottom - 3 + q, +c)
            })
          )
        } else {
          for (let y = v - 3; y <= v; y++)
            for (let a = l; a <= u; a++) dot(leg, x + a - mid, bottom + y - v, src[y * 64 + a])
        }
      }
      return layers
    }
  }
}
function shift(parts, dy) {
  for (const layer of Object.values(parts)) {
    layer.copyWithin(0, -dy * W)
    if (dy < 0) layer.fill(-1, dy * W)
  }
  return parts
}
const air = {
  pegasus: [0, 0, -2, -5, -8, -9, -6, -2],
  buddha: [-2, -3, -4, -6, -7, -6, -4, -3],
  baba: [-2, -4, -7, -8, -7, -4, -2, -1],
  genie: [-1, -2, -4, -5, -6, -5, -3, -2]
}
// Sustain the crest of a swim, the dip of a broom, or the glide on a skate.
// Keep total travel time unchanged so these still cover the same distance.
const holds = {
  mermaid: [76, 68, 78, 106, 100, 78, 72, 78],
  reaper: [148, 125, 115, 128, 148, 125, 115, 128],
  snowqueen: [133, 123, 103, 93, 103, 113, 113, 123],
  frost: [117, 74, 65, 63, 102, 80, 71, 68],
  peter: [63, 70, 75, 94, 99, 84, 68, 63],
  tinker: [71, 58, 62, 87, 78, 62, 60, 74],
  witch: [114, 91, 73, 69, 78, 69, 71, 83]
}
function alternate(args) {
  const { id, clip, paint, rig, src, palette } = args
  if (holds[id]) {
    const keys = clip.keys.map(([, p], i) => [holds[id][i], p])
    if (id !== 'tinker') return { ...clip, keys, render: paint }
    return {
      ...clip,
      keys,
      render(p, i) {
        // Preserve the folded knee, bag and cuffs. Only the two dangling
        // boots swing, each from its own cuff, with a little follow-through.
        const parts = paint(p)
        const lower = parts['Secondary motion']
        lower.fill(-1)
        for (let y = 49; y <= 71; y++) {
          for (let x = 18; x <= 46; x++) {
            const raised = x >= (y < 57 ? 34 : 32)
            const start = raised ? 54 : 62
            const end = raised ? 60 : 69
            const arc = raised ? [1, 2, 1, 0, -2, -3, -2, 0] : [2, 0, -2, -4, -3, -1, 1, 3]
            const dx = round(arc[i] * max(0, min(1, (y - start) / (end - start))))
            dot(lower, x + dx, y + flight[i], src[64 * y + x])
          }
        }
        return parts
      }
    }
  }
  if (id === 'shere') return tiger(args)
  if (id === 'bunyan') return lumberjack(args)
  if (paws[id]) return animal(args)
  if (id === 'pigs') return push(args)
  if (robes[id]) return covered(args)
  if (id === 'toothfairy')
    return {
      ...clip,
      render(p, i) {
        const parts = paint(p)
        if (i === 2 || i === 5) dot(parts.Underpainting, 14, i === 2 ? 40 : 41, 8)
        return parts
      }
    }
  if (air[id])
    return {
      ...clip,
      render(p, i) {
        const render =
          id === 'pegasus'
            ? makePainter({ ...rig, keep: (x, y) => (x <= 11 && y >= 61) || rig.keep(x, y) }, src, palette)
            : paint
        const parts = render(id === 'baba' || id === 'buddha' ? { ...p, y: 0, step: undefined } : p)
        if (id === 'pegasus') {
          // Move the tail tip with the rump instead of the hock.
          if (i === 5) for (let k = 0; k <= 4; k++) dot(parts.Underpainting, 15 + k, 38 - round(k / 2), 2)
        }
        return shift(parts, air[id][i])
      }
    }
  return { ...clip, render: paint }
}

// Each paw keeps its own toe row. A strip runs from the shoulder or hock
// to the sole, with timing offsets around the eight poses. The two horse
// forelegs use different reaches as the rider settles into the saddle.
// left, right, cut row, phase, travel, clearance, ankle correction, lift at rest
const paws = {
  cerberus: [
    [14, 21, 58, 4, 3, 3, 1],
    [0, 13, 58, 0, 6, 4, 4],
    [37, 60, 58, 2, 6, 4, -4],
    [22, 36, 58, 6, 5, 5, 3]
  ],
  wolf: [
    [12, 20, 60, 4, 4, 4, -1],
    [0, 11, 60, 0, 5, 4, 4],
    [32, 60, 60, 2, 5, 4, -4],
    [21, 31, 60, 6, 5, 4, 3]
  ],
  cheshire: [
    [15, 36, 66, 0, 3, 2, 1],
    [37, 58, 66, 4, 3, 2, -1]
  ],
  tortoise: [
    [25, 37, 66, 4, 2, 2, 0],
    [8, 21, 67, 0, 2, 2, 1],
    [44, 60, 65, 2, 3, 3, -1]
  ],
  mowgli: [
    [4, 11, 64, 0, 3, 3, 2],
    [18, 26, 63, 4, 4, 3, -3],
    [30, 38, 64, 2, 2, 2, 0],
    [39, 43, 64, 2, 2, 2, 0],
    [44, 48, 64, 6, 2, 2, 0],
    [49, 61, 64, 4, 3, 2, -2]
  ],
  horseman: [
    [16, 31, 58, 4, 6, 5, 0],
    [0, 15, 58, 0, 7, 5, 5],
    [35, 49, 58, 2, 6, 5, 0],
    [50, 63, 58, 6, 6, 4, -1]
  ],
  alexander: [
    [11, 20, 59, 0, 6, 4, 2],
    [21, 32, 59, 4, 6, 5, -2],
    [42, 54, 49, 2, 7, 7, -3],
    [55, 63, 49, 6, 6, 6, -3]
  ]
}
function animal({ id, rig, src, palette, clip }) {
  const partsRig = { ...rig, legs: [72, 32, 63] }
  if (id !== 'cerberus') partsRig.extra = null
  const paint = makePainter(partsRig, src, palette)
  const masks = paws[id].map(([l, r, start, phase, stride, lift, correct]) => {
    const rows = []
    for (let y = start; y <= 71; y++) {
      const row = []
      const divide = round(18 - (y - 58) * 0.72)
      const first = id === 'horseman' && l === 16 ? divide : l
      const last = id === 'horseman' && r === 15 ? divide - 1 : r
      for (let x = first; x <= last; x++) {
        const c = src[y * 64 + x]
        if (c >= 0) row.push([x, c])
      }
      if (row.length) rows.push(row)
    }
    return { rows, start, phase, stride, lift, correct }
  })
  return {
    ...clip,
    render(p, i) {
      const parts = paint(p)
      const body = parts['Head, neck and chest']
      if (id === 'tortoise') for (let x = 5; x <= 8; x++) body[at(x, 66 + p.y)] = -1
      if (id === 'horseman' && i === 5) dot(body, 2, 45, 0)
      const layers = {}
      for (let [j, m] of masks.entries()) {
        const { rows, start, phase, stride, lift, correct } = m
        const out = blank()
        const t = (i + phase) % 8
        const bottom = 71 - round([0, 0, 0, 0, 0, 0.6, 1, 0.6][t] * lift)
        const end = correct + round(stride * [1, 0.5, 0, -0.5, -1, -0.8, -0.15, 0.6][t])
        const top = start + p.y
        for (let [k, row] of rows.entries()) for (let [x] of row) body[at(x, top + k)] = -1
        const base = rows.length - 1
        const shoe = min(3, base - 1, bottom - top - 1)
        for (let y = top; y <= bottom; y++) {
          const u = min(1, (y - top) / max(1, bottom - top - shoe))
          // The rearing horse has only one row of dark fetlock above
          // the gold hoof. Extend the leg above it and stamp the hoof once.
          const from =
            y >= bottom - shoe
              ? base + y - bottom
              : id === 'alexander' && j >= 2
                ? Math.round(Math.max(0, base - shoe - 1) * u)
                : round((base - shoe) * u)
          const flex = round(
            Math.sin(Math.PI * u) * (id === 'alexander' && j >= 2 ? 5 : t >= 5 ? (j < 2 ? 2 : -2) : 0)
          )
          for (const [x, c] of rows[from] || []) dot(out, x + round(end * u) + flex, y, c)
        }
        connect(out)
        layers['Stride ' + (j + 1)] = out
      }
      return { ...layers, ...parts }
    }
  }
}
// The mason has one boot completely hidden by the bricks. Show it
// bracing in the gap behind the heel before his weight changes sides.
function push({ clip, paint, src }) {
  return {
    ...clip,
    render(p, i) {
      const parts = paint(p)
      clothing('pigs', src, parts, p)
      const leg = parts['Near leg']
      leg.fill(-1)
      for (let j = 0; j < 2; j++) {
        const out = parts[legName[j]]
        const [x, h] = path([12, 5, 3, 0, 0, 0, 0, 0], (i + 4 * j) % 8)
        const start = 59 + p.y,
          end = 71 - h
        for (let y = start; y <= end; y++) {
          const t = min(1, (y - start) / (end - start - 3))
          const v = y >= end - 3 ? 70 + y - end : mix(59, 67, t)
          for (let u = 7; u <= 16; u++) dot(out, u + round((x - 12) * t), y, src[64 * v + u])
        }
      }
      return parts
    }
  }
}
