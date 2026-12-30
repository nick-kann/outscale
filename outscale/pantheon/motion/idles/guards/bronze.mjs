import { drawing, steps, ink, at } from './draw.mjs'
import { W, blank } from '../../paint.mjs'

// Ease Excalibur out of the high guard, then draw it upright again.
// Shoulders, elbow, blade, the upper and lower tails of the cloak.
export function arthur({ src }) {
  const elbow = [[], [42], [40, 44], [39, 42, 45], [39, 41, 43, 45]]
  const steel = [[], [-9], [-14, -6], [-16, -10, -4], [-16, -12, -8, -4], [-17, -14, -11, -7, -4]]
  const folds = [[], [-12], [-15, -10], [-16, -13, -10], [-17, -14, -12, -9]]
  return drawing(src, [
    [290, 0, 0, 0, 0, 0], [160, 0, 1, 0, 1, 0], [120, 1, 2, 1, 1, 1], [130, 1, 3, 3, 2, 1],
    [160, 1, 4, 4, 3, 2], [190, 1, 4, 5, 4, 3], [230, 1, 4, 5, 3, 4], [180, 1, 3, 4, 2, 4],
    [140, 0, 3, 3, 1, 3], [140, 0, 2, 2, 0, 2], [150, -1, 1, 1, 0, 1], [210, -1, 0, 0, 1, 0],
    [200, -1, 0, 0, 2, 1], [180, 0, 0, 0, 1, 1]
  ], ({ cut, join }, chest, arm, tip, sail, hem) => {
    cut('Sword and elbow', (x, y) => x >= 42 && y <= 28 || x >= 38 && y >= 22 && y <= 28, (x, y) => [
      steps(-y, steel[tip]), chest + steps(x, elbow[arm])
    ])
    cut('Royal blue mantle', (x, y) => x < 18 && y <= 48, (x, y) => [
      0, chest - steps(-x, folds[y < 31 ? sail : hem])
    ])
    join('Crown and mail', 35, 0, chest)
  })
}

