// Hero-specific ending poses. All art is on the original 64 x 72 grid.
// The shoulder, cuff and closed hand have separate pivots. A translated
// costume detail keeps its exact ink, including the outline and highlights.
import { blank, W } from './paint.mjs'
import { each, pos, put, incline, turn } from './posture.mjs'
import { doublet, sash } from './details.mjs'
const { round, min, max, abs } = Math

function mask(cel, select, remove = false) {
  const part = blank()
  each(cel, (x, y, c) => {
    if (!select(x, y, c)) return
    const i = pos(x, y)
    part[i] = c
    if (remove) cel[i] = -1
  })
  return part
}
function ink(out, x, y, lines, behind = false) {
  lines.forEach((line, j) =>
    [...line].forEach((v, i) => {
      if (v !== ' ' && (!behind || out[pos(x + i, y + j)] < 0)) put(out, x + i, y + j, parseInt(v, 16))
    })
  )
  return out
}
function add(dst, src, dx = 0, dy = 0) {
  each(src, (x, y, c) => put(dst, x + dx, y + dy, c))
  return dst
}
function line(dst, x, y, u, v, c) {
  const d = max(1, abs(u - x), abs(v - y))
  for (let i = 0; i <= d; i++) put(dst, x + round(((u - x) * i) / d), y + round(((v - y) * i) / d), c)
}
function shift(src, x, y) {
  return add(blank(), src, x, y)
}
function posed(keys, still, render) {
  return { keys: keys.map((ms) => [ms, {}]), still, render: (_, i) => render(i) }
}
const idles = (original) => original('idle', 0, blank).parts
function part(parts, key) {
  return Object.entries(parts).find(([name]) => name.endsWith(' ' + key))[1]
}

function archer(original) {
  const n = idles(original)
  const chest = part(n, 'body').slice()
  const draw = part(n, 'draw').slice()
  // Separate the end of the sleeve from the horizontal leather bracer.
  const bracer = mask(draw, (x, y) => x >= 18 && y >= 28 && y <= 34 && x >= (y <= 29 ? 21 : 18), true)
  const shoulder = mask(draw, (x, y) => x <= 21 && y >= 28 && !(x >= 17 && y >= 35), true)
  const fist = mask(bracer, (x, y) => x >= 26, true)
  ink(fist, 25, 27, ['  1111', ' 19bb91', ' 19bb91', ' 159991', '  19971', '   131', '    1'], true)
  mask(fist, (x, y, c) => c === 2 || c === 4, true)
  ink(
    bracer,
    17,
    28,
    ['    11111', ' 11155311', '13a7777551', '1377755531', '133355331', ' 1113311', '    11'],
    true
  )
  ink(shoulder, 16, 27, [' 244441', ' 0024401', ' 3115511', ' 37111', ' 311', ' 311', ' 11'], true)
  // The string and nock originally obscured the green doublet.
  ink(chest, ...doublet, true)
  ink(chest, 35, 29, ['111', '2421', '44220', '44221', '42210', '22110', '1111'], true)
  const bow = part(n, 'bow').slice()
  ink(bow, 53, 25, ['1371', '1371', '1371', '1371', '1371', '1371', '1371', '1371'], true)
  line(bow, 43, 9, 47, 51, 1)
  const arm = part(n, 'arm')
  const still = {
    '0 cloth': part(n, 'cloth'),
    '1 Far leg': part(n, 'Far leg'),
    '2 Near leg': part(n, 'Near leg'),
    '3 body': chest,
    '9 head': part(n, 'head'),
    '10 feather': part(n, 'feather')
  }
  return { n, still, arm, bow, bracer, fist, shoulder }
}
function archerVictory(original) {
  const { n, still, arm, bow, bracer, fist, shoulder } = archer(original)
  // The elbow opens to the left. The fist curls past the quiver. The
  // bow arm counterbalances at the shoulder without repainting the cuff.
  const keys = [
    null,
    [15, 33, 12, 8, 1, 2],
    [13, 33, -28, 18, 0, 5],
    [10, 30, -94, 28, -1, 8],
    [10, 26, -106, 33, -2, 9],
    [10, 31, -89, 29, -1, 8],
    [14, 33, -8, 24, 0, 7]
  ]
  return posed([155, 125, 140, 130, 740, 190, 360], 4, (i) => {
    if (!i) return n
    const [ex, ey, a, lower, dx, dy] = keys[i]
    const sleeves = turn(shoulder, 16, 32, ex, ey, round(-a * 0.26))
    // A narrow fold behind the lifted cuff is exposed as the elbow opens.
    const upper = ink(blank(), 12, 28, [
      '    11111',
      '  11444421',
      ' 1422224401',
      ' 1222002201',
      ' 1022110221',
      '  100111011',
      '   1111111'
    ])
    const elbow = turn(upper, 21, 32, 21, 32, round(-a * 0.25))
    if (i === 4) ink(elbow, 10, 26, [' 111', '14221', '12201', '10001', '  11'], true)
    const cuff = turn(bracer, 15, 32, ex, ey, a)
    const glove = turn(fist, 15, 32, ex, ey, a)
    return {
      ...still,
      '21 Lowered bow': shift(bow, dx, dy),
      '22 Bow arm': turn(arm, 37, 33, 37, 33, lower),
      '23 Tunic folds': elbow,
      '24 Rolled sleeve': sleeves,
      '25 Leather bracer': cuff,
      '26 Drawing hand': glove
    }
  })
}

