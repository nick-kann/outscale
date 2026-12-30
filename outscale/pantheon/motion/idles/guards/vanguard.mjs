import { drawing, ink, steps, at } from './draw.mjs'

// Beowulf leans away from the raised claw, lifting at both elbows.
// Ribs, reach, lift of the trophy, and the wake in the green mantle.
export function beowulf({ src }) {
  const arm = [[], [40], [37, 45], [36, 41, 46], [34, 39, 44, 47]]
  const push = [[], [-22], [-25, -19], [-25, -22, -19]]
  const cloth = [[], [-11], [-13, -8], [-14, -10, -6], [-15, -12, -9, -5]]
  return drawing(src, [
    [320, 0, 0, 0, 0], [210, -1, 0, 1, 0], [170, -1, 1, 2, 0], [145, -2, 2, 3, 1],
    [155, -2, 3, 4, 2], [190, -2, 3, 4, 3], [250, -2, 3, 3, 4], [215, -1, 3, 3, 3],
    [160, -1, 2, 2, 2], [150, 0, 2, 1, 1], [155, 0, 1, 0, 0], [185, 1, 1, 0, 1],
    [235, 1, 0, 0, 2], [210, 0, 0, 0, 1]
  ], ({ cut, join, under }, chest, reach, raise, wind) => {
    cut('Claw and both elbows', (x, y) => y <= 37 && (y <= 14 ? x >= 34 : y < 24 ? x >= 40 : x >= 32),
      (x, y) => [steps(-y, push[reach]), chest - steps(x, arm[raise])])
    cut('Great mantle', (x, y) => x < 16 && y >= 38 && y < 67, (x, y) => [0, -steps(-x, cloth[wind])])
    if (raise) ink(under, 32, 24 + chest, '14')
    if (raise) ink(under, 32, 35 + chest, '0111111110000000', '0031351535151300', '0031515353131300',
      '013151535313100', '11535135315110', '0315151515110')
    join('Beowulf', 42, 0, chest)
  })
}

// The Minotaur lowers his horns and draws the rear fist back. His
// leading knuckles come up to protect the muzzle, then sag below it.
export function minotaur({ src }) {
  const guard = [[], [49], [47, 52], [45, 49, 53], [44, 47, 50, 53], [43, 46, 49, 52, 54]]
  const draw = [[], [33], [32, 36], [31, 34, 37], [30, 33, 36, 38]]
  return drawing(src, [
    [215, 0, 0, 0, 0], [160, 0, -1, -1, 0], [130, 1, -2, -2, 0], [115, 2, -1, 0, 1],
    [140, 2, 1, 2, 2], [145, 3, 2, 4, 3], [210, 3, 3, 5, 4], [245, 3, 3, 4, 3],
    [180, 2, 2, 4, 3], [125, 2, 1, 3, 2], [130, 1, 1, 2, 1], [170, 1, 0, 1, 0],
    [190, 0, 0, 1, 1], [185, 0, 0, 0, 1]
  ], ({ cut, join }, lean, bow, block, rear) => {
    cut('Knuckles and ring', (x, y) => x >= 42 && y < 40 && (y >= 29 || x >= 54 && y >= 24),
      x => [lean, bow - Math.sign(block) * steps(x, guard[Math.abs(block)])])
    cut('Fist', (x, y) => x < 16 && y < 46, (x, y) => [lean - steps(y, draw[rear]), bow])
    join('Horns and hide', 39, lean, bow)
  })
}

// Hercules hoists the club in his palm. His fist leads the club head
// back toward his shoulder. The pelt drops after the elbow.
export function hercules({ src }) {
  const arm = [[], [40], [38, 42], [37, 40, 42], [36, 38, 40, 42]]
  const club = [[], [-21], [-25, -16], [-26, -20, -14], [-26, -22, -18, -14], [-27, -24, -21, -17, -13]]
  const mane = [[], [-9], [-10, -7], [-11, -9, -6]]
  return drawing(src, [
    [275, 0, 0, 0, 0], [165, -1, 1, 0, 0], [135, -1, 2, 1, 1], [140, -2, 3, 3, 1],
    [160, -2, 4, 4, 2], [215, -2, 4, 5, 3], [200, -1, 4, 5, 2], [185, -1, 3, 4, 1],
    [135, 0, 2, 2, 0], [155, 0, 1, 0, -1], [140, 1, 0, -1, -2], [170, 1, -1, -2, -1],
    [220, 1, -1, -1, 0], [195, 0, -1, 0, 0]
  ], ({ cut, join }, rise, elbow, draw, sway) => {
    cut('Olive club', (x, y) => x >= 36 && y <= 42 && (y < 29 ? x >= 44 : y < 37 || x >= 39), (x, y) => [
      -Math.sign(draw) * steps(-y, club[Math.abs(draw)]), rise - Math.sign(elbow) * steps(x, arm[Math.abs(elbow)])
    ])
    cut('Lion skin', (x, y) => x <= 12 && y <= 51, x => [0, rise + Math.sign(sway) * steps(-x, mane[Math.abs(sway)])])
    join('Hercules', 36, 0, rise)
  })
}

