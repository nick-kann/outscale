import { spartan, doublet, sash, lining } from './details.mjs'
import { clips } from './poses.mjs'

const width = 112,
  height = 96,
  anchor = [56, 96]
const { round, sin, cos, min, max } = Math
const mix = (a, b, t) => a + (b - a) * min(1, max(0, t))
const outside = -1

// Mask coordinates are on the original 64x72 grid. The first cut gets the pixel.
function separate(id, source) {
  const rest = source.slice()
  const cut = (test) =>
    rest.map((p, i) => {
      if (p === outside || !test(i % 64, i >> 6, p)) return outside
      rest[i] = outside
      return p
    })
  const parts = {}
  if (id === 'robin') {
    parts.arrow = cut(
      (x, y) => y >= 27 && y <= 30 && x >= [41, 37, 37, 58][y - 27] && (y !== 29 || x < 53 || x >= 57)
    )
    parts.string = cut(
      (x, y) =>
        (y >= 12 && y <= 18 && x === [41, 41, 40, 39, 39, 38, 37][y - 12]) ||
        (y >= 43 && y <= 46 && x === [40, 40, 41, 42][y - 43])
    )
    parts.bow = cut(
      (x, y) =>
        (y <= 19 && x >= 42) ||
        (y >= 20 &&
          y <= 52 &&
          x >= (y <= 28 ? 49 : y <= 35 ? 53 : y <= 43 ? 50 : y <= 48 ? 47 : y === 52 ? 47 : 46))
    )
    parts.feather = cut((x, y) => y <= 20 && x <= 28 && (y <= 18 || x < 12))
    parts.head = cut((x, y) => y <= 28 && x >= 22 && (y < 27 || x >= 29))
    parts.draw = cut((x, y) => x < 30 && y >= 27 && y <= 36 && (y >= 29 || x >= 25))
    parts.arm = cut((x, y) => x >= 37 && y <= 38)
    parts.cloth = cut((x, y) => y >= 36 && y < 60 && x < max(14, 21 - (y - 36) * 0.39))
    parts.rear = cut((x, y) => y >= 48 && x > 35)
    parts.front = cut((x, y) => y >= 55 && x <= 35)
  } else if (id === 'leonidas') {
    parts.shield = cut(
      (x, y) =>
        y >= 28 &&
        y <= 59 &&
        x >=
          [
            43, 41, 40, 39, 38, 38, 38, 38, 38, 37, 37, 37, 37, 37, 37, 37, 37, 37, 37, 37, 37, 38, 38, 38, 39, 39,
            40, 41, 41, 42, 43, 45
          ][y - 28]
    )
    parts.spear = cut(
      (x, y) =>
        (y < 34 && (x < 21 || (y < 22 && x <= 23))) ||
        (y >= 42 && y <= 68 && Math.abs(x - (y < 50 ? 17 : y < 59 ? 16 : y < 67 ? 15 : 14)) <= 1)
    )
    parts.fist = cut((x, y) => y >= 34 && y < 43 && x <= 21)
    parts.head = cut((x, y) => y < 29 || (y <= 31 && x >= 31))
    parts.cloth = cut(
      (x, y) =>
        y >= 42 &&
        (x < (y <= 55 ? 27 - (y - 42) * 0.35 : 19 - (y - 56) * 0.5) ||
          (y >= 58 && x >= max(22, 28 - (y - 58)) && x <= 35))
    )
    parts.rear = cut((x, y) => y >= 48 && x >= 34)
    parts.front = cut((x, y) => y >= 48)
  } else {
    parts.blade = cut((x, y) => (y <= 33 && x >= 46) || (y >= 34 && y <= 38 && x >= 43))
    parts.hands = cut((x, y) => y >= 34 && y <= 43 && x >= (y < 40 ? 39 : 36))
    parts.plume = cut((x, y) => y < 11 || (y <= 22 && x < min(32, 48 - y * 1.28) && (y < 19 || x < 23)))
    parts.head = cut((x, y) => y <= 24 || (y <= 26 && x >= 32))
    parts.cloth = cut(
      (x, y) => y <= 55 && (x < min(23, 30 - (y - 25) * 0.47) || (y >= 41 && y <= 47 && x < 26 - (y - 44)))
    )
    parts.rear = cut((x, y) => y >= 46 && x >= 38)
    parts.front = cut((x, y) => y >= 54 && x < 38)
    parts.hem = parts.front.map((p, i) => (i % 64 >= 26 ? p : outside))
  }
  parts.body = rest
  return parts
}

