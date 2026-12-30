// Shere Khan stalks. A hind foot lands one beat before the forefoot on
// the same side. The back flexes between the hips and the loaded shoulder.
import { W, blank, makePainter } from './paint.mjs'

const at = (x, y) => (y + 24) * W + x + 24
const { round } = Math

// Rows give paw centre and lift, plus the elbow or hock where needed. The opposite side
// reaches under the chest just before the near paw leaves the ground.
const fore = [
  [56, 0],
  [51, 0],
  [46, 0],
  [41, 0],
  [36, 0],
  [31, 4],
  [35, 6],
  [53, 4]
]
const farFore = [
  [54, 0, 44],
  [49, 0, 42],
  [44, 0, 39],
  [39, 0, 36],
  [34, 0, 33],
  [28, 3, 27],
  [27, 5, 26],
  [54, 4, 41]
]
const hind = [
  [21, 0, 14],
  [16, 0, 11],
  [11, 0, 8],
  [6, 0, 7],
  [1, 0, 4],
  [0, 3, 4],
  [1, 5, 5],
  [14, 4, 9]
]

// The resting tiger hides the far forefoot entirely. Draw its flexed
// wrist and padded toes in the shadow colours of the far hind paw.
const farPad = [
  '  025882210',
  '  0255555210',
  '  12252555521',
  '  12256677761',
  '  126773767761',
  '  167376376361',
  '  176316314171',
  '   11301101010',
  '     0  0  0'
]
const stripes = [
  ' 1025588888855220',
  ' 02558888885522120',
  ' 0255888855551000',
  ' 025888855200251',
  ' 05888552005851',
  ' 0585520058851',
  ' 025120058851',
  ' 01200588852',
  ' 00025885551',
  '  0258855210',
  '  025552210'
]
function ink(out, pattern, left, y) {
  for (let u = 0; u < pattern.length; u++)
    if (pattern[u] !== ' ') out[at(left + u, y)] = parseInt(pattern[u], 16)
}

function stamp(out, src, left, right, y, dx, dy) {
  for (let x = left; x <= right; x++) {
    const c = src[y * 64 + x]
    if (c >= 0) out[at(x + dx, y + dy)] = c
  }
}

const lerp = (a, b, t) => a + (b - a) * t
function bend(a, b, c, t) {
  return round(t <= 0.5 ? lerp(a, b, t * 2) : lerp(b, c, t * 2 - 1))
}

