import { art, fold, frames, ink } from './pixels.mjs'

// Snow Queen lifts her hand, the snowflake floats free, then drops
// softly back. The locks behind the crown sweep in the opposite direction.
export function snowqueen({ src }) {
  const draw = art(src, ['Gown','Hair','Wrist','Crystal'], (u,v) => {
    if (u >= 49 && v <= 18) return 3
    if (v <= 31 && u >= (v <= 25 ? 48 : 46)) return 2
    if (v <= 29 && u < 28) return 1
    return 0
  }, 'Crystal')
  return frames([
    // ms, head, wrist, crystal center relative to rest, hair
    [265,0,0,0,0,0,0],[170,0,-1,-1,0,-1,1],[130,0,-1,-2,0,-3,2],
    [115,1,-2,-3,1,-5,1],[130,1,-2,-4,2,-7,0],[185,1,-2,-4,3,-9,-2],
    [205,1,-1,-3,3,-10,-4],[190,0,0,-2,2,-9,-5],[155,0,0,-1,1,-7,-3],
    [135,-1,1,0,0,-4,-1],[160,-1,1,1,-1,-1,1],[210,-1,1,1,-1,1,3],
    [235,0,1,1,0,1,2],[175,0,0,0,0,0,1]
  ], ([x,y,palm,cx,cy,hair]) => {
    const p = draw((u,v)=>[fold(x,47-v,13),fold(y,47-v,13)],
      (u,v)=>[x,y+fold(hair,28-u,16)],
      (u,v)=>[x,y+fold(palm-y,u-46,7)],[cx,cy])
    if (cy < -6) ink(p.Crystal,55+cx,12+cy,' c','ccc',' c')
    return p
  })
}

// Odin inclines Gungnir without moving the tip at the ground. His raven
// peeks over his shoulder first, the beard moves after the chin.
export function odin({ src }) {
  const draw = art(src, ['Cloak','King','Raven','Beard','Spear'], (u,v) => {
    if (v <= 28 && u >= 51 || v >= 29 && v <= 37 && u >= 49 ||
      v >= 38 && u >= 53 && u <= 56) return 4
    if (v >= 11 && v <= 26 && u <= (v < 22 ? 22 : 35-v)) return 2
    if (v >= 16 && v <= 34 && u >= 37) return 3
    if (u <= 23 && v >= 29 && v < 66) return 0
    return 1
  })
  return frames([
    // ms, back, spear, raven, beard, cloak
    [280,0,0,0,0,0,0],[160,0,0,0,-2,0,1],[160,0,-1,1,-4,1,1],
    [210,1,-2,2,-5,2,0],[180,1,-2,4,-4,1,-1],[180,1,-2,5,-2,0,-2],
    [210,1,-1,5,-1,-2,-3],[175,1,0,4,0,-3,-4],[150,0,1,3,0,-2,-3],
    [180,0,1,1,1,-1,-2],[225,-1,1,-1,1,1,-1],[215,-1,1,-2,0,2,1],
    [200,-1,0,-2,0,2,2],[195,0,0,-1,0,1,2],[165,0,0,0,0,0,1]
  ], ([x,y,lean,bird,beard,train]) => draw(
    (u,v)=>[fold(train,24-u,20),fold(y,52-v,20)],
    (u,v)=>[fold(x,51-v,14),fold(y,51-v,16)],
    (u,v)=>[x+fold(-bird,24-v,28),y+fold(bird,24-v,12)],
    (u,v)=>[x+fold(beard,v-17,14),y],
    (u,v)=>[fold(lean,62-v,48),0]
  ))
}

// Hades cradles an ember beside his cheek. Redraw the top of the coal
// in six shapes with a separate white-hot center, leaving each finger intact.
export function hades({ src }) {
  const draw = art(src, ['Robe and fork','Fire hand','Ember'], (u,v) => {
    if (v <= 18 && u < 16) return 2
    if (v <= 37 && u < (v < 24 ? 17 : 19)) return 1
    return 0
  })
  const fire = [
    [],['    4','   484','  4984',' 449984',' 489b84','  8994'],
    [' 4',' 44','  84','  49  4','  894 4','  9a849',' 49b994',' 489984'],
    ['  4','  84','   84','   94   4','   984  4','  4898 48','  89a9494',' 49ba9984',' 49ba984',' 4899984'],
    ['      4','     48','     94','    984','   4994',' 4 8b94',' 849b984','  99b994',' 4899984'],
    ['       4','      48','     484','    4984','   49a84','  489994','  89984'],
    ['     4','    49','   4984','  48998','  89984']
  ]
  return frames([
    // ms, chest, curled arm, flame drawing
    [220,0,0,0,0,0],[155,0,-1,0,-1,1],[120,0,-1,0,-2,2],
    [135,-1,-2,1,-3,3],[140,-1,-2,2,-4,4],[170,-1,-2,3,-4,5],
    [170,-1,-1,3,-3,6],[110,0,0,2,-2,2],[120,0,1,1,0,3],
    [135,1,1,0,1,4],[175,1,1,-1,2,5],[210,1,0,-2,2,6],
    [190,0,0,-2,1,1],[150,0,0,-1,0,2],[190,0,0,0,0,6]
  ], ([x,y,reach,lift,lick]) => {
    const p = draw(
      (u,v)=>[fold(x,48-u,13),fold(y,48-u,12)].map(n=>fold(n,47-v,13)),
      (u,v)=>[x+fold(reach,19-u,7), y+fold(lift-y,37-v,10)],
      [x+reach,lift]
    )
    if (lick) {
      p.Ember.fill(-1)
      ink(p.Ember,5+x+reach,19+lift-fire[lick].length,...fire[lick])
    }
    return p
  })
}