function santaArm(neutral) {
  const coat = neutral.slice()
  // Preserve the curl of beard over the wrist and the outline of the belt.
  const mitten = mask(
    coat,
    (x, y) => y >= 35 && y <= 48 && x >= [59, 57, 56, 55, 54, 53, 52, 52, 52, 52, 53, 54, 55, 56][y - 35],
    true
  )
  // The original back sleeve is hidden by the beard. Continue the
  // same red wool and white piping using the lit side of his other arm.
  const sleeve = mask(neutral, (x, y) => x >= 16 && x <= 24 && y >= 28 && y <= 39)
  each(sleeve, (x, y, c) => {
    if (c === 5 || c === 9 || c === 11) sleeve[pos(x, y)] = 3
  })
  ink(
    sleeve,
    16,
    28,
    [
      '  000000',
      ' 01666310',
      '016886631',
      '016886633',
      '138888863',
      '138888863',
      '136888863',
      '136688663',
      '136633331',
      '013333310',
      ' 0111110',
      '  00000'
    ],
    true
  )
  const fur = mask(neutral, (x, y) => x >= 24 && x <= 29 && y >= 30 && y <= 39)
  ink(
    fur,
    23,
    28,
    [
      '   001',
      '  09990',
      ' 19bbb91',
      ' 19bbbb2',
      ' 1bbbbb2',
      ' 7bbbb91',
      ' 79bbb70',
      ' 79bb970',
      ' 479b771',
      ' 2777770',
      '  244420',
      '   000'
    ],
    true
  )
  ink(coat, 49, 41, ['  0330', '  0331', '  031', '  010', '   0'], true)
  ink(
    coat,
    48,
    38,
    ['333221', '688631', '886331', '88131', '3301', '0331', '10331', '020331', 'bbb710', 'bb410'],
    true
  )
  return { coat, sleeve, fur, mitten }
}
function santaVictory(neutral) {
  const { coat, sleeve, fur, mitten } = santaArm(neutral)
  const keys = [
    null,
    [56, 43, -5],
    [63, 37, -32],
    [66, 26, -59],
    [66, 19, -78],
    [66, 26, -53],
    [65, 20, -72],
    [64, 32, -38],
    [58, 40, -14],
    null
  ]
  return posed([135, 135, 105, 125, 635, 170, 165, 155, 125, 395], 4, (i) => {
    if (!keys[i]) return { '35 Winter coat': neutral }
    const [x, y, a] = keys[i]
    const elbowX = round(51 + (x - 51) * 0.65) + 2,
      elbowY = round(42 + (y - 42) * 0.5)
    const wool = blank()
    const step = (u, v) => add(wool, turn(sleeve, 21, 34, u, v, round(a * 0.75)))
    step(round(x * 0.7 + elbowX * 0.3), round(y * 0.7 + elbowY * 0.3))
    step(round(x * 0.36 + elbowX * 0.64), round(y * 0.36 + elbowY * 0.64))
    step(elbowX, elbowY)
    add(wool, turn(sleeve, 21, 34, round((elbowX + 49) / 2), round((elbowY + 41) / 2), round(a * 0.55)))
    // Remove isolated single-pixel steps on the outside of the red sleeve.
    const contour = wool.slice()
    each(contour, (u, v, c) => {
      const at = pos(u, v)
      if (u < 58) return
      const count = [1, -1, W, -W].filter((k) => contour[at + k] >= 0).length
      if (count <= 1) wool[at] = -1
    })
    return {
      '30 Velvet sleeve': wool,
      '31 White cuff': turn(fur, 27, 34, x, y, a),
      '32 Mitten': turn(mitten, 55, 42, x, y, a),
      '35 Winter coat': coat
    }
  })
}

