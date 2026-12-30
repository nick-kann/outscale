import { drawing, ink, steps, at } from './draw.mjs'

// Sherlock closes in on his lens. Draw the little square of reflected
// sky on alternate facets as he turns it, then let the coat settle.
export function holmes({ src }) {
  const elbow = [[], [-26], [-30, -25], [-31, -28, -25], [-32, -30, -28, -26], [-33, -31, -29, -27, -25]]
  const cuff = [[], [48], [46, 49]]
  const coat = [[], [-12], [-16, -9], [-17, -13, -9]]
  return drawing(src, [
    [208, 0, 0, 0, 0, 0], [160, 0, 1, 0, 0, 0], [155, 1, 2, 0, 1, 0], [130, 1, 3, 1, 2, 0],
    [140, 2, 4, 1, 3, 0], [180, 2, 5, 1, 2, 1], [270, 2, 5, 1, 1, 2], [240, 2, 5, 1, 0, 3],
    [190, 1, 4, 1, 0, 2], [140, 1, 3, 1, -1, 0], [135, 0, 2, 1, -2, 0], [160, -1, 1, 1, -1, 0],
    [185, -1, 1, 0, 0, 0], [210, -1, 0, 0, 1, 0]
  ], ({ cut, join, under }, lean, focus, lift, drift, shine) => {
    if (drift) ink(under, 9, 54, '00222100000', '00222100000', '00222100000', '00222100000', ' 0222100000', '  02210000')
    if (lean) ink(under, 21, 39, '0000', '0000', '0000')
    const glass = cut('Glass and glove', (x, y) => y <= 40 && (y <= 25 ? x >= 51 : y < 30 ? x >= 46 : x >= 43),
      (x, y) => [lean - steps(-y, elbow[focus]), -steps(x, cuff[lift])])
    if (shine) ink(glass, 52 + lean - focus + shine, 20 - lift - shine, 'b', 'b')
    cut('Checked tails', (x, y) => x < 19 && y >= 42 && (y <= 56 || x < 11 && y < 60),
      x => [0, -Math.sign(drift) * steps(-x, coat[Math.abs(drift)])])
    cut('Other sleeve', (x, y) => x < 23 && y <= 41, () => [lean, 0])
    join('Deerstalker', 39, lean, 0)
  })
}

// Houdini holds the left cuff steady, drawing the right fist out to
// test the chain. A second short tug brings the glint back to the lock.
export function houdini({ src }) {
  const stretch = [[], [-28], [-29, -26], [-29, -27, -25], [-30, -28, -26, -24], [-30, -28, -26, -24, -22]]
  const roll = [[], [43], [42, 45], [41, 43, 45]]
  return drawing(src, [
    [245, 0, 0, 0, 0], [150, -1, 1, 0, 0], [130, -1, 2, -1, 0], [110, -2, 4, -2, 0],
    [120, -2, 5, -3, 1], [225, -2, 5, -3, 2], [125, -1, 3, -2, 3], [125, 0, 1, -1, 0],
    [180, 1, 0, 0, 0], [150, 1, 1, 1, 0], [115, 0, 3, 2, 1], [130, 0, 4, 2, 2],
    [175, 0, 3, 1, 3], [155, 0, 2, 0, 0], [125, 0, 1, 0, 0]
  ], ({ cut, join, under }, chest, pull, twist, glow) => {
    const hand = cut('Bound fist', (x, y) => x >= 41 && y < 34, (x, y) => [
      steps(-y, stretch[pull]), chest + Math.sign(twist) * steps(x, roll[Math.abs(twist)])
    ])
    if (pull >= 3) ink(under, 39, 26 + chest, '  0', '2111', '3133', '6a22', '  1')
    if (twist === -3) ink(hand, 41, 24, '  079a0', ' 07aa70', 'a8aa70', 'a7700', 'a40')
    if (twist === -2) ink(hand, 41, 26, ' 79a70', '7aa70', 'a740')
    if (glow) ink(hand, 43 + steps(-26, stretch[pull]) + glow - 1, 26 + chest + twist, 'c')
    join('Waistcoat', 35, 0, chest)
  })
}

