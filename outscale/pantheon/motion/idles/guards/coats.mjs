import {drawing, steps, ink} from './draw.mjs'

// Pied Piper. Each drawing starts at the edge of the tunic on row 40.
// The bent stocking rotates under him until the heel taps the ground.
// Use the same yellow highlights and curled toe as the raised boot.
const stockings = [
  null,
  [43, [
    '  001', ' 105950', ' 0599990', ' 5995991', '15599990', ' 0555991',
    ' 0055990', '  015990', '   05593', '   055990', '    15990', '    05991',
    '    05590', '    026671    1', '    046761   20', '    04666111660', '    0463777640', '     0677640',
    '     046640', '     06600', '     0200', '     00']],
  [42, [
    ' 000', ' 1590', ' 05991', ' 159990', '1599990', '0595990',
    '1559993', ' 055591', ' 0155990', '  055990', '  055990', '  055991',
    '   05593', '   05590', '   01591', '   05591', '   026671', '   046761     1',
    '   046661    20', '   046371111660', '    0677776640', '    046664400', '    066400', '    0200',
    '    00']],
  [41, [
    ' 00', ' 190', ' 0590', ' 15990', '059990', '1599990',
    '0599990', '1595991', '1559991', ' 0555990', ' 0155990', '  055990',
    '  055991', '  055993', '  015990', '  055991', '  055990', '  015590',
    '  015590', '  026671', '  046771', '  046661', '  0463760    1', '  0467760111660',
    '   06777776640', '   0666664400', '   0244400', '   0000']],
  [40, [
    '  0', '  10', '  190', '  1590', ' 059990', ' 159990',
    '0595990', '1599990', '0599990', '0559991', '1559990', '1555990',
    ' 055990', ' 015991', ' 055993', ' 055990', ' 055991', ' 055990',
    ' 015590', ' 015590', ' 015590', ' 026671', ' 046771', ' 046661',
    ' 043661', ' 0463760', ' 04677600    1', '  067777701160', '  06666776640', '  0244444400',
    '  0000000']],
  [39, [
    '   0', '   10', '   10', '  0190', '  1590', '  15990',
    ' 059990', ' 159990', '0595990', '1599990', '1599990', '1559991',
    '1559990', '1555990', '0555990', '0555990', '0155991', ' 055993',
    ' 055990', ' 055990', ' 015590', ' 015590', ' 015590', ' 026671',
    ' 046771', ' 046661', ' 043661', ' 0463760', ' 04677600', ' 067777701160',
    ' 06666776640', ' 0000000000']]
]
export function piper({ src }) {
  const flute = [[], [48], [45, 52], [43, 48, 53]]
  const feather = [[], [-20], [-24, -17], [-25, -20, -15], [-25, -21, -17, -14]]
  return drawing(src, [
    [223, 0, 0, 0, 0], [155, 0, 1, 0, -1], [130, 1, 2, 1, -2], [110, 1, 3, 2, -3],
    [105, 2, 4, 3, -2], [180, 2, 5, 3, -1], [150, 1, 5, 2, 1], [195, 0, 5, 1, 3],
    [170, -1, 5, 0, 4], [170, -1, 4, -1, 3], [115, -1, 3, -2, 2], [120, -2, 2, -2, 1],
    [145, -2, 1, -1, 0], [165, -1, 0, 0, -1], [170, -1, 0, 1, 0]
  ], ({ cut, join }, chest, heel, pipe, hat) => {
    const leg = cut('Dancing foot', (x, y) => y >= 40 && x >= (y <= 44 ? 43 : y === 45 ? 44 : 42), () => heel ? null : [0, 0])
    if (heel === 1) ink(leg, 43, 40, '00', '1', '5', '5')
    if (heel) ink(leg, stockings[heel][0], 40, ...stockings[heel][1])
    cut('Pipe and fingers', (x, y) => x >= 40 && y <= 33, x => [0, chest + Math.sign(pipe) * steps(x, flute[Math.abs(pipe)])])
    cut('Feather', (x, y) => x < 28 && y < 15, x => [0, chest + Math.sign(hat) * steps(-x, feather[Math.abs(hat)])])
    join('Striped doublet', 36, 0, chest)
  })
}

