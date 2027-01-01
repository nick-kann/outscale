// The host approves a room code request. The private seat credential stays
// in this browser, separate from the invite and the safe reload URL.
const savedKey=id=>'pantheon.duel.3.'+id
const validTicket=s=>typeof s==='string'&&/^[a-f0-9]{32}$/.test(s)
function savedSeat(id){
 if(!roomOrigin||(!validTicket(id)&&!isRoomCode(id)))return
 try{
  const s=JSON.parse(localStorage.getItem(savedKey(id)))
  if(s?.id===id&&validTicket(s.token)&&s.expires>Date.now())return s
  localStorage.removeItem(savedKey(id))
 }catch{}
}
function latestDuel(){
 try{return savedSeat(localStorage.getItem(savedKey('latest')))}catch{}
}
function rememberSeat(s){
 try{
  localStorage.setItem(savedKey(s.id),JSON.stringify(s))
  localStorage.setItem(savedKey('latest'),s.id)
  return true
 }catch{return false}
}
function createSavedDuel(join){
 const s={id:join?.id||newRoomCode(),invite:join?.invite,token:ticket(),timed:!!join?.timed,lobby:!join||join.lobby,
  expires:Date.now()+600000,guest:!!join}
 if(!join)s.version=selectedDuelRules()
 s.pending={map:join?undefined:currentMap(),type:join?'join':'create',lobby:s.lobby,deck:s.lobby?undefined:deck.slice(),invite:s.invite,timed:s.timed}
 if(!rememberSeat(s)){
  curtain('Save unavailable','Allow browser storage to keep your seat, or choose Pass & play.',exitMenu,'Back to lobby')
  $('menuBack').hidden=true
  return
 }
 startSavedDuel(s)
}
function startSavedDuel(s){
 if(room)return
 const r=room={local:false,saved:true,game:0,side:+s.guest,previousRules:ascensionSelected()}
 if(s.version)useDuelRules(r,s.version)
 const url=roomOrigin+'/v3/'+s.id
 const fragment=isRoomCode(s.id)?'#'+s.id:'#duel=v3-'+s.id+'-'+s.invite+(s.lobby?'-lobby':s.timed?'-timed':'')
 const link=location.origin+location.pathname+fragment
 history.replaceState(null,'',location.pathname+location.search+(isRoomCode(s.id)?fragment:'#resume='+s.id))
 const live=()=>room===r&&!stopped
 let stopped=false,keepSeat=false,forget=false,revision=0,phase='',seen=0,busy=false,queued=false
 let socket,lastWatch=0,lastCheck=0,nextTry=0,failures=0,deadline=0
 const badge=document.createElement('button'),clock=document.createElement('span')
 badge.className='linkStatus';clock.className='duelClock'
 badge.hidden=clock.hidden=true
 preview.append(badge,clock)
 badge.onclick=()=>sync()
 const resuming=!['create','join'].includes(s.pending?.type)
 if(s.lobby)mountDuelLobby(r,link,s)
 else{
  showSheet('<div class="interlude"><img src="'+assets.robin+'" alt=""><h2>Connecting…</h2><p id="inviteState"></p><div id="inviteActions" hidden><input id="invite" aria-label="Private duel link" readonly><button id="copy">Copy link</button></div><button id="menuBack">Cancel</button></div>')
  $('menuBack').onclick=exitMenu
  bindInvite(r,link)
 }
 r.react=message=>{
  if(live()&&socket&&socket.readyState===WebSocket.OPEN)socket.send(message)
 }
 function watch(){
  if(!live()||socket||document.hidden||s.waiting)return
  lastWatch=Date.now()
  try{
   const ws=socket=new WebSocket(url.replace(/^http/,'ws'),['pantheon',s.token])
   ws.onmessage=e=>{
    if(!live()||socket!==ws)return
    if(e.data.startsWith('react:'))return reactions.receive(r,e.data)
    seen=Math.max(seen,Number(e.data)||0)
    if(e.data==='closed'||seen>revision)sync()
   }
   ws.onclose=()=>{if(socket===ws)socket=null}
   ws.onerror=()=>ws.close()
  }catch{socket=null}
 }
 function resetWatch(){
  const old=socket
  socket=null
  old?.close()
 }
 function request(action,signal){
  return fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},signal,
   body:JSON.stringify({...action,version:s.version===captainRulesVersion?s.version:rulesVersion,
    supports:captainRulesVersion,token:s.token}),cache:'no-store',referrerPolicy:'no-referrer'})
 }
 // Chat has its own acknowledgment. Never replace an offline lock, discard
 // a draft or apply an out-of-order position from a chat response.
 async function sendChat(message){
  const res=await request({type:'chat',game:r.game,...message},AbortSignal.timeout(10000))
  if(!res.ok){
   if(res.status===429||(await res.json()).error==='slow')return 'Slow down and try again.'
   return 'Could not send. Try again.'
  }
  // The ordinary socket notification will refresh the position if needed.
  // Only merge new lines here so a concurrent turn response always wins.
  const data=await res.json()
  if(live())r.chat.update(data.chat)
 }
 function end(message){
  forget=true
  roomError(r,message)
 }
 function renderSaved(data){
  if(r.version!==s.version)useDuelRules(r,s.version)
  r.names=data.names
  const previous=r.game
  r.game=data.game;r.side=data.side;r.finished=data.next?.winner!=null
  deadline=data.deadline?Date.now()+data.deadline-data.now:0
  if(data.game){
   r.hall?.remove()
   if(r.chat)r.chat.update(data.chat)
   else if(data.chat)r.chat=mountBattleChat(r,data.chat,sendChat,s)
   if(!previous&&data.map)arena(data.map==='valley')
  }
  if(!data.game&&r.hall){
   if(data.waiting){
    r.hall.update({...data,names:['',data.name],ready:[false,false],chat:[],joined:false})
    return
   }
   if(!data.ready){end('Update Pantheon to join this lobby.');return}
   r.hall.update(data)
   return
  }
  if(!data.game){
   $('inviteActions').hidden=false
   $('inviteState').textContent='Send this link to your opponent. They have 10 minutes to join.'
   return
  }
  const step=data.again?'again':data.scene?'review':data.locked?'locked':'plan'
  r.unlocking=false
  r.lockVersion=data.lockVersion
  r.canUnlock=data.locked&&Number.isSafeInteger(data.lockVersion)
  const key=[data.game,data.position.round,step,data.lockVersion].join('/')
  if(key===phase)return // A reconnect must never reset drafts or replay progress.
  phase=key
  cancelGrab();closeSheet()
  r.match=data.position
  const here=seats.position(data.position,r.side)
  if(data.again){
   curtain('Rematch','Waiting for opponent…',exitMenu,'Back to lobby')
   $('menuBack').hidden=true
   return
  }
  if(data.scene){
   stopTimer();finishEntrance();clearLift()
   state=here;start=state.board
   scene=r.side?seats.mirror(data.scene):data.scene
   nextState=seats.position({...data.next,board:{},marks:[]},r.side)
   film=buildFilm(scene)
   replay()
   if(data.timeout)tell('Time up · Unlocked orders held')
   return
  }
  const waiting=mode==='waiting'||mode==='inspect'&&inspectReturn==='waiting'
  if(!previous||state?.round!==here.round||previous!==r.game||!state||waiting&&!data.locked){
   enterRound(here,!data.locked&&!s.draft)
   const d=s.draft
   if(!data.locked&&d?.round===here.round&&d.game===r.game)restoreDraft(d)
  }
  if(data.locked)waitForOpponent(true)
 }
 // Keep choices through a lock so cancel works even after reloading. The
 // draft never overrides a server lock and is revalidated before editing.
 function saveDraft(){
  if(!live()||!r.game||s.pending||!['deal','plan','ready'].includes(mode))return
  s.draft={round:state.round,game:r.game,mode,active,orders,summons,promote:promoteQueued}
  rememberSeat(s)
 }
 function restoreDraft(d){
  try{
   const packed=seats.pack(r.match,r.side,{orders:d.orders,drops:d.summons,promote:d.promote})
   const local=seats.plan(validate(r.match,r.side,seats.unpack(r.match,r.side,packed)),r.side)
   orders=local.orders;summons=local.drops;promoteQueued=!!local.promote
  }catch{return}
  if(d.mode==='ready'&&roster.length&&roster.every(id=>orders[id])){
   active=roster.includes(d.active)?d.active:roster.at(-1)
   ready()
  }else if(d.mode==='plan')toOrders()
  else render()
 }
 async function sync(){
  if(!live())return
  if(busy){queued=true;return}
  busy=true
  const action=s.pending||{type:'sync'},abort=new AbortController()
  const timeout=setTimeout(()=>abort.abort(),10000)
  try{
   const res=await request(action,abort.signal)
   if(!live())return
   if(res.status>=500||res.status===429)throw Error('retry')
   const data=await res.json()
   if(!live())return
   if(!res.ok){
    if(['stale','conflict','plan'].includes(data.error)){
     if(action===s.pending){delete s.pending;rememberSeat(s)}
     phase=''
     if(data.error==='plan'){
      mode='lobby';state=null
      tell('Check your orders and try again.')
     }
     queued=true
     return
    }
    const reason={pending:'The host is reviewing another request. Try again shortly.',
     declined:'The host declined your request.',taken:'That code is already in use. Create another lobby.',
     expired:'This duel expired or your opponent left.',seat:'Open the game in the browser where you joined.',
     full:'Both seats are taken. Ask for a new invite.',invite:'This invite is invalid.',version:'Refresh Pantheon to update the rules.'}
    end(reason[data.error]||'Unable to open this duel. Please create a fresh link.')
    return
   }
   failures=0;nextTry=0;badge.hidden=true
   if(action===s.pending)delete s.pending
   s.version=data.version||data.position?.version||rulesVersion
   s.waiting=!!data.waiting
   revision=data.revision
   s.expires=Date.now()+data.expires-data.now
   if(data.game){delete s.invite;delete s.lobby;delete s.pick}
   if(data.scene||data.game!==s.draft?.game||data.position?.round!==s.draft?.round)delete s.draft
   if(!rememberSeat(s))tell('Keep this tab open · Browser storage unavailable')
   watch()
   if(!s.pending){
    try{renderSaved(data)}
    catch(err){
     phase=''
     console.error('Could not display saved duel',err)
     badge.hidden=false;badge.textContent='Display interrupted · Retry'
    }
   }
  }catch(err){
   if(!live())return
   failures++
   nextTry=Date.now()+Math.min(30000,1000*2**Math.min(failures,5))
   badge.hidden=false;badge.textContent='Reconnecting… Tap to retry'
   if(r.hall)r.hall.retry()
   else if($('inviteState'))$('inviteState').textContent='Reconnecting… Keep this tab open.'
  }finally{
   clearTimeout(timeout)
   lastCheck=Date.now();busy=false
   if(queued&&live()){queued=false;sync()}
  }
 }
 r.command=action=>{
  if(!live()||s.pending)return
  if(action.type==='lock'){
   saveDraft()
   action.lockVersion=r.lockVersion
  }else if(action.type!=='unlock')delete s.draft
  s.pending=action
  rememberSeat(s)
  if(action.type==='lock')waitForOpponent(false)
  sync()
 }
 function resume(){
  if(!live())return
  if(document.hidden){saveDraft();return}
  resetWatch();watch();sync()
 }
 const timer=setInterval(()=>{
  if(!live()||document.hidden)return
  const now=Date.now()
  if(!socket&&now-lastWatch>12000)watch()
  clock.hidden=!deadline
  if(deadline){
   const left=Math.max(0,Math.ceil((deadline-now)/1000))
   clock.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0')
  }
  const interval=s.waiting?1500:socket?.readyState===1?45000:5000
  if(!busy&&now>=nextTry&&(failures||now-lastCheck>=interval||deadline&&now>=deadline&&now-lastCheck>1000))sync()
 },1000)
 document.addEventListener('visibilitychange',resume)
 window.addEventListener('pageshow',resume)
 window.addEventListener('pagehide',saveDraft)
 r.saveAndExit=()=>{saveDraft();keepSeat=true;returnLobby()}
 window.addEventListener('online',resume)
 r.disconnect=()=>{
  stopped=true;clearInterval(timer);resetWatch();badge.remove();clock.remove()
  document.removeEventListener('visibilitychange',resume)
  window.removeEventListener('pageshow',resume)
  window.removeEventListener('pagehide',saveDraft)
  window.removeEventListener('online',resume)
  // A player's return to the lobby after winning must not erase the
  // opponent's final replay. Finished rooms expire on their own.
  if(!forget&&(keepSeat||resuming&&!revision))return
  if(!forget&&!r.finished)request({type:'leave',game:r.game}).catch(()=>{})
  try{localStorage.removeItem(savedKey(s.id))}catch{}
 }
 sync()
}