// Achilles shifts forward to check his distance, keeps his arm close to
// his waist and turns the point back toward the opponent. His cloak streams up.
export function achilles({ src }) {
  // Starting at the fist, x travel on each successive row down to
  // the butt. Draw the other half back along the same line. The kilt
  // and both thighs hide the middle of the haft.
  const pole = {
    '-3' : [0, 1, 1, 2, 3, 3, 4, 5, 5, 6, 7, 7, 8, 9, 9, 10, 11, 11, 12, 13, 13, 14, 15, 15, 16, 17, 17, 18, 19, 19, 20, 21, 21, 22, 23, 23],
    '-2' : [0, 1, 1, 2, 3, 4, 4, 5, 6, 6, 7, 8, 9, 9, 10, 11, 12, 12, 13, 14, 14, 15, 16, 17, 17, 18, 19, 20, 20, 21, 22, 22, 23, 24, 24],
    '-1' : [0, 1, 2, 2, 3, 4, 5, 6, 6, 7, 8, 9, 10, 10, 11, 12, 13, 14, 14, 15, 16, 17, 18, 18, 19, 20, 21, 22, 22, 23, 24, 25, 26],
    0 : [0, 1, 2, 3, 4, 4, 5, 6, 7, 8, 9, 10, 11, 11, 12, 13, 14, 15, 16, 17, 18, 18, 19, 20, 21, 22, 23, 24, 25, 25, 26, 27],
    1 : [0, 1, 2, 3, 4, 5, 6, 7, 8, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29],
    2 : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30],
    3 : [0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 30, 31],
    4 : [0, 1, 2, 3, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 17, 19, 20, 21, 22, 23, 24, 26, 27, 28, 29, 30, 31],
    5 : [0, 1, 2, 4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 17, 19, 20, 21, 22, 24, 25, 26, 27, 29, 30, 31, 32, 33]
  }
  const blade = ['3', '42', 'c5', 'cc3', '3cc5', 'cc52', '3c55', '7c50', 'c23']
  const folds = [[], [-11], [-16, -9], [-18, -13, -7], [-19, -15, -11, -6], [-19, -16, -13, -10, -6]]
  return drawing(src, [
    [225, 0, 0, 0, 0, 0], [130, 1, 0, 0, 0, 1], [110, 1, 1, 2, 0, 2], [140, 2, 1, 4, 1, 3],
    [145, 2, 2, 5, 2, 4], [165, 2, 2, 4, 2, 5], [205, 2, 1, 3, 1, 5], [140, 1, 1, 1, 1, 4],
    [110, 1, 0, 0, 0, 3], [130, 0, -1, -1, -1, 2], [165, 0, -1, -3, -2, 1], [260, 0, -1, -2, -1, 0],
    [155, 0, -1, -1, -1, 0], [150, 0, 0, 0, 0, 1]
  ], ({ cut, join, under }, lean, dip, turn, fist, wind) => {
    const change = lean || dip || turn || fist
    const wood = cut('Ash spear', (x, y) =>
      y < 33 && x >= 49 || y >= 57 && y <= 66 && x >= 18 && x <= 28 && x >= 83 - y && x <= 86 - y ||
      y >= 44 && y <= 45 && x >= 41, () => change ? null : [0, 0])
    if (change) {
      const profile = pole[turn], gx = 49 + lean, gy = 36 + dip + fist
      const point = [20, 20, 20, 19, 19, 18, 17, 16, 15][turn + 3]
      for (let d = 1; d < profile.length; d++) {
        ink(wood, gx - profile[d] - 1, gy + d, d === profile.length - 1 ? '3' : profile[d] - profile[d - 1] > 1 ? '463' : '46')
      }
      for (let d = 1; d <= point - 8; d++) ink(wood, gx + profile[d] - 1, gy - d, d % 3 ? '463' : '73')
      blade.forEach((line, i) => ink(wood, gx + profile[point - i] - Math.floor(line.length/2) - (i === 0 && profile[point] - profile[point - 1] > 1 ? 1 : 0), gy - point + i, line))
    }
    cut('Spear hand', (x, y) => y >= 33 && y <= 43 && x >= 42 && (y >= 38 || x >= 46), x => [
      lean, dip + Math.sign(fist) * steps(x, [[], [46], [44, 46]][Math.abs(fist)])
    ])
    cut('Turquoise folds', (x, y) => x <= 20 && (y <= 50 || x < 13 && y < 56), (x, y) => [
      lean, dip - steps(-x, folds[wind])
    ])
    if (lean || dip) ink(under, 29, 41, '333333', '3444444', '344444')
    if (change) ink(under, 43 + lean, 37 + dip, '    33', '  64993', ' 49993', '67994')
    join('Runner', 42, lean, dip)
  })
}

// Thor lets the weight pull his elbow down while his hair lifts.
// Chest, crook of arm, hammer cant, flyaway hair and trailing cape.
export function thor({ src }) {
  const forearm = [[], [46], [44, 48], [43, 46, 49], [43, 45, 47, 49], [42, 44, 46, 48, 50]]
  const swing = [[], [-16], [-18, -13], [-20, -16, -12], [-21, -18, -15, -12]]
  const gust = [[], [-13], [-15, -10], [-16, -12, -9], [-16, -13, -10, -7]]
  return drawing(src, [
    [290, 0, 0, 0, 0, 0], [175, 0, 1, 1, 0, 1], [165, 1, 2, 2, 1, 1], [130, 1, 4, 3, 1, 2],
    [165, 2, 5, 4, 2, 3], [235, 2, 5, 3, 3, 4], [220, 2, 4, 2, 3, 4], [175, 1, 4, 2, 2, 3],
    [155, 1, 3, 1, 1, 2], [135, 0, 2, 0, 0, 1], [140, -1, 1, -1, 0, 0], [185, -1, 0, -2, 1, 0],
    [230, -1, 0, -1, 2, 1], [220, 0, 0, 0, 1, 1]
  ], ({ cut, join, under }, dip, load, cant, hair, red) => {
    cut('Hammer and forearm', (x, y) => x >= 41 && y <= 29, (x, y) => [
      Math.sign(cant) * steps(-y, swing[Math.abs(cant)]),
      dip + steps(x, forearm[load])
    ])
    cut('Hair', (x, y) => x <= 20 && y <= 22, x => [0, dip - steps(-x, [[], [-15], [-17, -13], [-19, -16, -12]][hair])])
    cut('Scarlet cape', (x, y) => x <= 16 && y > 22, (x, y) => [
      0, (y <= 40 ? dip : 0) - steps(-x, gust[red])
    ])
    if (dip < 0) ink(under, 6, 40, '09999111149')
    join('Thunderer', 39, 0, dip)
  })
}

