// Each exposure is a complete pose. Coordinates are relative to the resting
// sprite. Segments of fur, feathers and cloth can bend at the indicated cuts.
import { blank } from '../paint.mjs'
import { pos } from '../posture.mjs'

// Copy the ink to its cel, laying a narrow overlap underneath cut edges.
// The four-connected edge of a piece meets its neighbour even on diagonals.
function cels(src, names, place) {
  const under = blank()
  const layers = names.map(() => blank())
  const offsets = []
  src.forEach((color, i) => {
    if (color < 0) return
    const x = i % 64, y = i >> 6
    const target = place(x, y, color)
    if (!target) return
    const [layer, dx = 0, dy = 0] = target
    const u = x + dx, v = y + dy
    layers[layer][pos(u, v)] = color
    offsets[i] = [u, v]
    const joins = [[i, i-64], [i, x ? i-1 : -1]]
    // When two folds cross, carry the colour through the centre of a
    // solid 2 × 2 square. Don't bridge any intentional gaps in the sprite.
    if (x && offsets[i-1] && offsets[i-64] && offsets[i-65]) joins.push([i, i-65], [i-64, i-1])
    for (const [from, k] of joins) {
      const [cx, cy] = offsets[from]
      if (!offsets[k]) continue
      const [a, b] = offsets[k]
      const length = Math.max(Math.abs(a - cx), Math.abs(b - cy))
      for (let j = 1; j < length; j++) {
        const col = cx + Math.round((a - cx) * j / length)
        const row = cy + Math.round((b - cy) * j / length)
        under[pos(col, row)] = j * 2 < length ? src[from] : src[k]
      }
    }
  })
  return { 'Joint lining': under, ...Object.fromEntries(names.map((name, i) => [name, layers[i]])) }
}

function ink(cel, x, y, line) {
  for (const c of line) {
    if (c !== ' ') cel[pos(x, y)] = parseInt(c, 16)
    x++
  }
}

function strip(rows, render) {
  return { still: 0, keys: rows.map(([ms, ...drawing]) => [ms, drawing]), render }
}

// Use a short run of pixels on the fixed side of a bend. The signed number
// selects how many successive cuts in the drawing carry one pixel of travel.
function fold(n, distance, cuts) {
  let shift = 0
  for (let i = 0; i < Math.abs(n); i++) if (distance >= cuts[i]) shift++
  return Math.sign(n) * shift
}

// One scent, three responses. The upper nose checks the air, the middle
// pair of jaws follows and the low head reaches last. Leave the chain slack.
function cerberus({ src }) {
  return strip([
    // top dx/dy, middle dx/dy, low dx/dy, tail
    [278, 0,0, 0,0, 0,0, 0],
    [130, 0,-1, 0,0, 0,0, 1],
    [120, 1,-3, 0,-1, 0,0, 2],
    [160, 2,-5, 0,-2, 0,0, 3],
    [165, 3,-5, 1,-3, 0,-1, 3],
    [140, 3,-4, 3,-3, 0,-1, 2],
    [170, 2,-3, 4,-2, 1,-2, 0],
    [170, 1,-2, 4,-1, 2,-1,-2],
    [150, 0,-1, 3,0, 4,0,-3],
    [190, 0,0, 2,1, 5,1,-4],
    [150,-1,0, 1,1, 4,2,-4],
    [145,-1,1, 0,0, 3,1,-3],
    [180, 0,1, 0,0, 2,0,-2],
    [215, 0,0, 0,0, 1,0,-1]
  ], ([a,b,c,d,e,f,t]) =>
    cels(src, ['Paws and chain','Upper muzzle','Middle muzzle','Lower muzzle','Hooked tail'], (x,y) => {
      if (x < 19 && (y < 37 || (x < 10 && y < 43)))
        return [4, fold(t, 42-y, [3,6,9,12]), fold(-t, 42-y, [6,10])]
      if (y <= 22) return [1,a,b]
      if (y <= 36 && x >= (y < 26 ? 44 : y < 30 ? 40 : 38)) return [2,c,d]
      if (y >= 37 && y <= 53 && x >= (y < 44 ? 41 : y < 48 ? 44 : 49)) return [3,e,f]
      return [0]
    }))
}

