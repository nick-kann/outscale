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
  if (id === 'mulan') {
    // The outer edge of the patterned plate shares the moving scarf mask.
    // Move those rows back onto the thigh before the scarf lifts away.
    return {
      ...clip,
      render(p, i) {
        const parts = clip.render(p, i)
        if (!p.wind) return parts
        const cloth = parts['0 cloth'],
          thigh = parts['2 Near leg']
        for (let v = 46; v <= 55; v++) {
          const left = [21, 19, 18, 17, 16, 15, 14, 13, 12, 12][v - 46]
          for (let u = left; u <= 23; u++) {
            const color = src[64 * v + u]
            if (color < 0 || (v >= 54 && u >= 30 - (v - 25) * 0.47)) continue
            const dest = (v + p.y + 24) * W + u + p.x + 24
            const flutter = round((p.wind * (24 - u)) / 20)
            if (cloth[dest + flutter * W] === color) cloth[dest + flutter * W] = -1
            thigh[dest] = color
          }
        }
        if (p.slash) {
          const hem = (45 + p.y + 24) * W + p.x + 20 + 24
          for (const t of [hem, hem + 1, hem + 2, hem + W, hem + W - 1]) if (cloth[t] < 0) thigh[t] = 0
          const knee = (55 + p.y + 24) * W + p.x + 12 + 24
          thigh.set([0, 1, 1, 3], knee - 4)
          thigh.set([0, 0], knee - W - 2)
        }
        return parts
      }
    }
  }
  if (id === 'musashi') {
    // Only the belt ends trail the body. Both sleeve hems follow elbows.
    const torso = makePainter(
      { ...rig, trail: { ...rig.trail, edge: [21, 38, 22, 40, 12, 51] }, arm: { ...rig.arm, seam: () => false } },
      src,
      palette
    )
    return {
      ...clip,
      render(p, i) {
        if (!i || i === 8) return clip.render(p, i)
        const parts = torso(p)
        finish(id, parts, { x: 0, y: 0, gx: 0, gy: 0, ...p }, i, rig, palette, src)
        return parts
      }
    }
  }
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
  // Carry the gold hem with the cloak so its two halves never separate.
  if (id === 'odin')
    custom = { wave: () => [0, 0, 0], arm: { ...rig.arm, limit: [63, 0, 63, 38, 56, 39, 56, 66, 58, 67, 58, 71] } }
  if (id === 'nemo') custom = { trail: { ...rig.trail, seam: (u, v) => v > 42 } }
  if (id === 'ahab') custom = { trail: { ...rig.trail, test: (u, v) => u < 10 && v >= 39 && v <= 60 } }
  if (id === 'ares')
    custom = { trail: { ...rig.trail, test: () => false }, keep: (u, v) => v >= 54 && v <= 62 && u <= 8 }
  if (id === 'bunyan' || id === 'gilgamesh' || id === 'odysseus' || id === 'joan') custom = { tune: null }
  if (id === 'tesla')
    custom = {
      tune: null,
      arm: {
        ...rig.arm,
        edge: [34, 0, 34, 15, 35, 16, 35, 22, 37, 26, 32, 27, 31, 28, 32, 35, 32, 38],
        seam: () => false
      }
    }
  if (id === 'mummy')
    custom = {
      arm: { ...rig.arm, edge: [48, 9, 43, 17, 36, 18, 34, 19, 34, 21, 37, 23], seam: () => false },
      extra: { ...rig.extra, seam: () => false }
    }
  if (Object.keys(custom).length) paint = makePainter({ ...rig, ...custom }, src, palette)
  // Free the buried half of the spear from the leg before the knee bends.
  const rest = paint
  if (id === 'achilles') {
    const cut = src.slice()
    for (let v = 56; v <= 66; v++) {
      const u = 83 - v
      cut.fill(-1, v * 64 + u, v * 64 + u + (v === 59 ? 3 : 2))
    }
    for (let v = 44; v <= 45; v++) cut.fill(-1, v * 64 + 42, v * 64 + 45)
    paint = makePainter(rig, cut, palette)
  }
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
      if (i === 0 || i === 8) return rest({})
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
          brush(layer, u + round(((h - u) * m) / n), v + round(((t - v) * m) / n) - (j === 2 ? 1 : 0), width, inks[j])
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
  // Paint the cross sections of a bent limb in its own coordinates.
  // Sample the length only. The outline, knuckle shadows and folds retain
  // their drawn thickness when the hand travels through a short arc.
  function panel(layer, A, B, rows) {
    const [u, v] = A,
      [h, k] = B
    const len = Math.hypot(h - u, k - v)
    if (!len) return
    const c = (h - u) / len,
      s = (k - v) / len
    const r = rows.length >> 1,
      width = rows[0].length
    for (let b = Math.min(v, k) - r - 1; b <= Math.max(v, k) + r + 1; b++)
      for (let a = Math.min(u, h) - r - 1; a <= Math.max(u, h) + r + 1; a++) {
        const along = (a - u) * c + (b - v) * s
        if (along < -0.6 || along > len + 0.6) continue
        const row = round((b - v) * c - (a - u) * s) + r
        const col = Math.max(0, Math.min(width - 1, round((along * (width - 1)) / len)))
        const tone = rows[row]?.[col]
        if (tone && tone !== ' ') dot(layer, a, b, parseInt(tone, 16))
      }
  }
  // Keep small features pixel-perfect by cutting each row between its
  // left and right edges, then aligning source (a, b) with (u, v).
  function patch(layer, u, v, a, b, ranges) {
    ranges.forEach(([left, right], j) => {
      for (let z = left; z <= right; z++) {
        const tone = src[(b + j) * 64 + z]
        if (tone >= 0) dot(layer, u + z - a, v + j, tone)
      }
    })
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
  if (id === 'musashi') {
    // Bring both hands above the brow, drive the guard through the cut,
    // then let the wrists sink below the belt before the blade rises.
    // Grip centre, blade angle, near shoulder, near and far elbows.
    const [u, v, deg, sx, sy, ex, ey, fxArm, fyArm] = [
      [],
      [35, 29, -71, 23, 24, 25, 34, 42, 32],
      [32, 6, -146, 23, 21, 21, 10, 41, 16],
      [45, 15, -74, 26, 23, 36, 24, 44, 23],
      [46, 28, 9, 27, 24, 35, 30, 40, 24],
      [43, 41, 43, 26, 26, 32, 35, 42, 33],
      [40, 44, 13, 25, 26, 29, 36, 39, 36],
      [35, 42, -26, 23, 24, 25, 35, 36, 34]
    ][i]
    const c = cos((deg * PI) / 180),
      s = sin((deg * PI) / 180)
    const grip = (length, offset = 0) => [
      x + u + round(length * c - offset * s),
      y + v + round(length * s + offset * c)
    ]
    const rear = grip(-3),
      lead = grip(3)
    const far = parts['Secondary motion']
    hand.fill(-1)
    fx.fill(-1)
    erase(body, (a, b) => b - y >= 22 && b - y <= 44 && (b - y <= 37 || a - x >= 22))
    // Crossed lapels and tied sash uncovered by the lifted arms.
    sprite(body, x + 18, y + 22, [
      '03333002345a5830',
      '3333330103ba28031',
      '3000033003b0b22330',
      '200100210304b12310',
      '00033202010ab32030',
      ' 0303331000b232010',
      ' 020333330bb10010',
      '  30333333223030',
      '  00333033301030',
      '  03100333320130',
      '   0331033023030',
      '   0333000233300',
      '   0033333331000',
      '   0103303110300',
      '    003003303300',
      '    000000000000',
      '    58bbbaa88850',
      '    5b8200055580',
      '    58288aaabbb80',
      '    bbba80055550',
      '    033021003330',
      '    0003030201330',
      '    02033038230330'
    ])
    function arm(layer, A, E, H) {
      links(layer, [...A, ...E], [0, 3], 5)
      panel(layer, A, E, [
        '000000000000',
        '331132330000',
        '333203031333',
        '333300230033',
        '003300333001',
        '210304333310',
        '020103300033',
        '333100033331',
        '033330033333',
        '003331120000',
        '000000000000'
      ])
      sprite(layer, A[0] - 4, A[1] - 4, [
        '  00000 ',
        ' 0311323',
        '03332030',
        '03333002',
        '33333301',
        '30000330',
        '20010021',
        ' 0033202',
        '  030333'
      ])
      links(layer, [...E, ...H], [0, 5, 10], 3)
      panel(layer, E, H, [
        '0000000000',
        '05aaaaa850',
        '0aaaabaaa5',
        '5aaa8aaaab',
        '5aabaaa88a',
        '058a8555a5',
        '0000000000'
      ])
      panel(layer, A, E, [
        '            ',
        '          0b',
        '          4b',
        '          3b',
        '          30',
        '          3b',
        '          3b',
        '          4b',
        '          05',
        '          00',
        '            '
      ])
    }
    arm(far, [x + 32, y + 25], [x + fxArm, y + fyArm], lead)
    arm(hand, [x + sx, y + sy], [x + ex, y + ey], rear)
    // A shallow curve in sword space. Ink the cutting edge last as a
    // connected path so the pale line survives even the steepest turn.
    const edge = (j, d) => grip(j + 6, d - (j * j) / 164)
    for (const [d, tone] of [
      [-1, 0],
      [0, 6],
      [1, 12]
    ]) {
      for (let j = 0; j < (d === 1 ? 28 : 29); j++) line(hand, ...edge(j, d), ...edge(j + 1, d), tone)
    }
    links(hand, [...grip(-7), ...grip(6)], [0, 5], 1)
    links(hand, [...grip(7, -3), ...grip(7, 3)], [0, 9], 1)
    for (const [a, b] of [rear, lead]) {
      sprite(hand, a - 2, b - 2, [' 0550 ', '5abba0', '0a58a0', '058a80', ' 0500 '])
    }
    if (strike) {
      const [a, b] = edge(29, 1)
      for (let j = 1; j <= 15; j++)
        dot(fx, a + round(s * j - (c * j * j) / 65), b - round(c * j + (s * j * j) / 65), j < 6 ? 7 : 4)
    }
  }
  if (id === 'beowulf') {
    const cut = { 2: [36, 12], 4: [54, 22], 5: [55, 28], 7: [40, 16] }[i]
    if (i >= 4 && i <= 6) {
      // The crook compresses against the bracer. Keep the reflected
      // ochre slivers between the lit biceps and its lower shadow.
      const [a, b] = i === 4 ? [44, 28] : i === 5 ? [42, 31] : [41, 28]
      sprite(hand, a, b, [
        '  7bbb',
        ' 7bbbb7',
        'bbbb8bb7',
        'bbbbbbbb7',
        'b8bbbbbbb7',
        'bbb778bbbb',
        '7774777bbb',
        ' 714787bb8',
        '  0177bbb7',
        '   01787b'
      ])
    }
    if (i === 6) dot(hand, x + 48, y + 20, -1)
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

    // The shield rim drops away from its last stationary pixel during the swing.
    if (i >= 4 && i <= 6) dot(body, x + 46, y + 29, -1)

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
    const E = [x + el, y + ey],
      palm = [X, Y]
    links(hand, [x + 22, y + 34, ...E, ...palm], [0, 5], 3)
    panel(hand, [x + 22, y + 34], E, [
      '0000000000',
      '5999999520',
      '9999999995',
      '9559959999',
      '5995259995',
      '2555112552',
      '0000000000'
    ])
    panel(hand, E, palm, [
      '000000000000',
      '9c205bc02191',
      '990ab7750cc0',
      '550a97751107',
      '250277052c15',
      '511055121109',
      '000000000000'
    ])
    sprite(hand, E[0] - 2, E[1] - 2, [' 9995', '95995', '99525', '55512', ' 212 '])
    panel(
      hand,
      palm,
      [X + dx, Y + dy],
      ['000000000000  ', '004ccccccccc00', '0044444c4444c0', '0044444444400 ', '00000000000   ']
    )
    const A = X + round(dx * 0.2),
      B = Y + round(dy * 0.2),
      U = round(-dy * 0.23),
      V = round(dx * 0.23)
    links(hand, [A - U, B - V, A + U, B + V], [0, 10], 1)
    line(hand, A - U, B - V, A, B, 11)
    sprite(hand, X - 3, Y - 3, ['  0000 ', ' 299950', '0999590', '1599590', ' 519700', ' 02050 ', '  00   '])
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
  if (id === 'achilles') {
    const [u, v] = warp(49, 36),
      [h, k] = warp(18, 66)
    line(parts['Behind figure'], u, v, h, k, 4)
    line(parts['Behind figure'], u, v + 1, h, k + 1, 6)
  }
  if (id === 'tesla') {
    const [u, v] = warp(32, 35)
    links(under, [x + 28, y + 35, u, v], [0, 1], 2)
    sprite(under, u - 5, v - 2, [' 01220', '122330', '113220', ' 01110'])
  }
  if (id === 'mummy') {
    const [u, v] = warp(35, 20)
    links(under, [x + 33, y + 19, u, v], [2, 8], 2)
    sprite(under, x + 33, y + 18, ['225852', '89a982', '225925', '  282'])
    if (strike) sprite(under, x + 37, y + 19, [' 2822', '8a852', '92a82', '2552 '])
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
    links(hand, [x + 17, y + 28, x + 12, y + 21, u, v], [0, 5], 2)
    panel(hand, [x + 17, y + 28], [x + 12, y + 21], ['00000000', '54433246', '99999995', '99999999', '00669220'])
    panel(hand, [x + 12, y + 21], [u, v], ['00200000', '56995552', '99999997', '99977795', '02000320'])
    const h = i === 4 ? 55 : i === 5 ? 51 : 38,
      k = i === 4 ? 10 : i === 5 ? 16 : 5
    line(hand, u, v, h, k, 0)
    line(hand, u, v + 1, h, k + 1, 7)
    line(hand, u, v, u + 16, v - 5, 0)
    line(hand, u + 16, v - 5, u + 31, v - 4, 7)
    patch(hand, u, v, 13, 13, [
      [12, 17],
      [11, 17],
      [11, 16],
      [11, 16],
      [11, 15]
    ])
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
    const H = u + dx,
      K = v + dy,
      E = [u + 8, v + 4]
    links(hand, [u, v, ...E, H, K], admiral ? [1, 3] : [0, 4], 3)
    if (admiral) {
      panel(hand, [u, v], E, [
        '111111111',
        '133313331',
        '333333331',
        '330333133',
        '333111113',
        '113311133',
        '111111111'
      ])
      panel(
        hand,
        E,
        [H, K],
        ['111111111111', '3314317b3611', '334435b56b31', '313315b77b3b', '31111685b3bb', '111116193bb3', '111111111111']
      )
      sprite(hand, E[0] - 3, E[1] - 2, ['413333', '341134', '334443', '133331', ' 11111'])
      sprite(hand, H - 7, K - 4, [
        ' 1551  ',
        '175b31 ',
        '5b56b31',
        'b77b3b5',
        '85b3bb0',
        '193bb31',
        '1655b33',
        ' 13611 ',
        '  11   '
      ])
      sprite(hand, H - 2, K - 3, [
        '  651    ',
        ' 7aaa1551',
        '1aaaaaaa1',
        '9aaaa111 ',
        'aaaa61   ',
        ' 8891    ',
        '  61     '
      ])
    } else {
      panel(hand, [u, v], E, ['00000000', '04666552', '46566554', '66666424', '66652001', '66442004', '00000000'])
      panel(
        hand,
        E,
        [H, K],
        ['000000000000', '456652404660', '666524666654', '661046666264', '514666641666', '246664224454', '000000000000']
      )
      sprite(hand, E[0] - 2, E[1] - 2, [' 5666', '46665', '26666', '02244', ' 0000'])
      sprite(hand, H - 2, K - 3, [' 00000   ', '049990000', '449999999', '204990000', '409990   ', ' 0000    '])
    }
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
    for (let n = 0; n < 96; n++) dot(fx, u + round(rx * cos((n * PI) / 48)), v + round(ry * sin((n * PI) / 48)), c)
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
    links(hand, [x + 41, y + 34, h - 1, k], [0, 3], 3)
    panel(
      hand,
      [x + 41, y + 34],
      [h - 1, k],
      [
        '000000000000000',
        '55aaa9221079a61',
        '1aaa99123387770',
        'aaa960136747718',
        '996233176477179',
        '881231081347371',
        '011000000000000'
      ]
    )
    // The bow flexes on both sides of the grip. Follow the recurved
    // wood with separate highlights on its tips and inner limbs.
    for (const side of [-1, 1]) {
      const V = (d) => k + side * d
      links(hand, [h - 3, V(21), h + 1, V(18), h + 2, V(13), h + 4, V(8), h + 3, V(5), h, k], [0, 4], 1)
      line(hand, h - 2, V(21), h + 1, V(18), 7)
      line(hand, h + 2, V(14), h + 3, V(11), 6)
      line(hand, h + 4, V(9), h + 3, V(6), 7)
      line(hand, h + 3, V(5), h + 1, V(3), 6)
      dot(hand, h + 3, V(6), 8)
      dot(hand, h - 3, V(21), 1)
    }
    const n = [0, 15, 21, 25, 3, 3, 3][i]
    line(hand, h - 3, k - 21, h - n, k, 2)
    line(hand, h - 3, k + 21, h - n, k, 2)
    const X = x + 21
    const anchor = i > 3 ? x + 33 : Math.min(x + 35, h - n - 2)
    links(hand, [X, y + 32, X - 4, y + 28, anchor, k], [0, 3], 4)
    panel(
      hand,
      [X - 4, y + 28],
      [anchor, k],
      [
        '0000000000000000',
        '16aaaaa8201079a6',
        '8aaaaaaa33123388',
        'aaa8668a91367477',
        'a820110881747717',
        '8811336311082878',
        '3801337301108717',
        '0201132100138673',
        '0000000000000000'
      ]
    )
    sprite(hand, X - 6, y + 25, [
      ' 16aaaaa8',
      '08aaaaaaa',
      '8aaa8668a',
      '9a8201108',
      '881133631',
      '380133730',
      '020113210',
      ' 00110000'
    ])
    for (const u of [anchor, h]) {
      sprite(hand, u - 3, k - 3, ['1880110', '9383800', '7067770', '2868801', '6468731', '038760 ', ' 1060  '])
    }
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
    const E = [x + (i >= 3 && i <= 6 ? 29 : 16), y + 32],
      H = [x + u, y + v],
      T = [x + h, y + k]
    links(hand, [x + 21, y + 28, ...E, ...H], [0, 2], 3)
    panel(hand, [x + 21, y + 28], E, [
      '0000000000',
      '3312320030',
      '3100003331',
      '3333101003',
      '3100033100',
      '3300002000',
      '0000000000'
    ])
    panel(hand, E, H, [
      '00000000000000',
      '03123200301661',
      '31000033339039',
      '33331010031403',
      '31000331010333',
      '33000020001903',
      '00000000000000'
    ])
    sprite(hand, E[0] - 2, E[1] - 2, [' 3100', '02133', '13232', '31003', ' 2100', '  00 '])
    const shaft = [x + round(u - (h - u) * 0.55), y + round(v - (k - v) * 0.55)]
    links(hand, [...shaft, ...T], [0, 5], 1)
    line(hand, ...shaft, ...H, 7)
    panel(hand, H, T, [
      '                                  ',
      '                       000        ',
      '                        0300      ',
      '                         09600    ',
      '                         036c610  ',
      '                   00100039966300 ',
      '000000000000000000036999966c669300',
      '5577545557457554755966c6666666900 ',
      '0000000000000000000100000663300   ',
      '                         3600     ',
      '                        490       ',
      '                       190        ',
      '                       0          '
    ])
    sprite(hand, x + u - 6, y + v - 4, [
      ' 016664',
      '1903339',
      '9140333',
      '070030b',
      ' 0130b7',
      ' 030b7b',
      ' 020bbb',
      '  004b7',
      '    040'
    ])
    patch(hand, x + u, y + v, 23, 38, [
      [22, 24],
      [21, 25],
      [20, 25],
      [20, 25],
      [21, 24],
      [21, 24]
    ])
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
      for (let d = 0; d < 11; d++) dot(fx, tipX + 1 + j * 2 - round((d * d) / 36), tipY - d - j, d < 4 ? light : shade)
  }
  if (id === 'zeus' && i >= 4 && i <= 6) {
    hand.fill(-1)
    under.fill(-1)
    erase(body, (a, b) => a - x < 26 && b - y < 18)
    const u = i === 4 ? 49 : i === 5 ? 44 : 26,
      v = i === 4 ? 30 : i === 5 ? 35 : 29
    const E = [x + u - 10, y + v + 3],
      H = [x + u, y + v]
    links(hand, [x + 26, y + 26, ...E, ...H], [1, 7], 4)
    panel(hand, [x + 26, y + 26], E, [
      '11111111111',
      '7757aaaa771',
      '7aaaaaaaa77',
      'aa7aaaaaaa7',
      'aaaa7aaa7aa',
      '7757aa77aa7',
      '15777755777',
      '11577771551',
      '11111111111'
    ])
    panel(hand, E, H, [
      '11111111111',
      '77aa7159971',
      'aaaa7799997',
      'aa7aa799997',
      '77aaa759997',
      '57777717551',
      '11111111111'
    ])
    sprite(hand, E[0] - 3, E[1] - 2, ['7aaaa7', 'a77aaa', '77aaaa', '177aa7', ' 15777', '  1111'])
    sprite(hand, H[0] - 2, H[1] - 4, [
      '  111 11 ',
      ' 1aa71aa1',
      '1a7a7aa51',
      '1aa5a511 ',
      '7a757aa71',
      '157a5511 ',
      ' 1757a71 ',
      '  11111  '
    ])
    if (strike) {
      const start = i === 4 ? 58 : 68
      links(hand, [start, 30, start + 10, 24, start + 7, 30, 84, 21], [9, 11], 2)
      line(fx, start, 34, 80, 30, 9)
    }
  }
  if (id === 'bigfoot' && i >= 4 && i <= 6) {
    // Ridged tufts run from the shoulder into the underside of the fist.
    // Remove the old inner elbow tip left against the ribs.
    for (const layer of [body, under])
      erase(layer, (a, b) => b - y >= 37 && b - y <= 42 && a - x >= (b - y >= 40 ? 43 : 41))
    const [h, k] = i === 4 ? [47, 29] : i === 5 ? [47, 28] : [44, 30]
    sprite(under, h, k, [
      '  2343442242',
      '  234477244232',
      ' 22447743344432',
      '223447743234222',
      '2244423322422',
      ' 24223234422',
      '  22432422',
      '   23222'
    ])
    sprite(hand, h + 4, k + 1, ['   4477', ' 2477744', '344744323', '442232342', '22434422', '  3222'])
  }
  if (id === 'merlin' && i >= 4 && i <= 6) {
    // Give each finger an outlined tip against the flame. Stop the
    // shoulder seam from filling the space between finger and thumb.
    erase(under, (a, b) => a >= x + 41 && b < y + 32)
    const [h, k] = i === 4 ? [48, 21] : i === 5 ? [46, 26] : [44, 23]
    if (i === 5) sprite(hand, h - 4, k + 5, ['  34', '  4b', ' 3ba', '4bba', 'ba94', 'a93 '])
    if (i === 4) sprite(hand, h - 5, k + 6, ['   4b', '  4bb', ' 4bba', '3bba9', 'baa93', 'a9433', '43355'])
    sprite(hand, h, k, [
      '       33333',
      '     38bbba93',
      '   34bb93333',
      '  38ba83333333',
      ' 3bba4433baaa93',
      '4bbaabbba94433',
      'bbbaaa33333',
      'baaa9833a93',
      'aa943aaba3',
      '983 33333',
      '33'
    ])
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
    dot(body, x + 19, y + 9, -1)
    under.fill(-1)
    const [u, v, h, k] = [[], [], [], [49, 25, 61, 4], [54, 34, 69, 19], [53, 41, 68, 36], [48, 32, 59, 15]][i]
    links(hand, [x + 30, y + 49, x + u, y + v, x + h, y + k], [1, 7], 2)
    panel(
      hand,
      [x + 40, y + 34],
      [x + u, y + v],
      ['111111111111', '144411132111', '244441143211', '211144241511', '111112413111', '110111411114', '111111111111']
    )
    patch(hand, x + u, y + v, 53, 26, [
      [50, 55],
      [50, 56],
      [50, 56],
      [50, 56],
      [50, 55],
      [50, 55],
      [51, 54]
    ])
    sprite(hand, x + h - 3, y + k - 2, ['111511', '17a871', '169511', '785431', '188511', '17751 '])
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
      dot(hand, U - width + 1, V, d < 12 ? 11 : d < 21 ? 9 : 6)
      if (d < 8) line(hand, U - 1, V, U + 1, V, d < 4 ? 11 : 9)
      if (d < 6) dot(hand, U + width - 1, V, 9)
      if (d >= 12 && d < 20) dot(hand, U + width - 1, V, 3)
      if (d === 10 || d === 11) dot(hand, U, V, 6)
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
    const E = [x + round((20 + u) / 2), y + 36]
    links(hand, [x + 20, y + 30, ...E, x + u, y + v], [0, 3], 3)
    panel(hand, [x + 20, y + 30], E, [
      '0000000000',
      '3557033551',
      '5503557750',
      '1250175503',
      '0137350153',
      '0055512331',
      '0000000000'
    ])
    panel(
      hand,
      E,
      [x + u, y + v],
      ['00000000000', '33abbbbb731', '4aabbbbbaaa', '3aaabbbaabb', '1355aaaaaab', '0133557212a', '00011111000']
    )
    sprite(hand, E[0] - 2, E[1] - 2, [' 5aab', '53aab', '03aaa', ' 134a', '  011'])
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
    for (const side of [-1, 1]) {
      const root = side === 1 ? u + 10 : u + 4
      const reach = side === 1 ? Math.min(11, 86 - root) : 12
      // The primaries overlap like the folded russet wing. Light bars
      // pick out the short coverts and separate the long outer feathers.
      const bars = [
        '1444511',
        '1457351',
        '1443731',
        '1454331',
        '144351',
        '143571',
        '145331',
        '14341',
        '15371',
        '1341',
        '1571',
        '131',
        '11'
      ]
      for (let j = 0; j <= reach; j++) {
        const r = round((j * d) / 12)
        const band = bars[round((j * 12) / reach)]
        for (let z = 0; z < band.length; z++) dot(hand, root + side * j, v + 6 + r + z, parseInt(band[z], 16))
      }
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
    // Separate the loop and lamp from the white apron behind the glass.
    sprite(body, x + 29, y + 30, [
      '0220011b7111',
      '111102117b10',
      '011102211771',
      '001111012110',
      '001011110111',
      '100011111000',
      '410001111000',
      '421000111101',
      '742000011111',
      '142200001111'
    ])
    const H = x + 35 + u,
      K = y + 35 + v
    links(hand, [x + 26, y + 34, x + 29, y + 35, H, K], [0, 1], 3)
    panel(
      hand,
      [x + 28, y + 35],
      [H, K],
      ['000000000000', '111102200111', '001111102211', '011110111111', '011111010011', '000000111001', '000000000000']
    )
    patch(hand, H, K, 35, 35, [
      [33, 40],
      [33, 40],
      [32, 40],
      [32, 40],
      [33, 40],
      [32, 41],
      [32, 41],
      [32, 41],
      [32, 41],
      [32, 41],
      [32, 41],
      [32, 41],
      [32, 41],
      [32, 41],
      [32, 41],
      [32, 41],
      [32, 41],
      [33, 40]
    ])
    patch(hand, H, K, 35, 30, [
      [34, 39],
      [29, 39],
      [28, 39],
      [28, 39],
      [28, 39],
      [28, 32]
    ])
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
    links(under, [x + 32, y + 52, 36, 64, 39, 68], [0, 5], 3)
    panel(
      under,
      [x + 32, y + 52],
      [36, 66],
      [
        '00000000000000',
        '01555522155211',
        '55552115525512',
        '55011555512555',
        '51125552001555',
        '01255500125552',
        '00000000000000'
      ]
    )
    sprite(under, 33, 63, [
      ' 0255520  ',
      ' 155255121',
      ' 1255677761',
      ' 0577637363',
      ' 1666171430',
      ' 0677a6a4a0',
      ' 0aa1a7a3a0',
      ' 17a1a3a370',
      '  00010000 '
    ])
    const X = x + 37,
      Y = y + 52,
      E = [x + 43, y + 55]
    links(hand, [X, Y, ...E, u, v], [0, 8], 5)
    panel(hand, [X, Y], E, [
      '0000000000',
      '012bbb2028',
      '80bbb105bb',
      '5bb802bbb2',
      'bb10bbb008',
      '3a612bb10b',
      '3aa12bb08b',
      '0aaa3682bb',
      '03aa2a68bb',
      '1040aa7bb2',
      '0113aaab2b'
    ])
    panel(
      hand,
      E,
      [u, v],
      [
        '000000000000000000000000',
        'bb1028bbb1028bbb1028bbb8',
        'b205bbbb205bbbb205bbbbbb',
        'b008bbbb008bbbb008bbbbbb',
        '10bbbb810bbbb810bbbb8155',
        '08bbbb208bbbb208bbbb25bb',
        '2bbbb1bbbbbb1bbbbbb1bbbb',
        '6bbb55bbbb85bbbb85158587',
        'aa6aa6aaa6aa6aa6aaaaa7aa',
        '34aaaaaaaaaaaaaa7aaaaa73',
        '001130000001130000000000'
      ]
    )
    sprite(hand, E[0] - 4, E[1] - 4, [
      'b205bbbb2',
      'b105bbbb1',
      '802bbb201',
      '10bbb008b',
      '12bb10bbb',
      '12bb08bbb',
      '3682bbbb1',
      'a2a68bb12',
      '0aa7aa6aa',
      ' 13aaaaaa',
      '  0001130'
    ])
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
    links(under, [x + 34, y + 61, u, v], [0, 6], 4)
    panel(
      under,
      [x + 34, y + 61],
      [u, v],
      [
        '000000000000000000',
        '990199991019999101',
        '999109999119999901',
        '999519999319999931',
        '699936999959999951',
        '569996699956999969',
        '356665556663566655',
        '135553135551355531',
        '000000000000000000'
      ]
    )
    // Preserve the orange toe pads with just a sliver of ivory claw.
    sprite(hand, u - 6, v - 5, [
      '   00000   ',
      ' 06999510  ',
      ' 399999550 ',
      '06999994160',
      '5999999911 ',
      '9959999300 ',
      '939a09900  ',
      '509939300  ',
      '10300300   ',
      '  01000    '
    ])
    for (const j of [-3, 0, 3]) line(hand, u + 3, v + j, u + 5, v + j - 1, 8)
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
    for (const [layer, A, E, H] of [
      [under, [x + 48, y + 32], [x + 60, y + 25], [66, V]],
      [hand, [x + 20, y + 31], [x + 21, y + 23], [U, V]]
    ]) {
      links(layer, [...A, ...E, ...H], [1, 8], 4)
      panel(layer, A, E, [
        '1111111111',
        '188abbbba8',
        '8aaabbbbb8',
        '8abbabbbba',
        'abbbbbba88',
        'bbbbbbb881',
        'bbbbbb8811',
        '17bb888381',
        '1111111111'
      ])
      panel(layer, E, H, [
        '111111111111',
        '888888abbb71',
        'aabbbbbbbba8',
        'bbbbbbbba8ab',
        'bbbbbbb888ab',
        'abbbbb88abbb',
        '88abb888abb6',
        '18888818a861',
        '111111111111'
      ])
      sprite(layer, E[0] - 3, E[1] - 3, [' 188bb8', ' 8abbba', '8bbbbba', '8bbb888', '8a888a8', '1888bb8', ' 138881'])
    }
    for (const [u, v] of [
      [U, V],
      [66, V]
    ]) {
      sprite(hand, u - 4, v - 3, [
        ' 11 11 1 ',
        '1b13131b1',
        '1b67bb1b1',
        '1bbb1bb71',
        '1b71bbb1 ',
        ' 7b6ab61 ',
        '  6bb41  '
      ])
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
    const X = x + (winged ? 44 : 41),
      Y = y + (winged ? 36 : 42)
    const d = i === 4 ? -7 : 10
    for (let side = 1; side >= 0; side--) {
      const u = X + 25 - 4 * side,
        v = Y + d + 8 * side
      const A = [X, Y + side * 3],
        E = [X + 11, Y - 6 + side * 8]
      links(fore, [...A, ...E, u, v], winged ? [0, 7] : [0, 1], 2)
      if (winged) {
        panel(
          fore,
          A,
          E,
          side
            ? [
                '000000000000',
                '778885aaa820',
                '9aaaaa87a720',
                'aaaaaaa88aa1',
                'aaaaaaa4aa49',
                '7779aa94a727',
                '000000000000'
              ]
            : [
                '000000000000',
                '8aa9aaaaaa8a',
                'aaaaa989708a',
                'aa778982009a',
                'a9a9401000a8',
                '1aa8001000a2',
                '000000000000'
              ]
        )
        panel(
          fore,
          E,
          [u, v],
          side
            ? ['00000000000000', '429aa81159aa82', 'a777aaaaaa9aa2', 'aa840188aa2892', '00000000000000']
            : ['00000000000000', '977a8aa8aaaa81', 'aaaa9aaaaaa780', 'a8752028aa8100', '00000000000000']
        )
        sprite(fore, E[0] - 2, E[1] - 2, [' 8aa8', '9aaaa4', 'a777a5', '84029a', ' 0015 '])
        sprite(fore, u - 2, v - 2, [' 08a40 ', '01aa400', ' 241a00', '  2400 ', '  010  '])
      } else {
        panel(fore, A, E, [
          '000000000000',
          '025550000510',
          '555500025552',
          '501504155113',
          '000500155100',
          '000000330000',
          '000000000000'
        ])
        panel(
          fore,
          E,
          [u, v],
          ['00000000000000', '15555100000151', '55555555511551', '00001353555550', '00000000000000']
        )
        sprite(fore, E[0] - 2, E[1] - 2, [' 0510 ', '255520', '511330', '100020', '  010 '])
        sprite(fore, u - 2, v - 2, ['011510 ', '0635000', '0a6aa70', '0aa760 ', ' 7600  '])
      }
    }
    links(under, [X - 4, Y + 1, X + 3, Y - 2], winged ? [0, 7, 10] : [0, 5, 1], 6)
  }
  if (id === 'loki' && (i === 4 || i === 6)) {
    const [u, v] = i === 4 ? [69, 33] : [67, 29]
    line(hand, x + u, y + v, x + u - 2, y + v - 3, 6)
  }
  if (id === 'horseman' && i >= 4 && i <= 6) {
    // Release the pumpkin with one arm. Drop the initial bent sleeve
    // from the prop mask before drawing the uncoiled sleeve and fingers.
    hand.fill(-1)
    lift(44, 4, 63, 17, i === 4 ? 59 : i === 5 ? 67 : 57, i === 4 ? 7 : i === 5 ? 3 : 6)
    const E = [x + 48, y + 22],
      H = [x + (i === 5 ? 58 : 54), y + (i === 6 ? 20 : 18)]
    links(hand, [x + 41, y + 23, ...E, ...H], [0, 2], 3)
    panel(hand, [x + 41, y + 23], E, [
      '00100000',
      '11419522',
      '22122199',
      '2422221a',
      '12212110',
      '12000000',
      '00000000'
    ])
    panel(hand, E, H, [
      '0000000000',
      '1141954421',
      '2122195220',
      '2422199100',
      '1221a85442',
      '0110081121',
      '0000000000'
    ])
    sprite(hand, H[0] - 2, H[1] - 3, ['  0000 ', ' 145451', '4544211', '4220111', '1012155', ' 00111 '])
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
    const E = [x + 36, y + 37],
      H = x + u,
      K = y + v
    links(hand, [x + 27, y + 31, ...E, H, K], [0, 2], 4)
    panel(hand, [x + 27, y + 31], E, [
      '0000000000',
      '0455542275',
      '1555542275',
      '0444455319',
      '2200015507',
      '0110054274',
      '0254201507',
      '1110011100',
      '0000000000'
    ])
    panel(
      hand,
      E,
      [H, K],
      [
        '00000000000000',
        '02221022415920',
        '134555402006b2',
        '014210224159bb',
        '04255553562b9b',
        '24442106657b59',
        '2211007552bb29',
        '1100275541bb29',
        '00000000000000'
      ]
    )
    sprite(hand, E[0] - 3, E[1] - 2, ['2020755', '4201516', '5500100', '5210025', '1125555', ' 011100', '  0000 '])
    sprite(hand, H - 4, K - 3, [
      '29000000  ',
      '5b19aaa100',
      'bb79aabbb9',
      'b91aaa2000',
      'b24a841   ',
      '901711    ',
      ' 0000     '
    ])
  }
  if (id === 'tinker') {
    // Remove the hammer held over the brow before drawing it at the new key.
    erase(body, (a, b) => a - x >= 38 && b - y <= 24)
    const [u, v] = [[], [44, 21], [45, 16], [51, 22], [54, 31], [54, 33], [48, 24], [43, 22]][i]
    links(strike ? hand : under, [x + 33, y + 36, x + 39, y + (strike ? 39 : 32), x + u - 4, y + v + 2], [0, 7, 10], 2)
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
    links(hand, [x + 40, y + 24, x + 44, y + 31, x + u, y + v], [2, 0], 4)
    panel(
      hand,
      [x + 44, y + 31],
      [x + u, y + v],
      [
        '22222222222222',
        '00003666665300',
        '00366666666653',
        '03666530100562',
        '16651000000352',
        '00000111650022',
        '00126665002200',
        '22220000000022',
        '    22222222  '
      ]
    )
    sprite(hand, x + 40, y + 29, ['026665', '266666', '165531', '100010', ' 51116', '  2666', '   222'])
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