// The leading edge of the shoulder blade slides under the neck. Keep
// the orange cap and the two black hooks continuous into the upper arm.
// Coordinates are relative to the chest until the last row above the
// wrist. Each pose has its own crease and cream edge as the elbow folds.
const shoulders = [
  [
    [29, '02b80bbbbbb2'],
    [29, '0bb21bb528b8'],
    [29, '1bb1bbbb805b'],
    [29, '2b18bbbbb505'],
    [29, '618bbbbbbb50'],
    [29, '718bbb20018b8'],
    [27, '6a38bb515bb81020'],
    [28, '42bb85bb52555520'],
    [29, '1bbbbb52bbbbbb520'],
    [29, '17bbb05bbb5558bb20'],
    [30, '37bb12bbb2028bbbb50'],
    [31, '3a680bbb105bbbbbb520'],
    [32, '3aa55bb802bbb2018b520'],
    [33, '0aa14bb10bbb008bb521'],
    [34, '01a03a612bb10bbbbbb81'],
    [35, '2363aa12bb08bbbbbbb80'],
    [36, '110aaa3682bbbb1015581']
  ],
  [
    [28, 'b02b80bbbbbb2'],
    [28, 'b0bb21bb528b8'],
    [28, 'b0bb1bbbb805b'],
    [28, 'b1b18bbbbb505'],
    [28, '718bbbbbbb508'],
    [28, '38bbb2001bb80'],
    [26, 'a38b815bb82055200'],
    [26, '4abb85bb525bb88520'],
    [26, '0abbb552bbbbbb8b20'],
    [26, '3aab05bbb5558bbbb20'],
    [26, '3aa12bbb2028bbbb520'],
    [27, '3aa0bbb105bbb5258b20'],
    [28, '0aaa5b802bbb008bb520'],
    [29, '01a3a612bb10bbbbbb81'],
    [30, '2363aa12bb08bbbbbbb80'],
    [31, '110aaa3682bbbb1015581']
  ],
  [
    [28, 'b02b80bbbbbb2'],
    [28, 'b0bb21bb528b8'],
    [28, 'b0b1bbbbb805b'],
    [27, 'bb1bbbbb1505'],
    [26, 'a68bbbbbb8505b8'],
    [25, 'a7bbb20018b85520'],
    [24, 'a38b515bb81055520'],
    [24, '42b85bb525bbbb520'],
    [23, '1bbbbb52bbbbbb820'],
    [23, '17bbb05bbb5558bb20'],
    [22, '37bb12bbb2028bbb820'],
    [22, '3a680bbb105bbbbbb520'],
    [22, '3aa55bb802bbb2018b20'],
    [23, '0aa14bb10bbb008bb520'],
    [24, '01a03a612bb10bbbbbb81'],
    [25, '2363aa12bb08bbbbbbb80'],
    [26, '110aaa3682bbbb1015581']
  ],
  [
    [28, 'b02b80bbbbbb2'],
    [27, 'bb0b21bb528b8'],
    [27, 'bb01bbbb805b'],
    [26, '18bbbbb505bbb58'],
    [25, 'a68bbbbb8505bbb52'],
    [24, 'a7bbb20018b85520'],
    [23, 'a38b515bb81055520'],
    [22, '42b85bb525bbbb520'],
    [21, '1bbbbb52bbbbbb820'],
    [20, '17bbb05bbb5558bb20'],
    [19, '37bb12bbb2028bbb820'],
    [18, '3a680bbb105bbbbbb520'],
    [18, '3a65bbb105bbbbbb520'],
    [18, '3aa55bb802bbb2018b20'],
    [18, '0aa14bb10bbb008bb520'],
    [19, '01a03a612bb10bbbbbb81'],
    [20, '2363aa12bb08bbbbbbb80'],
    [21, '110aaa3682bbbb1015581']
  ],
  [
    [28, 'b02b80bbbbbb2'],
    [27, 'bb0b21bb528b8'],
    [26, 'bbb1bbbb805b'],
    [25, '18bbbbb505bbb58'],
    [24, 'a68bbbbb8505bbb52'],
    [22, 'a7bbb20018b85520'],
    [21, 'a38b515bb81055520'],
    [19, '42b85bb525bbbbbb8520'],
    [18, '1bbbbb52bbbbbb8820'],
    [17, '17bbb05bbb5558bbb20'],
    [16, '37bb12bbb2028bbbb820'],
    [15, '3a680bbb105bbbbbb520'],
    [14, '3aa55bb802bbb2018b520'],
    [13, '0aa14bb10bbb008bb8520'],
    [13, '01a03a612bb10bbbbbb81'],
    [14, '2363aa12bb08bbbbbbb80'],
    [16, '110aaa3682bbbb1015581']
  ],
  [
    [28, 'b02b80bbbbbb2'],
    [27, 'bb0b21bb528b8'],
    [25, 'bbbb1bbb805bb58'],
    [23, 'a68bbbbbb508bbb852'],
    [21, 'a68bbb20018bb8bbb520'],
    [19, 'a38b515bb810555bbb520'],
    [17, '42bb85bb525bbbb88520'],
    [15, '17bbb05bbb5558bbb8820'],
    [13, '37bb12bbb2028bbbb850'],
    [11, '3aa55bb802bbb2018b520'],
    [10, '03aaa12bb08bbbbbbb80'],
    [11, '110aaa3682bbbb1015581']
  ],
  [
    [28, 'b02b80bbbbbb2'],
    [27, 'bb0b21bb528b8'],
    [26, 'bbb1bbbb805b'],
    [25, 'a68bbbbbb508bbb85'],
    [24, 'a68bbb20018bb8bb520'],
    [23, 'a38b515bb81055bb520'],
    [20, '17bbb05bbb5558bbb8820'],
    [17, '37bb12bbb2028bbbb850'],
    [15, '3aa55bb802bbb2018b520'],
    [14, '03aaa12bb08bbbbbbb80'],
    [15, '110aaa3682bbbb1015581']
  ],
  [
    [28, 'b02b80bbbbbb2'],
    [28, 'b0bb21bb528b8'],
    [28, 'b0bb1bbbb805b'],
    [28, 'b1b18bbbbb505'],
    [27, '718bbbbbbb5085'],
    [26, 'a38bbb2001bb850'],
    [26, 'a38b815bb820555200'],
    [27, '4abb85bb525bb88520'],
    [28, '17bbb05bbb5558bbb20'],
    [29, '37bb12bbb2028bbb820'],
    [30, '3aa55bb802bbb2018b520'],
    [31, '01a03a612bb10bbbbbb81'],
    [32, '2363aa12bb08bbbbbbb80'],
    [33, '110aaa3682bbbb1015581']
  ]
]

