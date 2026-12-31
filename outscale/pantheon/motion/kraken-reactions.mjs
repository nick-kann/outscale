// The crest's two raised curls frame the face. Three more pairs trail the arm pumps.
// Steam vents, tears fall, cheeks lift on each laugh, eyes pop before the bang.
import {PNG} from 'pngjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {encode} from './ase.mjs'

const {rows:names,ms:durations,poses}=JSON.parse(readFileSync(new URL('../board/assets/reactions.json',import.meta.url)))
const size=48,cols=durations.length
const colors={
 k:'100e1c', s:'a44720', o:'df8026', g:'ffba48', h:'ffe491', w:'fff6d9',
 r:'ef4235', m:'871f33', p:'ff8952', t:'ff7381', d:'14538c', b:'2bbdfa', a:'a5f6ff', l:'b5bacd'
}
// Skin only, from gold through coral to red. Keep the steam, face and
// suction cups at full contrast. Cool back down during the last two poses.
const heat=[0,0,1,2,3,4,5,6,6,6,6,6,6,6,3,0]
const flush={
 g:[colors.g,'fca645','fa9242','f77e3f','f46a3b','f25638',colors.r],
 h:[colors.h,'ffd587','ffc67c','ffb772','ffa767','ff985d',colors.p],
 o:[colors.o,'d07028','c2602a','b3502d','a43f2f','962f31',colors.m],
 s:[colors.s,'9f4023','9a3a26','96332a','912c2d','8c2630',colors.m]
}
const inks=[...new Set([...Object.values(colors),...Object.values(flush).flat()])]
const palette=inks.map(hex=>parseInt(hex+'ff',16))
const sheet=new PNG({width:cols*size,height:names.length*size})
const frames=[],tags=[]
// Arm poses from tucked to thrown up. Stagger the two sides on the second beat.
const motion={
 mad:  {lift:[0,2,1,-2,0,1,-1,1,0,-1,1,0], left:[1,0,2,3,2,3,1,3,2,3,0,1], right:[1,0,2,3,1,3,2,1,3,3,0,1]},
 cry:  {lift:[0,1,-1,-2,0,1,0,-1,1,0,1,0],left:[1,0,1,2,1,0,0,1,0,0,1,1], right:[1,0,1,2,1,0,1,0,0,0,1,1]},
 laugh:{lift:[0,2,-2,-1,2,-3,0,2,-3,-1,1,0],left:[1,0,3,2,0,2,1,0,3,2,0,1],right:[1,0,2,1,0,3,2,0,2,1,0,1]},
 shock:{lift:[0,2,0,-5,-3,1,-2,-3,-2,-1,1,0],left:[1,0,2,3,3,2,3,3,2,2,0,1],right:[1,0,2,3,3,2,3,3,3,2,0,1]}
}
const eye={
 logo:['kk........','kkkkk.....','kkkkkkkk..','kkwwkkkkkk','.kwwwwwkkk','.kkwwwwkkk','..kkkkkkk.','....kkkk..'],
 mad:['kkk.......','kkkkk.....','kkkkkkk...','.kkwwkkkkk','.kkwwwwkkk','..kkwwwkk.','...kkkkk..'],
 cry:['......kkk.','....kkkkk.','..kkkk....','.kk.......','..........','..kkkkkk..','.kkkkkkkk.','kk......kk'],
 laugh:['kkk.......','.kkkk.....','...kkkk...','.....kkkk.','.....kkkk.','..kkkkk...','kkkk......'],
 shock:['...kkkk...','.kkkkkkkk.','.kkwwwwkk.','kkwwwwwwkk','kkwwkkwwkk','kkwwkkwwkk','kkwwwwwwkk','.kkwwwwkk.','.kkkkkkkk.','...kkkk...'],
 wide:['....kkkk....','..kkkkkkkk..','.kkwwwwwwkk.','.kwwwwwwwwk.','kkwwwwwwwwkk','kkwwwkkwwwkk','kkwwwkkwwwkk','kkwwwwwwwwkk','.kwwwwwwwwk.','.kkwwwwwwkk.','..kkkkkkkk..','....kkkk....'],
 blink:['..........','..........','..........','..kkkkkk..','.kkkkkkkk.']
}
const mouths={
 mad:['...kkkkkk...','.kkkkkkkkkk.','kkwwwwwwwwkk','kkwwkkkkwwkk','kkkkkkkkkkkk','kkk......kkk'],
 yell:['...kkkkkk...','.kkkkkkkkkk.','kkwwwwwwwwkk','kkkkkkkkkkkk','kkkkkkkkkkkk','kkkttttttkkk','.kkttttttkk.','..kkkkkkkk..'],
 cry:['...kkkk...','.kkkkkkkk.','kkkwwwwkkk','kkkkkkkkkk','kkttttttkk','.kkkkkkkk.'],
 laugh:['kk..........kk','kkkkkkkkkkkkkk','kkwwwwwwwwwwkk','.kwwwwwwwwwkk.','.kkkkkkkkkkkk.','.kkkkkkkkkkkk.','..kkkttttkkk..','..kkttttttkk..','...kkttttkk...','....kkkkkk....'],
 shock:['..kkkk..','.kkkkkk.','kkkkkkkk','kkkkkkkk','kkkkkkkk','kkkttkkk','.kkkkkk.','..kkkk..'],
 gasp:['...kkkkkkkk...','..kkkkkkkkkk..','.kkwwwwwwwwkk.','.kkkkkkkkkkkk.','kkkkkkkkkkkkkk','kkkkkkkkkkkkkk','kkkkkkkkkkkkkk','kkkkkkkkkkkkkk','kkkttttttttkkk','.kkttttttttkk.','.kkkttttttkkk.','..kkkkkkkkkk..','....kkkkkk....'],
 small:['.kkkkkk.','kkwwwwkk','.kkkkkk.']
}
// Each path runs from a broad rooted shoulder to the curled tip.
// Each arm gets its own bend, counterstroke and trailing highlight.
const hands=[
 [[16,26,3.6],[11,28,3.2],[7,28,2.5],[4,26,2.2],[4,23,2],[6,22,1.6],[7,24,1]],
 [[16,25,3.5],[11,27,3.2],[7,27,2.9],[4,24,2.6],[3,20,2],[5,18,1.9],[7,18,1.3],[7,20,.9]],
 [[16,26,3.4],[12,27,3.1],[7,26,2.8],[4,23,2.6],[3,20,2],[4,17,1.9],[6,16,1.6],[8,17,1.2],[7,19,.9]],
 [[16,26,3.5],[11,27,3.2],[7,25,2.8],[4,21,2.6],[3,17,2.2],[4,14,1.7],[6,13,1.5],[8,14,1.2],[8,16,.75]]
]
const steam=['...kkkkk...','..kwwwwwk..','.kwwwwwwwk.','kwwwwwwwwk.','kwwwwwwwwwk','klwwwwwwwlk','.kllwwwwlk.','..kkwwlkk..','....kwlk...','.....kwlk..','......kkk..']
const wetLid=['.ddddd.','..aab..']
const bead=['.ddddd.','dawbbbd','.dabbd.','..ddd..']
const tear=['...d...','..dbd..','.dabbd.','dawbbbd','dwabbbd','dabbbbd','.dbbbd.','..ddd..']
const splash=['.dd.....dd.','dabd...dbbd','.dd.....dd.','...ddbddd..','....dadd...','.....dd....']
const question=['..kkkkkk..','.kwwwwwkk.','kwwkkkwwkk','kkk..kwwkk','....kwwgk.','...kwggk..','...kggk...','...kkkk...','..........','...kkkk...','...kwwk...','...kggk...','...kkkk...']
const bang=['.kkkkk.','kkwwwkk','kkwwwkk','.kwwgk.','.kwwgk.','.kwggk.','.kgggk.','..kkk..','.......','..kkk..','.kwwwk.','.kwggk.','..kkk..']
for(const [row,name] of names.entries()){
 tags.push([name,row*cols,(row+1)*cols-1])
 for(const [frame,i] of poses.entries()){
  // Hold the blink and first arm lift while the skin turns red in 194 ms.
  const shade=name==='mad'?heat[frame]:0
  const indices=Object.fromEntries(Object.keys(colors).map(key=>[key,inks.indexOf(flush[key]?.[shade]??colors[key])]))
  const parts={}
  let layer
  function use(key){layer=parts[key]=new Int8Array(size*size).fill(-1)}
  function pixel(x,y,key){
   if(key==='.')return
   if(x<0||x>=size||y<0||y>=size)throw Error([name,i,x,y])
   layer[y*size+x]=indices[key]
  }
  function rect(x,y,w,h,c){
   for(let v=0;v<h;v++)for(let u=0;u<w;u++)pixel(x+u,y+v,c)
  }
  function stamp(x,y,art,flip=false){
   for(const [v,line] of art.entries())for(const [u,c] of [...line].entries())
    pixel(flip?47-x-u:x+u,y+v,c)
  }
  const neutral=i===0||i===11
  const smile=name==='laugh'
  const {lift,left,right}=motion[name]
  const y=lift[i]-4,hop=Math.round(lift[i]*.48)
  const expression=neutral?'logo':i===1?'blink':name

  // Tapered strokes on an indexed bitmap. The outline is one joined silhouette.
  function arm(path,flip,back=false){
   const filled=new Map()
   for(let j=1;j<path.length;j++){
    const [x1,y1,r1]=path[j-1],[x2,y2,r2]=path[j]
    const steps=Math.ceil(Math.hypot(x2-x1,y2-y1)*3)
    for(let u=0;u<=steps;u++){
     const q=u/steps,x=x1+(x2-x1)*q,y=y1+(y2-y1)*q,r=r1+(r2-r1)*q
     for(let v=Math.floor(y-r);v<=y+r;v++)for(let a=Math.floor(x-r);a<=x+r;a++){
      const depth=(x-a)**2+(y-v)**2
      if(depth>r*r)continue
      const key=v*48+a
      const weight=(y-v-.26*(x-a))/r
      if(!filled.has(key)||depth/r**2<filled.get(key).dist)filled.set(key,{a,v,weight,dist:depth/r**2})
     }
    }
   }
   for(const {a,v} of filled.values())for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)
    pixel(flip?47-a-dx:a+dx,v+dy,'k')
   for(const {a,v,weight} of filled.values()){
    const c=back?(weight<-.32?'s':weight>.03?'g':'o'):weight>.47?'h':weight<-.52?'o':'g'
    pixel(flip?47-a:a,v,c)
   }
  }
  for(const flip of [false,true]){
   const pose=(flip?right:left)[i]
   const wave=[0,1,0,-1,-1,0,1,0,-1,0,1,0][flip&&i>1&&i<10?i-1:i]
   const bend=pose===0?1:pose===3?-1:0
   use(flip?'R back':'L back')
   arm([[16,28,3.5],[11,30,3.2],[8,33+wave,2.5],[6,34+wave,2.1],[3,34+wave,1.6],[2,33+wave,1.2],[2,31+wave,.9]],flip,true)
   use(flip?'R middle':'L middle')
   arm([[18,27+hop,3.2],[14,32+hop,3],[12+wave,36+hop,2.7],[10+wave,39+hop,2.4],[7+wave,40+hop,1.9],[4+wave,39+hop,1.4],[4+wave,37+hop-bend,.9]],flip)
   stamp(10+wave,36+hop,['.hh','hh.'],flip)
   use(flip?'R fore':'L fore')
   arm([[20,28+hop,3.5],[20,33+hop,3.2],[19,38+hop,2.8],[18,41+hop,2.5],[17+wave,43+hop,2.4],[14+wave,44+hop,1.8],[12+wave,43+hop,1.3],[12+wave,41+hop+bend,.8]],flip)
  }
  use('Mantle')
  const width=[5,7,9,11,12,13,13,14,14,14,14,14,14,14,14,14,13,13,12,12,11,11,10,10,9,9]
  function dome(inset,c){
   // During the squash, the dome's bottom outline would cut across the feet.
   for(let v=inset;v<width.length-inset&&v+y<26;v++){
    const half=Math.min(width[v-inset],width[v+inset],width[v]-inset)
    rect(24-half,9+v+y,2*half,1,c)
   }
  }
  dome(0,'k');dome(2,'o')
  for(let v=2;v<23;v++){
   const half=Math.min(width[v-2],width[v+2],width[v]-2)
   rect(24-half,9+v+y,2*half-(v>4?1:0),1,'g')
  }
  stamp(14,12+y,['......hhhhhh','....hhhhhh..','..hhhhh.....','.hhhh.......','.hhh........','hh..........','h...........'])

  rect(15,29+y,18,6+hop-lift[i],'g')
  rect(18,31+y,12,6+hop-lift[i],'g')
  for(const flip of [false,true]){
   use(flip?'Right arm':'Left arm')
   const pose=(flip?right:left)[i]
   const path=hands[pose].map(([x,v,r],n)=>[x,v+Math.round(hop*(1-n/(hands[pose].length-1))),r])
   arm(path,flip)
   // Sunlit spots on the curled arm undersides
   for(const j of [1,2,3]){
    const [x,v]=path[j]
    stamp(x-1,v+1,['ww'],flip)
   }
  }
  use('Face join')
  rect(15,24+y,18,11+hop-lift[i],'g')
  for(const flip of [false,true]){
   stamp(12,27+hop,['hhgggggg','ghhhgggg','oggggggg','kooggggg','.kkggggg','..kkgggg'],flip)
   stamp(19,32+hop,['.hhgg','.hhgg','hhggo','h.ggo','..gok','...ok'],flip)
   stamp(16,38+hop,['.hh','.hh','hh.','h..'],flip)
  }
  use('Eyes')
  const stunned=expression==='shock'&&i>=3&&i<=9
  const ey=18+y-(stunned?5:expression==='shock'?2:0)
  for(const flip of [false,true])stamp(stunned?11:13,ey,eye[stunned?'wide':expression],flip)
  // The eyes dart toward the punctuation on the second jump.
  if(stunned&&[7,8].includes(i)){
   for(const x of [16,30]){
    rect(x,ey+5,2,2,'w')
    rect(x+2,ey+4,2,2,'k')
   }
  }
  use('Mouth')
  const yell=name==='mad'&&[3,5,7,9].includes(i)
  const shut=smile&&[4,7,10].includes(i)
  if(!neutral&&i!==1){
   const mouth=mouths[stunned?'gasp':shut?'small':yell?'yell':name]
   stamp(24-mouth[0].length/2,26+y+(name==='cry'?1:0),mouth)
  }
  use('Accents')
  if(!neutral&&i>1){
   if(name==='mad'){
    for(const flip of [false,true]){
     const j=(i-2+Number(flip))%5
     if(j<3)stamp(0,3-Math.min(j*2,3),steam.slice(0,j===2?8:9),flip)
     if(j===3)stamp(2,1,['.ll...ww','lwwl..ll','.ll.....'],flip)
    }
   }
   if(name==='cry'){
    for(const flip of [false,true]){
     // Two pairs of drops. Keep the tips clear of the next bead as they fall.
     if([4,7,8,10].includes(i))stamp(13,ey+7,wetLid,flip)
     if([2,5,9].includes(i))stamp(13,ey+7,bead,flip)
     if(i===3||i===6)stamp(12,ey+7,tear,flip)
     if(i===4||i===7)stamp(9,26,tear,flip)
     if(i===5||i===8)stamp(6,35,tear,flip)
     if(i===6||i===9)stamp(1,41,splash,flip)
    }
   }
   if(smile){
    for(const flip of [false,true]){
     stamp(12,24+y,['.pppp.','pppppp'],flip)
     if(!shut)stamp(1,6-(i%3)*2,['kk....','khk...','.khk..','..kk..','......','khhhkk','kkkkkk'],flip)
    }
   }
   if(name==='shock'&&i>=3){
    stamp(39,i===3?0:i===4?1:2,bang)
    if(i>=6&&i<=9)stamp(1,i===7?0:2,question)
   }
  }
  const art=new Int8Array(size*size).fill(-1)
  for(const part of Object.values(parts))part.forEach((c,k)=>{if(c>=0)art[k]=c})
  frames.push({parts,art,ms:durations[frame]})
  art.forEach((c,k)=>{
   if(c>=0)sheet.data.writeUInt32BE(palette[c],4*((row*size+Math.floor(k/size))*sheet.width+frame*size+k%size))
  })
 }
}
writeFileSync(new URL('../board/assets/reactions.png',import.meta.url),PNG.sync.write(sheet,{filterType:0,deflateStrategy:0}))
writeFileSync(new URL('kraken-reactions.aseprite',import.meta.url),encode(frames,palette,tags,size,size))
