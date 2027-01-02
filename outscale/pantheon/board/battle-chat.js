// One conversation per online duel. It survives round and rematch changes,
// but leaves with the room. History loads silently, including on a reconnect.
function mountBattleChat(r,history,send,seat={}){
 const controller=new AbortController(),{signal}=controller
 const toggle=document.createElement('button')
 toggle.id='battleChatButton'
 toggle.title='Chat'
 toggle.setAttribute('aria-label','Chat')
 toggle.innerHTML='<canvas aria-hidden="true"></canvas><span>CHAT</span>'
 elementGlyph(toggle.firstChild,[
  '............','..wwwwwwww..','.wggggggggw.','wggggggggggw',
  'gggggggggggg','gg##g##g##gg','gggggggggggg','gyyyyyyyyyyg',
  '.yggyyyyyyc.','..gyyccccc..','..yy........','..c.........'
 ])
 toggle.setAttribute('aria-controls','battleChat')
 toggle.setAttribute('aria-expanded','false')
 $('reactions').before(toggle)

 const banner=document.createElement('button')
 banner.id='battleNotice'
 banner.hidden=true
 banner.innerHTML='<span class="notices" aria-live="polite"></span><small hidden></small>'
 $('field').append(banner)
 const lines=banner.querySelector('.notices'),more=banner.querySelector('small')
 const panel=document.createElement('div')
 panel.id='battleChat'
 panel.hidden=true
 panel.setAttribute('role','region')
 panel.setAttribute('aria-label','Battle chat')
 panel.innerHTML=`
  <div class="chatBar"><b>BATTLE CHAT</b>
   <button id="muteNotices" aria-pressed="false" title="Mute message previews">Mute</button>
   <button id="closeChat">Close</button>
  </div>
  <div id="battleLog" role="log" aria-label="Messages"></div>
  <form><input id="battleText" placeholder="Write a message…" aria-label="Battle message" autocomplete="off" maxlength="240">
   <button disabled>SEND</button></form>`
 $('dock').append(panel)
 const log=$('battleLog'),input=$('battleText'),mute=$('muteNotices')
 const form=panel.querySelector('form'),submit=form.querySelector('button')
 const name=side=>r.names?.[side]||(side===r.side?'You':'Opponent')
 let latest=0,docked=false
 const outbox=new Map()
 let arrivals=[]
 const fades=new Map()

 function drop(line){
  fades.get(line)?.cancel()
  fades.delete(line)
  line.remove()
  if(!lines.childElementCount)banner.hidden=true
 }
 function clear(){
  for(const line of fades.keys())drop(line)
  arrivals=[]
 }
 // A preview gets four seconds of visible time, including when it arrives
 // in another tab or a reaction is temporarily covering the sky.
 function syncPreviews(){
  if(!$('sheet').hidden&&!docked)close()
  const paused=document.hidden||!$('sheet').hidden||!$('forecast').hidden||
   !$('message').hidden||$('omens').textContent||$('field').querySelector('.reactionBubble')
  for(const fade of fades.values()){
   if(paused)fade.pause()
   else if(fade.playState==='paused')fade.play()
  }
 }
 function display(side,text){
  const now=performance.now()
  arrivals=arrivals.filter(t=>now-t<4000)
  arrivals.push(now)
  const burst=arrivals.length>=5
  more.hidden=!burst
  if(burst)more.textContent='+'+(arrivals.length-2)+' more'
  if(lines.childElementCount===2)drop(lines.firstChild)
  const line=document.createElement('span'),author=document.createElement('strong'),body=document.createElement('bdi')
  line.className=side===r.side?'mine':''
  author.dir='auto'
  author.textContent=name(side)
  body.textContent=text
  line.append(author,body)
  lines.append(line)
  banner.hidden=false
  if(!abridge.matches&&!burst)line.animate([{translate:'0 60%'},{translate:'0 0'}],{duration:175,easing:'ease-out'})
  const fade=line.animate([{opacity:1},{opacity:abridge.matches?1:0}],{delay:3650,duration:350,fill:'forwards'})
  fades.set(line,fade)
  fade.onfinish=()=>drop(line)
  syncPreviews()
 }
 const changes=new MutationObserver(syncPreviews)
 for(const id of ['forecast','message','sheet'])changes.observe($(id),{attributes:true,attributeFilter:['hidden']})
 for(const el of document.querySelectorAll('.reaction,#omens'))changes.observe(el,{childList:true})
 document.addEventListener('visibilitychange',syncPreviews,{signal})

 function row(side,text){
  const p=document.createElement('p'),author=document.createElement('bdi'),body=document.createElement('bdi')
  author.textContent=name(side)
  body.textContent=text
  if(side===r.side)p.className='mine'
  p.append(author,body)
  return p
 }
 function acknowledge(id){
  outbox.get(id)?.remove()
  outbox.delete(id)
  check()
 }
 function add({side,text,seq,id},notify=true){
  latest=Math.max(latest,seq||0)
  const bottom=log.scrollHeight-log.clientHeight-log.scrollTop<14
  if(side===r.side&&id)acknowledge(id)
  log.insertBefore(row(side,text),log.querySelector('.outgoing'))
  if(log.childElementCount-outbox.size>32)log.firstChild.remove()
  if(bottom||side===r.side)log.scrollTop=log.scrollHeight
  if(!notify)return
  if(side!==r.side&&panel.hidden){
   toggle.classList.add('unread')
   toggle.setAttribute('aria-label','Chat, unread messages')
  }
  if(!seat.muted)display(side,text)
 }
 for(const msg of history)add(msg,false)

 function keyboard(){
  const vp=window.visualViewport
  if(!vp||panel.hidden)return
  const dock=$('dock'),rect=dock.getBoundingClientRect()
  const offset=vp.height<innerHeight-1?Math.max(0,rect.bottom-vp.height-vp.offsetTop):0
  panel.style.setProperty('--keyboard',offset*dock.offsetHeight/rect.height+'px')
 }
 window.visualViewport?.addEventListener('resize',keyboard,{signal})
 window.visualViewport?.addEventListener('scroll',keyboard,{signal})
 function close(){
  if(panel.hidden)return
  panel.hidden=true
  input.blur()
  toggle.setAttribute('aria-expanded','false')
 }
 function open(manual=true){
  if(manual)clear()
  toggle.classList.remove('unread')
  toggle.setAttribute('aria-label','Chat')
  toggle.setAttribute('aria-expanded','true')
  panel.hidden=false
  keyboard()
  log.scrollTop=log.scrollHeight
  if(manual&&!abridge.matches)panel.animate([{opacity:0,translate:wide?'20px 0':'0 16px'},{opacity:1,translate:'0 0'}],{duration:175,easing:'ease-out'})
  if(manual&&matchMedia('(pointer:fine)').matches)input.focus({preventScroll:true})
 }
 toggle.onclick=()=>{
  if(docked)input.focus({preventScroll:true})
  else if(panel.hidden)open()
  else close()
 }
 $('closeChat').onclick=()=>{close();toggle.focus({preventScroll:true})}
 function showMute(){
  const muted=!!seat.muted
  mute.textContent=muted?'Unmute':'Mute'
  mute.title=muted?'Show message previews':'Mute message previews'
  mute.setAttribute('aria-pressed',muted)
 }
 showMute()
 mute.onclick=()=>{
  seat.muted=!seat.muted
  if(r.saved)rememberSeat(seat)
  showMute()
  clear()
 }
 let startX
 banner.onpointerdown=e=>{startX=e.clientX;banner.setPointerCapture(e.pointerId)}
 banner.onpointerup=e=>{if(Math.abs(e.clientX-startX)>32)clear()}
 banner.onclick=()=>{if(!banner.hidden)open()}
 document.addEventListener('click',e=>{
  if(docked||panel.hidden||panel.contains(e.target)||toggle.contains(e.target)||banner.contains(e.target))return
  close()
  // The tap dismissing chat must not place a summon or issue an order.
  if($('arena').contains(e.target))e.stopPropagation()
 },{capture:true,signal})
 document.addEventListener('keydown',e=>{
  if(panel.hidden||docked&&!panel.contains(e.target))return
  if(e.key==='Escape'&&docked)input.blur()
  else if(e.key==='Escape'){close();toggle.focus({preventScroll:true})}
  e.stopPropagation()
 },{signal})

 // Serialize sends so a slow first request cannot reorder messages. A room
 // sync may confirm a ticket before its HTTP response (or after a timeout).
 let sending=Promise.resolve()
 function check(){submit.disabled=outbox.size>=8||!input.value.trim()}
 function enqueue(message,p){
  const status=document.createElement('small')
  status.textContent='Sending…'
  p.append(status)
  sending=sending.then(async()=>{
   if(signal.aborted||!outbox.has(message.id))return
   let failure
   try{failure=await send(message)}
   catch{failure='Could not confirm delivery.'}
   if(signal.aborted||!outbox.has(message.id))return
   if(!failure){acknowledge(message.id);return}
   status.textContent=failure
   const retry=document.createElement('button'),dismiss=document.createElement('button')
   retry.textContent='Retry'
   dismiss.textContent='Dismiss'
   retry.onclick=()=>{status.remove();enqueue(message,p)}
   dismiss.onclick=()=>acknowledge(message.id)
   status.append(retry,dismiss)
   if(p===log.lastChild)log.scrollTop=log.scrollHeight
  })
 }
 input.oninput=check
 form.onsubmit=e=>{
  e.preventDefault()
  const text=input.value.trim()
  if(!text||submit.disabled)return
  const message={id:ticket(),text},p=row(r.side,text)
  p.classList.add('outgoing')
  outbox.set(message.id,p)
  input.value=''
  check()
  input.focus({preventScroll:true})
  log.append(p)
  enqueue(message,p)
  log.scrollTop=log.scrollHeight
 }
 return {
  add,
  dock(waiting){
   if(waiting===docked)return
   docked=waiting
   panel.classList.toggle('docked',waiting)
   if(waiting)open(false)
   else close()
  },
  update(messages=[]){
   for(const msg of messages)if(msg.seq>latest)add(msg)
  },
  remove(){
   controller.abort();changes.disconnect();clear()
   panel.remove();banner.remove();toggle.remove()
  }
 }
}
