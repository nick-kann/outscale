import { cels, edge } from './cels.mjs'

// His planted paddle carries the weight of a long look at the horizon.
// Lead with the brow, then let the red plume and cloak catch the wind.
function odysseus({src}) {
  // ms, look, lift, plume, cape
  return cels(src,['Cape','Scout','Crest'],[
    [300], [180,1,0,0,0], [165,2,0,1,0], [145,3,-1,1,-1],
    [165,4,-1,2,-2], [235,4,-1,1,-3], [195,4,-1,-1,-3],
    [180,3,-1,-2,-2], [170,2,0,-2,-1], [140,1,0,-1,0],
    [155,0,1,0,1], [195,-1,1,1,2], [205,-1,0,1,1], [215,0,0,0,1]
  ], ({pixels,put}, look,y,plume,cape) => {
    pixels((u,v,c) => {
      if (v < 39 && u>=20) {
        const dx = edge(39-v,look,2,5,8,11)
        if (v<23 && u<37) put('Crest',u+dx,v+y+edge(37-u,plume,3,6),c)
        else {
          if (dx>0 && u<=24 && v>=31) put('Lining',u,v+y,c)
          put('Scout',u+dx,v+y,c,v===38 && y<0?38:v+y)
        }
      } else if (u < 20 && v<53) put('Cape',u,v+edge(22-u,cape,4,9,13),c)
      else put('Stance',u,v,c)
    })
  })
}

// A wrist circle, with the rapier point dropping below the guard
// then returning high. His cape trails the leading shoulder.
function zorro({src}) {
  // ms, shoulder, wrist, tip, cape
  return cels(src,['Lining and cape','Mask','Rapier'],[
    [240],[150,0,1,1,0],[135,1,1,2,-1],[140,1,2,3,-2],
    [175,1,2,4,-3],[150,0,2,3,-4],[115,0,1,2,-4],
    [95,-1,0,1,-3],[100,-1,-1,-1,-2],[135,-2,-1,-2,-1],
    [185,-2,-1,-3,1],[175,-1,0,-2,2],[165,0,0,-1,2],[145,0,0,0,1]
  ], ({pixels,put},y,wrist,tip,cape) => {
    pixels((u,v,c) => {
      if (u>=38 && v<36) {
        put('Rapier',u,v+y+edge(u,wrist,40,44)+edge(u,tip,50,54,58,61),c)
      } else if (v<=35 && u>=20) {
        put('Mask',u,v+y,c,v===35 && y<0?35:v+y)
      } else if (u<20 && (v<=53 || (u<11 && v<58))) {
        if (v>50 && u>=11 && cape<0) put('Lining',u,v,0)
        put('Lining and cape',u,v+edge(20-u,cape,3,7,11,16),c)
      } else put('Stance',u,v,c)
    })
  })
}

// The cross is held square to the enemy. Bring it down to eye level
// before lifting it again. His long coat swings out behind his heel.
function helsing({src}) {
  // ms, lean, breath, elbow, hem
  return cels(src,['Tails','Coat','Cross'],[
    [295],[185,0,0,1,0],[155,-1,0,2,0],[150,-1,1,3,-1],
    [205,-1,1,4,-2],[225,0,1,4,-3],[150,0,0,3,-3],
    [135,1,0,2,-2],[135,1,-1,1,-1],[135,1,-1,0,0],
    [170,1,-2,-1,1],[210,1,-2,-2,2],[165,0,-1,-1,2],[180,0,0,0,1]
  ], ({pixels,put},x,y,elbow,hem) => {
    pixels((u,v,c) => {
      if (u>=38 && v<28) put('Cross',u+x,v+y+edge(u,elbow,39,41,44,46),c)
      else if (v<=30) put('Coat',u+(v<28?x:0),v+y,c,v===30 && y<0?30:v+y)
      else if (u<18 && v>=39 && v<62) put('Tails',u,v+edge(18-u,hem,3,7,11),c)
      else put('Stance',u,v,c)
    })
  })
}

