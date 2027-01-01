// Difficulty and the bot planners are shared with practice.html.
const presets=[
 ['First Light','Learn the field with Mulan, Robin Hood and Athena.',starter],
 ['Wild Hunt','Rush the flanks while Robin covers your runners.',styles.rush.deck],
 ['Thunderhead','Save energy for Zeus, then advance together.',styles.build.deck],
 ['Iron Guard','Block a crossing and counterattack with Leonidas.',styles.defense.deck],
 ['Heavenly Palm','Hold out for Buddha and punish crowded armies.',
  'buddha zeus suntzu blackbeard robin david tin ra werewolf odin'.split(' ')],
 ['Riveted Line','Lead with Tin and clear a path with covering fire.',
  'tin zeus leonidas apollo david nemo ra robin blackbeard werewolf'.split(' ')],
 // The ranged and melee lists from playtests/counterplay.cjs.
 ['Forward Volley','Move shooters up. Focus fire to open a lane.',
  'robin blackbeard napoleon apollo suntzu zeus reaper odin werewolf nemo'.split(' ')],
 ['Shield March','Build a shield wall and march down two lanes.',
  'tortoise tin leonidas athena monster werewolf invisible joan nightingale hercules'.split(' ')],
 ['Last Rites','Let Hades fire from fallen allies’ graves.',
  'hades david blackbeard helsing nightingale dracula odin reaper robin tin'.split(' ')],
 ['Floodgate','Block lanes with ice. Push or pull with Poseidon.',
  'poseidon snowqueen tesla frost heimdall thor piper medusa david napoleon'.split(' ')],
 ['Trojan Gambit','Hide a recruit in the Horse near the front.',
  'odysseus wukong gilgamesh aladdin achilles earhart apollo sandman mulan alice'.split(' ')],
 ['Winged Rush','Fly Hermes and a runner into open lanes.',
  'hermes mulan gingerbread aladdin peter minotaur invisible tinker werewolf wukong'.split(' ')]
]
let menuStep='home',format='bot',deckPick=0,localFirst=null
let personal=savedDeck?.slice()||null
const duelHash=()=>/^#(?:(duel|resume|p)=|[a-zA-Z0-9]{8}$)/.test(location.hash)
function openInvite(){
 if(mode!=='lobby'||room)return false
 const join=duelInvite(location.hash)
 const saved=savedSeat(join?.id||/^#resume=(.+)$/.exec(location.hash)?.[1])
 if(saved)startSavedDuel(saved)
 else if(join&&(join.peer||roomOrigin)){
  if(!join.lobby){setAscensionSelected(false);chooseDeck('join')}
  else if(join.peer)openRoom(join.invite,true)
  else createSavedDuel(join)
 }else if(duelHash()){
  history.replaceState(null,'',location.pathname+location.search)
  curtain('Invite expired','Ask your opponent to refresh Pantheon and send a new link.',exitMenu,'Back to lobby')
  $('menuBack').hidden=true
 }else return false
 return true
}
window.addEventListener('hashchange',openInvite)
function frontDoor(){
 $('lobby').classList.add('front')
 showRuleChoices()
 $('profiles').classList.toggle('levels',menuStep==='bot')
 if(menuStep==='bot')return showBotMenu()
 $('lobbyTitle').textContent=menuStep==='friends'?(ascensionSelected()?'Ascension · Two players':'Two players'):'Choose your game'
 const choices=menuStep==='friends'?[
  ['Create lobby','Invite an opponent by link.','robin','invite'],
  ['Pass & play','Take turns privately on this device.','mulan','local']
 ]:[
  ['Play a bot',ascensionSelected()?'Earn XP for your captain.':'Choose a difficulty and deck.','odin','bot'],
  ['Two players','Invite a friend or share a device.','leonidas','friends']
 ]
 $('profiles').innerHTML=choices.map(([title,desc,id,value])=>
  '<button data-mode-choice="'+value+'"><img src="'+assets[id]+'" alt=""><span>'+title+'<small>'+desc+'</small></span></button>').join('')
 for(const b of $('profiles').children)b.onclick=()=>{
  const choice=b.dataset.modeChoice
  if(choice==='bot'||choice==='friends'){menuStep=choice;render()}
  else if(choice==='invite'){if(roomOrigin)createSavedDuel();else openRoom(null,true)}
  else chooseDeck(choice)
 }
 // Opening the phone keyboard can resize the board while a code is being typed.
 if(menuStep==='friends'&&$('codeForm'))return
 $('tools').replaceChildren()
 $('desc').textContent=''
 if(menuStep==='friends'){
  footnote('Two-player duel','Both pick a deck',[['Back',()=>{menuStep='home';render()},'quiet']])
  if(roomOrigin){
   $('desc').innerHTML='<form id="codeForm"><input id="joinCode" placeholder="Room code" aria-label="Room code" autocomplete="off" autocapitalize="characters" spellcheck="false" required><button>Join</button></form>'
   $('codeForm').onsubmit=e=>{
    e.preventDefault()
    const code=$('joinCode').value.trim().split('#').pop().toUpperCase()
    if(!isRoomCode(code)){tell('Enter the 8-character room code');return}
    const saved=savedSeat(code)
    if(saved)startSavedDuel(saved)
    else createSavedDuel({id:code,lobby:true})
   }
  }
 }else{
  $('tools').innerHTML='<a class="homeLink mode-link" href="/">Back to OUTSCALE</a>'
  const saved=latestDuel()
  if(saved){
   const btn=document.createElement('button')
   btn.id='resumeDuel';btn.textContent='Resume duel'
   btn.onclick=()=>startSavedDuel(saved)
   $('tools').append(btn)
  }
 }
}
const levelCards={
 easy:['david','Learn the ropes.'],
 normal:['mulan','A fair fight.'],
 hard:['leonidas','No mercy.'],
 expert:['zeus','The gods rage.']
}
function showBotMenu(){
 // Layout changes can redraw the lobby while a level is selected.
 if($('profiles').querySelector('[data-level]'))return
 $('lobbyTitle').textContent='Choose difficulty'
 $('profiles').innerHTML=Object.keys(levelTable).map(key=>{
  const [id,line]=levelCards[key]
  return '<button data-level="'+key+'"><img src="'+assets[id]+'" alt=""><span>'+levelName(key)+
   '<small>'+line+'</small></span><canvas class="glyph"></canvas></button>'
 }).join('')
 for(const b of $('profiles').children)elementGlyph(b.lastChild,pointer)
 const next=()=>{resetPick();chooseDeck('bot')}
 levelSelect(rivalLevel)
 footnote(ascensionSelected()?'Ascension':'Bot duel',pickVerb()+' a level',[['Back',()=>{menuStep='home';render()},'quiet'],['Choose deck',next,'go']])
 const resetPick=bindPicks($('profiles'),b=>levelSelect(b.dataset.level),next,picked=>{
  $('desc').querySelector('span').textContent=pickVerb()+(picked?' again to continue':' a level')
 })
}
function chooseDeck(type){
 format=type;deckPick=0
 showDeckMenu()
}
function showDeckStrip(list,appoint){
 const strip=$('deckStrip'),dismiss=$('deckDismiss')
 strip.innerHTML=list.map(k=>'<button aria-expanded="false" aria-controls="deckPreview"><img src="'+assets[k]+'" alt="'+heroName(k)+'"></button>').join('')+
  '<div id="deckPreview" class="card" aria-live="polite" hidden></div>'
 if(ascensionSelected()){
  strip.classList.add('ascensionStrip')
  $('captainLabel').innerHTML='<span>Captain · '+plateName(list[0])+'</span><span>'+pressVerb()+' a fighter for ranks</span>'
  bindCaptainCards(list,strip.querySelectorAll('button'),appoint)
 }else bindFighterPreviews(list,strip.querySelectorAll('button'),$('deckPreview'),dismiss)
}
function bindFighterPreviews(list,buttons,preview,dismiss){
 preview.hidden=true
 if(ascensionSelected())return bindCaptainCards(list,buttons)
 let active=null
 function show(i,pinned=false){
  buttons[active]?.setAttribute('aria-expanded',false)
  active=i
  dismiss.hidden=!pinned
  preview.hidden=i===null
  if(preview.hidden)return
  const id=list[i]
  buttons[i].setAttribute('aria-expanded',true)
  preview.style.setProperty('--anchor',(i+.5)*100/list.length+'%')
  preview.dataset.rarity=rarity[id]
  const [name,cost,hp,atk,rng,skill,info]=cards[id]
  preview.innerHTML='<img src="'+portraits[id]+'" alt=""><canvas></canvas><b aria-hidden="true">'+cost+'</b>'+
   '<small>'+rarity[id]+'</small><div><strong>'+name+'</strong>'+
   '<div class="attributes">'+cost+' energy · '+hp+' HP · '+atk+' ATK · Range '+rng+'</div>'+
   '<h3>'+skill+'</h3><p class="'+(info.length>165?'dense':'')+'">'+info+'</p></div>'
  drawCardFrame(preview.querySelector('canvas'),rarity[id],116,178,76)
 }
 dismiss.hidden=true
 dismiss.onclick=()=>show(null)
 buttons.forEach((button,i)=>{
  button.onpointerenter=e=>{if(e.pointerType==='mouse'&&dismiss.hidden)show(i)}
  button.onpointerleave=e=>{if(e.pointerType==='mouse'&&active===i&&dismiss.hidden)show(null)}
  button.onfocus=()=>{if(button.matches(':focus-visible'))show(i)}
  button.onblur=()=>{if(active===i&&dismiss.hidden)show(null)}
  button.onclick=()=>{
   if(active===i&&!dismiss.hidden)show(null)
   else show(i,true)
  }
 })
}
// Captain swaps here last through a cancelled edit, never through a handoff.
let cancelDraft
function showDeckMenu(swaps={}){
 cancelDraft=()=>showDeckMenu(swaps)
 const label={
  hall:'Duel lobby',local:localFirst?'Player two':'Player one',
  bot:levelName(rivalLevel)+' · Random rival',join:duelInvite(location.hash)?.timed?'3-minute turns':'Two-player duel'
 }[format]
 const entries=presets.map(([name,desc,list],i)=>{
  return '<button class="preset" data-pick="'+i+'"><img src="'+portraits[(swaps[i]||list)[0]]+'" alt=""><span>'+name+'<small>'+desc+'</small></span></button>'
 })
 const prompt=ascensionSelected()?'All 90 unlocked for the trial. Pick ten.':'Pick ten. Your captain starts in hand.'
 const custom=swaps[presets.length]||personal
 entries.push('<button class="preset custom" data-pick="'+presets.length+'">'+(custom?'<img src="'+portraits[custom[0]]+'" alt="">':'<span class="addDeck">+</span>')+'<span>'+(custom?'My deck':'Build your own')+'<small>'+(custom?'Captain · '+heroName(custom[0]):prompt)+'</small></span></button>')
 const hint=format==='join'?'':'<span class="pickHint"></span>'
 const title=ascensionSelected()?'Ascension':'Choose a deck'
 showSheet('<div class="sheetTop">'+title+' <small>'+label+hint+'</small></div><div id="premades">'+entries.join('')+'</div><div id="deckName" aria-live="polite"></div>'+(ascensionSelected()?'<div id="captainLabel" aria-live="polite"></div>':'')+'<button id="deckDismiss" aria-label="Close fighter card" tabindex="-1" hidden></button><div id="deckStrip"></div><div class="links tail"><button id="menuBack">Back</button><button id="alter"></button><button id="begin"></button></div>')
 function select(i){
  if(i===presets.length&&!personal){editPreset([]);return}
  deckPick=i
  let list=swaps[i]||presets[i]?.[2]||personal
  $('deckName').textContent=presets[i]?.[0]||'My deck'
  for(const b of $('premades').children)b.setAttribute('aria-pressed',+b.dataset.pick===i)
  function appoint(id){
   list=swaps[i]=[id,...list.filter(k=>k!==id)]
   const preset=$('premades').children[i]
   preset.querySelector('img').src=portraits[id]
   if(i===presets.length)preset.querySelector('small').textContent='Captain · '+heroName(id)
   showDeckStrip(list,appoint)
   $('deckStrip').firstChild.focus({preventScroll:true})
  }
  showDeckStrip(list,appoint)
  $('alter').textContent=i===presets.length?'Edit deck':'Customize'
  $('alter').onclick=()=>editPreset(list)
  $('begin').textContent=({hall:'Select deck',join:'Join duel',local:localFirst?'Start duel':'Next player',bot:'Start duel'})[format]
  $('begin').onclick=()=>{
   if(format==='hall'){room.hall.back(list);return}
   closeSheet()
   deck=list.slice()
   if(format==='bot'){startDuel();return}
   if(format==='local'){
    if(!localFirst){
     localFirst=deck
     deck=starter.slice()
     personal=null
     curtain('Player two','Pick your deck in private.',()=>chooseDeck('local'),'Choose deck')
    }else startLocal(localFirst,deck)
   }else{
    const join=duelInvite(location.hash)
    if(join?.peer)openRoom(join.invite)
    else if(join&&roomOrigin)createSavedDuel(join)
    else exitMenu()
   }
  }
 }
 // Choosing a lobby deck is local. Joining a legacy invite still needs an explicit click.
 bindPicks($('premades'),b=>select(+b.dataset.pick),()=>{
  if(format!=='join')$('begin').click()
 },picked=>{
  if(!hint)return
  const action=format==='bot'||format==='local'&&localFirst?'start':'select'
  $('sheet').querySelector('.pickHint').textContent=pickVerb()+(picked?' again to '+action:' a deck to preview')
 })
 $('menuBack').onclick=()=>{
  if(format==='hall')room.hall.back()
  else if(format==='bot')closeSheet()
  else exitMenu()
 }
 select(deckPick)
 $('premades').querySelector('[aria-pressed=true]').scrollIntoView({block:'nearest'})
}
function editPreset(list){
 editingRival=false;draft=list.slice();detailId=draft[0]||'mulan'
 collectionQuery='';collectionRange='all'
 drawDeck()
}
function exitMenu(){
 if(room){returnLobby();return}
 closeSheet()
 clearMenu()
 render()
}
function clearMenu(){
 if(duelHash())history.replaceState(null,'',location.pathname+location.search)
 menuStep='home';format='bot';localFirst=null;deckPick=0
 deck=(savedDeck||starter).slice()
 personal=savedDeck?.slice()||null
}
function curtain(title,note,go,button='Ready'){
 showSheet('<div class="interlude"><img src="'+assets.leonidas+'" alt=""><h2>'+title+'</h2><p>'+note+'</p><button id="proceed">'+button+'</button><button id="menuBack">Leave duel</button></div>')
 $('proceed').onclick=()=>{closeSheet();go()}
 $('menuBack').onclick=exitMenu
}
