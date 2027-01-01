// Effect coordinates use the live board's projection. Both painters share
// the same clock, orientation and foot anchors as the onscreen fighters.
const battleArt=(()=>{
 const mirrored=duelViews({baseId,label})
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
 const art=studyArt({base:baseId,cel,atCell,arrivalCel,horse,hammerFoot,vertex:(_,x,y)=>{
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
   // Reuse the study's palette swaps and reflection strips for Thor.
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
  actor.hidden=true
  dirty=false
 }
 // Compose on the source grid. Scaling individual strokes to the live
 // camera blends adjacent rows even with image smoothing switched off.
 const sheets=[makeCanvas(W,468),makeCanvas(576,576)]
 // Full-field Mythics are serialized. Keep their original masked pixels on
 // one native cel, between the background and foreground effects. Scaling
 // the fighter through the study grid first loses rows and changes its shape.
 const actor=makeCanvas(112,96),native=actor.getContext('2d')
 actor.id='arrivalPose'
 actor.hidden=true
 actor.setAttribute('aria-hidden','true')
 weather.canvas.after(actor)
 let arrival
 function arrivalCel(c,image,x,y,zoom,ax=56,ay=96){
  if(c!==arrival?.ctx)return false // Ignore offscreen masks and ordinary effects.
  const {foe,id}=arrival,sheet=c.canvas
  weather.drawImage(sheet,0,0,W,round(btm)+16)
  c.save()
  c.resetTransform()
  c.clearRect(0,0,sheet.width,sheet.height)
  c.restore()
  native.clearRect(0,0,112,96)
  native.drawImage(image,56-ax,96-ay)
  const size=unitSize(id)*zoom
  actor.style.width=size*112/64+'px'
  actor.style.height=size*96/72+'px'
  actor.style.transform='translate(-50%,-100%) scaleX('+(foe?-1:1)+')'
  actor.style.opacity=c.globalAlpha
  position(actor,round((foe?sheet.width-x:x)*W/sheet.width),round(y*(btm+16)/sheet.height))
  actor.hidden=false
  return true
 }
 function layer(ctx,foe,fn,first=false,actorId){
  if(ctx===weather)dirty=true
  const sheet=sheets[+first],c=sheet.getContext('2d')
  c.clearRect(0,0,sheet.width,sheet.height)
  c.save()
  c.imageSmoothingEnabled=false
  if(foe){c.translate(sheet.width,0);c.scale(-1,1)}
  if(actorId)arrival={ctx:c,id:actorId,foe}
  try{fn(c)}finally{arrival=null;c.restore()}
  if(actorId&&!actor.hidden)ctx=air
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
  // Keep the three overlapping lightning silhouettes together until they fade.
  const separate=myth&&playEdition&&(id!=='zeus'||t>=.52)
  layer(myth?weather:air,foe,c=>{
   if(first){
    const u=unit(id,x,y),fx=art['first/effects']
    if(id==='buddha'){fx.dawn(c,u,t,s);fx.lotus(c,u,t)}
    else fx.entrance(c,u,t,valley)
   }else if(pack==='mythics')art['mythics/arrivals'].summon(c,s,terrain(foe),x,y,t)
   else if(pack==='second')art['second/entrances'].entrance(c,s,x,y,t,terrain(foe))?.()
   else if(pack==='ascend')art['ascend/arrivals'].entrance(c,s,x,y)
   else art[pack+'/arrivals'].summon(c,s,x,y,t)
  },first,separate?id:null)
  if(id==='reaper')layer(air,foe,c=>art.heavens.veil(c,s))
 }
 // Use the same silhouette for the roll-in, the occupied square and the
 // reveal. Only the public square and side are known until the next round.
 function horse(c,x,y,t){
  c.save()
  c.translate(round(x),round(y))
  c.scale(.65,.65)
  art['fables/detail'].horse(c,0,0,t)
  c.restore()
 }
 // traceHammer offsets the head by (-18,-6) from this point. Use the
 // same anchor on landing and return, clear of the bar in the next row.
 function hammerFoot(cell,foe=false){
  const {x,y}=art.field.foot(valley,...cell)
  const top=view(...cell)[1]/scale()
  return {x:x+(foe?-3:3),y:round(max(top+22,y-15))}
 }
 function props(marks,horses=[]){
  for(const h of horses)skin(h.k,gold,'set')
  const objects=marks.filter(m=>['hammer','trap','cover','wall','ice','odin'].includes(m.kind))
  if(!horses.length&&!objects.length)return
  // Freeze the original effects on their settled frames. Render the lane
  // first so it cannot obscure an object inside it.
  const s={day:valley,reduced:true,time:1200}
  layer(ground,false,c=>{
   for(const m of objects)if(m.kind==='odin')art['mythics/signatures'].warning(c,s,m,.8)
   for(const m of objects){
    if(m.k==null)continue
    const cell=atCell(m.k),{x,y}=art.field.foot(valley,...cell)
    switch(m.kind){
     case 'hammer':{
      const p=hammerFoot(cell,m.foe),a=p.x+(m.foe?18:-18)
      art['second/entrances'].hammer(c,a,p.y-6,PI)
      art.field.glint(c,a+(m.foe?4:-4),p.y-10,3,'#befbff')
      break
     }
     case 'trap':art['second/spells'].coils(c,s,{trap:cell});break
     case 'cover':art['fables/detail'].brickwork(c,x,y-6,1);break
     case 'wall':{
      const second=objects.find(w=>w.kind==='wall'&&w.id===m.id)!==m
      c.save()
      c.translate(x,y)
      if(m.foe)c.scale(-1,1)
      art['fables/signatures'].iceWall(c,0,0,1,second)
      c.restore()
      break
     }
     case 'ice':art['journeys/signatures'].iceField(c,s,{caster:m});break
    }
   }
   for(const h of horses){
    const {x,y}=art.field.foot(valley,...atCell(h.k))
    c.save()
    c.translate(x,y)
    if(h.foe)c.scale(-1,1)
    horse(c,0,0,0)
    c.restore()
   }
  })
 }
 function status(el,u,marks){
  if(!u.hp)return
  const badges=[]
  const fx=art['journeys/signatures']
  if(u.bonus)badges.push(['Attack +'+u.bonus,c=>{
   c.scale(1.6,1.6)
   fx.bonus(c,{x:-17,y:3})
  }])
  if(u.sleep)badges.push(['Drowsy',c=>fx.sleep(c,{x:-8,y:49})])
  if(u.frozen)badges.push(['Frozen',c=>art['journeys/detail'].frostStar(c,12,12,10)])
  if(marks.some(m=>m.kind==='duel'&&m.target===u.id)){
   const v={time:1200,view:{before:[]}}
   badges.push(['Duel',c=>art['fables/signatures'].challenge(c,v,{x:0},{x:12,y:63})])
  }
  if(!badges.length)return
  const tile=makeCanvas(24,24*badges.length),c=tile.getContext('2d')
  tile.className='conditions'
  tile.setAttribute('aria-label',badges.map(([name])=>name).join(', '))
  for(const [,paint] of badges){
   c.save()
   paint(c)
   c.restore()
   c.translate(0,24)
  }
  el.append(tile)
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
 return {props,status,still,uncover,stopReveal,loadStripe,art,mirrored,atCell,clear,arrive,terrain,impact,layer,warning,scale,unit}
})()
