// Mulan sinks onto her front knee, rolls the point forward, then brings
// the two-handed guard back up. The plume catches up after each reversal.
import { W, blank } from '../paint.mjs'

const at = (x, y) => (y + 24) * W + x + 24

// The lifted blade is drawn in horizontal strips from the guard to the tip.
// Each number is the start of that strip on the original sprite grid.
const raised = {
  high: [
    [45, '16c21'], [45, '166c1'], [46, '166c1'], [46, '1366c1'], [47, '166c21'],
    [47, '1366c1'], [48, '166c61'], [48, '1366c1'], [49, '166c21'], [49, '1366c1'],
    [50, '166c21'], [50, '1366c1'], [50, '1366c1'], [51, '166c1'], [51, '166c3'],
    [51, '1366c1'], [52, '166c1'], [52, '166c1'], [52, '136c1'], [53, '16c1'],
    [53, '16c1'], [53, '1c1'], [54, '13'], [54, '11'], [54, '0'], [54, '0']
  ],
  ready: [
    [46, '166c1'], [46, '1366c1'], [47, '166c1'], [48, '166c1'], [48, '1366c1'],
    [49, '166c21'], [50, '166c1'], [50, '1366c1'], [51, '166c21'], [52, '166c1'],
    [52, '1366c1'], [53, '166c21'], [53, '1366c1'], [54, '166c3'], [54, '1366c1'],
    [55, '166c1'], [55, '1366c1'], [56, '166c1'], [56, '136c1'], [57, '16c1'],
    [57, '1c0'], [58, '131'], [58, '11'], [59, '0'], [59, '0']
  ]
}

// For the lower guards, draw down each column instead. The outer bevel
// widens at the belly of the blade, then curls back up towards the point.
const lowered = {
  incline: [
    [31, '116c1550'], [31, '1666000'], [30, '166c21'], [29, '166c21'], [28, '166c21'],
    [27, '1166c1'], [26, '1166c1'], [25, '1166c1'], [24, '1166c1'], [23, '1166c1'],
    [22, '1366c21'], [21, '1366c21'], [20, '1366c21'], [19, '1366c31'], [18, '1366c31'],
    [17, '1666c11'], [16, '166c11'], [15, '16c11'], [14, '1311'], [14, '01']
  ],
  forward: [
    [32, '16c1550'], [31, '166c100'], [31, '166c1'], [30, '166c1'], [29, '166c1'],
    [28, '1166c1'], [28, '166c1'], [27, '166c1'], [26, '1166c1'], [26, '166c1'],
    [25, '1366c1'], [24, '1366c1'], [23, '1366c1'], [22, '1366c21'], [21, '1366c21'],
    [20, '1366c21'], [19, '1366c21'], [18, '1166c11'], [18, '16c11'], [17, '16c11'],
    [16, '1311'], [16, '01']
  ],
  low: [
    [32, '16c1550'], [32, '16c1100'], [32, '166c1'], [31, '166c1'], [30, '1166c1'],
    [30, '166c1'], [29, '166c1'], [29, '166c1'], [28, '166c1'], [27, '1166c1'],
    [27, '166c1'], [26, '1366c1'], [26, '1366c1'], [25, '1366c1'], [24, '1366c21'],
    [24, '1366c1'], [23, '1366c1'], [22, '1366c21'], [21, '1366c21'], [21, '166c11'],
    [20, '16c11'], [19, '16c1'], [19, '131'], [19, '01']
  ],
  out: [
    [33, '1c1550'], [33, '1c1100'], [32, '166c1'], [32, '166c1'], [31, '166c1'],
    [31, '166c1'], [30, '166c1'], [30, '166c1'], [30, '166c1'], [29, '166c1'],
    [29, '166c1'], [28, '1366c1'], [28, '1366c1'], [28, '166c1'], [27, '1366c1'],
    [27, '1366c1'], [26, '1366c1'], [26, '1366c1'], [25, '1366c1'], [25, '166c1'],
    [24, '1366c1'], [24, '166c1'], [23, '16c1'], [23, '131'], [22, '01'], [22, '0']
  ]
}