// The striped hook uncurls above the ears as the grin rises between the paws.
function cheshire({ src }) {
  return strip([
    // cheek x/y, tail rise, hook reach, eyelids
    [282, 0,0, 0,0,0],
    [150, 0,-1, 1,0,0],
    [130, 1,-2, 3,1,0],
    [135, 1,-3, 4,2,0],
    [140, 2,-3, 6,4,0],
    [160, 2,-3, 7,6,0],
    [170, 2,-2, 7,7,0],
    [110, 1,-2, 6,7,1],
    [140, 0,-1, 5,6,0],
    [145,-1,-1, 4,4,0],
    [150,-2,0, 3,2,0],
    [180,-2,0, 2,0,0],
    [200,-1,0, 1,-2,0],
    [185, 0,0, 0,-1,0]
  ], ([dx,dy,rise,reach,wink]) => {
    const parts = cels(src, ['Striped paws','Tail','Grin'], (x,y) => {
      if (y <= 40 || (y <= 43 && (x < 25 || (x >= 33 && x <= 43))) || (x < 23 && y < 54)) {
        const extend = fold(reach, x-17, [2,6,10,13,17,21,24])
        return [1, extend, -fold(rise,54-y,[2,5,8,10,12,14,16])]
      }
      if (x >= (y < 53 ? 25 : y < 59 ? 23 : 28) && y <= (x < 43 ? 65 : 62))
        return [2,dx,dy]
      return [0]
    })
    if (wink) {
      ink(parts.Grin, 31+dx,54+dy,'771771')
      ink(parts.Grin, 31+dx,55+dy,'000000')
      ink(parts.Grin, 31+dx,56+dy,'999999')
    }
    return parts
  })
}

// The wolf pulls in a breath. A thin jet widens into the source cloud,
// breaks off and disperses. Each stage has its own edge and highlights.
const gusts = {
  thread: [[49,49,'a99995'],[51,50,'5ab3']],
  bud: [[54,47,' 3a'],[51,48,'  9bb83'],[49,49,'a9999bbb9'],[50,50,' 599bb3'],[54,51,'53']],
  plume: [[56,44,' 8b3'],[55,45,' 5bb2'],[56,46,'39b3'],[54,47,'36abb5'],[51,48,' aabbbbbb3'],
    [49,49,'a99999895bb3'],[50,50,'59bb95abbb2'],[53,51,'36bb4bb3'],[55,52,'5bb8b3'],[56,53,'3bb2'],[56,54,' 53']],
  split: [[59,41,' 88b3'],[60,42,'5bb5'],[61,43,'3b2'],[60,46,' 5a3'],[57,47,'  3abb9'],
    [56,48,' 5bbbbb3'],[54,49,'398955bb2'],[56,50,'   5bb2'],[58,53,' 38b3'],[59,54,'9bb2'],[59,55,'53']],
  mist: [[63,40,'83'],[64,41,'5'],[62,47,' 3b3'],[61,48,'3853'],[62,49,' 52'],[62,55,'93'],[61,56,'35']],
  last: [[65,46,'3'],[66,47,'5'],[64,57,'3']]
}
function wolf({ src }) {
  return strip([
    // ears, muzzle lift, tail tip and breath drawing
    [195, 0,0, 0,'full'],
    [130, 0,0,-1,'split'],
    [130, 0,-1,-2,'mist'],
    [145,-1,-1,-3,'last'],
    [145,-2,-2,-4,'clear'],
    [150,-3,-3,-4,'clear'],
    [220,-3,-4,-3,'clear'],
    [145,-2,-4,-1,'clear'],
    [130,-1,-3, 1,'clear'],
    [105, 1,-2, 3,'thread'],
    [105, 2,-1, 5,'bud'],
    [140, 3,0, 6,'plume'],
    [165, 3,1, 6,'full'],
    [170, 2,1, 4,'full'],
    [190, 1,0, 2,'full']
  ], ([dx,dy,t,air]) => {
    const parts = cels(src,['Paws','Brush','Ruff and head','Breath'],(x,y) => {
      if (x >= (y === 49 ? 49 : y === 50 ? 50 : y >= 47 ? 52 : 55))
        return air === 'full' ? [3,dx,dy] : null
      if (x < 21 && (y <= 45 || (y < 51 && x < 10)))
        return [1, fold(t,51-y,[4,6,9,12,14,17]), fold(-t,51-y,[5,10,15])]
      if (x >= 21 && y < 58) {
        const edge = Math.min(58-y, x-20)
        return [2,fold(dx,edge,[2,4,7]),fold(dy,edge,[1,3,5,7])]
      }
      return [0]
    })
    for (const [x,y,line] of gusts[air] || []) ink(parts.Breath,x+dx,y+dy,line)
    return parts
  })
}

