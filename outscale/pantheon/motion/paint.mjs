// Pixel parts are kept on the source grid. Work is offline. The player
// never evaluates poses or cuts masks.
const { min, max, round, abs, sign, sin, tan, PI } = Math
export const flight = [-1, -2, -4, -5, -4, -3, -2, -1]
export const W = 112,
  H = 96
export const blank = () => new Int8Array(W * H).fill(-1)
const at = (x, y) => (y + 24) * W + x + 24
const clamp = (f) => min(1, max(0, f))
const mix = (a, b, t) => a + (b - a) * clamp(t)
function edgeAt(edge, y) {
  if (typeof edge === 'number') return edge
  for (let i = 2; i < edge.length; i += 2)
    if (y <= edge[i + 1]) return round(mix(edge[i - 2], edge[i], (y - edge[i - 1]) / (edge[i + 1] - edge[i - 1])))
  return edge.at(-2)
}
function inside(part, x, y) {
  if (!part) return false
  if (part.test) return part.test(x, y)
  const { side, edge } = part
  return (
    y >= edge[1] &&
    y <= edge.at(-1) &&
    side * (x - edgeAt(edge, y)) >= 0 &&
    (part.limit === undefined || side * (x - edgeAt(part.limit, y)) <= 0)
  )
}
function dot(layer, x, y, color) {
  if (x < -23 || x > 86 || y < -23) throw Error('Outside margin ' + [x, y])
  layer[at(x, min(71, y))] = color
}
export function flatten(parts) {
  const dest = blank()
  for (const part of Object.values(parts)) for (let i = 0; i < part.length; i++) if (part[i] >= 0) dest[i] = part[i]
  return dest
}

function cut(r, src) {
  const [top, split, , left = 0, right = 63] = r.legs
  const masks = { core: [], arm: [], trail: [], left: [], right: [], fixed: [], extra: [] }
  for (let i = 0; i < src.length; i++) {
    if (src[i] < 0) continue
    const x = i % 64,
      y = i >> 6
    let name = 'core'
    if (r.fixed?.(x, y)) name = 'fixed'
    else if (inside(r.arm, x, y)) name = 'arm'
    else if (inside(r.trail, x, y)) name = 'trail'
    else if (r.extra?.test(x, y)) name = 'extra'
    else if (!r.keep?.(x, y, src[i]) && y >= top && x >= edgeAt(left, y) && x <= edgeAt(right, y))
      name = x < edgeAt(split, y) ? 'left' : 'right'
    masks[name].push([x, y, src[i]])
  }
  return masks
}

// Rotate only the prop and its holding hand. Sample the original ink from
// each destination pixel so a raised hand never shreds the weapon.
function joint(j, dx, dy, angle) {
  const { x: sx, y: sy } = j
  const a = (angle * PI) / 180,
    s = sin(a),
    c = Math.cos(a)
  const warp = (x, y) => [
    sx + dx + round((x - sx) * c - (y - sy) * s),
    sy + dy + round((x - sx) * s + (y - sy) * c)
  ]
  warp.back = (x, y) => {
    const X = x - sx - dx,
      Y = y - sy - dy
    return [sx + round(X * c + Y * s), sy + round(-X * s + Y * c)]
  }
  return warp
}
function stamp(out, mask, warp, p) {
  const pixels = new Int8Array(64 * 72).fill(-1)
  for (const [x, y, c] of mask) pixels[x + y * 64] = c
  for (let y = -23; y <= 71; y++)
    for (let x = -23; x <= 86; x++) {
      const [u, v] = warp.back(x - p.x, y - p.y)
      if (u >= 0 && v >= 0 && u < 64 && v < 72 && pixels[u + v * 64] >= 0) dot(out, x, y, pixels[u + v * 64])
    }
}

