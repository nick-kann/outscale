// Coordinates refer to the original 64 × 72 sprite. Trace the inside edge
// of the moving part from top to bottom. Points are x,y pairs, inclusive.
// The pivot is the pinned joint. The second point is the tip of the prop,
// hand or cloth. Leg coordinates are hip row, inseam and knee row.
export const R = (x, y, u, v, ...edge) => ({ x, y, u, v, edge, side: 1 })
export const L = (x, y, u, v, ...edge) => ({ x, y, u, v, edge, side: -1 })
export const rig = (style, beat, legs, arm, trail, salute, extra = {}) => ({
  style,
  beat,
  legs,
  arm,
  trail,
  salute,
  ...extra
})

// Ink a continuous shaft from the blade through the grip and out the
// other side. Displace along the short axis so the handle keeps its width.
function haft(under, trace, p, [x, y], [u, v], tail, inks) {
  const length = Math.hypot(u - x, v - y)
  const endX = u + Math.round(((u - x) * tail) / length)
  const endY = v + Math.round(((v - y) * tail) / length)
  inks.forEach((color, i) => {
    const d = i - Math.floor(inks.length / 2)
    const [dx, dy] = Math.abs(u - x) > Math.abs(v - y) ? [0, d] : [d, 0]
    trace(under, x + p.x + dx, y + p.y + dy, endX + p.x + dx, endY + p.y + dy, color)
  })
}
// A rigid hand, second paw, carried object or companion can follow a
// separate set of keys. Fast strokes lead, wing tips and tails follow.
const beat = (p, keys, rest = 0) => (p.step == null ? rest : keys[p.step])
const flick = (p) => [0, 0, beat(p, [-3, -6, -9, -5, 2, 7, 9, 3], p.s * 2)]
const wing = (p) => [0, 0, beat(p, [-8, -2, 6, 13, 16, 8, 0, -5], p.fall ? -12 : p.s * -2)]
const paw = (x, y, test, phase = 0) => ({
  x,
  y,
  test,
  motion: (p) => {
    const t = ((p.step ?? 0) + phase) % 8
    return p.step == null ? [0, -p.y, 0] : [[2, 0, 0, -2, -3, -2, 0, 3][t], -p.y - [0, 0, 0, 0, 0, 2, 3, 1][t], 0]
  }
})
export const rigs = {
  // 1. Front line
  robin: rig(
    'bow',
    100,
    [50, 33, 59],
    R(37, 33, 61, 28, 42, 0, 42, 19, 46, 25, 39, 27, 39, 38, 49, 39, 45, 52),
    L(22, 34, 2, 48, 16, 36, 15, 46, 11, 57),
    'show'
  ),
  mulan: rig(
    'cut',
    82,
    [54, 37, 61],
    R(38, 35, 61, 13, 46, 9, 46, 31, 41, 35, 39, 41),
    L(29, 17, 7, 12, 35, 0, 34, 10, 21, 18, 14, 21),
    'high'
  ),
  arthur: rig(
    'cut',
    98,
    [48, 33, 57],
    R(36, 27, 56, 1, 46, 0, 44, 20, 38, 22, 37, 29),
    L(22, 26, 8, 44, 19, 21, 19, 27, 16, 34, 20, 41, 22, 48),
    'high'
  ),
  achilles: rig(
    'jab',
    86,
    [48, 33, 57],
    R(39, 35, 63, 17, 50, 13, 51, 19, 51, 28, 46, 36, 43, 38, 41, 43),
    L(27, 27, 2, 41, 25, 15, 29, 28, 14, 34, 19, 40, 11, 55),
    'thrust',
    { strike: [4, -2, 21, 3, -12, 17] }
  ),
  thor: rig(
    'smash',
    124,
    [50, 31, 60],
    R(39, 27, 55, 5, 43, 0, 43, 17, 39, 22, 40, 29),
    L(24, 31, 3, 54, 19, 24, 16, 36, 16, 43, 22, 49, 17, 58),
    'high',
    { down: [2, 3, 94] }
  ),
  spartacus: rig(
    'cut',
    94,
    [51, 28, 60],
    R(33, 31, 57, 35, 33, 31, 34, 36, 37, 44, 40, 46),
    L(23, 25, 17, 5, 25, 3, 23, 12, 20, 17, 24, 26, 20, 27),
    'rally',
    { rear: [3, -68] }
  ),
  perseus: rig(
    'bash',
    107,
    [51, 34, 59],
    { ...R(42, 34, 59, 36, 47, 19, 43, 24, 42, 28, 41, 33, 44, 42, 49, 51), fill: 0 },
    L(22, 26, 4, 39, 16, 19, 18, 26, 12, 35, 10, 43, 11, 51, 7, 56),
    'guard',
    { keep: (x, y) => y < 59 && x >= 21 && x < 43 && y < 53 + (x - 20) * 0.48, low: [-2, -2, -4], down: [1, -1, 5] }
  ),
  ares: rig(
    'bash',
    116,
    [54, 26, 61],
    { ...R(39, 42, 61, 44, 49, 28, 43, 31, 40, 35, 38, 40, 37, 47, 37, 54, 41, 61, 44, 66), fill: 0, socket: 13 },
    L(20, 32, 3, 60, 19, 31, 15, 39, 14, 48, 5, 61),
    'rally',
    { rear: [-3, -7], strike: [4, -2, -2, 2, 6, 4], down: [1, -4, 3] }
  ),
  beowulf: rig(
    'smash',
    130,
    [54, 34, 61],
    R(40, 30, 51, 4, 34, 0, 34, 14, 42, 24, 40, 34, 46, 37),
    L(22, 29, 1, 52, 16, 25, 19, 33, 20, 46, 16, 56, 9, 67),
    'high'
  ),
  minotaur: rig(
    'ram',
    119,
    [48, 27, 57],
    R(40, 33, 60, 30, 53, 24, 49, 30, 40, 32, 39, 39),
    L(18, 25, 7, 41, 13, 22, 14, 28, 12, 34, 16, 45),
    'roar',
    { rear: [-4, -15], spark: false }
  ),
  hercules: rig(
    'smash',
    118,
    [47, 27, 56],
    R(38, 32, 54, 12, 45, 6, 44, 28, 38, 33, 38, 40, 40, 42),
    L(16, 25, 4, 44, 11, 13, 9, 27, 13, 39, 9, 50),
    'high'
  ),
  wukong: rig(
    'jab',
    84,
    [53, 29, 61],
    {
      ...R(37, 37, 59, 16, 47, 13, 43, 33, 39, 36, 36, 40, 35, 45, 35, 48, 33, 51),
      limit: [63, 13, 63, 40, 44, 42, 40, 47, 37, 49, 35, 51]
    },
    L(24, 29, 5, 29, 21, 22, 23, 25, 20, 32, 18, 37),
    'spin',
    { strike: [3, -2, 18, 3, -14, 13], low: [-1, 1, 8], down: [1, 2, 20] }
  ),
  anubis: rig(
    'staff',
    109,
    [52, 31, 60],
    R(38, 32, 53, 7, 44, 5, 44, 27, 39, 31, 39, 37, 46, 38, 45, 51, 44, 57, 43, 60),
    L(19, 27, 11, 46, 15, 24, 16, 31, 14, 37, 16, 46),
    'invoke',
    {
      rear: [-3, -11],
      down: [0, -3, -19],
      prepaint: ({ under, swing, p, trace }) => {
        if (p.gx || p.gy || p.a) {
          const [x, y] = swing(44, 59),
            [u, v] = swing(43, 66)
          for (let i = -1; i <= 1; i++) trace(under, x + i + p.x, y + p.y, u + i + p.x, v + p.y, i ? 1 : 10)
        }
      }
    }
  ),
  musashi: rig(
    'cut',
    88,
    [55, 31, 62],
    R(34, 36, 59, 15, 46, 11, 43, 32, 36, 35, 34, 42, 38, 45),
    L(24, 38, 7, 47, 15, 33, 18, 38, 22, 40, 12, 50),
    'thrust',
    { cheer: [-27, 2, -4, -2, 0] }
  ),
  // 2. Travellers and tricksters
  holmes: rig(
    'point',
    97,
    [56, 34, 62, [13, 56, 11, 61, 6, 65]],
    R(43, 34, 56, 15, 53, 12, 49, 24, 46, 30, 42, 35, 41, 40),
    L(28, 43, 5, 52, 20, 39, 27, 47, 29, 54, 18, 55, 12, 59),
    'wink',
    {
      keep: (x, y) => x >= 18 && x < 34 && y >= 56,
      watch: [-2, -2, -7],
      strike: [4, -2, 18, 2, -9, 12],
      down: [0, 3, 36]
    }
  ),
  houdini: rig(
    'ram',
    85,
    [40, 31, 54],
    R(37, 27, 47, 21, 41, 18, 40, 25, 37, 30, 38, 35),
    L(27, 23, 24, 31, 26, 20, 32, 23, 35, 28, 31, 35),
    'roar',
    { rear: [4, 16], spark: false, down: [0, 2, 39] }
  ),
  alice: rig(
    'cast',
    94,
    [60, 30, 64],
    R(37, 32, 46, 14, 42, 10, 40, 27, 37, 31, 36, 36),
    L(25, 39, 15, 54, 21, 40, 25, 49, 21, 58),
    'show',
    { down: [2, 2, 74], drop: 5, stride: 4, spark: true, watch: [0, 1, 6] }
  ),
  tesla: rig(
    'pulse',
    112,
    [39, 24, 56],
    R(32, 33, 44, 17, 35, 0, 33, 22, 31, 28, 32, 35, 32, 38),
    L(21, 40, 12, 60, 17, 39, 20, 44, 14, 57, 11, 65),
    'invoke',
    {
      strike: [3, -2, 1, 2, -5, 3],
      watch: [0, -1, -1],
      spark: true,
      down: [1, 3, 16],
      low: [0, 2, 6],
      stride: 5,
      tune: (p) => {
        p.a = 0
      }
    }
  ),
  earhart: rig(
    'aim',
    91,
    [41, 37, 55],
    R(46, 24, 47, 7, 45, 4, 46, 17, 44, 22, 44, 28),
    L(27, 23, 9, 27, 26, 14, 29, 25, 22, 34),
    'wink',
    { strike: [4, 0, 59, 3, -6, 52], down: [2, 3, 66], cheer: [-7, 1, -3, -6, 0], spark: false }
  ),
  david: rig(
    'throw',
    90,
    [51, 28, 59],
    {
      ...L(18, 30, 47, 14),
      test: (x, y) => (y <= 17 && (y < 16 || x < 22 || x > 34)) || (y >= 18 && y <= 30 && x <= (y < 25 ? 16 : 20))
    },
    R(32, 31, 56, 28, 40, 22, 33, 29, 33, 35),
    'rally',
    {
      strike: [2, -2, 8, 2, -31, 17],
      effect: 'aim',
      cheer: [-17, 0, -1, -5, 1],
      rear: [3, 25],
      low: [-1, 1, -12],
      down: [-1, 1, -72]
    }
  ),
  piper: rig(
    'cast',
    90,
    [41, [41, 41, 42, 48, 38, 51], 58],
    R(39, 22, 55, 22, 43, 17, 40, 23, 41, 32),
    L(24, 35, 8, 47, 19, 31, 23, 38, 22, 49, 19, 57),
    'show',
    {
      watch: [0, -1, -4],
      strike: [2, 0, -8, 2, 6, -2],
      cheer: [-17, 0, -1, -4, 0],
      music: true,
      highStep: true,
      keep: (x, y) => (y <= 51 && x < 42) || (x < 22 && y <= 57),
      stride: 5
    }
  ),
  blackbeard: rig(
    'aim',
    116,
    [54, 31, 60],
    R(40, 25, 60, 14, 51, 12, 43, 20, 40, 23, 40, 34),
    L(26, 41, 4, 51, 17, 41, 19, 48, 12, 60, 8, 64),
    'rally',
    { strike: [4, -1, -2, 2, 4, -11], down: [1, 3, 38], watch: [0, 0, -6] }
  ),
  napoleon: rig(
    'point',
    108,
    [51, 38, 57],
    R(44, 28, 57, 25, 44, 27, 44, 32, 45, 38),
    L(31, 40, 8, 51, 24, 40, 30, 43, 27, 53, 22, 62),
    'bow',
    {
      strike: [0, 0, 0, 2, 0, 0],
      effect: 'none',
      stride: 4,
      drop: 9,
      cheer: [-12, 0, -1, -2, 1],
      tune: (p) => {
        p.a = 0
        p.gx = 0
        p.gy = 0
      },
      prop: ({ arm, p, dot, trace }) => {
        if (!p.fx && p.glow !== 2) return
        const x = p.x + 43,
          y = p.y + 30,
          u = x + (p.glow === 2 ? 4 : [0, 1, 5, 10, 14, 11, 5][p.fx]),
          v = y + (p.glow === 2 ? -10 : [0, 4, 2, -1, -4, -3, 2][p.fx])
        for (let i = -2; i <= 2; i++) trace(arm, x, y + i, u, v + i, [0, 6, 4, 2, 0][i + 2])
        for (let i = -1; i <= 1; i++) trace(arm, u, v + i, u + 3, v + i - 1, [0, 9, 0][i + 1])
        trace(arm, u - 1, v - 2, u, v + 1, 8)
      },
      low: [0, 1, 6],
      down: [-1, 1, 8],
      spark: false
    }
  ),
  billy: rig(
    'aim',
    83,
    [46, 27, 56],
    { ...R(29, 38, 56, 49, 37, 34, 37, 37, 31, 38, 32, 40, 36, 43, 39, 45, 47, 50), socket: 6, fill: 0 },
    L(20, 22, 8, 25, 17, 20, 19, 25, 13, 29),
    'spin',
    { strike: [3, -3, -19, 2, -6, -28], cheer: [-47, 2, -3, -4, 0], watch: [1, 0, -3], down: [1, 1, 21] }
  ),
  lupin: rig(
    'throw',
    86,
    [43, 30, 55],
    R(40, 28, 52, 15, 48, 10, 46, 20, 40, 26, 40, 32, 40, 36),
    L(28, 38, 7, 52, 17, 38, 24, 42, 13, 58, 10, 61),
    'wink',
    { watch: [-1, -1, -7], cheer: [-8, 0, -3, -4, 1], down: [0, 2, 36] }
  ),
  jekyll: rig(
    'cast',
    103,
    [45, 28, 55],
    R(36, 29, 51, 10, 46, 6, 44, 21, 37, 26, 36, 32, 38, 35),
    L(18, 35, 10, 55, 12, 36, 17, 42, 15, 49, 10, 60),
    'invoke',
    { spark: true, watch: [-1, 1, -6], down: [1, 2, 57] }
  ),
  einstein: rig(
    'cast',
    112,
    [47, 26, 57],
    R(33, 32, 47, 19, 41, 13, 39, 25, 32, 29, 32, 36),
    L(23, 33, 18, 42, 18, 30, 21, 35, 20, 43),
    'show',
    { rear: [-2, -14], spark: true, stride: 5, watch: [1, 0, -5] }
  ),
  nemo: rig(
    'aim',
    113,
    [55, 30, 61],
    R(38, 20, 57, 10, 38, 5, 37, 14, 38, 23, 37, 29),
    L(24, 39, 6, 53, 19, 38, 21, 45, 15, 54, 13, 55),
    'guard',
    {
      keep: (x, y) => y === 55 && x <= 16,
      watch: [0, 0, -3],
      strike: [2, 1, 7, 2, -12, 2],
      cheer: [-17, 0, -1, -4, 0],
      down: [0, 1, 31]
    }
  ),
  bunyan: rig(
    'sweep',
    127,
    [45, 34, 56],
    {
      ...L(45, 16, 3, 14),
      socket: 1,
      test: (x, y) =>
        y < 12
          ? x <= 20
          : y < 22 &&
            (x <= (y <= 16 ? 23 : 13) ||
              (y <= 17 && x >= (y === 13 ? 42 : 41) && x < 48 && y >= 13) ||
              (x >= 58 && y >= 16) ||
              (x === 57 && y >= 17))
    },
    R(50, 25, 56, 13, 50, 9, 48, 16, 50, 22, 49, 31),
    'rally',
    {
      strike: [0, 0, 114, 2, 12, 123],
      behind: true,
      effect: 'none',
      rear: [0, 0],
      cheer: [24, 0, 0, -4, 0],
      down: [0, 1, -14],
      low: [0, 0, -5],
      tune: (p) => {
        p.gx = 0
        p.gy = 0
        if (p.x === -1 && p.y === 3 && p.s === 3) p.a = -6
        if (p.fx >= 2) {
          p.a = [30, 112, 123, 31][p.fx - 2]
          p.gy = [0, 10, 10, 0][p.fx - 2]
        }
      },
      prop: ({ under, liftBlade, swing, p, trace }) => {
        if (!p.a) return
        // Erase the old grip extension from the rotating mask and redraw
        // a single straight haft all the way through the clenched fist.
        liftBlade((x, y) => (y < 12 ? x <= 20 : y <= 16 ? x < 16 : x <= 13))
        haft(under, trace, p, swing(13, 14), [52, 16], 10, [0, 7, 4, 4, 0])
        for (let i = 0; i < 4; i++) trace(under, 41 + p.x, 14 + i + p.y, 41 + p.x + i, 14 + i + p.y, 0)
      }
    }
  ),
  // 3. Standards, sabers and bows
  joan: rig(
    'staff',
    100,
    [48, 33, 58],
    {
      ...R(40, 27, 55, 1),
      test: (x, y) =>
        y < 14 ||
        (y <= 19 && (x >= 37 || x <= 18)) ||
        (y >= 20 && y <= 33 && x >= 40) ||
        (y >= 34 && y <= 47 && x >= 46 - Math.floor((y - 34) / 4)) ||
        (y >= 62 && x < 44 && x >= 38)
    },
    L(24, 42, 6, 60, 15, 44, 24, 47, 12, 61, 9, 64),
    'invoke',
    {
      strike: [2, 0, 9, 1, -4, 7],
      tune: (p) => {
        if (!p.fall) p.a = 0
      },
      prepaint: ({ swing, p, under, trace }) => {
        if (!(p.a || p.gx || p.gy || p.x || p.y)) return
        const [x, y] = swing(45, 42),
          [u, v] = swing(40, 70)
        for (let i = -1; i <= 1; i++) trace(under, x + i + p.x, y + p.y, u + i + p.x, v + p.y, i ? 0 : 6)
      },
      watch: [1, 0, 1],
      cheer: [-4, 1, -5, -4, 0],
      down: [1, -1, 26],
      keep: (x, y) => y < 67 && x > 19 && x < 39,
      low: [0, 1, 3]
    }
  ),
  odysseus: rig(
    'sweep',
    115,
    [53, 33, 59],
    {
      ...L(26, 33, 3, 68, 24, 33, 20, 40, 25, 49, 18, 54, 15, 62, 11, 71),
      limit: [22, 33, 20, 42, 20, 48, 15, 52, 10, 56, 0, 61]
    },
    R(52, 25, 59, 24, 47, 17, 50, 25, 49, 32),
    'show',
    {
      strike: [2, -3, -109, 2, 6, -115],
      effect: 'none',
      cheer: [18, 0, -5, -3, 0],
      low: [0, -2, 4],
      down: [2, -1, 29],
      rear: [1, 27],
      tune: (p) => {
        if (p.fx === 2) {
          p.gy = -9
          p.a = -31
        }
        if (p.fx >= 3) {
          p.gy = 2
          p.a = Math.max(p.a, -100)
        }
      }
    }
  ),
  zorro: rig(
    'jab',
    78,
    [49, 32, 58],
    R(36, 33, 63, 26, 42, 23, 40, 27, 35, 33, 36, 36),
    L(26, 32, 2, 49, 17, 28, 18, 37, 18, 41, 13, 54, 9, 57),
    'thrust',
    {
      keep: (x, y) => x > 17 && x < 25 && y < 63,
      strike: [6, 1, 9, 3, -7, 13],
      watch: [0, -1, 4],
      low: [-1, 1, 6],
      down: [0, 4, 39]
    }
  ),
  helsing: rig(
    'cast',
    98,
    [47, 34, 55],
    R(40, 24, 53, 2, 47, 1, 46, 17, 39, 22, 39, 29),
    L(26, 42, 6, 55, 20, 40, 26, 46, 18, 56, 13, 62),
    'invoke',
    { strike: [3, 0, 22, 2, -7, 18], watch: [-1, 0, -4], down: [1, 2, 50], spark: true }
  ),
  genghis: rig(
    'bow',
    110,
    [56, 32, 61],
    R(43, 39, 59, 21, 52, 15, 53, 23, 46, 33, 44, 36, 43, 43, 47, 50),
    L(22, 36, 3, 51, 14, 32, 16, 40, 12, 53, 7, 62),
    'thrust',
    {
      strike: [4, -3, -8, 3, 7, -5],
      tune: (p) => {
        if (!p.fall) p.a = 0
      },
      watch: [1, -1, 5],
      low: [0, 2, 7]
    }
  ),
  tin: rig(
    'smash',
    122,
    [44, 32, 56],
    {
      ...L(46, 24, 10, 10),
      socket: 1,
      test: (x, y) =>
        (x <= (y <= 15 ? 22 : y >= 20 ? 16 : 25) && y >= 5 && y <= 21) ||
        (y >= 17 && y <= 20 && x >= 23 && x <= 29 && y >= 17 + (x > 26 ? 1 : 0)) ||
        (y >= 21 && y <= 24 && x >= 39 && x <= 45 && y >= 21 + (x > 43 ? 1 : 0)) ||
        (x >= 51 && y >= 24 && y <= 27)
    },
    R(42, 27, 50, 25, 46, 21, 43, 27, 42, 36),
    'high',
    {
      strike: [2, 5, 107, 3, 9, 118],
      rear: [0, 0],
      behind: true,
      effect: 'none',
      cheer: [48, 0, -2, -2, 0],
      watch: [0, -1, 4],
      low: [0, 1, -7],
      down: [0, -3, -21],
      prop: ({ under, liftBlade, swing, p, trace, dot }) => {
        if (!(p.a || p.gx || p.gy)) return
        liftBlade((x, y) => x <= 16 || (y <= 16 && x <= 20))
        // Paint the metal lip hidden beneath the shaft. The chin, collar
        // and breastplate stay together when the axe clears the shoulder.
        const rows = ['       0000', '    0002444', '   064bb962', '  0246b99b6']
        rows.forEach((row, j) =>
          [...row].forEach((c, i) => {
            if (c !== ' ') dot(under, p.x + 21 + i, p.y + 17 + j, parseInt(c, 16))
          })
        )
        for (let i = 0; i < 4; i++)
          trace(under, 38 + p.x, 21 + i + p.y, 39 + p.x + Math.floor(i * 0.7), 21 + i + p.y, 0)
        haft(under, trace, p, swing(14, 16), [48, 23], 8, [0, 9, 0])
      }
    }
  ),
  hannibal: rig(
    'point',
    102,
    [50, 32, 58],
    R(39, 24, 60, 18, 43, 16, 38, 21, 38, 27),
    L(24, 30, 4, 49, 19, 20, 24, 25, 19, 33, 23, 40, 20, 52, 17, 59),
    'rally',
    { strike: [4, -1, -5, 2, -16, 8], down: [-1, 2, 37], spark: false, watch: [0, 0, 4] }
  ),
  hook: rig(
    'cut',
    113,
    [57, 32, 63],
    R(44, 30, 58, 13, 50, 7, 47, 20, 43, 28, 44, 35),
    L(28, 12, 8, 10, 36, 0, 28, 8, 20, 17, 12, 21),
    'roar',
    { strike: [4, 0, 45, 3, -26, 48], watch: [0, -1, -8], down: [0, 3, 55] }
  ),
  ahab: rig(
    'jab',
    126,
    [52, 32, 60],
    R(40, 28, 58, 24, 51, 18, 40, 23, 38, 27, 38, 32),
    L(21, 44, 5, 51, 14, 37, 17, 46, 15, 57, 11, 62),
    'rally',
    { strike: [5, 0, 4, 3, -12, 8], stride: 4, down: [1, 1, 35], spark: false }
  ),
  gilgamesh: rig(
    'cut',
    121,
    [56, 28, 62],
    {
      ...L(47, 19, 10, 7),
      socket: 1,
      test: (x, y) =>
        y <= 23 &&
        (x <= (y < 16 ? 22 : 18) || (x >= 41 && x < 44 && y >= 17 && y <= 19) || (x >= 50 && y >= 19 && y <= 21))
    },
    L(19, 32, 16, 44, 21, 30, 22, 33, 20, 37, 20, 40, 22, 46),
    'roar',
    {
      rear: [-3, -14],
      behind: true,
      strike: [0, 0, 111, 2, 16, 128],
      effect: 'none',
      cheer: [32, 0, -1, -5, 0],
      keep: (x, y) => x > 18 && x < 37 && y < 65,
      down: [0, 0, -12],
      tune: (p) => {
        p.gx = 0
        p.gy = 0
        if (p.fx === 2) p.a = 42
      },
      prop: ({ liftBlade, under, swing, p, trace }) => {
        if (!p.a) return
        liftBlade((x, y) => x <= 18)
        haft(under, trace, p, swing(16, 14), [47, 19], 9, [1, 7, 1])
      }
    }
  ),
  heimdall: rig(
    'pulse',
    110,
    [53, 29, 60],
    R(39, 23, 55, 2, 43, 0, 41, 12, 39, 20, 40, 27),
    L(22, 31, 4, 48, 18, 26, 22, 31, 17, 44, 22, 56, 15, 59),
    'invoke',
    { strike: [1, -2, -12, 1, 7, -5], cheer: [-9, 0, -3, -3, 0], watch: [0, 0, -3], down: [1, 3, 46] }
  ),
  apollo: rig(
    'bow',
    96,
    [51, 29, 58],
    R(34, 26, 59, 23, 41, 3, 38, 12, 35, 20, 33, 26, 35, 32, 39, 45, 45, 48),
    L(21, 36, 5, 46, 14, 34, 21, 39, 24, 46, 17, 54),
    'high',
    {
      strike: [2, 0, 0, 3, 0, 0],
      effect: 'none',
      prop: ({ p, arm, dot, trace, swing, effects }) => {
        if (!p.fx || p.fx < 3) return
        for (let y = 21; y <= 24; y++)
          for (let x = 34; x <= 60; x++) {
            if ((y === 22 || y === 23 || x >= 55) && !(x >= 50 && x <= 52)) {
              const [u, v] = swing(x, y)
              dot(arm, u + p.x, v + p.y, -1)
            }
          }
        if (p.fx === 5) return
        const x = p.fx === 3 ? 71 : 84,
          y = 22 + p.y
        trace(effects, x - 17, y, x, y, 3)
        trace(effects, x - 17, y + 1, x, y + 1, 0)
        dot(effects, x - 1, y - 1, 11)
        dot(effects, x - 1, y + 1, 11)
      },
      watch: [0, -1, -1],
      cheer: [-18, 1, -4, -2, 0],
      down: [1, 2, 20],
      low: [-2, 4, 8]
    }
  ),
  puss: rig(
    'jab',
    84,
    [56, 30, 62],
    R(37, 41, 50, 47, 42, 34, 37, 38, 36, 43, 44, 45, 41, 55),
    L(25, 42, 10, 49, 18, 32, 24, 37, 21, 47, 20, 53),
    'high',
    { strike: [4, -3, -33, 2, 16, -21], watch: [1, 0, -5], down: [-1, 0, 19], spark: true }
  ),
  hermes: rig(
    'staff',
    68,
    [46, 29, 55],
    R(39, 34, 54, 19, 48, 14, 46, 29, 41, 33, 40, 40),
    L(24, 42, 6, 46, 15, 38, 22, 42, 16, 49, 11, 52),
    'leap',
    { stride: 6, highStep: true, keep: (x, y) => x > 28 && y <= 49, down: [-1, 1, 34] }
  ),
  aladdin: rig(
    'cast',
    87,
    [50, 25, 58],
    R(38, 33, 56, 22, 43, 17, 41, 25, 36, 32, 38, 42),
    L(24, 26, 13, 39, 17, 24, 21, 30, 16, 39, 11, 45),
    'invoke',
    { rear: [-3, -9], watch: [0, -1, -4], spark: true, down: [1, 1, 22] }
  ),
  // 4. Casters, long robes and carried lights
  medusa: rig(
    'cast',
    98,
    [45, 36, 55],
    R(37, 28, 56, 21, 45, 17, 38, 23, 35, 30),
    L(28, 34, 9, 41, 18, 32, 25, 34, 16, 43),
    'invoke',
    {
      rear: [-4, -17],
      stride: 5,
      cheer: [-2, 3, -2, 4, 0],
      tune: (p) => {
        p.gy = Math.max(-2, p.gy)
        p.a = Math.max(-3, p.a)
      },
      watch: [1, -1, 5],
      down: [0, 1, 33],
      spark: true,
      keep: (x, y) => x < 33 && y <= 53
    }
  ),
  dracula: rig(
    'claw',
    108,
    [48, 33, 57],
    R(43, 28, 59, 15, 52, 10, 45, 21, 42, 27, 45, 34),
    L(28, 26, 2, 43, 18, 22, 28, 28, 27, 34, 14, 41, 10, 55, 8, 63),
    'roar',
    {
      spark: false,
      strike: [5, 1, 29, 3, -12, 42],
      down: [0, 4, 47],
      keep: (x, y) => y < 67 && x >= (y < 54 ? 32 : y < 59 ? 28 : 23) && x <= 44
    }
  ),
  zeus: rig(
    'throw',
    117,
    [48, 29, 57],
    { ...L(25, 28, 54, 7), test: (x, y) => y <= 12 || (y <= 17 && x < 22) || (y >= 18 && y <= 28 && x <= 26) },
    R(48, 37, 60, 34, 54, 29, 50, 33, 46, 36, 51, 42),
    'praise',
    {
      rear: [3, 20],
      strike: [1, -1, 11, 3, -12, 13],
      watch: [0, 0, -2],
      cheer: [0, 0, -4, -5, 0],
      low: [-1, 2, -4],
      down: [1, 4, -17],
      spark: true,
      keep: (x, y) => x >= 19 && x <= 36 && y < 65
    }
  ),
  poseidon: rig(
    'staff',
    120,
    [46, 36, 57],
    R(44, 27, 55, 2, 46, 0, 46, 18, 43, 25, 44, 31, 46, 38, 44, 45),
    L(25, 47, 1, 55, 8, 46, 13, 48, 25, 51, 19, 58, 8, 65),
    'invoke',
    {
      strike: [3, -1, 32, 3, -9, 40],
      watch: [1, 0, -2],
      low: [-1, -1, 7],
      down: [1, 2, 44],
      spark: true,
      keep: (x, y) => y < 64 && x > 21 && x < 38
    }
  ),
  merlin: rig(
    'cast',
    126,
    [58, 32, 63],
    R(45, 29, 53, 15, 52, 11, 47, 20, 42, 30, 42, 35, 46, 45, 45, 50, 44, 55),
    L(27, 35, 6, 51, 16, 31, 24, 37, 22, 43, 14, 54, 10, 64),
    'invoke',
    { spark: true, watch: [1, -2, -1], low: [-1, 2, 6], stride: 4, down: [-1, 3, 13] }
  ),
  midas: rig(
    'cast',
    121,
    [44, 34, 57],
    R(40, 27, 51, 12, 44, 9, 41, 21, 39, 28, 40, 37, 42, 41),
    L(26, 31, 17, 45, 21, 25, 24, 33, 22, 42, 20, 48),
    'praise',
    { spark: true, robe: 0.85, down: [1, 2, 33], watch: [1, 0, -4], strike: [5, 1, 26, 2, -9, 28] }
  ),
  ra: rig(
    'staff',
    111,
    [49, 33, 59],
    R(44, 35, 55, 14, 50, 10, 49, 28, 43, 32, 45, 39, 52, 40, 52, 70),
    L(25, 31, 3, 55, 16, 30, 22, 37, 22, 44, 19, 56, 14, 66),
    'invoke',
    { strike: [3, -2, 13, 2, -6, 11], low: [-1, -3, 5], down: [1, -4, 21], spark: true }
  ),
  reaper: rig(
    'sweep',
    129,
    [47, 30, 57],
    {
      ...R(44, 29, 62, 9),
      test: (x, y) =>
        y < 9 ||
        (y <= 22 && x >= (y < 14 ? 48 : 51)) ||
        (y >= 23 && y <= 33 && x >= 48) ||
        (y > 33 && y <= 42 && x >= 43)
    },
    L(26, 39, 3, 59, 12, 28, 21, 33, 26, 40, 17, 55, 12, 62),
    'high',
    {
      robe: 1.3,
      behind: true,
      strike: [1, -2, 30, 3, -9, 38],
      prop: ({ swing, p, trace, under }) => {
        if (!p.a && !p.gx && !p.gy) return
        const a = swing(53, 26)
        for (let d = -1; d <= 1; d++) trace(under, a[0] + p.x + d, a[1] + p.y, 42 + p.x + d, 37 + p.y, d ? 1 : 8)
      },
      cheer: [-8, 1, -4, -3, 0],
      down: [-2, 3, 18],
      low: [-2, 0, -3]
    }
  ),
  sandman: rig(
    'cast',
    80,
    [58, 31, 64],
    R(39, 34, 55, 30, 45, 26, 42, 30, 38, 33, 43, 42),
    L(25, 11, 6, 17, 40, 0, 38, 6, 26, 19, 16, 24),
    'show',
    { rear: [2, -10], stride: 4, watch: [1, 0, 4], down: [1, 1, 51] }
  ),
  snowqueen: rig(
    'cast',
    113,
    [43, 29, 54],
    R(46, 29, 56, 17, 48, 5, 49, 23, 45, 27, 45, 33),
    L(28, 44, 3, 55, 20, 30, 22, 39, 26, 43, 17, 51, 9, 60),
    'invoke',
    { robe: 1.2, spark: true, down: [2, 1, 42], watch: [-1, 0, -6], strike: [2, -3, 18, 1, -12, 14] }
  ),
  odin: rig(
    'staff',
    124,
    [55, 32, 61],
    R(50, 33, 55, 3, 52, 0, 50, 25, 49, 34, 53, 38, 53, 71),
    L(29, 32, 4, 53, 17, 29, 24, 36, 26, 43, 15, 54, 10, 63),
    'invoke',
    { strike: [2, -3, 19, 2, -5, 22], watch: [0, 0, -2], low: [-1, -3, 4], down: [-1, -4, 21], spark: true }
  ),
  hades: rig(
    'pulse',
    126,
    [45, 31, 58],
    L(21, 31, 8, 17, 17, 11, 17, 19, 16, 27, 20, 30, 20, 38),
    R(50, 28, 56, 2, 46, 0, 49, 19, 46, 25, 49, 31),
    'praise',
    {
      robe: 1.05,
      spark: true,
      watch: [1, -1, -4],
      rear: [-2, 14],
      strike: [2, -4, 22, 1, -9, 25],
      down: [-1, 1, -15]
    }
  ),
  athena: rig(
    'cast',
    110,
    [48, 31, 57],
    R(40, 32, 54, 13, 46, 8, 44, 25, 39, 30, 41, 34),
    L(24, 33, 8, 56, 20, 23, 20, 29, 23, 35, 19, 46, 14, 56, 9, 65),
    'invoke',
    {
      robe: 0.46,
      strike: [3, -2, 8, 2, -4, 9],
      fixed: (x, y) => y >= 36 && x >= 32 && Math.hypot((x - 45) / 0.8, y - 53) <= 18,
      watch: [1, 0, -5],
      down: [-1, 3, 18]
    }
  ),
  nightingale: rig(
    'cast',
    94,
    [55, 30, 63],
    R(43, 33, 54, 30, 48, 26, 43, 31, 42, 36, 42, 40),
    L(24, 38, 10, 51, 15, 35, 18, 41, 16, 46, 12, 57),
    'rally',
    {
      stride: 4,
      watch: [0, -1, 6],
      prop: ({ p, effects, dot, palette }) => {
        if (p.glow || p.fx) for (let i = 0; i < 4; i++) dot(effects, 36 + p.x, 45 + p.y + i, palette[0])
      },
      drop: 8,
      down: [0, 2, 26]
    }
  ),
  leonardo: rig(
    'pulse',
    113,
    [51, 26, 60],
    R(36, 31, 56, 25, 44, 18, 35, 25, 32, 32, 37, 38, 40, 41),
    L(22, 45, 5, 54, 15, 43, 22, 48, 15, 55, 10, 60),
    'show',
    { watch: [0, -1, -4], strike: [4, -2, -6, 1, 4, 3], down: [1, 1, 19] }
  ),
  // 5. Brawlers and beasts
  monster: rig(
    'claw',
    142,
    [54, 29, 62],
    R(41, 30, 60, 15, 51, 9, 46, 20, 38, 25, 40, 32, 43, 38),
    L(21, 36, 4, 58, 15, 27, 19, 36, 15, 46, 14, 55, 7, 63),
    'roar',
    { strike: [4, 0, 24, 3, -14, 32], watch: [1, 1, -4], down: [1, 3, 42], spark: false }
  ),
  invisible: rig(
    'ram',
    102,
    [47, 33, 56],
    R(45, 28, 59, 15, 55, 10, 55, 21, 47, 26, 45, 31, 49, 34),
    L(36, 14, 6, 19, 30, 8, 35, 14, 20, 21),
    'show',
    { wave: flick, strike: [6, -3, 23, 2, -12, 28], watch: [1, -1, 6], down: [1, 3, 46], spark: false }
  ),
  santa: rig(
    'throw',
    104,
    [54, 34, 61],
    R(50, 41, 60, 40, 55, 36, 51, 38, 48, 45, 50, 48),
    L(23, 30, 5, 38, 20, 9, 24, 20, 20, 32, 14, 41, 14, 50),
    'roar',
    { cheer: [-56, 2, -4, -4, 0], strike: [4, -4, -17, 2, 14, -5], watch: [0, 0, -7], stride: 5, airLeg: true }
  ),
  gingerbread: rig(
    'ram',
    66,
    [54, 29, 61],
    R(39, 44, 50, 38, 46, 36, 40, 39, 37, 45, 39, 49),
    L(23, 40, 17, 47, 23, 34, 26, 39, 22, 49),
    'roar',
    { rear: [-6, -13], airLeg: true, stride: 5, drop: 7, watch: [1, 0, -8], spark: false }
  ),
  shere: rig(
    'claw',
    89,
    [54, 25, 61],
    R(46, 44, 60, 47, 48, 32, 44, 41, 46, 47, 48, 57),
    L(12, 45, 15, 31, 19, 26, 19, 34, 10, 38, 7, 46),
    'roar',
    {
      wave: flick,
      plant: 'right',
      lunge: 5,
      extra: paw(24, 53, (x, y) => y >= 54 && x > 16 && x < (y <= 60 ? 28 : 32), 2),
      strike: [3, 1, 11, 2, -10, 15],
      cheer: [-19, 0, -1, 4, 0],
      watch: [0, 1, 4],
      low: [-1, 2, 6],
      down: [1, 1, 12],
      drop: 6,
      spark: false
    }
  ),
  cerberus: rig(
    'ram',
    105,
    [56, 36, 61],
    R(42, 32, 61, 25, 44, 23, 41, 30, 41, 35, 47, 37),
    L(20, 39, 7, 32, 16, 24, 16, 33, 12, 39, 14, 46),
    'roar',
    {
      wave: flick,
      extra: {
        x: 35,
        y: 24,
        test: (x, y) => y < 23 && x >= 27,
        motion: (p) => [p.fx ? 2 : 0, (p.s * 0.5) | 0, p.s * 2]
      },
      low: [0, 2, 4],
      down: [0, 4, 12],
      strike: [3, 0, 9, 2, -6, 6],
      spark: false,
      cheer: [-6, 0, -1, 3, 0],
      tune: (p) => {
        p.gy = Math.max(-1, p.gy)
        p.a = Math.max(-6, Math.min(6, p.a))
      },
      keep: (x, y) => x >= 31 && x < 38 && y < 59
    }
  ),
  cheshire: rig(
    'claw',
    78,
    [64, 37, 66],
    { ...R(38, 54, 51, 48), test: (x, y) => y >= 41 && y <= 63 && x >= 25 && !(y <= 43 && x >= 33 && x <= 43) },
    L(19, 53, 38, 32, 46, 24, 46, 40, 44, 43, 23, 44, 18, 51, 14, 58),
    'wink',
    {
      wave: (p) => [0, 0, p.s],
      stride: 2,
      drop: 3,
      low: [0, 1, 4],
      down: [0, 0, 9],
      strike: [2, -1, 6, 1, -9, 12],
      cheer: [-8, 0, -2, 5, 0],
      spark: false
    }
  ),
  wolf: rig(
    'pulse',
    90,
    [56, 16, 62],
    R(37, 45, 61, 49, 33, 34, 32, 43, 34, 49, 36, 57),
    L(15, 52, 7, 34, 24, 29, 19, 41, 13, 51, 10, 53),
    'roar',
    {
      wave: flick,
      extra: paw(36, 59, (x, y) => y >= 58 && x >= (y < 62 ? 33 : 32), 2),
      breath: true,
      strike: [3, 0, -8, 2, 4, 1],
      watch: [1, 0, 4],
      down: [-1, 1, 12],
      low: [0, 1, 6],
      cheer: [-14, 1, -1, 4, 0],
      spark: false
    }
  ),
  werewolf: rig(
    'claw',
    85,
    [47, 31, 57],
    R(42, 32, 57, 23, 52, 18, 47, 26, 41, 31, 40, 39),
    L(24, 32, 12, 49, 17, 26, 22, 33, 19, 43, 20, 48, 19, 55),
    'roar',
    { rear: [1, -5], strike: [5, 2, 41, 3, -18, 53], down: [0, 3, 38], spark: false }
  ),
  bigfoot: rig(
    'sweep',
    133,
    [48, 31, 57],
    R(46, 31, 52, 51, 47, 26, 43, 35, 47, 43, 46, 54),
    L(21, 32, 15, 49, 17, 25, 21, 34, 20, 43, 19, 51),
    'rally',
    {
      rear: [5, -8],
      strike: [2, -1, -51, 2, 11, -61],
      cheer: [-71, 1, 0, 5, 0],
      low: [-2, 0, 6],
      down: [-2, 0, 12],
      spark: false
    }
  ),
  mummy: rig(
    'point',
    128,
    [45, 23, 55],
    R(32, 21, 60, 16, 48, 9, 36, 16, 32, 23, 40, 24),
    L(23, 14, 5, 15, 22, 4, 29, 11, 14, 19),
    'rally',
    {
      wave: flick,
      extra: {
        x: 29,
        y: 29,
        test: (x, y) => y >= 24 && y <= 43 && x >= 31,
        motion: (p) => [p.fx ? 3 : 0, p.s, p.s * 3]
      },
      down: [1, 1, 33],
      watch: [-1, 1, 3],
      spark: false
    }
  ),
  tortoise: rig(
    'ram',
    145,
    [61, 32, 65],
    R(43, 49, 57, 37, 44, 33, 42, 43, 42, 51, 41, 55),
    L(22, 61, 5, 64, 17, 54, 29, 58, 23, 62, 15, 65),
    'show',
    {
      stride: 3,
      drop: 4,
      keep: (x, y) => y < 65 && x < 15,
      watch: [1, 0, 3],
      strike: [3, 1, 10, 1, -8, 9],
      cheer: [-9, 0, -2, -4, 0],
      down: [-4, 1, 14],
      low: [-2, 1, 10],
      spark: false
    }
  ),
  mowgli: rig(
    'ram',
    81,
    [56, 17, 63],
    { ...R(30, 50, 34, 68), test: (x, y) => y >= 48 && x >= 30 && x <= (y < 69 ? 34 : 38) },
    L(15, 46, 4, 57, 12, 42, 11, 46, 9, 52, 7, 58),
    'rally',
    {
      rear: [4, -9],
      extra: {
        x: 42,
        y: 61,
        test: (x, y) => (x > 34 && y >= 43) || (x >= 32 && y >= 60 && x > 33),
        motion: (p) => [
          -p.x + beat(p, [0, 2, 3, 3, 1, -1, -2, -2], p.fx ? 7 : 0),
          -p.y + beat(p, [0, -1, -2, -1, 0, -1, -2, -1]),
          0
        ]
      },
      strike: [-1, -2, -22, 2, 2, -14],
      cheer: [-39, -1, -1, -3, 0],
      down: [0, 0, -4],
      low: [0, -1, -10],
      spark: false
    }
  ),
  cyclops: rig(
    'smash',
    138,
    [53, 30, 61],
    {
      ...R(34, 15, 56, 8),
      socket: 34,
      seam: (x, y) => x < 21 || x >= 53,
      test: (x, y) => y <= 17 || (y === 18 && (x < 21 || x > 52))
    },
    L(22, 29, 11, 18, 14, 11, 16, 16, 16, 25, 22, 31),
    'praise',
    {
      rear: [0, 0],
      effect: 'none',
      spark: false,
      watch: [0, 1, 1],
      strike: [3, 0, 4, 1, -3, 6],
      low: [-1, 1, -2],
      cheer: [1, 1, -2, 1, 0],
      down: [2, 2, 7],
      // Expose the curls previously hidden by the boulder.
      prepaint: ({ under, p, dot }) => {
        if (p.gy >= 0) return
        const curls = [
          '           111     11',
          '     1111116661111166111',
          '  1116661111666666111666111',
          '11666111666111666111666111111'
        ]
        curls.forEach((row, j) =>
          [...row].forEach((c, i) => {
            if (c !== ' ') dot(under, 21 + i + p.x, 14 + j + p.y, Number(c))
          })
        )
      },
      tune: (p) => {
        p.a = 0
        p.gx = Math.sign(p.gx)
        p.gy = Math.max(-2, Math.min(1, p.gy))
        if (p.fx) {
          p.gx = [-2, 0, 2, 2, 1][p.fx - 1]
          p.gy = [-1, -5, -2, 1, -1][p.fx - 1]
          if (p.fx === 3) p.x = 6
        }
      }
    }
  ),
  loki: rig(
    'cast',
    90,
    [48, 25, 58],
    R(43, 32, 58, 11, 49, 6, 48, 19, 44, 27, 41, 34, 46, 39),
    L(27, 18, 11, 16, 31, 1, 34, 10, 25, 18, 17, 22),
    'invoke',
    {
      watch: [1, 0, -4],
      cheer: [-16, 0, -3, -5, 0],
      highStep: true,
      kneePivot: [41, 47],
      keep: (x, y) => x > 12 && x < 21 && y < 52,
      low: [-1, 2, 10],
      down: [2, 2, 47],
      spark: true
    }
  ),
  // 6. Riders, flight, and characters that travel without a human stride
  horseman: rig(
    'throw',
    92,
    [56, [23, 56, 16, 62, 11, 71], 62],
    R(41, 24, 57, 14, 43, 1, 44, 17, 40, 22, 44, 25),
    L(26, 28, 4, 29, 18, 11, 22, 18, 30, 25, 28, 34, 15, 39, 12, 44),
    'invoke',
    {
      watch: [0, -1, 6],
      plant: 'left',
      drop: 6,
      extra: {
        x: 43,
        y: 53,
        test: (x, y) => y >= 51 && x >= 35,
        motion: (p) => [0, 0, beat(p, [-6, -12, -17, -7, 4, 12, 9, 2], p.s * 2)]
      },
      strike: [4, -1, 34, 3, -18, 41],
      down: [1, 2, 46],
      spark: true
    }
  ),
  mermaid: rig(
    'pulse',
    82,
    [72, 32, 64],
    R(43, 23, 59, 13, 52, 9, 46, 18, 42, 23, 44, 29),
    L(33, 20, 12, 30, 32, 9, 34, 16, 25, 23, 29, 30, 19, 37),
    'praise',
    {
      flying: true,
      wave: flick,
      extra: {
        x: 29,
        y: 46,
        test: (x, y) => y > 44,
        motion: (p) => [0, 0, beat(p, [-6, 0, 6, 13, 9, 4, 1, -4], p.fall ? 17 : p.s * 2)]
      },
      strike: [2, -2, 12, 2, -8, 16],
      down: [0, 0, 47],
      spark: true
    }
  ),
  peter: rig(
    'jab',
    77,
    [72, 32, 61],
    { ...R(39, 34, 55, 23, 51, 21, 46, 28, 44, 29, 40, 32, 38, 35), socket: 4 },
    L(26, 32, 7, 40, 19, 27, 26, 33, 17, 40, 14, 43),
    'leap',
    {
      flying: true,
      rear: [-3, -27],
      extra: {
        x: 24,
        y: 50,
        test: (x, y) => y >= 50,
        motion: (p) => [0, 0, beat(p, [-7, 0, 7, 12, 5, 1, -4, -6], p.fall ? 21 : p.s)]
      },
      strike: [4, -1, 14, 2, -7, 11],
      down: [0, 0, 51],
      spark: false
    }
  ),
  pigs: rig(
    'bash',
    105,
    [59, 32, 64],
    { ...R(39, 46, 50, 53, 44, 42, 39, 46, 40, 53, 46, 55), socket: 5 },
    L(23, 44, 28, 53, 23, 41, 22, 44, 24, 47, 30, 52, 32, 55),
    'roar',
    {
      fixed: (x, y) => y >= 55 && x >= (y < 59 ? 48 : y < 62 ? 38 : y < 64 ? 26 : 17),
      stride: 3,
      drop: 5,
      watch: [0, -1, 3],
      rear: [-2, 3],
      low: [-2, -1, 12],
      strike: [3, -3, -33, 1, 6, -31],
      cheer: [-43, 1, -2, 1, 0],
      down: [0, 0, 0],
      spark: false
    }
  ),
  michael: rig(
    'cut',
    98,
    [53, 31, 61],
    R(41, 36, 63, 15, 51, 12, 47, 28, 44, 36, 41, 42),
    L(29, 29, 4, 16, 29, 0, 28, 13, 26, 25, 23, 31, 22, 34, 12, 35, 10, 39, 6, 44, 2, 51),
    'high',
    { wave: wing, cheer: [-29, 1, -3, -6, 0], strike: [2, -2, 44, 3, -29, 52], watch: [1, 0, 2], down: [0, 2, 50] }
  ),
  suntzu: rig(
    'pulse',
    120,
    [42, 31, 55],
    R(39, 44, 55, 32, 41, 26, 40, 35, 36, 43, 40, 47, 46, 49, 47, 57),
    L(29, 22, 10, 22, 20, 13, 31, 18, 21, 23, 14, 25),
    'show',
    {
      robe: 0.6,
      wave: flick,
      watch: [0, -1, -3],
      strike: [3, -1, -9, 1, 5, -12],
      cheer: [-17, 0, -2, -3, 0],
      low: [0, 1, 7],
      down: [1, 2, 23],
      drop: 8
    }
  ),
  pegasus: rig(
    'leap',
    85,
    [53, 31, 61],
    R(42, 29, 56, 24, 42, 4, 38, 13, 39, 20, 38, 25, 40, 27),
    L(32, 34, 6, 11, 31, 5, 27, 16, 30, 28, 34, 33, 28, 39, 9, 41),
    'leap',
    {
      wave: wing,
      extra: {
        x: 46,
        y: 37,
        test: (x, y) => x >= 48 && y >= 28 && y < 52,
        motion: (p) => [0, 0, beat(p, [-7, -13, -20, -7, 1, 12, 18, 6], p.fall ? 36 : p.s * 2)]
      },
      low: [-1, 2, 7],
      strike: [1, 0, -8, 2, 8, -11],
      cheer: [-11, 1, -1, -5, 0],
      down: [0, 1, 19],
      spark: false,
      keep: (x, y) => y <= 62 && x < 18,
      drop: 7,
      tune: (p) => {
        p.gx = Math.sign(p.gx)
        p.gy = Math.sign(p.gy)
        p.a = Math.round(p.a * 0.45)
      }
    }
  ),
  tinker: rig(
    'cast',
    69,
    [72, 31, 63],
    { ...R(41, 40, 51, 30, 48, 29, 45, 36, 44, 39, 40, 40, 40, 43), socket: 5 },
    L(28, 36, 10, 30, 21, 16, 24, 26, 30, 35, 27, 42, 19, 47),
    'wink',
    {
      wave: wing,
      flying: true,
      extra: {
        x: 30,
        y: 49,
        test: (x, y) => y >= 49,
        motion: (p) => [0, 0, beat(p, [-4, 4, 9, 13, 6, 1, -6, -9], p.fall ? 14 : p.s)]
      },
      watch: [1, 0, -7],
      strike: [3, 0, 20, 2, -18, 12],
      down: [1, 2, 47],
      spark: true
    }
  ),
  buddha: rig(
    'pulse',
    155,
    [50, 32, 58],
    R(39, 43, 48, 27, 45, 23, 42, 35, 39, 41, 37, 48),
    L(24, 44, 20, 51, 21, 37, 24, 44, 22, 51),
    'praise',
    {
      robe: 0.55,
      rear: [-1, 1],
      strike: [2, 0, 3, 1, -4, 4],
      cheer: [-4, 1, -3, -3, 0],
      down: [-1, 2, 33],
      watch: [0, 0, -2],
      drop: 5,
      low: [0, 1, 9],
      spark: true
    }
  ),
  witch: rig(
    'cast',
    81,
    [72, 32, 61],
    { ...R(54, 39, 59, 31, 52, 28, 50, 34, 49, 38, 54, 39), socket: 2 },
    L(29, 28, 7, 40, 24, 13, 21, 22, 26, 29, 28, 39, 16, 49, 11, 54),
    'invoke',
    {
      flying: true,
      wave: flick,
      cheer: [12, 4, -6, -3, 0],
      watch: [0, 0, -5],
      strike: [2, -1, -13, 2, 7, -7],
      down: [-1, 1, 24],
      spark: true
    }
  ),
  alexander: rig(
    'ram',
    105,
    [54, 21, 62],
    R(43, 26, 57, 23, 40, 7, 34, 13, 35, 16, 35, 23, 44, 30, 47, 35),
    L(27, 21, 5, 31, 17, 11, 21, 17, 28, 24, 22, 31, 18, 39),
    'rally',
    {
      extra: {
        x: 42,
        y: 41,
        test: (x, y) => x >= 36 && y >= 36,
        motion: (p) => [0, 0, beat(p, [-10, -13, -6, 1, 7, 12, 5, -3], p.fall ? 24 : p.s * 2)]
      },
      strike: [3, 1, 11, 1, -9, 17],
      watch: [0, 0, 3],
      tune: (p) => {
        p.a = Math.round(p.a * 0.4)
        p.gy = Math.sign(p.gy)
      },
      cheer: [-9, 0, -2, -4, 0],
      down: [0, 1, 22],
      keep: (x, y) => x < 11 && y <= 65,
      spark: false
    }
  ),
  toothfairy: rig(
    'cast',
    74,
    [72, 29, 60],
    { ...R(39, 38, 51, 28, 45, 24, 44, 34, 41, 37, 39, 40), socket: 4 },
    L(26, 35, 12, 23, 17, 14, 23, 22, 27, 34, 23, 43, 14, 45),
    'invoke',
    {
      wave: wing,
      flying: true,
      extra: {
        x: 28,
        y: 48,
        test: (x, y) => y >= 48,
        motion: (p) => [0, 0, beat(p, [-6, 0, 6, 12, 9, 3, 1, -3], p.fall ? 21 : p.s)]
      },
      watch: [1, 0, -3],
      down: [0, 1, 35],
      spark: true
    }
  ),
  frost: rig(
    'staff',
    80,
    [49, 24, 58],
    R(43, 29, 57, 7, 51, 6, 48, 21, 40, 26, 41, 31),
    L(30, 28, 6, 27, 18, 21, 32, 25, 27, 30, 11, 36),
    'invoke',
    {
      stride: 4,
      free: [26, 49],
      plant: 'right',
      watch: [0, 1, 3],
      strike: [4, -1, 21, 2, -14, 23],
      down: [0, 1, 26]
    }
  ),
  baba: rig(
    'staff',
    103,
    [44, 28, 58],
    { ...R(40, 35, 56, 12, 46, 6, 46, 22, 45, 26, 43, 29, 39, 32, 38, 39, 34, 44), socket: 6 },
    L(28, 26, 6, 22, 22, 12, 26, 23, 19, 31, 14, 34),
    'high',
    { robe: 0.85, watch: [1, -1, -3], strike: [2, 1, 34, 3, -29, 41], down: [0, 1, 26], drop: 7 }
  ),
  genie: rig(
    'cast',
    93,
    [37, 30, 47],
    R(39, 27, 48, 31, 42, 19, 39, 27, 36, 34, 36, 36),
    L(29, 14, 17, 6, 35, 0, 33, 7, 24, 14, 19, 16),
    'roar',
    {
      fixed: (x, y) => y >= 57 || (y >= 50 && x >= 27),
      robe: 1.4,
      anchorSmoke: true,
      wave: flick,
      watch: [0, 0, -2],
      cheer: [-25, 1, -1, -3, 0],
      strike: [4, -1, -15, 2, 4, -21],
      down: [-1, 1, 16],
      drop: 8
    }
  )
}