// The shell bears the weight. Follow the point of the nose up and out,
// then let a ripple travel down the two loose ends of the red tie.
function tortoise({ src }) {
  return strip([
    // nose x and y, upper ribbon, lower ribbon
    [327, 0,0, 0,0],
    [165, 0,-1, 1,0],
    [160, 1,-2, 2,1],
    [160, 2,-4, 3,2],
    [170, 3,-5, 2,3],
    [215, 5,-5, 1,3],
    [220, 6,-4,-1,2],
    [190, 6,-3,-2,0],
    [180, 5,-2,-3,-1],
    [165, 4,-1,-2,-2],
    [160, 3,0,-1,-2],
    [175, 2,1, 0,-1],
    [185, 1,1, 1,0],
    [205, 0,0, 1,1]
  ], ([x,y,top,end]) => cels(src,['Shell and feet','Upper tie','Lower tie','Neck and head'],(u,v,c) => {
    if (u >= 42 && v <= 56 && (u < 50 || v < 50)) {
      const reach = 56-v
      return [3,fold(x,reach,[2,4,6,8,10,12]),fold(y,reach,[3,6,8,10,12])]
    }
    if (u < 23 && v >= 55 && [4,9,10].includes(c)) {
      const high = v < 62
      return [high ? 1 : 2,0,fold(high ? top : Math.min(1,end),22-u,[4,9,14])]
    }
    return [0]
  }))
}

// Mowgli leans to listen, one hand on the ground. The cub lifts its nose
// after him, paws fixed. The trailing fist comes forward as he settles.
function mowgli({ src }) {
  return strip([
    // chest x/y, fist, cub dx/dy
    [243, 0,0, 0,0,0],
    [140, 0,-1,-1,0,0],
    [140, 1,-2,-3,0,0],
    [150, 2,-3,-4,0,-1],
    [155, 3,-3,-4,1,-2],
    [165, 4,-2,-3,1,-3],
    [210, 4,-1,-2,2,-4],
    [145, 3,0, 0,2,-4],
    [135, 2,1, 2,1,-3],
    [155, 1,2, 3,1,-1],
    [160, 0,2, 3,0,0],
    [155,-1,1, 2,0,1],
    [160,-1,0, 1,0,1],
    [175, 0,0, 1,0,0]
  ], ([dx,dy,arm,h,k]) => cels(src,['Crouch','Shoulders','Free arm','Wolf cub'],(x,y) => {
    if (x >= 45 && y < 59) {
      const d = Math.min(59-y,x-44)
      return [3,fold(h,d,[1,3]),fold(k,d,[1,2,3,4])]
    }
    if (y > 64 || (x > 35 && y >= 54) || (y >= 53 && x < 29 && x >= 10)) return [0]
    if (x < 10 && y >= 59) return [0]
    if (y < 41 || x < 14 || (x < 18 && y < 45)) {
      const shift = fold(arm,19-x,[3,6,9,12])
      return [x < 18 ? 2 : 1, dx+shift,dy+shift]
    }
    const d = x < 29 ? 53-y : 59-y
    return [1,fold(dx,d,[3,6,9,12]),fold(dy,d,[4,7,10])]
  }))
}

// The palm opens away from the body on the exhale. The seat and the
// hand in the lap stay still, including the red border of the robe.
function buddha({ src }) {
  return strip([
    // lift, palm extension, fingertips, chin
    [341,0,0,0,0],[210,1,0,0,0],[185,1,0,-1,0],[185,2,0,-1,0],
    [200,2,0,-1,-1],[245,2,1,-1,-1],[170,2,2,0,-1],[170,1,3,0,0],
    [165,1,4,1,0],[195,1,5,2,1],[245,0,5,2,1],[195,0,4,1,1],
    [175,0,2,0,0],[190,0,1,0,0]
  ], ([lift,open,tip,chin]) => cels(src,['Seat and lap','Saffron robe','Palm'],(x,y) => {
    if (y >= 56) return [0]
    if (x >= 40 && y < 46)
      return [2,fold(open,x-39,[1,2,3,4,5])+fold(tip,39-y,[3,6]),-lift]
    return [1,y < 34 ? chin : 0,-fold(lift,56-y,[4,7,10,13])]
  }))
}