// Reuse each row's original outline, highlights and boot. The contact boot
// travels along the baseline while the other foot lifts at the heel.
function walkLeg(r, name, pixels, p, out) {
  const [top, , knee] = r.legs
  const hip = r.highStep && name === 'left' && r.legs[0] === 41 ? 52 : top
  const far = name === 'right'
  const stance = far ? 1 : -1
  if (r.free && !far) {
    const [x, y] = r.free
    stamp(
      out,
      pixels,
      joint({ x, y }, 0, 0, p.step == null ? (p.fall ? -12 : 0) : [2, -6, -12, -5, 2, 9, 13, 7][p.step]),
      p
    )
    return
  }
  if (r.airLeg && !far) {
    const pos = r.legs[1] - 3
    stamp(
      out,
      pixels,
      joint({ x: pos, y: hip }, 0, 0, p.step == null ? 0 : [8, 3, -4, -9, -15, -6, 3, 8][p.step]),
      p
    )
    return
  }
  if (r.highStep && far) {
    if (r.kneePivot) {
      const [x, y] = r.kneePivot
      const bend = p.step == null ? 0 : [-12, -5, 2, 7, 10, 6, 0, -8][p.step]
      stamp(out, pixels, joint({ x, y }, 0, 0, bend), p)
      return
    }
    const angle = p.step == null ? (p.fall ? 16 : p.y * -2) : [-7, 3, 16, 25, 29, 26, 17, 4][p.step]
    stamp(out, pixels, joint({ x: 38, y: 41 }, 0, 0, angle), p)
    return
  }
  const index = p.step == null ? -1 : (p.step + (far ? 4 : 0)) % 8
  const [travel, up, bend] =
    index < 0
      ? [0, 0, 0]
      : [
          [1, 0, 0],
          [0.52, 0, 1],
          [0, 0, 1],
          [-0.54, 0, 0],
          [-1, 0, 0],
          [-0.86, 2, 1],
          [-0.13, 4, 4],
          [0.64, 2, 2]
        ][index]
  const reach = r.stride ?? min(7, round((72 - hip) * 0.32))
  const lift = r.plant === name || r.highStep || (r.airLeg && far) ? 0 : round(up * min(1, (72 - hip) / 17))
  const step =
    (far && p.fx >= 3 && p.fx <= 4 ? r.lunge || 0 : 0) +
    round(travel * reach - (index >= 0 ? stance * reach * 0.6 : 0))
  const sole = pixels.reduce((z, k) => max(z, k[1]), 0)
  const align = index < 0 || r.airLeg ? 0 : Math.min(3, 71 - sole)
  const toe = 71 - lift
  const start = hip + p.y
  const kneel = p.fall ? stance * round(p.y * 0.29) : 0
  const kneeX = round(mix(p.x, step, 0.44) + bend * min(1, reach / 6) + (p.fall ? (far ? 4 : -1) : p.y * 0.42))
  const end = step + kneel
  const ankle = 67
  const join = min(ankle - lift - 1, start + max(2, round(((knee - hip) * (toe - start)) / (71 - hip))))
  const rows = []
  for (const pixel of pixels) (rows[pixel[1]] ??= []).push(pixel)
  let previous
  for (let y = start; y <= toe; y++) {
    const upper = y <= join
    const u = upper ? (y - start) / max(1, join - start) : (y - join) / max(1, ankle - lift - join)
    const from =
      y >= ankle - lift ? y + lift - align : round(upper ? mix(hip, knee, u) : mix(knee, ankle - align, u))
    const dx = round(upper ? mix(p.x, kneeX, u) : mix(kneeX, end, u))
    // Preserve all contour segments at the knee as a deep stance folds.
    if (previous && from > previous.from + 1) {
      for (let i = previous.from + 1; i < from; i++) {
        const t = (i - previous.from) / (from - previous.from),
          shift = round(mix(previous.dx, dx, t))
        for (const [x, , c] of rows[i] || []) dot(out, x + shift, y - (t < 0.5 ? 1 : 0), c)
      }
    }
    const row = rows[from] || []
    // Catch a diagonal ankle's last outline pixel between two sampled rows.
    if (previous && row.length && previous.row.length && Math.abs(previous.dx - dx) > 0) {
      const prev = previous.row
      const a = prev.at(-1)[0] + previous.dx,
        b = row[0][0] + dx
      const c = row.at(-1)[0] + dx,
        d = prev[0][0] + previous.dx
      if (b > a + 1 && b <= a + 5) trace(out, a + 1, y, b, y, row[0][2])
      if (d > c + 1 && d <= c + 5) trace(out, c, y, d - 1, y, row.at(-1)[2])
    }
    for (const [x, , c] of row) dot(out, x + dx, y, c)
    previous = { from, dx, row }
  }
}