// Alice turns the key edge-on to catch the light, then leans closer.
// The hand gripping the gathered skirt lifts a beat after the key.
const bows = [
  null, [' 09 ', ' 90 ', '0900', ' 090', ' 09 '],
  [' 09 ', ' 09 ', ' 09 ', ' 09 ', ' 09 '],
  [' 09 ', ' 09c', ' 090', '0990', ' 09 '],
  [' 09 ', ' 909', '090c0', '09990', ' 09 ']
]
export function alice({ src }) {
  const fingers = [[], [-27], [-28, -26], [-29, -27, -25], [-29, -27, -25, -23]]
  const hem = [[], [-20], [-23, -19], [-24, -21, -18], [-25, -23, -20, -17]]
  return drawing(src, [
    [277, 0, 0, 0, 0, 0], [140, 0, 1, 0, 0, 0], [145, -1, 2, 0, 1, 0], [125, -1, 3, 1, 2, 1],
    [160, -2, 4, 2, 3, 2], [205, -2, 4, 2, 4, 3], [250, -2, 3, 2, 0, 4], [170, -1, 3, 1, 0, 4],
    [160, 0, 2, 1, 0, 3], [145, 1, 1, 0, 0, 2], [160, 1, 0, -1, 1, 1], [180, 1, 0, -1, 2, 0],
    [160, 0, 0, -1, 3, 0], [190, 0, 0, 0, 4, 0]
  ], ({ cut, join }, chest, near, lower, turn, gather) => {
    const key = cut('Key', (x, y) => x >= 41 && y <= 31, (x, y) => [
      -steps(-y, fingers[near]), chest + (y < 27 ? lower : Math.sign(lower) * Math.min(Math.abs(lower), 29 - y > 0 ? 1 : 0))
    ])
    if (turn) {
      for (let y = 13; y <= 17; y++)for (let x = 44; x <= 48; x++)key[at(x - near, y + chest + lower)] = -1
      ink(key, 44 - near, 13 + chest + lower, ...bows[turn])
    }
    cut('Gathered skirt', (x, y) => x <= 25 && y >= 38 && y <= 60, (x, y) => [
      0, (y < 41 ? chest : 0) - steps(-x, hem[gather])
    ])
    join('Pinafore', 41, 0, chest)
  })
}

// A spark breaks across the coil as Tesla reaches for the contact.
// Each stroke starts at the original terminal. The tray remains level.
const arcs = [
  [], ['a a', ' a'],
  ['      aa', '    aa', '   a', 'a a', ' a'],
  ['          a', '     a  aa', '     aaa', 'a   a', ' aa a', '   aa', '   a', '  a', ' a'],
  ['            aa', '        aaaa', '        a  a', '      aa', 'a    a', ' a  a   aaa', '  aaa aa', '   a a', '   aa', '   a'],
  ['  a         a', '   a    aaaa', '    a   a', '   aa  a', 'aa a aa', '  aaa   aaaa', '   aa aa', '    aa', '   a'],
  ['a       aa', ' aa    a', '   a  a', '   a a   a', '    a aaa', '    aa', '   a a', '    a'],
  ['a    a', ' aa   aa', '   a a', '    a', '   a']
]
export function tesla({ src }) {
  const dial = [[], [26], [24, 27], [23, 25, 27]]
  return drawing(src, [
    [303, 0, 0, 0, 0, 0], [165, 1, 1, 0, 7, 0], [145, 1, 2, 0, 2, 1], [210, 2, 3, 0, 1, 2],
    [125, 2, 2, -1, 2, 3], [110, 1, 1, -1, 3, 2], [105, 0, 0, -2, 4, 1], [110, -1, -1, -2, 5, 0],
    [125, -2, -1, -2, 6, -1], [130, -2, 0, -2, 3, -2], [95, -1, 0, -1, 5, -3], [140, -1, 1, -1, 4, -2],
    [170, 0, 1, -1, 6, -1], [185, 0, 0, 0, 7, 0], [155, 0, 0, 0, 5, 1]
  ], ({ cut, join, under }, chest, tap, coil, arc, drag) => {
    const glass = cut('Induction coil', (x, y) => x >= 32 && y <= 37 && (y < 24 || x >= 35 || y >= 30),
      (x, y) => arc && y <= 15 ? null : [0, coil])
    if (arc) {
      const fork = arcs[arc]
      const terminal = [0, 1, 1, 1, 3, 3, 4, 3][arc]
      ink(glass, 40 - terminal, 16 + coil - fork.length, ...fork)
    }
    cut('Fine adjustment', (x, y) => x >= 22 && y >= 24 && y <= 30, x => [0, chest + Math.sign(tap) * steps(x, dial[Math.abs(tap)])])
    if (chest || coil) ink(under, 24, 28, '11111', '33110', '3300', '1300', '111100000', '13111111111', '3111111111', '10110001')
    cut('Coattails', (x, y) => x < 18 && y >= 40 && (y < 57 || x < 15 && y < 63), (x, y) => [
      -Math.sign(drag) * steps(y, [[], [49], [46, 52], [44, 49, 54]][Math.abs(drag)]), 0
    ])
    join('Inventor', 38, 0, chest)
  })
}

