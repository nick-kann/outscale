// Effect coordinates use the live board's projection. Both painters share
// the same clock, orientation and foot anchors as the onscreen fighters.
const battleArt=(()=>{
 const mirrored=duelViews({baseId})
 const fallback=new Map(),cuts={
  zeus:[.44,.398],odin:[.45,.364],ra:[.43,.366],wukong:[.30,0],buddha:[.45,.405],reaper:[.52,.445]
 }
 function cel(id,action,time){
  if(playEdition)return fighterMotion.cel(id,action,time)
  const image=still(id)
  return {frame:0,image,paint:c=>c.drawImage(image,24,24,64,72)}
 }
 function still(id){
  if(!fallback.has(id)){
   const img=new Image()
   img.src=assets[id]
   fallback.set(id,img)
  }
  return fallback.get(id)
 }
 const atCell=k=>[X(k),Y(k)]
 let fields=[],height,day
 const scale=()=> (btm+16)/468
 const art=studyArt({base:baseId,cel,atCell,vertex:(_,x,y)=>{
  const [a,b]=view(x,y)
  return [a,b/scale()]
 }})
 // Keep terrain relighting local to this arena and camera size. A reversed
 // plate makes the storm illuminate the same scenery from either side.
 function terrain(foe){
  if(height!==H||day!==valley){fields=[];height=H;day=valley}
  const i=+foe
  if(!fields[i]){
   const source=makeCanvas(W,468),c=source.getContext('2d')
   c.imageSmoothingEnabled=false
   if(foe){c.translate(W,0);c.scale(-1,1)}
   c.drawImage(canvas,0,0,W,btm+16,0,0,W,468)
   // Reuse the study's palette swaps and reflection strips for Thor and Wukong.
   let illuminate
   fields[i]={source,light(...args){
    illuminate??=art.field.lighting(c,valley)
    illuminate(...args)
   }}
  }
  return fields[i]
 }
 let stripe,dirty=false
 function loadStripe(){stripe??=art['mythics/signatures'].preload().catch(()=>null)}
 function clear(){
  if(dirty)weather.clearRect(0,0,W,H)
  dirty=false
 }
 // Compose on the source grid. Scaling individual strokes to the live
 // camera blends adjacent rows even with image smoothing switched off.
 const sheets=[makeCanvas(W,468),makeCanvas(576,576)]
 function layer(ctx,foe,fn,first=false){
  if(ctx===weather)dirty=true
  const sheet=sheets[+first],c=sheet.getContext('2d')
  c.clearRect(0,0,sheet.width,sheet.height)
  c.save()
  c.imageSmoothingEnabled=false
  if(foe){c.translate(sheet.width,0);c.scale(-1,1)}
  try{fn(c)}finally{c.restore()}
  ctx.drawImage(sheet,0,0,W,round(btm)+16)
 }
 function unit(id,x,y){
  return {frame:{image:art.field.pose(id),w:112,h:96,ax:56,ay:96},facing:1,x:x*576/W,y:y*576/468}
 }
 function arrive(key,k,reel,el){
  const id=baseId(key),foe=id!==key
  const [group,duration,,,override]=effectIndex[id],pack=override||group
  let t=reel
  if(cuts[id]){
   const [p,q]=cuts[id]
   t=reel<=p?reel*q/p:q+(reel-p)*(1-q)/(1-p)
  }
  const s={id,phase:'summon',day:valley,home:Y(k),reel,time:t*duration,tier:duration===830?'Rare':'Common'}
  const x=foe?W-parseFloat(el.style.left):parseFloat(el.style.left),y=parseFloat(el.style.top)/scale()
  const myth=!!cuts[id],first=pack==='first'
  layer(myth?weather:air,foe,c=>{
   if(first){
    const u=unit(id,x,y),fx=art['first/effects']
    if(id==='buddha'){fx.dawn(c,u,t,s);fx.lotus(c,u,t)}
    else fx.entrance(c,u,t,valley)
   }else if(pack==='mythics')art['mythics/arrivals'].summon(c,s,terrain(foe),x,y,t)
   else if(pack==='second')art['second/entrances'].entrance(c,s,x,y,t,terrain(foe))?.()
   else if(pack==='ascend')art['ascend/arrivals'].entrance(c,s,x,y)
   else art[pack+'/arrivals'].summon(c,s,x,y,t)
  },first)
  if(id==='reaper')layer(air,foe,c=>art.heavens.veil(c,s))
 }
 const palm=art['first/palm']
 function warning(ctx,cast=1,down=0,after=0,breakup=0){
  layer(ctx,false,c=>palm.warning(c,{cast,down,after,breakup},valley),true)
 }
 function impact(t){
  const down=phaseAt(t,510,1320),after=phaseAt(t,1320,2400)
  warning(weather,1,down,after)
  layer(air,false,c=>{
   palm.stoneHand(c,{cast:1,down,after,breakup:0},valley)
   if(t>1320){palm.cracks(c,after,valley);palm.debris(c,after,valley)}
  },true)
 }
 let revealFrame
 function stopReveal(){
  if(!revealFrame)return
  cancelAnimationFrame(revealFrame)
  revealFrame=null
  for(const el of document.querySelectorAll('.uncovering')){
   el.classList.remove('uncovering')
   el.style.opacity=''
  }
 }
 // Do not query the next position until its owner has opened planning.
 function uncover(list,horse){
  if(abridge.matches||!list.length)return
  stopReveal()
  const origin=performance.now()
  function tick(now){
   const time=now-origin
   air.clearRect(0,0,W,H)
   if(abridge.matches||time>=900){stopReveal();return}
   for(const u of list){
    const el=$('u-'+u.id)
    if(!el)continue
    el.classList.add('uncovering')
    el.style.opacity=horse?phaseAt(time,390,780):0
    layer(air,u.foe,c=>{
     if(horse){
      const k=u.foe?mirrored.flip(u).k:u.k
      const v={time,order:{k},revealSquare:k,view:{horses:[],opening:[{k}]}}
      art['fables/signatures'].terrain(c,{id:'odysseus',day:valley},v)
     }else{
      const [x,y]=foot(u.k)
      art['first/effects'].unweave(c,unit('invisible',u.foe?W-x:x,y/scale()),time/900)
     }
    },!horse)
   }
   revealFrame=requestAnimationFrame(tick)
  }
  tick(origin)
 }
 return {still,uncover,stopReveal,loadStripe,art,mirrored,atCell,clear,arrive,terrain,impact,layer,warning,scale,unit}
})()