function trace(layer, x, y, u, v, c) {
  const steps = max(1, abs(x - u), abs(y - v))
  for (let k = 0; k <= steps; k++) dot(layer, round(mix(x, u, k / steps)), round(mix(y, v, k / steps)), c)
}
const shine = (layer, x, y, light, mid, r) => {
  for (let d = -r; d <= r; d++) {
    dot(layer, x, y + d, abs(d) < 2 ? light : mid)
    if (abs(d) < r) dot(layer, x + d, y, abs(d) < 2 ? light : mid)
  }
}
function accent(out, r, p, tip, colors) {
  let [x, y] = tip
  const [light, mid, dark] = colors
  if (p.glow === 2 && r.spark !== false) shine(out, x, y - 1, light, mid, 3)
  if (p.glow === 1 && r.spark) dot(out, x, y, light)
  if (!p.fx) return
  const n = p.fx
  if (r.music) {
    for (let k = 0; k < 2; k++) {
      if (n <= k) continue
      const tx = min(84, x + 3 + 4 * (n - k)),
        ty = y - 3 - n * 2 - k * 4
      trace(out, tx, ty, tx, ty + 4, light)
      trace(out, tx, ty, tx + 2, ty + 1, light)
      trace(out, tx - 2, ty + 4, tx, ty + 4, light)
      dot(out, tx - 1, ty + 5, mid)
    }
    return
  }
  const style = r.effect || r.style
  if (['cut', 'smash', 'sweep', 'claw'].includes(style) && [3, 4].includes(n)) {
    const { x: sx, y: sy } = r.arm
    const X = sx + p.x,
      Y = sy + p.y
    const rad = Math.hypot(x - X, y - Y) + 2
    const a = Math.atan2(y - Y, x - X)
    for (let i = 0; i < min(27, rad); i++) {
      const j = a - ((style === 'sweep' ? -1 : 1) * i) / rad
      const b = round(X + Math.cos(j) * rad),
        d = round(Y + Math.sin(j) * rad)
      if (d <= 71 && d >= -22 && b < 86 && b >= -22 && i < (n === 3 ? 26 : 14))
        dot(out, b, d, i < 4 ? light : i < 11 ? mid : dark)
    }
  }
  if (['aim', 'bow'].includes(style) && n >= 3) {
    const d = min(85, x + (n === 3 ? 6 : 16))
    if (n === 3) shine(out, x + 1, y, light, mid, 3)
    if (n < 5) trace(out, max(x + 2, d - 7), y, d, y, light)
  }
  if (['cast', 'staff', 'pulse', 'throw'].includes(style)) {
    const k = n < 3 ? 0 : (n - 3) * 8
    x = min(78, x + k)
    y -= n % 3
    if (n !== 5) shine(out, x, y, light, mid, [0, 2, 3, 4, 3][n])
    for (let t = 0; t < 6; t++) {
      const alpha = (t * PI) / 3 + n * 0.5
      const d = 2 + n
      dot(out, x + round(d * Math.cos(alpha)), y + round(d * sin(alpha)), t % 2 ? mid : light)
    }
  }
}

