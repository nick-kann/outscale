import { blank, flatten, W } from './paint.mjs'
import { incline, pos, put, each, place, turn } from './posture.mjs'
const { round, min, max, abs } = Math
// Settle each figure around the support side. Horizontal hip travel, drop,
// spine hinge, pitch, final wrist angle, tassel drag, and time to give way.
const falls = {
  leonidas: [1, 12, 32, 28, 0, 1, 206],
  arthur: [-4, 17, 31, 37, 68, 4, 185],
  achilles: [-5, 16, 30, 39, 47, 5, 121],
  thor: [-4, 16, 31, 34, 81, 4, 211],
  spartacus: [-3, 15, 27, 42, 38, 5, 129],
  ares: [-4, 13, 30, 27, 4, 3, 200],
  beowulf: [-4, 14, 32, 35, 74, 3, 201],
  minotaur: [-3, 17, 29, 30, 38, 4, 228],
  hercules: [-3, 18, 28, 36, 64, 5, 198],
  wukong: [-5, 14, 31, 44, 43, 4, 103],
  anubis: [-3, 14, 32, 33, 18, 3, 201],
  musashi: [-4, 12, 32, 39, 46, 3, 180],
  holmes: [-5, 12, 33, 37, 61, 3, 202],
  houdini: [-3, 22, 32, 45, 43, 4, 155],
  alice: [-2, 9, 31, 42, 66, 2, 142],
  tesla: [-3, 22, 25, 35, 27, 3, 218],
  earhart: [-6, 21, 36, 40, 65, 6, 137],
  david: [-3, 15, 28, 37, -72, 4, 121],
  piper: [-5, 17, 35, 28, 19, 3, 160],
  blackbeard: [-6, 14, 33, 39, 52, 5, 199],
  napoleon: [-3, 15, 37, 38, 10, 5, 242],
  billy: [-4, 17, 27, 36, 17, 3, 133],
  lupin: [-5, 21, 32, 42, 42, 4, 158],
  jekyll: [-4, 19, 29, 30, 62, 3, 199],
  einstein: [-4, 17, 26, 38, 42, 2, 230],
  nemo: [-3, 13, 30, 38, 51, 3, 203],
  bunyan: [-4, 18, 34, 40, -21, 4, 229],
  joan: [-3, 17, 33, 43, 32, 6, 200],
  odysseus: [-4, 14, 34, 38, 33, 2, 167],
  zorro: [-5, 16, 31, 39, 35, 6, 121],
  helsing: [-4, 17, 34, 37, 59, 3, 207],
  genghis: [-4, 12, 33, 32, 19, 3, 185],
  tin: [-3, 19, 34, 37, -25, 2, 270],
  hannibal: [-4, 16, 33, 39, 41, 5, 199],
  hook: [-3, 11, 34, 40, 63, 4, 178],
  ahab: [-5, 14, 33, 33, 39, 2, 229],
  gilgamesh: [-3, 12, 32, 39, -23, 5, 225],
  heimdall: [-5, 14, 32, 35, 57, 4, 214],
  apollo: [-3, 15, 29, 31, 24, 3, 146],
  puss: [-2, 12, 29, 36, 25, 4, 134],
  hermes: [-4, 17, 30, 46, 48, 5, 93],
  aladdin: [-3, 15, 27, 42, 31, 3, 161],
  medusa: [-4, 17, 32, 40, 40, 3, 182],
  dracula: [-5, 16, 32, 43, 46, 5, 198],
  zeus: [-3, 16, 34, 39, -24, 5, 251],
  poseidon: [-5, 18, 34, 33, 46, 4, 237],
  merlin: [-3, 11, 33, 42, 24, 2, 259],
  midas: [-4, 20, 34, 35, 42, 4, 238],
  ra: [-4, 16, 34, 36, 22, 2, 228],
  reaper: [-4, 18, 32, 40, 25, 5, 266],
  sandman: [-4, 11, 32, 48, 53, 4, 144],
  snowqueen: [-2, 19, 31, 38, 39, 4, 245],
  odin: [-4, 13, 31, 34, 19, 3, 261],
  hades: [-4, 19, 30, 40, -23, 4, 246],
  athena: [-4, 16, 31, 35, 29, 4, 213],
  nightingale: [-3, 13, 31, 42, 29, 2, 183],
  leonardo: [-4, 15, 30, 36, 39, 3, 226],
  monster: [-4, 14, 30, 34, 51, 5, 273],
  invisible: [-3, 17, 31, 40, 50, 5, 152],
  gingerbread: [-3, 14, 29, 47, 21, 3, 98],
  shere: [-2, 13, 29, 20, 14, 5, 172],
  cerberus: [-2, 12, 33, 26, 19, 3, 233],
  cheshire: [-1, 6, 31, 26, 12, 4, 181],
  wolf: [-2, 12, 26, 21, 9, 6, 189],
  werewolf: [-4, 17, 31, 40, 42, 4, 131],
  bigfoot: [-5, 17, 30, 42, 12, 5, 224],
  mummy: [-3, 19, 24, 46, 37, 4, 290],
  tortoise: [0, 9, 31, 17, 11, 3, 277],
  mowgli: [-2, 13, 19, 34, -6, 3, 158],
  cyclops: [-3, 15, 32, 32, 0, 3, 250],
  loki: [-4, 17, 27, 41, 43, 4, 136],
  horseman: [-3, 13, 30, 31, 43, 5, 206],
  mermaid: [-6, 9, 31, 42, 44, 4, 228],
  peter: [-5, 10, 30, 46, 49, 4, 124],
  pigs: [-2, 10, 28, 31, 4, 3, 167],
  michael: [-5, 15, 31, 39, 48, 6, 212],
  suntzu: [-3, 21, 30, 35, 29, 3, 278],
  pegasus: [-1, 14, 29, 25, 25, 5, 173],
  tinker: [-5, 14, 33, 45, 57, 3, 102],
  buddha: [0, 1, 32, 57, 51, 1, 294],
  witch: [-4, 12, 36, 31, 22, 4, 179],
  alexander: [-3, 14, 30, 32, 24, 3, 213],
  toothfairy: [-4, 14, 32, 43, 35, 4, 126],
  frost: [-4, 17, 29, 40, 46, 4, 128],
  baba: [-1, 1, 30, 42, 37, 5, 196],
  genie: [-3, 13, 34, 42, 26, 3, 268]
}

