// One conversation per online duel. It survives round and rematch changes,
// but leaves with the room. Only new opponent messages get a sky preview.
function mountBattleChat(r,history,send,seat={}){
 const controller=new AbortController(),{signal}=controller
 const toggle=document.createElement('button')
 toggle.id='battleChatButton'
 toggle.textContent='CHAT'
 toggle.setAttribute('aria-controls','battleChat')
 toggle.setAttribute('aria-expanded','false')
 $('reactions').before(toggle)

 const banner=document.createElement('button')
 banner.id='battleNotice'
 banner.hidden=true
 banner.innerHTML='<bdi></bdi><i></i><span class="notices" aria-live="polite"></span><small hidden></small>'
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
  <div id="chatError" role="status" hidden></div>
  <form><input id="battleText" placeholder="Write a message…" aria-label="Battle message" autocomplete="off" maxlength="240">
   <button disabled>SEND</button></form>`
 $('dock').append(panel)
 const log=$('battleLog'),input=$('battleText'),error=$('chatError'),mute=$('muteNotices')
 const form=panel.querySelector('form'),submit=form.querySelector('button')
 const name=side=>r.names?.[side]||(side===r.side?'You':'Opponent')
 let sending=false,retry,latest=0
 let arrivals=[],pending=[]
 const timers=new Map()

 function drop(line){
  clearTimeout(timers.get(line))
  timers.delete(line)
  line.remove()
  if(!lines.childElementCount)banner.hidden=true
 }
 function clear(){
  for(const line of timers.keys())drop(line)
  pending=[];arrivals=[]
 }
 function display(text){
  // Once a burst reaches five, stop bouncing the feed on every arrival.
  const burst=arrivals.length>=5
  more.hidden=!burst
  if(burst)more.textContent='+'+(arrivals.length-2)+' more'
  if(lines.childElementCount===2)drop(lines.firstChild)
  const old=lines.lastChild,line=document.createElement('bdi')
  line.textContent=text
  lines.append(line)
  banner.firstChild.textContent=name(1-r.side)
  banner.hidden=false
  if(!abridge.matches){
   if(!burst){
    for(const item of [old,line])item?.animate([{translate:'0 60%'},{translate:'0 0'}],{duration:175,easing:'ease-out'})
   }
   line.animate([{opacity:1},{opacity:0}],{delay:3650,duration:350,fill:'forwards'})
  }
  timers.set(line,setTimeout(()=>drop(line),4000))
 }
 // Announcements and reactions have priority over chat in the same space.
 function flush(){
  if(!$('sheet').hidden){close();return}
  if(!$('forecast').hidden||!$('message').hidden||$('field').querySelector('.reactionBubble'))return
  for(const text of pending)display(text)
  pending=[]
 }
 const changes=new MutationObserver(flush)
 for(const id of ['forecast','message','sheet'])changes.observe($(id),{attributes:true,attributeFilter:['hidden']})
 for(const el of document.querySelectorAll('.reaction'))changes.observe(el,{childList:true})
 function add({side,text,seq},notify=true){
  latest=Math.max(latest,seq||0)
  const bottom=log.scrollHeight-log.clientHeight-log.scrollTop<14
  const p=document.createElement('p'),author=document.createElement('bdi'),body=document.createElement('bdi')
  author.textContent=name(side)
  body.textContent=text
  if(side===r.side)p.className='mine'
  p.append(author,body)
  log.append(p)
  if(log.childElementCount>32)log.firstChild.remove()
  if(bottom||side===r.side)log.scrollTop=log.scrollHeight
  if(!notify||side===r.side||!panel.hidden)return
  toggle.classList.add('unread')
  toggle.setAttribute('aria-label','Chat, unread messages')
  if(seat.muted||document.hidden||!$('sheet').hidden)return
  const now=performance.now()
  arrivals=arrivals.filter(t=>now-t<4000)
  arrivals.push(now)
  pending.push(text)
  if(pending.length>2)pending.shift()
  flush()
 }
 for(const msg of history)add(msg,false)

 function keyboard(){
  const vp=window.visualViewport
  if(!vp||panel.hidden)return
  const dock=$('dock'),rect=dock.getBoundingClientRect()
  const offset=Math.max(0,rect.bottom-vp.height-vp.offsetTop)
  panel.style.bottom=offset*dock.offsetHeight/rect.height+'px'
 }
 window.visualViewport?.addEventListener('resize',keyboard,{signal})
 window.visualViewport?.addEventListener('scroll',keyboard,{signal})
 function close(){
  if(panel.hidden)return
  panel.hidden=true
  input.blur()
  toggle.setAttribute('aria-expanded','false')
 }
 function open(){
  clear()
  toggle.classList.remove('unread')
  toggle.removeAttribute('aria-label')
  toggle.setAttribute('aria-expanded','true')
  panel.hidden=false
  keyboard()
  log.scrollTop=log.scrollHeight
  if(!abridge.matches)panel.animate([{opacity:0,translate:wide?'20px 0':'0 16px'},{opacity:1,translate:'0 0'}],{duration:175,easing:'ease-out'})
  if(matchMedia('(pointer:fine)').matches)input.focus({preventScroll:true})
 }
 toggle.onclick=()=>panel.hidden?open():close()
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
  if(panel.hidden||panel.contains(e.target)||toggle.contains(e.target))return
  close()
  // The tap dismissing chat must not place a summon or issue an order.
  if($('arena').contains(e.target))e.stopPropagation()
 },{capture:true,signal})
 document.addEventListener('keydown',e=>{
  if(panel.hidden)return
  if(e.key==='Escape'){close();toggle.focus({preventScroll:true})}
  e.stopPropagation()
 },{signal})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()},{signal})

 function check(){submit.disabled=sending||!input.value.trim()}
 input.oninput=check
 form.onsubmit=async e=>{
  e.preventDefault()
  const text=input.value.trim()
  if(!text||sending)return
  if(retry?.text!==text)retry={id:ticket(),text}
  sending=true;check();error.hidden=true
  input.focus({preventScroll:true})
  let failure
  try{failure=await send(retry)}
  catch{failure='Could not send. Try again.'}
  if(signal.aborted)return
  if(failure){
   error.textContent=failure;error.hidden=false
  }else{
   if(input.value.trim()===text)input.value=''
   retry=null
  }
  sending=false;check()
 }
 return {
  add,
  update(messages=[]){
   for(const msg of messages)if(msg.seq>latest)add(msg)
  },
  remove(){
   controller.abort();changes.disconnect();clear()
   panel.remove();banner.remove();toggle.remove()
  }
 }
}
