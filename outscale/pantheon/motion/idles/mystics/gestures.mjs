import { art, fold, frames, ink } from './pixels.mjs'

// The Mummy feels ahead with one hand, then the other. The two trailing
// strips and the loose wrap at the elbow each have their own timing.
export function mummy({ src }) {
  const draw = art(src,['Shroud','Head wrap','Waist strip','High arm','Low arm','Elbow wrap'], (u,v) => {
    if (v <= 19 && u < (v < 12 ? 26 : 15)) return 1
    if (v >= 24 && v <= 37 && u < 13) return 2
    if (v >= 12 && v < 24 && u >= (v < 18 ? 44 : 34)) return 3
    if (v >= 24 && u >= 30 && v <= 31 || u >= 46 && v === 32) return 4
    if (v >= 32 && v <= 44 && u >= 34) return 5
    return 0
  })
  return frames([
    // ms, spine, high arm, low arm, crown, waist, elbow
    [273,0,0,0,0,0,0,0],[175,0,-1,-2,1,1,1,1],
    [165,1,-2,-3,2,3,2,2],[180,2,-2,-4,3,4,2,3],
    [195,2,-2,-3,3,2,0,2],[175,2,-1,-2,1,0,-1,1],
    [150,1,0,0,-1,-2,-3,-1],[135,0,1,1,-3,-4,-4,-2],
    [145,0,2,2,-3,-5,-3,-3],[185,-1,2,2,-3,-3,-1,-3],
    [220,-1,1,2,-3,-1,1,-1],[185,-1,0,2,-3,1,2,1],
    [170,-1,0,1,-1,3,3,2],[170,0,0,0,0,2,2,2],[155,0,0,0,0,1,0,1]
  ], ([x,y,high,low,crown,waist,elbow]) => draw(
    (u,v)=>[fold(x,44-v,11),fold(y,44-v,11)],
    (u,v)=>[x,y+fold(crown,25-u,19)],
    (u,v)=>[x,y+fold(waist,14-u,10)],
    (u,v)=>[x+fold(-high,u-34,42),y+fold(high,u-34,20)],
    (u,v)=>[x+fold(-low,u-30,34),y+fold(low,u-30,17)],
    (u,v)=>[x+fold(elbow,v-32,11),y+fold(low,9,17)]
  ))
}

// The Cyclops takes the weight on bent elbows, then presses up. The
// rock and the two grips stay on one plate. Expose the dark curls as
// the boulder clears his brow and narrow the eye for the effort.
export function cyclops({ src }) {
  const draw = art(src,['Chest','Forearms','Boulder and palms'], (u,v) => {
    if (v <= 18) return 2
    if (v <= 32 && (u <= 18 || u >= 52)) return 1
    return 0
  })
  return frames([
    // ms, shoulders, overhead extension, eye
    [300,0,0,0,0],[220,-1,1,0,0],[185,-1,2,0,1],[175,-1,3,0,1],
    [130,0,2,-1,2],[105,0,1,-2,2],[115,1,0,-3,1],[140,1,-1,-4,1],
    [185,1,-2,-4,0],[280,1,-2,-3,0],[210,0,-2,-2,0],[185,0,-1,-2,0],
    [180,-1,-1,-1,0],[210,-1,0,-1,0],[195,0,0,-1,0]
  ], ([x,y,extension,eye]) => {
    const p = draw((u,v)=>[fold(x,51-v,12),fold(y,51-v,14)],
      (u,v)=>[x,y+fold(extension,32-v,13)],[x,y+extension])
    if (extension) ink(p.Chest,21+x,15+y,'      1111111111111111',
      '   1111666111111166611111','1116661166661166611661111111111','11611661116666611116666111111111')
    if (eye) {
      ink(p.Chest,39+x,24+y,'3166888811','161111111')
      if (eye===2) ink(p.Chest,39+x,26+y,'61bbbbb61','111111111','166888611')
    }
    return p
  })
}

