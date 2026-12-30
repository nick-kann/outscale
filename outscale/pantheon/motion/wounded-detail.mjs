// Positions follow the existing seven breathing keys. Keep the source
// feather fans intact, sliding the roots with the shoulders.
import { each, pos, put } from './posture.mjs'

const trail = 'Trailing detail'
const hand = 'Hand and weapon'

export function woundedDetail(id, parts, original, i, stitch) {
  const dst = parts[trail]
  switch (id) {
    case 'michael': {
      // The last four dark pixels at the old wing root are on the body.
      const chest = parts['Head, neck and chest']
      each(chest, (x, y) => {
        if (x >= 35 && x <= 40 && y <= [21, 21, 20, 21, 21, 22, 21][i]) chest[pos(x, y)] = -1
      })
      const shift = [7, 7, 6, 7, 7, 8, 7][i]
      const drop = [5, 5, 4, 5, 5, 6, 5][i]
      dst.fill(-1)
      each(original[trail], (x, y, c) =>
        put(dst, x + shift - Math.round(Math.max(0, y - 18) * 0.25), y + drop, c)
      )
      break
    }
    case 'pegasus': {
      const drop = [16, 15, 14, 15, 16, 17, 16][i]
      dst.fill(-1)
      each(original[trail], (x, y, c) => {
        // Below the last white feathers the mask touches the purple tail.
        if (y === 40 || (y === 39 && x < 21)) return
        put(dst, x + 1, y + drop - Math.round(Math.max(0, x - 9) * 0.36), c)
      })
      break
    }
    case 'gilgamesh': {
      // Rejoin the socket to the haft behind his shoulder.
      const blade = parts['Behind figure']
      blade.fill(-1)
      each(original['Behind figure'], (x, y, c) => {
        if (x <= 22) put(blade, x + [7, 7, 6, 7, 7, 8, 7][i], y + (i === 5 ? 18 : 19), c)
      })
      break
    }
    case 'wukong': {
      // Use a single continuous highlight between dark rails from the
      // outside of the fist to the ferrule. The staff rocks with the wrist.
      const staff = parts[hand]
      const first = [49, 49, 50, 49, 49, 49, 50][i]
      const h = [56, 55, 53, 55, 56, 59, 58][i]
      const slope = [0, 0, -2, 0, 0, 2, 0][i]
      each(staff, (x, y) => {
        if (x >= first) staff[pos(x, y)] = -1
      })
      for (let j = 0; j < 15; j++) {
        const y = h + Math.round((slope * j) / 14)
        const x = first + j
        put(staff, x, y - 1, j === 14 ? 2 : 0)
        put(staff, x, y, j === 14 ? 9 : 8)
        put(staff, x, y + 1, j === 14 ? 2 : 0)
      }
      break
    }
    case 'spartacus': {
      const x = [11, 10, 9, 10, 11, 12, 12][i]
      const y = [29, 30, 29, 30, 29, 28, 28][i]
      each(dst, (a, b, c) => {
        if (
          (b >= y + 7 && a <= 21) ||
          (b >= y + 2 && a <= x + 3 && [0, 1, 2, 5, 8].includes(c)) ||
          (a >= 18 && b < y && a > x + 7)
        )
          dst[pos(a, b)] = -1
      })
      // Remove the old wrist silhouette from the shoulder backing.
      each(parts.Underpainting, (a, b, c) => {
        if (c === 0 && a <= 30 && b <= y - 1) parts.Underpainting[pos(a, b)] = -1
      })
      // Alternate face-on and edge-on links. Turn the broken end out.
      stitch(dst, x - 2, y, [
        '  0520',
        '  0850',
        '  0250',
        ' 08520',
        ' 05 02',
        ' 02 02',
        '  2520',
        '  080',
        '  050',
        ' 02520',
        ' 08 02',
        ' 05 02',
        '  2500  00',
        '   0850050',
        '    025820',
        '      00'
      ])
      break
    }
  }
}

// The lowered bow no longer hides the fingertips. Carry the shaded leather
// bracer and the closed hand as one piece, finishing the two exposed columns.
export function relaxDraw(parts, src, p, stitch) {
  const dst = parts['9 draw']
  dst.fill(-1)
  const dx = p.draw
  const dy = p.y + Math.round(p.lift * 0.38)
  for (let y = 27; y <= 36; y++)
    for (let x = y < 29 ? 25 : 0; x < (y < 29 ? 29 : 30); x++) put(dst, x + dx, y + dy, src[y * 64 + x])
  stitch(dst, 30 + dx, 29 + dy, ['91', '91', '71', '11'])

  // All seven keys share the same bow angle. Follow the forward wrist
  // through its two-pixel rise without rotating or resampling the wood.
  const { '6 Bowstring': string, ...figure } = parts
  const bow = figure['7 bow']
  const x = 38 + p.grip
  const y = 11 + p.y + p.lift
  const fingers = bow.slice()
  each(fingers, (u, v) => {
    if (v < y + 18 || v > y + 23) fingers[pos(u, v)] = -1
  })
  figure['8 arrow'].fill(-1)
  bow.fill(-1)
  stitch(bow, x, y, [
    '11',
    '173',
    '1573',
    ' 15731',
    '  117731',
    '    115731',
    '      11773',
    '        11a31',
    '          1751',
    '           1a51',
    '            1751',
    '             1a51',
    '              175',
    '              15a1',
    '               17a1',
    '               15a1',
    '                3a1',
    '                3a1',
    '                171',
    '                151',
    '                171',
    '                151',
    '                171',
    '                 171',
    '                 371',
    '                 3a1',
    '                 3a1',
    '                 177',
    '                 1a7',
    '                 3a1',
    '                 3a1',
    '                 175',
    '                15a1',
    '                1a3',
    '                175',
    '               1751',
    '               1a3',
    '              1751',
    '             1751',
    '             175',
    '             1a1',
    '             171',
    '              1'
  ])
  string.fill(-1)
  for (let row = 0; row <= 42; row++) put(string, x + Math.round(row / 3), y + row, 1)
  // The string passes behind the arm and knee. The hood covers the upper
  // tip and the original gripping fingers cover the middle of the stave.
  return { '-1 Lowered bowstring': string, ...figure, '8 Bow hand': fingers }
}