// Athena offers the owl a higher perch above the still shield. It
// tucks its head, looks away, then looks back with both eyes open.
export function athena({ src }) {
  const draw = art(src, ['Aegis and hem','Athena','Gauntlet','Owl'], (u,v) => {
    if (v >= 36) return 0
    if (u >= 44 && v <= 24) return 3
    if (u >= 40 && v <= 33) return 2
    return 1
  })
  const glance = [
    [],['1455c4c55','37633a3971','3c563c1971','14c7c45771'],
    ['1455c4c55','37633a3971','3111311191','14c7c45771'],
    ['14555c4c5','347633a391','35c563c191','114c7c4571'],
    ['145555c4c','3447633a31','345c563c11','1414c7c451']
  ]
  return frames([
    // ms, posture, perch, owl's head, gaze
    [238,0,0,0,0,0],[160,0,-1,-1,0,0],[155,0,-1,-2,1,1],
    [105,-1,-1,-3,1,2],[150,-1,-2,-4,0,3],[175,-1,-2,-5,-1,4],
    [245,0,-2,-5,-2,4],[195,0,-1,-4,-2,4],[170,1,-1,-3,-1,3],
    [145,1,0,-2,0,3],[110,1,1,-1,1,2],[190,1,1,0,1,0],
    [220,0,1,1,0,0],[230,0,0,1,-1,0]
  ], ([x,y,lift,head,gaze]) => {
    const p = draw([0,0],(u,v)=>[fold(x,36-v,9),fold(y,36-v,9)],
      (u,v)=>[x,y+fold(lift-y,u-40,10)],
      (u,v)=>[x,lift+fold(head,20-v,5)])
    if (gaze) ink(p.Owl,49+x,12+lift+head,...glance[gaze])
    return p
  })
}

// Nightingale lets the lantern swing from its bail, keeping the chimney
// upright and revealing the white apron underneath as the light clears it.
export function nightingale({ src }) {
  const draw = art(src,['Apron','Lamp','Free hand'], (u,v) => {
    if (v >= 35 && v <= 52 && u >= 32 && u <= 41) return 1
    if (v >= 27 && v <= 40 && u >= 45) return 2
    return 0
  })
  return frames([
    // ms, stride, arm, lantern, wick
    [240,0,0,0,0,0],[170,0,-1,-1,-2,0],[150,1,-1,-2,-3,1],
    [155,1,-2,-3,-4,2],[180,2,-2,-4,-3,1],[200,2,-2,-4,-1,0],
    [165,2,-1,-3,2,1],[160,1,0,-2,4,2],[185,0,0,0,5,1],
    [190,-1,1,1,4,0],[205,-1,1,1,3,0],[145,-1,0,2,1,1],
    [155,0,0,1,-1,2],[190,0,0,0,-2,1],[160,0,0,0,-1,0]
  ], ([x,y,arm,swing,wick]) => {
    const p = draw((u,v)=>[fold(x,57-v,16),fold(y,57-v,16)],
      (u,v)=>[x+fold(swing,v-35,7),y],
      (u,v)=>[x,y+fold(arm,u-45,9)])
    if (swing || x || y) {
      ink(p.Apron,32+x,39+y,'999999990','b99999990','bb9999990','bbb999990',
        'bbbb99990','bbbb9999b','bbbbb99bb','bbbb4bbbb','bbb44bbbb','bb444bbbb','4444bbbbb',
        '444bbbbbb','44bbbbbbb','4bbbbbbbb','bbbbbbbbb')
    }
    if (wick) ink(p.Lamp,36+x+swing,43+y,wick===2?'cc':'ac','cc','cc','bc')
    return p
  })
}

// Leonardo lowers the parchment to look over it, then leans in again.
// The paper edge turns up before the left thumb changes its grip.
export function leonardo({ src }) {
  const draw = art(src,['Scholar','Parchment','Reading hand','Beard'], (u,v) => {
    if (u >= 39 && v <= 30) return 1
    if (u >= 32 && v >= 25 && v <= 41) return 2
    if (u >= 23 && u < 32 && v >= 20 && v <= 39) return 3
    return 0
  })
  return frames([
    // ms, eyes, book height, curl, beard
    [285,0,0,0,0,0],[170,-1,-1,1,1,0],[160,-1,-2,2,2,1],
    [190,-2,-2,3,2,2],[225,-2,-2,4,1,3],[175,-1,-1,3,0,3],
    [140,0,0,2,-1,2],[125,1,1,1,-2,1],[150,1,1,0,-2,0],
    [155,1,2,-2,-3,-1],[245,1,2,-3,-2,-2],[190,1,1,-3,-1,-2],
    [165,0,1,-2,0,-1],[185,0,0,-1,0,0]
  ], ([x,y,book,curl,beard]) => draw(
    (u,v)=>[fold(x,49-v,18),fold(y,49-v,18)],
    (u,v)=>[fold(x,50-u,20),book+fold(curl,u-45,12)],
    (u,v)=>[fold(x,50-u,20),fold(y,41-v,18)+fold(book,41-v,12)],
    (u,v)=>[x+fold(beard,v-24,14),y]
  ))
}
