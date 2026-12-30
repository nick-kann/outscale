// Offline upper-body articulation. Use the same inverse map at both sides
// of a seam. The boot, hips and lower coat stay on their own tracks.
import { blank, W, H } from './paint.mjs'
const { round, min, max, cos, sin, tan, PI } = Math
export const pos = (x, y) => (24 + y) * W + x + 24
export function put(out, x, y, c) {
  if (c >= 0 && x >= -23 && x <= 86 && y >= -23 && y <= 71) out[pos(x, y)] = c
}
export function each(cel, fn) {
  cel.forEach((c, i) => {
    if (c >= 0) fn((i % W) - 24, Math.floor(i / W) - 24, c)
  })
}

// A hinge at the base of the ribcage. Taper the turn through the
// abdomen. Both shoulders follow. The wrist angle is keyed independently.
export function incline(parts, { pivot = 32, base = 48, degrees, reach = 10, exclude = () => false }) {
  if (!degrees) return parts
  const remap = new Int32Array(W * H).fill(-1)
  const angle = (degrees * PI) / 180
  // Inverse three-shear rotation with a soft vertical hinge at the belt.
  // Limit each column's rise so a wrist can't cut the robe away from the hips.
  const skew = Math.tan(angle / 2)
  for (let y = -23; y < base; y++)
    for (let x = -23; x <= 86; x++) {
      const a = round((y - base) * skew)
      const col = x + a
      const lift = (col - pivot) * sin(angle)
      const dy = lift > 0 ? lift * min(1, (base - y) / reach) : lift * min(1, (base - y) / (reach - lift))
      const v = y - round(dy)
      const u = col + round((v - base) * skew)
      if (u >= -23 && u <= 86 && v >= -23 && v < base) remap[pos(x, y)] = pos(u, v)
    }
  for (const [name, cel] of Object.entries(parts)) {
    if (exclude(name) || !cel.some((c) => c >= 0)) continue
    const out = cel.slice()
    for (let i = 0; i < pos(-24, base); i++) out[i] = remap[i] < 0 ? -1 : cel[remap[i]]
    parts[name] = out
  }
  return parts
}

// Rotate a free limb, rigid object or wing about a joint. Fit its lowest
// contact to the terrain before resampling, so the floor cannot squash it.
export function place(cel, x, y, u, v, deg, land = false) {
  const rad = (deg * PI) / 180,
    s = sin(rad),
    c = cos(rad)
  const out = blank()
  if (land) {
    let bottom = -99
    each(cel, (a, b) => {
      bottom = max(bottom, round((a - x) * s + (b - y) * c))
    })
    v = 71 - bottom
  }
  for (let j = -23; j <= 71; j++)
    for (let i = -23; i <= 86; i++) {
      const a = x + round((i - u) * c + (j - v) * s)
      const b = y + round((j - v) * c - (i - u) * s)
      if (a >= -23 && a <= 86 && b >= -23 && b <= 71) out[pos(i, j)] = cel[pos(a, b)]
    }
  return out
}

// Three integer shears are reversible. No source pixels compete for
// the same destination when the forearm or blade changes direction.
export function turn(src, x, y, u, v, angle) {
  const n = round(angle / 90),
    a = ((angle - n * 90) * PI) / 180
  const skew = tan(a / 2),
    rise = sin(a)
  const dst = blank()
  each(src, (sx, sy, c) => {
    let px = sx - x,
      py = sy - y
    for (let i = 0; i < ((n % 4) + 4) % 4; i++) [px, py] = [-py, px]
    px -= round(skew * py)
    py += round(rise * px)
    px -= round(skew * py)
    put(dst, u + px, v + py, c)
  })
  return dst
}
