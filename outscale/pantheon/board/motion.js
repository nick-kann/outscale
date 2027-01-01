// One scheduler for the visible sheets. Replay time comes from the existing
// film clock, so a pause, seek or resize can't run a second walk in parallel.
const fighterMotion=(()=>{
 const atlas=MOTION_ATLAS
 MOTION_PLAYER
 const cache=new Map()
 // Share the board frame with the larger command portrait.
 const portrait=makeCanvas(atlas.width,atlas.height),detail=portrait.getContext('2d')
 portrait.id='actorPose'
 portrait.setAttribute('aria-hidden','true')
 $('heroBox').append(portrait)
 let actors=[],timer,exhibition,since=performance.now(),filmOffset=0
 function sheet(id){
  const key=baseId(id)
  if(!cache.has(key)){
   const image=new Image()
   image.onload=paint
   image.src='motion/'+key+'.png'
   cache.set(key,image)
  }
  return cache.get(key)
 }
 function mount(board,home=false){
  // Aiming and assigning orders rebuild the DOM. Keep the idle cycle running.
  if(mode==='end')since=performance.now()
  if(mode==='film')filmOffset=film.slice(0,beat).reduce((ms,b)=>ms+b.duration,0)
  portrait.hidden=true
  $('actor').hidden=false
  const live=new Set(units(board).map(u=>baseId(u.id)))
  for(const key of cache.keys())if(!live.has(key))cache.delete(key)
  actors=units(board).map(u=>{
   const el=$('u-'+u.id)
   const tile=makeCanvas(atlas.width,atlas.height)
   tile.className='poseSheet'
   tile.setAttribute('aria-hidden','true')
   el.querySelector('.sprite').after(tile)
   return {u,el,tile,aura:el.querySelector('.captainAura'),ctx:tile.getContext('2d'),img:sheet(u.id),clips:atlas.fighters[baseId(u.id)],frame:-1}
  })
  exhibition=home?homeBattle(actors):null
  paint()
 }
 function poseAt(u,ms){
  const id=u.id
  if(mode==='end'&&nextState.winner>=0&&nextState.winner!==null){
   // Finish a crossing fighter's salute instead of restarting it on the recap.
   const last=film.at(-1)
   if(beat===film.length&&last?.type==='score'&&last.data.some(t=>t.id===id))ms+=last.duration
   return [Number(u.foe)===nextState.winner?'victory':'defeat',ms]
  }
  if(mode==='film'){
   const b=film[beat]
   ms=elapsed
   if(b.type==='move'&&b.data.moves.some(m=>m.id===id)){
    const travel=elapsed-b.duration*.17
    if(abridge.matches||travel>=0&&elapsed<b.duration*.81)return ['walk',Math.max(0,travel)]
   }
   if(b.type==='promotion'&&b.board[id].rank>=3&&b.prior[id].rank!==b.board[id].rank)return ['victory',ms]
   const hit=currentImpact(b,id)
   if(hit?.loss){
    const age=ms-hit.at
    if(b.type==='delayed'&&!u.hp)return ['defeat',age+120]
    // Skip the neutral lead-in so the first recoil is on the contact frame.
    if(abridge.matches||age<430)return ['damage',age+atlas.fighters[baseId(id)].damage.sequence[0][1]]
    return [hit.after*2<=maxHearts(u)?'wounded':'idle',age]
   }
   if(b.type==='attack'&&b.data.some(a=>a.id===id)){
    const lead={hercules:107,hades:19,wukong:480}[baseId(id)]||0
    return ['attack',Math.max(0,ms-lead)]
   }
   if(b.type==='cast'&&b.data.includes(id)&&!scene.attacks.some(a=>a.id===id))return ['attack',ms]
   if(b.type==='damage'&&!u.hp)return ['defeat',ms]
   if(b.type==='score'&&b.data.some(t=>t.id===id)&&scene.winner===Number(u.foe))return ['victory',ms]
   ms+=filmOffset
  }
  return [!u.hp?'defeat':u.hp*2<=maxHearts(u)?'wounded':'idle',ms+(u.k*137)%1100]
 }
 function paint(){
  clearTimeout(timer)
  if(document.hidden||!$('sheet').hidden||$('duelLobby')?.open)return
  const now=performance.now()
  const demo=mode==='lobby'&&exhibition
  let wait=demo?demo(now,abridge.matches):Infinity
  for(const a of actors){
   if(!a.img.naturalWidth||!a.tile.isConnected)continue
   const [name,ms]=(demo&&a.action)||poseAt(a.u,now-since),clip=a.clips[name]
   const {frame,remaining}=abridge.matches?{frame:clip.sequence[clip.still][0],remaining:Infinity}:sample(clip,ms)
   wait=Math.min(wait,remaining)
   if(a.tile.dataset.pose!==name)a.tile.dataset.pose=name
   if(a.aura&&!abridge.matches){
    const clock=mode==='film'?filmOffset+elapsed:now-since
    captainArt.aura(a.aura,a.u,floor(clock/100))
    wait=Math.min(wait,100-clock%100)
   }
   if(a.frame===frame)continue
   a.ctx.clearRect(0,0,atlas.width,atlas.height)
   draw(a.ctx,a.img,atlas,frame,...atlas.anchor,a.u.foe)
   if(mode==='plan'&&a.u.id===active){
    detail.clearRect(0,0,atlas.width,atlas.height)
    detail.drawImage(a.tile,0,0)
    portrait.hidden=false
    $('actor').hidden=true
   }
   a.frame=frame
   a.el.classList.add('animated')
  }
  if(mode!=='film'&&isFinite(wait))timer=setTimeout(paint,Math.max(demo?50:16,Math.ceil(wait)))
 }
 document.addEventListener('visibilitychange',paint)
 abridge.addEventListener('change',paint)
 function cel(id,action,time){
  const image=sheet(id),clip=atlas.fighters[baseId(id)][action]
  const {frame}=sample(clip,time)
  return {image,frame,paint:c=>draw(c,image,atlas,frame,56,96)}
 }
 return {mount,paint,cel}
})()
