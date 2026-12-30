// Both sandals stay flat. Draw breath, tuck the spear back, then put the
// shield forward. The loose cape corner catches up as he lets his guard down.
import { blank, W } from '../paint.mjs'

const keys = [
  // ms, shoulder y, shield x/y, spear tip travel, cape
  [330,  0, 0,  0, 0, 0],
  [170, -1, 0,  0, 0, 0],
  [145, -1, 0, -1, 1, 0],
  [150, -2, 1, -2, 2, 1],
  [125, -2, 2, -4, 3, 1],
  [145, -2, 3, -6, 4, 2],
  [195, -2, 3, -7, 4, 3],
  [230, -1, 3, -6, 4, 3],
  [185, -1, 3, -5, 3, 2],
  [140, -1, 2, -4, 2, 1],
  [125,  0, 1, -3, 1, 0],
  [135,  0, 1, -2, 0, 0],
  [180,  0, 0, -1, 0, 1],
  [210,  0, 0,  0, 0, 1]
].map(([ms, y, guard, lift, spear, cape]) => [ms, { y, guard, lift, spear, cape }])

const at = (x, y) => (y + 24) * W + x + 24
function ink(layer, x, y, line) {
  for (const c of line) layer[at(x++, y)] = parseInt(c, 16)
}

// Draw the inside of the shield arm and continue the right greave down
// to the visible knee. Keep this patch under the existing skin and bronze.
const lining = [
  [38, '00000'], [38, '96400'], [38, '99640'], [38, '66940'],
  [38, '42960'], [38, '10960'], [37, '002640'], [37, '000110'],
  [37, '21000'], [37, '64100'], [37, '84100'], [37, '62000'],
  [37, '41000'], [37, '61000'], [37, '81000'], [37, '62100'],
  [37, '41100'], [37, '04100'], [37, '064100'], [37, '0964000'],
  [37, '0996400'], [38, '0999640'], [38, '06999640'], [39, '069996400'],
  [39, '029996400'], [40, '02999640'], [40, '02499640'], [41, '0249640'],
  [42, '0248640'], [42, '0424860'], [43, '0424860']
]

// Left edge of the red fold, from the shoulder fastening down to its tip.
// Each pair gives the new left edge and the end of the old dark contour.
const folds = [
  [],
  [14, 13, 11, 10, 9, 8, 7, 7, 6, 6, 5, 5, 5, 5, 6],
  [13, 11, 10, 9, 7, 6, 5, 5, 4, 4, 3, 3, 3, 4, 6],
  [12, 10, 8, 7, 6, 5, 4, 3, 2, 2, 1, 2, 3, 5, 7]
]
const seams = [15, 14, 12, 11, 10, 9, 8, 8, 7, 7, 6, 6, 6, 6, 7]
// After drawing the tip back, straighten the upper shaft to the fist.
// Each entry is [first column, rows where the pole steps right].
const shaft = [null, [19, []], [18, []], [17, [23]], [16, [20, 28]]]

export function leonidas({ clip }) {
  const base = clip.render({}, 0)
  return {
    still: 0,
    keys,
    render({ y, guard, lift, spear, cape }) {
      const move = (name, dx, dy, bottom = 71) => {
        const dest = blank()
        base[name].forEach((c, i) => {
          if (c >= 0) dest[i + dx + (i < at(-24, bottom + 1) ? dy * W : 0)] = c
        })
        return dest
      }
      const body = move('3 body', 0, y, 41)
      const cloth = base['0 cloth'].slice()
      const pole = blank()
      if (y) ink(body, 19, 41, '300000000248661641')
      if (y === -2) ink(body, 19, 40, '500000000166641641')

      // Grip and shaft move together above the fist. The butt stays down.
      base['5 spear'].forEach((c, i) => {
        if (c < 0) return
        const row = Math.floor(i / W) - 24
        if (spear && row >= 15 && row < 30) return
        pole[i - (row < 15 ? spear : 0) + (row < 34 ? y * W : 0)] = c
      })
      if (spear) {
        const [left, steps] = shaft[spear]
        for (let row = 15; row < 30; row++) {
          const x = left + steps.filter((start) => row >= start).length
          ink(pole, x, row + y, row < 17 ? '10' : row === 25 ? '11' : '20')
        }
      }
      if (y) ink(pole, 17, 41, '200')
      if (y === -2) ink(pole, 17, 40, '200')

      folds[cape].forEach((x, i) => {
        const shade = i >= 12 ? '0' : '5'
        ink(cloth, x, i + 45, '0' + shade.repeat(seams[i] - x))
      })
      const under = blank()
      if (guard || lift || y) {
        ink(under, 40, 27, '00')
        ink(under, 39, 28, '9000')
        lining.forEach(([x, line], i) => ink(under, x, 29 + i, line))
        if (y) ink(under, 19, 42, '035')
      }
      return {
        '-1 Guard overlap': under,
        '0 cloth': cloth,
        '1 Far leg': base['1 Far leg'],
        '2 Near leg': base['2 Near leg'],
        '3 body': body,
        '4 head': move('4 head', 0, y),
        '5 spear': pole,
        '6 fist': move('6 fist', 0, y),
        '7 shield': move('7 shield', guard, lift)
      }
    }
  }
}