// Bricklayer. He ducks to sight the joint, pauses, and cranes up above
// the course. Leave the trowel and the supporting hand against the wall.
function pigs({ src }) {
  return strip([
    // head x/y, shoulder y, brim
    [238,0,0,0,0],[140,1,1,0,0],[130,2,2,1,1],[165,3,3,2,1],
    [160,3,2,2,1],[125,3,0,1,0],[130,2,-2,0,-1],[130,1,-4,-1,-1],
    [155,1,-5,-2,-1],[220,0,-6,-3,0],[165,-1,-5,-3,0],[155,-1,-4,-2,0],
    [150,-1,-2,-1,0],[160,0,-1,0,0]
  ], ([lean,dy,arm,brim]) => cels(src,['Wall and tools','Sleeves','Cap and snout'],(x,y) => {
    if (y >= 54 || x >= 45) return [0]
    if (y <= 38 || (x >= 25 && y < (x < 30 ? 43 : 46)))
      return [2,lean,dy+(x >= 36 && y <= 36 ? brim : 0)]
    const h = Math.min(54-y,45-x)
    return [1,fold(lean,h,[4,8,10]),fold(arm,h,[2,4,7])]
  }))
}

// Baba Yaga levers the pestle around the bottom hand. The tuft at the
// top overshoots in both directions while the loose grey hair fans out.
function baba({ src }) {
  return strip([
    // top hand angle, dropped shoulder, hair drag
    [267,0,0,0],[160,-1,0,1],[145,-3,-1,2],[140,-5,-2,3],
    [170,-7,-2,4],[140,-8,-2,3],[120,-6,-1,2],[110,-3,0,1],
    [120,0,2,-1],[150,3,3,-2],[180,5,3,-4],[160,5,2,-5],
    [145,4,1,-4],[150,2,0,-3],[170,1,0,-1]
  ], ([swing,dip,hair]) => cels(src,['Mortar','Loose hair','Cloak and head','Pestle'],(x,y) => {
    if (y >= 42) return [0]
    if (x >= 40 && (x >= 46 || y >= 28)) {
      const h = 42-y
      return [3,fold(swing,h,[4,7,10,13,16,19,22,26]),fold(swing,x-38,[4,9,14])]
    }
    const dy = fold(dip,42-y,[3,6,10])
    if (x < 24 && y < 34) return [1,0,dy+fold(hair,24-x,[4,7,10,13,16])]
    return [2,fold(swing,42-y,[9,18]),dy]
  }))
}

// The Horseman draws the pumpkin back above his empty collar.
// Keep its face intact and redraw the tongues of fire at the crown.
const flames = [
  [],
  [[48,3,' aa'],[48,4,'  a'],[48,5,'aaa   a'],[48,6,' a9a aa98'],[48,7,'  a9aa9981']],
  [[50,1,'  a'],[50,2,' aa'],[49,3,' aaa'],[49,4,'a9a'],[49,5,'a99  aa'],[49,6,' a9aa998'],[49,7,' a9999991']],
  [[53,1,'a'],[52,2,'aa'],[51,3,'a9  a'],[51,4,'a9aaa'],[51,5,'aa999a'],[50,6,' a99998'],[49,7,'aa9999991']],
  [[53,4,'aa'],[51,5,'  a9aa'],[49,6,' aaa9998'],[49,7,'a99999991']]
]
function horseman({ src }) {
  return strip([
    // raised hand x/y, cloak edge, flame, muzzle
    [264,0,0,0,0,0],[150,-1,-1,0,1,0],[130,-2,-2,1,2,0],
    [135,-4,-3,2,3,1],[150,-6,-4,4,4,1],[175,-7,-4,5,1,2],
    [160,-7,-3,6,2,3],[140,-6,-2,5,3,3],[140,-4,-1,3,1,2],
    [130,-2,0,1,4,2],[150,0,1,-1,1,1],[170,1,1,-2,3,0],
    [180,1,0,-2,2,-1],[160,0,0,-1,4,-1]
  ], ([dx,dy,hem,fire,nod]) => {
    const parts = cels(src,['Horse and rider','Flying cloak','Bridle','Lantern'],(x,y) => {
      if (y < 8 && fire) return null
      if (y < 26 && x >= 43) {
        const d = 26-y
        return [3,fold(dx,d,[2,3,4,5,6,7,8]),fold(dy,d,[2,4,6,8])]
      }
      if (x <= 28 && y <= 39) return [1,0,fold(hem,29-x,[3,8,12,16,21,25])]
      if (x >= 48 && y >= 27 && y < 48) return [2,0,fold(nod,x-47,[3,6,9])]
      return [0]
    })
    for (const [x,y,line] of flames[fire]) ink(parts.Lantern,x+dx,y+dy,line)
    return parts
  })
}