// Blackbeard drops his pointing arm to the horizon and lifts his chin.
// The feather trails his look. The last gust lifts each side of the coat.
export function blackbeard({ src }) {
  const finger = [[], [47], [44, 51], [43, 48, 54], [42, 46, 50, 54], [42, 45, 48, 51, 54], [42, 45, 48, 51, 54, 57]]
  const feather = [[], [-17], [-18, -15], [-20, -17, -14]]
  const hem = [[], [-11], [-14, -8], [-15, -11, -6], [-15, -12, -9, -6]]
  return drawing(src, [
    [273, 0, 0, 0, 0], [185, -1, 0, 1, 0], [165, -1, 1, 2, -1], [135, -2, 3, 3, -2],
    [135, -2, 5, 2, -3], [165, -2, 6, 1, -4], [230, -1, 6, 0, -3], [210, 0, 6, -1, -2],
    [155, 1, 5, -2, -1], [160, 1, 4, -1, 0], [145, 1, 2, 0, 1], [145, 0, 1, 1, 2],
    [190, 0, -1, 2, 1], [175, 0, -1, 1, 0]
  ], ({ cut, join, under }, chest, order, plume, coat) => {
    if (order > 1) ink(under, 43, 30 + chest, '000')
    if (coat < 0) ink(under, 10, 55, '0011100', '1111110', '0011100', ' 00000')
    if (coat < 0) ink(under, 45, 51, '0000', '0000', '0000', '0000', '000')
    cut('Pointing arm', (x, y) => y <= 30 && x >= 42, x => [0, chest + Math.sign(order) * steps(x, finger[Math.abs(order)])])
    cut('White feather', (x, y) => x < 21 && y <= 19, x => [0, chest + Math.sign(plume) * steps(-x, feather[Math.abs(plume)])])
    cut('Gold-trimmed hem', (x, y) => y >= 44 && (x <= 15 && (y <= 56 || x <= 11 && y <= 61) || x >= 45 && y <= 55),
      x => [0, Math.sign(coat) * steps(x < 16 ? -x : x - 57, hem[Math.abs(coat)])])
    join('Captain', 35, 0, chest)
  })
}

// Napoleon straightens, adjusts the elbow tucked in his coat, then
// drops his gaze. The outer grey cloth lifts before the red lining.
export function napoleon({ src }) {
  const sleeve = [[], [-28], [-30, -25], [-32, -28, -24]]
  const overcoat = [[], [-18], [-21, -14], [-22, -16, -11], [-23, -18, -14, -10], [-23, -20, -17, -14, -10]]
  return drawing(src, [
    [313, 0, 0, 0, 0], [200, -1, 0, 1, 0], [185, -1, 1, 2, 1], [150, -2, 2, 3, 1],
    [130, -2, 3, 4, 2], [165, -2, 3, 5, 3], [240, -2, 2, 4, 4], [215, -2, 1, 3, 4],
    [160, -1, 1, 2, 3], [195, 0, 0, 1, 2], [175, 1, -1, 0, 1], [200, 1, -1, -1, 0],
    [205, 1, 0, -1, -1], [215, 0, 0, 0, -1]
  ], ({ cut, join, under }, rise, elbow, outer, red) => {
    cut('Grey tails', (x, y) => x < 25 && y >= 41 && y <= 63 && (y < 61 || x < 22), (x, y) => {
      const swing = y <= 49 ? outer : red
      return [0, -Math.sign(swing) * steps(-x, overcoat[Math.abs(swing)])]
    })
    if (outer > red) ink(under, 7, 50 - outer, '0000000000000000', '0000022222220000', '000002222220000', '0000022222000')
    cut('Sleeve', (x, y) => y >= 27 && y <= 38 && x <= 32 && x >= 20, (x, y) => [
      -Math.sign(elbow) * steps(-x, sleeve[Math.abs(elbow)]), rise
    ])
    if (elbow) ink(under, 30, 27 + rise, '0030', '4200', '4440', '5400', '4500', '0440', '6640', '6650', '6650', '6650', '5540', '5400')
    if (elbow) ink(under, 24, 27 + rise, ' 0033330', ' 0022240', ' 1466550', ' 1456650', '04666660', '04666660', '04666660', '04666660', '04666660', '02666660', '00224420', ' 0000000')
    join('Bicorne and coat', 39, 0, rise)
  })
}