// Turn the bow out to clear his sleeve. Use whole rows through the
// bowstring and move the quiver with the shoulder under the fur.
function genghis({src}) {
  // ms, bow turn, shoulders, mane, cape
  return cels(src,['Cloak','Archer','Recurve'],[
    [315],[180,1,0,0,0],[155,2,-1,0,0],[175,3,-1,1,-1],
    [180,4,-2,2,-2],[200,5,-2,1,-2],[160,4,-2,0,-3],
    [150,3,-1,-2,-3],[145,2,-1,-3,-2],[155,1,0,-3,-1],
    [160,0,0,-2,0],[170,-1,1,-1,1],[215,-2,1,0,1],[205,-1,0,1,0]
  ], ({pixels,put,row},turn,y,mane,cape) => {
    pixels((u,v,c) => {
      if (u >= (v<34 ? 46 : 45) && v<=47) {
        put('Recurve',u+edge(41-v,turn,5,9,13,17,21),v+y,c,v===47&&y<0?47:v+y)
      } else if (v<=42) {
        const d = v<13 || (v===13 && u<20) ? edge(31-u,mane,4,10,15):0
        put('Archer',u,v+y+d,c,v===42&&y<0?42:v+y+d)
      } else if (u<16 && v<63) {
        if (u>=10 && v>=56) put('Stance',u,v,c)
        else put('Cloak',u,v+edge(16-u,cape,3,7,12),c)
      }
      else put('Stance',u,v,c)
    })
    if (y<0) row(45,46+y,'121060')
    // String steps in from the horn to the glove. Connect the diagonal
    // at each of the five changes of slope.
    for (let v=21; v<=34; v++) {
      const d=edge(41-v,turn,5,9,13,17,21)
      const next=edge(40-v,turn,5,9,13,17,21)
      if (d>next) row((v<24?78:v<=32?79:80)-v+d-1,v+y,'2')
    }
  })
}

// A tin hinge catches twice before the axe settles back on his
// shoulder. The white reflection runs over the blade at the catch.
function tin({src}) {
  // ms, shoulder, axe, cap tilt, reflection
  return cels(src,['Tin coat','Axe','Funnel'],[
    [315],[165,0,-1,0,0],[130,-1,-2,0,0],[130,-2,-3,1,1],
    [110,-2,-3,2,2],[215,-2,-3,2,3],[105,-1,-2,2,0],
    [135,-1,-1,1,0],[150,-1,0,0,0],[165,0,1,-1,0],
    [120,1,2,-2,0],[235,1,3,-2,0],[165,0,2,-1,0],[145,0,1,0,0]
  ], ({pixels,put,row},y,axe,hat,shine) => {
    pixels((u,v,c) => {
      if (u < 28 && v>=6 && v <= (u<=17?21:19)) put('Axe',u,v+y+edge(28-u,axe,3,7,11),c)
      else if (v<13) put('Funnel',u+edge(14-v,hat,6,11),v+y,c)
      else if (v<34) put('Tin coat',u,v+y,c,v===33&&y<0?33:v+y)
      else put('Stance',u,v,c)
    })
    if (shine) row(12,14-shine+y+axe,['','6b6','7bb6','76'][shine],'Ink')
  })
}

// His pointing hand eases down and back before the order is repeated.
// Fold the elbow by hiding a strip of the inner sleeve under its gold edge.
function hannibal({src}) {
  // ms, reach, shoulder, hand, horsehair
  return cels(src,['Armour','Point','Crest'],[
    [335],[185,0,0,1,-1],[145,-1,1,2,-1],[150,-2,1,3,-2],
    [170,-3,1,4,-2],[245,-4,1,5,-1],[185,-4,0,5,0],
    [145,-3,0,4,1],[110,-2,-1,2,2],[100,0,-1,1,2],
    [130,1,-2,-1,1],[175,1,-1,-1,0],[220,1,0,0,-2],[180,0,0,0,-1]
  ], ({pixels,put,row},reach,y,hand,crest) => {
    pixels((u,v,c) => {
      if (u>=39 && v<=26) put('Point',u+edge(u,reach,41,43,45,47),v+y+edge(u,hand,41,43,46,49,52),c)
      else if (v<=16 && u<=27) put('Crest',u,v+y+edge(28-u,crest,5,11),c)
      else if (v<31) put('Armour',u,v+y,c,v===30&&y<0?30:v+y)
      else put('Stance',u,v,c)
    })
    if (reach>0) {
      for (const [i, ink] of ['0ab','bba','aaa','a66','660'].entries()) row(41,21+y+i,ink)
    }
  })
}

// Inspect the hook, turning the tip in towards his moustache.
// Flick the hat feather outward after the wrist has stopped.
function hook({src}) {
  // ms, chin, curl, elbow, feather
  return cels(src,['Hat and coat','Hook','Feather'],[
    [275],[155,0,-1,1,0],[140,1,-1,2,-1],[115,1,0,1,-2],
    [100,1,2,0,-2],[125,1,4,-1,-1],[155,1,5,-2,0],
    [230,0,6,-2,2],[150,0,5,-2,3],[125,-1,4,-1,4],
    [130,-1,2,0,3],[145,-1,1,0,2],[180,0,0,0,1],[190,0,0,0,-1]
  ], ({pixels,put,row},x,curl,elbow,tip) => {
    pixels((u,v,c) => {
      if (u>=44 && v<35) {
        const bend = edge(26-v,-curl,3,5,7,9,12,15)
        put('Hook',u+bend,v+edge(u,elbow,46,49),c)
      } else if (u<=20 && v<21) {
        put('Feather',u+x,v+edge(21-u,tip,3,7,10,14),c)
      } else if (v<=27) put('Hat and coat',u+edge(27-v,x,5),v,c)
      else put('Stance',u,v,c)
    })
    if (curl>=4) row(48,24+elbow,'364')
  })
}

