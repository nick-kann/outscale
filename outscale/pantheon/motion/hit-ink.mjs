// Hand and prop cuts for take-hit only. All coordinates refer to the 64 by 72 source.
import { blank, makePainter, flatten } from './paint.mjs'
import { each, pos, put } from './posture.mjs'
const { round, max, min } = Math
const hand = 'Hand and weapon'
const back = 'Behind figure'

// Move the shaded fist and the leather cuff together with the nock. Only
// the last two columns, hidden by the arrow at rest, need new finger ink.
export function drawnHand(clip) {
  const find = (parts) => Object.keys(parts).find((k) => k.endsWith(' draw'))
  const original = clip.render({}, 0)
  const arm = original[find(original)]
  return {
    ...clip,
    render(p, i) {
      const parts = clip.render(p, i)
      if (!p.lift) return parts
      const dst = blank()
      const dx = p.x || 0
      const dy = p.y + round(p.lift * 0.38)
      each(arm, (x, y, c) => put(dst, x + dx, y + dy, c))
      rows(dst, 30 + dx, 29 + dy, ['91', '91', '71', '11'])
      return { ...parts, [find(parts)]: dst }
    }
  }
}

// Cut at the actual hem, boot and staff edges. Keeping a strip of the
// exposed cloth with the pelvis prevents the bent leg carrying it away.
export function damagePainter(r, src, palette, paint) {
  const withCut = (change) => makePainter({ ...r, ...change }, src, palette)
  switch (r.id) {
    case 'anubis':
      // The crook's left edge crosses the shin cut. The opposite fist
      // also needs its last outline row to travel with the wrist.
      return withCut({
        arm: { ...r.arm, edge: [44, 5, 44, 27, 39, 31, 39, 37, 46, 38, 45, 51, 44, 52, 44, 57, 43, 60] },
        trail: { ...r.trail, edge: [15, 24, 16, 31, 16, 37, 16, 47] }
      })
    case 'piper':
      return withCut({ legs: [40, 42, 58], keep: (x, y) => (y <= 51 && x < 42) || (x < 22 && y <= 57) })
    case 'loki':
      return withCut({ legs: [48, [33, 48, 31, 51, 26, 55], 58] })
    case 'santa':
      return withCut({ keep: (x, y) => y <= 57 && x >= [17, 20, 23, 25][y - 54] && x <= 34 })
    case 'zeus':
      return withCut({
        // The dark top contour of his hair sits on the last row of the bolt.
        arm: { ...r.arm, test: (x, y) => r.arm.test(x, y) && !(y === 12 && x >= 42) },
        keep: (x, y) =>
          x >= 19 &&
          y < 65 &&
          x <= (y < 48 ? 36 : [48, 47, 46, 45, 44, 43, 42, 42, 41, 40, 39, 38, 37, 36, 36, 36, 36][y - 48])
      })
    case 'poseidon':
      return withCut({
        arm: {
          ...r.arm,
          test: (x, y) =>
            y < 33
              ? x >= (y <= 18 ? 46 : y <= 24 ? 45 : 44)
              : y <= 43 && x >= [47, 46, 46, 46, 45, 45, 45, 45, 44, 44, 44][y - 33]
        }
      })
    case 'reaper':
      return withCut({
        arm: {
          ...r.arm,
          seam: () => false,
          test: (x, y) =>
            (r.arm.test(x, y) && !(x === 48 && [13, 23, 24].includes(y))) || (x === 19 && y === 9)
        }
      })
    case 'tin':
      // Keep both exposed pieces of the haft. The strike painter replaces
      // the handle because it has to pass in front of the body in a swing.
      return withCut({ prop: undefined })
    case 'mowgli':
    case 'hermes':
      return withCut({ arm: { ...r.arm, seam: () => false } })
    case 'pigs':
      return withCut({
        fixed: (x, y) => r.fixed(x, y) || (y >= 55 && y <= 58 && x >= 39),
        arm: { ...r.arm, edge: [44, 42, 39, 46, 40, 53, 43, 54] }
      })
    default:
      return paint
  }
}

