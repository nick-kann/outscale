// Source-grid masks for details that straddle the walking leg cuts.
// Each triple gives a scanline and its inclusive left and right edges.
// Follow the edges between measurements instead of sampling the neighbouring
// hand, scabbard or coat when the ankle crosses the hip.
import { W } from './paint.mjs'

function edges(points, y) {
  if (y < points[0] || y > points.at(-3)) return
  let n = 0
  while (points[n] < y) n += 3
  const t = n ? (y - points[n - 3]) / (points[n] - points[n - 3]) : 1
  const edge = (i) => (n ? Math.round(points[n + i - 3] * (1 - t) + points[n + i] * t) : points[i])
  return [edge(1), edge(2)]
}

const sections = {
  beowulf: [
    [56, 19, 27, 60, 17, 27, 64, 16, 22],
    [54, 45, 54, 60, 45, 54, 65, 46, 55]
  ],
  minotaur: [
    [54, 10, 16, 58, 7, 18, 63, 4, 13],
    [51, 38, 48, 56, 36, 47, 61, 38, 46]
  ],
  wukong: [
    [52, 14, 23, 57, 12, 20, 62, 10, 17],
    [52, 37, 47, 56, 34, 45, 61, 35, 43]
  ],
  holmes: [
    [55, 13, 17, 58, 12, 17, 63, 10, 16],
    [54, 38, 47, 64, 39, 50]
  ],
  piper: [null, [42, 44, 50, 46, 46, 51, 50, 47, 52]],
  blackbeard: [
    [56, 14, 24, 62, 12, 21],
    [56, 35, 44, 62, 34, 45]
  ],
  billy: [[46, 16, 24, 52, 11, 20, 57, 10, 18], null],
  lupin: [[46, 25, 33, 53, 21, 30, 59, 15, 22], null],
  jekyll: [[45, 21, 27, 51, 20, 26, 57, 15, 22], null],
  joan: [
    [48, 20, 27, 57, 15, 22, 65, 12, 19],
    [49, 40, 47, 55, 43, 50, 65, 46, 52]
  ],
  helsing: [[48, 27, 33, 54, 24, 29, 61, 20, 26], null],
  tin: [[45, 26, 34, 54, 20, 29, 59, 17, 25], null],
  hook: [[57, 16, 21, 63, 14, 18], null],
  aladdin: [
    [58, 11, 19, 63, 10, 16],
    [55, 28, 37, 62, 27, 35]
  ],
  medusa: [
    [55, 39, 46, 63, 42, 49, 71, 44, 56],
    [53, 39, 46, 63, 42, 49, 71, 44, 56]
  ],
  dracula: [[48, 22, 31, 56, 17, 24, 65, 13, 20], null],
  zeus: [
    [54, 15, 23, 60, 10, 19, 65, 8, 13],
    [51, 46, 54, 56, 46, 55, 61, 47, 55]
  ],
  poseidon: [
    [57, 13, 20, 62, 10, 15, 66, 9, 14],
    [49, 40, 51, 56, 40, 49, 65, 41, 48]
  ],
  ra: [
    [56, 22, 28, 64, 20, 26],
    [56, 41, 47, 64, 42, 48]
  ],
  leonardo: [
    [62, 9, 16, 66, 9, 13],
    [55, 30, 37, 60, 29, 36, 65, 30, 34]
  ],
  invisible: [[53, 15, 21, 58, 12, 21, 63, 8, 16], null],
  santa: [
    [57, 19, 25, 62, 20, 25],
    [54, 38, 48, 60, 39, 43]
  ],
  cyclops: [
    [54, 15, 22, 59, 9, 20, 65, 5, 14],
    [53, 39, 51, 58, 39, 49, 65, 40, 48]
  ],
  michael: [
    [55, 19, 24, 60, 16, 22, 65, 13, 18],
    [53, 44, 49, 61, 44, 51, 65, 45, 51]
  ]
}