function frame(id, layers, pose, record) {
  let channel = 'Folds'
  const ink = id === 'robin' ? 1 : 0
  function dot(x, y, c) {
    x = round(x) + 24
    y = round(y) + 24
    if (x < 0 || x >= width || y < 0 || y >= height) throw Error([id, x, y, JSON.stringify(pose)])
    record(channel, y * width + x, c)
  }
  function stroke(x, y, u, v, color, r = 0) {
    const n = max(1, Math.ceil(max(Math.abs(u - x), Math.abs(v - y))))
    for (let i = 0; i <= n; i++)
      for (let j = -r; j <= r; j++)
        for (let k = -r; k <= r; k++) dot(mix(x, u, i / n) + j, mix(y, v, i / n) + k, color)
  }
  function stamp(part, dx, dy, angle = 0, cx = 0, cy = 0) {
    channel = part
    const a = (angle * Math.PI) / 180,
      c = cos(a),
      s = sin(a)
    const pixels = layers[part]
    for (let y = -24; y < 72; y++)
      for (let x = -24; x < 88; x++) {
        const u = round(cx + (x - cx - dx) * c + (y - cy - dy) * s)
        const v = round(cy + (y - cy - dy) * c - (x - cx - dx) * s)
        if (u >= 0 && u < 64 && v >= 0 && v < 72 && pixels[v * 64 + u] !== outside) dot(x, y, pixels[v * 64 + u])
      }
  }
  const {
    x = 0,
    y = 0,
    nod = 0,
    chin = 0,
    wind = 0,
    tip = 0,
    blink = false,
    grip = 0,
    lift = 0,
    angle = 0,
    guard = 0,
    raise = 0,
    draw = 0,
    shot = 0,
    near = [0, 0, 0],
    far = [0, 0, 0]
  } = pose
  const hx = x,
    hy = y,
    gx = x + grip,
    gy = y + lift
  // Trailing edges respond later and farther than pinned edges.
  function trail(part, left, pin, dx, dy, bend) {
    channel = part
    layers[part].forEach((color, i) => {
      if (color === outside) return
      const u = i % 64,
        v = i >> 6
      dot(u + dx, min(71, v + dy + mix(bend, 0, (u - left) / (pin - left))), color)
    })
  }
  // Each leg has a separate hip, bent knee and foot contact. Keep the boots rigid.
  function leg(part, [step, lift, knee]) {
    const top = part === 'front' && id !== 'leonidas' ? 54 : id === 'mulan' ? 46 : 48
    const hip = top + y,
      toe = 71 - lift
    const joint = round(mix(hip, toe, (59 - top) / (71 - top)))
    // Bend above the boot. Copy the last five rows intact, including the sole.
    const cuff = toe - 4
    for (let row = hip; row <= toe; row++) {
      const upper = row <= joint,
        t = upper ? (row - hip) / max(1, joint - hip) : min(1, (row - joint) / max(1, cuff - joint))
      const dx = upper ? mix(x, knee + step * 0.45, t) : mix(knee + step * 0.45, step, t)
      const v = row >= cuff ? 67 + row - cuff : round(upper ? mix(top, 59, t) : mix(59, 67, t))
      for (let u = 0; u < 64; u++) {
        const p = layers[part][64 * v + u]
        if (p !== outside) dot(u + dx, row, p)
      }
    }
  }
  // The source is a wide lunge. Draw new bent legs for the passing poses
  // and the kneel, using each fighter's greave colors and original boot.
  const [shade, mid, lit, hipX, heel] = {
    robin: [3, 5, 7, 24, 45],
    leonidas: [4, 6, 8, 30, 50],
    mulan: [1, 2, 3, 29, 52]
  }[id]
  function limb(a, b, light, r = 4) {
    stroke(...a, ...b, ink, r)
    stroke(...a, ...b, shade, r - 1)
    stroke(a[0] + 1, a[1] - 1, b[0] + 1, b[1] - 1, mid, r - 2)
    if (light) stroke(a[0] + 2, a[1] - 2, b[0] + 2, b[1] - 2, lit)
  }
  function boot(ax, base) {
    for (let v = 67; v <= 71; v++)
      for (let u = heel - 5; u < 64; u++) {
        const color = layers.rear[64 * v + u]
        if (color !== outside) dot(u - heel + ax, v - 71 + base, color)
      }
  }
  function rowAt(left, top, pattern) {
    for (let i = 0; i < pattern.length; i++) {
      if (pattern[i] === ' ') continue
      const p = parseInt(pattern[i], 16)
      dot(left + i, top, p)
    }
  }
  function patch([left, top, rows]) {
    rows.forEach((line, i) => {
      if (y + top + i <= 71) rowAt(x + left, y + top + i, line)
    })
  }
  function kneel() {
    const hip = [hipX + x, 51 + y],
      knee = [hip[0] + 14, 55 + round(y * 0.35)]
    limb(hip, knee, true, 5)
    limb(knee, [knee[0] + 4, 67], true, 4)
    boot(knee[0] + 4, 71)
    if (id === 'leonidas') {
      // The folded greave lies behind the cape. Carry the original straps
      // and the sole around the ankle instead of replacing it with a bar.
      limb(hip, [hip[0] - 5, 67], true, 4)
      for (let v = 57; v <= 71; v++) {
        for (let u = 13; u <= 28; u++) {
          const color = layers.front[v * 64 + u]
          if (color !== outside) dot(hip[0] - 5 - (v - 57), 49 + u - round((71-v)*0.46), color)
        }
      }
      return
    }
    const back = [hip[0] - 5, 66]
    limb([hip[0] - 18, 68], back, false, 3)
    limb(hip, back, true, 5)
    stroke(hip[0] - 21, 70, hip[0] - 4, 70, ink, 1)
  }
  if (id === 'leonidas' && (x || y || wind || grip || guard)) {
    patch(lining)
  }
  trail('cloth', 4, 24, x, y, wind)
  if (id === 'robin' && (lift || draw || grip || shot || chin || nod)) {
    patch([13, 25, [' 11000', ' 11333', ' 12310', '012400', '124420', '144250', '122770', ' 12271']])
    patch(doublet)
  }
  if (id === 'mulan') {
    if (lift || grip || angle) patch(sash)
    if (y >= 8) stamp('hem', x, y)
  }
  if (id === 'leonidas') {
    if (guard || raise || chin || nod) {
      if (guard > 0)
        patch([
          38,
          38,
          [
            '06400',
            '26400',
            '04840',
            '04640',
            '02640',
            '02410',
            '01100',
            '02400',
            '02600',
            '02410',
            '01100',
            '02410',
            '09640'
          ]
        ])
      patch([
        36,
        37,
        [
          '6402000',
          '6640000',
          '2464000',
          '004800',
          '046640',
          '268840',
          '111600',
          'b82000',
          '24100',
          '64000',
          '26000',
          '09640',
          '99400'
        ]
      ])
      patch(spartan.collar)
    }
    if (grip || angle || lift || y || near[0]) patch(spartan.cape)
  }
  if (y >= 8) {
    channel = 'Kneel'
    kneel()
  } else {
    channel = 'Far leg'
    leg('rear', far)
    channel = 'Near leg'
    leg('front', near)
  }
  if (id === 'mulan' && y >= 8) stamp('skirt', x - 1, y, 9, 38, 46)
  if (id === 'mulan' && (chin || nod)) {
    stroke(x + 35, y + 28, hx + 36, hy + 23, 0, 3)
    stroke(x + 35, y + 27, hx + 36, hy + 23, 5, 1)
    stroke(x + 35, y + 27, hx + 36, hy + 23, 8)
  }
  stamp('body', x, y)
  function arm(x1, y1, x2, y2, color, light) {
    stroke(x1 + x, y1 + y, x2, y2, ink, 3)
    stroke(x1 + x, y1 + y, x2, y2, color, 2)
    stroke(x1 + x, y1 + y - 2, x2, y2 - 2, light)
  }
  channel = 'Arm'
  if (id === 'robin') {
    const elbowX = x + draw,
      elbowY = y + round(lift * 0.38)
    if (draw || lift > 1 || lift < -1) arm(23, 31, elbowX + 20, elbowY + 32, 3, 5)
    if (grip || Math.abs(lift) > 1) arm(36, 34, gx + 43, gy + 34, 2, 4)
    stamp('arm', gx, gy)
    const rad = (angle * Math.PI) / 180
    const bowPoint = (u, v) => [
      gx + 54 + round((u - 54) * cos(rad) - (v - 31) * sin(rad)),
      gy + 31 + round((v - 31) * cos(rad) + (u - 54) * sin(rad))
    ]
    channel = 'Bowstring'
    if (shot || draw || grip || lift) {
      stroke(...bowPoint(55, 26), ...bowPoint(55, 32), 3, 1)
      stroke(...bowPoint(55, 26), ...bowPoint(55, 32), 7)
    }
    const nock = shot >= 17 ? bowPoint(46, 29) : [x + 30 + draw + shot, y + 28 + lift]
    const top = bowPoint(43, 9),
      bottom = bowPoint(47, 51)
    if (!angle && !grip && !draw && !lift && !shot) stamp('string', x, y)
    else {
      stroke(...top, ...nock, 1)
      stroke(...bottom, ...nock, 1)
    }
    stamp('bow', gx, gy, angle, 54, 31)
    if (shot < 24) {
      if (shot) {
        stroke(29 + x + shot + draw, 28 + gy, 42 + x + shot + draw, 28 + gy, 1, 1)
        stroke(29 + x + shot + draw, 28 + gy, 42 + x + shot + draw, 28 + gy, 7)
        stroke(30 + x + shot + draw, 27 + gy, 33 + x + shot + draw, 28 + gy, 8)
        stroke(30 + x + shot + draw, 29 + gy, 32 + x + shot + draw, 29 + gy, 6)
      }
      stamp('arrow', x + draw + shot, gy)
    }
    stamp('draw', elbowX, elbowY)
    if (Math.abs(lift) > 1 || draw) {
      stroke(26 + elbowX, 31 + elbowY, 30 + elbowX, 29 + gy, 1, 2)
      stroke(26 + elbowX, 31 + elbowY, 30 + elbowX, 29 + gy, 9, 1)
      stroke(27 + elbowX, 30 + elbowY, 30 + elbowX, 28 + gy, 11)
    }
    stamp('head', hx, hy)
    trail('feather', 7, 27, hx, hy, tip)
    if (blink) stroke(hx + 32, hy + 25, hx + 34, hy + 25, 3)
  } else if (id === 'leonidas') {
    if (grip || angle || Math.abs(lift) > 1 || y > 1 || near[0]) {
      // Taper from the shoulder to the gauntlet. The forearm is lit
      // along the upper edge, with a bronze cuff next to the fist.
      const wrist = [gx + 19, gy + 38]
      const elbow = [x + 23 + round(grip * 0.46), y + 38 + round(lift * 0.43)]
      stroke(x + 26, y + 36, ...elbow, 0, 2)
      stroke(x + 26, y + 36, ...elbow, 6, 1)
      stroke(x + 26, y + 35, elbow[0], elbow[1] - 1, 9)
      stroke(...elbow, ...wrist, 0, 2)
      stroke(...elbow, ...wrist, 6, 1)
      stroke(elbow[0], elbow[1] - 1, wrist[0], wrist[1] - 1, 9)
      stroke(wrist[0] + 2, wrist[1] - 1, wrist[0] + 2, wrist[1] + 1, 8)
    }
    if (guard || raise) {
      // Continue the original right greave under the moving shield.
      if (y < 8) {
        const bands = [
          '09640',
          '099640',
          '0699640',
          '0499640',
          '029640',
          '024640',
          '024860',
          '024860',
          '014860',
          '014660'
        ]
        for (let v = 49 + y; v <= 60; v++) {
          const t = (v - 49 - y) / (60 - 49 - y)
          rowAt(round(mix(x + 36, 43 + far[0], t)), v, bands[round(t * 9)])
        }
      }
    }
    stamp('head', hx, hy)
    if (blink) stroke(hx + 34, hy + 25, hx + 36, hy + 25, 1)
    // Spear shaft is re-inked continuously so it stays solid at oblique angles.
    channel = 'Shaft'
    const a = (angle * Math.PI) / 180
    const pole = (u, v) => [
      gx + 18 + round((u - 18) * cos(a) - (v - 38) * sin(a)),
      gy + 38 + round((v - 38) * cos(a) + (u - 18) * sin(a))
    ]
    const butt = pole(15, 68)
    butt[1] = min(70, butt[1])
    if (!angle && !grip && !x && !gy) stamp('spear', 0, 0)
    else {
      stroke(...pole(20, 13), ...butt, 0, 1)
      stroke(...pole(20, 13), ...butt, 2)
      stamp('point', gx, gy, angle, 18, 38)
    }
    stamp('fist', gx, gy)
    stamp('shield', x + guard, y + raise)
  } else {
    stamp('head', hx, hy)
    trail('plume', 6, 33, hx, hy, tip)
    if (blink) stroke(hx + 37, hy + 21, hx + 39, hy + 21, 0)
    channel = 'Cuffs'
    if (Math.abs(grip) > 1 || Math.abs(lift) > 2) {
      arm(40, 32, gx + 41, gy + 37, 1, 3)
      // Lay a stepped ivory cuff and indigo vambrace along the forearm.
      const start = [x + 32, y + 36],
        end = [gx + 39, gy + 40]
      stroke(...start, ...end, 0, 2)
      stroke(...start, ...end, 2, 1)
      stroke(start[0], start[1] - 1, end[0], end[1] - 1, 3)
      stroke(start[0] - 1, start[1] - 2, start[0], start[1] + 1, 6, 1)
      stroke(start[0] - 1, start[1] - 2, start[0] + 1, start[1] - 2, 12)
      stroke(end[0] - 1, end[1] - 2, end[0], end[1] + 1, 1)
      stroke(gx + 39, gy + 40, gx + 43, gy + 36, 0, 1)
    }
    channel = 'Glints'
    if (pose.slash) {
      // Two short glints trail the point through its cutting arc.
      for (let i = 0; i < 24; i++) {
        const a = ((angle - 52 - i * 1.8) * Math.PI) / 180
        const r = 30 - i * 0.18
        dot(43 + gx + r * cos(a), 36 + gy + r * sin(a), i < 8 ? 12 : i < 18 ? 6 : 3)
        if (i < 14) dot(43 + gx + (r - 1) * cos(a), 36 + gy + (r - 1) * sin(a), 6)
        if (i > 6 && i < 19) dot(43 + gx + (r - 4) * cos(a), 36 + gy + (r - 4) * sin(a), 3)
      }
    }
    stamp('hands', gx, gy)
    stamp('blade', gx, gy, angle, 43, 36)
  }
}

export function trio(id, source) {
  if (!clips[id]) return null
  const layers = separate(id, source)
  if (id === 'mulan')
    layers.skirt = layers.rear.map((p, i) => (i >> 6 < Math.min(57, 55 - ((i % 64) - 42) * 0.48) ? p : outside))
  if (id === 'leonidas') layers.point = layers.spear.map((p, i) => (i < 18 * 64 ? p : outside))
  return (name, index, blank) => {
    const [ms, pose] = clips[id][name].keys[index]
    const parts = {}
    let last, layer
    frame(id, layers, pose, (part, pos, c) => {
      if (part !== last) {
        last = part
        layer = parts[Object.keys(parts).length + ' ' + part] = blank()
      }
      layer[pos] = c
    })
    return { ms, parts }
  }
}