// A folded rear shin needs new contours. Sample the fighter's own
// greave across the bone. Keep the two shoes as independent source cels.
const dress = new Set(
  'musashi medusa merlin midas reaper snowqueen odin hades athena nightingale suntzu buddha baba genie'.split(' ')
)
const creatures = new Set(
  'shere cerberus cheshire wolf tortoise mowgli horseman pigs pegasus alexander'.split(' ')
)
const flight = new Set('mermaid peter tinker witch toothfairy'.split(' '))
function rows(cel) {
  const lines = []
  each(cel, (x, y, c) => {
    ;(lines[y] ??= []).push([x, c])
  })
  return lines
}
function stroke(cel, x, y, u, v, row, w) {
  if (!row?.length) return
  const n = Math.hypot(u - x, v - y) || 1
  for (let i = 0; i < Math.ceil(n * 3) + 1; i++) {
    const t = min(1, i / (n * 3))
    for (let d = 0; d < w; d++) {
      const radius = d - (w - 1) / 2
      const color = row[round(((row.length - 1) * d) / max(1, w - 1))][1]
      put(
        cel,
        round(x + (u - x) * t + ((v - y) * radius) / n),
        round(y + (v - y) * t - ((u - x) * radius) / n),
        color
      )
    }
  }
}
// The knee caps sit at different rows on the two legs. Use separate
// cuts for cuffs, airborne shoes and long coat tails crossing the shins.
// Each entry gives the two knee rows, the two shin centers and the
// last row before the cloth separates from the leg.
const hinges = {
  arthur: [57, 57, 19, 43, 50],
  achilles: [57, 57, 15, 41, 54],
  thor: [59, 59, 21, 41, 51],
  spartacus: [59, 59, 14, 32, 53],
  ares: [60, 60, 16, 36, 56],
  beowulf: [61, 60, 21, 50, 58],
  minotaur: [59, 56, 11, 42, 58],
  hercules: [56, 56, 12, 35, 49],
  wukong: [61, 61, 16, 39, 57],
  anubis: [61, 61, 14, 41, 60],
  holmes: [61, 61, 15, 42, 57],
  houdini: [55, 54, 22, 41, 41],
  alice: [63, 63, 23, 37, 61],
  tesla: [56, 56, 21, 27, 47],
  earhart: [55, 55, 27, 44, 42],
  david: [59, 58, 14, 38, 54],
  piper: [59, 46, 25, 47, 53],
  blackbeard: [61, 61, 16, 42, 59],
  napoleon: [61, 58, 26, 45, 56],
  billy: [56, 56, 15, 38, 47],
  lupin: [57, 56, 19, 44, 51],
  jekyll: [56, 55, 21, 35, 49],
  einstein: [57, 57, 21, 29, 48],
  nemo: [61, 61, 18, 34, 59],
  bunyan: [56, 55, 21, 46, 47],
  joan: [60, 57, 18, 42, 54],
  odysseus: [60, 59, 23, 51, 57],
  zorro: [58, 57, 14, 43, 50],
  helsing: [58, 56, 23, 40, 55],
  genghis: [63, 61, 14, 42, 61],
  tin: [55, 55, 23, 43, 48],
  hannibal: [58, 58, 22, 41, 53],
  hook: [62, 62, 18, 42, 61],
  ahab: [61, 58, 16, 39, 57],
  gilgamesh: [61, 61, 17, 41, 57],
  heimdall: [60, 60, 23, 40, 55],
  apollo: [58, 58, 19, 36, 53],
  puss: [64, 62, 23, 33, 61],
  hermes: [56, 51, 16, 36, 49],
  aladdin: [60, 59, 15, 32, 55],
  dracula: [59, 57, 20, 49, 55],
  zeus: [60, 56, 14, 51, 56],
  poseidon: [60, 56, 19, 42, 49],
  ra: [61, 60, 23, 42, 57],
  sandman: [64, 63, 19, 37, 61],
  leonardo: [63, 62, 13, 33, 60],
  monster: [63, 61, 15, 34, 62],
  invisible: [59, 56, 18, 47, 56],
  werewolf: [56, 56, 19, 36, 50],
  bigfoot: [56, 56, 21, 38, 49],
  mummy: [55, 55, 15, 31, 46],
  cyclops: [60, 59, 15, 43, 59],
  loki: [57, 51, 15, 36, 51],
  michael: [60, 60, 19, 47, 57],
  frost: [51, 58, 20, 30, 51]
}
const center = (row) => round((row[0][0] + row.at(-1)[0]) / 2)

