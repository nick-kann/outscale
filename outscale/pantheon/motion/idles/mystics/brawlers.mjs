import { art, fold, frames, ink } from './pixels.mjs'

// The monster inches both open hands forward, the lower one lagging.
// He arrests his weight over the lead boot before the fingers fall back.
export function monster({ src }) {
  const draw = art(src,['Overcoat','High arm','Low arm','Tails'], (u,v) => {
    if (u >= 39 && v >= 13 && v <= 27 || u >= 46 && v < 27) return 1
    if (u >= 28 && v >= 28 && v <= 39) return 2
    if (u < 18 && v >= 34 && v <= 64) return 3
    return 0
  })
  return frames([
    // ms, shoulders, high hand, low hand, tails
    [285,0,0,0,0,0,0,0],[230,-1,0,0,1,-1,1,0],[185,-1,-1,0,0,-1,1,1],
    [140,0,-2,1,-1,0,0,2],[135,1,-2,2,-3,0,-1,3],[145,2,-2,3,-4,1,-1,3],
    [200,3,-1,4,-4,2,-2,2],[235,3,0,4,-3,3,-2,0],[210,3,1,3,-2,3,-1,-2],
    [170,2,2,2,0,2,0,-3],[150,1,2,1,2,1,1,-3],[190,0,1,0,3,0,2,-2],
    [210,0,0,-1,2,0,1,-1],[180,0,0,-1,1,0,0,0]
  ], ([x,y,hx,hy,lx,ly,coat]) => draw(
    (u,v)=>[fold(x,53-v,16),fold(y,53-v,13)],
    (u,v)=>[x+fold(hx,u-39,16),y+fold(hy,u-39,14)],
    (u,v)=>[x+fold(lx,u-28,11),y+fold(ly,u-28,12)],
    (u,v)=>[fold(x,55-v,19)+fold(coat,18-u,14),fold(y,65-v,20)]
  ))
}

// The Invisible Man pulls a loose strip taut. Give the long free end
// two separate bends so the ripple reaches the tip after the glove stops.
export function invisible({ src }) {
  const draw = art(src,['Coat','Loose wrapping','Glove','Face strip'], (u,v) => {
    if (v <= 20 && u < 35 && (v < 17 || u < 23)) return 1
    if (v >= 14 && v <= 19 && u >= 50 && u < 58) return 3
    if (u >= 49 && v >= 11 && v <= 33) return 2
    return 0
  })
  return frames([
    // ms, collar, glove, middle fold and free end
    [272,0,0,0,0,0,0],[175,0,1,-1,1,-1,0],[120,-1,1,-2,1,-2,-1],
    [115,-1,0,0,0,-1,-3],[115,-1,-1,2,-1,1,-4],[125,0,-2,4,-1,3,-3],
    [185,0,-2,5,-2,3,0],[210,0,-1,5,-2,2,3],[155,1,0,4,-1,0,5],
    [150,1,1,3,0,-2,4],[165,1,1,1,1,-3,1],[185,1,1,0,2,-2,-2],
    [210,0,0,0,1,0,-3],[200,0,0,0,0,1,-2]
  ], ([x,y,reach,lift,middle,end]) => draw(
    (u,v)=>[fold(x,47-v,14),fold(y,47-v,14)],
    (u,v)=>[x,y+fold(middle,35-u,13)+fold(end-middle,22-u,16)],
    (u,v)=>[x+fold(reach,u-49,10),y+fold(lift,31-v,11)],
    (u,v)=>[x+fold(reach,u-49,10),y+fold(lift,u-49,9)]
  ))
}

// Santa gives the bag a short heave. The bow rises last and drops
// first. The pompom and beard continue moving after the buckle stops.
export function santa({ src }) {
  const draw = art(src,['Suit','Sack','Bow','Pompom','Beard','Mitten'], (u,v) => {
    if (u <= 21 && v <= 21) return 2
    if (u <= 24 && v <= 50) return 1
    if (u <= 31 && v <= 17) return 3
    if (u >= 57 && v >= 35 && v <= 36) return 5
    if (u >= 40 && v >= 19 && v <= 36) return 4
    if (u >= 53 && v >= 37 && v <= 48) return 5
    return 0
  })
  return frames([
    // ms, belt, sack, bow, pompom, beard, forward mitten
    [275,0,0,0,0,0,0,0],[160,1,1,1,0,-1,0,1],[145,2,2,3,2,0,0,2],
    [160,2,2,4,4,2,1,2],[115,1,1,2,4,3,2,1],[110,0,-1,-1,1,2,2,0],
    [105,-1,-2,-4,-3,1,1,-1],[135,-1,-3,-5,-6,-1,0,-2],
    [175,-1,-3,-5,-7,-3,-2,-3],[155,-1,-2,-4,-5,-4,-2,-3],
    [155,0,-1,-2,-2,-3,-1,-2],[185,1,0,0,1,-1,0,-1],
    [210,1,1,1,2,1,1,0],[240,0,0,1,1,2,1,0],[180,0,0,0,0,1,0,0]
  ], ([x,y,bag,bow,pom,beard,fist]) => draw(
    (u,v)=>[fold(x,53-v,12),fold(y,53-v,14)],
    (u,v)=>[x,y+fold(bag-y,25-u,13)],
    (u,v)=>[x,bag+fold(bow-bag,22-v,9)],
    (u,v)=>[x,y+fold(pom,32-u,8)],
    (u,v)=>[x,y+fold(beard,u-40,14)],
    (u,v)=>[x,y+fold(fist,u-52,8)]
  ))
}

