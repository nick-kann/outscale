// One scheduler for the visible sheets. Replay time comes from the existing
// film clock, so a pause, seek or resize can't run a second walk in parallel.
const fighterMotion=(()=>{
 const atlas=MOTION_ATLAS
 MOTION_PLAYER
 const cache=new Map()
 let actors=[],timer,since=0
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
 function mount(board){
  since=performance.now()
  const live=new Set(units(board).map(u=>baseId(u.id)))
  for(const key of cache.keys())if(!live.has(key))cache.delete(key)
  actors=units(board).map(u=>{
   const el=$('u-'+u.id)
   const tile=makeCanvas(atlas.width,atlas.height)
   tile.className='poseSheet'
   tile.setAttribute('aria-hidden','true')
   el.querySelector('.sprite').after(tile)
   return {u,el,tile,ctx:tile.getContext('2d'),img:sheet(u.id),clips:atlas.fighters[baseId(u.id)],frame:-1}
  })
  paint()
 }
 function poseAt(u,ms){
  const id=u.id
  if(mode==='end'&&nextState.winner>=0&&nextState.winner!==null)
   return [Number(u.foe)===nextState.winner?'victory':'defeat',ms]
  if(mode==='film'){
   const b=film[beat]
   ms=elapsed
   if(b.type==='move'&&b.data.moves.some(m=>m.id===id)){
    const travel=elapsed-b.duration*.17
    if(abridge.matches||travel>=0&&elapsed<b.duration*.81)return ['walk',Math.max(0,travel)]
   }
   if(b.type==='attack'&&b.data.some(a=>a.id===id))return ['attack',ms]
   if(b.type==='cast'&&b.data.includes(id)&&!scene.attacks.some(a=>a.id===id))return ['attack',ms]
   if(b.type==='damage'&&b.data.includes(id)&&scene.damage[id]>(scene.blocked[id]||0)||
      b.type==='delayed'&&b.data.some(e=>e.target===id&&e.loss))return [u.hp?'damage':'defeat',ms]
   if(b.type==='score'&&b.data.some(t=>t.id===id)&&scene.winner===Number(u.foe))return ['victory',ms]
  }
  return [!u.hp?'defeat':u.hp*2<=cards[id][2]?'wounded':'idle',ms+(u.k*137)%1100]
 }
 function paint(){
  clearTimeout(timer)
  if(document.hidden||!$('sheet').hidden)return
  const now=performance.now()
  let wait=Infinity
  for(const a of actors){
   if(!a.img.naturalWidth||!a.tile.isConnected)continue
   const [name,ms]=poseAt(a.u,now-since),clip=a.clips[name]
   const {frame,remaining}=abridge.matches?{frame:clip.sequence[clip.still][0],remaining:Infinity}:sample(clip,ms)
   wait=Math.min(wait,remaining)
   if(a.frame===frame)continue
   a.ctx.clearRect(0,0,atlas.width,atlas.height)
   draw(a.ctx,a.img,atlas,frame,...atlas.anchor,a.u.foe)
   a.tile.dataset.pose=name
   a.frame=frame
   a.el.classList.add('animated')
  }
  if(mode!=='film'&&isFinite(wait))timer=setTimeout(paint,Math.max(16,Math.ceil(wait)))
 }
 document.addEventListener('visibilitychange',paint)
 abridge.addEventListener('change',paint)
 return {mount,paint}
})()
