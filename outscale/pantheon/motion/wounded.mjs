// The supporting side takes the weight before the first key. Keep it
// throughout the breath. Set the wrist and the hunch separately per fighter.
// [pelvis x, drop, collar x, lean, wrist turn, hand x, hand y, cloth sag]
import { incline, place, each, pos, put } from './posture.mjs'
import { flatten, W } from './paint.mjs'
import { woundedDetail, relaxDraw } from './wounded-detail.mjs'
const rest = {
  arthur: [-2, 8, 31, 20, 74, -3, 6, 4],
  achilles: [-4, 7, 30, 18, 53, -2, 3, 5],
  thor: [-3, 8, 32, 21, 79, 0, 4, 5],
  spartacus: [-2, 7, 29, 25, 24, -2, 3, -23],
  ares: [-2, 6, 29, 19, -6, -2, -1, 2],
  beowulf: [-3, 7, 33, 23, 61, 1, 6, 3],
  minotaur: [-3, 9, 28, 21, 28, -1, 4, 2],
  hercules: [-2, 8, 29, 23, 55, 0, 5, 4],
  wukong: [-3, 7, 29, 20, 37, -3, 4, 4],
  anubis: [-2, 7, 32, 18, -6, -1, -4, 4],
  musashi: [-3, 6, 32, 23, 39, -3, 2, 2],
  holmes: [-3, 6, 34, 23, 40, -1, 5, 3],
  houdini: [-3, 10, 31, 24, 31, -1, 5, 4],
  alice: [-2, 5, 31, 27, 42, -3, 4, 2],
  tesla: [-2, 11, 26, 20, 14, 0, 3, 4],
  earhart: [-3, 10, 37, 23, 27, -3, 1, 6],
  david: [-2, 7, 28, 23, -101, 1, 2, 9],
  piper: [-2, 7, 34, 18, 28, -2, 3, 3],
  blackbeard: [-3, 7, 33, 25, 45, -3, 4, 3],
  napoleon: [-3, 8, 37, 26, 7, 0, 1, 3],
  billy: [-4, 8, 27, 23, 19, -1, 2, 3],
  lupin: [-4, 10, 31, 20, 29, -4, 4, 3],
  jekyll: [-3, 9, 28, 22, 47, -2, 4, 4],
  einstein: [-2, 9, 26, 24, 32, -3, 4, 2],
  nemo: [-3, 6, 30, 25, 46, -1, 5, 3],
  bunyan: [-3, 10, 34, 27, -24, 0, 1, 4],
  joan: [-3, 8, 32, 22, 0, 0, -8, 4],
  odysseus: [-2, 7, 33, 28, 12, 1, -4, 6],
  zorro: [-3, 8, 32, 25, 34, -2, 4, 6],
  helsing: [-2, 9, 34, 22, 32, -4, 3, 4],
  genghis: [-3, 6, 32, 20, 11, 0, 2, 3],
  tin: [-3, 9, 33, 22, -18, 0, 1, 3],
  hannibal: [-3, 8, 32, 22, 28, -3, 3, 5],
  hook: [-2, 6, 32, 26, 47, -2, 5, 4],
  ahab: [-4, 7, 33, 22, 25, -2, 2, 2],
  gilgamesh: [-3, 6, 31, 26, -30, 0, 2, 4],
  heimdall: [-3, 7, 30, 21, 39, -2, 5, 3],
  apollo: [-2, 8, 29, 20, 19, -2, 4, 4],
  puss: [-2, 6, 28, 23, 17, 0, 4, 3],
  hermes: [-3, 8, 30, 20, 29, -2, 4, 5],
  aladdin: [-2, 8, 26, 20, 19, -3, 3, 3],
  medusa: [-3, 9, 32, 21, 31, -3, 3, 4],
  dracula: [-4, 8, 32, 22, 39, -2, 5, 4],
  zeus: [-2, 5, 34, 22, -144, -1, 4, 7],
  poseidon: [-2, 9, 33, 19, 10, -1, 1, 4],
  merlin: [-2, 6, 34, 24, 20, -3, 3, 2],
  midas: [-3, 10, 33, 27, 26, -3, 2, 3],
  ra: [-3, 8, 33, 20, 0, -2, -7, 3],
  reaper: [-3, 8, 32, 24, 8, -2, -1, 3],
  sandman: [-2, 5, 31, 29, 31, -2, 3, 2],
  snowqueen: [-2, 10, 32, 23, 32, -3, 4, 3],
  odin: [-3, 7, 31, 24, 0, -1, -7, 3],
  hades: [-3, 10, 30, 27, -54, -1, 4, -5],
  athena: [-2, 8, 32, 23, 13, -1, 0, 3],
  nightingale: [-2, 6, 31, 21, 17, -4, 2, 3],
  leonardo: [-2, 7, 28, 23, 32, -2, 4, 2],
  monster: [-4, 7, 29, 25, 38, -1, 5, 4],
  invisible: [-2, 9, 32, 24, 32, -4, 2, 5],
  santa: [-3, 7, 34, 21, 12, -2, 2, 4],
  gingerbread: [-2, 6, 29, 26, 28, -3, 2, 3],
  shere: [-1, 8, 33, 13, 6, -3, 1, 4],
  cerberus: [-1, 7, 34, 15, 12, -1, 2, 4],
  cheshire: [-1, 3, 33, 12, 8, 0, 1, 24],
  wolf: [-2, 7, 29, 14, 8, -2, 1, 4],
  werewolf: [-3, 9, 32, 23, 32, -3, 4, 3],
  bigfoot: [-4, 8, 31, 21, 12, -2, 1, 3],
  mummy: [-2, 10, 25, 22, 27, 0, 4, 4],
  tortoise: [-1, 5, 33, 12, 7, -4, 2, 3],
  mowgli: [-1, 6, 20, 19, 0, -1, -6, 2],
  cyclops: [-3, 7, 32, 17, 0, -1, 1, 3],
  loki: [-3, 8, 29, 25, 30, -3, 3, 4],
  horseman: [-1, 6, 31, 19, 41, 0, 3, 3],
  mermaid: [-2, 0, 32, 31, 52, -3, 4, 4],
  peter: [-2, 0, 32, 31, 61, -2, 2, 3],
  pigs: [-1, 6, 31, 22, 0, -1, 0, 3],
  michael: [-4, 7, 33, 21, 41, -2, 2, 5],
  suntzu: [-2, 10, 31, 20, 16, -3, 2, 3],
  pegasus: [-1, 7, 28, 14, 18, 2, 3, 15],
  tinker: [-3, 0, 33, 24, 40, -1, 2, 3],
  buddha: [0, 0, 32, 32, 42, -3, 3, 2],
  witch: [-2, 0, 34, 31, 14, -2, 2, 2],
  alexander: [-2, 5, 31, 24, 19, 0, 2, 4],
  toothfairy: [-2, 0, 32, 19, 25, -3, 2, 4],
  frost: [-3, 9, 30, 20, 55, -5, 0, 5],
  baba: [0, 0, 30, 22, 19, 0, 2, 4],
  genie: [-2, 8, 34, 25, 20, -1, 2, 3]
}
// Rigid equipment follows the shoulder, not the tapered waist. Turn it
// directly from the original so a thin cutting edge survives the breath.
const rigid = new Set([
  'arthur',
  'achilles',
  'thor',
  'spartacus',
  'beowulf',
  'minotaur',
  'hercules',
  'wukong',
  'musashi',
  'holmes',
  'houdini',
  'alice',
  'tesla',
  'earhart',
  'david',
  'piper',
  'blackbeard',
  'lupin',
  'jekyll',
  'einstein',
  'nemo',
  'zorro',
  'helsing',
  'genghis',
  'hannibal',
  'hook',
  'ahab',
  'heimdall',
  'apollo',
  'puss',
  'hermes',
  'aladdin',
  'medusa',
  'dracula',
  'zeus',
  'merlin',
  'midas',
  'sandman',
  'snowqueen',
  'nightingale',
  'leonardo',
  'monster',
  'invisible',
  'werewolf',
  'mummy',
  'loki',
  'horseman',
  'mermaid',
  'peter',
  'michael',
  'suntzu',
  'tinker',
  'buddha',
  'toothfairy',
  'frost',
  'baba'
])
const hand = 'Hand and weapon'
function turn(cel, x, y, u, v, angle) {
  // A single-pixel diagonal can fall between two samples. Follow its
  // original outline where both candidate pixels were transparent.
  const a = (angle * Math.PI) / 180,
    c = Math.cos(a),
    s = Math.sin(a)
  each(cel, (i, j) => {
    v = Math.min(v, 71 - Math.round((i - x) * s + (j - y) * c))
  })
  const out = place(cel, x, y, u, v, angle)
  each(cel, (i, j, color) => {
    const X = u + Math.round((i - x) * c - (j - y) * s)
    const Y = v + Math.round((i - x) * s + (j - y) * c)
    if (out[pos(X, Y)] < 0 && Math.hypot(X - u, Y - v) > 4) {
      const k = pos(X, Y)
      if ((out[k + 1] < 0 && out[k - 1] < 0) || (out[k + 112] < 0 && out[k - 112] < 0)) put(out, X, Y, color)
    }
  })
  return out
}
// The katana is only two or three pixels wide. A second rotation samples
// its outline into the silver core. Trace one uninterrupted edge from the
// moving guard to the tip instead, using the colors of the original blade.
function sword(cel, u, v, angle) {
  const a = (angle * Math.PI) / 180
  const at = (x, y) => [
    u + Math.round((x - 34) * Math.cos(a) - (y - 36) * Math.sin(a)),
    v + Math.round((x - 34) * Math.sin(a) + (y - 36) * Math.cos(a))
  ]
  const [left, top] = at(38, 41),
    [end, bottom] = at(59, 13)
  each(cel, (x, y) => {
    if (x >= left - 1) cel[pos(x, y)] = -1
  })
  for (let x = left - 1; x <= end; x++) {
    const t = (x - left) / (end - left)
    const y = Math.round(top + (bottom - top) * t + 8 * t * (1 - t) - Math.max(0, (t - 0.85) * 7))
    put(cel, x, y - 1, x === end ? 0 : t < 0.4 ? 4 : 3)
    put(cel, x, y, x === end ? 6 : t < 0.1 ? 6 : t < 0.35 || t > 0.82 ? 12 : 7)
    if (x < end) put(cel, x, y + 1, t < 0.62 ? 6 : 2)
    if (t < 0.57) put(cel, x, y + 2, 0)
  }
  for (let i = -2; i <= 3; i++) put(cel, left - Math.round(i / 2), top + i, i === -2 ? 9 : i === 3 ? 0 : 5)
}

