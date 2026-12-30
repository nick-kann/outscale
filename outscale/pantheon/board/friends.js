const seats=duelViews({fighters,createMatch,resolveRound,sceneFor,validate,baseId,spawn,legal,boardIndex,optionKey})
let room=null,peerLibrary
const randomSeed=()=>crypto.getRandomValues(new Uint32Array(1))[0]
const hex=buf=>Array.from(new Uint8Array(buf),n=>n.toString(16).padStart(2,'0')).join('')
const ticket=()=>hex(crypto.getRandomValues(new Uint8Array(16)))
const seal=async text=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)))
function leaveRoom(){
 const r=room
 room=null
 clearTimeout(r?.timeout)
 r?.peer?.destroy()
 if(r)document.body.classList.remove('privateTurn')
}
function roomError(r,message){
 if(r!==room)return
 cancelGrab()
 returnLobby()
 curtain('Duel closed',message,exitMenu,'Back to lobby')
 $('menuBack').hidden=true
}
function hideTurn(title,go,button='Ready'){
 document.body.classList.add('privateTurn')
 curtain(title,'Pass the device before continuing.',()=>{
  document.body.classList.remove('privateTurn')
  go()
 },button)
}
function startLocal(first,second){
 const r=room={local:true,side:0,decks:[first,second]}
 r.match=createMatch(r.decks,randomSeed())
 hideTurn('Player one',()=>enterRound(r.match))
}
function nextDuelRound(){
 const r=room
 if(!r.local){enterRound(nextState);return}
 // The player who watched the second replay keeps the device.
 r.result=null
 enterRound(seats.position(r.match,r.side))
}
function shareResult(){
 const r=room
 r.side=1-r.side;r.shared=true
 const s=seats.position(r.previous,r.side)
 hideTurn('Player '+(r.side?'two':'one'),()=>{
  state=s;start=s.board
  showResult(r.result,r.side)
 },'Watch round')
}
function showResult(result,side){
 scene=seats.playback(result.scene,side)
 nextState=seats.position(result.next,side)
 film=buildFilm(scene);replay()
}
function duelControls(over){
 if(room.local&&!room.shared)return [['Pass device',shareResult,'go']]
 return over?[['Lobby',returnLobby,'quiet'],['Rematch',rematch,'go']]:[['Next round',nextDuelRound,'go']]
}
function rematch(){
 const r=room
 if(r.local){startLocal(...r.decks);return}
 r.again=true
 curtain('Rematch','Waiting for your friend…',exitMenu,'Back to lobby')
 $('menuBack').hidden=true
 r.channel.send({type:'again',game:r.game})
 if(r.otherAgain)newOnlineMatch(r)
}
function newOnlineMatch(r){
 closeSheet()
 r.game++;r.again=r.otherAgain=false
 r.match=seats.initial(deck,randomSeed(),r.side)
 enterRound(seats.position(r.match,r.side))
}
function openRoom(join){
 if(!crypto.subtle||!window.RTCPeerConnection){
  curtain('Link unavailable','Use a secure browser with WebRTC, or choose Pass & play.',exitMenu,'Back to lobby')
  return
 }
 const r=room={local:false,side:join?1:0,game:0}
 const code=join||ticket()
 const address='outscale-'+code
 const link=location.origin+location.pathname+'#duel='+code
 showSheet('<div class="interlude"><img src="'+assets.robin+'" alt=""><h2>'+(join?'Join duel':'Invite a friend')+'</h2><p id="inviteState">Connecting…</p><div id="inviteActions" hidden><input id="invite" aria-label="Private duel link" readonly><button id="copy">Copy link</button></div><button id="menuBack">Cancel</button></div>')
 $('menuBack').onclick=exitMenu
 const fail=()=>roomError(r,'Couldn’t connect. Keep both tabs open, try a new link, or use Pass & play.')
 r.timeout=setTimeout(fail,25000)
 peerLibrary??=import('./peerjs-1.5.5.min.js')
 peerLibrary.then(()=>{
  if(r!==room)return
  const peer=r.peer=new window.Peer(join?'guest-'+ticket():address)
  const checkConnection=()=>{if(!r.channel?.open)fail()}
  peer.on('error',checkConnection)
  peer.on('disconnected',checkConnection)
  peer.on('open',()=>{
   if(r!==room)return
   if(join){attach(peer.connect(address,{serialization:'json',reliable:true}));return}
   clearTimeout(r.timeout)
   $('inviteState').textContent='Send this link to one friend. Keep this tab open while they choose a deck.'
   $('inviteActions').hidden=false
   $('invite').value=link
   $('invite').onclick=e=>e.target.select()
   $('copy').onclick=async()=>{
    try{await navigator.clipboard.writeText(link);if(r===room&&$('copy'))$('copy').textContent='Link copied'}
    catch{$('invite')?.select();tell('Select and copy the link')}
   }
  })
  peer.on('connection',c=>{
   if(join||r.channel||r!==room)c.close()
   else attach(c)
  })
  function attach(c){
   r.channel=c
   clearTimeout(r.timeout)
   r.timeout=setTimeout(fail,25000)
   c.on('open',()=>{
    if(room===r)c.send({type:'hello',version:rulesVersion+'-link1'})
   })
   c.on('data',msg=>{
    if(room!==r)return
    r.inbox=(r.inbox||Promise.resolve()).then(()=>{if(room===r)return receiveTurn(r,msg)}).catch(()=>roomError(r,'A turn could not be verified. Start a fresh duel.'))
   })
   c.on('close',()=>roomError(r,'Your friend left or the connection ended.'))
   c.on('error',fail)
  }
 }).catch(()=>{peerLibrary=null;fail()})
}
function lockTurn(){
 const r=room
 const packet=seats.pack(r.match,r.side,{orders,drops:summons})
 stopTimer();finishEntrance();clearLift()
 if(r.local){
  if(!r.first){
   r.first=packet;r.side=1-r.side
   hideTurn('Player '+(r.side?'two':'one'),()=>{
    state=r.previous?seats.position(r.previous,r.side):null
    enterRound(seats.position(r.match,r.side))
   })
  }else{
   r.previous=r.match
   r.result=seats.resolve(r.match,r.side?[r.first,packet]:[packet,r.first])
   r.match=r.result.next;r.shared=false;r.first=null
   showResult(r.result,r.side)
  }
  return
 }
 if(r.secret)return
 const key={game:r.game,round:r.match.round}
 // A random salt prevents guessing a small set of legal moves from the seal.
 r.secret=JSON.stringify({...key,salt:ticket(),packet})
 mode='waiting';sections()
 story('Orders locked',['<p>Waiting for your friend…</p>'],'Round '+state.round)
 footnote('Link duel','Orders are private',[['Leave',returnLobby,'quiet']])
 seal(r.secret).then(hash=>{
  if(r!==room)return
  r.sealed=true
  r.channel.send({...key,type:'lock',hash})
  if(r.theirs)sendTurn(r)
 }).catch(()=>roomError(r,'Connection lost.'))
}
function sendTurn(r){
 r.sent=true
 r.channel.send({type:'turn',game:r.game,round:r.match.round,text:r.secret})
}
async function receiveTurn(r,msg){
 if(msg.type==='hello'&&!r.game&&msg.version===rulesVersion+'-link1'){
  clearTimeout(r.timeout)
  newOnlineMatch(r)
  return
 }
 if(!r.game||msg.game!==r.game)throw Error('Duel mismatch')
 if(msg.type==='again'&&r.match.winner!==null){
  r.otherAgain=true
  if(r.again)newOnlineMatch(r)
  return
 }
 if(r.match.round!==msg.round||r.match.winner!==null)throw Error('Stale turn')
 if(msg.type==='lock'&&!r.theirs&&typeof msg.hash==='string'&&/^[a-f0-9]{64}$/.test(msg.hash)){
  r.theirs=msg.hash
  if(r.sealed)sendTurn(r)
  return
 }
 if(msg.type!=='turn'||!r.sent||r.reading||typeof msg.text!=='string'||msg.text.length>12000)throw Error('Invalid turn')
 r.reading=true
 if(await seal(msg.text)!==r.theirs)throw Error('Orders changed')
 if(room!==r)return
 const other=JSON.parse(msg.text),ours=JSON.parse(r.secret)
 if(other.game!==r.game||other.round!==r.match.round)throw Error('Wrong round')
 const result=seats.resolve(r.match,r.side?[other.packet,ours.packet]:[ours.packet,other.packet])
 r.match=result.next;r.secret=r.theirs=null;r.sent=r.reading=r.sealed=false
 closeSheet()
 showResult(result,r.side)
}
