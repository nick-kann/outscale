// Each hand card and its lift texture share this native-pixel frame.
// The metal rim, lower wash and center ornament carry the tier even when
// a card is unavailable. No frame animation runs on an idle hand.
const framesByTier={
 Common:{ink:'#301822',tint:'#552d23',edge:'#995136',shine:'#ffe0b1',
  foil:['#965037','#ffd1a1','#bc6941','#f0a975','#774132','#e5a270']},
 Rare:{ink:'#101535',tint:'#122f65',edge:'#2465cb',shine:'#cefbff',
  foil:['#285ad7','#9aecff','#3884ff','#61d9ff','#2959c4','#a7f4ff']},
 Legendary:{ink:'#381e09',tint:'#673608',edge:'#c37712',shine:'#fffacc',
  foil:['#de8b10','#fffa98','#ffbd16','#fff38a','#df8207','#ffe961']},
 Mythic:{ink:'#281544',tint:'#40215b',edge:'#9657ea',shine:'#fff8ff',
  foil:['#ff97d3','#bc86ff','#67fcff','#86a9ff','#ff75dc','#ffe093','#76ffde','#b98bff','#ffb5e6']}
}
// Keep names inside the rim. Selection and accessible labels use the full name.
const plateNames={
 ahab:'Ahab',arthur:'Arthur',billy:'Billy',bunyan:'Bunyan',cheshire:'Cheshire',
 earhart:'Earhart',einstein:'Einstein',frost:'Frost',genghis:'Genghis',genie:'Genie',
 hannibal:'Hannibal',helsing:'Helsing',holmes:'Holmes',hook:'Hook',houdini:'Houdini',
 joan:'Joan',leonardo:'da Vinci',lupin:'Lupin',midas:'Midas',mummy:'Mummy',
 musashi:'Musashi',napoleon:'Napoleon',nemo:'Nemo',piper:'Piper',puss:'Puss',
 sandman:'Sandman',santa:'Santa',shere:'Shere',snowqueen:'Snow Queen',tesla:'Tesla',
 tinker:'Tinker',toothfairy:'Tooth Fairy',tortoise:'Tortoise',wolf:'Wolf'
}
const plateName=id=>plateNames[id]||short(id)
function drawCard(el){
 const tier=el.dataset.rarity,canvas=el.querySelector('canvas'),name=el.querySelector('span')
 const w=74
 drawCardFrame(canvas,tier,w,117,88)
 const c=canvas.getContext('2d')
 // The game font has loaded at startup. Leave room for both beveled edges.
 c.font='500 16px Book'
 const size=min(16,16*(w-12)/c.measureText(name.textContent).width)
 name.style.setProperty('--name-size',size/w*100+'cqw')
 name.style.setProperty('--mobile-size',size+'px')
}
// The deck preview reserves more space below the gems for stats and ability text.
function drawCardFrame(canvas,tier,w,h,cy){
 const {ink,tint,edge,shine,foil}=framesByTier[tier]
 const c=canvas.getContext('2d')
 canvas.width=w;canvas.height=h
 const metal=c.createLinearGradient(0,0,w,h*.65)
 foil.forEach((color,i)=>metal.addColorStop(i/(foil.length-1),color))
 const wash=c.createLinearGradient(0,0,0,min(h,cy*4/3))
 for(const [p,color] of [[0,tint+'94'],[.26,tint+'00'],[.55,ink+'00'],[.75,tint+'b8'],[.82,ink+'fb'],[1,ink]])wash.addColorStop(p,color)
 pix(c,0,0,wash,w,h)
 for(const [i,color] of [ink,metal,metal,edge,ink,metal].entries()){
  c.strokeStyle=color;c.strokeRect(i+.5,i+.5,w-2*i-1,h-2*i-1)
 }
 // Three nested chamfers, cut through with a bright facet at the corners.
 for(let i of [0,1])for(let j of [0,1]){
  c.save();c.translate(i?w:0,j?h:0);c.scale(i?-1:1,j?-1:1)
  for(let y=0;y<15;y++){
   const x=14-y
   pix(c,0,y,ink,x+1,1)
   if(y>0&&x>0)pix(c,x,y,metal,2,1)
   if(y>4&&x>4)pix(c,x+2,y,shine,2,1)
  }
  pix(c,4,4,edge,4,4);pix(c,5,5,shine,2,2)
  c.restore()
 }
 const cx=w/2
 pix(c,5,cy,ink,w-10,3)
 pix(c,5,cy+1,metal,w-10,1)
 function gem(x,y,r,color){
  for(let dy=-r;dy<=r;dy++){
   const dx=r-abs(dy)
   pix(c,x-dx,y+dy,color,dx*2+1,1)
  }
 }
 const n={Common:1,Rare:2,Legendary:3,Mythic:4}[tier]
 for(let i=0;i<n;i++){
  const x=cx+8*i-4*(n-1)
  const size=n===3&&i===1?4:3
  gem(x,cy+1,size+1,ink);gem(x,cy+1,size,metal);gem(x,cy,1,shine)
 }
 if(tier==='Mythic'||tier==='Legendary'){
  // Small polished facets along the uprights.
  for(const x of [3,w-4])for(const y of [33,70]){
   gem(x,y,2,shine)
   pix(c,x,y-5,shine,1,10)
  }
 }
}
