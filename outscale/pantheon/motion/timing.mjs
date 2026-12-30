// Individual holds vary by fighter. Body, grip, trailing cloth and swing
// angles reach their extremes on different keys. All times in milliseconds.
const round = Math.round
const strikes = {
  //              reach  lift  arc  recoil  wind-up  follow-through
  cut: [4, -1, 47, 3, -37, 61],
  jab: [7, -2, 20, 4, -12, 19],
  bow: [3, -2, -3, 3, -6, 6],
  smash: [4, 1, 56, 3, -19, 68],
  bash: [6, -2, -3, 2, 10, 6],
  ram: [6, -3, -12, 2, 18, 0],
  staff: [3, -3, 21, 2, -8, 19],
  cast: [5, -3, 3, 2, -17, 12],
  throw: [4, 0, 25, 3, -24, 34],
  aim: [4, -1, -5, 2, 3, -12],
  claw: [5, -1, 21, 3, -21, 30],
  stamp: [3, 1, 15, 2, -11, 16],
  leap: [4, -2, -14, 3, 7, -3],
  sweep: [4, 0, -32, 2, 21, -40],
  point: [5, 0, 9, 2, -10, 10],
  pulse: [2, -2, -5, 1, 8, -8]
}
const cheers = {
  //             angle   grip   lift  trail  dip
  high: [-20, 1, -6, -4, 0],
  thrust: [-32, 2, -4, -5, 0],
  guard: [-7, -1, -5, -1, 1],
  rally: [-6, 2, -3, -6, 0],
  roar: [-20, 3, -3, -6, 0],
  spin: [-31, 1, -4, -6, 1],
  invoke: [-6, 0, -7, -2, 0],
  show: [-12, 2, -3, -2, 0],
  bow: [16, -2, 2, -1, 4],
  wink: [-9, 1, -3, -4, 1],
  leap: [-13, 1, -4, -6, 0],
  praise: [-3, 2, -4, -5, 0]
}
export function score(r, seed) {
  const { beat, style, salute } = r,
    fast = beat < 96,
    slow = beat > 116
  const hold = 100 + ((seed * 47) % 390),
    breath = 190 + ((seed * 27) % 186)
  const clip = (still, ...keys) => ({ still, keys })
  const rest = {}
  const [reach, lift, arc, recoil, wind, follow] = r.strike || strikes[style]
  const [angle, gx, gy, plume, dip] = r.cheer || cheers[salute]
  const beats = (t, p) => [round(t * beat), p]
  const inhale = seed % 2 ? -1 : 1
  const watch = r.watch || [(seed % 3) - 1, -1, inhale * (2 + (seed % 3))]
  const [dx, dy, turn] = watch
  const low = r.low || (['bash', 'ram', 'staff'].includes(style) ? [-2, -3, -6] : [-1, 3, 10])
  const weak = { x: r.bend ?? -1, y: 3, gx: low[0], gy: low[1], a: low[2], s: 2 }
  const up = { x: dip ? 1 : 0, y: dip, gx, gy, a: angle, s: plume }
  const down = r.down || [0, 4, 15]
  const drop = r.drop || 11
  const restBeat = seed % 3 === 0 ? 1 : 0
  return {
    idle: clip(
      0,
      [hold + 370, rest],
      [breath, { s: inhale }],
      [breath + 20, { y: -1, s: 2 * inhale, gy: 1 }],
      [breath, { y: -1, s: inhale }],
      [breath - 50, { s: inhale }],
      [hold + 280, rest],
      [breath - 70, { gx: dx, gy: dy, a: round(turn * 0.5), s: -inhale }],
      [breath + hold, { gx: dx, gy: dy, a: turn, s: -2 * inhale, glow: 1 }],
      [breath, { gx: dx, a: round(turn * 0.5), s: -inhale }],
      [hold + 440, rest]
    ),
    walk: clip(
      0,
      ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const sway = [-2, -1, 0, 1, 2, 1, 0, -1][i],
          y = [0, 1, 0, -1][i % 4]
        return [
          beat,
          {
            step: i,
            y,
            gx: round(sway * 0.6),
            gy: y ? 0 : -Math.sign(sway),
            a: sway * (fast ? 2 : 1),
            s: [-3, -2, -1, -1, -2, -1, -2, -4][i],
            swing: -sway
          }
        ]
      })
    ),
    attack: clip(
      4,
      beats(1, rest),
      beats(1.15, { x: -1, y: 1, gx: -1, a: round(wind * 0.45), s: 1 }),
      beats(slow ? 2.5 : 1.55, { x: -recoil, y: 2, gx: -1, gy: 1, a: wind, s: 3, fx: 1 }),
      beats(0.65, { x: 2, y: 1, gx: 2, gy: lift, a: round((arc + wind) * 0.42), s: -2, fx: 2 }),
      beats(0.92, { x: fast ? 5 : 4, y: 1, gx: reach, gy: lift, a: arc, s: -5, fx: 3 }),
      beats(1.35, { x: 3, y: 2, gx: round(reach * 0.8), gy: lift + 1, a: follow, s: -4, fx: 4 }),
      beats(1.15, { x: 1, y: 1, gx: 1, a: round(arc * 0.5), s: -2, fx: 5 }),
      beats(0.94, { a: round(arc * 0.18), s: 1 }),
      [290, rest]
    ),
    damage: clip(
      2,
      [95, rest],
      [60, { x: -2, y: 1, gx: 2, a: 4, s: 3 }],
      beats(1.1, { x: slow ? -3 : -5, y: 2, gx: -2, gy: -2, a: -10, s: -4 }),
      beats(0.9, { x: -3, y: 4, gx: -1, gy: 2, a: 9, s: -2 }),
      beats(1.25, { x: -1, y: 2, gy: 2, a: 5, s: 1 }),
      beats(1.4, { s: 1 }),
      [250, rest]
    ),
    wounded: clip(
      0,
      [hold + 370, weak],
      [breath, { ...weak, gy: weak.gy - 1, s: 1 }],
      [breath + 110, { ...weak, y: 2, s: 0, a: weak.a - 2 }],
      [breath, { ...weak, s: 1 }],
      [hold + 210, weak],
      [140, { ...weak, y: 4, s: 3, a: weak.a + 2 }],
      [breath + 60, { ...weak, s: 3 }]
    ),
    victory: clip(
      4,
      [150, rest],
      beats(1.1, { y: 2, a: 4, s: 1 }),
      beats(0.92, { gx, gy: round(gy / 2), a: round(angle * 0.5), s: -1 }),
      beats(0.85, { ...up, gy: gy - 1, a: angle + Math.sign(angle) * 3, s: plume + 1 }),
      [460 + hold, { ...up, glow: 2 }],
      [180 + restBeat * 60, { ...up, s: round(plume * 0.5) }],
      beats(1.3, { gx, gy: round(gy * 0.66), a: round(angle * 0.65), s: 1, y: round(dip * 0.5) }),
      beats(1.2, { a: round(angle * 0.24), s: 2 }),
      [460, rest]
    ),
    defeat: clip(
      5,
      [125, rest],
      beats(1.3, { x: -2, y: 2, a: -5, s: -2 }),
      beats(1.95, weak),
      beats(1.15, { x: 1, y: round(drop * 0.65), gy: 2, s: -3, a: round(down[2] * 0.5), fall: 1 }),
      beats(1.35, { x: 2, y: drop, gx: down[0], gy: down[1], a: down[2], s: -1, fall: 2 }),
      [1400, { x: 2, y: drop, gx: down[0], gy: down[1] + 1, a: down[2], s: 3, fall: 3 }]
    )
  }
}
