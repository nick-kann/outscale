import { blank } from './paint.mjs'
import { each, pos, put } from './posture.mjs'

// The two fists and gold bracer stay with the weapon. Stop at the inner
// edge of the cuff so neither upper arm gets carried away with the hands.
export function grasp(u, v) {
  if (v <= 15) return u >= 35
  if (v <= 19) return u >= 45
  if (v > 28 || (v >= 26 && u > 50)) return false
  return u >= [47, 46, 44, 43, 43, 44, 45, 46, 47][v - 20]
}

export function beowulfArms(parts, src, { x, y }, i) {
  const body = parts['Head, neck and chest']
  const far = blank(),
    near = blank(),
    fur = blank(),
    head = blank()
  const draw = (layer, u, v, rows) => {
    rows.forEach((row, j) =>
      [...row].forEach((tone, k) => {
        if (tone !== ' ') put(layer, x + u + k, y + v + j, parseInt(tone, 16))
      })
    )
  }
  const source = (layer, v, left, right, dx, dy) => {
    for (let u = left; u <= right; u++) {
      const c = src[v * 64 + u]
      if (c >= 0) put(layer, x + u + dx, y + v + dy, c)
    }
  }
  for (const layer of [body, parts.Underpainting, parts['Trailing detail']]) {
    each(layer, (a, b) => {
      if (b <= y + 40) layer[pos(a, b)] = -1
    })
  }

  // Fur and clasp, neck and head, then the exposed mail at the collar.
  // The shoulder rolls under the jaw while the hips stay braced.
  const [dx, dy, hx, hy, ribs] = [
    [],
    [-2, -2, -1, -1, -1],
    [-4, -4, -3, -2, -2],
    [1, -3, 0, -1, 1],
    [5, 0, 3, 0, 3],
    [6, 4, 4, 3, 4],
    [4, 2, 2, 1, 2],
    [1, 1, 1, 0, 1]
  ][i]
  draw(body, 8, 28, [
    '          00000000000000000000',
    '         022220000000000000000',
    '        0222200000000000000000',
    '       02222000000000000000000',
    '      022220000000000000000000',
    '     0222200000000000000000000',
    '     0222200000000000000000000',
    '    02222000000000000000000000',
    '    02222000000000000000000000',
    '   022220000000000000000000000',
    '  0222200000000000000000000000',
    ' 02222000000000000000000000000',
    '022220000000000000000000000000'
  ])
  const mail = [
    '   0011330000000011',
    '  003333355535535511',
    ' 01331335555322533510',
    ' 11333251515251135000',
    '0315153525151515351100',
    '0512521515352553515200',
    '13515355315152555352100',
    '03131515251153535535300',
    '01115133503515253135300',
    '03315050535125192511000',
    '11332515151591929151001',
    '03235353355353925292100'
  ]
  mail.forEach((row, j) => draw(body, 26 + Math.round((ribs * (12 - j)) / 12), 29 + j, [row]))
  // Jaw casts a short shadow on the neck. The lower side disappears
  // under the clasp as the near shoulder rolls through.
  draw(body, 25 + hx, 23 + hy, [
    '   1007bb710466664',
    '  0111bb870111111',
    '  0156a6477610467',
    '  011a33a100140bb',
    '  13004aa15bbb67b',
    '  0254a616bbbbb77',
    '  0591baa1bbb7710',
    '   11baa07111000'
  ])
  const edge = [29, 31, 32, 32, 31, 30, 30, 29, 29, 29, 29, 29, 28, 27, 27, 26]
  for (let v = 25; v <= 40; v++) source(fur, v, 6, edge[v - 25], dx, dy)
  for (let v = 11; v <= 24; v++)
    source(head, v, 10, v < 16 ? 34 : v < 21 ? 36 : v === 21 ? 37 : v < 24 ? 39 : 40, hx, hy)
  // Hair continues across the single row revealed above the dipped pelt.
  if (i >= 5) draw(head, 11 + hx, 25 + hy, [' 46aa666400399910'])
  if (i === 2)
    draw(body, 2, 36, ['    02222000000', '   02222000000', '  02222000000', ' 022220000000', '022220000000'])
  if (i === 3) draw(body, 7, 37, ['  0222222000', ' 02222220000', ' 02222220000', '02222200000'])
  if (i === 1) draw(body, 7, 39, [' 02222200000', ' 02222200000'])
  if (i === 4) draw(body, 15, 30, ['4'])
  if (i <= 3) {
    // Gather the train into the lifted shoulder. Leave its bottom fold
    // on the existing wind track, clear the original stationary fur tip.
    for (let a = 2; a <= 14; a++) {
      const k = pos(x + a, y + 41)
      if (a <= 10) parts['Trailing detail'][k] = -1
      if (a >= (i === 1 ? 8 : 7)) body[k] = a === (i === 1 ? 8 : 7) ? 0 : a < 12 ? 2 : 0
    }
    if (i === 2) {
      draw(body, 1, 41, ['022222200000', '022222000000', '02222000000', ' 0222000000', '  000000000'])
    }
  }
  draw(far, ...arms[i].far)
  draw(near, ...arms[i].near)
  const { ['Hand and weapon']: weapon, ['Ground detail']: floor, Accents: fx } = parts
  delete parts['Hand and weapon']
  delete parts['Ground detail']
  delete parts.Accents
  Object.assign(parts, {
    'Far arm': far,
    'Shoulder cloak': fur,
    'Near arm': near,
    'Head and beard': head,
    'Hand and weapon': weapon,
    'Ground detail': floor,
    Accents: fx
  })
}