// Follow one contiguous run up each row. This separates a hanging cape,
// a weapon butt or a loose bandage from the leg that passes behind it.
function limbRows(lines, knee, cx) {
  const limb = []
  for (const step of [1, -1]) {
    let axis = cx
    for (let y = knee; lines[y]; y += step) {
      const spans = []
      for (const pixel of lines[y]) {
        if (pixel[0] !== spans.at(-1)?.at(-1)[0] + 1) spans.push([])
        spans.at(-1).push(pixel)
      }
      const dist = (row) => max(0, row[0][0] - axis, axis - row.at(-1)[0])
      const chosen = spans.sort((a, b) => dist(a) - dist(b) || b.length - a.length)[0]
      if (dist(chosen) > 6) break
      limb[y] = chosen
      axis = center(chosen)
    }
  }
  return limb
}

// Map a foreshortened thigh from hip to knee. Each cross section comes
// from a different height in the original trousers, tunic or armor.
function bend(leg, limb, knee, hx, hy, kx, ky) {
  const dx = kx - hx,
    dy = ky - hy,
    len = Math.hypot(dx, dy) || 1
  const start = limb.findIndex(Boolean)
  const radius = min(9, Math.ceil(limb[knee].length / 2) + 1)
  for (let y = min(hy, ky) - radius; y <= max(hy, ky) + radius; y++)
    for (let x = min(hx, kx) - radius; x <= max(hx, kx) + radius; x++) {
      const d = ((x - hx) * dx + (y - hy) * dy) / len
      if (d < -1 || d > len + 1) continue
      const r = round(((x - hx) * dy - (y - hy) * dx) / len)
      if (abs(r) > radius) continue
      const band = limb[start + round(max(0, min(1, d / len)) * (knee - start))]
      const c = band[round((band.length - 1) / 2) + r]?.[1]
      if (c !== undefined) put(leg, x, y, c)
    }
}

