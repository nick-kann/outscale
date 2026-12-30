// Paul's jeans form one volume from the suspenders down to the crotch.
// These are the eight drawings for one leg, from the belt to the roll.
// The other leg is half a cycle behind it. Columns are on the 64 px grid.
// Heel, lift, cuff centre, left edge and the rows of denim from the hip.
import { pos, put } from './posture.mjs'

const jeans = [
  // Reach forward. The outside curve continues the right edge of the belt.
  [
    48,
    0,
    45,
    33,
    [
      '  0133333333330',
      ' 013333333333110',
      ' 013333333333310',
      '  013333333333330',
      '  0133333333333310',
      '   013333333333330',
      '   0013333333333330',
      '    013333313333330',
      '    013333303333310',
      '     03333330333330',
      '     01333310333110',
      '      013111333310',
      '      00133333110',
      '      01333110330',
      '      001100133310'
    ]
  ],
  // Accept the weight. Compress the upper folds, keep the cuff round.
  [
    41,
    0,
    42,
    31,
    [
      '  01333333333300',
      '  013333333333310',
      '  0133333333333310',
      '  0133333333333330',
      '   0133333333333330',
      '   0133333313333330',
      '    013333313333330',
      '    013333103333310',
      '    013333033333310',
      '    01133103333310',
      '     0131033333110',
      '     011333333100',
      '    0033333103310',
      '    0111000133310'
    ]
  ],
  // Planted under the buckle. Open the fold on the outside of the knee.
  [
    34,
    0,
    35,
    27,
    [
      '  0133333333330',
      '  01333333333330',
      ' 013333333333330',
      ' 013333333333310',
      ' 013333333333310',
      ' 013333333333310',
      ' 013333333333100',
      ' 03333313333310',
      ' 03333133333310',
      ' 01333133333110',
      ' 0133113333330',
      '  013033333310',
      '  010333311310',
      '  033311003310',
      ' 0011000133310'
    ]
  ],
  // Long support leg as the other boot swings through.
  [
    27,
    0,
    30,
    23,
    [
      '    01333333333310',
      '    01333333333310',
      '    01333333333310',
      '   01333333333310',
      '   01333333333310',
      '   0133333333310',
      '  01333333333310',
      '  0333333333310',
      ' 01333331333310',
      ' 0333331333310',
      ' 0333313333310',
      ' 0131133333310',
      ' 0133333311310',
      '  033331003310',
      '  013110133310',
      ' 001100133310'
    ]
  ],
  // Back contact. Trace the long running fold from the source trousers.
  [
    20,
    0,
    24,
    17,
    [
      '           0133333333310',
      '          01333333333310',
      '         01333333333310',
      '        013333333333310',
      '       013333333333310',
      '      013333333333330',
      '     0133333333333310',
      '    0133333333333310',
      '   0133333333333310',
      '  0333331333333310',
      ' 0333111333331310',
      ' 013333333110330',
      ' 003333310013310',
      ' 00331000133110',
      ' 000000113310'
    ]
  ],
  // Heel off the floor. The knee comes up before the toe comes forward.
  [
    21,
    3,
    28,
    21,
    [
      '       01333333333310',
      '      01333333333310',
      '     013333333333310',
      '    013333333333310',
      '   013333333333330',
      '  0133333333333310',
      ' 0333331333333310',
      ' 013311333331310',
      '  0133333310330',
      '  0333310013310',
      ' 0011100133310'
    ]
  ],
  // Bent knee, boot tucked up behind it.
  [
    30,
    6,
    39,
    28,
    [
      '  013333333333310',
      '  0133333333333310',
      '  0133333333333330',
      '   0133333333333310',
      '    013333333333310',
      '    03333133333310',
      '    01331333313110',
      '    0133331103310',
      '    0011000133310'
    ]
  ],
  // Reach out, opening the knee and showing the top of the work boot.
  [
    42,
    4,
    46,
    31,
    [
      '  013333333333310',
      '   013333333333310',
      '    013333333333330',
      '     013333333333330',
      '      0133333333333310',
      '      0133333333333330',
      '       0133333331333330',
      '       0133333313333310',
      '        013333113333310',
      '        01333333311100',
      '        0133331103310',
      '        0011100133310'
    ]
  ]
]

