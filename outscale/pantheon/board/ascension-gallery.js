// Review only. Skip the lobby, saved match restoration, audio and networking.
async function ascensionGallery(){
 const stage=$('theatre'),index=$('galleryIndex'),seek=$('seek'),example=$('example')
 const tiers=['Mythic','Legendary','Rare','Common']
 const heroes=Object.keys(rarity).sort((a,b)=>tiers.indexOf(rarity[a])-tiers.indexOf(rarity[b])||heroName(a).localeCompare(heroName(b)))
 let id=heroes.includes(params.get('fighter'))?params.get('fighter'):'reaper'
 let form=[1,2,3,4].includes(+params.get('rank'))?+params.get('rank'):4
 let ability=form===1||params.get('clip')==='ability',filter='All',pool=heroes,playing=!galleryMotion.matches,cycle=false
 let clip,time=0,duration=0,previous=0,scheduled,loading=false,revision=0
 const tile=3
 await Promise.all([shore.decode(),document.fonts.load('500 22px Book')])
 $('galleryTitle').insertAdjacentHTML('afterbegin',crownIcon())
 $('viewport').inert=true
 stage.append($('viewport'))
 setupCaptainHud()
 for(const c of [ground,ink,air,weather]){
  c.canvas.width=W;c.canvas.height=(c===ground||c===ink)?H-200:H;c.imageSmoothingEnabled=false
 }
 surface()
 mode='film';preview.dataset.mode='film';paused=true
 function fit(){
  const [x,y]=foot(tile),w=stage.clientWidth,h=stage.clientHeight,z=min(w/182,h/196)
  $('viewport').style.transform='translate('+round(w/2-x*z)+'px,'+round(h*.8-y*z)+'px) scale('+z+')'
 }
 new ResizeObserver(fit).observe(stage)
 function promotion(){
  const deck=[id,...heroes.filter(k=>k!==id)].slice(0,10)
  state=createMatch([deck,starter],54,'strand',captainRulesVersion)
  state.round=6
  const u=state.board[id]=spawn(id,tile)
  u.rank=form-1;u.hp=maxHearts(u)
  Object.assign(state.teams[0],{rank:u.rank,xp:3,energy:9,played:[id],hand:[]})
  start=state.board
  const result=resolveRound(state,[{promote:true},{}])
  scene=sceneFor(result.scene,0);nextState=result.next
  film=buildFilm(scene);beat=film.findIndex(b=>b.type==='promotion')
  duration=film[beat].duration
 }
 function paint(reset=false){
  const frame=min(duration,time)
  seek.value=round(1000*frame/duration)
  if(ability)clip.paint(min(clip.duration-.001,frame/1000))
  else{
   const rewind=elapsed>frame
   elapsed=frame
   if(reset||rewind)paintBeat()
   else animateBeat(stamp)
  }
 }
 function tick(now){
  if(now-previous>=1000/24){
   time+=min(100,now-previous);previous=now
   if(time>=duration+(ability?200:820)){
    if(cycle){advance(1);return}
    time=0
   }
   paint()
  }
  scheduled=requestAnimationFrame(tick)
 }
 function sync(){
  cancelAnimationFrame(scheduled)
  $('running').textContent=playing?'Pause':'Play'
  $('running').toggleAttribute('data-still',!playing)
  $('cycle').setAttribute('aria-pressed',cycle)
  if(!loading&&!document.hidden&&!index.open&&playing){
   previous=performance.now();scheduled=requestAnimationFrame(tick)
  }
 }
 function describe(){
  const kit=fighterKits[id],copy=form===4?kit.ascend:form===3?kit.awaken:''
  const [name,body]=copy.split(' · ')
  $('galleryTier').textContent=rarity[id]+' · '+kit.class+' · '+(pool.indexOf(id)+1)+' / '+pool.length
  $('galleryHero').textContent=heroName(id)
  const skill=form===4&&id==='reaper'?'Death Sentence':ascensionSkill(id)
  $('galleryRank').textContent=form===1?'Base ability':ability?rankNumber[form]+' · Ability':body?
   rankNumber[form]+' · '+rankName[form]:'Rank '+rankNumber[form]
  $('galleryPower').textContent=ability?skill:body?name:rankName[form]
  const upgrade=body?(form===3?'+1 basic damage. ':'+2 current and maximum HP. ')+body:captainRankText(id,form)
  const effect=$('galleryEffect')
  effect.textContent=ability?ascensionText(id):upgrade
  if(ability&&form>1){
   const extra=document.createElement('span')
   extra.textContent=rankNumber[form]+' · '+(body||copy||upgrade)
   effect.append(extra)
  }
  $('switchClip').hidden=form===1
  $('switchClip').textContent=ability?'Watch '+rankName[form]+' ›':'Watch '+skill+' ›'
  for(const b of document.querySelectorAll('[data-form]'))b.setAttribute('aria-pressed',+b.dataset.form===form)
  const url=new URL(location.href)
  url.searchParams.set('fighter',id);url.searchParams.set('rank',form)
  if(ability&&form>1)url.searchParams.set('clip','ability')
  else url.searchParams.delete('clip')
  if(url.href!==location.href)history.replaceState(null,'',url.href)
 }
 async function show(hero,rank,skill=rank===1){
  const run=++revision
  id=hero;form=rank;ability=skill;loading=true
  stage.setAttribute('aria-busy','true')
  sync();describe()
  example.hidden=!ability;$('viewport').hidden=ability
  clip=ability?abilityDemo.clip(example,id,form):null
  const images=clip?[...clip.images]:[fighterMotion.cel(id,'idle',0).image]
  // Wait for every participant, including those revealed later in the
  // example. A rapid swipe can replace the clip while its sheets load.
  await Promise.all(images.map(image=>image.decode()))
  if(run!==revision)return
  // A sheet load repaints the mounted actor. Swap the film and mount the
  // new actor in the same turn so that callback never sees different IDs.
  if(!ability)promotion()
  else duration=clip.duration*1000
  time=playing?0:ability?clip.pause*1000:duration*.57
  loading=false;fit();paint(true);sync()
  stage.setAttribute('aria-busy','false')
 }
 function advance(delta){show(pool[(pool.indexOf(id)+delta+pool.length)%pool.length],form,ability)}
 function results(){
  const query=$('findHero').value.trim().toLowerCase()
  const subset=heroes.filter(key=>filter==='All'||rarity[key]===filter||filter==='Reworked'&&fighterKits[key].base&&!fighterKits[key].wordingOnly)
  const grid=$('galleryResults')
  grid.replaceChildren()
  for(const key of subset){
   if(!(heroName(key)+' '+key).toLowerCase().includes(query))continue
   const b=document.createElement('button')
   b.innerHTML='<img loading="lazy" alt="" src="'+assets[key]+'">'+heroName(key)
   b.setAttribute('aria-current',key===id)
   b.onclick=()=>{pool=subset;index.close();show(key,form,ability)}
   grid.append(b)
  }
  if(!grid.childElementCount)grid.innerHTML='<p>No fighters found.</p>'
  grid.scrollTop=0
 }
 $('browse').onclick=()=>{
  $('findHero').value='';results();index.showModal();sync()
  $('galleryResults').querySelector('[aria-current=true]')?.scrollIntoView({block:'nearest'})
 }
 $('findHero').oninput=results
 for(const b of $('galleryFilter').children)b.onclick=()=>{
  for(const el of $('galleryFilter').children)el.setAttribute('aria-pressed',el===b)
  filter=b.textContent;results()
 }
 $('closeIndex').onclick=()=>index.close()
 index.onclose=sync
 $('previousHero').onclick=()=>advance(-1)
 $('nextHero').onclick=()=>advance(1)
 $('switchClip').onclick=()=>show(id,form,!ability)
 for(const b of document.querySelectorAll('[data-form]'))b.onclick=()=>show(id,+b.dataset.form)
 $('running').onclick=()=>{playing=!playing;if(playing&&time>=duration)time=0;sync()}
 $('cycle').onclick=()=>{cycle=!cycle;if(cycle)playing=true;sync()}
 seek.oninput=()=>{if(!loading){playing=false;sync();time=duration*seek.value/1000;paint()}}
 document.addEventListener('visibilitychange',sync)
 document.addEventListener('keydown',e=>{
  if(index.open||e.target===seek)return
  if(e.key==='ArrowLeft'||e.key==='ArrowRight')advance(e.key==='ArrowLeft'?-1:1)
 })
 let startX
 stage.ontouchstart=e=>startX=e.touches[0].clientX
 stage.ontouchend=e=>{
  const dx=e.changedTouches[0].clientX-startX
  if(abs(dx)>60)advance(dx<0?1:-1)
 }
 galleryMotion.addEventListener('change',()=>{playing=!galleryMotion.matches;show(id,form,ability)})
 await show(id,form,ability)
}
ascensionGallery()