// Registration of each grip after the shoulder has recoiled. Sample each
// piece from the original once. Move whole rows across a blade, or whole
// columns along a barrel, to keep the dark and light edges continuous.
// Tuples give horizontal shift, vertical shift and rise per pixel.
const grips = {
  arthur: [
    [-4, 0, 0.09],
    [-10, 1, 0.38],
    [-9, 8, -0.04],
    [-5, 6, -0.22],
    [-1, 2, -0.08]
  ],
  ares: [
    [-2, -2],
    [-9, -6],
    [-8, 1],
    [-4, 1],
    [-1, 0]
  ],
  billy: [
    [-1, 0, 0.04],
    [-7, -1, 0.1],
    [-7, 6, 0.3],
    [-4, 4, 0.18],
    [-1, 2, 0.06]
  ],
  nemo: [
    [-4, 0, 0.03],
    [-10, 1, 0.12],
    [-10, 8, 0.55],
    [-6, 5, 0.4],
    [-2, 2, 0.14]
  ],
  reaper: [
    [-1, -1, 0.01],
    [-6, -2, 0],
    [-1, 5, 0.25],
    [-1, 4, 0.14],
    [0, 1, 0.05]
  ],
  tin: [
    [-4, -1, 0],
    [-8, -3, -0.03],
    [-6, 5, -0.11],
    [-3, 3, 0.06],
    [-1, 1, 0.03]
  ],
  poseidon: [
    [-2, -1, 0],
    [-6, -2, 0.11],
    [-5, 7, 0.15],
    [-2, 4, 0.06],
    [-1, 1, 0.02]
  ],
  hermes: [
    [-3, -1, 0],
    [-9, -3, 0],
    [-9, 3, 0.33],
    [-5, 2, 0.23],
    [-1, 0, 0.06]
  ]
}

function carryGrip(parts, original, id, i, p) {
  const name = id === 'tin' || id === 'reaper' ? back : hand
  const [dx, dy, slope = 0] = grips[id][i - 1]
  const dst = blank()
  each(original[name], (x, y, c) => {
    let u = x + dx,
      v = y + dy
    switch (id) {
      case 'arthur':
        if (i === 2 && y <= 17 && x >= 48) return
        u += round((y - 24) * slope)
        break
      case 'poseidon':
        u += round((max(y, 14) - 30) * slope)
        break
      case 'nemo':
        v += round((x - 38) * slope)
        break
      case 'billy':
        v += round((x - 32) * slope)
        break
      case 'tin':
        v += round((x - 46) * slope)
        break
      case 'hermes':
        v += round((x - 42) * slope)
        break
      case 'reaper': {
        // Hold the lower grip against the robe while the blade pitches.
        const t = min(1, max(0, (y - 14) / 20))
        u = x + round((dx + 10 * slope) * (1 - t) + p.x * t)
        v = y + p.y + round((min(x, 53) - 53) * slope)
        break
      }
    }
    put(dst, u, v, c)
  })
  if (id === 'arthur' && i === 2) {
    // The upright steel shows a single bright edge from tip to guard.
    rows(dst, 36, 2, [
      ' 0',
      ' 0b0',
      ' 0bb0',
      ' 0b60',
      ' 0b5a',
      ' 0b50',
      ' 0b50',
      ' 0b50',
      ' 0b50',
      ' 0b60',
      ' 0bb0',
      ' 0650',
      ' 0b50',
      ' 0b50',
      ' 0b5a',
      ' 0b50',
      ' 0650'
    ])
  }
  if (id === 'tin') {
    // Restore the wooden core between the two surviving ends, underneath
    // the neck and the silver gauntlet. The handle emerges from both sides.
    const grip = blank()
    each(original['Trailing detail'], (x, y, c) => put(grip, x + dx, y + dy, c))
    parts['Trailing detail'] = grip
    for (let x = 28; x <= 51; x++) {
      const top = 18 + round((x - 28) * 0.24) + dy + round((x - 46) * slope)
      const shades = [0, x % 4 === 1 ? 8 : 9, 5, 0]
      shades.forEach((c, j) => {
        const index = pos(x + dx, top + j)
        if (dst[index] < 0) dst[index] = c
      })
    }
  }
  parts[name] = dst
}