// Alexander gives the reins and gathers them again. The horse nods and
// paws with the bent foreleg before the rider's mantle settles.
function alexander({ src }) {
  return strip([
    // rider, bridle nod, leading knee, mantle
    [279,0,0,0,0],[140,1,0,0,-1],[155,2,1,0,-2],[135,3,2,-1,-3],
    [130,3,4,-2,-4],[145,3,5,-4,-4],[175,2,5,-5,-3],[150,1,4,-4,-2],
    [160,0,2,-2,0],[155,-1,0,0,2],[155,-1,-1,2,3],[180,-1,-2,3,4],
    [165,0,-2,2,3],[165,0,-1,1,2],[145,0,0,0,1]
  ], ([r,nod,paw,t]) => cels(src,['Hindquarters','Mantle','Rider','Bridle','Forward hoof'],(x,y) => {
    if (x >= 36 && y <= 32)
      return [3,0,fold(nod,x-36,[3,6,9,12,14])]
    if (x >= 48 && y >= 33 && y < 52)
      return [4,0,fold(paw,x-47,[2,4,6,8,10])]
    if (y >= 40) return [0]
    const dx = fold(r,40-y,[4,10,16])
    if (x < 23 && y >= 14)
      return [1,dx,fold(t,23-x,[3,8,13,17])]
    return [2,dx,fold(r,40-y,[7,14])]
  }))
}

// Both heel and pommel stay put as the wrist lifts the blade.
// Sweep the long feathers down after the shoulder relaxes.
function michael({ src }) {
  return strip([
    // cuirass, sword rise, point back, primaries
    [271,0,0,0,0],[180,1,1,0,1],[140,2,2,0,2],[145,2,3,2,3],
    [160,3,4,4,5],[180,3,5,6,6],[190,3,5,7,5],[155,2,4,7,3],
    [140,2,3,6,1],[140,1,2,4,-2],[155,1,1,2,-4],[165,0,0,1,-5],
    [170,0,0,0,-4],[210,0,0,0,-2]
  ], ([rise,arm,tip,wing]) => cels(src,['Greaves','Wings','Armour','Sword arm'],(x,y) => {
    if (x <= (y < 16 ? 30 : y < 26 ? 26 : y < 33 ? 23 : y < 37 ? 17 : 10) && y < 52)
      return [1,fold(wing,33-y,[11,20]),-rise-fold(wing,27-x,[3,7,11,15,19,23])]
    if (x >= (y < 29 ? 47 : y < 35 ? 45 : 41) && y < 42)
      return [3,-fold(tip,37-y,[2,5,8,11,14,17,20]),-arm-fold(tip,x-46,[5,11,16])]
    if (y >= 50) return [0]
    return [2,0,-fold(rise,50-y,[2,5,8])]
  }))
}

// Push off into the current, reaching up with one hand. The two blades
// of the fluke trail the turn at the waist. Keep both tips clear of ground.
function mermaid({ src }) {
  return strip([
    // drift x/y, fluke x, fin lift, hair, fingertips
    [223,0,0,0,0,0,0],[155,1,-1,-1,0,1,1],[160,2,-2,-2,0,2,2],
    [140,3,-4,-3,-1,3,2],[160,3,-5,-3,-2,3,1],[170,3,-6,-1,-3,2,0],
    [175,2,-7,1,-3,1,-1],[180,1,-7,3,-1,-1,-1],[160,0,-6,5,1,-3,-1],
    [160,-1,-5,6,2,-4,0],[155,-2,-4,7,3,-4,0],[140,-2,-3,6,4,-2,1],
    [150,-2,-2,4,3,-1,1],[155,-1,-1,2,2,0,1],[160,0,0,1,1,0,0]
  ], ([dx,dy,tail,fin,hair,hand]) => cels(src,['Hair','Torso','Hand','Fluke'],(x,y) => {
    if (y >= 46) {
      const bend = fold(tail, y-46, [1,3,5,7,9,11,13])
      return [3,dx+bend,dy-fold(fin,y-45,[5,9,12,15])]
    }
    if (x < 30 && y < 38 && (x < 20 || y < 31))
      return [0,dx,dy+fold(hair,30-x,[3,6,10,14])]
    if (x > 45) return [2,dx,dy-fold(hand,x-45,[4,9])]
    return [1,dx,dy]
  }))
}