function soldier(original) {
  const n = idles(original)
  const chest = part(n, 'body').slice()
  const sleeve = mask(
    chest,
    (x, y) => y >= 34 && y <= 40 && x >= [32, 31, 30, 30, 29, 30, 31][y - 34] && x < 40,
    true
  )
  ink(chest, ...sash, true)
  ink(
    chest,
    29,
    33,
    [
      '003332100',
      '0023322110',
      '0111222100',
      '0112222100',
      '001122100',
      '00111000',
      '11001000',
      '0104400',
      '0004400'
    ],
    true
  )
  return { n, chest, sleeve, hands: part(n, 'hands'), blade: part(n, 'blade') }
}
function soldierVictory(original) {
  const { n, chest, sleeve, hands, blade } = soldier(original)
  const keys = [
    null,
    [43, 38, 10, 9],
    [46, 34, -8, -14],
    [52, 26, -23, -33],
    [53, 22, -28, -48],
    [51, 26, -29, -35],
    [45, 31, -30, -16],
    [43, 34, -24, -8]
  ]
  return posed([120, 140, 130, 160, 675, 210, 210, 440], 4, (i) => {
    if (!i) return n
    const [x, y, a, arm] = keys[i]
    const link = turn(sleeve, 37, 37, x - 5, y + 2, arm)
    if (i >= 3 && i <= 5) {
      const mail = ink(blank(), 35, 33, [
        '  000000',
        ' 01333320',
        '0226233220',
        '0233326221',
        '0132232220',
        ' 01112210',
        '  000000'
      ])
      add(link, turn(mail, 39, 36, round((x + 28) / 2), round((y + 39) / 2), arm))
    }
    add(link, turn(sleeve, 32, 37, 33, 36, arm))
    return {
      '0 cloth': part(n, 'cloth'),
      '1 Far leg': part(n, 'Far leg'),
      '2 Near leg': part(n, 'Near leg'),
      '3 body': chest,
      '4 head': part(n, 'head'),
      '5 plume': part(n, 'plume'),
      '21 Vambrace': link,
      '22 Sword hands': shift(hands, x - 43, y - 36),
      '23 Curved sword': turn(blade, 43, 36, x, y, a)
    }
  })
}
export function finale(id, state, original, neutral) {
  if (state === 'defeat') {
    if (id === 'robin') return archerFall(original)
    if (id === 'santa') return santaFall(neutral)
    if (id === 'mulan') return soldierFall(original)
  }
  if (state === 'victory') {
    if (id === 'robin') return archerVictory(original)
    if (id === 'santa') return santaVictory(neutral)
    if (id === 'mulan') return soldierVictory(original)
  }
}

