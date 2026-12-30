import { cels, edge } from './cels.mjs'

// Ease out of the draw, dip the bow, then pull the gold shaft
// back to eye level. Keep the string seated at the nock throughout.
function apollo({src}) {
  // ms, shoulders, nock, wrist, cloth
  return cels(src,['Sash','Archer','Bow','Arrow'],[
    [295],[175,0,1,1,0],[145,1,2,2,-1],[140,1,3,3,-2],
    [180,1,3,4,-3],[170,0,3,4,-4],[130,0,2,3,-4],
    [115,-1,1,2,-3],[110,-1,0,1,-2],[105,-2,-1,0,-1],
    [150,-2,-1,-1,0],[210,-2,0,-1,1],[170,-1,0,0,2],[150,0,0,0,1]
  ], ({pixels,put,row},y,nock,drop,sash) => {
    // One slope from cheek through grip to point, including the exposed
    // length ahead of the bow. The arrowhead travels with the shaft.
    const height = u => y + Math.round((u - 33 - nock) * drop / (18 - nock))
    pixels((u,v,c) => {
      if (u >= 56 && v>=21 && v<=24) {
        put('Arrow',u+nock,v+height(56+nock),c)
      } else if ((v===22 || v===23) && u>=34) {
        if (u===50 || u===51) put('Bow',u,v+y+drop,c)
      } else if (u >= (v < 20 ? 35 : v<=30 ? 34 : v<=33 ? 36 : v<=36 ? 37 : v<=40 ? 39 : 41) && v<=46) {
        const dx = v>=34 && u>42?0:edge(51-u,nock,6,10,14)
        const dip = edge(u,drop,36,40,44,48)
        put('Bow',u+dx,v+y+dip,c)
        if (u<46 && v<22 && c>=0 && nock<0) put('Lining',u,v+y+dip,c)
        if (v>=22 && v<=28 && nock<0) put('Lining',u,v+y+dip,c)
      } else if (u<19 && v>=33 && v<=54) {
        put('Sash',u,v+edge(19-u,sash,3,6,9,12),c)
      } else if (v<34) {
        const dx = v>=22 && v<=29 ? edge(u,nock,20,25,30) : 0
        if (dx>0) put('Lining',u,v+y,c)
        put('Archer',u+dx,v+y,c,v===33&&y<0 ? 33:v+y)
      } else put('Stance',u,v,c)
    })
    for (let u=34+nock; u<56+nock; u++) {
      const dy = height(u)
      put('Arrow',u,22+dy,u<50 ? 3 : u===50 ? 5 : u===51 ? 9 : 4)
      put('Arrow',u,23+dy,0)
    }
    // Continue the upper arm under the nocking fingers.
    if (nock>0) {
      row(34,25+y,'8888')
      row(34,26+y,'8888')
      row(34,27+y,'7777')
      row(34,28+y,'0000')
    }
  })
}

// Offer the sack, let its weight drag on the paw, then haul it
// back up. The knot changes direction before the heavy bottom.
function puss({src}) {
  // ms, chin, elbow, knot, sack, tail
  return cels(src,['Tail','Cat','Paw','Sack'],[
    [260],[150,0,1,0,0,1],[140,1,2,0,-1,2],[135,1,3,1,-2,3],
    [145,1,3,1,-1,2],[140,0,2,1,1,1],[105,-1,0,0,3,0],
    [105,-2,-1,-1,4,-1],[145,-2,-2,-1,3,-2],[210,-2,-2,-1,1,-3],
    [170,-1,-1,0,-2,-2],[140,0,0,0,-3,-1],[145,0,0,0,-2,0],[175,0,0,0,-1,1]
  ], ({pixels,put,row},y,elbow,knot,swing,tail) => {
    pixels((u,v,c) => {
      if (u>=43 && v>=43) {
        const dx=knot+edge(v,swing,45,47,49,51)
        put('Sack',u+dx,v+y+elbow,c)
      } else if (u>=39 && v<44) {
        put('Paw',u+edge(u,knot,45),v+y+edge(u,elbow,40,42,44),c)
      } else if (v<48) put('Cat',u,v+y,c,v===47&&y<0?47:v+y)
      else if (v>=53 && u<=15) put('Tail',u,v+edge(16-u,tail,2,4,6),c)
      else put('Stance',u,v,c)
    })
    if (knot) row(47+knot,42+y+elbow,'0770')
  })
}