// Cover both sides of the cut using colors from the original seam. This is
// the exposed section of the sleeve, never the weapon's outer edge.
function cover(under, points, warp, mask, p, src) {
  for (const [x, y, c] of points) {
    if (mask.seam && !mask.seam(x, y)) continue
    for (const [i, j] of [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1]
    ]) {
      const px = x + i,
        py = y + j
      if (px < 0 || px > 63 || py < 0 || py > 71 || inside(mask, px, py)) continue
      const shade = src[py * 64 + px]
      if (shade < 0) continue
      const [u, v] = warp(x, y)
      const t = Math.hypot(u - x, v - y)
      if (t === 0 || t > 14 || Math.hypot(x - mask.x, y - mask.y) > (mask.socket || 11)) continue
      if (mask.fill !== undefined) {
        trace(under, x + p.x, y + p.y, u + p.x, v + p.y, mask.fill)
        continue
      }
      trace(under, px + p.x, py + p.y, u + p.x, v + p.y, t > 1 ? c : shade)
      if (t >= 2) trace(under, x + p.x, y + p.y, u + p.x, v + p.y, c)
    }
  }
}
export function makePainter(r, src, palette) {
  const m = cut(r, src)
  const lastHip = Math.min(12, 72 - r.legs[0] - 9)
  const colors = palette
    .map((c, i) => [i, (c >>> 24) * 0.3 + ((c >> 16) & 255) * 0.55 + ((c >> 8) & 255) * 0.15])
    .sort((a, b) => b[1] - a[1])
    .map(([i]) => i)
  const tones = [colors[0], colors[2], colors[Math.floor(colors.length / 2)]]
  return (pose) => {
    const p = { x: 0, y: 0, gx: 0, gy: 0, a: 0, s: 0, swing: 0, ...pose }
    if (p.fall && lastHip > 0) p.y = min(p.y, lastHip)
    if (p.fall === 3 && r.down) p.gy = r.down[1] + 1
    if (r.flying) {
      if (p.step != null) p.y = flight[p.step]
      else p.y = min(0, p.y) - (p.fall ? 0 : p.fx ? 1 : 0)
    }
    if (r.tune) r.tune(p)
    const { x, y } = p
    const parts = {}
    const layer = (name) => (parts[name] = blank())
    const behind = layer('Behind figure')
    const extra = layer('Secondary motion')
    const under = layer('Underpainting'),
      trail = layer('Trailing detail')
    const far = layer('Far leg'),
      near = layer('Near leg')
    const core = layer('Head, neck and chest'),
      arm = layer('Hand and weapon')
    const fixed = layer('Ground detail'),
      effects = layer('Accents')
    const swing = joint(r.arm, p.gx, p.gy, p.a)
    const wave = r.trail
    const drag = r.wave
      ? joint(wave, ...r.wave(p))
      : r.rear
        ? joint(wave, 0, 0, p.fall ? r.rear[1] : round((p.s + p.swing * 0.75) * r.rear[0]))
        : (u, v) => {
            const f = clamp((wave.x - u) / (wave.x - wave.u || 1))
            return [u, v + round((p.s + p.swing * 0.48) * f)]
          }
    if (r.prepaint) r.prepaint({ under, swing, p, dot, trace })
    if (wave) cover(under, m.trail, drag, wave, p, src)
    cover(under, m.arm, swing, r.arm, p, src)
    if (r.rear || r.wave) stamp(trail, m.trail, drag, p)
    else
      for (const [u, v, c] of m.trail) {
        const [a, b] = drag(u, v)
        dot(trail, x + a, y + b, c)
      }
    if (r.extra) {
      const e = r.extra
      const warp = joint(e, ...e.motion(p))
      cover(under, m.extra, warp, e, p, src)
      stamp(extra, m.extra, warp, p)
    }
    if (r.robe) {
      // A continuous train or a tail sweeps past the planted base.
      const top = r.legs[0],
        end = r.anchorSmoke ? 56 : 71,
        hem = [0, 2, 4, 2, 0, -2, -4, -2][p.step] || 0
      const rows = []
      for (const px of [...m.left, ...m.right]) (rows[px[1]] ??= []).push(px)
      for (let v = top + y; v <= end; v++) {
        const t = (v - top - y) / (end - top - y)
        const from = round(mix(top, end, t))
        const dx = round(
          mix(x, r.anchorSmoke ? 0 : hem * r.robe, t) + sin(PI * t) * (p.s * 0.7 + (r.anchorSmoke ? hem : 0))
        )
        for (const [u, , c] of rows[from] || []) dot(near, u + dx, v, c)
      }
    } else {
      walkLeg(r, 'right', m.right, p, far)
      walkLeg(r, 'left', m.left, p, near)
    }
    for (const [u, v, c] of m.core) dot(core, x + u, y + v, c)
    if (r.breath && Object.keys(pose).length) {
      const wind = ([u, v]) => u > 52 || (u >= 50 && v >= 48)
      stamp(
        arm,
        m.arm.filter((pt) => !wind(pt)),
        swing,
        p
      )
      if (p.fx || p.glow) {
        const puff = m.arm.filter(wind)
        stamp(arm, puff, joint(r.arm, (p.fx || 0) * 3, -1, 0), p)
      }
    } else stamp(r.behind ? behind : arm, m.arm, swing, p)
    const liftBlade = (test) => {
      behind.fill(-1)
      stamp(
        behind,
        m.arm.filter(([u, v]) => test(u, v)),
        swing,
        p
      )
    }
    if (r.prop)
      r.prop({
        liftBlade,
        palette: tones,
        core,
        near,
        trail,
        far,
        behind,
        under,
        arm,
        effects,
        src,
        swing,
        p,
        trace,
        dot
      })
    for (const [u, v, c] of m.fixed) dot(fixed, u, v, c)
    const [u, v] = swing(r.arm.u, r.arm.v)
    accent(effects, r, p, [u + x, v + y], tones)
    return parts
  }
}