function kneel(original, parts, p, belly, t, id) {
  const cap = {
    beowulf: 10,
    minotaur: 10,
    cyclops: 13,
    invisible: 9,
    michael: 8,
    ra: 8,
    monster: 11,
    genghis: 10
  }
  const cuts = hinges[id]
  if (!cuts) return
  const belt = belly + p.x
  for (const side of [0, 1]) {
    const name = side ? 'Far leg' : 'Near leg'
    const leg = parts[name],
      line = rows(original[name])
    const knee = cuts[side],
      limb = limbRows(line, knee, cuts[side + 2])
    const last = line.length - 1
    // Ignore cloth behind the ankle when the coat and boot touch.

    if (!side && cap[id]) {
      for (let y = knee; y <= last; y++) limb[y] = limb[y]?.slice(0, cap[id])
    }
    const hx = belt + (side ? 4 : -5),
      hy = p.hip - 2
    leg.fill(-1)
    if (side) {
      // The lead foot bears the fall. Leave the entire boot at its
      // source position unless a lifted or trailing foot must step in.
      const offset = 71 - last
      const axis = center(limb[knee])
      const shift = round((min(belt + 21, max(belt + 10, axis)) - axis) * t)
      const kx = axis + shift,
        ky = knee + offset
      bend(leg, limb, knee, hx, hy, kx, ky)
      for (let y = knee; y <= last; y++)
        for (const [x, c] of limb[y] || line[y] || []) put(leg, x + shift, y + offset, c)
    } else {
      // Turn the lower leg onto its side. Carry the shoe as a rigid
      // group including the upturned toe. The calf follows the bend.
      const boot = max(knee, last - (id === 'hermes' ? 8 : 4))
      // Pick the shoe from the sole up. A coat crossing a knee can
      // otherwise send the contour tracker along its hem.
      const bootRows = limbRows(line, last, center(line[last]))
      for (let y = boot; y <= last; y++) {
        const shoeRow = bootRows[y] || line[y]
        limb[y] = cap[id] ? shoeRow.slice(0, cap[id]) : shoeRow
      }
      const shoe = limb.slice(boot).flat().filter(Boolean)
      const edge = max(...shoe.map(([x]) => x))
      const toe = 71 - edge
      const kx = belt - 4
      const ky = round(62 + t * (9 - min(6, Math.floor(limb[knee].length / 2))))
      if (t < 0.8) {
        // At first contact the back heel is still rolling up. Move the
        // calf and boot together, then settle the knee on the next key.
        const shin = blank()
        for (let y = knee; y <= last; y++) for (const [x, c] of limb[y] || []) put(shin, x, y, c)
        const sx = center(limb[knee])
        const angle = round(48 - (Math.atan2(sx - center(limb[last]), last - knee) * 180) / Math.PI)
        const folded = place(shin, sx, knee, kx, 0, angle, true)
        let top = 71
        each(folded, (x, y) => {
          if (abs(x - kx) < 3) top = min(top, y)
        })
        bend(leg, limb, knee, hx, hy, kx, min(69, top + 2))
        each(folded, (x, y, c) => put(leg, x, y, c))
      } else {
        bend(leg, limb, knee, hx, hy, kx, ky)
        for (let y = knee; y <= last; y++) {
          const band = limb[y] || line[y]
          if (!band) continue
          const ratio = min(1, (y - knee) / max(1, boot - knee))
          const mid = round((1 - ratio) * ky + ratio * (center(limb[boot]) + toe))
          const cy = y >= boot ? toe : min(71 - band.at(-1)[0], mid - center(band))
          for (const [x, c] of band) put(leg, kx - (y - knee), x + cy, c)
        }
      }
    }
    // Preserve the hem and lap over the folded thigh. Hide only the
    // bottom folds that would otherwise pass through the ground.
    for (let y = 0; y < min(cuts[4], knee) && y + p.y <= 69; y++) {
      for (const [x, c] of line[y] || []) put(leg, x + p.x, y + p.y, c)
    }
  }
}
function spartanDrop(clip) {
  return {
    ...clip,
    render: (pose, i) => {
      const parts = { ...clip.render(pose, i) }
      if (i < 2) return parts
      const [, , pivot, pitch] = falls.leonidas
      if (i >= 3) {
        // Carry the striped skirt, overlapping greave and lower sandals
        // on their own layers beneath the shield.
        const source = clip.render({}, 0)
        const rear = Object.entries(source).find(([name]) => name.endsWith('Near leg'))[1]
        const front = Object.entries(source).find(([name]) => name.endsWith('Far leg'))[1]
        const kneeling = Object.keys(parts).find((n) => n.endsWith('Kneel'))
        const cel = parts[kneeling].slice()
        const dx = pose.x || 0
        each(cel, (x, y) => {
          if (x >= 40 + dx || x <= 25 + dx) cel[pos(x, y)] = -1
        })
        each(front, (x, y, c) => {
          if (y >= 59 && x >= 43) put(cel, x, y, c)
          if (y < 58) put(cel, x + dx, y + pose.y, c)
        })
        each(rear, (x, y, c) => {
          if (y < 58) put(cel, x + dx, y + pose.y, c)
          else put(cel, 26 + dx - (y - 58), 50 + x - round((71 - y) * 0.55), c)
        })
        parts[kneeling] = cel
        // The spear drops away from the head as the shield takes his weight.
        for (const [name, cel] of Object.entries(parts))
          if (/Shaft|point/.test(name))
            parts[name] = place(
              cel,
              18 + (pose.x || 0),
              38 + pose.y + pose.lift,
              18 + (pose.x || 0),
              38 + pose.y + pose.lift,
              i === 3 ? -28 : -73
            )
      }
      return incline(parts, {
        pivot: pivot + (pose.x || 0),
        base: 29 + (pose.y || 0),
        degrees: round(pitch * [0, 0, 0.2, 0.6, 1][i]),
        exclude: (n) => /Shaft|point|bow|string|shield|arrow|blade|leg|Kneel/i.test(n)
      })
    }
  }
}

