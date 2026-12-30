// Motion direction, in source pixels. Four key poses per action describe
// the load, start of the stroke, contact and overrun. The last coordinate
// drives the off hand or cloth independently of the weapon.
import { makePainter, W } from './paint.mjs'
const { round, sin, cos, PI } = Math
// Each row gives body x/y, grip x/y, angle in degrees and trailing motion.
// An optional fifth pose directs recovery after a large rotation.
// prettier-ignore
const direction = {
  arthur: [[-3,2,1,-3,-23,2],[1,0,3,-4,5,-1],[6,1,4,0,56,-4],[5,3,3,3,74,-3]],
  achilles: [[-4,2,-5,3,-9,2],[0,1,-1,-1,17,1],[7,1,7,-2,36,-4],[6,2,4,-1,42,-5]],
  spartacus: [[-3,1,-3,-3,-58,2],[1,0,1,-4,-44,-1],[6,1,7,-3,-14,-4],[4,2,4,0,17,-3]],
  ares: [[-3,1,-1,-1,4,2],[0,0,-2,1,2,1],[5,1,-4,4,1,-3],[4,2,-2,3,0,-4]],
  beowulf: [[-4,2,1,-4,-6,2],[0,0,2,-4,18,-1],[5,1,3,1,68,-4],[4,3,2,3,86,-4]],
  minotaur: [[-4,3,-5,2,22,2],[1,1,-1,-1,9,1],[7,1,7,-1,5,-5],[6,3,4,1,13,-3]],
  wukong: [[-4,2,-4,1,-8,2],[0,0,0,-2,22,1],[7,1,6,-1,41,-4],[6,1,3,1,45,-4]],
  anubis: [[-3,2,-3,-4,-6,2],[0,0,0,-6,7,-1],[5,1,5,-1,37,-4],[3,2,3,0,42,-3]],
  holmes: [[-2,2,-1,0,-7,3],[1,0,1,-2,13,1],[5,1,5,-2,34,-4],[3,2,4,-1,40,-2]],
  houdini: [[-3,2,-3,2,8,1],[0,1,1,-3,-18,2],[5,0,6,-3,23,-4],[4,2,4,0,38,-2]],
  alice: [[-2,1,0,-2,-11,2],[1,0,1,-4,6,-1],[4,1,3,-1,50,-3],[3,2,2,0,63,-2]],
  tesla: [[-3,2,-2,1,-6,1],[0,0,0,-3,3,-1],[4,0,5,-2,19,-3],[1,2,3,1,24,-2]],
  earhart: [[-3,2,0,0,-5,2],[1,0,2,-2,32,0],[5,0,3,-2,85,-4],[4,2,3,1,100,-3]],
  david: [[-4,2,-2,0,-28,2],[1,0,1,-2,-12,-1],[5,1,3,-3,14,-3],[4,2,3,-1,22,-4]],
  blackbeard: [[-3,1,-2,-1,-40,2],[-1,0,-1,-2,-15,0],[6,1,4,0,30,-4],[4,3,3,1,42,-3]],
  napoleon: [[-2,1,0,0,0,2],[0,0,0,0,0,0],[4,0,0,0,0,-3],[3,1,0,0,0,-2]],
  lupin: [[-3,2,-2,0,-9,2],[1,0,1,-2,5,-1],[5,1,5,-2,47,-4],[4,2,3,0,64,-3]],
  jekyll: [[-3,2,-1,-1,-8,2],[1,0,1,-3,15,-1],[5,1,4,-1,64,-4],[4,3,3,0,83,-2]],
  einstein: [[-2,1,-2,1,-10,2],[0,0,1,-3,0,1],[4,0,6,-2,32,-3],[2,2,3,1,44,-2]],
  nemo: [[-2,1,0,0,-13,1],[0,0,0,0,-7,1],[3,1,0,0,0,-2],[3,2,0,0,9,-3]],
  bunyan: [[-3,2,0,0,18,1],[0,0,-2,8,93,0],[2,1,-9,9,178,-2],[2,3,-8,9,199,-3],[0,1,-3,9,115,0]],
  joan: [[-3,2,-1,0,-5,2],[0,0,0,-4,2,-1],[4,1,3,-3,15,-4],[3,2,3,-2,20,-3]],
  odysseus: [[-3,1,-2,-2,14,2],[0,0,1,-8,-41,-1],[6,1,5,-3,-125,-4],[4,1,4,-4,-143,-3],[2,0,3,-9,-61,1]],
  zorro: [[-4,2,-6,1,-23,3],[-1,0,-1,0,-4,1],[8,1,8,0,15,-4],[6,2,5,1,19,-3]],
  helsing: [[-2,2,0,1,-9,2],[0,0,2,-3,5,1],[5,1,4,-2,39,-4],[4,2,4,0,48,-3]],
  genghis: [[-3,2,1,-9,0,2],[1,0,4,-12,0,1],[5,1,5,-12,0,-3],[3,1,4,-10,0,-4]],
  tin: [[-3,1,0,0,16,2],[0,0,0,4,74,-1],[3,1,-4,5,160,-4],[2,3,-5,6,184,-3],[0,1,-1,3,89,1]],
  hannibal: [[-3,2,-3,-1,-44,3],[0,0,0,-2,-21,0],[6,1,4,0,18,-4],[4,2,3,2,27,-4]],
  ahab: [[-4,2,-2,0,12,2],[0,0,1,1,28,1],[5,1,3,2,47,-4],[4,2,2,3,52,-3]],
  gilgamesh: [[-3,2,0,0,14,2],[0,0,0,5,77,0],[2,1,-4,3,165,-4],[2,3,-4,3,190,-3],[0,1,0,5,96,-1]],
  heimdall: [[-2,2,0,0,15,2],[0,0,0,0,3,1],[4,0,0,0,-12,-3],[2,1,0,0,-16,-4]],
  puss: [[-2,2,-2,1,35,2],[0,0,1,-1,3,1],[5,1,4,-3,-55,-4],[4,1,3,-3,-82,-3]],
  hermes: [[-3,2,-3,0,-18,2],[0,0,1,-2,13,1],[7,1,5,-2,44,-4],[6,2,3,0,54,-3]],
  aladdin: [[-3,2,-3,1,-6,2],[0,0,0,-3,0,1],[4,0,5,-2,7,-3],[3,2,4,0,11,-3]],
  medusa: [[-4,2,-4,3,37,3],[-1,0,-2,2,24,1],[6,1,5,2,17,-4],[4,2,4,4,30,-3]],
  dracula: [[-3,2,-2,-2,-24,2],[0,0,0,-4,4,1],[6,1,5,-2,40,-5],[5,3,4,1,69,-4]],
  zeus: [[-3,2,-2,-2,-15,1],[0,0,3,-5,6,-1],[5,1,3,1,0,-3],[3,2,2,2,0,-4]],
  poseidon: [[-4,1,-2,0,-6,2],[0,0,0,-1,26,1],[5,1,4,0,64,-4],[4,2,4,1,75,-4]],
  merlin: [[-2,2,-1,0,-8,2],[0,0,2,-4,1,0],[4,1,5,-3,27,-4],[2,2,3,1,38,-3]],
  midas: [[-3,2,-1,1,-11,2],[0,0,1,-3,11,0],[5,1,6,-2,43,-3],[4,2,4,0,52,-2]],
  ra: [[-2,1,-2,-5,-3,2],[0,0,1,-7,4,0],[4,1,3,-1,20,-4],[3,2,2,-2,22,-3]],
  reaper: [[-3,2,-1,0,-9,2],[0,0,1,-3,10,1],[4,1,4,-2,15,-3],[3,2,3,1,17,-4]],
  sandman: [[-3,2,-4,1,-35,2],[0,0,0,-3,-12,1],[4,1,5,-2,14,-4],[3,2,4,0,33,-2]],
  snowqueen: [[-2,1,-2,0,-14,2],[0,0,1,-3,0,1],[4,1,3,-2,31,-4],[3,2,2,1,40,-3]],
  odin: [[-3,1,-2,-4,-4,2],[0,0,1,-5,32,0],[2,1,1,-3,77,-3],[3,2,1,-1,89,-4]],
  hades: [[-2,2,-1,-1,7,2],[0,0,1,-4,13,-2],[4,1,2,0,16,-4],[3,2,1,1,21,-3]],
  athena: [[-2,2,-2,2,7,2],[0,1,1,-3,0,0],[4,1,4,-4,11,-3],[3,1,3,-2,23,-2]],
  nightingale: [[-2,1,-2,2,7,2],[0,0,1,-1,-9,1],[4,1,4,-2,-17,-4],[3,2,4,0,3,-3]],
  leonardo: [[-3,2,-2,1,9,2],[0,0,2,-3,-7,0],[4,1,4,-1,6,-4],[3,1,4,1,17,-3]],
  monster: [[-4,3,-4,-2,-17,2],[0,0,1,-4,6,1],[6,1,5,0,37,-3],[5,3,3,2,60,-3]],
  invisible: [[-4,2,-4,0,-13,2],[0,0,2,-2,10,1],[6,1,6,-2,42,-4],[5,2,4,1,54,-3]],
  santa: [[-2,2,-3,2,14,1],[0,0,0,-3,-12,-1],[4,1,4,-4,-32,-3],[3,2,3,-1,-10,-2]],
  gingerbread: [[-3,2,-2,1,-24,2],[0,0,1,-1,-4,1],[6,1,6,-2,27,-4],[5,2,4,0,42,-3]],
  shere: [[-4,2,-1,0,-7,2],[0,0,0,-2,-4,1],[6,0,2,-2,3,-4],[5,1,2,0,9,-3]],
  cerberus: [[-4,2,-3,0,-5,2],[0,0,-1,-1,-3,1],[6,0,6,0,3,-4],[5,2,4,1,6,-2]],
  cheshire: [[-2,1,-2,0,-6,2],[0,0,1,-2,-4,1],[5,0,3,0,5,-5],[3,1,2,1,8,-2]],
  werewolf: [[-3,2,-2,-1,-24,2],[0,0,1,-3,6,1],[6,1,6,-2,35,-4],[5,3,4,1,65,-3]],
  bigfoot: [[-3,2,-2,1,17,2],[0,2,1,1,-22,1],[5,1,5,-2,-78,-4],[4,0,4,-3,-103,-3]],
  mummy: [[-3,2,-5,2,-20,2],[0,0,0,-1,-8,1],[6,1,6,-1,13,-3],[4,2,3,1,25,-2]],
  tortoise: [[-3,2,-6,3,17,1],[0,1,-3,1,10,1],[6,1,5,-1,23,-3],[5,2,3,1,34,-2]],
  mowgli: [[-2,1,0,-1,0,1],[0,0,0,-1,-13,0],[3,1,0,-3,-51,-2],[2,1,0,-3,-62,-2]],
  cyclops: [[-2,3,-2,1,0,1],[0,0,0,-7,0,0],[5,1,2,-6,0,-3],[4,2,1,-4,0,-2],[2,1,0,-4,0,0]],
  loki: [[-3,2,-2,1,-9,2],[0,0,1,-1,5,1],[5,1,4,0,47,-4],[4,2,3,1,61,-3]],
  horseman: [[-3,1,-2,-3,-24,2],[0,0,2,-4,2,1],[4,0,3,-2,31,-4],[3,1,2,0,42,-3]],
  mermaid: [[-4,-2,-3,1,-13,5],[0,-5,0,-1,5,2],[10,-3,3,0,27,-6],[12,-1,2,0,40,-4]],
  peter: [[-6,-2,-3,2,-16,3],[0,-6,-1,0,0,1],[12,-4,2,0,28,-5],[11,-1,2,1,35,-4]],
  pigs: [[-2,2,-2,0,7,1],[0,0,0,-3,-18,1],[4,1,3,-3,-61,-3],[3,2,2,0,-78,-2]],
  suntzu: [[-2,2,-2,1,5,1],[0,0,0,-1,11,1],[4,0,3,0,24,-3],[3,1,2,1,28,-2]],
  pegasus: [[-3,2,-1,0,11,4],[0,-1,0,-1,-6,1],[6,-2,1,0,-13,-6],[5,1,1,1,9,-4]],
  tinker: [[-3,-2,-1,0,-9,5],[0,-5,1,-1,-2,1],[5,-2,1,0,4,-5],[4,0,1,1,12,-3]],
  buddha: [[-1,1,-3,2,-10,1],[0,0,0,-1,1,0],[2,0,5,-1,30,-2],[1,0,3,1,39,-1]],
  witch: [[-3,-2,0,0,0,3],[1,-5,0,0,0,1],[7,-3,0,0,0,-4],[6,-1,0,0,0,-3]],
  alexander: [[-3,2,-1,0,-9,3],[0,-1,0,-1,-5,0],[6,0,2,1,24,-4],[5,2,1,1,31,-3]],
  toothfairy: [[-3,-1,-2,0,7,5],[0,-5,0,-2,-7,1],[5,-3,3,-1,21,-5],[4,0,2,0,32,-4]],
  frost: [[-3,1,-2,0,-14,2],[0,0,1,-3,9,1],[6,1,5,-1,47,-4],[5,2,3,1,71,-4]],
  genie: [[-2,1,-1,0,8,2],[0,0,0,0,-9,1],[4,0,2,-1,-14,-3],[3,1,1,0,-18,-2]],
}
function pose([x, y, gx, gy, a, s]) {
  return { x, y, gx, gy, a, s }
}
const portion = (q, n) => q.map((v) => round(v * n))

