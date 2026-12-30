import { art, fold, frames, ink } from './pixels.mjs'

// Merlin cups the fire higher and follows it with his head. The crest
// splits into two licks before folding back into the original blue flame.
export function merlin({ src }) {
  const draw = art(src, ['Train','Wizard','Cupped hands','Fire'], (u,v) => {
    if (v <= 20 && u >= 48) return 3
    if ((v <= 31 && u >= (v <= 24 ? 48 : 47)) || (v >= 32 && v <= 54 && u >= 44)) return 2
    if (v >= 30 && v <= 64 && u < 23) return 0
    return 1
  })
  const licks = [
    [],
    ['    0','    00','    020','   0020','   0200','  0020','  02000','  0b20000',' 00bb20000'],
    ['  0','  00','  020','   020','   0200','   0020','  00200 0','  0220 00','  0b20020',' 00bb22000'],
    [' 0',' 00','  020','  0020','   0200','   0020 0','   02b000','  02b2020','  02b2220','  0bb2000',' 00bb22000'],
    [' 0','  00','   20','    00   0','    00  00','   020 020','  02b00020','  0bb22200',' 00bb22000'],
    ['        0','    0  00','   00 020','  0200020','  0b20200',' 00bb20000']
  ]
  return frames([
    // ms, shoulders, palms, flame, lower fold
    [245,0,0,0,0,0],[185,0,-1,-1,1,1],[160,1,-1,-2,2,0],
    [130,1,-2,-3,3,-1],[145,1,-2,-4,4,-3],[155,1,-2,-5,5,-4],
    [185,0,-2,-5,1,-3],[215,0,-2,-4,2,-2],[155,0,-1,-3,3,-1],
    [185,-1,0,-2,4,1],[155,-1,1,-1,5,3],[180,0,1,0,0,4],
    [175,0,1,1,1,3],[270,0,0,0,5,2]
  ], ([x,y,lift,lick,train]) => {
    const p = draw(
      (u,v) => [fold(x,59-v,18),fold(train,23-u,18)+fold(y,55-v,21)],
      (u,v) => [fold(x,55-v,15),fold(y,55-v,16)],
      (u,v) => [x+fold(-lift,u-43,33), y + fold(lift-y,54-v,24)],
      [x+fold(-lift,12,33),lift]
    )
    if (lick) {
      p.Fire.fill(-1)
      ink(p.Fire,47+x+fold(-lift,12,33),21+lift-licks[lick].length,...licks[lick])
    }
    return p
  })
}

// Midas turns his palm outward. A glint passes up the knuckles and
// across his thumb. His free hand pulls back against the fur collar.
export function midas({ src }) {
  const draw = art(src, ['Robe','Crown and collar','Free hand','Golden hand'], (u,v) => {
    if (v >= 44) return 0
    if (v <= 42 && u >= (v < 22 ? 43 : v < 32 ? 40 : 39)) return 3
    if (v >= 22 && v <= 32 && u >= 27 && u <= 36) return 2
    return 1
  })
  const glint = [[],['c'],[' c','cbc',' c'],['  c','  c','ccccc','  c','  b'],[' c','bcb',' b'],['b']]
  return frames([
    // ms, posture, gold sleeve, free wrist, glint
    [300,0,0,0,0,0,0],[150,-1,1,-1,1,0,0],[160,-1,1,-2,1,1,0],
    [125,0,0,0,0,1,0],[130,1,-1,2,-1,0,0],[155,1,-2,4,-2,-1,1],
    [115,1,-2,5,-3,-1,2],[105,1,-2,5,-3,-2,3],[120,1,-2,5,-3,-2,4],
    [200,1,-2,4,-2,-1,5],[180,1,-1,3,-1,-1,0],[200,0,-1,2,-1,0,0],
    [230,0,0,1,0,0,0],[205,0,1,0,0,1,0]
  ], ([x,y,reach,rise,wrist,shine]) => {
    const p = draw([0,0],(u,v)=>[fold(x,44-v,11),fold(y,44-v,10)],
      [x+wrist,y-wrist],(u,v)=>[fold(reach,43-v,24),fold(rise,43-v,22)])
    if (shine) ink(p['Golden hand'],[0,51,50,49,49,49][shine]+reach,
      [0,12,10,8,10,12][shine]+rise,...glint[shine])
    return p
  })
}

