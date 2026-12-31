// A silent exhibition on the mode picker. The bot picker shows the actual
// decks instead. The positions below are relative to the six starting tiles.
const homeLineup=[['mulan','robin','athena'],['leonidas','zeus','werewolf']]
function homeBattle(actors){
 const cast={}
 for(const a of actors){
  cast[baseId(a.u.id)]=a
  a.x=parseInt(a.el.style.left)
  a.y=parseInt(a.el.style.top)
  a.offset=''
 }
 const {mulan,robin,athena,leonidas,zeus,werewolf}=cast
 const art=battleArt.art
 let start,painted=false
 // Use the sheet scheduler. Only moving feet and live effects need 20 Hz.
 // All cues are absolute so a delayed frame can't put hits out of sync.
 return function tick(now,still){
  if(painted)air.clearRect(0,0,W,H)
  painted=false
  if(still||!actors.every(a=>a.img.naturalWidth))start=undefined
  else start??=now
  const t=start===undefined?0:(now-start)%12000
  let wait=12000-t
  for(const a of actors){a.action=null;a.dx=a.dy=0}
  function during(at,length){
   if(t<at)wait=min(wait,at-t)
   else if(t<at+length){
    wait=min(wait,at+length-t)
    return true
   }
   return false
  }
  function advance(a,at,duration,dx,back,dy=0){
   if(!during(at,back+duration-at))return
   const travel=t<back?t-at:t-back
   const p=sat(travel/duration)
   const progress=t<back?p:1-p
   a.dx=round(dx*progress)
   a.dy=round(dy*progress)
   if(p<1){
    a.action=['walk',t<back?travel:duration-travel]
    wait=min(wait,50)
   }else wait=min(wait,back-t)
  }
  function attack(a,at){
   if(during(at,1050))a.action=['attack',t-at]
  }
  function effect(at,length,draw){
   if(!during(at,length))return
   painted=true
   wait=min(wait,50)
   air.save()
   draw((t-at)/length)
   air.restore()
  }
  function hit(a,at,color='#ffbe47'){
   if(during(at,540))a.action=['damage',t-at+a.clips.damage.sequence[0][1]]
   effect(at,340,p=>{
    const x=a.x+a.dx+(a.u.foe?-13:13),y=a.y+a.dy-23
    art.field.glint(air,x,y,14*(1-p),color)
    for(let i=0;i<7;i++){
     const r=7+p*(i%2?18:26)
     pix(air,x+cos(i*2.4)*r,y+sin(i*2.4)*r*.75-9*sin(PI*p),i%2?color:'#fff9dc',round(3*(1-p)),2)
    }
   })
  }
  // First exchange. Mulan closes the gap and Leonidas answers.
  advance(mulan,150,530,41,2480)
  advance(leonidas,350,370,-18,2200)
  attack(mulan,680)
  hit(leonidas,1110)
  attack(leonidas,1660)
  hit(mulan,2140)

  // Robin shoots across the upper lane. Athena sends her shield to Mulan
  // just before the second link of Zeus's counterattack reaches her.
  advance(robin,2110,580,54,5510)
  attack(robin,2690)
  effect(3210,400,p=>shoot(robin.u.k+1,zeus.u.k,p,gold,true))
  hit(zeus,3610)
  attack(athena,3900)
  attack(zeus,4160)
  effect(4320,1270,p=>{
   const q=sat(p*3)
   const x=round(mix(athena.x+15,mulan.x+18,q)),y=round(mix(athena.y-23,mulan.y-25,q)-sin(q*PI)*12)
   air.globalAlpha=min(1,(1-p)*5)
   art['ascend/props'].shield(air,x,y,round(7+q*6),'#1c6586')
   art.field.glint(air,x-6,y-7,6*sin(PI*p),'#afffff')
  })
  const bow=robin.x+54
  function bolt(at,fromX,fromY,toX,toY){
   effect(at,360,p=>{
    air.globalAlpha=min(1,(1-p)*3)
    art['mythics/sky'].bolt(air,fromX,fromY,toX,toY,sat(p*1.8),at+floor(p*4),3)
   })
  }
  bolt(4730,zeus.x-19,zeus.y-32,bow+10,robin.y-24)
  hit(robin,4930,'#83e5ff')
  bolt(4940,bow+10,robin.y-24,mulan.x+18,mulan.y-25)
  effect(5140,320,p=>art.field.glint(air,mulan.x+18,mulan.y-25,17*(1-p),'#92ecff'))

  // The wolf charges along the lower lane and is driven back.
  advance(werewolf,5500,1080,-115,8140,-20)
  advance(athena,5840,740,64,8290,-20)
  attack(werewolf,6580)
  hit(athena,6940)
  attack(athena,7490)
  hit(werewolf,7940,'#91eaff')

  // Cross weapons, then step back into the opening formation.
  advance(leonidas,8850,630,-31,10650)
  advance(mulan,9030,480,22,10700)
  attack(leonidas,9480)
  attack(mulan,9530)
  effect(9960,430,p=>{
   const x=205,y=mulan.y-23
   art.field.glint(air,x,y,18*(1-p))
   art.field.fragments(air,x,y,p,'#ffd567',10,24)
  })
  for(const a of actors){
   const offset=a.dx||a.dy?a.dx+'px '+a.dy+'px':''
   if(a.offset!==offset)a.el.style.translate=a.offset=offset
  }
  return start===undefined?Infinity:wait
 }
}