// Loki leans close as the snake lifts out of the coil, flicks its
// forked tongue twice and settles into the palm. The hair follows.
export function loki({ src }) {
  const draw = art(src,['Loki','Hair','Palm','Serpent'], (u,v) => {
    if (u >= 47 && v <= 21) return 3
    if (u >= 41 && v <= 37 && (v >= 25 || u >= 46)) return 2
    if (u <= 31 && v <= 19) return 1
    return 0
  })
  const tongue = [[],['54',' 5'],['544','  55','   45'],['544  4','  555','     4']]
  return frames([
    // ms, head, hand, snake lean and rise, tongue, hair
    [225,0,0,0,0,0,0,0],[170,1,1,0,-1,0,0,-1],[145,1,1,-1,-2,-1,0,-2],
    [125,1,1,-2,-2,-2,0,-4],[135,1,0,-3,0,-3,1,-3],[105,0,0,-3,2,-3,2,-1],
    [110,0,-1,-3,3,-3,3,1],[125,-1,-1,-3,3,-3,1,3],
    [110,-1,-2,-2,2,-2,0,4],[110,-1,-2,-2,2,-2,2,3],
    [135,-1,-1,-1,1,-1,3,2],[140,-1,0,0,0,0,1,0],
    [155,0,1,1,-1,1,0,-1],[170,0,1,1,-2,1,0,-2],[210,0,0,1,-1,0,0,-1]
  ], ([x,y,hand,lean,rise,flick,hair]) => {
    const p = draw((u,v)=>[fold(x,42-v,10),fold(y,42-v,12)],
      (u,v)=>[x,y+fold(hair,32-u,19)],
      (u,v)=>[x,y+fold(hand,u-41,8)],
      (u,v)=>[x+fold(lean,22-v,8),y+hand+fold(rise,22-v,8)])
    if (flick) {
      // Clear the resting tongue and its overlap before drawing the fork.
      for (const layer of [p.Serpent, p.Underpainting])
        ink(layer,57+x+lean,15+y+hand+rise,' ...',' ....','.....','.....')
      ink(p.Serpent,58+x+lean,15+y+hand+rise,...tongue[flick])
    }
    return p
  })
}

// Sun Tzu leans over the bamboo text. Let the top roller dip and
// unroll two columns while the hand stays at the bottom corner.
export function suntzu({ src }) {
  const draw = art(src,['Reader','Ribbon','Text','Top roller'], (u,v) => {
    if (u >= 50 && v >= 28 && v <= 36) return 3
    if (v >= 29 && v <= 49 && u >= (v < 38 ? 41 : v < 44 ? 39 : 36)) return 2
    if (v >= 18 && v <= 25 && u <= 28) return 1
    return 0
  })
  return frames([
    // ms, posture, roll angle, paper width, ribbon
    [279,0,0,0,0,0],[210,1,1,1,0,-1],[200,2,2,2,0,-2],
    [215,2,2,3,1,-3],[170,2,2,4,2,-2],[170,1,1,3,2,-1],
    [170,0,0,2,2,1],[155,-1,-1,0,2,2],[185,-1,-2,-2,1,4],
    [265,-2,-2,-3,0,4],[220,-2,-2,-3,0,2],[165,-1,-1,-2,0,1],
    [185,0,-1,-1,0,0],[230,0,0,0,0,-1]
  ], ([x,y,angle,width,tail]) => {
    const p = draw((u,v)=>[fold(x,47-v,14),fold(y,47-v,14)],
      (u,v)=>[x,y+fold(tail,28-u,18)],
      (u,v)=>[fold(width,u-40,10),fold(angle,u-38,15)],
      [width,angle])
    if (width) {
      ink(p.Text,49+width,35+angle,'78','aa','a8','aa')
      if (width===2) ink(p.Text,47+width,35+angle,'aa','a7','88','aa')
    }
    return p
  })
}

// Jack Frost balances on a single skate. The blade dips and turns
// back up as the two scarf ends cross, then the rear arm catches him.
export function frost({ src }) {
  const draw = art(src,['Skater','Arm','Blade','Upper scarf','Lower scarf'], (u,v) => {
    if (u >= 41 && v <= 30) return 2
    if (u <= 30 && v >= 32 && v <= 41) return 1
    if (u <= 28 && v >= 21 && v <= 35) {
      if (u <= 6 && v < 27 || v <= 25 || u >= 20 && v <= 28) return 3
      return 4
    }
    return 0
  })
  return frames([
    // ms, shoulders, blade, scarf ends, arm
    [220,0,0,0,0,0,0,0],[125,1,1,1,1,-1,0,-1],[115,2,1,2,2,-2,-1,-2],
    [120,2,2,4,3,-4,-2,-3],[150,2,2,5,3,-5,-3,-3],
    [120,1,1,3,2,-3,-4,-2],[110,0,0,0,1,0,-3,0],
    [105,-1,-1,-1,-1,2,0,1],[115,-2,-2,-3,-2,4,2,2],
    [140,-2,-2,-5,-2,5,4,3],[170,-2,-2,-5,-2,4,5,4],
    [160,-1,-1,-3,-2,2,3,3],[140,0,0,-2,-2,0,2,2],
    [165,0,0,-1,-1,-2,1,1],[180,0,0,0,0,-1,0,0]
  ], ([x,y,tilt,rise,top,bottom,hand]) => draw(
    (u,v)=>[fold(x,50-v,12),fold(y,50-v,12)],
    (u,v)=>[x,y+fold(hand,30-u,12)],
    (u,v)=>[x+fold(tilt,28-v,20),y+fold(rise,u-41,13)],
    (u,v)=>[x,y+fold(top,28-u,21)],
    (u,v)=>[x,y+fold(bottom,26-u,18)]
  ))
}
