const currentMap=()=>valley?'valley':'strand'
function bindInvite(r,link){
 $('invite').value=link
 $('invite').onclick=e=>e.target.select()
 $('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(link);if(room===r&&$('copy'))$('copy').textContent='Link copied'}
  catch{if(room===r&&$('copy')){$('invite').select();$('copy').textContent='Select & copy'}}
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
   <div class="seat"><div>You<small id="ownStatus"></small></div><img id="ownChampion" alt=""></div>
   <strong>VS</strong>
   <div class="seat rival"><div>Opponent<small id="otherStatus"></small></div><img id="opponentChampion" alt=""></div>
  </div>
  <div id="inviteActions" hidden>
   <label for="invite">Private link</label><input id="invite" readonly aria-label="Private duel link">
   <button id="copy">Copy link</button>
  </div>
  <div class="hallBody">
   <div class="hallDeck">
    <div class="hallHeading"><h2>Your deck</h2><button id="browseDeck" autofocus>Browse decks</button></div>
    <div class="deckPreview">
     <button id="prevDeck" aria-label="Previous deck"><canvas></canvas></button>
     <div><h3 id="selectedName"></h3><div id="lineup"></div><p id="deckBlurb"></p></div>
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
  $('lineupDismiss').click()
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
 let choice=seat.pick||null,chatKey='',lastDeck=null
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
 $('leaveLobby').onclick=returnLobby
 $('opponentChampion').src=assets.leonidas
 function updateSend(){
  sendButton.disabled=busy||!connected||!input.value.trim()||(!r.saved&&!data.joined)
 }
 function render(){
  const ready=data.ready[side],other=data.ready[1-side]
  const locked=ready||busy
  for(const btn of maps){
   const active=btn.dataset.map===data.map
   btn.setAttribute('aria-pressed',active)
   btn.disabled=busy||!connected
   if(side&&active)$('guestMap').textContent=btn.textContent
  }
  $('ownStatus').textContent=ready?'Ready':choice?'Deck selected':'Choosing deck'
  $('otherStatus').textContent=!data.joined?'Waiting to join':other?'Ready':'In lobby'
  $('ownStatus').classList.toggle('confirmed',ready)
  $('otherStatus').classList.toggle('confirmed',other)
  $('opponentChampion').classList.toggle('absent',!data.joined)
  $('inviteActions').hidden=!!side||data.joined||!connected
  const hostClock=r.saved&&!side
  clock.parentElement.hidden=!hostClock
  $('timeRule').hidden=hostClock
  clock.checked=!!data.timed
  clock.disabled=busy||!connected||data.ready.some(Boolean)
  $('timeRule').textContent=data.timed?'3-minute turns':'Relaxed'
  $('inviteState').textContent=!connected?'Connecting…':data.joined?'2 / 2 players':r.saved?'Invite valid for 10 minutes':'Keep this tab open'
  const list=choice||starter
  if(lastDeck!==list){
   lastDeck=list
   const preset=presets.find(p=>p[2].join()===list.join())
   $('ownChampion').src=assets[list[0]]
   $('selectedName').textContent=preset?.[0]||'My deck'
   $('deckBlurb').textContent=preset?.[1]||'Captain · '+heroName(list[0])
   $('lineup').replaceChildren(...list.map(id=>{
    const img=document.createElement('img')
    img.src=portraits[id];img.alt=heroName(id)
    const button=document.createElement('button')
    button.setAttribute('aria-expanded','false')
    button.setAttribute('aria-controls','lineupPreview')
    button.append(img)
    return button
   }))
   bindFighterPreviews(list,$('lineup').querySelectorAll('button'),$('lineupPreview'),$('lineupDismiss'))
  }
  for(const id of ['prevDeck','nextDeck','browseDeck'])$(id).disabled=locked
  readyButton.textContent=ready?'Unready':choice?'Ready up':'Select '+presets[0][0]
  readyButton.disabled=busy||!!choice&&!connected
  readyButton.classList.toggle('ready',ready)
  updateSend()
  const key=JSON.stringify(data.chat)
  if(chatKey===key)return
  chatKey=key
  const log=$('messages'),atEnd=log.scrollTop+log.clientHeight>=log.scrollHeight-15
  log.replaceChildren()
  if(!data.chat.length){
   const tip=document.createElement('p')
   tip.className='chatHint'
   tip.textContent='Messages are shared only in this lobby and disappear when the duel starts.'
   log.append(tip)
  }
  for(const msg of data.chat){
   const p=document.createElement('p'),author=document.createElement('b')
   author.textContent=msg.side===side?'You':'Opponent'
   if(msg.side!==side)author.className='rival'
   p.append(author,document.createTextNode(msg.text))
   log.append(p)
  }
  if(atEnd||data.chat.at(-1)?.side===side)log.scrollTop=log.scrollHeight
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
 $('browseDeck').onclick=browse
 for(const [id,step] of [['prevDeck',-1],['nextDeck',1]])$(id).onclick=()=>{
  const lists=presets.map(p=>p[2])
  if(personal)lists.push(personal)
  const index=choice?lists.findIndex(list=>list.join()===choice.join()):0
  choose(lists[(index+step+lists.length)%lists.length])
 }
 function submit(action){
  if(!connected||busy)return
  busy=true
  render()
  r.command({...action,game:0})
 }
 readyButton.onclick=()=>{
  if(!choice){choose(starter);return}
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
   if(ack)busy=false
   if(snapshot.deck&&snapshot.deck.join()!==choice?.join())choice=seat.pick=snapshot.deck
   render()
  },
  retry(){
   $('inviteState').textContent='Reconnecting…'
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
 const state={map:currentMap(),joined:false,ready:[false,false],chat:[]}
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
  }else if(typeof ready==='boolean'){
   // A guest may have confirmed just before the host changed arenas.
   if(ready&&event.map!==state.map)event.ready=false
   state.ready[side]=event.ready
  }else if(typeof text==='string'&&text.length<=240&&text.trim()){
   state.chat.push({side,text})
   if(state.chat.length>32)state.chat.shift()
  }else throw Error('Invalid lobby event')
  if(!r.side)r.channel.send(event)
  if(state.ready.every(Boolean)){state.chat.length=0;newOnlineMatch(r)}
  else r.hall.update(state,side===r.side)
 }
 r.command=action=>{
  if(action.ready)deck=action.deck.slice()
  const event={type:'lobby',side:r.side}
  if(action.type==='map')event.select=action.map
  else if(action.type==='ready'){event.ready=action.ready;event.map=action.map}
  else event.text=action.text
  if(r.side)r.channel.send(event)
  else apply(event)
 }
 r.lobbyEvent=event=>{
  if(!r.hall)return
  if(!r.side&&event.side!==1)throw Error('Invalid lobby seat')
  apply(event)
 }
}