// The harpoon anchors the left hand. Reach toward the horizon with
// the open palm, gathering it back towards the steel point.
function ahab({src}) {
  // ms, lean, hand height, wrist, coat
  return cels(src,['Storm coat','Harpoon','Open hand'],[
    [315],[215,0,1,0,0],[175,-1,2,0,-1],[185,-1,3,1,-2],
    [180,-1,3,2,-3],[165,0,2,1,-4],[155,1,1,0,-4],
    [140,2,0,-1,-3],[135,2,-1,-2,-2],[160,2,-2,-3,-1],
    [200,2,-3,-4,0],[230,1,-3,-3,1],[175,1,-2,-2,1],[175,0,-1,-1,0]
  ], ({pixels,put},x,lift,palm,coat) => {
    pixels((u,v,c) => {
      if (u>=43 && v>=18 && v<34) {
        // Set the cuff first. Carry the dark lining up to the shoulder
        // under the seam, then fold the wrist over that solid sleeve.
        const dx = edge(36-v,x,5,10)
        const dy = edge(u,lift,44,47,50)
        if (u<=51 && v>=24 && v<=30) put('Lining',u+dx,v+dy,v===24?2:0)
        const bend = u>=49 ? edge(27-v,palm,1,3,5,7) : 0
        put('Open hand',u+dx+bend,v+dy,c)
      } else if (v<36) put('Harpoon',u+edge(36-v,x,5,10),v,c)
      else if (u<21 && v<61) put('Storm coat',u,v+edge(21-u,coat,3,7,11,15),c)
      else put('Stance',u,v,c)
    })
  })
}

// Breathe against the weight of the crescent blade. His free fist
// closes in against his belt as the head of the axe rises.
function gilgamesh({src}) {
  // ms, ribs, axe, fist
  return cels(src,['Lion skin','Crescent','Fist'],[
    [335],[205,1,1,0],[210,1,2,0],[180,1,3,1],
    [200,0,3,1],[185,-1,2,2],[190,-2,1,2],[155,-2,0,3],
    [175,-3,-1,3],[220,-3,-2,2],[255,-3,-3,1],
    [190,-2,-3,1],[170,-1,-2,0],[205,0,-1,0]
  ], ({pixels,put},y,axe,fist) => {
    pixels((u,v,c) => {
      if (v<=23 && u<=(v<17?22:17)) put('Crescent',u,v+y+edge(24-u,axe,3,6,9),c)
      else if (u<23 && v>29 && v<48) put('Fist',u+edge(v,fist,33,36,39),v+y,c)
      else if (v<34) put('Lion skin',u,v+y,c,v===33&&y<0?33:v+y)
      else put('Stance',u,v,c)
    })
  })
}

// Take a breath through the horn. Seat the mouthpiece against the lips
// while the wrist and the bell climb. The two cape tips part in the wind.
function heimdall({src}) {
  // ms, chest, bell, hair, cape
  return cels(src,['Cape','Mail','Horn'],[
    [335],[205,0,1,0,0],[195,1,2,0,-1],[185,1,3,-1,-1],
    [165,0,2,-1,-2],[155,-1,1,-2,-3],[160,-1,0,-3,-4],
    [160,-2,-1,-3,-4],[170,-2,-2,-2,-3],[180,-2,-3,-1,-2],
    [230,-2,-4,0,-1],[210,-1,-3,1,1],[175,-1,-2,1,2],[160,0,-1,0,1]
  ], ({pixels,put},y,bell,hair,cape) => {
    pixels((u,v,c) => {
      if (u>=39 && v<=30) put('Horn',u,v+y+edge(u,bell,43,47,50,53),c)
      else if (v<=34) {
        const d=v<30 ? edge(28-u,hair,3,6,9):0
        put('Mail',u,v+y+d,c,v===34&&y<0?34:v===29&&d<0?29+y:v+y+d)
      } else if (u<19 && v<60) {
        const d=edge(20-u,cape,4,8,12,16)
        put('Cape',u,v+d,c,v===35 && d<0 ? 35:v+d)
      }
      else put('Stance',u,v,c)
    })
  })
}

export const guard = { odysseus,zorro,helsing,genghis,tin,hannibal,hook,ahab,gilgamesh,heimdall }