export function reviseAttack({ id, rig, src, palette, clip, paint }) {
  if (!direction[id]) return clip
  let custom = {}
  if (id === 'alexander' || id === 'pegasus')
    custom = {
      extra: {
        ...rig.extra,
        test: id === 'alexander' ? (u, v) => u >= 40 && v >= 36 : rig.extra.test,
        motion: (p) => [
          [0, -1, -2, 1, 4, 3, 1, 0, 0][p.phase || 0],
          [0, 0, -2, -2, -1, 2, 1, 0, 0][p.phase || 0],
          [0, 4, 13, -5, -15, -4, 9, 4, 0][p.phase || 0]
        ]
      }
    }
  // Follow the last row of the cuff, free hand and feather tips. Leaving
  // these narrow contours on the chest causes a second outline on release.
  if (id === 'pegasus') {
    custom.wave = (p) => [0, 0, p.s]
    custom.keep = (u, v) => (u < 18 && v <= 62) || (u < 11 && v <= 66)
  }
  if (id === 'toothfairy') custom.trail = { ...rig.trail, edge: [...rig.trail.edge, 20, 46] }
  if (id === 'anubis') {
    custom.trail = { ...rig.trail, edge: [...rig.trail.edge, 15, 47] }
    custom.arm = { ...rig.arm, edge: [44, 5, 44, 27, 39, 31, 39, 37, 46, 38, 45, 50, 44, 51, 44, 56, 43, 60] }
  }
  if (id === 'aladdin') custom.trail = { ...rig.trail, edge: [17, 24, 21, 30, 17, 39, 17, 41, 11, 45] }
  if (id === 'minotaur') custom.trail = { ...rig.trail, edge: [16, 24, 16, 33, 13, 39, 13, 43, 11, 45] }
  if (id === 'poseidon') custom.trail = { ...rig.trail, edge: [8, 45, ...rig.trail.edge] }
  if (id === 'horseman') custom.wave = (p) => [0, 0, p.s]
  if (id === 'napoleon') custom.trail = { ...rig.trail, edge: [24, 40, 30, 43, 27, 53, 22, 62, 17, 64] }
  if (id === 'zeus')
    custom.arm = {
      ...rig.arm,
      test: (u, v) =>
        v <= 11 || (v === 12 && u <= 33) || (v >= 13 && v <= 17 && u < 25) || (v >= 18 && v <= 28 && u <= 26)
    }
  if (id === 'mowgli')
    custom = {
      extra: {
        ...rig.extra,
        motion: (p) => [
          -p.x + [0, 0, -2, 4, 15, 20, 12, 3, 0][p.phase || 0],
          -p.y + [0, 0, 0, -5, -10, -5, 0, 0, 0][p.phase || 0],
          [0, 0, 0, -9, -4, 4, 0, 0, 0][p.phase || 0]
        ]
      }
    }
  if (id === 'cerberus')
    custom = {
      extra: { ...rig.extra, motion: (p) => [[0, -1, -1, 1, 5, 3, 1, 0, 0][p.phase || 0], p.s >> 1, p.s * 2] }
    }
  if (id === 'cyclops') custom = { tune: null }
  if (id === 'odin') custom = { arm: { ...rig.arm, limit: [63, 0, 63, 38, 56, 39, 56, 66, 58, 67, 58, 71] } }
  if (id === 'nemo') custom = { trail: { ...rig.trail, seam: (u, v) => v > 42 } }
  if (id === 'ahab') custom = { trail: { ...rig.trail, test: (u, v) => u < 10 && v >= 39 && v <= 60 } }
  if (id === 'ares')
    custom = { trail: { ...rig.trail, test: () => false }, keep: (u, v) => v >= 54 && v <= 62 && u <= 8 }
  if (id === 'bunyan' || id === 'gilgamesh' || id === 'odysseus' || id === 'joan') custom = { tune: null }
  if (id === 'tesla') custom = { tune: null }
  if (Object.keys(custom).length) paint = makePainter({ ...rig, ...custom }, src, palette)
  const [wind, lead, hit, end, back] = direction[id]
  const poses = [
    {},
    portion(wind, 0.48),
    wind,
    lead,
    hit,
    end,
    back || portion(end, 0.55),
    portion(back || end, 0.17),
    {}
  ]
  // An axe lingers in the low finish. Releases need enough time for
  // the viewer to see the gap between the projectile and the hand.
  const hold = ['bunyan', 'gilgamesh', 'tin', 'reaper', 'beowulf', 'ares'].includes(id)
    ? [1, 1, 1, 0.85, 0.85, 1.27, 1, 0.9, 1]
    : [
          'santa',
          'david',
          'horseman',
          'genghis',
          'snowqueen',
          'witch',
          'athena',
          'leonardo',
          'cyclops',
          'zeus',
          'pigs'
        ].includes(id)
      ? [1, 0.8, 1, 0.9, 1.08, 1.23, 0.78, 0.86, 1]
      : [1, 0.92, 1, 0.9, 1.18, 0.92, 1, 1, 1]
  const keys = poses.map((q, i) => [round(clip.keys[i][0] * hold[i]), i === 0 || i === 8 ? {} : pose(q)])
  return {
    still: 4,
    keys,
    render(p, i) {
      if (i === 0 || i === 8) return paint({})
      const parts = paint({ ...p, phase: i })
      finish(id, parts, p, i, rig, palette, src)
      return parts
    }
  }
}