// Sun Wukong crouches, quickly checks his staff, and straightens.
// The two feather tips and the scarf change direction on separate keys.
export function wukong({ src }) {
  const feather = [[], [-20], [-24, -18], [-25, -21, -17], [-26, -23, -20, -16]]
  const cloth = [[], [-16], [-19, -12], [-20, -15, -9], [-21, -17, -13, -9]]
  const pole = [[], [-24], [-27, -20], [-28, -24, -20], [-28, -25, -22, -19]]
  return drawing(src, [
    [280, 0, 0, 0, 0, 0], [125, 1, 1, -1, 0, 0], [115, 2, 2, -3, -1, -1], [130, 3, 4, -3, -2, -2],
    [115, 3, 3, -1, -3, -3], [130, 2, 2, 1, -1, -4], [100, 1, 1, 3, 1, -3], [105, 0, 0, 4, 2, -1],
    [125, -1, -1, 3, 3, 1], [155, -2, -2, 1, 4, 2], [210, -2, -3, -2, 2, 3], [140, -1, -2, -3, 0, 2],
    [150, -1, -1, -2, -2, 1], [120, 0, 0, 0, -1, 0], [140, 0, 0, 1, 0, 0]
  ], ({ cut, join }, bow, turn, near, far, ribbon) => {
    cut('Gold staff', (x, y) => x >= 46 && y <= 33, (x, y) => [Math.sign(turn) * steps(-y, pole[Math.abs(turn)]), bow])
    cut('Twin plumes', (x, y) => y <= 16 && x <= 29, (x, y) => {
      const bend = y <= 5 || x > 27 && y < 10 ? far : near
      return [0, bow + Math.sign(bend) * steps(-x, feather[Math.abs(bend)])]
    })
    cut('Silk', (x, y) => x <= 22 && y <= 38, x => [0, bow + Math.sign(ribbon) * steps(-x, cloth[Math.abs(ribbon)])])
    join('Monkey King', 42, 0, bow)
  })
}

// Anubis takes a long breath. The crook rocks on its ferrule as the
// other hand opens one finger at a time, then curls back into a fist.
export function anubis({ src }) {
  const shaft = [[], [-35], [-47, -23], [-50, -34, -18], [-53, -42, -30, -18], [-55, -47, -37, -26, -18]]
  const fingers = [
    [], [' 144441', '14444441', '14441441', '1444441', ' 141444', '  1111'],
    [' 144441', '14444441', '14441441', '14444141', ' 144411', '  1441', '  1111'],
    [' 144441', '14444441', '14441441', '14444141', ' 144411', ' 14441', ' 14141', ' 11 1'],
    [' 144441', '14444441', '14441441', '14444141', '144441 1', '144141', '141 41', '14  11', ' 1']
  ]
  const elbow = [[], [34], [32, 37], [31, 34, 37]]
  return drawing(src, [
    [300, 0, 0, 0, 0], [225, -1, 1, 0, 0], [200, -1, 2, 1, 0], [160, -2, 3, 1, 1],
    [180, -2, 4, 2, 2], [175, -2, 5, 3, 3], [230, -2, 5, 3, 4], [260, -1, 5, 3, 4],
    [190, -1, 4, 3, 3], [180, -1, 3, 2, 2], [160, 0, 3, 2, 1], [190, 0, 2, 1, 0],
    [225, 1, 1, 1, 0], [215, 1, 0, 0, 0]
  ], ({ cut, join, under }, rise, angle, open, hand) => {
    cut('Crook', (x, y) => x >= 46 && y < 38 || (x >= 43 && y >= 38 && y < 57 && x >= (y < 46 ? 46 : 45)),
      (x, y) => [steps(-y, shaft[angle]), 0])
    const palm = cut('Free hand', (x, y) => x <= 17 && y >= 29 && y < 48,
      (x, y) => y >= 42 && hand ? null : [-steps(y, elbow[open]), rise])
    if (hand) ink(palm, 9 - open, 42 + rise, ...fingers[hand])
    if (rise === 1 && angle) ink(under, 47, 35, '1')
    if (angle) ink(under, 40, 29 + rise, '11111111', '1444477781', '1444477781', '1444477781', '1144411111', ' 111111')
    join('Jackal', 36, 0, rise)
  })
}

// Musashi rolls his wrists without breaking his two-hand grip. Close
// down to a low guard and raise the blade in a single slow arc.
export function musashi({ src }) {
  const edge = [[], [48], [45, 54], [43, 49, 56], [42, 47, 52, 57], [42, 46, 50, 54, 58], [42, 45, 48, 51, 54, 57]]
  const reach = [[], [-25], [-31, -20], [-32, -26, -20], [-32, -27, -22, -17]]
  const cloth = [[], [-13], [-14, -10], [-15, -12, -9], [-16, -13, -10, -8]]
  return drawing(src, [
    [305, 0, 0, 0, 0], [180, 0, 1, 1, 0], [150, 1, 2, 2, -1], [165, 1, 4, 3, -2],
    [160, 2, 5, 4, -3], [220, 2, 6, 4, -4], [230, 1, 5, 3, -3], [160, 0, 3, 2, -1],
    [140, 0, 1, 1, 0], [130, -1, -1, -1, 1], [160, -1, -2, -2, 2], [180, -2, -3, -3, 3],
    [230, -2, -4, -3, 2], [180, -1, -2, -1, 1], [170, 0, -1, 0, 0]
  ], ({ cut, join }, chest, tip, angle, sash) => {
    const blade = cut('Katana', (x, y) => x >= 39 && y <= 40, (x, y) => [
      Math.sign(angle) * steps(-y, reach[Math.abs(angle)]), chest + Math.sign(tip) * steps(x, edge[Math.abs(tip)])
    ])
    if (tip > 0) {
      // Keep a two-pixel bevel at the turns.
      for (let y = 14; y < 41; y++) for (let x = 40; x <= 62; x++) {
        const i = at(x, y + chest)
        if (blade[i] < 0 && blade[i - 1] >= 0 && blade[i + 1] >= 0) blade[i] = 6
      }
    }
    cut('Sash ends', (x, y) => x < 17 && y >= 38 && y < 52, x => [0, chest + Math.sign(sash) * steps(-x, cloth[Math.abs(sash)])])
    join('Swordsman', 45, 0, chest)
  })
}