// Spartacus tests the loose chain with the wrist. The end keeps swinging
// as the knife comes up. Shoulders, cuff, loose links and knife hand.
export function spartacus({ src }) {
  const wrist = [[], [-16], [-18, -13], [-18, -15, -12]]
  const swing = [[], [19], [17, 22], [15, 19, 23], [14, 17, 20, 23], [14, 16, 18, 21, 23]]
  const forearm = [[], [38], [36, 40], [36, 39, 42], [36, 38, 40, 43], [35, 37, 39, 41, 43]]
  return drawing(src, [
    [220, 0, 0, 0, 0], [135, 0, 1, 0, 0], [115, -1, 2, 1, 0], [130, -1, 3, 2, 1],
    [160, -1, 3, 4, 2], [155, 0, 2, 5, 3], [125, 0, 1, 4, 4], [130, 0, 0, 2, 5],
    [170, 1, -1, -1, 5], [195, 1, -1, -3, 4], [155, 1, 0, -4, 3], [120, 1, 0, -2, 2],
    [115, 0, 0, 0, 1], [170, 0, 0, 2, 0], [145, 0, 0, 1, 0]
  ], ({ cut, join }, chest, cuff, links, blade) => {
    cut('Loose iron', (x, y) => x <= 11 && y <= 26, (x, y) => [
      -cuff - Math.sign(links) * steps(y, swing[Math.abs(links)]), chest
    ])
    cut('Uplifted fist', (x, y) => x <= 20 && y <= 20, (x, y) => [
      -Math.sign(cuff) * steps(-y, wrist[Math.abs(cuff)]), chest
    ])
    cut('Gladius', (x, y) => x >= 33 && y <= 45, x => [0, chest - steps(x, forearm[blade])])
    join('Gladiator', 37, 0, chest)
  })
}