// The leading fist traces a shallow arc. Tuck the bent leg before
// straightening the long one. The free arm swings under the shoulder.
function peter({ src }) {
  return strip([
    // flight x/y, wrist, crook of back knee, free hand
    [201,0,0,0,0,0],[125,1,-1,-1,0,1],[130,2,-3,-2,0,2],[140,4,-4,-3,1,3],
    [155,5,-5,-3,2,3],[165,5,-5,-2,4,2],[130,4,-4,0,6,1],[145,3,-4,2,7,-1],
    [150,1,-3,3,6,-2],[180,0,-3,3,5,-3],[165,-2,-2,2,3,-3],
    [140,-3,-2,1,2,-2],[155,-2,-1,0,1,-1],[155,-1,0,0,0,-1]
  ], ([dx,dy,hand,knee,free]) => cels(src,['Bent knee','Long leg','Body','Lead arm','Free hand'],(x,y) => {
    if (y >= 51 && y <= 58 && x <= [15,18,17,16,13,12,11,11][y-51])
      return [0,dx-fold(knee,20-x,[5,8,10]),dy-fold(knee,20-x,[3,5,7,9,11])]
    if (y >= 50) return [1,dx-fold(knee,y-50,[7,13,17]),dy]
    if (x >= 45) return [3,dx,dy+fold(hand,x-44,[3,6,9])]
    if (x < 23 && y < 43) return [4,dx,dy+fold(free,23-x,[3,7,11])]
    return [2,dx,dy]
  }))
}

// Hold the hind hoof under the haunch. The wing goes through a broad
// downstroke, then folds back while the foreleg finishes its pawing arc.
function pegasus({ src }) {
  return strip([
    // wing tip, forward knee, poll, streaming tail
    [244,0,0,0,0],[135,-2,0,-1,1],[135,-4,-1,-2,2],[160,-6,-1,-3,3],
    [175,-7,-2,-3,3],[130,-5,-3,-2,2],[115,-2,-4,-1,1],[110,1,-4,0,0],
    [115,4,-2,1,-2],[145,6,0,2,-3],[160,7,2,3,-4],[170,5,3,2,-4],
    [165,3,3,1,-3],[170,2,2,0,-2],[160,1,1,0,-1]
  ], ([wing,knee,head,tail]) => cels(src,['Hind legs','Mane and head','Wing','Leading leg','Tail'],(x,y) => {
    if (x < 31 && y < (x < 12 ? 36 : 39))
      return [2,fold(-wing,33-y,[9,14,19,24]),fold(wing,31-x,[4,7,11,14,17,20,23])]
    if (x >= 32 && y < 28) return [1,0,fold(head,28-y,[4,7,11])]
    if (x >= 48 && y >= 28 && y < 45 && (x > 56 || y < 38))
      return [3,0,fold(knee,x-47,[2,5,8,11])]
    if (x < 20 && y >= 39 && (y < 55 || (y < 62 && x < 15) || (y < 66 && x < 10)))
      return [4,0,fold(tail,20-x,[4,7,11,15])]
    return [0]
  }))
}