function row(src, y, l, r) {
  const result = []
  for (let x = l; x <= r; x++) {
    const c = src[64 * y + x]
    if (c >= 0) result.push([x, c])
  }
  return result
}
export function fabric(id, src, legs) {
  for (let j = 0; j < 2; j++) {
    const mask = sections[id]?.[j]
    if (!mask) continue
    const rows = legs[j]
    for (let y = mask[0]; y <= mask.at(-3); y++) {
      const ink = row(src, y, ...edges(mask, y))
      if (ink.length) rows[y] = ink
    }
    if (id === 'lupin' && !j) {
      for (let y = 45; y <= 60; y++) rows[y] = rows[y].map(([x, c]) => [x, c === 4 || c === 1 ? 0 : c])
    }
    if (id === 'helsing' && !j) {
      for (let y = 49; y <= 60; y++)
        rows[y] = row(src, Math.max(55, y), 20, 27).map(([x, c]) => [x, c === 1 ? 1 : 0])
    }
    if (id === 'jekyll' && !j)
      for (let y = 45; y <= 56; y++) rows[y] = rows[y].map(([x, c]) => [x, c === 3 ? 3 : 0])
    if (id === 'michael') for (let y = 55; y <= 62; y++) rows[y] = row(src, y, ...(j ? [44, 51] : [16, 23]))
    if (id === 'blackbeard') for (let y = 57; y < 63; y++) rows[y] = row(src, y, ...(j ? [36, 45] : [13, 22]))
    if (id === 'holmes' && !j) for (let y = 55; y <= 57; y++) rows[y] = rows[59]
    // Follow the horizontal stocking's red shading down to the shoe.
    if (id === 'piper') {
      for (let y = 51; y <= 66; y++) {
        const v = 42 + Math.round(((y - 51) * 8) / 15)
        rows[y] = row(src, v, ...edges(mask, v))
      }
    }
    // Keep the sandal facing right. The source shows only a sliver of
    // the back ankle through the train, so continue its gold lacing.
    if (id === 'medusa' && !j) {
      for (let y = 55; y <= 66; y++) rows[y] = rows[y].map(([x, c]) => [x - 35, c])
      for (let y = 67; y <= 71; y++) rows[y] = row(src, y, 9, 15).map(([x, c]) => [x + 2, c])
    }
    if (id === 'leonardo') {
      // The back calf is in shadow, but its breeches still catch the same
      // cream highlights as the knee emerging under the coat.
      if (!j) for (let y = 54; y <= 64; y++) rows[y] = y < 60 ? row(src, 56, 30, 36) : row(src, 61, 30, 35)
      else for (let y = 54; y <= 56; y++) rows[y] = row(src, 56, 30, 36)
    }
    if (id === 'santa')
      for (let y = 55; y <= 66; y++) rows[y] = row(src, j ? 55 : 58, ...(j ? [37, 47] : [18, 28]))
    if (id === 'aladdin' && !j) for (let y = 52; y <= 57; y++) rows[y] = rows[59]
    if (id === 'poseidon' && !j) for (let y = 49; y <= 56; y++) rows[y] = rows[58]
    if (id === 'zeus' && !j) for (let y = 50; y <= 53; y++) rows[y] = rows[55]
  }
}

