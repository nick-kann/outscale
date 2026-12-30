import { legends } from './adventurers/legends.mjs'
import { guard } from './adventurers/guard.mjs'
import { cels, edge } from './adventurers/cels.mjs'

// A close look at the vial. His back bends first and the liquid
// climbs up the inside of the glass as he brings it to his nose.
function jekyll({ src }) {
  // ms, stoop, shoulder, wrist in, wrist up, liquid
  return cels(src, ['Coat', 'Cuff and vial'], [
    [305], [165,1,0,0,0,0], [140,2,1,0,1,0], [110,2,1,1,1,1],
    [115,2,1,2,2,1], [155,2,0,3,2,2], [190,2,0,4,2,2],
    [205,2,0,4,2,1], [115,1,-1,3,1,0], [125,0,-2,2,1,0],
    [165,-1,-2,1,0,2], [240,-1,-1,0,0,1], [225,0,-1,0,0,0]
  ], ({ pixels, put, row }, x, y, curl, up, slosh) => {
    pixels((u, v, c) => {
      if (v < 28 && u >= (v <= 20 ? 47 : 43)) {
        const reach = edge(28-v, -curl, 2,4,6,8)
        put('Cuff and vial', u+x+reach, v+y-up, c, v+y-(v < 26 ? up : 0))
      } else if (v <= 34) {
        const shift = edge(37-v, x, 3,7)
        put('Coat', u+shift, v+y, c, v === 34 && y < 0 ? 34 : v+y)
      } else put('Stance', u,v,c)
    })
    if (up) row(41+x,26+y,'02110')
    if (slosh) row(49+x-curl,13+y-up, slosh === 1 ? 'a9977' : '799aa','Ink')
  })
}

// Cancel a thought halfway through lowering the chalk. First the
// hand, then the chin, traces a little exclamation in the air.
function einstein({ src }) {
  // ms, chin, rise, chalk height, chalk angle
  return cels(src, ['Sweater', 'Chalk'], [
    [340], [190,0,0,1,0], [145,1,0,2,1], [130,1,1,3,2],
    [165,1,1,4,3], [195,2,1,4,3], [120,2,1,3,2],
    [100,0,0,1,1], [95,0,-1,0,1], [135,-1,-2,-1,-1],
    [270,-1,-2,-2,-1], [180,-1,-1,-1,-1], [210,0,0,-1,0]
  ], ({ pixels, put, row }, x, y, drop, tip) => {
    pixels((u,v,c) => {
      if (v <= 35 && u >= (v <= 25 ? 40 : 34)) {
        const bend = edge(u,drop,35,37,39,41)
        put('Chalk',u+edge(26-v,tip,2,5,8),v+y+bend,c)
      } else if (v <= 30) {
        put('Sweater',u+edge(30-v,x,3,6),v+y,c,v === 30 && y < 0 ? 30 : v+y)
      } else put('Stance',u,v,c)
    })
    if (drop > 1) row(33,34+y,'011')
  })
}

// Sight along the horizon, then tip the far brass ring skyward.
// The eyepiece is fixed to the face. His elbow folds under the cuff.
function nemo({ src }) {
  // ms, lean, breath, telescope tip, coat hem
  return cels(src, ['Tails', 'Captain', 'Telescope'], [
    [315], [180,1,0,1,0], [165,1,1,2,0], [140,2,1,3,-1],
    [230,2,1,4,-2], [165,2,1,3,-3], [135,1,0,2,-3],
    [140,1,0,1,-2], [140,0,-1,0,-1], [160,0,-1,-1,0],
    [200,-1,-1,-2,1], [275,-1,-1,-3,2], [180,-1,0,-2,1], [190,0,0,-1,0]
  ], ({ pixels, put, row }, x,y,tilt,hem) => {
    pixels((u,v,c) => {
      if (u >= 36 && v < 19) {
        const angle = edge(v >= 14 && u < 50 ? 42 : u,tilt,39,44,49,54)
        put('Telescope',u+x,v+y+angle,c,v===18 && angle < 0 ? 18+y : v+y+angle)
      } else if (v <= 30) {
        const offset = edge(32-v,x,3,8)
        put('Captain',u+offset,v+y,c,v===30 && y<0 ? 30 : v+y)
      } else if (v > 42 && v < 56 && u < 22) {
        if (u>=13 && v>=48) put('Lining',u,v,1)
        put('Tails',u,v+edge(22-u,hem,3,8,13),c)
      }
      else put('Stance',u,v,c)
    })
    if (tilt > 0) row(37+x,12+y,'15')
  })
}

// Settle the axe on his shoulder with a big breath. The head of
// the axe dips as he lifts his knuckles and takes up its weight.
function bunyan({ src }) {
  // ms, shoulders, haft end, grip
  return cels(src, ['Axe', 'Flannel', 'Fist'], [
    [340], [210,1,0,0], [190,1,1,0], [160,0,2,-1], [145,-1,3,-1],
    [165,-2,4,-2], [175,-3,4,-2], [245,-3,3,-1], [215,-3,2,-1],
    [190,-2,1,0], [195,-1,0,1], [215,0,-1,1], [230,0,-1,0]
  ], ({ pixels, put, row }, y, axe, grip) => {
    pixels((u,v,c) => {
      if (u < 23 && v <= (u < 14 ? 21 : 16)) {
        const d = edge(25-u,axe,4,8,12,17)
        put('Axe',u,v+y+d,c)
      } else if (u >= 42 && v < 25 && (v < 19 || u >= 49)) {
        const d = edge(u,grip,44,49)
        put('Fist',u,v+y+d,c,v===24 && d<0 ? v+y : v+y+d)
      } else if (v <= 33) put('Flannel',u,v+y,c,v===33 && y<0 ? 33 : v+y)
      else put('Stance',u,v,c)
    })
    if (axe) row(13,16+y,'000000')
  })
}

// Keep the standard planted and her gauntlet wrapped around the pole.
// Three crests pass down the cloth. Its loose white tip whips up last.
function joan({ src }) {
  // ms, free end, valley, crest, embroidery, cloak
  return cels(src, ['Cape', 'Standard'], [
    [240], [170,0,0,0,-1,0], [150,0,0,-1,-2,0], [135,0,-1,-2,-2,-1],
    [130,-1,-2,-3,-1,-1], [145,-3,-3,-3,0,-2], [145,-5,-4,-2,1,-2],
    [155,-6,-3,-1,1,-3], [140,-5,-2,0,1,-3], [140,-3,-1,1,0,-2],
    [150,-1,1,1,-1,-1], [175,1,2,0,-1,0], [190,3,1,0,0,1],
    [155,3,0,0,0,1], [175,1,0,0,0,0]
  ], ({ pixels, put }, tip,vale,crest,sigil,cape) => {
    pixels((u,v,c) => {
      if (u < 51 && (v < 15 || (v<=18 && (u<20 || u>=36)))) {
        const dy = u < 20 ? vale+edge(19-u,tip-vale,2,5,8,10)
          : u < 30 ? crest+edge(29-u,vale-crest,2,5,8)
          : u < 39 ? sigil+edge(39-u,crest-sigil,2,4,6,8)
          : sigil-edge(u,sigil,47,50)
        put('Standard',u,v+dy,c)
      } else if (v >= 44 && v < 65 && u < 16) {
        put('Cape',u,v+edge(16-u,cape,2,6,10),c)
      } else put('Stance',u,v,c)
    })
  })
}

export const adventurers = { jekyll, einstein, nemo, bunyan, joan, ...guard, ...legends }
