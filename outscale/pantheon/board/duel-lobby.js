const currentMap=()=>valley?'valley':'strand'
function bindInvite(r,link){
 $('invite').value=link
 $('invite').onclick=e=>e.target.select()
 $('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(link);if(room===r&&$('copy'))$('copy').textContent='Link copied'}
  catch{if(room===r&&$('copy')){
   if($('roomCode'))$('roomCode').hidden=true
   $('invite').hidden=false;$('invite').select();$('copy').textContent='Select & copy'
  }}
 }
}

// This dialog lives outside the scaled battlefield. Keep it mounted while the
// deck picker is open so incoming messages never replace a draft or selection.
function mountDuelLobby(r,link,seat={}){
 const el=document.createElement('dialog')
 el.id='duelLobby'
 el.setAttribute('aria-labelledby','duelTitle')
 el.innerHTML=`
 <div class="duelHall">
  <button id="lineupDismiss" aria-label="Close fighter card" tabindex="-1" hidden></button>
  <div id="lineupPreview" class="card" aria-live="polite" hidden></div>
  <div class="hallSky"><canvas aria-hidden="true"></canvas></div>
  <div class="hallNav">
   <form id="nameForm" hidden>
    <input id="playerName" aria-label="Your name" placeholder="Your name" maxlength="${duelNameLimit}" autocomplete="off" spellcheck="false" dir="auto">
    <button>Save</button><button id="cancelName" type="button">Cancel</button>
   </form>
   <button id="leaveLobby">Leave lobby</button>
   <h1 id="duelTitle">Duel lobby</h1>
   <label class="timed" hidden><input type="checkbox" id="timed">3-minute turns</label>
   <span id="timeRule"></span>
  </div>
  <div class="hallMap" role="group" aria-label="Duel map">
   <button data-map="strand">Ashen Strand</button>
   <button data-map="valley">Laurel Falls</button>
   <span id="guestMap" aria-live="polite"></span>
  </div>
  <div class="matchup" aria-live="polite">
   <div class="seat"><div><button id="editName" dir="auto">Set name</button><small id="ownStatus"></small></div><img id="ownChampion" alt=""></div>
   <strong>VS</strong>
   <div class="seat rival"><div><bdi id="rivalName">Opponent</bdi><small id="otherStatus"></small></div><img id="opponentChampion" alt=""></div>
  </div>
  <div id="inviteActions" hidden>
   <strong id="roomCode" hidden></strong><label for="invite">Private link</label><input id="invite" readonly aria-label="Private duel link">
   <button id="copy">Copy link</button>
  </div>
  <div id="admission" aria-live="polite" hidden>
   <span id="requestLabel"></span>
   <button id="declineGuest">Decline</button><button id="acceptGuest">Accept</button>
  </div>
  <div class="hallBody">
   <div class="hallDeck">
    <div class="hallHeading"><h2>Your deck</h2><button id="browseDeck" autofocus>Browse decks</button></div>
    <div class="deckPreview">
     <button id="prevDeck" aria-label="Previous deck"><canvas></canvas></button>
     <div><button id="selectedName" aria-haspopup="dialog" title="Browse decks"></button><div id="lineup"></div><p id="deckBlurb"></p></div>
     <button id="nextDeck" aria-label="Next deck"><canvas></canvas></button>
    </div>
    <button id="readyUp"></button>
   </div>
   <div class="hallChat">
    <div class="hallHeading"><h2>Lobby chat</h2><span id="inviteState" role="status"></span></div>
    <div id="messages" role="log" aria-label="Lobby messages"></div>
    <form id="chatForm"><input id="chatText" aria-label="Message" autocomplete="off" maxlength="240" placeholder="Write a message…"><button>Send</button></form>
   </div>
  </div>
 </div>`
 document.body.append(el)
 boardAudio.controls(el.querySelector('.hallMap'))
 el.oncancel=e=>{
  e.preventDefault()
  if(!$('nameForm').hidden)closeName()
  else $('lineupDismiss').click()
 }
 const sky=el.querySelector('.hallSky canvas')
 function paint(){
  const h=round(topY*1.32)
  sky.width=W;sky.height=h
  sky.getContext('2d').drawImage(canvas,0,0)
 }
 paint()
 const size=new ResizeObserver(paint)
 size.observe($('viewport'))
 const side=r.side
 let data={map:currentMap(),ready:[false,false],chat:[],joined:false},connected=false,busy=false
 let choice=seat.pick||null,chatKey='',lastDeck=null,outgoing=null,lastVersion=null
 const readyButton=$('readyUp'),sendButton=$('chatForm').querySelector('button')
 const maps=el.querySelectorAll('[data-map]')
 for(const btn of maps){
  btn.hidden=!!side
  btn.onclick=()=>{if(btn.dataset.map!==data.map)submit({type:'map',map:btn.dataset.map})}
 }
 $('guestMap').hidden=!side
 const clock=$('timed'),input=$('chatText')
 for(const id of ['prevDeck','nextDeck'])elementGlyph($(id).firstChild,pointer)
 bindInvite(r,link)
 if(isRoomCode(seat.id)){
  $('roomCode').textContent=seat.id
  $('roomCode').hidden=false
  $('invite').hidden=true
  $('inviteActions').querySelector('label').hidden=true
 }
 for(const accept of [false,true]){
  const button=$(accept?'acceptGuest':'declineGuest')
  button.hidden=!!side
  button.onclick=()=>submit({type:'admit',request:data.request,accept})
 }
 const editName=$('editName'),nameForm=$('nameForm'),nameInput=$('playerName')
 // A legacy peer host does not understand name events.
 const canName=r.saved||!location.hash.startsWith('#duel=v2-')
 editName.onclick=()=>{
  nameInput.value=data.names?.[side]||''
  nameForm.hidden=false
  nameInput.focus()
  nameInput.select()
 }
 function closeName(){
  nameForm.hidden=true
  editName.focus()
 }
 $('cancelName').onclick=closeName
 nameForm.onsubmit=e=>{
  e.preventDefault()
  const name=duelName(nameInput.value)
  if(name===null||busy||!connected)return
  closeName()
  if(name!==(data.names?.[side]||''))submit({type:'name',name})
 }
 $('leaveLobby').onclick=returnLobby
 $('opponentChampion').src=assets.leonidas
 function updateSend(){
  sendButton.disabled=!!data.waiting||busy||!connected||!input.value.trim()||(!r.saved&&!data.joined)
 }
 function render(){
  const ready=data.ready[side],other=data.ready[1-side]
  const locked=ready||busy||!r.version
  $('duelTitle').textContent=r.version===captainRulesVersion?'Ascension':'Duel lobby'
  for(const btn of maps){
   const active=btn.dataset.map===data.map
   btn.setAttribute('aria-pressed',active)
   btn.disabled=busy||!connected
   if(side&&active)$('guestMap').textContent=btn.textContent
  }
  const mine=data.names?.[side],rival=data.names?.[1-side]||data.requestName
  editName.textContent=mine||(canName?'Set name':'You')
  editName.title=mine?'Change name · '+mine:'Set name'
  editName.disabled=!canName||busy||!connected
  nameForm.querySelector('button').disabled=busy||!connected
  $('rivalName').textContent=rival||'Opponent'
  $('rivalName').title=rival||''
  $('ownStatus').textContent=ready?'Ready':choice?'Deck selected':'Choosing deck'
  $('otherStatus').textContent=data.waiting?'Host':data.request?'Wants to join':!data.joined?'Waiting to join':other?'Ready':'In lobby'
  $('ownStatus').classList.toggle('confirmed',ready)
  $('otherStatus').classList.toggle('confirmed',other)
  $('opponentChampion').classList.toggle('absent',!data.joined||r.version===captainRulesVersion)
  const request=data.request||data.waiting
  $('inviteActions').hidden=!!side||data.joined||!connected||!!request
  $('admission').hidden=!request
  if(request){
   const badge=request.slice(0,4).toUpperCase()
   const label=side?'Guest '+badge+' · Waiting for host':'Guest '+badge
   if($('requestLabel').textContent!==label)$('requestLabel').textContent=label
  }
  $('acceptGuest').disabled=$('declineGuest').disabled=busy
  if(!el.open&&!$('sheet').hidden&&!side)$('watch').textContent=data.request?'Join request':'Close'
  input.disabled=!!data.waiting
  const hostClock=r.saved&&!side
  clock.parentElement.hidden=!hostClock
  $('timeRule').hidden=hostClock
  clock.checked=!!data.timed
  clock.disabled=busy||!connected||data.ready.some(Boolean)
  $('guestMap').hidden=!side||!!data.waiting
  $('timeRule').textContent=data.waiting?'':data.timed?'3-minute turns':'Relaxed'
  $('inviteState').textContent=!connected?'Connecting…':data.waiting?'Awaiting approval':data.joined?'2 / 2 players':r.saved?'Invite valid for 10 minutes':'Keep this tab open'
  const list=choice||presets[0][2]
  if(lastDeck!==list||r.version!==lastVersion){
   lastVersion=r.version
   lastDeck=list
   const preset=presets.find(p=>p[2].join()===list.join())
   $('ownChampion').src=assets[list[0]]
   $('selectedName').textContent=preset?.[0]||'My deck'
   $('deckBlurb').textContent=preset?.[1]||'Captain · '+heroName(list[0])
   $('lineup').replaceChildren(...list.map(id=>{
    const img=document.createElement('img')
    img.src=portraits[id];img.alt=heroName(id)
    const button=document.createElement('button')
    button.disabled=!r.version
    button.setAttribute('aria-expanded','false')
    button.setAttribute('aria-controls','lineupPreview')
    button.append(img)
    return button
   }))
   bindFighterPreviews(list,$('lineup').querySelectorAll('button'),$('lineupPreview'),$('lineupDismiss'))
  }
  for(const id of ['prevDeck','nextDeck','browseDeck','selectedName'])$(id).disabled=locked
  readyButton.textContent=ready?'Unready':choice?'Ready up':'Select '+presets[0][0]
  if(data.waiting&&choice)readyButton.textContent='Waiting for host'
  readyButton.disabled=busy||!r.version||!!choice&&(!connected||!!data.waiting)
  readyButton.classList.toggle('ready',ready)
  updateSend()
  const messages=outgoing?[...data.chat,outgoing]:data.chat
  const key=JSON.stringify([r.version,data.waiting,data.names,data.chat,outgoing])
  if(chatKey===key)return
  chatKey=key
  const log=$('messages'),atEnd=log.scrollTop+log.clientHeight>=log.scrollHeight-15
  log.replaceChildren()
  if(!messages.length){
   const tip=document.createElement('p')
   tip.className='chatHint'
   tip.textContent=r.version===captainRulesVersion?'Both captains are revealed when the duel starts. The rest of your deck stays private.':
    data.waiting?'Choose a deck while you wait. Chat opens when the host accepts.':'Only you and your opponent can read this chat. It continues into battle.'
   log.append(tip)
  }
  for(const msg of messages){
   const p=document.createElement('p'),author=document.createElement('b')
   author.dir='auto'
   author.textContent=data.names?.[msg.side]||(msg.side===side?'You':'Opponent')
   if(msg.side!==side)author.className='rival'
   p.append(author,document.createTextNode(msg.text))
   if(msg===outgoing){
    const status=document.createElement('small')
    status.textContent=' Sending…'
    p.append(status)
   }
   log.append(p)
  }
  if(atEnd||messages.at(-1)?.side===side)log.scrollTop=log.scrollHeight
 }
 function choose(list){
  choice=seat.pick=list.slice()
  if(r.saved)rememberSeat(seat)
  render()
 }
 function browse(){
  $('lineupDismiss').click()
  format='hall'
  deckPick=choice?presets.findIndex(p=>p[2].join()===choice.join()):0
  if(deckPick===-1){personal=choice.slice();deckPick=presets.length}
  el.close()
  showDeckMenu()
 }
 $('selectedName').onclick=$('browseDeck').onclick=browse
 for(const [id,step] of [['prevDeck',-1],['nextDeck',1]])$(id).onclick=()=>{
  const lists=presets.map(p=>p[2])
  if(personal)lists.push(personal)
  const index=choice?lists.findIndex(list=>list.join()===choice.join()):0
  choose(lists[(index+step+lists.length)%lists.length])
 }
 function submit(action){
  if(!connected||busy||(data.waiting&&action.type!=='name'))return
  busy=true
  render()
  r.command({...action,game:0})
 }
 readyButton.onclick=()=>{
  if(!choice){choose(presets[0][2]);return}
  const ready=!data.ready[side]
  submit({type:'ready',ready,map:data.map,timed:data.timed,deck:ready?choice:undefined})
 }
 clock.onchange=()=>submit({type:'clock',timed:clock.checked})
 input.oninput=updateSend
 $('chatForm').onsubmit=e=>{
  e.preventDefault()
  if(sendButton.disabled)return
  const text=input.value.trim()
  input.value=''
  outgoing={side,text}
  submit({type:'chat',id:ticket(),text})
  input.focus()
 }
 r.hall={
  update(snapshot,ack=true){
   data=snapshot;connected=true
   if(data.map&&data.map!==currentMap()){
    arena(data.map==='valley')
    paint()
   }
   if(ack){busy=false;outgoing=null}
   if(snapshot.deck&&snapshot.deck.join()!==choice?.join())choice=seat.pick=snapshot.deck
   render()
  },
  retry(){
   $('inviteState').textContent='Reconnecting…'
  },
  starting(){
   busy=true
   render()
   readyButton.textContent='Revealing captains…'
  },
  back(list){
   closeSheet()
   if(list)choose(list)
   el.showModal()
   $('messages').scrollTop=$('messages').scrollHeight
  },
  remove(){
   size.disconnect();el.close();el.remove();delete r.hall
  }
 }
 render()
 el.showModal()
}