// Body-attached surfaces that used to be cut away with the upper leg.
const panels = {
  musashi: [[54, 16, 45, 58, 17, 44, 61, 21, 40]],
  beowulf: [[52, 22, 44, 54, 25, 43, 58, 29, 39]],
  minotaur: [[49, 18, 34, 54, 16, 33, 59, 21, 29, 62, 25, 29]],
  holmes: [[54, 17, 31, 59, 19, 31, 63, 26, 30]],
  blackbeard: [[54, 12, 51, 56, 19, 47, 57, 24, 34, 63, 26, 31]],
  billy: [[42, 10, 15, 48, 9, 14, 53, 9, 13]],
  lupin: [[44, 20, 25, 51, 16, 21, 58, 14, 19, 60, 15, 18]],
  jekyll: [[42, 15, 22, 46, 14, 22, 51, 14, 20]],
  helsing: [
    [47, 17, 27, 56, 15, 23, 61, 14, 17],
    [48, 29, 34, 56, 31, 34, 58, 32, 33]
  ],
  tin: [[41, 12, 21, 49, 12, 21]],
  hook: [
    [56, 3, 33, 58, 5, 27, 61, 21, 26],
    [58, 12, 16, 60, 14, 16]
  ],
  aladdin: [[50, 9, 26, 57, 12, 26, 60, 16, 22]],
  medusa: [[52, 1, 37, 61, 1, 32, 64, 16, 32, 69, 16, 35]],
  dracula: [
    [44, 8, 20, 53, 8, 16, 62, 9, 11, 65, 10, 10],
    [47, 28, 44, 55, 25, 42, 63, 24, 35]
  ],
  zeus: [
    [43, 0, 45, 49, 0, 44, 53, 0, 23, 56, 0, 11],
    [49, 24, 45, 58, 24, 38, 64, 21, 27]
  ],
  ra: [[51, 28, 45, 56, 27, 43, 61, 28, 39, 64, 31, 34]],
  leonardo: [[51, 12, 30, 60, 15, 29, 64, 16, 24]],
  invisible: [
    [43, 0, 31, 49, 0, 29, 54, 0, 7, 58, 1, 5],
    [48, 13, 31, 54, 21, 31, 61, 27, 29]
  ],
  michael: [[49, 6, 21, 55, 4, 17, 60, 6, 14, 62, 8, 12]],
  pigs: [[58, 14, 25, 61, 14, 23, 64, 16, 20]],
  cyclops: [[48, 21, 36, 54, 22, 38, 60, 22, 35, 63, 24, 32, 67, 27, 28]],

  poseidon: [[45, 33, 39, 55, 29, 38, 62, 26, 34]]
}
const at = (x, y) => (24 + y) * W + x + 24
function patch(layer, src, mask, dx, dy) {
  for (let y = mask[0]; y <= mask.at(-3); y++) {
    const [l, r] = edges(mask, y)
    for (let x = l; x <= r; x++) {
      const c = src[64 * y + x]
      if (c >= 0 && y + dy <= 71) layer[at(x + dx, y + dy)] = c
    }
  }
}
export function clothing(id, src, parts, p) {
  const dy = p.y
  const core = parts['Head, neck and chest']
  if (id === 'hermes') for (let y = 41; y <= 49; y++) for (let x = 35; x <= 49; x++) core[at(x, y + dy)] = -1
  if (id === 'blackbeard')
    for (let y = 59; y <= 63; y++) for (let x = 24; x <= 34; x++) core[at(x, y + dy)] = -1
  if (id === 'santa') {
    // Continue the dark edging of the white coat hem across the exposed hip.
    for (let x = 34; x <= 54; x++) {
      const end = [55, 54, 54, 53, 52, 52, 51, 50, 50, 49, 49, 49, 49, 49, 49, 49, 50, 50, 51, 52, 52][x - 34]
      for (let y = end + 1; y <= 55; y++) core[at(x, y + dy)] = -1
      core[at(x, end + dy)] = src[64 * 50 + 42]
    }
  }
  if (id === 'poseidon') {
    for (let y = 56; y <= 66; y++)
      for (let x = 9; x <= 19; x++) {
        const c = core[at(x, y + dy)]
        if (c >= 0 && c === src[64 * y + x]) core[at(x, y + dy)] = -1
      }
  }
  if (id === 'michael') {
    patch(core, src, [52, 23, 38, 54, 22, 37, 56, 25, 36, 58, 26, 34, 62, 25, 27], 0, dy)
  }
  if (id === 'holmes') {
    // The original bent trouser leg projected beyond the checked coat.
    for (let y = 40; y < 56; y++)
      for (let x = 34 + Math.max(0, 43 - y); x <= 48; x++) core[at(x, y + dy)] = -1
    patch(core, src, [40, 29, 35, 43, 29, 34, 48, 30, 35, 56, 29, 33], 0, dy)
  }
  if (id === 'zeus') {
    for (let y = 53; y <= 64; y++) for (let x = 8; x <= 22; x++) core[at(x, y + dy)] = -1
    patch(core, src, [49, 0, 21, 54, 1, 18, 58, 3, 10], 0, dy)
  }
  if (id === 'joan') {
    // Clip the old exposed greave out of the trailing red panel.
    for (let y = 51; y <= 66; y++)
      for (let x = 14; x <= 26 - Math.round((y - 51) * 0.5); x++) {
        const atRest = core[at(x, y + dy)]
        if ([1, 2, 5, 7, 12].includes(atRest)) core[at(x, y + dy)] = -1
      }
    for (let y = 50; y <= 67; y++)
      for (let x = 17; x < 35; x++) {
        if (y < 60 && x >= 29) continue
        const a = at(x, y + dy)
        if (core[a] >= 0) parts['Behind figure'][a] = core[a]
        core[a] = -1
      }
    // The staff was hidden by the greave in the source. Continue the
    // three-pixel shaft under the moving legs between the exposed ends.
    for (let y = 45 + dy; y <= 64 + dy; y++) {
      const left = Math.round(44 - (y - dy - 45) / 5) + (p.gx || 0)
      for (let x = left; x < left + 3; x++) parts['Behind figure'][at(x, y)] = src[64 * 64 + 40 + x - left]
    }
  }
  const behind = parts['Behind figure']
  const layer = ['dracula', 'blackbeard', 'lupin', 'helsing', 'michael'].includes(id) ? behind : core
  for (const mask of panels[id] || []) patch(layer, src, mask, 0, dy)
}

