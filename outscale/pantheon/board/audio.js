// One Web Audio clock for the public board. The standalone trial stays silent.
const boardAudio=(()=>{
 const settings={music:true,effects:true}
 for(const key in settings){
  try{settings[key]=(localStorage.getItem('pantheon.'+key)??localStorage.getItem('outscale:sound'))!=='off'}catch{}
 }
 const clips=new Map(),preloads=new Map(),active=new Set()
 const levels={'lock-orders':.46,summon:.59,arrow:.64,shield:.39,thunderbolt:.37,crossing:.39,confirm:.52,knockout:.48,
  mad:.32,cry:.6,laugh:.29,shock:.19}
 let context,current,requested,battle,playedBeat,effectEpoch=0,ready=false,effectsPrepared=false

 function theme(){
  if(!settings.music)return null
  if(mode==='lobby')return 'after-hours'
  // The winner is relative to this viewer. Keep the outcome private until
  // the film ends and don't play a victory tune during a pass-and-play handoff.
  if(mode==='end'&&nextState.winner!==null){
   return nextState.winner===0&&!document.body.classList.contains('privateTurn')?'double-play':null
  }
  return 'midnight-crossing'
 }
 async function download(path,options){
  const response=await fetch(path+'.mp3',options)
  if(!response.ok)throw Error('Audio unavailable')
  return response.arrayBuffer()
 }
 // Keep only compressed bytes until playback. Reuse even an in-flight fetch
 // and fall back to a normal request if the speculative download failed.
 function preload(name){
  const path='music/'+name
  if(!clips.has(path)&&!preloads.has(path)){
   const controller=new AbortController()
   const bytes=download(path,{priority:'low',signal:controller.signal}).catch(()=>null)
   preloads.set(path,{controller,bytes})
  }
 }
 function prepareMusic(){
  // A quick start can leave the lobby MP3 competing with the battle track.
  for(const [path,entry] of preloads){
   if(!settings.music||(path==='music/after-hours'&&mode!=='lobby')){
    entry.controller.abort()
    preloads.delete(path)
    clips.delete(path)
   }
  }
  if(!ready||!settings.music||document.hidden||!window.AudioContext)return
  if(mode==='lobby'){
   preload('after-hours')
   if(!battle&&($('premades')||$('grid')||$('duelLobby')))preload('midnight-opening')
  }else if(theme()==='midnight-crossing'){
   if(!context)preload('midnight-opening')
   else if(current&&requested==='midnight-crossing'&&battle)preload('double-play')
  }
 }
 async function decode(path){
  const entry=preloads.get(path)
  if(entry){
   const data=await entry.bytes
   if(entry.controller.signal.aborted)return null
   preloads.delete(path)
   if(data)return context.decodeAudioData(data)
  }
  return context.decodeAudioData(await download(path))
 }
 function load(path){
  if(!clips.has(path)){
   const pending=decode(path).catch(()=>{
    clips.delete(path)
    return null
   })
   clips.set(path,pending)
  }
  return clips.get(path)
 }
 function connect(buffer,volume,loop){
  const source=context.createBufferSource(),gain=context.createGain()
  source.buffer=buffer
  source.loop=loop
  source.connect(gain).connect(context.destination)
  gain.gain.setValueAtTime(volume,context.currentTime)
  return {source,gain}
 }
 // Both files start with the same samples. Schedule the handoff on the audio
 // clock so slow downloads and suspended tabs never restart the opening bars.
 async function continueBattle(opening,started){
  preload('midnight-crossing')
  const full=await load('music/midnight-crossing')
  if(!full)return // Keep looping the opening if the longer download fails.
  battle=full
  clips.delete('music/midnight-opening')
  if(current!==opening)return
  const at=context.currentTime+.05
  const offset=(at-started)%opening.source.buffer.duration
  // A cached response can arrive while the opening is still fading in.
  const volume=.55*Math.min(1,(at-started)/.25)
  current=connect(full,volume,true)
  if(at<started+.25){
   current.gain.gain.setValueAtTime(volume,at)
   current.gain.gain.linearRampToValueAtTime(.55,started+.25)
  }
  current.source.start(at,offset)
  opening.source.stop(at)
  prepareMusic()
 }
 async function sync(){
  prepareMusic()
  // A visit from the picker may already allow playback. A blocked browser
  // keeps the same source queued at time zero until the first gesture.
  if(ready&&settings.music&&!document.hidden)ensureContext()
  if(!context||document.hidden)return
  const name=theme()
  if(requested===name)return
  requested=name
  if(current){
   const t=context.currentTime
   current.gain.gain.cancelScheduledValues(t)
   current.gain.gain.setTargetAtTime(0,t,.065)
   current.source.stop(t+.35)
   current=null
  }
  if(!name)return
  const inBattle=name==='midnight-crossing'
  let buffer
  if(inBattle){
   buffer=battle||await load('music/midnight-opening')
   if(!buffer&&requested===name){
    battle=await load('music/midnight-crossing')
    buffer=battle
   }
  }else buffer=await load('music/'+name)
  // A slow download can finish after a rematch or a mute.
  if(!buffer||requested!==name||current)return
  current=connect(buffer,0,true)
  const started=context.currentTime
  current.gain.gain.linearRampToValueAtTime(.55,started+.25)
  current.source.start(started)
  if(inBattle&&buffer!==battle)continueBattle(current,started)
  else if(inBattle)prepareMusic()
 }
 function stopEffects(){
  effectEpoch++
  for(const source of active)source.stop()
  active.clear()
 }
 async function effect(name,signal){
  if(!context||!settings.effects||document.hidden)return
  const start=performance.now(),epoch=effectEpoch
  const buffer=await load('sounds/'+name)
  if(!buffer||signal?.aborted||!settings.effects||document.hidden||epoch!==effectEpoch||performance.now()-start>120)return
  const {source,gain}=connect(buffer,levels[name],false)
  // Restart one player's reaction without cutting off combat or the other seat.
  function cancel(){
   const now=context.currentTime
   gain.gain.setValueAtTime(gain.gain.value,now)
   gain.gain.linearRampToValueAtTime(0,now+.008)
   source.stop(now+.008)
  }
  active.add(source)
  signal?.addEventListener('abort',cancel,{once:true})
  source.onended=()=>{
   active.delete(source)
   signal?.removeEventListener('abort',cancel)
  }
  source.start()
 }
 // Use the film clock, not timers. Resizes repaint the same beat and
 // simultaneous strikes share a single cue.
 function filmCue(b,t){
  if(playedBeat===b)return
  let name
  if(b.type==='drop')name='summon'
  if(b.type==='score')name='crossing'
  if(b.type==='damage'||b.type==='delayed'){
   if(b.beforeContact)return
   if(b.data.some(item=>b.board[item.target||item]?.hp===0))name='knockout'
  }
  if(b.type==='attack'){
   if(!abridge.matches&&t<(b.impacts?.[0]?.at/b.duration||.58))return
   if(b.data.some(a=>a.skill))name='thunderbolt'
   else if(b.stage!==3&&b.data.some(a=>!a.miss&&distance(a.origin??b.board[a.source].k,b.board[a.v].k)===1))name='shield'
   else name='arrow'
  }
  playedBeat=b
  if(name)effect(name)
 }
 function pause(){
  stopEffects()
  context?.suspend().catch(()=>{})
 }
 function resume(){
  if(document.hidden)return
  if(context&&context.state!=='running')context.resume().catch(()=>{})
  sync()
 }
 function ensureContext(){
  if(context||!window.AudioContext)return
  try{context=new AudioContext()}catch{return}
  context.onstatechange=refreshControls
  refreshControls()
 }
 function unlock(){
  if(document.hidden||!settings.music&&!settings.effects)return
  ensureContext()
  resume()
  if(context&&settings.effects&&!effectsPrepared)prepareEffects()
 }
 function prepareEffects(){
  effectsPrepared=true
  for(const key in levels)load('sounds/'+key)
 }
 function waitingForTap(){
  return settings.music&&context?.state==='suspended'
 }
 function refreshControls(){
  for(const el of document.querySelectorAll('[data-audio]')){
   const on=settings[el.dataset.audio]
   const waiting=el.dataset.audio==='music'&&waitingForTap()
   el.setAttribute('aria-pressed',on&&!waiting)
   el.toggleAttribute('data-waiting',waiting)
   el.title=waiting?'Play music':(on?'Mute ':'Enable ')+el.getAttribute('aria-label').toLowerCase()
  }
 }
 function update(){
  refreshControls()
  if(!settings.effects)stopEffects()
  sync()
 }
 // Mobile uses the same two preferences in a compact sheet. A modal keeps a
 // dismissal tap from also placing a fighter or changing the current order.
 function openSettings(trigger){
  const dialog=document.createElement('dialog')
  dialog.id='soundSettings'
  dialog.setAttribute('aria-labelledby','soundHeading')
  dialog.innerHTML='<div><strong id="soundHeading">Audio</strong><button autofocus>Done</button></div>'
  document.body.append(dialog)
  controls(dialog)
  const rect=trigger.getBoundingClientRect()
  dialog.style.top=rect.bottom+4+'px'
  dialog.style.right='clamp(6px,'+(innerWidth-rect.right)+'px,100vw - 250px)'
  dialog.querySelector('button').onclick=()=>dialog.close()
  dialog.onkeydown=e=>e.stopPropagation()
  dialog.onclick=e=>{
   if(e.target!==dialog)return
   const box=dialog.getBoundingClientRect()
   if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)dialog.close()
  }
  dialog.onclose=()=>dialog.remove()
  dialog.showModal()
 }
 function controls(parent){
  const group=document.createElement('div')
  group.className='audioControls'
  if(parent.matches('nav')){
   const gear=document.createElement('button')
   gear.id='audioSettings'
   gear.title='Audio settings'
   gear.setAttribute('aria-label',gear.title)
   gear.setAttribute('aria-haspopup','dialog')
   gear.innerHTML='<canvas aria-hidden="true"></canvas>'
   elementGlyph(gear.firstChild,[
    '.....ww.....','..w..gg..w..','.wgwggggwgw.','..wggyyggw..',
    '..ggc..cgg..','wggy....yggw','gggy....yggg','..ygw..wgy..',
    '..gyggggyg..','.ygyyyyyygy.','..c..yy..c..','.....cc.....'
   ])
   gear.onclick=()=>openSettings(gear)
   group.append(gear)
  }
  for(const key in settings){
   const el=document.createElement('button')
   el.type='button'
   el.dataset.audio=key
   el.setAttribute('aria-label',key==='music'?'Music':'Sound effects')
   const icon=key==='music'
    ?'<path fill="currentColor" stroke="none" d="M9 5 21 2v14a3.5 2.8 -18 1 1-2-2.6V7L11 9v9a3.5 2.8 -18 1 1-2-2.6Z"/>'
    :'<path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>'
   el.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">'+
    icon+'<path class="slash" d="M3 3 21 21"/><path class="play" fill="currentColor" stroke="none" d="M1 2v10l7-5z"/></svg>'
   if(parent.id==='soundSettings')el.append(el.getAttribute('aria-label'))
   el.onclick=()=>{
    if(key==='music'&&waitingForTap())return // The window click resumes playback.
    settings[key]=!settings[key]
    try{localStorage.setItem('pantheon.'+key,settings[key]?'on':'off')}catch{}
    update()
   }
   group.append(el)
  }
  parent.append(group)
  update()
 }
 window.addEventListener('click',unlock)
 // A tap on the scenery may not generate a click on mobile. Let the audio
 // buttons handle their own clicks so a single tap can't both play and mute.
 window.addEventListener('pointerup',e=>{
  if(e.pointerType==='touch'&&waitingForTap()&&!e.target.closest?.('[data-audio]'))unlock()
 })
 window.addEventListener('keydown',e=>{
  if(!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.target.closest?.('[data-audio]'))unlock()
 })
 document.addEventListener('visibilitychange',()=>document.hidden?pause():resume())
 window.addEventListener('pagehide',pause)
 window.addEventListener('pageshow',resume)
 window.addEventListener('storage',e=>{
  for(const key in settings)if(e.key==='pantheon.'+key){
   settings[key]=e.newValue!=='off'
   update()
  }
 })
 controls(document.querySelector('nav'))
 return {sync,controls,effect,filmCue,stopEffects,prepareMusic,
  ready(){ready=true;sync()},resetCue(){playedBeat=null}}
})()