function finish(id, parts, p, i, rig, palette, src) {
  const hand = parts['Hand and weapon'],
    fx = parts.Accents,
    under = parts.Underpainting
  const { x, y, a, gx, gy } = p
  const angle = (a * PI) / 180
  const warp = (u, v) => [
    x + gx + rig.arm.x + round((u - rig.arm.x) * cos(angle) - (v - rig.arm.y) * sin(angle)),
    y + gy + rig.arm.y + round((u - rig.arm.x) * sin(angle) + (v - rig.arm.y) * cos(angle))
  ]
  const index = (u, v) => (v + 24) * W + u + 24
  function dot(layer, u, v, c) {
    if (u >= -23 && u <= 86 && v >= -23 && v <= 71) layer[index(u, v)] = c
  }
  function line(layer, u, v, h, k, c) {
    const n = Math.max(1, Math.abs(h - u), Math.abs(k - v))
    for (let j = 0; j <= n; j++) dot(layer, u + round(((h - u) * j) / n), v + round(((k - v) * j) / n), c)
  }
  function brush(layer, u, v, r, c) {
    for (let j = -r; j <= r; j++) {
      const w = round(Math.sqrt(r * r - j * j))
      line(layer, u - w, v + j, u + w, v + j, c)
    }
  }
  function links(layer, pts, inks, r = 2) {
    for (let j = 0; j < inks.length; j++) {
      const width = Math.max(0, r - j)
      for (let k = 2; k < pts.length; k += 2) {
        const u = pts[k - 2],
          v = pts[k - 1],
          h = pts[k],
          t = pts[k + 1]
        const n = Math.max(1, Math.abs(h - u), Math.abs(t - v))
        for (let m = 0; m <= n; m++)
          brush(
            layer,
            u + round(((h - u) * m) / n),
            v + round(((t - v) * m) / n) - (j === 2 ? 1 : 0),
            width,
            inks[j]
          )
      }
    }
  }
  function erase(layer, test) {
    layer.forEach((c, k) => {
      if (c >= 0 && test((k % W) - 24, Math.floor(k / W) - 24, c)) layer[k] = -1
    })
  }
  function sprite(layer, u, v, rows) {
    rows.forEach((r, j) =>
      [...r].forEach((c, k) => {
        if (c !== ' ') dot(layer, u + k, v + j, parseInt(c, 16))
      })
    )
  }
  const body = parts['Head, neck and chest']
  const [tipX, tipY] = warp(rig.arm.u, rig.arm.v)
  const tones = palette
    .map((c, i) => [i, (c >>> 24) * 0.3 + ((c >> 16) & 255) * 0.55 + ((c >> 8) & 255) * 0.15])
    .sort((a, b) => b[1] - a[1])
  const light = tones[0][0],
    shade = tones[2][0],
    ink = tones.at(-1)[0]
  if (['arthur', 'beowulf', 'spartacus'].includes(id) && [4, 5].includes(i)) {
    for (let d = 0; d < (i === 4 ? 15 : 9); d++)
      dot(fx, tipX + 2 - round((d * d) / 56), tipY - d, d < 5 ? light : shade)
  }
  const strike = i === 4 || i === 5
  if (id === 'beowulf') {
    const cut = { 2: [36, 12], 4: [54, 22], 5: [55, 28], 7: [40, 16] }[i]
    if (cut) line(hand, cut[0] + x, cut[1] + y, cut[0] + x + Number(strike), cut[1] + y + Number(!strike), -1)
  }
  if (id === 'horseman' && i === 2) line(parts['Trailing detail'], x + 1, y + 43, x + 2, y + 43, -1)
  if (id === 'spartacus' && i === 4) line(parts['Trailing detail'], x + 20, y + 11, x + 20, y + 16, 2)
  if (id === 'zeus' && i === 2) line(hand, x + 41, y, x + 35, y + 3, 9)
  if (id === 'ares') {
    erase(body, (u, v) => {
      u -= x
      v -= y
      return v >= 31 && u <= (v < 41 ? 20 : v < 49 ? 17 : 13)
    })

    // Iron guard and blade swing in front of the round shield.
    const [el, ey, h, k, dx, dy] = [
      [],
      [13, 35, 4, 36, -12, 10],
      [11, 29, 7, 18, -9, -14],
      [21, 22, 25, 14, 5, -16],
      [34, 35, 49, 34, 19, 1],
      [31, 40, 45, 46, 16, 10],
      [23, 40, 32, 47, 15, 8],
      [14, 39, 14, 48, -7, 14]
    ][i]
    const X = x + h,
      Y = y + k
    links(hand, [x + 22, y + 34, x + el, y + ey, X, Y], [0, 5, 9], 3)
    brush(hand, x + el, y + ey, 3, 0)
    brush(hand, x + el, y + ey, 2, 7)
    links(hand, [X, Y, X + dx, Y + dy], [0, 4, 12], 2)
    line(hand, X + dx, Y + dy, X + dx + Math.sign(dx), Y + dy + Math.sign(dy), 0)
    const A = X + round(dx * 0.2),
      B = Y + round(dy * 0.2),
      U = round(-dy * 0.23),
      V = round(dx * 0.23)
    links(hand, [A - U, B - V, A + U, B + V], [0, 10], 1)
    brush(hand, X, Y, 3, 0)
    brush(hand, X, Y, 2, 9)
    line(hand, X - 1, Y - 1, X + 1, Y - 1, 11)
  }
  if (id === 'wukong' || id === 'achilles') {
    const monkey = id === 'wukong'
    const [u, v] = monkey ? warp(39, 45) : warp(49, 36)
    const [t, h] = monkey ? warp(57, 18) : warp(58, 23)
    links(under, [u, v, t, h], monkey ? [0, 8] : [3, 7], 1)
  }
  function ray(u, v, h, k, c = light) {
    line(fx, u, v, h, k, c)
    line(fx, u, v + 1, h, k + 1, shade)
  }

  if (id === 'holmes' && strike) {
    const [u, v] = warp(54, 19)
    ray(u + 3, v, 85, v + (i === 4 ? -5 : 4))
    line(fx, u, v - 6, u, v + 5, light)
  }
  if (id === 'houdini' && strike) {
    for (let j = 0; j < 3; j++) line(fx, 42 + j * 4, 20 - j * 2, 42 + j * 5, 17 - j * 3, light)
  }
  if (id === 'alice' && strike) {
    const u = i === 4 ? 70 : 79,
      v = tipY
    for (let n = -6; n <= 6; n++) {
      const d = round(Math.sqrt(36 - n * n))
      dot(fx, u + d, v + n, light)
      dot(fx, u - d, v + n, light)
    }
    line(fx, u, v - 4, u, v + 4, shade)
  }
  if (id === 'tesla' && strike) {
    const [u, v] = warp(44, 15)
    const bolt = (s, t, h, k) => {
      const m = round((s + h) / 2)
      ray(s, t, m + 3, t - 5)
      ray(m + 3, t - 5, m - 2, k + 3)
      ray(m - 2, k + 3, h, k)
    }
    bolt(u, v, 86, i === 4 ? 21 : 33)
    bolt(u, v, 78, i === 4 ? 8 : 14)
  }
  if (id === 'david' && i >= 4 && i <= 6) {
    erase(hand, (u, v) => v < y + 17 || u > x + 19)
    const [u, v] = warp(12, 15)
    links(hand, [x + 17, y + 28, x + 12, y + 21, u, v], [0, 7, 9], 2)
    const h = i === 4 ? 55 : i === 5 ? 51 : 38,
      k = i === 4 ? 10 : i === 5 ? 16 : 5
    line(hand, u, v, h, k, 0)
    line(hand, u, v + 1, h, k + 1, 7)
    line(hand, u, v, u + 16, v - 5, 0)
    line(hand, u + 16, v - 5, u + 31, v - 4, 7)
    if (strike) {
      const z = i === 4 ? 63 : 81
      brush(hand, z, 10, 3, 0)
      brush(hand, z, 10, 2, 6)
      dot(hand, z, 9, light)
    }
  }
  if (id === 'napoleon' || id === 'nemo') {
    const admiral = id === 'nemo'
    const [u, v] = admiral ? [16 + x, 27 + y] : [41 + x, 31 + y]
    const [dx, dy] = [[], [4, 3], [6, -6], [13, -10], [23, -3], [22, 2], [14, 5], [5, 4]][i]
    if (admiral) {
      erase(body, (a, b) => b - y >= 28 && b - y <= 41 && a - x < (b - y < 34 ? 21 : 25))
      erase(parts['Trailing detail'], (a, b) => b - y <= 41 && a - x < 24)
      links(under, [x + 23, y + 27, x + 23, y + 40], [1, 3], 3)
    }
    links(hand, [u, v, u + 8, v + 4, u + dx, v + dy], admiral ? [1, 3, 4] : [0, 6, 4], admiral ? 3 : 2)
    if (admiral) line(hand, u + dx - 4, v + dy - 2, u + dx - 3, v + dy + 2, 11)
    const H = u + dx,
      K = v + dy
    brush(hand, H, K, 2, ink)
    brush(hand, H, K, 1, admiral ? 10 : 9)
    line(hand, H, K, H + 4, K - 1, admiral ? 11 : 9)
  }
  if (id === 'lupin' && strike) {
    sprite(hand, tipX - 3, tipY - 5, ['  0000 ', ' 085550', '058c850', ' 02220 ', '  050  ', '   0   '])
    ray(tipX + 3, tipY - 3, 84, tipY - 6)
  }
  if (id === 'jekyll' && strike) {
    for (let j = 2; j < 20; j++) {
      const u = tipX + j,
        v = tipY + round((j * (j - 9)) / 14)
      brush(fx, u, v, 1, light)
      if (j % 4 === 1) dot(fx, u - 4, v + 5, shade)
    }
  }
  if (id === 'einstein' && strike) {
    const h = i === 4 ? 67 : 78
    for (let j = 0; j < 3; j++)
      for (let d = 0; d < 36; d++) {
        const t = (d * PI) / 18,
          b = (j * PI) / 3
        dot(
          fx,
          h + round(8 * cos(t) * cos(b) - 3 * sin(t) * sin(b)),
          tipY + round(8 * cos(t) * sin(b) + 3 * sin(t) * cos(b)),
          j === 1 ? shade : light
        )
      }
    brush(fx, h, tipY, 2, light)
  }
  function ring(u, v, rx, ry, c = light) {
    for (let n = 0; n < 96; n++)
      dot(fx, u + round(rx * cos((n * PI) / 48)), v + round(ry * sin((n * PI) / 48)), c)
  }
  if (id === 'helsing' && strike) {
    const [u, v] = warp(53, 7)
    for (let n = 0; n < 8; n++) {
      const b = (PI / 4) * n,
        r = i === 4 ? 14 : 18
      line(fx, u + round(8 * cos(b)), v + round(8 * sin(b)), u + round(r * cos(b)), v + round(r * sin(b)), light)
    }
  }
  if (id === 'heimdall' && strike) {
    for (let j = 0; j < 3; j++) ring(tipX + 8 + j * 7 + (i - 4) * 6, tipY - 4 - j * 2, 2 + j, 5 + j * 3)
  }
  if (id === 'genghis' && i <= 6) {
    const h = 56 + x + gx,
      k = 39 + y + gy
    hand.fill(-1)
    // The original draw hand hangs against the lamellar coat. Carry
    // the neighboring plates across that area when the elbow lifts.
    for (let b = 34; b < 51; b++) {
      const start = b < 40 ? 18 : 20
      for (let a = start; a <= 28; a++) {
        const c = src[b * 64 + 29 + ((a - start) % 7)]
        if (c >= 0) dot(body, x + a, y + b, c)
      }
    }
    links(hand, [x + 41, y + 34, h - 1, k], [0, 3, 6], 3)
    const bow = [h - 3, k - 21, h + 2, k - 16, h + 4, k - 8, h, k, h + 4, k + 8, h + 2, k + 16, h - 3, k + 21]
    links(hand, bow, [0, 6], 1)
    const n = [0, 15, 21, 25, 3, 3, 3][i]
    line(hand, h - 3, k - 21, h - n, k, 2)
    line(hand, h - 3, k + 21, h - n, k, 2)
    const X = x + 21
    const anchor = i > 3 ? x + 33 : Math.min(x + 35, h - n - 2)
    links(hand, [X, y + 32, X - 4, y + 28, anchor, k], [0, 3, 6], 3)
    line(hand, anchor - 5, k - 2, anchor - 4, k + 3, 0)
    line(hand, anchor - 4, k - 2, anchor - 3, k + 3, 10)
    brush(hand, anchor, k, 2, 8)
    line(hand, anchor - 1, k, anchor + 1, k, 9)
    brush(hand, h, k, 3, 0)
    brush(hand, h, k, 2, 8)
    if (i <= 5) {
      const t = i < 4 ? h - n + 31 : i === 4 ? 77 : 86
      const tail = i < 4 ? h - n : t - 18
      line(hand, tail, k - 2, t, k - 2, 0)
      line(hand, tail, k - 1, t, k - 1, 7)
      line(hand, t - 3, k - 3, t, k - 2, 0)
      line(hand, t - 3, k, t, k - 2, 0)
    }
  }
  if (id === 'ahab') {
    erase(body, (a, b) => {
      a -= x
      b -= y
      return (b <= 19 && a > 40 && a < 57) || (b >= 20 && b <= 50 && Math.abs(a - (54 - 0.79 * b)) < 3 && b < 34)
    })
    erase(body, (a, b) => {
      a -= x
      b -= y
      return b >= 34 && b <= 41 && a >= 16 && a <= 27
    })
    links(under, [x + 23, y + 28, x + 22, y + 44], [1, 2], 6)
    links(under, [x + 36, y + 23, x + 27, y + 34], [1, 2, 3], 4)
    line(under, x + 33, y + 24, x + 29, y + 30, 10)
    line(under, x + 20, y + 36, x + 24, y + 42, 1)
    line(under, x + 19, y + 36, x + 22, y + 42, 3)
    for (let v = 41; v <= 50; v++)
      for (let u = 12; u <= 26; u++) {
        const k = index(u + x, v + y)
        if ([4, 5, 7, 8].includes(body[k])) body[k] = 1
      }
    const [u, v, h, k] = [
      [],
      [20, 34, 49, 3],
      [19, 29, 49, 1],
      [28, 26, 66, 8],
      [47, 24, 80, 23],
      [46, 28, 79, 34],
      [34, 32, 67, 22],
      [25, 36, 58, 9]
    ][i]
    links(hand, [x + 21, y + 28, x + (i >= 3 && i <= 6 ? 29 : 16), y + 32, x + u, y + v], [0, 2, 3], 3)
    links(hand, [x + round(u - (h - u) * 0.55), y + round(v - (k - v) * 0.55), x + h, y + k], [0, 7], 1)
    const b = Math.atan2(k - v, h - u)
    for (const d of [-0.48, 0.48]) {
      const t = x + h - round(9 * cos(b + d)),
        l = y + k - round(9 * sin(b + d))
      links(hand, [x + h, y + k, t, l], [0, 6], 1)
      line(hand, x + h, y + k, t, l, 9)
    }
    brush(hand, x + u, y + v, 3, 0)
    brush(hand, x + u, y + v, 2, 8)
    line(hand, x + u - 1, y + v - 1, x + u + 1, y + v - 1, 11)
  }
  if (id === 'aladdin' && strike) {
    for (let j = 0; j < 20; j++) {
      const r = round(3 * sin((j * PI) / 20))
      brush(fx, tipX + j, tipY + round(2 * sin(j * 0.5)) - 3, r, 9)
      brush(fx, tipX + j, tipY + round(2 * sin(j * 0.5)) - 3, Math.max(0, r - 1), light)
    }
  }
  function lift(u, v, h, k, X, Y) {
    // Move the original object, keeping its ink and leaving the grasping hand.
    const back = (a, b) => [
      rig.arm.x + round((a - x - gx - rig.arm.x) * cos(angle) + (b - y - gy - rig.arm.y) * sin(angle)),
      rig.arm.y + round(-(a - x - gx - rig.arm.x) * sin(angle) + (b - y - gy - rig.arm.y) * cos(angle))
    ]
    erase(hand, (a, b) => {
      const [l, t] = back(a, b)
      return l >= u && l <= h && t >= v && t <= k
    })
    for (let a = u; a <= h; a++)
      for (let b = v; b <= k; b++) {
        const c = src[b * 64 + a]
        if (c >= 0) dot(hand, a - u + X, b - v + Y, c)
      }
  }
  if (id === 'odin') {
    for (let v = 40; v <= 59; v++) line(under, x + 51, y + v, x + 57, y + v, 1)
  }
  if (id === 'medusa' && strike) {
    const u = x + 39,
      v = y + 20
    line(fx, u, v, 85, v + (i === 4 ? -3 : 2), 8)
    line(fx, u, v + 1, 84, v + (i === 4 ? -1 : 5), 6)
    brush(fx, u, v, 1, 11)
  }
  if (['dracula', 'monster', 'werewolf'].includes(id) && strike) {
    for (let j = 0; j < 3; j++)
      for (let d = 0; d < 11; d++)
        dot(fx, tipX + 1 + j * 2 - round((d * d) / 36), tipY - d - j, d < 4 ? light : shade)
  }
  if (id === 'zeus' && i >= 4 && i <= 6) {
    hand.fill(-1)
    under.fill(-1)
    erase(body, (a, b) => a - x < 26 && b - y < 18)
    const u = i === 4 ? 49 : i === 5 ? 44 : 26,
      v = i === 4 ? 30 : i === 5 ? 35 : 29
    links(hand, [x + 26, y + 26, x + u - 10, y + v + 3, x + u, y + v], [1, 7, 10], 3)
    brush(hand, x + u, y + v, 4, 1)
    brush(hand, x + u, y + v, 3, 10)
    if (strike) {
      const start = i === 4 ? 58 : 68
      links(hand, [start, 30, start + 10, 24, start + 7, 30, 84, 21], [9, 11], 2)
      line(fx, start, 34, 80, 30, 9)
    }
  }
  if (id === 'merlin' && strike) {
    const u = i === 4 ? 68 : 78,
      v = 22
    brush(fx, u, v, 6, 2)
    brush(fx, u, v, 4, shade)
    brush(fx, u, v, 2, light)
    ray(u - 4, v - 2, u - 11, v - 5)
  }
  if (id === 'midas' && strike) {
    const [u, v] = warp(49, 16)
    for (let j = -2; j <= 2; j++) line(fx, u + 4, v + j, u + (j === 0 ? 14 : 10), v + 4 * j, light)
  }
  if (id === 'ra' && strike) {
    const [u, v] = warp(55, 15)
    const h = i === 4 ? u + 9 : 78
    ring(h, v, 7, 7, ink)
    brush(fx, h, v, 6, shade)
    brush(fx, h, v, 4, light)
  }
  if (id === 'reaper' && i >= 3 && i <= 6) {
    // Foreshorten the crescent as its cutting face turns toward the target.
    parts['Behind figure'].fill(-1)
    under.fill(-1)
    const [u, v, h, k] = [[], [], [], [49, 25, 61, 4], [54, 34, 69, 19], [53, 41, 68, 36], [48, 32, 59, 15]][i]
    links(hand, [x + 30, y + 49, x + u, y + v, x + h, y + k], [1, 7], 2)
    links(hand, [x + 40, y + 34, x + u, y + v], [1, 3, 6], 3)
    brush(hand, x + u, y + v, 3, 1)
    brush(hand, x + u, y + v, 2, 9)
    for (let d = 0; d < 27; d++) {
      const width = d < 10 ? 4 : d < 18 ? 3 : d < 23 ? 2 : 1
      const U = x + h + round(8 * sin((d * PI) / 22)),
        V = y + k + d
      brush(hand, U, V, width, 1)
    }
    for (let d = 0; d < 27; d++) {
      const width = d < 10 ? 4 : d < 18 ? 3 : d < 23 ? 2 : 1
      const U = x + h + round(8 * sin((d * PI) / 22)),
        V = y + k + d
      line(hand, U - width + 1, V, U + width - 1, V, 6)
      line(hand, U - width + 1, V, U, V, 9)
      dot(hand, U - width + 1, V, 11)
    }
  }
  if (id === 'sandman' && strike) {
    for (let n = 1; n <= 22; n++)
      for (let j = -2; j <= 2; j++) {
        if ((n * 5 + j * 7) % 4 < 2)
          dot(fx, tipX + n, tipY + round((n * (n - 12)) / 30 + n * j * 0.23), n % 3 ? shade : light)
      }
  }
  if (id === 'snowqueen' && i >= 4 && i <= 6) {
    lift(50, 7, 62, 18, [0, 0, 0, 0, 63, 73, 66][i], [0, 0, 0, 0, 10, 12, 8][i])
  }
  if (id === 'hades' && i >= 3 && i <= 6) {
    hand.fill(-1)
    links(under, [x + 15, y + 38, x + 20, y + 30], [0, 2, 4], 4)
    const [u, v] = [[], [], [], [22, 16], [49, 33], [47, 40], [31, 28]][i]
    links(hand, [x + 20, y + 30, x + round((20 + u) / 2), y + 36, x + u, y + v], [0, 5, 7], 3)
    for (let a = 3; a < 18; a++)
      for (let b = 15; b <= 28; b++) {
        const c = src[b * 64 + a]
        if (c >= 0) dot(hand, x + u + a - 10, y + v + b - 27, c)
      }
    if (strike) ray(x + u + 7, y + v - 6, 85, y + v - 3)
  }
  if (id === 'athena' && i >= 4 && i <= 6) {
    const u = [0, 0, 0, 0, 60, 69, 61][i],
      v = i === 5 ? 6 : 8
    const d = i === 5 ? 10 : -10
    lift(44, 10, 60, 24, u, v)
    for (let j = 0; j < 13; j++) {
      const r = round((j * d) / 12)
      line(hand, u + 4 - j, v + 6 + r, u + 5 - j, v + 12 + r - round(j * 0.3), 1)
      line(hand, u + 4 - j, v + 7 + r, u + 4 - j, v + 10 + r - round(j * 0.3), j % 3 ? 3 : 5)
      line(hand, u + 8 + j, v + 6 + r, u + 8 + j, v + 11 + r - round(j * 0.3), 3)
    }
  }
  if (id === 'nightingale') {
    const [u, v] = [[], [0, -1], [0, -3], [5, -7], [12, -11], [15, -8], [8, -4], [2, -1]][i]
    for (let a = 31; a <= 42; a++)
      for (let b = 37; b <= 52; b++) {
        const t = index(a + x, b + y)
        if (body[t] >= 0) body[t] = b < 41 ? 1 : 7
      }
    sprite(body, x + 31, y + 40, [
      '111111111110',
      '222111112111',
      '001000000011',
      '7bb77bbbb77b',
      'bb77bbbbb77b',
      'b77bbbcbb7bb',
      '77bbbccbb77b',
      '7bbbbccbbb77',
      'bbbbcccbbbbb',
      'bbbcccbbbbbb',
      'bbcccbbbbbbb',
      'bcccbbbb7777',
      'cccbbb77744b'
    ])
    links(hand, [x + 29, y + 35, x + 30 + u, y + 37 + v, x + 36 + u, y + 36 + v], [0, 1, 2], 3)
    links(hand, [x + 33 + u, y + 36 + v, x + 36 + u, y + 36 + v], [0, 8, 9], 2)
    for (let a = 31; a <= 42; a++)
      for (let b = 35; b <= 52; b++) {
        const c = src[b * 64 + a]
        if (c >= 0) dot(hand, x + a + u, y + b + v, c)
      }
    if (strike) for (let n = -1; n <= 1; n++) line(fx, x + 43 + u, y + 46 + v, 84, y + 46 + v + 7 * n, 11)
  }
  if (id === 'leonardo' && i >= 4 && i <= 6) {
    const u = i === 5 ? 65 : 55
    lift(39, 20, 59, 29, u, i === 5 ? 10 : 15)
  }
  if (id === 'santa' && i >= 3 && i <= 5) {
    const u = i === 3 ? tipX - 4 : i === 4 ? 65 : 75,
      v = i === 3 ? tipY - 10 : i === 4 ? 23 : 21
    sprite(hand, u, v, [
      '  00 00  ',
      '  09090  ',
      '000000000',
      '0888b8880',
      '0bbbbbbb0',
      '0888b8880',
      '0888b8880',
      '000000000'
    ])
  }
  if (id === 'shere' && i >= 2 && i <= 6) {
    const [u, v] = [[], [], [44, 60], [57, 57], [71, 55], [66, 61], [53, 64]][i]
    erase(parts['Far leg'], (a, b) => a > 34 && b >= 57)
    // Keep the far foreleg down while the nearer paw comes off the ground.
    links(under, [x + 32, y + 52, 36, 64, 39, 68], [0, 5, 6], 4)
    sprite(under, 34, 65, [
      '0000000000',
      '066667aa760',
      '067aaaaaa70',
      '07a7a7a7a70',
      '06a0a0a0a60',
      '07007007070',
      ' 00 00 00 0'
    ])
    const X = x + 37,
      Y = y + 52
    links(hand, [X, Y, x + 43, y + 55, u, v], [0, 8, 11], 5)
    for (let j = 0; j < 3; j++) {
      const H = round(x + 43 + (u - x - 43) * (0.12 + j * 0.25)),
        K = round(y + 55 + (v - y - 55) * (0.12 + j * 0.25))
      line(hand, H - 2, K - 4, H + 1, K, 0)
    }
    for (let a = 42; a <= 58; a++)
      for (let b = 61; b <= 71; b++) {
        const c = src[b * 64 + a]
        if (c >= 0) dot(hand, u + a - 50, v + b - 65, c)
      }
  }
  if (id === 'cheshire' && i >= 3 && i <= 6) {
    const u = [0, 0, 0, 55, 69, 65, 55][i],
      v = [0, 0, 0, 56, 52, 62, 65][i]
    erase(parts['Far leg'], (a, b) => a > 37 && b > 63)
    links(under, [x + 34, y + 61, u, v], [0, 6, 9], 4)
    for (let j = 0; j < 3; j++) {
      const A = u - 7 - 5 * j,
        B = v + round(((61 - v) * (7 + 5 * j)) / (u - x - 34))
      line(under, A - 2, B - 2, A, B + 2, 0)
    }
    for (let j = -1; j <= 1; j++) {
      brush(hand, u, v + 3 * j, 2, ink)
      brush(hand, u, v + 3 * j, 1, light)
      line(hand, u + 2, v + 3 * j, u + 5, v + 3 * j - 1, light)
    }
  }
  if (id === 'mummy' && i >= 3 && i <= 6) {
    const h = i === 4 ? 82 : i === 5 ? 77 : 62
    for (let j = 0; j <= h - tipX; j++) {
      const v = tipY + round(2 * sin(j * 0.34))
      line(hand, tipX + j, v, tipX + j, v + 2, ink)
      dot(hand, tipX + j, v + 1, light)
    }
  }
  if (id === 'cyclops' && i >= 4 && i <= 6) {
    // Lift the rock clear of the curls and throw it with both palms.
    hand.fill(-1)
    for (const layer of [parts['Trailing detail'], body, under]) {
      erase(layer, (u, v) => v - y < 30 && (u - x < 23 || u - x >= 49))
    }
    const H = i === 4 ? 34 : i === 5 ? 39 : 24,
      K = i === 4 ? -7 : i === 5 ? -13 : -5
    const U = i === 4 ? 36 : i === 5 ? 43 : 27,
      V = i === 4 ? 9 : i === 5 ? 13 : 11
    links(under, [x + 48, y + 32, x + 60, y + 25, 66, V], [1, 8, 11], 4)
    links(hand, [x + 20, y + 31, x + 21, y + 23, U, V], [1, 8, 11], 4)
    for (const [u, v] of [
      [U, V],
      [66, V]
    ]) {
      sprite(hand, u - 4, v - 3, ['  11 11  ', ' 1bb1bb1 ', '1bb7bbb71', '1bbab7bb1', ' 17bbb71 ', '  8bbb8  '])
    }
    for (let b = 5; b <= 16; b++) {
      const d = b > 13 ? b - 13 : 0
      line(hand, H + 2 + d, K + b, H + 45 - d, K + b, 1)
      line(hand, H + 3 + d, K + b, H + 44 - d, K + b, 2)
    }
    for (let a = 13; a <= 60; a++)
      for (let b = 0; b <= 17; b++) {
        const c = src[b * 64 + a]
        if ([1, 2, 5, 9, 12].includes(c) && a <= 58 && !(a < 21 && b > 6) && !(a > 55 && b > 8))
          dot(hand, H + a - 13, K + b, c)
      }
  }
  if ((id === 'alexander' || id === 'pegasus') && strike) {
    const winged = id === 'pegasus'
    const fore = parts['Secondary motion']
    fore.fill(-1)
    const coat = winged ? [0, 7, 10] : [0, 5, 1]
    const foot = winged ? [0, 2] : [0, 6]
    const X = x + (winged ? 44 : 41),
      Y = y + (winged ? 36 : 42)
    const d = i === 4 ? -7 : 10
    for (let side = 1; side >= 0; side--) {
      const u = X + 25 - 4 * side,
        v = Y + d + 8 * side
      const colors = side && winged ? [0, 5, 7] : coat
      links(fore, [X, Y + side * 3, X + 11, Y - 6 + side * 8, u, v], colors, 3)
      links(fore, [u - 1, v, u + 3, v + 1], foot, 2)
    }
    links(under, [X - 4, Y + 1, X + 3, Y - 2], coat, 6)
  }
  if (id === 'loki' && (i === 4 || i === 6)) {
    const [u, v] = i === 4 ? [69, 33] : [67, 29]
    line(hand, x + u, y + v, x + u - 2, y + v - 3, 6)
  }
  if (id === 'horseman' && i >= 4 && i <= 6) {
    lift(44, 4, 63, 17, i === 4 ? 59 : i === 5 ? 67 : 57, i === 4 ? 7 : i === 5 ? 3 : 6)
    links(hand, [x + 41, y + 23, x + 52, y + 20, x + 58, y + 18], [0, 2, 4], 2)
    sprite(hand, x + 55, y + 15, ['  111  ', ' 1941  ', '119941 ', ' 149941', '  1111 '])
  }
  if (id === 'mermaid' && strike) {
    for (let j = 0; j < 3; j++) ring(74 + j * 4, tipY + j * 5, 2 + j, 2 + j)
  }
  if (id === 'pigs' && strike) {
    sprite(hand, i === 4 ? 63 : 74, i === 4 ? 31 : 28, [
      ' 0000000000',
      '05555555550',
      '07777777770',
      '06666666440',
      '0444444440 ',
      '0000000000 '
    ])
  }
  if (id === 'suntzu') {
    const [u, v] = [[], [37, 33], [39, 26], [46, 22], [61, 27], [60, 32], [52, 36], [42, 36]][i]
    links(hand, [x + 27, y + 31, x + 36, y + 37, u + x, v + y], [ink, 2, 5], 3)
    const s = round((u + 36) / 2),
      t = round((v + 37) / 2)
    line(hand, x + 36, y + 37, x + s, y + t, 6)
    line(hand, x + u - 4, y + v - 2, x + u - 2, y + v + 3, 9)
    line(hand, x + u - 6, y + v - 2, x + u - 4, y + v + 3, 3)
    brush(hand, u + x, v + y, 2, ink)
    brush(hand, u + x, v + y, 1, light)
    line(hand, u + x, v + y, u + x + 5, v + y - 1, light)
  }
  if (id === 'tinker') {
    // Remove the hammer held over the brow before drawing it at the new key.
    erase(body, (a, b) => a - x >= 38 && b - y <= 24)
    const [u, v] = [[], [44, 21], [45, 16], [51, 22], [54, 31], [54, 33], [48, 24], [43, 22]][i]
    links(
      strike ? hand : under,
      [x + 33, y + 36, x + 39, y + (strike ? 39 : 32), x + u - 4, y + v + 2],
      [0, 7, 10],
      2
    )
    links(strike ? hand : under, [x + u - 6, y + v + 6, x + u, y + v], [0, 4], 1)
    sprite(hand, x + u - 3, y + v - 3, ['  0000 ', ' 036c60', ' 036660', '  03330', '   000 '])
    if (strike) for (let j = -1; j <= 1; j++) line(fx, x + u + 2, y + v + j * 2, x + u + 10, y + v + j * 7, light)
  }
  if (id === 'buddha' && strike) {
    for (let j = 0; j < 2; j++) ring(65 + (i - 4) * 7 + j * 6, tipY + 3, 4 + j, 10 + j * 4 + (i - 4) * 3)
  }
  if (id === 'witch' && i >= 3 && i <= 6) {
    const u = [0, 0, 0, 55, 64, 73, 62][i],
      v = [0, 0, 0, 21, 16, 13, 19][i]
    lift(50, 30, 62, 38, u, v)
    erase(hand, (a, b) => a - x <= 52 && b - y >= 36)
    erase(body, (a, b) => a - x >= 48 && a - x <= 52 && b - y >= 35 && b - y <= 38)
    links(hand, [u + 4, v + 5, u + 7, v + 2, u + 11, v + 3], [0, 2], 1)
    dot(hand, u + 8, v + 2, 10)
    for (let j = 0; j < 10; j++) {
      const t = i === 5 ? j : -j
      line(hand, u + 5 - j, v + 4 + t, u + 6 - j, v + 8 + t, 0)
      line(hand, u + 4 - j, v + 5 + t, u + 4 - j, v + 7 + t, j % 2 ? 1 : 2)
    }
  }
  if (id === 'toothfairy' && strike) {
    const u = i === 4 ? 67 : 77,
      v = tipY
    for (let j = -1; j <= 1; j++) {
      const h = u - Math.abs(j) * 5
      line(fx, h - 3, v + j * 6, h + 3, v + j * 6, light)
      line(fx, h, v + j * 6 - 3, h, v + j * 6 + 3, light)
      dot(fx, h + 5, v + j * 6 + 2, shade)
    }
  }
  if (id === 'frost' && strike) {
    for (let j = 0; j < 18; j++) {
      const u = tipX - round((j * j) / 49),
        v = tipY - j
      line(fx, u, v, u + 1, v, light)
      if (j % 5 === 1) line(fx, u + 1, v, u + 4, v + 3, shade)
    }
  }
  if (id === 'genie' && i >= 2 && i <= 6) {
    const [u, v] = [[], [], [41, 17], [48, 15], [62, 22], [60, 28], [49, 31]][i]
    links(hand, [x + 40, y + 24, x + 44, y + 31, x + u, y + v], [2, 0, 3], 4)
    line(hand, x + 44, y + 30, x + u, y + v - 1, 6)
    line(hand, x + 44, y + 31, x + u, y + v, 5)
    line(hand, x + 37, y + 27, x + 43, y + 24, 4)
    line(hand, x + 38, y + 28, x + 44, y + 25, 10)
    line(hand, x + 39, y + 29, x + 45, y + 26, 11)
    sprite(hand, x + u - 2, y + v - 5, [
      '  22 22 ',
      ' 2662662',
      ' 2566532',
      '2256652 ',
      '2666652 ',
      ' 265552 ',
      '  2222  '
    ])
    if (strike)
      for (let j = 0; j < 17; j++) {
        const w = y + v + round(sin(j / 3) * 3)
        brush(fx, x + u + 5 + j, w, 2, 3)
        brush(fx, x + u + 5 + j, w, 1, 6)
      }
  }
}