// Match a few exposed rows at the moving shoulder, where a broad fill
// between the old and new arm had covered the original muscle shadows.
function stitch(cel, x, y, rows) {
  rows.forEach((row, v) =>
    [...row].forEach((ch, u) => {
      if (ch !== ' ') put(cel, x + u, y + v, parseInt(ch, 16))
    })
  )
}
// A few source-mask tips (the talon, hair and scythe) can leave isolated
// outline pixels when the ribcage and wrist bend away from each other.
// None of these five wounded poses has a particle effect.
function trimTips(parts) {
  const ink = flatten(parts)
  each(ink, (x, y) => {
    const stack = [pos(x, y)],
      group = []
    while (stack.length) {
      const k = stack.pop()
      if (ink[k] === undefined || ink[k] < 0) continue
      group.push(k)
      ink[k] = -1
      for (const d of [-W - 1, -W, -W + 1, -1, 1, W - 1, W, W + 1]) if (ink[k + d] >= 0) stack.push(k + d)
    }
    if (group.length <= 4) for (const c of Object.values(parts)) for (const k of group) c[k] = -1
  })
}
function details(id, parts, original, p) {
  const body = parts['Head, neck and chest']
  const under = parts.Underpainting
  if (id === 'beowulf') {
    const x = 42 + Math.round((p.lean - 23) / 4),
      y = 30 + p.y
    stitch(body, x, y, [
      '   110',
      '   7710',
      '  7bb71',
      '  bbbb71',
      ' 7bb8bb7',
      '7bb8bbb71',
      '777bbb871',
      '00177bb71',
      ' 0177bb70',
      '   17bb70',
      '    17770'
    ])
    if (p.y === 8) stitch(body, 45, 47, [' 7bb7', '77b71'])
  }
  if (id === 'zeus') {
    const x = 22 + Math.round((p.lean - 22) / 3),
      y = 24 + p.y
    // Retire the upraised elbow outline, then overlap the forearm with
    // the short shadow below the shoulder as the bolt hangs behind him.
    for (const part of [body, under])
      each(part, (i, j, c) => {
        if (i >= x - 2 && i <= x + 7 && j >= y - 4 && j < y + 6 && j - y < 4 - (i - x) / 2)
          part[pos(i, j)] = -1
      })
    stitch(body, x, y + 2, [
      '     11577',
      '   1577aaa7',
      '  17aaaaa7a',
      ' 177aaaa77a',
      ' 17aaa7775',
      ' 17777755',
      '  175511',
      '  151'
    ])
  }
  if (id === 'bunyan') {
    const wrist = parts['Trailing detail']
    const dx = 7 + Math.round((p.lean - 27) / 3),
      dy = 20 + p.y - 10 + Math.round((p.lean - 27) / 2)
    // The clenched hand and square end of the handle move as one piece.
    each(under, (i, j) => {
      if (i >= 48) under[pos(i, j)] = -1
    })
    each(wrist, (i, j) => {
      if (j <= dy + 20) wrist[pos(i, j)] = -1
    })
    for (let x = 48; x < 51 + dx; x++) {
      const y = 15 + dy + Math.round((x - 49) * 0.16)
      ;[0, 7, 4, 4, 0].forEach((c, j) => put(under, x, y + j, c))
    }
    stitch(wrist, 49 + dx, 20 + dy, ['  2a77774', ' 2abbbba2', '7abbbba72', 'baaa772', '777720', '2220'])
    for (let j = 12; j <= 22; j++)
      for (let i = 48; i <= 63; i++) {
        const c = original['Trailing detail'][pos(i, j)]
        const end = original['Behind figure'][pos(i, j)]
        const core = original['Head, neck and chest'][pos(i, j)]
        const ink = c >= 0 ? c : end >= 0 ? end : i >= 49 && j <= 20 ? core : -1
        put(wrist, i + dx, j + dy, ink)
      }
  }
  if (id === 'reaper') {
    // The lit trim wraps back over the dark fold at the shoulder.
    const x = 14 + Math.round((p.lean - 24) / 3)
    stitch(body, x, 23 + p.y, [
      '   1188aa87',
      '  18855a7887',
      ' 111150015a78',
      ' 1001110157aaa',
      '  110001101aaa',
      '  11110011aa81',
      '   111111aa51',
      '   11011aa51'
    ])
  }
  if (id === 'shere') {
    const leg = parts['Near leg']
    leg.fill(-1)
    // Keep the five toe rows intact. Fold the hock above the paw, and
    // let the short stripes overlap the lowered hindquarters.
    each(original['Near leg'], (x, y, c) => {
      const offset = Math.max(0, 63 - y)
      put(leg, x + 1 + Math.round(offset * 0.13), y + 4 + Math.round((offset * (p.y - 4)) / 9), c)
    })
  }
  if (id === 'witch') {
    const bird = parts[hand]
    bird.fill(-1)
    const dx = 18 + Math.round((p.lean - 31) / 3)
    const dy = p.lean < 29 ? 6 : 7
    // The bird balances upright on the broom. Its eye is one pixel.
    for (let i = 54; i < 56 + dx; i++) {
      const h = dy + Math.round((59 - i) * 0.11)
      put(bird, i, 39 + h, 3)
      put(bird, i, 40 + h, 8)
      put(bird, i, 41 + h, 1)
    }
    each(original[hand], (i, j, c) => put(bird, i + dx, j + dy - 1, c))
    for (let y = 39; y <= 41; y++)
      for (let x = 53; x <= 61; x++)
        put(bird, x + dx, y + dy - 1, original['Head, neck and chest'][pos(x, y)])
  }
}

