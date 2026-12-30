// The crest's four curls frame a face. The arms anticipate and follow the main accent.
// Steam vents, tears pour, cheeks lift on each laugh, eyes pop before the bang.
import {PNG} from 'pngjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {encode} from './ase.mjs'

const {rows:names,ms:durations}=JSON.parse(readFileSync(new URL('../board/assets/reactions.json',import.meta.url)))
const size=48,cols=durations.length
const colors={
 k:'100e1c', s:'a44720', o:'df8026', g:'ffba48', h:'ffe491', w:'fff6d9',
 r:'ef4235', m:'871f33', p:'ff8952', t:'ff7381', d:'14538c', b:'2bbdfa', a:'a5f6ff', l:'b5bacd'
}
const palette=Object.values(colors).map(hex=>parseInt(hex+'ff',16))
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
 logo:['kkkk......','kkkkkkk...','.kwwwkkkkk','.kkwwwwkkk','..kkwwwkk.','...kkkkk..'],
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
const curl=[
 '...kkkkkk.......',
 '..kkkkkkkk......',
 '.kkggggggkk.....',
 'kkghhhgggkk.....',
 'kkghggkkkkk.....',
 'kkgggkk..kk....g',
 'kkgggkk.......gg',
 'kkogggkk....gggg',
 '.koggghhgggghhgg',
 '.kkogggghhhhgggo',
 '..kkogggggggggoo',
 '...kkkoooooooosk',
 '.....kkkkkkkkkk.',
 '.......kkkkk....'
]
const tucked=[
 '.....kkkkkkk....',
 '....kkkkkkkkk...',
 '...kkogggggkk..g',
 '..kkoghhgggkk.gg',
 '..kkoghggkkkkggg',
 '..kkogggkkkggggg',
 '...kogggggghhhgo',
 '...kkogggghhggoo',
 '....kkooggggoosk',
 '.....kkkooooskkg',
 '.......kkkkkkkgg'
]
const flex=[
 '....kkkkkk......',
 '...kkkkkkkk.....',
 '..kkghhhggkk....',
 '.kkghhggggkk....',
 '.kkghggkkkkk....',
 '.kkgggkk..k.....',
 '.kkoggkk........',
 '.kkogggk........',
 '.kkoggghk.......',
 '..kogggghkk....g',
 '..kkoggghhhggggg',
 '...kkoggggghhhgg',
 '....kkoggggggggo',
 '.....kkkoooooosk',
 '.......kkkkkkkk.'
]
const raised=[
 '...kkkkk........',
 '..kkkkkkk.......',
 '.kkghgggkk......',
 'kkghhgggkk......',
 'kkghggkkkk......',
 'kkgggkk.........',
 'kkgggkk.........',
 'kkoggkk.........',
 'kkoggkk.........',
 'kkogggkk........',
 '.koggggk........',
 '.kkogggkk.......',
 '..kogggghkk.....',
 '..kkoggghhhk...g',
 '...kkogggghhgggg',
 '....kkogggggghhg',
 '.....kkooggggggo',
 '......kkkoooossk',
 '........kkkkkkk.'
]
const poses=[tucked,curl,flex,raised]
const steam=['...kkkkk...','..kwwwwwk..','.kwwwwwwwk.','kwwwwwwwwk.','kwwwwwwwwwk','klwwwwwwwlk','.kllwwwwlk.','..kkwwlkk..','....kwlk...','.....kwlk..','......kkk..']
const drop=['..dd..','.dbad.','.dbad.','dbwbbd','dbabbd','.dbbd.','..dd..']
const question=['..kkkkkk..','.kwwwwwkk.','kwwkkkwwkk','kkk..kwwkk','....kwwgk.','...kwggk..','...kggk...','...kkkk...','..........','...kkkk...','...kwwk...','...kggk...','...kkkk...']
const bang=['.kkkkk.','kkwwwkk','kkwwwkk','.kwwgk.','.kwwgk.','.kwggk.','.kgggk.','..kkk..','.......','..kkk..','.kwwwk.','.kwggk.','..kkk..']
for(const [row,name] of names.entries()){
 tags.push([name,row*cols,(row+1)*cols-1])
 for(let i=0;i<cols;i++){
  const parts={}
  let layer
  function use(key){layer=parts[key]=new Int8Array(size*size).fill(-1)}
  function pixel(x,y,key){
   if(key==='.')return
   if(x<0||x>=size||y<0||y>=size)throw Error([name,i,x,y])
   const ink=name==='mad'&&i>=2&&i<=10?({g:i===2||i===10?'p':'r',h:'p',o:'m',s:'m'}[key]||key):key
   layer[y*size+x]=Object.keys(colors).indexOf(ink)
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
  const y=lift[i],hop=Math.min(0,y)
  const expression=neutral?'logo':i===1?'blink':name
  use('Lower curls')
  for(const flip of [false,true]){
   stamp(14,31+hop,['kkgggggggk','kkgggggggk','kkgggggggk','kggggghhgk','kgggghhgok','kggghhgook','koggggoosk','kkooooskk.','.kkkkkkk..','...kkk....'],flip)
  }
  use('Mantle')
  const width=[5,8,10,11,12,13,13,14,14,14,14,14,14,14,14,14,14,14,14,14,13,13,12,11,9,7]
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
  // Connect the mantle to the tentacles even on the upstroke.
  rect(15,29+y,18,6+hop-y,'g')
  rect(23,33+hop,2,2,'k')
  for(const flip of [false,true]){
   use(flip?'Right arm':'Left arm')
   const pose=(flip?right:left)[i],arm=poses[pose]
   stamp(pose===1?1:0,36+hop-arm.length,arm,flip)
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
     if(j<3)stamp(1,7-3*j,steam.slice(0,j===2?8:11),flip)
     if(j===3)stamp(2,1,['.ll...ww','lwwl..ll','.ll.....'],flip)
    }
   }
   if(name==='cry'){
    for(const flip of [false,true]){
     const len=Math.min(14,(i-1)*4)
     for(let j=0;j<len;j++){
      const x=14-Math.floor(j/4)
      stamp(x,ey+7+j,[(i+j)%5===0?'dbawd':'dabbd'],flip)
     }
     if(i>=4){
      const fall=(i+Number(flip))%3
      if(fall===2)stamp(3,40,['dbd.....','dbad..dd','.dbbddbd','..dbbad.','...ddd..'],flip)
      else stamp(7-fall,33+4*fall,drop,flip)
     }
    }
   }
   if(smile){
    for(const flip of [false,true]){
     stamp(12,24+y,['.pppp.','pppppp'],flip)
     if(!shut)stamp(2,7-(i%3)*2,['kk....','khk...','.khk..','..kk..','......','khhhkk','kkkkkk'],flip)
    }
   }
   if(name==='shock'&&i>=3){
    stamp(39,i===3?0:i===4?1:2,bang)
    if(i>=6&&i<=9)stamp(1,i===7?0:2,question)
   }
  }
  const art=new Int8Array(size*size).fill(-1)
  for(const part of Object.values(parts))part.forEach((c,k)=>{if(c>=0)art[k]=c})
  frames.push({parts,art,ms:durations[i]})
  art.forEach((c,k)=>{
   if(c>=0)sheet.data.writeUInt32BE(palette[c],4*((row*size+Math.floor(k/size))*sheet.width+i*size+k%size))
  })
 }
}
writeFileSync(new URL('../board/assets/reactions.png',import.meta.url),PNG.sync.write(sheet,{filterType:0,deflateStrategy:0}))
writeFileSync(new URL('kraken-reactions.aseprite',import.meta.url),encode(frames,palette,tags,size,size))