export function reviseDefeat({ id, rig, paint, clip }) {
  if (id === 'leonidas') return spartanDrop(clip)
  const [dx, dy, pivot, pitch, wrist, drag, beat] = falls[id]
  const orig = paint({})
  const arm = rig.down || [0, 3]
  const drop = (t, a, slump, trail) => ({
    x: round(dx * t),
    y: round(dy * t),
    gx: round(arm[0] * a),
    gy: round(arm[1] * a),
    a: round(wrist * a),
    s: round(drag * trail),
    slump: round(pitch * slump),
    phase: t
  })
  const keys = [
    [135, {}],
    [round(0.7 * beat), { x: -2, y: 1, gx: -1, gy: -1, a: -5, s: -2 }],
    [beat, drop(0.24, 0.22, 0.11, 0.5)],
    [round(0.7 * beat), drop(0.45, 0.44, 0.2, -0.6)],
    [round(0.52 * beat), drop(0.72, 0.59, 0.34, -1)],
    [round(0.72 * beat), drop(0.96, 0.75, 0.66, 0.3)],
    [round(0.86 * beat), drop(1, 0.96, 0.93, 1)],
    [1460, drop(1, 1, 1, 0.6)]
  ]
  const loose = new Set(
    'piper snowqueen apollo hannibal buddha baba arthur achilles thor spartacus beowulf minotaur hercules wukong musashi holmes houdini alice earhart blackbeard billy lupin jekyll einstein nemo zorro helsing hook ahab heimdall puss hermes aladdin medusa dracula poseidon merlin midas sandman nightingale leonardo monster invisible werewolf bigfoot mummy loki michael frost'.split(
      ' '
    )
  )
  function render(p, i) {
    if (!i) return orig
    if (id === 'gingerbread' && i >= 2) return trip(paint, orig, i)
    const t = p.phase || 0
    const fly = flight.has(id)
    const pose = { ...p }
    if (creatures.has(id)) pose.x = round(p.x * 0.5)
    if (fly) {
      pose.y = 0
      // Reach for the ground, then bend the supporting elbow. Let the
      // hips and tail come to rest instead of balancing on fingertips.
      const yieldArm = { mermaid: 65, peter: 72, tinker: 56, toothfairy: 52 }[id]
      if (yieldArm) pose.a -= round((yieldArm * max(0, t - 0.55)) / 0.45)
    }
    if (id === 'pegasus') pose.s = round(19 * t)
    if (id === 'alexander') pose.s = round(11 * t)
    if (id === 'shere') pose.s = -round(60 * t)
    if (id === 'hades') pose.a = -round(83 * t)
    if (id === 'spartacus') pose.swing = round((-113 * t - p.s * 3) / 2.25)
    if (id === 'piper') pose.gy += round(6 * t)
    if (id === 'athena' && t) Object.assign(pose, { a: 0, gx: 0, gy: 0 })
    if (id === 'zeus' && t) pose.a = -round(123 * t)
    if (id === 'buddha' && t) {
      pose.gy += round(3 * t)
      pose.gx -= round(4 * t)
    }
    if (id === 'buddha' || id === 'baba') pose.y = 0
    if (id === 'odysseus') pose.a = round(13 * t)
    if (id === 'frost' && i >= 3) pose.gx -= 2
    if (id === 'loki') pose.gx -= round(5 * t)
    if (id === 'david' && t > 0) pose.a = 0
    const staff = ['odin', 'anubis', 'ra'].includes(id) && i >= 2
    if (staff) Object.assign(pose, { a: 0, gy: 0, gx: 0 })
    if (id === 'cyclops' && i >= 3) pose.gy = -2
    const parts = paint(pose)
    if (id === 'zeus' && t) {
      parts.Underpainting.fill(-1)
      // The bolt gutters out from its ends. Keep the clenched hand.
      const hand = orig['Hand and weapon'].slice()
      each(hand, (x, y, c) => {
        if (
          y < 7 ||
          (y <= 20 && x < 16 && (c === 9 || c === 10 || c === 11)) ||
          (y <= 12 && x > 24) ||
          (x > 21 && y >= 13 && y < 18)
        )
          hand[pos(x, y)] = -1
      })
      each(parts['Head, neck and chest'], (x, y) => {
        if (y <= p.y + 15 && x < p.x + 30) parts['Head, neck and chest'][pos(x, y)] = -1
      })
      parts['Hand and weapon'] = place(hand, 25, 28, 25 + p.x, 28 + p.y, pose.a)
    }
    if (id === 'cyclops' && i >= 3) releaseStone(parts, orig, p, i)
    if (t >= 0.72 && !dress.has(id) && !creatures.has(id) && !fly) {
      const hip = rig.legs[0] + p.y
      kneel(orig, parts, { ...p, hip }, pivot, min(1, (t - 0.52) / 0.45), id)
    }
    const base = fly ? 48 : Math.min(63, rig.legs[0] + pose.y)
    const free = loose.has(id) && t > 0
    incline(parts, {
      pivot: pivot + p.x,
      base,
      degrees: p.slump || 0,
      reach: 16,
      exclude: (name) =>
        name === 'Released stone' ||
        name.endsWith('leg') ||
        name === 'Ground detail' ||
        (free && name === 'Hand and weapon')
    })
    if (i >= 3 && ['tin', 'bunyan', 'gilgamesh'].includes(id)) {
      // The hand opens. Let the axe slip down the back and hit heel
      // first. The haft follows, partly hidden by the fallen figure.
      const [sx, sy, tones] = {
        bunyan: [12, 13, [0, 7, 4, 4, 0]],
        tin: [14, 16, [0, 9, 0]],
        gilgamesh: [16, 14, [1, 7, 1]]
      }[id]
      const [tx, ty, angle] = [[], [], [], [9, 23, 5], [4, 35, 1], [-1, 47, -10], [-3, 59, -23], [-5, 60, -10]][i]
      const head = paint({ a: 1 })['Behind figure']
      parts['Behind figure'] = place(head, sx, sy, tx, ty, angle, i >= 6)
      const haft = parts.Underpainting
      haft.fill(-1)
      const stemY = i >= 6 && id === 'tin' ? 63 : ty
      stroke(
        haft,
        tx + 2,
        stemY,
        tx + 47,
        stemY + round(45 * Math.tan((angle * Math.PI) / 180)),
        tones.map((c) => [0, c]),
        tones.length
      )
    }
    if (id === 'ares' && t) {
      // The shield rests on its lower rim before the shoulder settles.
      const shield = orig['Hand and weapon']
      const angle = round(17 * t)
      parts['Hand and weapon'] = place(shield, 39, 42, 39 + round(5 * t), 42 + round(6 * t), angle, i >= 4)
      const blade = orig['Trailing detail']
      parts['Trailing detail'] = place(blade, 20, 32, 20 + p.x + round(8 * t), 32 + p.y, round(18 * t), i >= 5)
    }
    if (id === 'mowgli' && t) {
      // The companion watches the landing. Keep its face out of the
      // compression at the child's waist.
      const wolf = orig['Secondary motion']
      parts['Secondary motion'] = place(wolf, 42, 61, 42, 61, round(12 * t), true)
    }
    if (id === 'hades' && t) {
      const fork = orig['Trailing detail']
      parts['Trailing detail'] = place(fork, 50, 28, 50 + round(3 * t), 28 + round(27 * t), round(59 * t))
    }
    if (id === 'athena' && t) {
      // The owl steps down onto the rim. Keep the bird upright as the
      // bracer disappears behind the fixed shield.
      parts['Hand and weapon'] = place(orig['Hand and weapon'], 52, 25, 52 + round(4 * t), 25 + round(14 * t), 0)
    }
    if (staff) lowerStaff(id, parts, orig, p, i)
    if (free) {
      const { x, y } = rig.arm
      const a = (p.slump * Math.PI) / 180
      const u = pivot + p.x + round((x - pivot) * Math.cos(a) - (y + p.y - base) * Math.sin(a))
      const v = base + round((x - pivot) * Math.sin(a) + (y + p.y - base) * Math.cos(a))
      let angle = p.a + round(p.slump * 0.74)
      const cel = orig['Hand and weapon'].slice()
      if (id === 'apollo') {
        // Lose the arrow and return the string to the undrawn bow.
        each(cel, (sx, sy) => {
          if ((sy >= 21 && sy <= 24 && (sx < 49 || sx > 53)) || (sy < 21 && sx < 43) || (sy > 29 && sx < 43))
            cel[pos(sx, sy)] = -1
        })
        for (let j = 6; j <= 44; j++) put(cel, 44, j, 0)
      }
      const tx = u + pose.gx
      let ty = v + pose.gy
      // When a long weapon touches down, hold its angle and let the elbow
      // absorb the remaining drop. Raising the tip reads as a recovery.
      const rests = {
        apollo: [47, 1],
        hermes: [63, 1],
        michael: [58, 0],
        achilles: [49, 0],
        spartacus: [28, 0]
      }
      if (rests[id] && i >= 5) {
        const [end, clearance] = rests[id]
        angle = end - (i === 5 ? 5 : 0)
        const r = (angle * Math.PI) / 180
        let lowest = -100
        each(cel, (sx, sy) => {
          lowest = max(lowest, round((sx - x) * Math.sin(r) + (sy - y) * Math.cos(r)))
        })
        ty = min(ty, 71 - lowest - clearance)
      } else if (rests[id]) {
        // Keep the wrist from disappearing into the floor as the shoulder drops.
        ty = min(ty, 62)
      }
      function fits(deg) {
        const r = (deg * Math.PI) / 180
        let hit = false
        each(cel, (sx, sy) => {
          if (ty + (sx - x) * Math.sin(r) + (sy - y) * Math.cos(r) > 71.4) hit = true
        })
        return !hit
      }
      while (angle > 1 && !fits(angle)) angle -= 2
      parts['Hand and weapon'] = place(cel, x, y, tx, ty, angle)
    }
    if (id === 'david' && t > 0) {
      const hand = parts['Hand and weapon']
      // Let the sling trail behind the fist. Two strands meet at the pouch.
      hand.fill(-1)
      const x = 17 + p.x,
        y = 30 + p.y
      const fx = x - round(9 * t),
        fy = y - 10 + round(20 * t)
      const link = (u, v, r, s, w, c) =>
        stroke(
          hand,
          u,
          v,
          r,
          s,
          c.map((z) => [0, z]),
          w
        )
      const fore = [0, 5, 9, 9, 2]
      link(x + 7, y + 3, x - 3, y + 1, 5, fore)
      link(x - 3, y + 1, fx, fy, 5, fore)
      const slingX = fx + round(23 * Math.cos(0.18 + 2.25 * t))
      const slingY = fy + round(22 * Math.sin(-0.43 + 2.6 * t))
      link(fx, fy, slingX, min(69, slingY), 2, [0, 4])
      link(fx, fy + 2, slingX, min(69, slingY + 3), 2, [4, 0])
      each(orig['Hand and weapon'], (a, b, c) => {
        if (a <= 16 && b >= 12 && b <= 17) put(hand, fx + a - 13, fy + b - 15, c)
      })
      link(slingX - 1, min(68, slingY), slingX + 2, min(69, slingY + 2), 4, [0, 5, 6, 0])
    }
    if (fly && i >= 2) land(id, parts, t)
    if (id === 'mummy' && i >= 2) {
      // The trailing bandage must retain its width as it reaches the floor.
      // Keep that arm off the torso hinge and turn its original strip intact.
      const [x, y, bend] = [
        [],
        [],
        [32, 32, 6],
        [33, 37, 8],
        [35, 43, 11],
        [36, 50, 14],
        [37, 54, 18],
        [37, 55, 20]
      ][i]
      const wrap = orig['Secondary motion'].slice()
      each(wrap, (u, v) => {
        if (v === 24) wrap[pos(u, v)] = -1
      })
      parts['Secondary motion'] = turn(wrap, 31, 29, x, y, bend)
      // These small fragments above the elbow belong to the head mask.
      const arm = parts['Hand and weapon']
      const fig = flatten(parts)
      each(arm, (u, v) => {
        if ([-W - 1, -W, -W + 1, -1, 1, W - 1, W, W + 1].every((d) => fig[pos(u, v) + d] < 0)) arm[pos(u, v)] = -1
      })
    }
    if (i > 0) finishSeams(id, parts)
    return parts
  }
  return { keys, still: 7, render }
}
function land(id, parts, t) {
  const [x, y, a] = {
    mermaid: [29, 39, 29],
    peter: [29, 44, 28],
    tinker: [27, 45, 39],
    witch: [32, 45, 22],
    toothfairy: [25, 42, 35]
  }[id]
  const deg = round(a * t)
  let bottom = -80
  for (const cel of Object.values(parts)) {
    each(cel, (u, v) => {
      bottom = max(
        bottom,
        round((u - x) * Math.sin((deg * Math.PI) / 180) + (v - y) * Math.cos((deg * Math.PI) / 180))
      )
    })
  }
  const ty = round(y + (71 - y - bottom) * min(1, t * 1.35))
  for (const [name, cel] of Object.entries(parts)) parts[name] = place(cel, x, y, x, ty, deg)
}