// A runner balancing on the rear toe. Draw the raised foot a little
// closer to the thigh, then let the helmet and staff wings answer.
function hermes({src}) {
  // ms, lift, sandal, staff wings, scarf
  return cels(src,['Scarf','Runner','Sandal','Wings'],[
    [245],[135,-1,0,1,0],[115,-2,1,2,1],[110,-3,2,1,2],
    [145,-3,3,-1,2],[125,-2,3,-2,1],[125,-1,2,-2,-1],
    [120,0,1,-1,-2],[150,1,0,0,-3],[145,1,-1,2,-2],
    [130,0,-1,3,-1],[130,-1,-1,1,1],[155,-1,0,-1,2],[185,0,0,-1,1],
    [140,0,0,0,-1]
  ], ({pixels,put,row},y,kick,wing,scarf) => {
    pixels((u,v,c) => {
      if (v<24 && u>=47) {
        const d=edge(Math.abs(u-55),wing,3,5,7)
        put('Wings',u,v+y+d,c)
      } else if (u>=31 && v>=46) {
        put('Sandal',u-edge(v,kick,49,52,55),v+y,c)
      } else if (v>=36 && v<=51 && u<19 && (u>15 || v>=38)) {
        put('Scarf',u,v+y+edge(20-u,scarf,4,8,11),c)
      } else if (v<=52) put('Runner',u,v+y,c,v===52&&y<0?52:v+y)
      else put('Stance',u,v,c)
    })
    if (kick>1) row(37-kick,55+y,'b2b18')
  })
}

// Lift the lamp into the light and watch the flame curl back.
// The wick stays at the original tip. Each little flame is a new cel.
const fire = [
  ['9','99','c9','9'],
  [' 9','99','c9','9'],
  ['  9',' 9','9c9','c99','9'],
  [' 9',' 99',' 9c9','9cc9','9b9','9'],
  ['9','9','99','9c9','9cc9','9b9','9'],
  ['9',' 99','  99',' 9c9',' 9c9','  9'],
  ['9','99',' 9c9','  99','  9'],
  [' 9',' 9','9c9',' 9']
]
function aladdin({src}) {
  // ms, lean, lamp, flame, turban
  return cels(src,['Silk','Prince','Lamp'],[
    [264],[160,0,1,1,0],[140,1,2,2,0],[140,1,1,3,-1],[120,2,0,4,-2],
    [105,2,-1,5,-3],[125,2,-2,6,-3],[175,2,-3,7,-2],[145,2,-4,1,-1],
    [140,1,-4,2,1],[145,1,-3,3,2],[155,0,-2,5,2],
    [140,-1,-1,6,1],[160,-1,0,7,0],[150,0,0,1,-1]
  ], ({pixels,put,row},look,lift,flame,silk) => {
    pixels((u,v,c) => {
      if (u>=54 && v<=23) return
      if (u>=38 && v>=21 && v<=41 && (u>40 || v>=32)) {
        put('Lamp',u,v+edge(u,lift,38,39,40,41),c)
      } else if (u<23 && v<=28) {
        put('Silk',u+look,v+edge(24-u,silk,3,6,9),c)
      } else if (v<=33) put('Prince',u+edge(34-v,look,5,8),v,c)
      else put('Stance',u,v,c)
    })
    const rows=fire[flame], left=55-rows.at(-1).indexOf('9')
    rows.forEach((r,i)=>row(left,24+lift-rows.length+i,r,'Ink'))
  })
}

// One snake tastes the air. Ripple that turn across the crown
// while she reaches out. Both sandals stay visible below the gown.
function medusa({src}) {
  // ms, head, left snake, crown, right snake, reach, tongue
  return cels(src,['Gown','Serpents','Hand'],[
    [245],[145,0,-1,0,0,1],[145,1,-2,0,0,2],[130,1,-3,-1,0,3],
    [110,2,-3,-2,-1,3,1],[105,2,-2,-2,-2,4,2],[130,2,-1,-1,-3,4,1],
    [175,2,0,1,-3,3],[165,1,1,2,-2,2],[150,1,2,2,-1,1],
    [160,0,2,1,0,0],[165,-1,1,0,1,-1],[165,-1,0,-1,2,-2],
    [180,-1,0,-1,1,-1],[165,0,-1,0,1,0]
  ], ({pixels,put,row},x,left,top,right,reach,tongue) => {
    pixels((u,v,c) => {
      if (v<19) {
        const d = u<24?edge(24-u,left,3,6,9):edge(u,right,43,46,49)
        const s = v<10 && u>=25 && u<=35 ? edge(11-v,top,3,5):0
        put('Serpents',u+x+s,v+d,c)
      } else if (u>=40 && v<30) put('Hand',u+x,v-edge(u,reach,42,45,48,51),c)
      else if (v<34) put('Gown',u+edge(34-v,x,2,5),v,c)
      else put('Stance',u,v,c)
    })
    if (tongue) {
      row(13+x,17+left,'9','Ink')
      if (tongue===2) row(12+x,18+left,'9 9','Ink')
    }
  })
}

