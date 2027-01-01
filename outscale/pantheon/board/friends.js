const seats=duelViews({eventAt,fighters,createMatch,resolveRound,sceneFor,validate,baseId,spawn,legal,boardIndex,optionKey,captainRulesVersion,deploymentLimit,publicView,label})
let room=null
const selectedDuelRules=()=>ascensionSelected()?captainRulesVersion:rulesVersion
function useDuelRules(r,version){
 r.version=version
 if(ascensionSelected()!==(version===captainRulesVersion))setAscensionSelected(version===captainRulesVersion)
 displayRoster(version)
}
const playerPosition=(s,side)=>seats.position(seats.project(s,side),side)
const randomSeed=()=>crypto.getRandomValues(new Uint32Array(1))[0]
const hex=buf=>Array.from(new Uint8Array(buf),n=>n.toString(16).padStart(2,'0')).join('')
const ticket=()=>hex(crypto.getRandomValues(new Uint8Array(16)))
const seal=async text=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)))
// The collection and planning panels both read the roster in this tab.
const liveRoster={...fighters}
function displayRoster(version){
 const rows=legacyRules(version)?priorFighters:liveRoster
 for(const id of Object.keys(priorFighters))fighters[id]=cards[id]=cards['r-'+id]=rows[id]
 for(const [id,info] of Object.entries({
  odin:'Hit for 3 within 3 tiles. After movement next round, deal 3 to enemies in that row, ignoring shields and armor.',
  thor:'Throw up to 3 tiles. Deal 3 on the path and 1 beside it. Return for 2 after movement next round.',
  buddha:'After movement next round, deal 3 to every enemy, 1 for Hold. Buddha must survive.'
 })){
  if(legacyRules(version)&&priorFighters[id])continue
  const card=liveRoster[id].slice()
  if(!earlyReturns(version))card[6]=info
  fighters[id]=cards[id]=cards['r-'+id]=card
 }
 // Keep the wording of pre-v11 movement cards in saved rooms.
 for(const [id,info] of Object.entries({
  ahab:"Hit the first enemy in a straight line of four for 1. After movement pull them one square toward Ahab if clear.",
  hook:"Cancel a visible enemy’s basic attack and pull them to the empty tile ahead of Hook after movement. Target beyond adjacency within 3 tiles of Hook and 2 of the landing.",
  cerberus:"Guard the next two columns in his row and both neighboring rows. After movement, bite each enemy there for 2.",
  heimdall:"Teleport from anywhere to an empty square on your home edge. If a runner contests it, both stay put.",
  hercules:"Hit an adjacent enemy for 3 and push them one tile after movement. With a second enemy directly behind them, hit the pair for 4 and 3 instead.",
  hermes:"Fly one to three rows up or down with an adjacent ally. Both spend their orders. If either landing is contested, neither moves.",
  loki:"Exchange two enemies standing side by side after their moves. If they split up, the trick fails.",
  minotaur:"Charge up to two squares straight ahead. Hit the first enemy for 3, or 4 if three squares away. Stop before fighters and the goal.",
  piper:"Mark an empty adjacent tile. Cancel one enemy’s basic attack within 3 tiles of the mark. After movement, if still in range, pull them up to 2 steps toward it, changing rows first.",
  poseidon:"Choose a row or column of 3 tiles. After movement, push enemies there 1 tile toward their home or pull them 1 toward Poseidon (change rows first). Blocked enemies stay.",
  spartacus:"Hit an adjacent enemy for 2. If it falls, enter its vacated square after movement, short of the goal.",
  suntzu:"Mark two touching enemies, diagonals included. If they still touch after movement, both take 2.",
  mermaid:"After an ally ahead of her makes a basic attack, pull them back up to two clear squares toward her.",
 })){
  if(legacyRules(version)&&priorFighters[id])continue
  const card=liveRoster[id].slice()
  if(!abilityFirst(version))card[6]=info
  fighters[id]=cards[id]=cards['r-'+id]=card
 }
 for(const [id,old] of Object.entries({
  mulan:'Step diagonally forward, even onto the goal. Or hit an enemy two squares straight ahead for 3 and step into the empty gap.',
  achilles:'Mark an adjacent rival. If both trade basic attacks next round, block theirs and deal 2 extra. Or hit a rival two squares straight ahead for 4 and step into the empty gap, marking them for the same duel.'
 })){
  if(legacyRules(version)&&priorFighters[id])continue
  const card=liveRoster[id].slice()
  if(!movementFirst(version))card[6]=old
  fighters[id]=cards[id]=cards['r-'+id]=card
 }
 if(version===travelRulesVersion){
  for(const [id,text] of Object.entries({
   ahab:'Hit the first enemy in a straight line of four for 1. Before melee, pull them one square toward Ahab if clear.',
   mermaid:'An ally ahead of her fires their basic attack during Abilities, then retreats up to two clear squares toward her.',
   suntzu:'Hit two touching enemies for 2 each during Abilities. Diagonals count.'
  })){
   const card=liveRoster[id].slice()
   card[6]=text
   fighters[id]=cards[id]=cards['r-'+id]=card
  }
 }
 const ares=liveRoster.ares.slice()
 if(!stagedRules(version))ares[6]=ares[6].replace('After melee','After attacks')
 fighters.ares=cards.ares=cards['r-ares']=ares
}
function leaveRoom(){
 displayRoster(rulesVersion)
 const r=room
 r?.hall?.remove()
 r?.chat?.remove()
 r?.disconnect?.()
 room=null
 if(r?.previousRules!==undefined&&r.previousRules!==ascensionSelected())setAscensionSelected(r.previousRules)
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
 boardAudio.sync()
 curtain(title,'Pass the device before continuing.',()=>{
  document.body.classList.remove('privateTurn')
  go()
 },button)
}
function startLocal(first,second,version=selectedDuelRules()){
 const r=room={local:true,side:0,decks:[first,second],version}
 r.match=createMatch(r.decks,randomSeed(),currentMap(),version)
 hideTurn('Player one',()=>enterRound(playerPosition(r.match,0)))
}
function nextDuelRound(){
 const r=room
 if(r.saved){r.command({type:'advance',game:r.game,round:r.match.round});return}
 if(!r.local){enterRound(nextState);return}
 // The player who watched the second replay keeps the device.
 r.result=null
 enterRound(playerPosition(r.match,r.side))
}
function shareResult(){
 const r=room
 r.side=1-r.side;r.shared=true
 const s=playerPosition(r.previous,r.side)
 hideTurn('Player '+(r.side?'two':'one'),()=>{
  state=s;start=s.board
  showResult(r.result,r.side)
 },'Watch round')
}
function showResult(result,side){
 scene=seats.playback(result.scene,side)
 nextState=playerPosition(result.next,side)
 film=buildFilm(scene);replay()
}
function duelControls(over){
 if(room.local&&!room.shared)return [['Pass device',shareResult,'go']]
 return over?[['Lobby',returnLobby,'quiet'],['Rematch',rematch,'go']]:[['Next round',nextDuelRound,'go']]
}
function rematch(){
 const r=room
 if(r.local){startLocal(...r.decks,r.version);return}
 if(r.saved){r.command({type:'again',game:r.game});return}
 r.again=true
 curtain('Rematch','Waiting for opponent…',exitMenu,'Back to lobby')
 $('menuBack').hidden=true
 r.channel.send({type:'again',game:r.game})
 if(r.otherAgain)newOnlineMatch(r)
}
function newOnlineMatch(r){
 r.hall?.remove()
 closeSheet()
 r.game++;r.again=r.otherAgain=false
 r.match=seats.initial(deck,randomSeed(),r.side,currentMap(),r.version,r.rivalCaptain)
 enterRound(playerPosition(r.match,r.side))
}
function openRoom(join,lobby=false){
 if(!crypto.subtle){
  curtain('Link unavailable','Use a secure browser, or choose Pass & play.',exitMenu,'Back to lobby')
  return
 }
 const r=room={local:false,side:join?1:0,game:0,previousRules:ascensionSelected()}
 if(!join||!lobby)useDuelRules(r,lobby?selectedDuelRules():rulesVersion)
 const code=join||ticket()
 // Direct legacy links have no map handshake. Both seats use the default arena.
 if(!lobby)arena(false)
 if(lobby)openPeerLobby(r,location.origin+location.pathname+peerFragment(code))
 else{
  showSheet('<div class="interlude"><img src="'+assets.robin+'" alt=""><h2>Join duel</h2><p id="inviteState">Connecting…</p><button id="menuBack">Cancel</button></div>')
  $('menuBack').onclick=exitMenu
 }
 connectDuel(r,code).catch(()=>roomError(r,'Could not prepare this invite. Reload the game and try again.'))
}
function lockTurn(){
 const r=room
 const packet=seats.pack(r.match,r.side,currentPlan())
 stopTimer();finishEntrance();clearLift()
 if(r.local){
  if(!r.first){
   r.first=packet;r.side=1-r.side
   hideTurn('Player '+(r.side?'two':'one'),()=>{
    state=r.previous?playerPosition(r.previous,r.side):null
    enterRound(playerPosition(r.match,r.side))
   })
  }else{
   r.previous=r.match
   r.result=seats.resolve(r.match,r.side?[r.first,packet]:[packet,r.first])
   r.match=r.result.next;r.shared=false;r.first=null
   showResult(r.result,r.side)
  }
  return
 }
 if(r.saved){
  r.command({type:'lock',game:r.game,round:r.match.round,packet})
  return
 }
 if(r.secret)return
 const key={game:r.game,round:r.match.round}
 // A random salt prevents guessing a small set of legal moves from the seal.
 r.secret=JSON.stringify({...key,salt:ticket(),packet})
 waitForOpponent(true)
 seal(r.secret).then(hash=>{
  if(r!==room)return
  r.sealed=true
  r.channel.send({...key,type:'lock',hash})
  if(r.peerUnlock&&!r.theirs){
   r.canUnlock=true
   if(mode==='waiting')waitingControls()
  }
  if(r.theirs)sendTurn(r)
 }).catch(()=>roomError(r,'Connection lost.'))
}
function waitForOpponent(confirmed){
 story(confirmed?'Orders locked':'Saving orders…',[confirmed?'<p>Waiting for opponent…</p>':'<p>Waiting for confirmation…</p>'],'Round '+state.round)
 // An acknowledgement can arrive while the player is reading a fighter.
 if(mode==='inspect'&&inspectReturn==='waiting')return
 mode='waiting';render()
}
function waitingControls(){
 // Leave occupies the same spot as Lock in. A second tap must not
 // accidentally end the duel for both players.
 const controls=[['Leave',()=>{
  footnote('Leave duel?','Ends the game for both players',[['Exit',returnLobby,'quiet'],['Stay',waitingControls,'quiet']])
 },'quiet']]
 if(room.canUnlock)controls.unshift(['Cancel lock',unlockTurn])
 else if(room.unlocking)controls.unshift(['Unlocking…'])
 footnote('Link duel',units(planning()).length?pressVerb()+' a fighter to inspect':'Orders are private',controls)
}
function unlockTurn(){
 const r=room
 if(!r?.canUnlock||mode!=='waiting')return
 r.canUnlock=false
 r.unlocking=true
 waitingControls()
 const action={type:'unlock',game:r.game,round:r.match.round}
 if(r.saved)r.command({...action,lockVersion:r.lockVersion})
 else r.channel.send(action)
}
function sendTurn(r){
 if(r.canUnlock||r.unlocking){
  r.canUnlock=r.unlocking=false
  if(mode==='waiting')waitingControls()
 }
 r.sent=true
 r.channel.send({type:'turn',game:r.game,round:r.match.round,text:r.secret})
}
async function receiveTurn(r,msg){
 if(!r.game||msg.game!==r.game)throw Error('Duel mismatch')
 if(msg.type==='again'&&r.match.winner!==null){
  r.otherAgain=true
  if(r.again)newOnlineMatch(r)
  return
 }
 if(r.match.round!==msg.round||r.match.winner!==null)throw Error('Stale turn')
 // Peer messages arrive in order. Withdraw a seal only if no local
 // commitment exists. If the locks crossed, both reveals take priority.
 if(msg.type==='unlock'&&r.peerUnlock&&r.theirs){
  if(!r.secret){
   r.theirs=null
   r.channel.send({type:'unlocked',game:r.game,round:r.match.round})
  }
  return
 }
 if(msg.type==='unlocked'&&r.unlocking&&!r.theirs){
  r.secret=null
  r.sealed=r.unlocking=false
  closeSheet()
  if(roster.length)ready()
  else{mode='deal';render()}
  return
 }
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