// On steep diagonals, ink the small exposed joint between two neighboring
// pieces of the same limb. Work beneath the cels so existing detail survives.
const joins = {
  mummy: [8, 1],
  achilles: [8, 3],
  spartacus: [4, 2],
  minotaur: [5, 3],
  musashi: [5, 3],
  odysseus: [9, 3],
  genghis: [5, 2],
  puss: [3, 2],
  aladdin: [4, 2],
  dracula: [6, 3],
  snowqueen: [6, 2],
  horseman: [4, 2],
  mermaid: [6, 2],
  peter: [3, 2],
  toothfairy: [4, 2],
  frost: [13, 4]
}
function finishSeams(id, parts) {
  if (!joins[id]) return
  const [radius, width] = joins[id]
  const image = flatten(parts)
  const pieces = []
  const visited = new Set()
  for (let i = 0; i < image.length; i++) {
    if (image[i] < 0 || visited.has(i)) continue
    const queue = [i],
      edge = []
    let count = 0
    while (queue.length) {
      const n = queue.pop()
      if (visited.has(n)) continue
      visited.add(n)
      count++
      let outside = false
      for (const delta of [-W - 1, -W, -W + 1, -1, 1, W - 1, W, W + 1]) {
        const v = n + delta
        if (image[v] >= 0) {
          if (!visited.has(v)) queue.push(v)
        } else outside = true
      }
      if (outside) edge.push([(n % W) - 24, Math.floor(n / W) - 24, n])
    }
    if (count > 3 || id === 'mummy') pieces.push({ count, edge })
  }
  pieces.sort((a, b) => b.count - a.count)
  for (const piece of pieces.slice(1)) {
    let pair,
      score = radius * radius
    for (const a of piece.edge)
      for (const b of pieces[0].edge) {
        const d = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2
        if (d < score) {
          score = d
          pair = [a, b]
        }
      }
    if (!pair) continue
    const [[x, y, i], [u, v, j]] = pair
    const ink = image[i],
      mid = image[j]
    const tones = [ink, mid, mid, ink].map((c) => [0, c])
    stroke(parts.Underpainting, x, y, u, v, tones, width)
  }
}