export function reviseWounded({ id, rig, clip, paint, src }) {
  if (!rest[id])
    return {
      ...clip,
      render: (p, i) => {
        const parts = clip.render(p, i)
        if (id === 'robin') {
          parts['8 arrow'].fill(-1)
          // Let the bowstring go slack. Connect its two actual nocks.
          const line = parts['6 Bowstring']
          let top = 72,
            bottom = -24,
            tx,
            bx
          each(line, (i, j) => {
            if (j < top) {
              top = j
              tx = i
            }
            if (j > bottom) {
              bottom = j
              bx = i
            }
          })
          line.fill(-1)
          for (let j = top; j <= bottom; j++)
            put(line, Math.round(tx + ((bx - tx) * (j - top)) / (bottom - top)), j, 1)
        }
        if (id === 'mulan')
          parts['7 blade'] = turn(
            parts['7 blade'],
            43 + p.x + p.grip,
            36 + p.y + p.lift,
            43 + p.x + p.grip,
            36 + p.y + p.lift,
            25
          )
        incline(parts, {
          pivot: 32,
          base: (id === 'robin' ? 32 : 36) + (p.y || 0),
          degrees: (id === 'mulan' ? 19 : 14) + [1, 0, -2, 0, 1, 3, 2][i],
          exclude: (n) => /Shaft|point|bow|string|shield|arrow|blade|leg|feather/i.test(n)
        })
        if (id === 'robin') relaxDraw(parts, src, p, stitch)
        return parts
      }
    }
  const original = paint({})
  // A spent coil has gone dark. Keep scraps of the face and cape out of
  // the rotating wrist masks, including the stray rim under Zeus's bolt.
  each(original[hand], (i, j) => {
    if (
      (id === 'tesla' && j < 16) ||
      (id === 'dracula' && i <= 50 && j <= 21) ||
      (id === 'zeus' && ((j === 12 && i > 34) || (i >= 24 && j >= 18 && j <= 21)))
    )
      original[hand][pos(i, j)] = -1
  })
  if (id === 'apollo') {
    // Remove both halves of the drawn string and the arrow. Keep the
    // knuckles and outline of the forearm where the shaft had covered it.
    const bow = original[hand]
    each(bow, (i, j) => {
      if (
        (j >= 9 && j <= 20 && i <= 43) ||
        (j >= 31 && j <= 41 && i <= 43) ||
        (j >= 21 && j <= 24 && (i < 50 || i > 52))
      )
        bow[pos(i, j)] = -1
    })
    for (let i = 34; i <= 49; i++) put(bow, i, 24, 0)
    for (let j = 8; j <= 42; j++) if (j < 24 || j > 28) put(bow, 43, j, 2)
  }
  const [x, y, pivot, lean, a, gx, gy, s] = rest[id]
  const planted = [
    'anubis',
    'ares',
    'ra',
    'odin',
    'joan',
    'athena',
    'poseidon',
    'odysseus',
    'mowgli'
  ].includes(id)
  const keys = clip.keys.map(([ms], i) => {
    const breath = [0, 0, -1, 0, 0, 1, 0][i]
    const drag = [0, -1, -1, -1, 0, 1, 1][i]
    return [
      ms,
      {
        x,
        y: y ? y + breath : 0,
        gx,
        gy: gy + (planted ? -breath : drag),
        a: a + (planted ? 0 : breath * 2),
        s: id === 'reaper' ? 0 : s + drag,
        lean: lean + [0, -1, -3, -1, 0, 3, 1][i]
      }
    ]
  })
  return {
    keys,
    still: 0,
    render: (p, i) => {
      const base = Math.min(54, p.y + rig.legs[0] - 5)
      const parts = paint(p)
      // A long cloak bunches at the hem. Recover the unclamped drawing
      // and fold the rows below the belt, leaving the upper seam alone.
      if (p.y > 0) {
        let level
        for (const layer of ['Head, neck and chest', 'Trailing detail']) {
          const cel = parts[layer]
          if (!cel.slice(-112).some((c) => c >= 0)) continue
          level ??= paint({ ...p, y: 0 })
          let low = 0
          each(level[layer], (_, j) => {
            low = Math.max(low, j)
          })
          if (low + p.y <= 71) continue
          const start = Math.min(48, low - 15)
          cel.fill(-1)
          each(level[layer], (i, j, c) => {
            const t = Math.max(0, (j - start) / (low - start))
            put(cel, i, j + p.y - Math.round(t * (low + p.y - 71)), c)
          })
        }
      }
      incline(parts, {
        pivot: pivot + x,
        base,
        degrees: p.lean,
        reach: 16,
        exclude: (n) =>
          (id === 'mowgli' && n === 'Secondary motion') ||
          n.endsWith('leg') ||
          n === 'Ground detail' ||
          ((rigid.has(id) || planted) && n === hand)
      })
      if (rigid.has(id)) {
        const { x: i, y: j } = rig.arm
        const dy = Math.max(0, base - p.y - j)
        const u = i + x + p.gx + Math.round(dy * Math.sin((p.lean * Math.PI) / 180))
        const v =
          j + p.y + p.gy + Math.round((i - pivot) * Math.sin((p.lean * Math.PI) / 180) * Math.min(1, dy / 16))
        const angle = p.a + p.lean
        parts[hand] = turn(original[hand], i, j, u, v, angle)
        if (id === 'musashi') sword(parts[hand], u, v, angle)
        if (id === 'david') {
          // The pouch hangs under the fist when the throwing arm drops.
          const arm = original[hand].slice(),
            sling = arm.slice()
          each(arm, (X, Y) => {
            ;(X > 16 && Y < 18 ? arm : sling)[pos(X, Y)] = -1
          })
          const t = (angle * Math.PI) / 180
          const hx = u + Math.round(-4 * Math.cos(t) + 16 * Math.sin(t))
          const hy = v + Math.round(-4 * Math.sin(t) - 16 * Math.cos(t))
          parts[hand] = turn(arm, i, j, u, v, angle)
          each(turn(sling, 14, 14, hx, hy, 90), (X, Y, c) => put(parts[hand], X, Y, c))
        }
        if (id === 'genghis') {
          // The single-pixel bowstring runs from the nock to the horn.
          const t = (angle * Math.PI) / 180
          for (let n = 0; n <= 40; n++) {
            const dx = 1 + (14 * n) / 40,
              dy = -3 - (15 * n) / 40
            put(
              parts[hand],
              u + Math.round(dx * Math.cos(t) - dy * Math.sin(t)),
              v + Math.round(dx * Math.sin(t) + dy * Math.cos(t)),
              2
            )
          }
        }
      }
      details(id, parts, original, p)
      woundedDetail(id, parts, original, i, stitch)
      if (['beowulf', 'musashi', 'zeus', 'reaper', 'mowgli'].includes(id)) trimTips(parts)
      if (id === 'frost') parts['Near leg'] = place(original['Near leg'], 24, 50, 24 + x + 2, 50 + p.y, -8)
      if (id === 'piper') parts['Far leg'] = place(original['Far leg'], 41, 41, 41 + x, 41 + p.y, 26, true)
      return parts
    }
  }
}