// Source folds, carried intact on each side of the knee. Left edges
// trail the boot slightly as the weight passes over the cuff.
const rolls = [
  [
    '2000000000113310',
    '0588500001331100',
    '02855588500000000',
    '088558885855000',
    '05588888885550',
    '0000028585550',
    '0000000055550'
  ],
  [
    '0011330013300',
    '00110001000550',
    '015155555588550',
    '015558888885550',
    '00555888855550',
    '002555550000',
    '0000024400'
  ]
]
const boots = [
  ['02477420000', '0264774400', '044202420', '022774420', '047777740', '0246200040'],
  ['00246664000', '0044444420', '0024677770', '0027777740', '0244447770', '0024444477700']
]
// The shin bends above the sole. Offsets are per row from cuff to ankle.
const turn = [
  [0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 3, 3],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -1, -1, -1],
  [0, 0, 0, 0, 0, 0, 0, -1, -1, -1, -1, -1, -1],
  [0, 0, 0, 0, -1, -1, -1, -1, -2, -2, -2, -3, -3],
  [0, 0, 0, -1, -1, -1, -2, -2, -3, -3, -3, -4, -4],
  [0, 0, 0, -1, -2, -2, -3, -4, -4, -5, -6, -7, -7],
  [0, 0, -1, -1, -2, -3, -4, -5, -6, -7, -8, -9, -9],
  [0, 0, 0, 0, -1, -1, -1, -2, -2, -3, -3, -4, -4]
]

// Shaded denim sweeps into view behind the near hip. The half-tone
// width follows the fold under the belt and narrows above the rolled edge.
const seam = [
  [5, 5, 6, 6, 6, 5, 5, 5, 4, 4, 4, 3, 2, 1, 1],
  [4, 4, 5, 5, 5, 4, 4, 4, 3, 3, 3, 2, 1, 1],
  [3, 3, 4, 4, 4, 4, 4, 4, 4, 4, 3, 3, 2, 2, 1],
  [4, 4, 4, 4, 4, 5, 5, 5, 4, 4, 4, 4, 3, 3, 2, 1],
  [5, 5, 6, 6, 6, 6, 6, 5, 5, 4, 4, 4, 3, 2, 1],
  [5, 5, 6, 6, 6, 6, 5, 4, 3, 3, 2],
  [5, 5, 5, 5, 5, 4, 4, 3, 2],
  [5, 5, 6, 6, 6, 6, 5, 5, 4, 3, 2, 2]
]

function line(layer, x, y, row) {
  for (let u = 0; u < row.length; u++) if (row[u] !== ' ') put(layer, x + u, y, Number(row[u]))
}

function leg(out, src, phase, side, dy) {
  const [ankle, lift, cuff, left, rows] = jeans[phase]
  out.fill(-1)
  rows.forEach((row, i) => {
    if (side) {
      const n = seam[phase][i]
      const edge = phase >= 3 && phase <= 5 ? row.length - 1 - n : row.indexOf('0') + 1
      row = row.slice(0, edge) + row.slice(edge, edge + n).replaceAll('3', '1') + row.slice(edge + n)
    }
    line(out, left, 39 + dy + i, row)
  })
  const cloth = rolls[side]
  for (let k = 0; k < 13; k++) {
    const pattern = k < 7 ? cloth[k] : boots[side][k - 7]
    const center = cuff + turn[phase][k]
    const edge = k < 7 ? Math.floor(pattern.length / 2) : side ? 5 : 4
    line(out, center - edge, 54 - lift + k, pattern)
  }
  // Keep the toe stitching and the asymmetric heels exactly as drawn.
  for (let y = 67; y <= 71; y++)
    for (let x = side ? 34 : 0; x < (side ? 64 : 34); x++)
      put(out, x + ankle - (side ? 46 : 17), y - lift, src[y * 64 + x])
}

// Waist drawings end behind his knuckles. The two slanting seams
// change with the supporting side instead of remaining on the torso.
const seat = [
  ['333333333330333330', '333333133333133310', '333331333333313310', '333311333333331330'],
  ['333333333303333330', '333331333331333310', '333313333333133330', '333103333333133310'],
  ['333333333303333330', '333313333313333310', '33313333331333310', '3310333331333310'],
  ['33333333330333330', '333113333303333110', '3310333333133333310', '31033333313333333310'],
  ['333333333330333330', '333331133330331130', '333001333313301330', '330033333033103330'],
  ['333333333303333330', '333331333303331310', '33331333331333110', '33313333313333310'],
  ['33333333330333330', '33333313331333310', '33333133333133310', '33331333333133310'],
  ['333333333330333330', '333333313333133310', '3333333313333333310', '33333333133333333310']
]
export function lumberjack({ clip, paint, src }) {
  return {
    ...clip,
    render(p, i) {
      const parts = paint(p)
      const body = parts['Head, neck and chest']
      // Retain the front hand up to the outside of its inked outline.
      for (let y = 39; y <= 45; y++) {
        const edge = [31, 31, 31, 31, 30, 29, 28][y - 39]
        body.fill(-1, pos(edge, y + p.y), pos(60, y + p.y))
      }
      seat[i].forEach((row, k) => line(body, 31, 39 + p.y + k, row))
      leg(parts['Near leg'], src, i, 0, p.y)
      leg(parts['Far leg'], src, (i + 4) % 8, 1, p.y)
      return parts
    }
  }
}