// Stamp the distinctive details after the bend so they keep their area
// on contact. Orient the sideways cuffs and icing across the new ankle.
export function trimLeg(id, j, src, out, [foot, lift, bend], dy) {
  const bottom = 71 - lift
  const knee = Math.round(0.7 * bend + 0.3 * foot)
  if (id === 'cyclops') {
    if (j) patch(out, src, [53, 41, 49, 56, 39, 50, 60, 42, 48], bend - 45, dy + 1 - Math.round(lift * 0.5))
    else patch(out, src, [56, 14, 21, 59, 11, 21, 62, 9, 16], bend - 16, dy - Math.round(lift * 0.5))
  }
  if (id === 'blackbeard') {
    // The lining is on its own layer. Only leather remains on the leg.
    for (let y = 54; y <= 63; y++) for (let x = 10; x < 52; x++) if (out[at(x, y)] === 6) out[at(x, y)] = 4
  }
  if (id === 'helsing') {
    for (let y = 45; y <= Math.min(63, bottom - 4); y++)
      for (let x = 10; x < 52; x++) if (out[at(x, y)] > 1) out[at(x, y)] = 0
  }
  if (id === 'musashi') {
    if (j)
      patch(
        out,
        src,
        [52, 36, 44, 57, 34, 45, 63, 35, 47, 66, 38, 44],
        bend - 40,
        dy - 2 - Math.round(lift * 0.7)
      )
    else
      patch(
        out,
        src,
        [54, 11, 22, 59, 8, 20, 63, 7, 19, 65, 12, 20],
        bend - 15,
        Math.min(bottom - 69, dy + 1 - Math.round(lift * 0.7))
      )
  }
  if (id === 'beowulf') {
    if (j) patch(out, src, [54, 47, 51, 57, 45, 53, 60, 46, 53], bend - 49, dy + 1 - Math.round(lift * 0.5))
    else patch(out, src, [57, 21, 25, 59, 19, 27, 62, 22, 26], bend - 23, dy - Math.round(lift * 0.5))
  }
  if (id === 'mulan' && !j)
    patch(
      out,
      src,
      [55, 12, 20, 57, 11, 22, 60, 8, 20, 62, 12, 19, 63, 15, 18],
      bend - 16,
      dy - 2 - Math.round(lift * 0.36)
    )
  if (id === 'blackbeard') {
    if (j) patch(out, src, [57, 38, 43, 60, 36, 45, 62, 36, 42], knee - 40, dy + 1 - Math.round(lift * 0.5))
    else patch(out, src, [57, 16, 20, 60, 13, 22, 62, 16, 21], knee - 18, dy + 1 - Math.round(lift * 0.5))
  }
  if (id === 'minotaur') {
    if (j)
      patch(
        out,
        src,
        [49, 39, 46, 52, 37, 46, 55, 37, 45, 58, 38, 44],
        bend - 41,
        dy + 2 - Math.round(lift * 0.5)
      )
    else patch(out, src, [55, 11, 16, 58, 8, 18, 61, 8, 15], bend - 13, dy - Math.round(lift * 0.4))
  }
  if (id === 'zeus') {
    if (j) patch(out, src, [52, 47, 51, 55, 45, 53, 59, 48, 54], bend - 49, dy + 1 - Math.round(lift * 0.6))
    else patch(out, src, [54, 17, 21, 57, 13, 23, 60, 10, 17], bend - 17, dy - Math.round(lift * 0.55))
  }
  if (id === 'poseidon' && j)
    patch(out, src, [48, 41, 46, 52, 40, 48, 57, 41, 47], bend - 44, dy + 2 - Math.round(lift * 0.55))
  if (id === 'wukong') {
    if (j)
      patch(
        out,
        src,
        [50, 39, 43, 54, 36, 45, 57, 34, 44, 60, 35, 43],
        bend - 40,
        dy + 2 - Math.round(lift * 0.45)
      )
    else
      patch(
        out,
        src,
        [53, 17, 21, 58, 12, 20, 61, 12, 18, 62, 12, 16],
        bend - 16,
        dy - Math.round(lift * 0.45)
      )
  }
  if (id === 'hermes') {
    const ankle = Math.round(foot * 0.67 + bend * 0.33)

    if (j) patch(out, src, [51, 32, 32, 54, 32, 36, 56, 33, 37, 57, 34, 36], ankle - 36, bottom - 62)
    else patch(out, src, [57, 3, 3, 61, 2, 6, 63, 3, 6, 64, 3, 5], ankle - 6, bottom - 71)
  }
  if (id === 'leonardo') {
    for (let y = 55; y <= Math.min(66, bottom - 4); y++)
      for (let x = 8; x <= 45; x++) if (out[at(x, y)] === 3) out[at(x, y)] = 7
  }
  if (id === 'gingerbread') {
    if (j) patch(out, src, [63, 40, 44, 64, 37, 44, 66, 37, 45], foot - 41, bottom - 71)
    else
      for (let i = 0; i < 6; i++)
        for (let u = 0; u < 3; u++) {
          const c = src[(57 + i) * 64 + 17 + u]
          if (c >= 0) out[at(foot + i - 3, bottom - 7 + u)] = c
        }
  }
  if (id === 'santa') {
    // Keep the trouser seam and the fur outlines on both sides.
    for (let y = 52; y <= bottom - 5; y++) {
      let l = 0,
        r = 63
      while (l < 64 && out[at(l, y)] < 0) l++
      while (r >= 0 && out[at(r, y)] < 0) r--
      if (l < r) {
        out[at(l, y)] = 0
        out[at(r, y)] = 0
        out[at(l + 1, y)] = 3
      }
    }
    // The back cuff faces left in the running source. Turn its white fur
    // and grey underfold together. The forward cuff rises diagonally.
    for (let u = -5; u <= 5; u++)
      for (let v = -3; v <= 2; v++) {
        const x = j ? 48 + u : 16 - v
        const y = j ? 59 + v - Math.round(u * 0.77) : 59 + u
        const c = src[y * 64 + x]
        if (c >= 0)
          out[at(Math.round(0.8 * foot + 0.2 * bend) + u, bottom - 7 + v)] = Math.abs(u) === 5 ? 0 : c
      }
  }
  if (id === 'michael') {
    if (j) patch(out, src, [54, 45, 49, 57, 44, 50, 60, 44, 50], knee - 47, dy + 1 - Math.round(lift * 0.45))
    else
      patch(
        out,
        src,
        [55, 20, 26, 57, 18, 24, 60, 16, 22, 63, 15, 20],
        knee - 21,
        dy - 1 - Math.round(lift * 0.45)
      )
  }
}