// The peer fallback has no room server. The host orders lobby events over
// the existing reliable channel. Decks stay local, including on ready-up.
function openPeerLobby(r,link){
 mountDuelLobby(r,link)
 const state={map:currentMap(),joined:false,ready:[false,false],chat:[],names:['','']}
 r.names=state.names
 let announced=false
 r.connected=joined=>{
  if(!r.side&&!announced){
   r.channel.send({type:'lobby',side:0,select:state.map})
   announced=true
  }
  state.joined=joined
  r.hall.update(state,false)
 }
 function apply(event){
  const {side,ready,text}=event
  if(side!==0&&side!==1)throw Error('Unknown player')
  if(event.select!==undefined){
   if(side!==0||!['strand','valley'].includes(event.select))throw Error('Invalid map')
   state.map=event.select
   state.ready.fill(false)
  }else if(event.name!==undefined){
   const name=duelName(event.name)
   if(name===null)throw Error('Invalid player name')
   state.names[side]=name
  }else if(typeof ready==='boolean'){
   // A guest may have confirmed just before the host changed arenas.
   if(ready&&event.map!==state.map)event.ready=false
   state.ready[side]=event.ready
  }else if(typeof text==='string'&&text.length<=240&&text.trim()){
   state.chat.push({side,text})
   if(state.chat.length>32)state.chat.shift()
  }else throw Error('Invalid lobby event')
  if(!r.side)r.channel.send(event)
  if(state.ready.every(Boolean)){
   if(r.peerChat){
    r.chat=mountBattleChat(r,state.chat,({id,text})=>{
     if(!r.channel.send({type:'chat',text}))return 'Waiting for connection. Try again.'
     r.chat.add({side:r.side,text,id})
    })
   }
   if(r.version===captainRulesVersion){
    // Reveal only once both choices are final. Ready and unready events
    // contain neither the deck nor its captain.
    r.hall.starting()
    r.receiveCaptain=id=>{
     if(typeof id!=='string'||!Object.hasOwn(fighters,id))throw Error('Invalid captain')
     r.rivalCaptain=id
     delete r.receiveCaptain
     newOnlineMatch(r)
    }
    r.channel.send({type:'captain',id:deck[0]})
   }else newOnlineMatch(r)
  }
  else r.hall.update(state,side===r.side)
 }
 r.command=action=>{
  if(action.ready)deck=action.deck.slice()
  const event={type:'lobby',side:r.side}
  if(action.type==='map')event.select=action.map
  else if(action.type==='ready'){event.ready=action.ready;event.map=action.map}
  else if(action.type==='name')event.name=action.name
  else event.text=action.text
  if(r.side)r.channel.send(event)
  else apply(event)
 }
 r.lobbyEvent=event=>{
  if(!r.hall||r.receiveCaptain)return
  if(!r.side&&event.side!==1)throw Error('Invalid lobby seat')
  apply(event)
 }
}