// The Gingerbread Man cocks a fist, winks and turns the icing line up
// at the corners. Leave both cookie shoes and their icing untouched.
export function gingerbread({ src }) {
  const draw = art(src,['Cookie','Left fist','Right fist','Face'], (u,v) => {
    if (v < 36 || (u >= 30 && u <= 44 && v <= 39)) return 3
    if (u <= 27 && v < 50) return 1
    if (u >= 40 && v <= 49) return 2
    return 0
  })
  return frames([
    // ms, waist, left arm, right arm, tilt, smile
    [205,0,0,0,0,0,0],[145,1,1,-1,1,1,0],[130,2,2,-2,2,1,0],
    [110,1,1,-2,1,0,0],[100,0,-1,-1,-1,-1,1],[100,-1,-2,1,-3,-2,2],
    [110,-2,-3,2,-5,-2,3],[185,-2,-3,3,-5,-1,2],[145,-1,-2,3,-4,-1,2],
    [115,0,0,2,-2,0,1],[125,1,1,1,0,1,1],[145,1,2,-1,1,2,0],
    [160,1,1,-2,1,1,0],[180,0,0,-2,0,1,0],[165,0,0,-1,0,0,0]
  ], ([x,y,left,right,tilt,smile]) => {
    const p = draw((u,v)=>[fold(x,54-v,10),fold(y,54-v,9)],
      (u,v)=>[x,y+fold(left,28-u,8)],(u,v)=>[x,y+fold(right,u-39,8)],
      (u,v)=>[x+fold(tilt,40-v,10),y])
    if (smile) {
      const u=36+x+tilt, v=30+y
      ink(p.Face,u,v+3,smile===1?'     b':'b    b','bbbbbb')
      if (smile===3) ink(p.Face,u,v,'44444','b000b','44444')
    }
    return p
  })
}

// The werewolf draws one claw up to his muzzle, closes it, then releases
// it. The torn strips on his back whip up when he sinks into the crouch.
export function werewolf({ src }) {
  const draw = art(src,['Fur','Hanging cloth','Raised claw','Braced paw'], (u,v) => {
    if (u >= 45 && v >= 18 && v <= 38) return 2
    if (v >= 20 && v <= 43 && (u < 14 || (u < 22 && v < 31))) return 1
    if (u <= 20 && v >= 31 && v <= 53) return 3
    return 0
  })
  return frames([
    // ms, hips, claw, curl, cloth, near paw
    [235,0,0,0,0,0,0,0],[150,-1,-1,-1,-1,0,1,1],[125,-1,-2,-2,-2,1,3,2],
    [130,-2,-3,-3,-3,2,4,2],[150,-2,-3,-4,-4,3,3,1],[170,-1,-2,-4,-4,4,1,0],
    [125,0,-1,-3,-3,4,-1,-1],[110,1,1,-2,-1,3,-3,-2],
    [115,2,2,0,1,2,-5,-2],[140,2,2,2,2,1,-4,-1],[175,2,1,3,2,0,-2,0],
    [190,1,1,3,1,0,1,1],[185,1,0,2,0,0,2,1],[210,0,0,1,-1,0,1,0]
  ], ([x,y,reach,lift,curl,rags,paw]) => draw(
    (u,v)=>[fold(x,51-v,11),fold(y,51-v,12)],
    (u,v)=>[x,y+fold(rags,22-u,16)],
    (u,v)=>[x+fold(reach,35-v,9)-fold(curl,26-v,7),y+fold(lift,35-v,9)+fold(curl,25-v,6)],
    (u,v)=>[x+fold(paw,v-32,16),y]
  ))
}

// Bigfoot rolls the shoulders, first one, then the other. Both long
// arms hang from the armpits and swing past the thighs on different beats.
export function bigfoot({ src }) {
  const draw = art(src,['Torso','Far arm','Near arm','Brow'], (u,v) => {
    if (u < 22 && v >= 24 && v <= 51) return 2
    if (u >= (v <= 34 ? 41 : v <= 39 ? 40 : v <= 42 ? 43 : 46) && v >= 26 && v <= 53) return 1
    if (v < 18) return 3
    return 0
  })
  return frames([
    // ms, weight, far arm, near arm, chin
    [285,0,0,0,0,0,0],[210,1,0,1,-1,-1,0],[175,2,1,2,-3,-1,0],
    [175,2,2,4,-4,-2,1],[170,2,2,5,-5,-2,1],[195,1,1,6,-4,-2,0],
    [190,0,0,5,-2,-1,0],[165,-1,-1,3,0,1,-1],[155,-2,-2,1,2,2,-2],
    [175,-2,-2,-1,3,3,-2],[235,-2,-2,-2,4,3,-1],[190,-1,-1,-3,4,2,0],
    [190,-1,0,-2,3,1,0],[175,0,0,-1,2,0,1],[170,0,0,0,1,0,1]
  ], ([x,y,far,near,roll,chin]) => draw(
    (u,v)=>[fold(x,46-v,15),fold(y,46-v,15)],
    (u,v)=>[x+fold(far,v-26,18),y+fold(-roll,v-26,15)],
    (u,v)=>[x+fold(near,v-25,17),y+fold(roll,v-26,16)],
    (u,v)=>[x+fold(chin,19-v,9),y]
  ))
}