// Lower source contours of the robes, excluding the shoes. Keep the
// embroidery and scallops intact and take up the lift in the long folds.
const hems = {
  nightingale: [70, [10, 65, 16, 68, 23, 70, 29, 69, 35, 70, 40, 67, 45, 65, 52, 64]],
  hades: [71, [14, 71, 21, 71, 26, 70, 36, 70, 43, 70, 48, 67, 54, 67, 63, 63]],
  merlin: [65, [10, 65, 11, 65, 22, 67, 26, 68, 31, 67, 37, 65, 48, 65]],
  midas: [67, [16, 70, 21, 67, 28, 67, 34, 67, 40, 65, 47, 64]],
  odin: [67, [15, 71, 19, 68, 23, 64, 27, 65, 35, 69, 40, 67, 44, 60, 48, 58, 63, 57]],
  athena: [71, [10, 70, 20, 71, 36, 71, 52, 71]],
  suntzu: [70, [18, 71, 27, 71, 34, 69, 39, 70, 46, 65, 52, 67]]
}
export function liftHem(id, folds, trim, top, dy, wave) {
  const [sourceBase, outline] = hems[id]
  for (let x = -4; x < 68; x++) {
    const edge = outline.findIndex((c, k) => k % 2 === 0 && c >= x)
    const last = edge < 0 ? sourceBase : outline[edge + 1]
    const lift =
      sourceBase -
      (id === 'suntzu' ? 66 : 64) +
      Math.abs(wave) +
      Math.round(1.3 * Math.sin((x + 2 * wave) / 6))
    const base = last - lift + dy + (id === 'athena' ? Math.round(1.8 * Math.sin((x - wave) / 4)) : 0)
    const fromTop = Math.max(54, top - 1) + dy
    if ((id === 'suntzu' && x >= 52) || (id === 'nightingale' && x >= 51)) continue
    for (let y = top - 1; y < fromTop; y++) trim[at(x, y)] = folds[at(x, y)]
    for (let y = fromTop; y <= base; y++) {
      // A narrow boot opening may reach into the folds above the hem.
      const t = Math.max(0, Math.min(1, (y - fromTop) / Math.max(1, base - fromTop - 4)))
      const from = Math.min(71, y + Math.round(t * (last - base)))
      const c = folds[at(x, from)]
      if (c >= 0) trim[at(x, y)] = c
    }
  }
}
export function gaiter(id, j, src, out, x, bottom) {
  if (id === 'hades' || id === 'nightingale') {
    const row = id === 'hades' ? (j ? '01570' : '01350') : j ? '01210' : '01130'
    for (let y = bottom - 11; y <= bottom - 4; y++) {
      const start = at(x - 10, y)
      const edge = out.subarray(start, start + 21).findIndex((c) => c >= 0)
      if (edge < 0) continue
      for (let k = 0; k < row.length; k++) out[start + edge + k] = +row[k]
    }
    return
  }
  const cuffs = {
    merlin: [
      [14, 18, 66],
      [38, 43, 66]
    ],
    odin: [
      [21, 25, 65],
      [43, 47, 63]
    ],
    midas: [
      [18, 22, 68],
      [36, 40, 67]
    ],
    suntzu: [
      [14, 18, 69],
      [42, 46, 68]
    ]
  }
  const source = cuffs[id]?.[j]
  if (!source) return
  for (let v = bottom - 8; v <= bottom - 4; v++) {
    const y = source[2] + Math.min(v - bottom + 8, 1)
    for (let u = 0; u < 5; u++) {
      const c = src[64 * y + source[0] + u]
      if (c >= 0) out[at(x - 2 + u, v)] = c
    }
  }
}