// When his grip fails, the boulder falls in front of the Cyclops. Keep
// its mineral stripes separate from the hands during the roll.
function releaseStone(parts, original, p, i) {
  const [x, y, a, lx, ly, rx, ry] = [
    [],
    [],
    [],
    [40, 14, 9, 19, 14, 62, 20],
    [47, 22, 25, 24, 16, 63, 29],
    [54, 37, 57, 10, 37, 59, 39],
    [61, 51, 103, 9, 48, 55, 50],
    [63, 0, 158, 9, 53, 51, 53]
  ][i]
  const stone = blank()
  each(original['Hand and weapon'], (u, v, c) => {
    if (v > 17 || u < 14 || u > 60) return
    if (v < 7 || (u >= 19 && u < 56)) put(stone, u, v, c)
    else if (v < 14) put(stone, u, v, u === 14 || u === 60 ? 1 : 2)
  })
  for (const name of ['Underpainting', 'Head, neck and chest', 'Trailing detail']) {
    const layer = parts[name]
    each(layer, (u, v) => {
      if (v - p.y <= 30 && (u - p.x < 19 || u - p.x > 50)) layer[pos(u, v)] = -1
    })
  }
  const front = parts['Hand and weapon']
  front.fill(-1)
  const skin = [1, 8, 8, 11, 11, 10, 7, 1].map((c) => [0, c])
  const draw = (u, v, r, s, w) => stroke(front, u + p.x, v + p.y, r + p.x, s + p.y, skin, w)
  const elbowY = [0, 0, 0, 30, 30, 34, 38, 40][i]
  draw(21, 33, 12, elbowY, 11)
  draw(12, elbowY, lx, ly, 9)
  draw(46, 34, 55, 34, 10)
  draw(55, 34, rx, ry, 9)
  // Keep the two separate source fists and finger highlights.
  each(original['Hand and weapon'], (u, v, c) => {
    if (v < 8) return
    if (u <= 17) put(front, p.x + lx + u - 14, p.y + ly + v - 13, c)
    if (u >= 58) put(front, p.x + rx + u - 60, p.y + ry + v - 13, c)
  })
  parts['Released stone'] = place(stone, 37, 8, x, y, a, i === 7)
}