// The upper point of the cape sails up before the heavier lining.
// Keep the collar and head together through the reach.
function dracula({src}) {
  // ms, lean, claw, wing, lining
  return cels(src,['Cape','Collar','Claw'],[
    [333],[185,1,-1,0,0],[140,2,-2,-1,0],[150,2,-3,-2,0],
    [155,3,-4,-3,-1],[190,3,-5,-4,-2],[230,3,-4,-5,-3],
    [180,2,-3,-4,-4],[160,1,-1,-3,-4],[130,1,0,-1,-3],
    [140,0,1,1,-2],[170,-1,2,2,-1],[195,-1,1,2,1],[205,0,0,1,1]
  ], ({pixels,put},x,claw,wing,hem) => {
    pixels((u,v,c) => {
      if ((u>=49 || (u>=44 && v>=23)) && v<34) {
        put('Claw',u+edge(35-v,x,3,6,9),v+edge(u,claw,46,48,50,52,54),c)
      }
      else if (v>=22 && v<=67 && u<(v<60 ? 21 : v<64 ? 14 : 13)) {
        // Carry the entire pointed hem past the rear ankle. The boot
        // stays planted and the black underside covers the lower calf.
        if (v>=55 && v<=62 && u>=12) put('Lining',u,v,0)
        const top=edge(21-u,wing,3,6,9,12,15)
        const lower=edge(21-u,hem,5,8,11,15)
        const d = v<35?top:lower
        const end=v===34&&lower>top?34+lower:v+d
        for (let j=v+d;j<=end;j++) put('Cape',u+edge(35-j,x,3,6,9),j,c)
      } else if (v<35) put('Collar',u+edge(35-v,x,3,6,9),v,c)
      else put('Stance',u,v,c)
    })
  })
}

// Gather a charge in the raised bolt. Break and redraw the bright
// upper fork on the two quick pulses. Let the free fist rise last.
const arcs = [
  [],
  ['          999','     99999bb9','99999bb99999','9bbb999'],
  ['          9','         99','   999999b9','999bbbbb99','9bbb99999'],
  ['            9999','       99999bb9','   9999bb99999','999bbbb999','9bb99999'],
  ['   99','    9','    99',' 999bb999999','9bbbbbb99999','9b99999'],
  ['               99','             999','           99','         99','    99999b99','9999bbbbb999999','9bb99999']
]
function zeus({src}) {
  // ms, shoulder, fork, fist, cloth
  return cels(src,['Mantle','Thunderer','Bolt','Knuckles'],[
    [300],[170,0,1,0,0],[145,-1,2,0,0],[120,-2,3,0,-1],
    [90,-3,4,-1,-1],[90,-3,5,-1,-2],[140,-3,2,-2,-3],[105,-2,1,-3,-3],
    [95,-2,4,-4,-2],[125,-2,3,-4,-1],[165,-1,2,-3,0],
    [170,0,1,-2,1],[185,1,0,-1,2],[170,1,1,0,1],[165,0,0,0,1]
  ], ({pixels,put,row},y,fork,fist,wind) => {
    pixels((u,v,c) => {
      if (v<=12 || (u<14 && v<=20)) {
        if (fork && u>39 && v<=10) return
        put('Bolt',u,v+y,c)
      } else if (u>=53 && v>=30 && v<=43) put('Knuckles',u,v+edge(u,fist,53,54,55,56),c)
      else if (u<19 && v>30 && v<60) put('Mantle',u,v+edge(19-u,wind,4,8,11),c)
      else if (v<32) put('Thunderer',u,v+y,c,v===31&&y<0?31:v+y)
      else put('Stance',u,v,c)
    })
    const bolt=arcs[fork]
    bolt.forEach((r,i)=>row(39,10+y-bolt.length+i,r,'Bolt'))
  })
}

// Keep the trident butt behind his forward knee. Roll the three points
// together as long green locks stream back from the crown in two waves.
function poseidon({src}) {
  // ms, shoulder, pole, hair, skirt
  return cels(src,['Tide','King','Trident'],[
    [325],[180,0,1,0,0],[175,1,2,0,0],[165,1,3,-1,0],
    [185,1,4,-2,-1],[195,0,5,-3,-2],[215,-1,4,-4,-2],
    [175,-1,3,-4,-3],[155,-2,2,-3,-3],[150,-2,1,-2,-2],
    [190,-2,0,0,-1],[180,-1,-1,1,0],[205,0,-2,2,1],[210,0,-1,1,1]
  ], ({pixels,put},y,turn,hair,skirt) => {
    pixels((u,v,c) => {
      if ((u>=46&&v<26)||(u>=43&&v>=26&&v<43)) {
        // The bracer passes behind the trident as it rolls outward.
        if (turn>0 && v>=25 && v<=32 && u<=47) put('Lining',u,v,c)
        put('Trident',u+edge(43-v,turn,7,14,22,29,36),v,c)
      } else if (v<33) {
        const breeze=v<27?edge(24-u,hair,4,8,12,16):0
        const dy=u<39?y:0
        if (v===26 && breeze<0) put('Lining',u,v+dy+breeze,c,v+dy)
        put('King',u,v+dy+breeze,c,v===32&&dy<0?32:v+dy+breeze)
      } else if (v>=45 && v<=64 && (u<8 || (u<19 && v<57 && v>46))) {
        const d=edge(19-u,skirt,4,8,12)
        put('Tide',u,v+d,c,v===56 && u>=8 && d<0?56:v+d)
      }
      else put('Stance',u,v,c)
    })
  })
}
export const legends = { apollo,puss,hermes,aladdin,medusa,dracula,zeus,poseidon }