// Perseus braces the mirror and lets a shaft of reflected light move
// down the silver face. Keep his sword low over the original sandals.
export function perseus({ paint }) {
  const base = paint({})
  const folds = [[], [-11], [-13, -8], [-14, -10, -6], [-14, -11, -8, -5]]
  const keys = [
    [260, 0, 0, 0, 0, 0], [170, -1, 0, -1, 0, 0], [150, -1, 1, -2, 0, 1], [150, -2, 2, -3, 0, 2],
    [140, -2, 3, -5, 70, 3], [130, -2, 4, -6, 76, 4], [125, -2, 4, -6, 82, 3], [120, -2, 4, -6, 88, 2],
    [145, -1, 3, -5, 94, 1], [180, -1, 2, -4, 100, 0], [170, 0, 1, -3, 0, 0], [150, 0, 0, -2, 0, 1],
    [220, 0, 0, -1, 0, 2], [240, 0, 0, 0, 0, 1]
  ].map(([ms, ...p]) => [ms, p])
  return { still: 0, keys, render([chest, reach, lift, shine, flutter]) {
    const out = {}
    for (const [name, art] of Object.entries(base)) {
      const layer = out[name] = blank()
      art.forEach((c, i) => {
        if (c < 0) return
        const x = i % W - 24, y = Math.floor(i/W) - 24
        if (name === 'Mirror shield') {
          const glint = shine && (c === 3 || c === 6) && x + y >= shine && x + y < shine + 3
          layer[at(x + reach, y + lift)] = glint ? 10 : c
        } else if (name === 'Winged helm and face') layer[at(x, y + chest)] = c
        else if (name === 'Sea-green cloak') layer[at(x, y - (steps(-x, folds[flutter])))] = c
        else if (name === 'Tunic and collar' && y < 34) layer[at(x, y + chest)] = c
        else layer[i] = c
      })
    }
    if (chest || reach || lift || flutter) {
      const arm = out['Shield arm']
      ink(arm, 40, 25, '0011000', '1222000', '0220000', '0000000', '2221000', '2221000',
          '1122000', '0004441', '0058841', '0058841', '0158801', '014441', '00001', '0000', '001')
      ink(arm, 30, 26, "0")
      ink(arm, 43, 38, '00', '000', '0000', '000', '000', '000', ' 000', '  000', '   000', '    000', '     00', '      0')
      if (flutter) ink(arm, 10, 42, '22000', '22000', '20000')
      if (flutter >= 2) ink(arm, 8, 51, '00')
      if (chest) ink(arm, 22, 34 + chest, '0011498bbb9bbb7bbb10', '001148bbbb7bbbbb7110')
    }
    return out
  }}
}

// Ares lowers the crest behind his shield, checking the backhand blade.
// Helmet drop, guard reach, rim height, knife draw and red plume sweep.
export function ares({ src }) {
  const rim = [49, 46, 45, 44, 43, 42, 41, 40, 39, 39, 38, 38, 38, 37, 37, 37, 37, 37, 37, 37, 37, 37, 37, 37, 37, 37, 37, 37, 37, 38, 39, 40, 40, 41, 42, 42, 43, 44, 46]
  const pull = [[], [39], [38, 43], [38, 41, 44], [38, 40, 42, 44]]
  const crest = [[], [-24], [-26, -21], [-27, -24, -21]]
  return drawing(src, [
    [285, 0, 0, 0, 0, 0], [180, 0, 1, -1, 0, 0], [150, 1, 2, -2, 1, 0], [140, 2, 3, -4, 2, 1],
    [160, 2, 3, -6, 3, 2], [200, 2, 3, -7, 4, 3], [260, 2, 2, -7, 4, 2], [190, 1, 1, -6, 3, 1],
    [150, 1, 1, -5, 2, 0], [150, 0, 0, -4, 1, -1], [170, -1, 0, -3, 0, -2], [190, -1, 0, -2, 0, -1],
    [235, -1, 0, -1, 0, 0], [210, 0, 0, 0, 0, 1]
  ], ({ cut, join, under }, dip, reach, lift, blade, tail) => {
    cut('Sun shield', (x, y) => x >= rim[y - 28], () => [reach, lift])
    cut('Blade and elbow', (x, y) => x < 19 && (y < 46 || x < 15 && y < 57 || x < 9 && y < 63) && y >= 31,
      (x, y) => [-steps(y, pull[blade]), dip])
    cut('Horsehair', (x, y) => x < 28 && y < 27 && (x < 25 || y < 22), x => [0, dip + Math.sign(tail) * steps(-x, crest[Math.abs(tail)])])
    if (lift || reach) {
      ink(under, 42, 27, "000", "0000")
      ink(under, 37, 32, '00000000', '20000000', '5500000', '2500000', '550000', '55000', '22000',
        '00000', '22000', '22000', '10000', '00000', '50000', '55000', '05000', '05000', '05000', '05000',
        '005000', '005000', '005500', '225500', '225520', '255520', '255520', '155520', '155520', '155520',
        '255520', '255520', '155520', '0000')
    }
    join('War god', 42, 0, dip)
  })
}
