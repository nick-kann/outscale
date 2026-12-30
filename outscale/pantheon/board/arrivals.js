// Art duration is independent of deck rarity. Seven arrivals retain their
// reviewed Rare timing until the next art pass.
const weather=$('weather').getContext('2d')
const phaseAt=(t,start,end)=>sat((t-start)/(end-start))
function entranceInfo(id){return {duration:effectIndex[baseId(id)][1]}}
function drawEntrance(id,k,t,el){
 const live=t<1&&!abridge.matches
 el.style.opacity=live?'0':''
 if(live)battleArt.arrive(id,k,t,el)
}
let entrance=null
function finishEntrance(){
 if(!entrance)return
 const s=entrance
 entrance=null
 cancelAnimationFrame(s.frame)
 s.carry?.layer?.remove()
 battleArt.clear()
 air.clearRect(0,0,W,H)
 $('cover').style.opacity=0
 s.el.style.opacity=''
 if(s.id==='zeus'&&s.el.querySelector('.stormIdle'))s.el.classList.add('resting')
 delete preview.dataset.summoning
 s.carry?.finish?.()
}
function beginEntrance(id,k,carry=null){
 finishEntrance()
 const el=$('u-'+id),info=entranceInfo(id)
 const s=entrance={id,k,el,carry,frame:null}
 const startTime=performance.now()
 if(abridge.matches){finishEntrance();return}
 el.classList.remove('resting')
 let painted=-Infinity
 function tick(now){
  if(entrance!==s)return
  const elapsed=max(0,now-startTime),t=sat(elapsed/info.duration)
  if(t>=1||abridge.matches){finishEntrance();return}
  if(now-painted<1000/24-1){s.frame=requestAnimationFrame(tick);return}
  painted=now
  battleArt.clear()
  air.clearRect(0,0,W,H)
  // The actor is already in the lineup. Collapse any leftover portrait into the tile.
  if(carry?.layer?.isConnected){
   const z=sat(elapsed/145)
   if(z>=1||carry.fraction>=1)carry.layer.remove()
   else{
    const [x,y]=foot(k)
    const bite=mix(max(.32,carry.fraction),1,z)
    crumble(carry,x,y-27,bite,.66-.33*z)
   }
  }
  preview.dataset.summoning=t<.26?'circle':id==='zeus'&&t<.64?'lightning':'arrival'
  drawEntrance(id,k,t,el)
  s.frame=requestAnimationFrame(tick)
 }
 tick(startTime)
}