// Earhart raises her chin against the wind and adjusts her goggles.
// The two scarf ends ride successive crests of the gust.
export function earhart({ src }) {
  const fold = [[], [-18], [-20, -14], [-22, -17, -12], [-23, -19, -15, -11],
    [-24, -21, -18, -15, -12], [-24, -21, -18, -15, -13, -11]]
  const glass = [[], [-13], [-16, -12], [-17, -14, -11]]
  return drawing(src, [
    [257, 0, 0, 0, 0], [140, -1, 0, -1, 0], [135, -1, 1, -3, -1], [130, -2, 2, -5, -2],
    [145, -2, 3, -6, -4], [195, -2, 3, -5, -5], [210, -2, 2, -3, -5], [125, -1, 1, -1, -4],
    [110, 0, 0, 1, -2], [155, 1, -1, 2, 0], [170, 1, -1, 3, 2], [145, 1, 0, 1, 3],
    [150, 0, 0, 0, 2], [190, 0, 0, -1, 1]
  ], ({ cut, join }, raise, press, high, low) => {
    cut('Scarf', (x, y) => x <= 25 && y >= 16 && y <= 32 && (x < 21 || y < 27), (x, y) => {
      const wave = y <= 23 || x <= 13 && y < 28 ? high : low
      return [0, raise + Math.sign(wave) * steps(-x, fold[Math.abs(wave)])]
    })
    cut('Goggle strap', (x, y) => x >= (y < 10 ? 41 : 43) && y <= 27, (x, y) => [
      -Math.sign(press) * steps(-y, glass[Math.abs(press)]), raise
    ])
    join('Aviator', 38, 0, raise)
  })
}

// The sling slackens around David's raised fist. He lifts his open
// hand to steady the aim as the loaded pouch swings back.
export function david({ src }) {
  const cord = [[], [34], [27, 39], [23, 33, 42], [22, 29, 36, 43], [21, 27, 33, 39, 43], [21, 26, 30, 35, 40, 44]]
  const point = [[], [45], [41, 51], [39, 45, 51], [38, 43, 48, 53], [37, 41, 45, 49, 53]]
  const draw = [[], [-19], [-22, -17], [-23, -20, -17]]
  return drawing(src, [
    [235, 0, 0, 0, 0], [135, 1, 1, 0, 1], [120, 1, 2, 1, 2], [140, 2, 4, 2, 3],
    [180, 2, 5, 3, 4], [195, 2, 6, 3, 5], [145, 1, 5, 2, 4], [120, 0, 3, 1, 3],
    [110, -1, 1, 0, 2], [140, -1, -1, -1, 0], [135, -2, -2, -1, -1], [165, -2, -3, -1, -2],
    [155, -1, -2, 0, -1], [155, -1, -1, 0, 0], [140, 0, 0, 0, 1]
  ], ({ cut, join }, dip, sag, elbow, aim) => {
    cut('Sling', (x, y) => y <= 15 || x < 20 && y <= 25 || y <= 17 && x >= 35,
      (x, y) => [-Math.sign(elbow) * steps(-y, draw[Math.abs(elbow)]),
        dip + Math.sign(sag) * steps(x, cord[Math.abs(sag)])])
    cut('Open palm', (x, y) => x >= 36 && y <= 34, x => [0, dip- Math.sign(aim) * steps(x, point[Math.abs(aim)])])
    join('Shepherd', 39, 0, dip)
  })
}
