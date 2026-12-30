// All points are on the original 64 x 72 grid. Poses give the belt shift,
// the near elbow and sword fist, blade angle, shield offset, then cloak drag.
// Opposing keys are explicit drawings. These are not generated from the guard.
import { blank, W } from './paint.mjs'
const { round, abs, hypot, cos, sin, PI, max, min } = Math
const clip = (still, ...keys) => ({ still, keys })
const pose = (x, y, hand, shield, wind = 0, extra = {}) => ({
  x,
  y,
  hand,
  shield,
  wind,
  stance: 'brace',
  ...extra
})
const rest = {}
const high = pose(0, -2, [14, 17, 12, 7, -127], [4, 8, 14], -3)
const hurt = pose(-3, 6, [19, 43, 14, 50, 18], [1, 14, 19], 2, { bow: 22, lean: 5, stance: 'hurt' })
const kneel = pose(-2, 16, [24, 52, 18, 63, -14], [3, 19, 29], 5, { bow: 31, lean: 9, stance: 'knee' })
// Explicit left/right sandal contacts. The same foot crosses under the hips,
// then the bent passing knee leads it into the next contact.
const stride = [
  [44, 71, 38, 55],
  [38, 71, 37, 56],
  [32, 71, 32, 55],
  [26, 71, 29, 55],
  [20, 71, 24, 56],
  [21, 68, 28, 58],
  [29, 65, 36, 54],
  [39, 67, 41, 52]
]
const step = (i, y, hand, shield, wind) => [105, pose(0, y, hand, shield, wind, { stance: 'walk', step: i })]
export const perseusClips = {
  idle: clip(
    0,
    [1050, rest],
    [260, { wind: -1 }],
    [280, { wind: -2, breath: 1, shield: [0, -1, 0] }],
    [310, { wind: -1, breath: 1, shield: [0, -1, -2] }],
    [680, rest],
    [160, { wind: 1, shield: [1, 0, 2] }],
    [200, { wind: 0, shield: [1, 0, 3], glint: 1 }],
    [180, { wind: -1, shield: [1, 0, 1], glint: 2 }],
    [710, rest]
  ),
  walk: clip(
    2,
    step(0, 0, [18, 33, 14, 44, -10], [1, -1, -5], -3),
    step(1, 1, [19, 34, 16, 45, -8], [1, 0, -3], -2),
    step(2, 0, [20, 33, 20, 44, -6], [0, 0, 0], -1),
    step(3, -1, [22, 32, 25, 42, -7], [-2, 1, 3], -2),
    step(4, 0, [24, 34, 29, 43, -12], [-3, 1, 5], -4),
    step(5, 1, [23, 35, 26, 45, -8], [-2, 1, 3], -3),
    step(6, 0, [20, 34, 21, 44, -5], [0, 0, 0], -1),
    step(7, -1, [19, 32, 16, 42, -8], [1, -1, -2], -2)
  ),
  attack: clip(
    4,
    [140, rest],
    [95, pose(-2, 1, [14, 31, 6, 37, 26], [1, -2, -6], 1)],
    [150, pose(-4, 2, [13, 27, 8, 17, -144], [-1, -2, -6], 2, { lean: -2 })],
    [60, pose(0, 0, [15, 17, 15, 9, -104], [-6, 4, 8], -3, { lean: 2 })],
    [85, pose(6, 2, [45, 29, 55, 29, -26], [-3, 6, 15], -7, { lean: 7, arc: 1, stance: 'strike' })],
    [95, pose(7, 4, [47, 38, 56, 46, 2], [-5, 6, 18], -6, { lean: 7, arc: 2, stance: 'strike' })],
    [145, pose(5, 4, [42, 39, 48, 49, 10], [-5, 5, 16], -4, { lean: 5, stance: 'strike' })],
    [130, pose(1, 2, [25, 36, 31, 47, -3], [-1, 3, 6], 1)],
    [400, rest]
  ),
  damage: clip(
    2,
    [155, rest],
    [60, pose(-1, 1, [18, 34, 15, 45, 2], [-4, -4, -10], -1)],
    [95, pose(-6, 3, [10, 32, 4, 40, -7], [-4, -4, -19], -6, { lean: -5, bow: -11, stance: 'recoil' })],
    [125, pose(-4, 5, [13, 36, 9, 46, 14], [-6, -4, -17], -4, { lean: -3, bow: -6, stance: 'recoil' })],
    [160, pose(-2, 3, [17, 37, 15, 47, 11], [-4, -2, -10], 3, { bow: 5 })],
    [140, { wind: 2, shield: [-1, 0, -3] }],
    [310, rest]
  ),
  wounded: clip(
    0,
    [760, hurt],
    [280, { ...hurt, y: 5, bow: 18, hand: [19, 42, 14, 49, 21], wind: 1 }],
    [245, { ...hurt, y: 4, bow: 15, hand: [18, 41, 13, 48, 24], wind: 0 }],
    [160, { ...hurt, y: 5, bow: 20, wind: 1 }],
    [180, { ...hurt, y: 7, bow: 26, hand: [19, 44, 15, 52, 13], wind: 3 }],
    [260, { ...hurt, bow: 24, wind: 3 }],
    [640, hurt]
  ),
  victory: clip(
    5,
    [140, rest],
    [140, pose(-1, 2, [16, 36, 11, 44, 9], [1, 4, 5], 1)],
    [90, pose(-2, 1, [13, 30, 5, 24, -154], [2, 6, 10], -1)],
    [90, pose(-1, -1, [12, 21, 7, 12, -140], [4, 7, 14], -3)],
    [110, pose(0, -2, [16, 15, 15, 9, -118], [5, 9, 17], -5)],
    [720, high],
    [230, { ...high, wind: -1, glint: 3 }],
    [180, { ...high, wind: 1 }],
    [100, pose(-1, -1, [13, 22, 8, 14, -141], [3, 6, 10], 2)],
    [85, pose(-1, 0, [14, 27, 7, 24, -192], [3, 5, 9], 1)],
    [85, pose(-1, 0, [14, 30, 6, 32, 98], [2, 4, 6], 1)],
    [120, pose(-1, 0, [15, 32, 8, 36, 19], [2, 4, 6], 1)],
    [340, rest]
  ),
  defeat: clip(
    7,
    [120, rest],
    [140, pose(-2, 3, [17, 36, 15, 48, 8], [0, 6, 10], 2, { bow: 7 })],
    [225, hurt],
    [160, pose(-4, 9, [20, 44, 17, 55, 7], [-1, 16, 20], -2, { lean: 5, bow: 18, stance: 'drop' })],
    [90, pose(-4, 12, [21, 47, 17, 58, 0], [0, 17, 21], -1, { lean: 6, bow: 21, stance: 'fold' })],
    [130, pose(-3, 14, [22, 50, 18, 61, -8], [2, 18, 23], -2, { lean: 7, bow: 25, stance: 'knee' })],
    [170, { ...kneel, wind: 2, bow: 34 }],
    [1500, { ...kneel, hand: [24, 54, 17, 66, -24] }]
  )
}
// The sword passes through the same low pose in defeat. Mark a copy of
// each key so that editing these clips never mutates that shared pose.
for (const state of ['attack', 'wounded', 'walk', 'damage']) {
  for (const key of perseusClips[state].keys) if (key[1].hand) key[1] = { ...key[1], steel: true }
}
for (const key of perseusClips.idle.keys) if (key[1] !== rest) key[1] = { ...key[1], lining: true }
const ink = (c) => parseInt(c, 16)
const pos = (x, y) => (24 + y) * W + x + 24
function dot(out, x, y, c) {
  x = round(x)
  y = round(y)
  if (x < -23 || x > 86 || y < -23) throw Error('outside cell ' + [x, y])
  if (y <= 71) out[pos(x, y)] = c
}
function rows(out, x, y, lines) {
  lines.forEach((line, j) =>
    [...line].forEach((c, i) => {
      if (c !== ' ') dot(out, x + i, y + j, ink(c))
    })
  )
}
function line(out, x, y, u, v, c) {
  const n = max(1, abs(u - x), abs(v - y))
  for (let i = 0; i <= n; i++) dot(out, x + ((u - x) * i) / n, y + ((v - y) * i) / n, c)
}
// Copy a rigid prop around its pin. The source, grip and tip share a pixel grid.
function pin(out, grid, sx, sy, tx, ty, deg) {
  const a = (deg * PI) / 180,
    s = sin(a),
    c = cos(a)
  for (let y = -23; y <= 71; y++)
    for (let x = -23; x <= 86; x++) {
      const u = sx + round((x - tx) * c + (y - ty) * s)
      const v = sy + round((y - ty) * c - (x - tx) * s)
      if (u >= 0 && u < 64 && v >= 0 && v < 72 && grid[v * 64 + u] >= 0) dot(out, x, y, grid[v * 64 + u])
    }
}
function separate(src) {
  const art = Object.fromEntries(
    ['cape', 'head', 'body', 'arm', 'blade', 'shield', 'far', 'near'].map((name) => [
      name,
      new Int8Array(64 * 72).fill(-1)
    ])
  )
  const rim = [
    47, 46, 45, 44, 43, 43, 42, 42, 42, 42, 42, 42, 42, 42, 42, 42, 42, 42, 42, 42, 42, 43, 43, 44, 44, 45,
    45, 46, 47, 48, 49, 50, 51, 52
  ]
  const blade = [
    [18, 21],
    [18, 20],
    [17, 23],
    [16, 24],
    [16, 25],
    [16, 27],
    [17, 28],
    [17, 30],
    [21, 31],
    [23, 33],
    [25, 36],
    [27, 41],
    [29, 41],
    [31, 41],
    [34, 39]
  ]
  const sleeve = [
    24, 23, 22, 21, 20, 19, 19, 18, 18, 17, 16, 16, 16, 16, 16, 15, 15, 15, 15, 15, 14, 11, 11, 11, 11, 12, 13
  ]
  const armEnd = [
    30, 30, 30, 29, 30, 29, 27, 26, 25, 25, 24, 22, 22, 22, 21, 21, 20, 19, 19, 19, 18, 18, 17, 17, 16, 15, 15
  ]
  src.forEach((c, i) => {
    if (c < 0) return
    const x = i % 64,
      y = i >> 6
    const [l, r] = blade[y - 45] || [90, 0]
    let part
    if (y >= 52 && x >= 20 && x <= 39 && c <= 2 && x > 22) part = 'cape'
    else if (x >= rim[y - 19]) part = 'shield'
    else if (x >= l && x <= r) part = 'blade'
    else if (y >= 23 && x >= sleeve[y - 23] && x <= armEnd[y - 23]) part = 'arm'
    else if (y < 17 || (y < 24 && x >= 31)) part = 'head'
    else if (
      y <= 22 ||
      x < (sleeve[y - 23] ?? (y <= 51 ? 14 : y < 57 ? 9 : 0)) ||
      (y >= 55 && y <= 59 && x >= 20 && x <= 26 && c <= 2)
    )
      part = 'cape'
    else if (y >= 51 && x >= 36) part = 'far'
    else if ((y >= 45 && x >= [41, 40, 39, 38, 37, 36, 36, 38, 39][y - 45]) || (y >= 54 && x >= 42))
      part = 'far'
    else if ((y >= 51 && x <= 23) || (y >= 47 && y <= 50 && x <= 29 && x > r)) part = 'near'
    else if (y >= 52) part = 'cape'
    else part = 'body'
    art[part][i] = c
  })
  return art
}
// Each row of a band describes the cross-section of the limb perpendicular
// to the bone. Keep the kneecap, ankle straps, knuckles and soles as cels.
function band(out, from, to, lines, far = false) {
  const [x, y] = from,
    [u, v] = to
  const n = hypot(u - x, v - y) || 1
  let dx = (v - y) / n,
    dy = (x - u) / n
  if (dx < 0) {
    dx = -dx
    dy = -dy
  }
  for (let k = 0; k <= n * 3; k++) {
    const t = k / (n * 3),
      s = lines[min(lines.length - 1, Math.floor(t * lines.length))]
    for (let j = 0; j < s.length; j++) {
      const r = j - (s.length - 1) * 0.5
      let c = ink(s[j])
      if (far) c = [0, 1, 2, 3, 1, 4, 3, 5, 7, 8, 6, 9][c]
      dot(out, x + (u - x) * t + r * dx, y + (v - y) * t + r * dy, c)
    }
  }
}
function joint(out, x, y, pattern) {
  pattern.forEach((row, i) =>
    rows(out, x - Math.floor(row.length / 2), y - Math.floor(pattern.length / 2) + i, [row])
  )
}
const thigh = ['178888771', '1788999871', '1788999871', '178999871', '17899871', '1488871']
const shin = ['1477851', '15b951', '159851', '175741', '15451', '14551', '15871', '14881']
const shinFar = ['145541', '15771', '14751', '15471', '14541', '14871', '14571']
const knee = [' 14441 ', '1479851', '17b5481', '1457811', ' 15741 ']
const kneeFar = [' 11441 ', '1458741', '1594471', '1445711', ' 14541 ']
// A foot target is the center of the sole, then the knee. The original
// sandals have different shapes, ankle offsets and even different baselines.
function legs(p, near, far, pieces) {
  const { x, y, step, stance } = p
  function leg(out, [cx, ground, kx, ky]) {
    const back = out === far
    const original = back ? pieces.far : pieces.near
    const dx = cx - (back ? 54 : 10)
    const dy = ground - (back ? 70 : 71)
    // Carry the near hip forward with the near contact. Holding it on
    // the left for both strides crosses the thighs under the tunic.
    const offset = stance === 'walk' ? [4, 3, 0, -3, -4, -3, 0, 3][(step + (back ? 4 : 0)) % 8] : 0
    const hip = [x + (stance === 'walk' ? 31 + offset : back ? 35 : 26), 46 + y]
    const bend = [kx, ky]
    const planted = stance === 'brace'
    band(out, hip, bend, thigh, back)
    if (!planted) {
      const ankle = [cx - (back ? 4 : 0), 64 + dy]
      band(out, bend, ankle, back ? shinFar : shin)
      joint(out, kx, ky, back ? kneeFar : knee)
    }
    // Clip the changing contours at the cuff. Reuse the whole greave when
    // the knee stays put, otherwise carry the straps and sole with the ankle.
    const top = planted ? 55 : 64
    out.fill(-1, pos(-24, top + dy))
    for (let v = top; v <= 71; v++)
      for (let u = 0; u < 64; u++) {
        const color = original[v * 64 + u]
        if (color >= 0) dot(out, u + dx, v + dy, color)
      }
  }
  if (stance === 'walk') {
    leg(near, stride[step])
    leg(far, stride[(step + 4) % 8])
    return
  }
  if (stance === 'fold' || stance === 'knee') {
    // Roll the rear sandal onto its toe, then tuck the shin behind the knee.
    const folding = stance === 'fold'
    const kneeY = folding ? 65 : 68
    band(near, [x + 26, 46 + y], [26, kneeY], thigh)
    band(near, [26, kneeY], [14, 65], shin)
    const sandal = pieces.near.slice()
    sandal.fill(-1, 0, 64 * 64)
    pin(near, sandal, 10, 67, 12, folding ? 65 : 66, folding ? 45 : 90)
    if (folding) {
      // Close the heel outline where the diagonal meets the cuff.
      dot(near, 11, 61, 1)
      joint(near, 26, kneeY, knee)
    } else {
      dot(near, 13, 68, 1)
      joint(near, 26, kneeY, [
        ' 177781 ',
        '17899981',
        '18999871',
        '17888741',
        '1477741',
        ' 145541',
        ' 11111 '
      ])
    }
    leg(far, [52, 71, 47, 54])
    return
  }
  const targets = {
    hurt: [
      [16, 71, 21, 58],
      [47, 71, 45, 54]
    ],
    drop: [
      [11, 71, 23, 63],
      [52, 71, 48, 54]
    ],
    recoil: [
      [10, 71, 15, 60],
      [54, 70, 39, 56]
    ],
    strike: [
      [10, 71, 23, 55],
      [58, 70, 54, 54]
    ],
    brace: [
      [10, 71, 15, 56],
      [54, 70, 46, 55]
    ]
  }[stance]
  if (stance === 'hurt') {
    // Raise the bent lead knee above the folded thigh.
    rows(far, 35, 50, [
      '    1111',
      '  14788771',
      ' 1789998871',
      '17899888871',
      '17898777741',
      '147775441',
      '  1111'
    ])
  }
  leg(near, targets[0])
  leg(far, targets[1])
}
function swordArm(out, shoulder, [ex, ey, hx, hy]) {
  const elbow = [ex, ey]
  band(out, shoulder, elbow, ['17899871', '178999871', '17899871', '1789871', '178871'])

  // Shoulder overlaps the torso on a strike. Shade its rounded cap.
  joint(out, ...shoulder, ['  8887 ', ' 899981', '18999871', '18998871', ' 788871 '])
  band(out, elbow, [hx, hy], ['1477541', '15b8451', '175a51', '14b741', '15781', '15781', '14571'])
  joint(out, ex, ey, [' 7871', '178871', '178841', '157741', ' 1741'])
  joint(out, hx, hy, [' 1411 ', '178871', '189981', '189971', '148751', ' 1111 '])
}
// Trace the silver and blue facets directly from the reference. Leave out the
// green cape and bare thigh showing through the guard. Complete the back
// edge that overlaps the tunic in the original stance.
function steelCel(src) {
  const cel = new Int8Array(64 * 72).fill(-1)
  const edges = [
    [18, 21],
    [18, 20],
    [17, 22],
    [16, 24],
    [16, 25],
    [17, 27],
    [17, 29],
    [22, 31],
    [24, 32],
    [26, 34],
    [28, 36],
    [30, 39],
    [32, 41],
    [34, 39]
  ]
  edges.forEach(([a, b], j) => {
    const v = j + 45
    for (let u = a; u <= b; u++) {
      const c = src[v * 64 + u]
      cel[v * 64 + u] = c === 2 ? 3 : c
    }
  })
  // Exposed grip and guard where the reference fist covered the hilt.
  const guard = ['  1', ' 11', '177', '147', ' 01', '  17', '   14111']
  guard.forEach((row, j) =>
    [...row].forEach((c, i) => {
      if (c !== ' ') cel[(46 + j) * 64 + 15 + i] = ink(c)
    })
  )
  return cel
}
export function makePerseus(src) {
  const steel = steelCel(src)
  const pieces = separate(src)
  return (key) => {
    const p = { x: 0, y: 0, lean: 0, wind: 0, bow: 0, breath: 0, shield: [0, 0, 0], ...key }
    const { x, y, wind, lean, breath, hand } = p
    const out = {}
    const layer = (name) => (out[name] = blank())
    const cloth = layer('Sea-green cloak'),
      far = layer('Far leg'),
      near = layer('Near leg'),
      rear = layer('Shield arm')
    const body = layer('Tunic and collar'),
      head = layer('Winged helm and face'),
      shield = layer('Mirror shield')
    const arm = layer('Sword arm'),
      blade = layer('Curved sword'),
      shine = layer('Reflections')
    let [sx, sy, angle] = p.shield
    if (p.stance === 'hurt' || p.stance === 'drop') sy = 19 - y
    if (p.stance === 'fold' || p.stance === 'knee') sy = 20 - y
    const slouch =
      p.stance === 'hurt' ? 4 : p.stance === 'drop' || p.stance === 'fold' ? 5 : p.stance === 'knee' ? 4 : 0
    const torsoX = x + lean,
      torsoY = y - breath + slouch
    function copy(part, target, place) {
      pieces[part].forEach((c, i) => {
        if (c >= 0) dot(target, ...place(i % 64, i >> 6), c)
      })
    }
    const at = (u, v) => [u, v]
    const bend = (u, v) => {
      const f = min(1, max(0, (42 - v) / 16))
      return [u + x + lean * f, v + y + (slouch - breath) * f]
    }
    if (p.stance) legs(p, near, far, pieces)
    else {
      copy('near', near, at)
      copy('far', far, at)
    }
    if (!hand) {
      copy('arm', arm, at)
      copy('blade', blade, at)
    } else {
      // Reconstruct the cloak under the vacated arm and the waist hidden
      // by the sword, using only colors found on the adjacent fabric.
      for (let v = 23; v <= 45; v++) {
        const left = max(9, 19 - round((v - 23) * 0.48))
        line(cloth, left + torsoX, v + torsoY, 29 + torsoX, v + torsoY, 0)
        if (v < 41) line(cloth, left + torsoX, v + torsoY, 26 + torsoX, v + torsoY, 1)
      }
      rows(body, x + 18, y + 43, [
        '  044555b55b5bb',
        '  14559bb9b5bbb',
        '   047b99bbb5bb',
        '    045bb99bbbb',
        '    14445bb99bb',
        '      11444599b',
        '         01445b',
        '            014'
      ])
      band(
        rear,
        [36 + torsoX, 29 + torsoY],
        [48 + x + sx, 35 + y + sy],
        ['047870', '047870', '045870', '0578740', '045870']
      )
      for (let j = 0; j < 15; j++) {
        const mv = round((wind * j) / 22)
        line(cloth, 11 + x + lean, 38 + y + j + mv, 26 + x, 38 + y + j + mv, 0)
        line(
          cloth,
          17 + x + lean - round(j * 0.25),
          38 + y + j + mv,
          21 + x - round(j * 0.28),
          38 + y + j + mv,
          2
        )
      }
    }
    // Sample the cloak in its own coordinates so the wind cannot pull
    // neighboring cloth pixels apart along the outer fringe.
    for (let row = 0; row < 68; row++) {
      const t = min(1, max(0, (row - 24) / 30))
      for (let u = 0; u < 41; u++) {
        const trail = min(1, max(0, (24 - u) / 21))
        const v = row - round(wind * trail * (0.45 + 0.55 * t))
        if (hand && v >= 52 && u >= 18) continue
        // The shadow underneath the parked blade belongs to the hem.
        if (p.lining && u >= 18 && (v >= 52 || row >= 52)) {
          const c = pieces.cape[row * 64 + u]
          if (c >= 0) dot(cloth, u, row, c)
          continue
        }
        const c = pieces.cape[v * 64 + u]
        if (c >= 0) dot(cloth, u + torsoX - round((lean * 0.7 + wind * 0.45) * t), row + torsoY, c)
      }
    }
    if (hand) {
      for (let j = 0; j < 6; j++) {
        line(cloth, 17 + x - j, 51 + y + j, 24 + x - j * 2, 51 + y + j, j === 5 ? 0 : 2)
      }
    }
    copy('body', body, bend)
    if (breath) {
      // The lifted collar meets a stationary belt. The top half of row
      // 33 rises with the chest, leaving its source row as the overlap.
      for (let u = 25; u <= 41; u++) dot(body, u, 33, pieces.body[33 * 64 + u])
      for (let u = 24; u <= 30; u++) dot(cloth, u, 22, src[22 * 64 + u])
    }
    if (p.lining) {
      // The raised shoulder and shield uncover narrow slivers beside
      // the tunic. Keep the inside edge of the cloak behind both.
      for (let v = 23; v <= 51; v++) {
        const start = v < 32 ? 15 : v < 42 ? 12 : 9
        for (let u = start; u <= 47; u++) {
          const c = src[v * 64 + u]
          if (c >= 0 && cloth[pos(u, v)] < 0 && (u < 42 || v >= 37)) dot(cloth, u, v, u >= 42 ? 0 : c)
        }
      }
    }
    pin(head, pieces.head, 34, 21, 34 + torsoX, 21 + torsoY, p.bow)
    if (p.bow || lean || breath) {
      rows(body, 32 + torsoX, 19 + torsoY, ['  078851', ' 1789841', ' 078881', ' 178741', ' 14441'])
    }
    pin(shield, pieces.shield, 51, 35, 51 + x + sx, 35 + y + sy, angle)
    if (hand) {
      swordArm(arm, [26 + torsoX, 27 + torsoY], hand)
      // Ink the cutting edge and the guard continuously across diagonals.
      const [, , gripX, gripY, turn] = hand
      const a = (turn * PI) / 180
      const point = (u, v) => [round(gripX + u * cos(a) - v * sin(a)), round(gripY + u * sin(a) + v * cos(a))]

      const bladeStrokes = [
        [0, [4, 0], [8, 1], [19, 7], [26, 10], [27, 12], [20, 13], [12, 10], [3, 5], [4, 0]],
        [3, [4, 1], [9, 2], [17, 6], [25, 10], [25, 11], [18, 11], [8, 6], [4, 4], [4, 1]],
        [6, [6, 1], [13, 5], [22, 9], [24, 11], [18, 11], [10, 7], [6, 4], [6, 1]],
        [10, [5, 3], [9, 5], [16, 8], [21, 10], [26, 11], [19, 11], [13, 9], [6, 5], [5, 3]]
      ]
      for (const [c, ...pts] of bladeStrokes) {
        const vs = pts.map(([u, v]) => point(u, v))
        for (let j = 1; j < vs.length; j++) line(blade, ...vs[j - 1], ...vs[j], c)
        for (
          let v = max(-23, min(...vs.map((pt) => pt[1])));
          v <= min(71, max(...vs.map((pt) => pt[1])));
          v++
        ) {
          const edges = []
          for (let i = 1; i < vs.length; i++) {
            const [x0, y0] = vs[i - 1],
              [x1, y1] = vs[i]
            if (v >= min(y0, y1) && v < max(y0, y1))
              edges.push(round(x0 + ((x1 - x0) * (v - y0)) / (y1 - y0)))
          }
          edges.sort((a, b) => a - b)
          for (let i = 0; i + 1 < edges.length; i += 2) line(blade, edges[i], v, edges[i + 1], v, c)
        }
      }
      for (let i = -1; i <= 1; i++) line(blade, ...point(1, 1 + i), ...point(4, 3 + i), i === 0 ? 7 : 4)
      for (const [d, k] of [
        [2, 1],
        [3, 7],
        [4, 4]
      ])
        line(blade, ...point(d + 2, -2), ...point(d - 1, 6), k)
      dot(blade, ...point(5, -2), 11)
      if (p.steel) {
        // Keep the continuous edge at all angles. Take the blade facets
        // and the gold of the guard from the original, in grip coordinates.
        const facets = blank()
        pin(facets, steel, 15, 46, gripX, gripY, turn)
        blade.forEach((color, i) => {
          if (color <= 0) return
          const c = facets[i]
          if ([3, 6, 10].includes(c) && [3, 6, 10].includes(color)) blade[i] = c
          else if ([4, 7].includes(color) && [1, 4, 7, 8, 9, 11].includes(c)) blade[i] = c
        })
      }
    }
    if (p.arc) {
      const [, , hx, hy] = hand
      for (let i = 0; i <= (p.arc === 1 ? 23 : 33); i++) {
        const a = (((p.arc === 1 ? -5 : 22) - i * 1.7) * PI) / 180
        const r = 26 - i * 0.38
        dot(shine, hx + r * cos(a), hy + r * sin(a), i < 12 ? 10 : i < 24 ? 6 : 3)
        if (i < 10) dot(shine, hx + (r - 1) * cos(a), hy + (r - 1) * sin(a), 6)
      }
    }
    if (p.glint === 3) {
      line(shine, 3, -13, 7, -13, 10)
      line(shine, 5, -16, 5, -10, 10)
    } else if (p.glint) {
      for (let u = 44; u < 61; u++) {
        const v = 79 + p.glint * 5 - u
        for (const j of [v, v + 1]) {
          if ([3, 6].includes(shield[pos(u, j)])) dot(shine, u, j, 10)
        }
      }
    }
    return out
  }
}