// Re-ink the lower shaft where a robe or a leg hid it. The original
// decorated head, grip and newly exposed butt rotate together.
function lowerStaff(id, parts, orig, p, i) {
  const [x, y, tip, dx, dy, color] = {
    anubis: [48, 33, 54, 1, 2, 10],
    ra: [55, 35, 49, -2, 1, 8],
    odin: [55, 33, 51, -4, 2, 8]
  }[id]
  const hand = orig['Hand and weapon'].slice()
  if (id === 'odin')
    each(hand, (u, v) => {
      if (u > 57 && v > 37) hand[pos(u, v)] = -1
    })
  const butt = id === 'anubis' ? 43 : x
  const ink = [1, color, 1].map((c) => [0, c])
  stroke(hand, x, y + 4, butt, 70, ink, 3)
  const angle = round(tip * p.phase)
  const gy = min(
    71 - round((70 - y) * Math.cos((angle * Math.PI) / 180) + (butt - x) * Math.sin((angle * Math.PI) / 180)),
    y + p.y + dy
  )
  const gx = x + p.x + round((5 + dx) * p.phase)
  const start = [x - 10 + p.x, y + p.y + 3]
  stroke(
    parts.Underpainting,
    ...start,
    gx,
    gy,
    [1, 4, 6, color, 1].map((c) => [0, c]),
    5
  )
  parts['Hand and weapon'] = place(hand, x, y, gx, gy, angle)
}

// A missed step. The lead knee buckles under the runner and the
// trailing ankle swings out before the hands and cheek hit the ground.
function trip(paint, orig, i) {
  const [limit, x, tilt, near, far, arm, back] = [
    [],
    [],
    [55, 30, 8, 2, 14, -4, -7],
    [57, 31, 19, 10, 31, -13, -18],
    [59, 32, 34, 16, 56, -31, -30],
    [61, 34, 56, 22, 82, -48, -39],
    [63, 35, 75, 25, 93, -65, -46],
    [64, 35, 80, 26, 98, -78, -44]
  ][i]
  const parts = paint({ a: arm, s: back })
  const angle = (tilt * Math.PI) / 180
  let hip = limit
  for (const [name, cel] of Object.entries(parts))
    if (!name.endsWith('leg'))
      each(cel, (sx, sy) => {
        hip = min(hip, 71 - round((sx - 29) * Math.sin(angle) + (sy - 53) * Math.cos(angle)))
      })
  for (const [name, cel] of Object.entries(parts)) {
    if (name.endsWith('leg')) continue
    parts[name] = place(cel, 29, 53, x, hip, tilt)
  }
  parts['Far leg'] = place(orig['Far leg'], 31, 54, x + 2, hip, far, true)
  parts['Near leg'] = place(orig['Near leg'], 26, 54, x - 3, hip, near)
  return parts
}