// Two quick wingbeats lift the satchel. Let it swing out from the
// strap on the downbeat and trail the feet as she checks her tool.
function tinker({ src }) {
  return strip([
    // hover x/y, wing closure, arm, satchel
    [177,0,0,0,0,0],[120,0,-1,3,0,-1],[115,1,-2,6,0,-2],[130,2,-4,4,-1,-2],
    [135,2,-5,1,-2,-2],[155,2,-6,-2,-3,-1],[140,1,-6,0,-4,0],[125,1,-6,3,-4,1],
    [115,0,-5,6,-4,2],[130,-1,-5,4,-3,3],[140,-2,-5,1,-2,3],[145,-2,-4,-2,0,2],
    [135,-2,-3,-3,1,1],[135,-1,-2,-2,2,0],[160,-1,-1,-1,1,-1],[180,0,-1,0,0,-1]
  ], ([x,y,w,arm,bag]) => cels(src,['Wings','Legs','Blouse','Tool arm','Satchel'],(u,v) => {
    if (v <= 47 && u < (v < 26 ? 26 : v < 39 ? 29 : 26)) {
      const tuck = fold(w,29-u,[3,5,7,9,11,13])
      return [0,x+tuck,y+(v < 30 ? fold(w,30-v,[3,6,8]) : -fold(w,v-29,[4,8,12]))]
    }
    if (u >= 39 && v >= 29 && v <= 43) return [3,x,y+fold(arm,u-38,[2,4,6,8])]
    if (v > 43 && v <= 56 && u < 33) return [4,x+fold(bag,v-43,[2,4,6]),y]
    if (v > 56) return [1,x+fold(bag,v-56,[4,9,12]),y]
    return [2,x,y]
  }))
}

// Present the tooth at eye height. Open the upper pink wing as the
// wand lowers, with a slower beat in the smaller lower wing and skirt.
function toothfairy({ src }) {
  return strip([
    // float x/y, upper wing, lower wing, wand lift, ribbons
    [212,0,0,0,0,0,0],[135,1,-1,-2,0,1,1],[150,1,-3,-4,-1,2,2],
    [145,1,-4,-5,-2,4,3],[140,1,-5,-3,-3,5,4],[160,0,-6,0,-2,6,4],
    [135,-1,-6,3,0,6,3],[140,-2,-6,5,2,5,2],[135,-2,-5,6,3,4,0],
    [130,-2,-4,4,3,2,-1],[125,-1,-3,2,2,0,-2],[145,0,-2,-1,1,-1,-3],
    [155,1,-2,-3,-1,-2,-3],[165,1,-1,-2,-1,-1,-2],[160,0,0,-1,0,0,-1]
  ], ([x,y,upper,lower,lift,trail]) => cels(src,['Wings','Dress','Face and crown','Tooth'],(u,v) => {
    if (u < 25 && v < 46 && (v < 41 || u < 23)) {
      const n = v < 36 ? upper : lower
      return [0,x+fold(n,25-u,[3,5,7,9,11,13]),y+fold(n,25-u,[4,8,12])]
    }
    if (u >= 39 && v < 42)
      return [3,x-fold(lift,40-v,[5,9]),y-fold(lift,u-38,[1,2,3,4,5,6])]
    if (v >= 49 && u < 36) return [1,x+fold(trail,v-48,[3,6,9,12]),y]
    return [2,x,y]
  }))
}

// Broom and rider glide together. The hat tip flops against the wind,
// followed by the three torn sleeves. The bird rides the shaft.
function witch({ src }) {
  return strip([
    // broom x/y, hat, cloak, beak
    [232,0,0,0,0,0],[155,1,-1,1,0,0],[160,2,-2,3,1,0],[165,2,-3,5,2,1],
    [175,2,-4,6,3,2],[185,1,-5,5,4,2],[165,0,-6,3,5,1],[165,-1,-6,1,4,0],
    [150,-2,-5,-2,2,-1],[160,-3,-4,-3,0,-1],[155,-3,-3,-4,-2,0],
    [150,-2,-2,-3,-3,0],[170,-1,-1,-2,-2,0],[190,0,0,-1,-1,0]
  ], ([x,y,hat,robe,bird]) => cels(src,['Broom and rider','Hat tip','Cloak','Raven'],(u,v) => {
    if (v < 20 && u < 42) return [1,x,y+fold(hat,42-u,[4,7,9,11,13,16])]
    if (v < 54 && u < 29)
      return [2,x,y+fold(robe,29-u,[5,10,15,19,23])]
    if (v < 39 && u > 50) return [3,x,y+fold(bird,u-50,[4,7])]
    return [0,x,y]
  }))
}

export const creatures = {
  cerberus, cheshire, wolf, tortoise, mowgli, horseman, mermaid, peter, pigs,
  michael, pegasus, tinker, buddha, witch, alexander, toothfairy, baba
}