function reachingLeg(src, phase, rise) {
  const out = blank()
  const [x, lift] = fore[phase]
  shoulders[phase].forEach(([left, line], i) => ink(out, line, left, 43 + rise + i))
  // The last stripe, cream wrist and four claws translate together.
  for (let v = 60; v <= 71; v++) stamp(out, src, 31, 60, v, x - 49, -lift)
  return out
}

function shadowLeg(phase, rise) {
  const out = blank()
  const [x, lift, elbow] = farFore[phase]
  const pad = 63 - lift
  const top = 45 + rise
  for (let y = top; y < pad; y++) {
    const t = (y - top) / (pad - top)
    const mid = bend(34, elbow, x - 2, t)
    ink(out, stripes[round(t * 10)], mid - 7, y)
  }
  farPad.forEach((line, i) => ink(out, line, x - 7, pad + i))
  return out
}
const haunch = [
  ' 0112222210',
  ' 0125552210',
  ' 0255555210',
  ' 0255521000',
  ' 1252100220',
  ' 1210025520',
  ' 1002555520',
  ' 025555520',
  ' 02555520',
  '  0252520',
  '  015520',
  '  0155520',
  '  1255521'
]
function back(src, near, phase, rise) {
  const out = blank()
  const [x, lift, hock] = hind[phase]
  const top = (near ? 50 : 49) + rise
  const pad = 71 - lift - (near ? 5 : 4)
  for (let y = top; y < pad; y++) {
    const t = (y - top) / (pad - top)
    if (near) {
      const v = round(50 + 12 * t)
      const dx = bend(0, hock - 9, x - 5, t)
      stamp(out, src, 0, v <= 54 ? 17 : 15, v, dx, y - v)
    } else {
      const mid = bend(18, hock + 3, x - 2, t)
      ink(out, haunch[round(12 * t)], mid - 5, y)
    }
  }
  if (near) {
    for (let v = 62; v <= 67; v++) stamp(out, src, 0, 10, v, x - 5, 4 - lift)
  } else {
    for (let v = 61; v <= 65; v++) stamp(out, src, 19, 30, v, x - 26, 6 - lift)
  }
  return out
}

export function tiger({ rig, src, palette, clip }) {
  const torso = makePainter({ ...rig, legs: [72, 32, 64], extra: null }, src, palette)
  return {
    ...clip,
    render(p, i) {
      const parts = torso(p)
      const body = parts['Head, neck and chest']
      const hip = [1, 0, -1, 0, 1, 0, -1, 0][i]
      const chest = p.y
      // Split the original leg masks along the belly and below the jaw.
      for (let y = 49; y <= Math.min(71, 71 - chest); y++)
        for (let x = 0; x < 64; x++) {
          if (
            x < 19
              ? y >= 50
              : x < 27
                ? y >= 51
                : x < 43
                  ? y >= 49
                  : x < 50
                    ? y >= 54 || (x === 43 && y === 53)
                    : y >= 58
          )
            body[at(x, y + chest)] = -1
        }
      if (hip !== chest) {
        for (const layer of [body, parts['Trailing detail']]) {
          const old = layer.slice()
          for (let x = -10; x < 32; x++) {
            const shift = round((hip - chest) * Math.min(1, (32 - x) / 17))
            if (!shift) continue
            for (let y = 20; y <= 53; y++) layer[at(x, y)] = old[at(x, y - shift)]
          }
        }
      }
      return {
        'Far hind leg': back(src, false, (i + 5) % 8, hip),
        'Far foreleg': shadowLeg((i + 4) % 8, chest),
        'Near hind leg': back(src, true, (i + 1) % 8, hip),
        ...parts,
        'Near foreleg': reachingLeg(src, i, chest)
      }
    }
  }
}