// Turn an intact, separately cut boot to its new contact. Keep highlights,
// straps and toes on the same side of each ankle through the whole fall.
function grounded(cel, x, y, u, angle, height = 71) {
  const rotated = turn(cel, x, y, u, 34, angle)
  let bottom = -24
  each(rotated, (_, v) => (bottom = max(bottom, v)))
  return shift(rotated, 0, height - bottom)
}
function hemToGround(cel, dx, dy) {
  const result = blank()
  each(cel, (x, y, c) => put(result, x + dx, min(71, y + dy), c))
  return result
}
function fold(n, id, i, dx, dy) {
  const green = id === 'robin'
  const far = part(n, 'Far leg').slice(),
    near = part(n, 'Near leg').slice()
  const hem = mask(near, (x, y) => x >= (green ? 20 : 21) && y <= 64, true)
  if (!green) mask(near, (x, y) => x >= 14 && y >= 65, true)
  const skirt = mask(far, (x, y) => y <= (green ? 53 : min(56, 56 - (x - 42) * 0.5)), true)
  const lower = green ? [0, 4, 12, 23, 36] : [0, 5, 11, 26, 32]
  const heel = green ? [16, 16, 17, 19, 23] : [15, 16, 18, 22, 25]
  // The far leg stays planted. Fold the upper edge under the advancing belt.
  const leg = shift(far, green ? [0, 0, 0, 1, 1][i] : [0, 0, 0, -1, -2][i], 0)
  const cloth = hemToGround(hem, dx, dy)
  add(cloth, turn(skirt, green ? 37 : 39, 49, (green ? 37 : 39) + dx, 49 + dy, -[0, 6, 12, 25, 34][i]))
  const rear = grounded(near, green ? 16 : 15, 57, heel[i], lower[i])
  if (i >= 3) {
    // Ink only the inside crease revealed behind the ankle as it bends.
    if (green)
      ink(
        rear,
        12 + (i === 3 ? -2 : 0),
        65,
        ['  13353311111', ' 1357533335331', ' 1335335353331', ' 113313333331', '  1113333311', '    1111111'],
        true
      )
    else
      ink(
        rear,
        i === 3 ? 12 : 14,
        65,
        ['  01222333210', ' 012323622210', '012322222110', '01112232110', ' 012231110', '  0111110', '   00000'],
        true
      )
  }
  return { '12 Tucked boot': rear, '13 Supporting boot': leg, '14 Lower hem': cloth }
}
function archerFall(original) {
  const { n, still, arm, bow, bracer, fist, shoulder } = archer(original)
  const keys = [
    null,
    [-2, 2, 1, 14, 35, 5, 10, 1, 4],
    [0, 3, 7, 15, 37, 21, 19, 1, 9],
    [0, 8, 16, 18, 44, 40, 22, 4, 14],
    [2, 13, 31, 21, 51, 60, 24, 7, 19]
  ]
  return posed([120, 135, 190, 165, 1500], 4, (i) => {
    if (!i) return n
    const [dx, dy, angle, ex, ey, a, lower, bx, by] = keys[i]
    const body = {
      '11 Falling cloak': hemToGround(part(n, 'cloth'), dx, dy),
      '15 Doublet': shift(still['3 body'], dx, dy),
      '16 Hood': shift(still['9 head'], dx, dy),
      '17 Feather': shift(still['10 feather'], dx, dy)
    }
    if (i === 4) line(body['16 Hood'], dx + 32, dy + 25, dx + 35, dy + 25, 3)
    incline(body, { pivot: 29 + dx, base: 44 + dy, degrees: angle })
    const upper = ink(blank(), 12, 28, [
      '    11111',
      '  11444421',
      ' 1422224401',
      ' 1222002201',
      ' 1022110221',
      '  100111011',
      '   1111111'
    ])
    const sleeve = turn(upper, 21, 32, 21 + dx + round(angle * 0.23), 32 + dy, round(-a * 0.5))
    add(sleeve, turn(shoulder, 16, 32, ex, ey, -round(a * 0.34)))
    const cape = ink(blank(), 13 + dx, 30 + dy, [
      '    111111',
      '  114444421',
      ' 14424222201',
      '142220011011',
      '122201101111',
      '11220111111',
      ' 1221111101',
      '  0111122101'
    ])
    ink(cape, 33 + dx, 37 + dy, [' 111', ' 122211', ' 1244201', ' 1224111', ' 100211', '11111'])
    add(cape, body['11 Falling cloak'])
    delete body['11 Falling cloak']
    return {
      '11 Falling cloak': cape,
      ...fold(n, 'robin', i, dx, dy),
      ...body,
      '21 Lowered bow':
        i === 4 ? grounded(bow, 53, 32, 53 + bx, -13) : turn(bow, 53, 32, 53 + bx, 32 + by, [0, -1, -5, -10][i]),
      '22 Bow arm': turn(arm, 53, 32, 53 + bx, 32 + by, lower),
      '24 Rolled sleeve': sleeve,
      '25 Leather bracer': turn(bracer, 15, 32, ex, ey, a),
      '26 Drawing hand': turn(fist, 15, 32, ex, ey, a)
    }
  })
}
function soldierFall(original) {
  const { n, chest, sleeve, hands, blade } = soldier(original)
  const keys = [
    null,
    [1, 3, 4, 44, 41, 12],
    [0, 6, 10, 46, 46, 41],
    [0, 9, 20, 48, 48, 76],
    [0, 12, 34, 50, 49, 102]
  ]
  return posed([130, 165, 145, 155, 1460], 4, (i) => {
    if (!i) return n
    const [dx, dy, angle, x, y, arc] = keys[i]
    const body = {
      '11 Falling cloak': hemToGround(part(n, 'cloth'), dx, dy),
      '15 Armor': shift(chest, dx, dy),
      '16 Helmet': shift(part(n, 'head'), dx, dy),
      '17 Ponytail': shift(part(n, 'plume'), dx, dy)
    }
    if (i === 4) line(body['16 Helmet'], 37, 21 + dy, 39, 21 + dy, 0)
    incline(body, { pivot: 32 + dx, base: 44 + dy, degrees: angle })
    const cape = body['11 Falling cloak']
    delete body['11 Falling cloak']
    ink(
      cape,
      24 + dx,
      36 + dy,
      ['00000000', '044444440', '079997400', '079974400', '079774400', '077744400', '044444000', '00000000'],
      true
    )
    const link = turn(sleeve, 37, 37, x - 5, y + 2, round(angle * 0.5))
    add(link, turn(sleeve, 32, 37, 32 + dx + round(angle * 0.15), 37 + dy, round(angle * 0.44)))
    const weapon = i === 4 ? grounded(blade, 43, 36, x, arc) : turn(blade, 43, 36, x, y, arc)
    return {
      '11 Falling cloak': cape,
      ...fold(n, 'mulan', i, dx, dy),
      ...body,
      '21 Vambrace': link,
      '22 Sword hands': shift(hands, x - 43, y - 36),
      '23 Curved sword': weapon
    }
  })
}
function santaFall(neutral) {
  const { coat, mitten } = santaArm(neutral)
  const far = mask(coat, (x, y) => x >= 34 && y >= 48 && y >= max(48, 58 - (x - 34) * 0.61), true)
  const rear = mask(coat, (x, y) => x < 34 && y >= (x < 15 ? 53 : x <= 21 ? 55 : 57), true)
  const knee = mask(neutral, (x, y) => x >= 16 && x <= 31 && y >= 57 && y <= 63)
  mask(rear, (x, y) => x > 24, true)
  mask(far, (x, y) => y < 50, true)
  // The coat edge folds over the lap. The trousers extend under the
  // whole fur trim, so a change of knee angle cannot cut a hole in it.
  const lap = ink(blank(), 26, 55, [
    '          000000000   ',
    '      0000333333333000',
    '  0000333688888886633300',
    ' 0333688888686888866333100',
    '03688888888888868666633310',
    '03336866666666666886333110',
    ' 033333363333333333333110',
    '  0011133333333111111100',
    '     00000000000'
  ])
  // The sack settles with the shoulders.
  const sack = mask(coat, (x, y) => x <= 14 || (x < 22 && y <= 24) || (x <= 17 && y <= 40), true)
  const keys = [
    null,
    [-1, 1, 0, 0, 0],
    [0, 3, 3, 3, 0],
    [0, 5, 9, 8, 0],
    [0, 8, 16, 14, 1],
    [-1, 10, 22, 23, 2],
    [-2, 11, 26, 30, 3],
    [-2, 11, 28, 32, 3]
  ]
  return posed([135, 140, 165, 135, 120, 165, 205, 1580], 7, (i) => {
    if (!i) return { '35 Winter coat': neutral }
    const [x, y, a, r, foot] = keys[i]
    const parts = { '34 Sack': shift(sack, x, y), '35 Winter coat': shift(coat, x, y) }
    incline(parts, { pivot: 31 + x, base: 51 + y, degrees: a, reach: 19 })
    // Rest the free hand against the lifted boot without compressing the cuff.
    parts['36 Fallen mitten'] = turn(
      mitten,
      55,
      42,
      55 + x + round(a * 0.2),
      42 + y + round(a * 0.13),
      round(a * 1.65)
    )
    if (i >= 5) {
      const edge = parts['35 Winter coat']
      const border = mask(edge, (u, v) => v > 51 + y - round((u - 30) * 0.22), true)
      add(edge, border, 0, i === 5 ? -1 : -2)
    }
    const knees = shift(knee, -1, [0, 0, 1, 3, 5, 7, 8, 8][i])
    add(knees, shift(lap, round(foot * 1.1), [0, -2, -1, 0, 1, 2, 3, 4][i]))
    if (i >= 4) add(knees, shift(knee, 5, [0, 0, 0, 0, 4, 6, 6, 6][i]))
    if (i >= 5) {
      ink(knees, 16, 66, [
        '   338888863366333331',
        '   33668886366663331',
        '   133666633333311',
        '    133333331111',
        '     11111110',
        '      00000'
      ])
      mask(knees, (u, v) => v >= 70 && (u < 19 || u > 32), true)
    }
    return {
      '26 Folded trousers': knees,
      '27 Boot under sack': grounded(rear, 20, 56, 20 - round(r * 0.14), round(r * 0.8), 70 + (i >= 2 ? 1 : 0)),
      '28 Leading boot': grounded(far, 47, 54, 47 + foot * 2, round(a * 0.45)),
      ...parts
    }
  })
}