// Billy eases the muzzle off his boot. Both hands lift the rifle
// together, while the hat descends over his eyes and the scarf kicks up.
export function billy({ src }) {
  const barrel = [[], [37], [34, 44], [32, 39, 48], [31, 37, 43, 50], [30, 35, 40, 45, 50],
    [30, 34, 38, 42, 46, 51], [29, 33, 37, 41, 45, 49, 53], [28, 32, 36, 40, 44, 48, 52, 55]]
  const hat = [[], [-31], [-35, -25], [-35, -29, -22]]
  const knot = [[], [-14], [-15, -12], [-16, -14, -11]]
  return drawing(src, [
    [213, 0, 0, 0, 0], [175, 0, 1, 0, 1], [150, 1, 2, 1, 1], [110, 1, 4, 2, 2],
    [120, 2, 6, 2, 3], [145, 2, 8, 3, 2], [185, 2, 8, 2, 1], [160, 1, 7, 1, 0],
    [155, 1, 6, 1, -1], [150, 0, 5, 0, -2], [120, -1, 3, 0, -1], [135, -1, 1, -1, 0],
    [165, -1, 0, -1, 1], [175, 0, -1, 0, 1], [160, 0, -1, 0, 0]
  ], ({ cut, join, under }, bow, raise, tip, wind) => {
    cut('Rifle', (x, y) => x >= 25 && y >= 31 && (y <= 42 || y <= 45 && x >= (y === 43 ? 34 : 38) || y <= 50 && x >= 45),
      x => [0, bow - Math.sign(raise) * steps(x, barrel[Math.abs(raise)])])
    if (bow < 0) ink(under, 25, 42, '0033111016310', '15333365100')
    if (raise !== 0) ink(under, 25, 36 + bow, '161112200022', '161111110022', '011111111110', '031111111110', '033311110000', '033333333310', '013333333310', '003333333310')
    cut('Hat brim', (x, y) => y < 21 && x >= 16, x => [0, bow + Math.sign(tip) * steps(-x, hat[Math.abs(tip)])])
    cut('Red kerchief', (x, y) => x < 17 && y >= 21 && y <= 27, x => [0, bow - Math.sign(wind) * steps(-x, knot[Math.abs(wind)])])
    join('Outlaw', 41, 0, bow)
  })
}

// Lupin doffs his hat a fraction with one white glove and hides the
// jewel behind him. The glint crosses the stone as his tails settle.
export function lupin({ src }) {
  const glove = [[], [-25], [-26, -22], [-27, -24, -21], [-27, -25, -23, -21]]
  const crown = [[], [-8], [-10, -6], [-11, -8, -5], [-11, -9, -7, -5]]
  const coat = [[], [-13], [-16, -10], [-17, -13, -9], [-17, -14, -11, -8]]
  return drawing(src, [
    [233, 0, 0, 0, 0, 0], [170, 0, 1, 0, 1, 0], [140, 1, 2, 0, 2, 0], [125, 1, 3, 1, 3, 0],
    [150, 2, 4, 2, 4, 0], [175, 2, 4, 3, 3, 1], [210, 2, 4, 4, 2, 2], [160, 2, 3, 3, 1, 3],
    [140, 1, 2, 2, 0, 4], [125, 0, 1, 1, -1, 5], [115, -1, 0, 0, -2, 0], [135, -1, -1, -1, -1, 0],
    [175, -1, -2, -1, 0, 0], [185, 0, -1, 0, 1, 0]
  ], ({ cut, join, under }, bow, tilt, angle, sweep, spark) => {
    cut('Top hat', (x, y) => y < 12, (x, y) => [Math.sign(angle) * steps(-y, crown[Math.abs(angle)]), bow])
    cut('Tipping glove', (x, y) => x >= 48 && y <= 34, (x, y) => [
      -Math.trunc(Math.sign(tilt) * steps(-y, glove[Math.abs(tilt)])/2), bow - Math.sign(tilt) * steps(-y, glove[Math.abs(tilt)])
    ])
    if (tilt > 0) {
      ink(under, 45, 13 + bow - tilt, '00', '000')
      ink(under, 49, 22 + bow - tilt, '09993', '09cc3', '01130', '31110', '311110')
      if (tilt === 4) ink(under, 49, 24 + bow, '011110')
    }
    cut('Emerald tails', (x, y) => x < 19 && y >= 43 && y < 60, x => [
      0, -Math.sign(sweep) * steps(-x, coat[Math.abs(sweep)])
    ])
    const body = join('Gentleman thief', 40, 0, bow)
    if (spark) ink(body, 13 + spark, 35 + bow - spark, 'c', '8')
  })
}