// Ra's ankh leans on its planted ferrule. The sun disk follows the
// falcon head and the long cape opens behind the braced elbow.
export function ra({ src }) {
  const draw = art(src, ['Cape','Falcon and disk','Bracer','Ankh'], (u,v) => {
    if ((u >= 49 && v < 31) || (v >= 31 && u >= (v <= 38 ? 52 : 53))) return 3
    if (v >= 33 && v <= 40 && u >= 43) return 2
    if (v >= 30 && v <= 66 && u < 21) return 0
    return 1
  })
  return frames([
    // ms, disk, ankh lean, cape spread and lift
    [255,0,0,0,0,0],[215,0,-1,1,0,1],[185,1,-2,2,-1,0],
    [165,2,-2,4,-2,-1],[185,2,-2,5,-3,-3],[260,2,-1,6,-4,-4],
    [190,1,-1,5,-4,-3],[160,0,0,3,-3,-2],[145,-1,1,1,-2,-1],
    [170,-1,1,-1,-1,1],[230,-1,1,-2,0,3],[205,-1,0,-2,1,4],
    [180,0,0,-1,1,3],[210,0,0,0,0,2]
  ], ([x,y,lean,spread,lift]) => draw(
    (u,v)=>[fold(spread,21-u,17),fold(fold(lift,21-u,16),67-v,6)],
    (u,v)=>[fold(x,48-v,14),fold(y,48-v,14)],
    (u,v)=>[x+fold(fold(lean,65-v,50)-x,u-43,9),fold(y,52-u,9)],
    (u,v)=>[fold(lean,65-v,50),0]
  ))
}

// The Reaper bows beneath the scythe. The hook rocks back while the
// low end remains buried in the folds. Let the three ragged edges trail.
export function reaper({ src }) {
  const draw = art(src,['Scythe','Train','Hood','Grip'], (u,v) => {
    if (v <= 8 || (v === 9 && u < 22) || (v <= 14 && u > 48) || (v <= 31 && u >= 49)) return 0
    if (v >= 31 && v <= 42 && u >= 36 && u < 49) return 3
    if (u < 27 && v >= 24 && v <= 67) return 1
    return 2
  })
  return frames([
    // ms, bow, shaft, high and low tatters
    [275,0,0,0,0,0],[180,1,1,0,-1,1],[160,1,2,1,-2,0],
    [140,2,3,2,-4,-1],[150,3,3,3,-5,-3],[220,3,3,4,-4,-4],
    [180,2,2,4,-2,-5],[175,1,1,3,0,-4],[150,0,0,2,2,-2],
    [160,-1,-1,1,4,0],[200,-1,-2,-1,4,2],[230,-1,-2,-2,3,4],
    [185,-1,-1,-2,1,3],[205,0,0,-1,0,2],[170,0,0,0,-1,1]
  ], ([x,y,tilt,high,low]) => draw(
    (u,v)=>[fold(tilt,65-v,55),fold(y,38-v,22)],
    (u,v)=>[fold(x,u-13,14),fold(fold(low+fold(high-low,46-v,15),27-u,20),67-v,7)+fold(y,59-v,24)],
    (u,v)=>[fold(x,53-v,23),fold(y,50-v,26)],
    (u,v)=>[fold(tilt,65-v,55),fold(y,46-v,20)]
  ))
}

// Sandman checks the sky with his palm. Pitch the umbrella about the
// shaft and let the little tassel swing after the canopy stops.
export function sandman({ src }) {
  const draw = art(src,['Coat','Canopy','Tassel','Palm'], (u,v) => {
    if (v < 16 || (v <= 27 && u <= 27 && u >= 23) || (v <= 22 && u < 23)) return 1
    if (v >= 23 && v <= 31 && u < 24) return 2
    if (u >= 40 && v >= 29 && v <= 45 && (v >= 32 || u > 43)) return 3
    return 0
  })
  return frames([
    // ms, back, canopy, tassel, wrist
    [230,0,0,0,0,0],[135,1,-1,1,-1,-1],[135,1,-2,3,-2,-2],
    [195,1,-2,4,-3,-3],[175,1,-2,5,-2,-4],[140,0,-1,4,0,-5],
    [130,-1,0,2,2,-4],[125,-1,1,0,3,-2],[140,-1,1,-2,3,0],
    [150,0,1,-4,2,1],[185,0,1,-4,0,2],[210,1,0,-3,-2,2],
    [170,1,0,-2,-2,1],[190,0,0,0,-1,0]
  ], ([x,y,pitch,tassel,wrist]) => draw(
    (u,v)=>[fold(x,51-v,13),fold(y,51-v,13)],
    (u,v)=>[x+fold(pitch,27-v,22),y+Math.sign(u-24)*fold(pitch,Math.abs(u-24),20)],
    (u,v)=>[x+fold(tassel,v-23,6),y],
    (u,v)=>[x,y+fold(wrist,u-40,12)]
  ))
}