function rows(dst, x, y, lines) {
  lines.forEach((line, j) =>
    [...line].forEach((c, i) => {
      if (c !== ' ') put(dst, x + i, y + j, parseInt(c, 16))
    })
  )
}

export function finishDamage(id, parts, original, p, i) {
  if (grips[id]) carryGrip(parts, original, id, i, p)
  const under = parts.Underpainting
  switch (id) {
    case 'gingerbread': {
      // The eye loops, smile and buttons all share white icing. Keep
      // the face together above the neckline as the shoulders twist.
      if (!p.degrees) break
      const chest = 'Head, neck and chest'
      const dx = [0, -6, -14, -10, -4][i]
      const dy = p.y - (i === 4 ? 0 : 1)
      each(parts[chest], (x, y) => {
        if (y <= 36 + p.y || (i === 2 && y === 37)) parts[chest][pos(x, y)] = -1
      })
      each(original[chest], (x, y, c) => {
        if (y < 36 || (x >= 30 && y <= 38)) put(parts[chest], x + dx, y + dy, c)
      })
      break
    }
    case 'nightingale': {
      // Swing from the handle. The brass bars and glass move as one.
      if (!p.degrees) break
      const chest = 'Head, neck and chest'
      const dx = i === 1 ? -3 : -6
      const dy = i === 1 ? 0 : -1
      for (let y = 39; y <= 53; y++)
        for (let x = 31; x <= 42; x++) put(parts[chest], x + dx, y + dy, original[chest][pos(x, y)])
      break
    }
    case 'midas': {
      // The gold hem crosses three masks. Place the whole fold up to
      // its inside shadow so its trim cannot split at either seam.
      const source = flatten(original)
      const chest = parts['Head, neck and chest']
      // Bunch the dark cloth between the two bands as he sinks.
      const top = p.x - (i === 2 ? 1 : 0)
      const bottom = [0, -1, -2, -4, -3, 0][i]
      const tip = [0, 57, 57, 60, 59, 58][i]
      for (let v = 36 + p.y; v <= tip; v++) {
        const t = min(1, max(0, (v - 48 - p.y) / (tip - 51 - p.y)))
        const y = v <= 48 + p.y ? v - p.y : v >= tip - 3 ? 57 + v - tip : 48 + round(6 * t)
        const dx = top + round((bottom - top) * t)
        for (let x = 8; x <= (y < 39 ? 27 : y < 43 ? 25 : y > 48 ? 20 : 23); x++) {
          const u = x + dx
          for (const name of [
            'Trailing detail',
            'Head, neck and chest',
            'Underpainting',
            'Near leg',
            'Far leg'
          ])
            parts[name][pos(u, v)] = -1
          put(chest, u, v, source[pos(x, y)])
        }
      }
      break
    }
    case 'holmes': {
      // Stop the sleeve lining at the turned wrist. Continue the check
      // across the elbow, underneath the white cuff.
      const [x, y, check] = [
        null,
        [38, 28, ['  000', ' 05750', '0572520']],
        [32, 27, ['  000', ' 05750', '0572520', '5752570', '7525750', '5257520', '25700', '570']],
        [35, 33, ['', '', '', '00', '5700', '257500', '5752570', '7525750', '5257520']],
        [38, 32, ['', '', ' 00', '057500', '5752570', '7525750', '5257520']],
        [41, 30, ['  00', ' 05750', '0572520', '5752570']]
      ][i]
      each(under, (u, v) => {
        if (u >= x && v >= y && v < y + check.length) under[pos(u, v)] = -1
      })
      // Three pixels of the old cuff silhouette stayed on the coat.
      const tip = [0, 42, 35, 40, 43, 45][i]
      for (let j = 0; j < 3; j++) parts['Head, neck and chest'][pos(tip - j, y + j)] = -1
      rows(under, x, y, check)
      break
    }
    case 'tin':
      rows(under, 20 + p.x, 17 + p.y, ['        0000', '     0002444', '    064bb962', '   0246b99b6'])
      break
    case 'hermes':
      rows(under, 37 + p.x, 31 + p.y, ['0880', '08880', '488880', '468880', ' 06880', '  060'])
      break
    case 'mowgli':
      // Outline the inner edge of the weight-bearing arm against the knee.
      each(parts[hand], (x, y, c) => {
        if (y >= 48 && y <= 60 && c !== 0 && parts[hand][pos(x - 1, y)] < 0) put(under, x - 1, y, 0)
      })
      break
    case 'loki':
      // Reconnect the fork of the tongue at the two widest jaw angles.
      if (i === 3) rows(parts[hand], 41, 17, ['6', ' 6'])
      if (i === 4) put(parts[hand], 54, 21, 6)
      rows(under, 19 + p.x, 48 + p.y, ['0000', '0000', '0000', '0000'])
      break
    case 'santa':
      rows(under, 18 + p.x, 54 + p.y, ['000000', '733300', '663330', '666633'])
      rows(under, 24 + p.x, 54 + p.y, [
        '0079997777400',
        '0000777770000',
        '3300000000000',
        '6333333300000',
        '666666333300',
        '6666663300',
        '88866330'
      ])
      break
    case 'zeus':
      // Continue each one-pixel spark through the steepest turns.
      if (i === 3) {
        put(parts[hand], 27, 10, 9)
        put(parts[hand], -8, 43, 9)
      }
      if (i === 4) put(parts[hand], 39, 9, 9)
      rows(under, 39 + p.x, 49 + p.y, [
        '8888888000',
        'bbbbb8000',
        'bbbb80011',
        'bbb800111',
        'bb8001777',
        'b80017777',
        '80017777',
        '0011777',
        '000111',
        '  000',
        ' 00',
        ' 0'
      ])
      break
    case 'joan':
      // Plate and gauntlet meet below the standard.
      rows(under, 34 + p.x, 24 + p.y, [
        '  0111',
        ' 17cc71',
        '17c75521',
        '27521250',
        '01205200',
        '70002000',
        '70000000'
      ])
      break
    case 'anubis':
      rows(under, 37 + p.x, 30 + p.y, ['111111', '144441', '144441', '144411', '11111'])
      break
    case 'athena':
      // Extend the hidden side of the breastplate into the ochre sash
      // and ivory folds. The original shield remains planted in front.
      rows(under, 27, 37, [
        '   1499931',
        '  4949931',
        ' 44949931',
        ' 99494311',
        ' 4999311',
        ' 999931',
        '9999311',
        '993331',
        '993311',
        '95711',
        '5cc51',
        'cc571',
        'c5711',
        '571c1',
        '71cc1',
        '1cc51',
        'cc571',
        'c5711',
        '571c1',
        '71cc1',
        '1ccc5',
        'ccc57',
        'cc571',
        'c5711',
        '571cc1',
        '71ccc51',
        '1ccc571',
        'ccc57111',
        'cc5711c51',
        'c71ccc5511',
        '71c55111111',
        '1ccc5711cc51',
        '5cc5711cc5511',
        'cc5711cc5511111',
        '11111111111111'
      ])
      break
    case 'pigs':
      // The upper course of bricks was partly hidden under the fingers.
      rows(parts['Ground detail'], 39, 55, [
        '01555555555460',
        '16666666666660',
        '14666466666660',
        '06666664666431'
      ])
      break
  }
  return parts
}