function key(ms, x, y, reach, lift, guard, hair, sash, blink = false) {
  return [ms, { x, y, reach, lift, guard, hair, sash, blink }]
}
const keys = [
  key(270, 0, 0, 0, 0, 'rest', 0, 0),
  key(160, 0, 0, 0, 1, 'incline', -1, 0),
  key(135, 1, 1, 1, 1, 'forward', -3, -1),
  key(130, 2, 2, 1, 1, 'low', -4, -3),
  key(145, 2, 2, 2, 1, 'out', -3, -4),
  key(205, 2, 2, 2, 1, 'out', -1, -2),
  key(165, 2, 2, 1, 1, 'low', 1, -1),
  key(115, 1, 1, 1, 1, 'forward', 3, 1, true),
  key(110, 1, 0, 0, 0, 'incline', 4, 2),
  key(110, 0, -1, 0, -1, 'rest', 3, 3),
  key(125, -1, -1, 0, -2, 'ready', 2, 1),
  key(170, -1, -1, 0, -2, 'high', 0, -1),
  key(240, -1, -1, 0, -2, 'high', -2, -2),
  key(190, -1, -1, 0, -1, 'ready', -3, -2),
  key(155, 0, 0, 0, 0, 'rest', -2, -1),
  key(165, 0, 0, 0, 0, 'rest', -1, 0)
]

// Offsets from the loose end toward the knot, in four-pixel sections.
const folds = {
  '-4': [-4,-4,-3,-2,-1,-1,0],
  '-3': [-3,-3,-2,-1,-1,0,0],
  '-2': [-2,-2,-1,-1,0,0,0],
  '-1': [-1,-1,-1,0,0,0,0],
  0: [0,0,0,0,0,0,0],
  1: [1,1,1,0,0,0,0],
  2: [2,2,1,1,0,0,0],
  3: [3,3,2,1,1,0,0],
  4: [4,4,3,2,1,1,0]
}

export function mulan({ clip }) {
  const source = clip.render({}, 0)
  function render({ x, y, reach, lift, guard, hair, sash, blink }) {
    const parts = { ...source }
    const move = (name, dx, dy, bend = 0) => {
      const cel = parts[name] = blank()
      source[name].forEach((c, i) => {
        if (c < 0) return
        const u = i % W - 24
        const offset = folds[bend][(u - 4) >> 2] || 0
        cel[i + dx + (dy + offset) * W] = c
      })
      return cel
    }
    const head = move('4 head', x, y)
    if (blink) head.fill(0, at(x + 37, y + 21), at(x + 40, y + 21))
    move('5 plume', x, y, hair)
    move('0 cloth', x, y, sash)
    const body = parts['3 body'] = blank()
    source['3 body'].forEach((c, i) => {
      if (c < 0) return
      const v = Math.floor(i / W) - 24
      if (v >= 44) body[i] = c
      else body[i + x + W * y] = c
    })
    const patch = (u, v, rows) => rows.forEach((row, j) => {
      for (const [k, c] of [...row].entries()) body[at(x + u + k, y + v + j)] = parseInt(c, 16)
    })
    if (x || y || sash) {
      // A short band of lining behind the overlapping sash and waist.
      for (let v = 40; v <= 49; v++)
        for (let u = 18; u <= 31; u++) {
          const i = at(u, v)
          if (body[i] < 0 && parts['0 cloth'][i] < 0 && source['0 cloth'][i] >= 0)
            body[i] = v < 46 ? 0 : source['0 cloth'][i]
        }
    }
    if (y < 0) patch(26, 44, ['999941007700002100'])
    if (lift || reach) {
      patch(39, 34, ['1022110','012210','002110','00110','0000','000'])
      patch(36, 40, ['0002100','0012100','0022100','002100'])
      if (reach) patch(37, 36, ['3811','3281','2228','0125','0011','4100'])
    }
    move('6 hands', x + reach, y + lift)
    const blade = move('7 blade', x + reach, y + lift)
    const sword = (u, v) => at(x + reach + u, y + lift + v)
    if (guard !== 'rest') {
      for (let v = 12; v <= 38; v++) blade.fill(-1, sword(46,v), sword(62,v))
      if (raised[guard]) {
        raised[guard].forEach(([u, row], i) => {
          for (const [j, c] of [...row].entries()) blade[sword(u+j,33-i)] = parseInt(c,16)
        })
        for (const [j, row] of ['c61','210','50','50','0'].entries()) {
          for (const [i,c] of [...row].entries()) blade[sword(46+i,34+j)] = parseInt(c,16)
        }
      } else {
        lowered[guard].forEach(([v, col], i) => {
          for (const [j, c] of [...col].entries()) blade[sword(46+i,v+j)] = parseInt(c,16)
        })
      }
    }
    return parts
  }
  return { still: 0, keys, render }
}