// Rows start at the elbow silhouette or at the inside edge of
// the baldric. The paired drawings meet underneath the two grips.
const arms = [
  null,
  {
    near: [
      28,
      20,
      [
        '             1770',
        '            17bb70',
        '         117bbbbb7',
        '       117bbbbbbb8',
        '   1046bbbbbbbbbb70',
        '  15bbb67bbbbbbbb70',
        ' 16bbbbbbbbbbbbb741',
        ' 1bbbbbbbb8bbb7741',
        '07bbbbbbbbbb78741',
        '67888bbbbbb77710',
        '7bbbbbbb877b710',
        'bbbbbb77777100',
        '77bb77777100',
        '3777777100',
        ' 001000'
      ]
    ],
    far: [
      38,
      21,
      [
        '            8b7041',
        '            bb77770',
        '           8bb77770',
        '  110     7bbb7770',
        ' 17b71   17bb77770',
        '17bb871177bb877741',
        '7bbbb77bbb778770',
        '77bb778b7777774',
        '47777777bb7760',
        ' 17777bb77770',
        '  0177777740',
        '    0377700',
        '     0111'
      ]
    ]
  },
  {
    near: [
      26,
      17,
      [
        '              0770',
        '             17bb0',
        '            17bb87',
        '           1bbbbb7',
        '       117bbbbbbb70',
        '   1116bbbbbbbbb741',
        ' 16bbb67bbbbbbb710',
        ' 7bbbbbbbbbb87710',
        '6bbbbbbbb8bbb710',
        '7bbbbbbbbbb7710',
        '7888bbbbbb7740',
        'bbbbbbb877710',
        'bbbb7777710',
        '7777777100',
        ' 3100000'
      ]
    ],
    far: [
      35,
      16,
      [
        '             0b770',
        '            17bbb70',
        '            1bbbb77',
        '           17bb8770',
        '          17bbb7770',
        ' 11110    7bbb7770',
        '17bb771  17bb77770',
        '7bbb877117bb87770',
        '7bbbb77bbb778770',
        '47bb778b7777774',
        '17777777bb7760',
        ' 17777bb77770',
        ' 0177777740',
        '   0377700',
        '    0111'
      ]
    ]
  },
  {
    near: [
      30,
      19,
      [
        '                 00',
        '               17b0',
        '          1117bbbb70',
        '       117bbbbbbbb70',
        '   1046bbbbbbbbbbb87',
        '  15bbb67bbbbbbbb741',
        ' 16bbbbbbbbbbbbbb71',
        ' 1bbbbbbbb8bbbbb710',
        '07bbbbbbbbbb787741',
        '67888bbbbbb777100',
        '7bbbbbbb877b710',
        'bbbbbb77777100',
        '77bb77777100',
        '3777777100',
        ' 001000'
      ]
    ],
    far: [
      40,
      23,
      [
        '             18b7041',
        '             0bb77770',
        '    110      8bb77770',
        '   17b710  17bbb7770',
        '  17bb871117bb777770',
        ' 17bbbb77bbb7787741',
        ' 777bb778b77777740',
        '177777777bb77760',
        ' 117777bb77770',
        '   1177777740',
        '     0377700',
        '      0111'
      ]
    ]
  },
  {
    near: [
      34,
      25,
      [
        '     0011111',
        '   17bbbbbbb70',
        '  16b8bbbbbbb70',
        '  7bbbbbbbbbbb70',
        ' 1bbbbbbbbbbb8b71',
        ' 1bbbbbbbbbbbbbb71',
        '07bb8bbbb87bbbbbb70',
        '6788bbbb77bbbbbbb70',
        '7bbbbbb787bbbbbb870',
        'bbbbbb7777bbbbbb74',
        '77bb7747887bbbb770',
        '377710047777877710',
        ' 0000   177777710',
        '         0111110'
      ]
    ],
    far: [
      39,
      28,
      [
        '  011110',
        ' 17bbb771',
        ' 7bbbbbb70',
        '1bbb8bbb70',
        '17bbbbbb70',
        '17bbbbbb70',
        ' 7bbbbbb710',
        ' 47bbbbb770',
        ' 17bb8bbb71',
        ' 17bbbbbb8710',
        ' 07bb77bbbbb71111',
        '  17b877bbbbbbbb770',
        '  07bb777bbbbb87770',
        '   1777bb8777777770',
        '    077777777777740',
        '     0117777777700',
        '       001111110'
      ]
    ]
  },
  {
    near: [
      35,
      28,
      [
        '   0011110',
        '  17bbbbbb71',
        '  7bbbbbb8b70',
        ' 17bb8bbbbbb71',
        ' 1bbbbbbbbbbb71',
        ' 7bbbbbb8bbbb70',
        ' 7bbbb777bbbbb70',
        '078bb7478bbbbbb71',
        '68bbb78877bbbbbb7',
        '7bbbb7747bbbbbb80',
        'bbbb77778bbbbbb70',
        '7bb77147bbbbbb770',
        '3777101787bbb770',
        ' 000   77777770',
        '        011110'
      ]
    ],
    far: [
      38,
      31,
      [
        '     011110',
        '    17bbb770',
        '   17bbbb770',
        '   7bb8bbb71',
        '  17bbbbbb70',
        '  17bbbbbb70',
        '  7bb8bbb770',
        ' 17bbbbbb710',
        ' 17bbbbbb70',
        ' 1bbbbb8770',
        ' 07bbbbbb71',
        ' 17bb77bbb710',
        ' 07bb877bbbbb710',
        '  17bb777bbbbbbb70',
        '  177777bb8bbb7770',
        '   07777777777770',
        '    017777777770',
        '      011777770',
        '        011110'
      ]
    ]
  },
  {
    near: [
      33,
      26,
      [
        '       011110',
        '    017bbbbbb71',
        '   16bbb8bbbbb71',
        '  17bbbbbbbbbb87',
        '  7bbbbbbbbbbbb71',
        ' 1bbbbbb78bbbbbb70',
        ' 1bbbbbb87bbbbb870',
        '07bb8bbb747bbbbb71',
        '6788bbbb78777bb770',
        '7bbbbbb7787777770',
        'bbbbbb7710077770',
        '77bb7710   0111',
        '3777100',
        ' 0000'
      ]
    ],
    far: [
      40,
      29,
      [
        ' 0111110',
        '17bbbbb71',
        '17bbbbbb70',
        '17bbbbbb71',
        '17bb8bbbb71',
        ' 17bbbbbb71',
        ' 17bbbbbb770   00',
        ' 17bb77bbb71117bb71',
        ' 07bb877bbbbbbbb7770',
        '  17bb777bbbbb877770',
        '   17777bb8777777740',
        '    077777777777700',
        '     011777777770',
        '       001111100'
      ]
    ]
  },
  {
    near: [
      29,
      23,
      [
        '               110',
        '             17bb70',
        '            17bbb70',
        '        1117bbbbb70',
        '   1046bbbbbbbbbb70',
        '  15bbb67bbbbbbbbb7',
        ' 16bbbbbbbbbbbb8741',
        ' 1bbbbbbbb8bbbb771',
        '07bbbbbbbbbb78741',
        '67888bbbbbb77710',
        '7bbbbbbb877b710',
        'bbbbbb77777100',
        '77bb77777100',
        '3777777100',
        ' 001000'
      ]
    ],
    far: [
      39,
      26,
      [
        '             8b7041',
        '            1bb77770',
        ' 01110      8bb77770',
        ' 17bb70    7bbb7770',
        '17bbb871117bb777770',
        '7bbbb8777bbb7787741',
        '77bbb778b777777740',
        '47777777bb777760',
        ' 17777bb777770',
        '  01777777740',
        '    03777700',
        '     01111'
      ]
    ]
  }
]
