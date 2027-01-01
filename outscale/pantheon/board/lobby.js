const storeKey='outscale.board-duel.deck.v1'
function readSavedDeck(key){
 try{
  const saved=JSON.parse(localStorage.getItem(key))
  if(Array.isArray(saved)){createMatch([saved,starter],0);return saved}
 }catch{}
 return null
}
let savedDeck=readSavedDeck(storeKey)
if(savedDeck)deck=savedDeck.slice()
// An optional practice opponent lets every profile use any ten. Never derive
// its draw order from the player's hand or send the player deck to search.
let customRival=null,editingRival=false
const rivalDeck=()=>customRival||styles[profile].deck
function showLobby(){
 const duel={}
 const sides=playEdition?homeLineup:[deck,rivalDeck()]
 const tiles=playEdition?[[23,8,36],[25,12,40]]:[[23,15,29],[25,19,33]]
 for(const [side,list] of sides.entries()){
  for(const [i,k] of tiles[side].entries()){
   const u=spawn(list[i],k,!!side);duel[u.id]=u
  }
 }
 body(duel,playEdition)
 if(playEdition)return frontDoor()
 for(const k of [23,25])baseRing(ground,...foot(k),22,5,k===23?gold:amber)
 $('profiles').innerHTML=Object.entries(styles).map(([key,d])=>
  '<button data-style="'+key+'" aria-pressed="'+(key===profile)+'"><canvas class="glyph"></canvas><img src="'+assets[(customRival||d.deck)[0]]+'" alt=""><span>'+d.title+'<small>'+(customRival?'Custom deck · '+short(customRival[0]):d.line)+'</small></span></button>').join('')
 for(const el of $('profiles').children){
  elementGlyph(el.firstChild,pointer)
  el.onclick=()=>{profile=el.dataset.style;render()}
 }
 footnote('Your captain',heroName(deck[0]),[['Edit deck',openDeck,'quiet'],['Start duel',startDuel,'go']])
}
let draft,detailId,collectionQuery='',collectionRange='all'
// Native dblclick is unreliable on touch. Preview immediately and pair only
// consecutive pointer clicks on the same button in this particular menu.
function bindQuickPicks(group,select,confirm){
 let last=null
 const clear=()=>{last=null}
 group.onscroll=group.onpointercancel=clear
 for(const button of group.querySelectorAll('button:not([data-captain])')){
  button.onblur=clear
  button.onclick=pick
 }
 function pick(e){
  const button=e.currentTarget
  const pointer=e.detail>0||e.pointerType==='touch'
  if(pointer&&last?.button===button&&last.type===e.pointerType&&e.timeStamp-last.time<450){
   clear()
   confirm()
   return
  }
  last=pointer?{button,type:e.pointerType,time:e.timeStamp}:null
  select(button)
 }
}
function filterDeck(){
 for(const b of $('grid').querySelectorAll('[data-unit]')){
  const id=b.dataset.unit
  b.parentElement.hidden=!heroName(id).toLowerCase().includes(collectionQuery.trim().toLowerCase())||
   (collectionRange==='chosen'?!draft.includes(id):
    collectionRange!=='all'&&collectionRange!==rarity[id]&&collectionRange!==String(cards[id][4])&&collectionRange!==fighterKits[id].class)
 }
 const match=$('grid').querySelector('.deckSlot:not([hidden])')
 $('grid').classList.toggle('noMatches',!match)
 const filtered=$('grid').querySelector('.selected').parentElement.hidden
 $('inspect').style.visibility=filtered?'hidden':''
 if(filtered){
  $('toggle').disabled=$('captain').disabled=true
 }else{
  $('toggle').disabled=false
  $('captain').disabled=draft[0]===detailId||!draft.includes(detailId)
 }
 $('grid').scrollTop=0
}
function paintDeckSky(){
 const sky=$('deckSky')
 if(!sky)return
 sky.width=W;sky.height=round(topY)
 sky.getContext('2d').drawImage(canvas,0,0)
}
function showSheet(html){
 $('captainCard')?.close()
 const el=$('sheet')
 el.hidden=false;el.innerHTML=html
 if(playEdition)reactions.sync()
 abilityDemo.refresh()
 for(const node of [$('dock'),$('hit')])node.inert=true
 $('watch').textContent='Close'
 arenaNav(false)
 if(playEdition&&($('premades')||$('grid'))){
  const sky=document.createElement('canvas')
  sky.id='deckSky'
  sky.setAttribute('aria-hidden','true')
  el.prepend(sky)
  paintDeckSky()
  boardAudio.prepareMusic()
 }
}
function closeSheet(){
 $('captainCard')?.close()
 if(playEdition)setTimeout(fighterMotion.paint,0)
 $('sheet').hidden=true;$('sheet').replaceChildren()
 for(const node of [$('dock'),$('hit')])node.inert=false
 sections()
 abilityDemo.refresh()
}
function openDeck(rival=false){
 editingRival=rival
 draft=(rival?rivalDeck():deck).slice();detailId=draft[0];drawDeck()
}
function inspectDeckFighter(button){
 const id=button.dataset.unit
 detailId=id
 const [name,c,hp,atk,rng,skill,info]=cards[id],owned=draft.includes(id),captain=draft[0]===id
 $('grid').querySelector('.selected')?.classList.remove('selected')
 button.classList.add('selected')
 $('inspect').style.visibility=''
 const ascending=playEdition&&ascensionSelected()
 const stats=[c+' energy',hp+' HP',atk+' ATK','Range '+rng].join(ascending?' · ':' &nbsp; · &nbsp; ')
 const ranks=ascending?'<button id="viewRanks" aria-haspopup="dialog">View ranks</button>':''
 const tag=rarity[id]+(ascending?' · '+fighterKits[id].class:'')
 $('inspect').innerHTML='<div><img src="'+assets[id]+'" alt=""><span>'+name+'<small>'+stats+'</small></span>'+ranks+
  '</div><b><small data-rarity="'+rarity[id]+'">'+tag+'</small>'+(ascending?ascensionSkill(id):skill)+'</b>'+(ascending?ascensionText(id):info)
 if(ascending)$('viewRanks').onclick=()=>showCaptainCard(id,captain?1:0,owned&&!captain?()=>$('captain').click():null)
 $('inspect').scrollTop=0
 $('toggle').disabled=false
 $('toggle').textContent=owned?'Remove':draft.length===10?'Replace…':'Add to deck'
 $('captain').disabled=captain||!owned
 if(ascending)$('captain').innerHTML=crownIcon()+(captain?'Captain':'Make captain')
 else $('captain').textContent=captain?'★ Captain':'Make captain'
}
function drawDeck(){
 const scroll=$('grid')?.scrollTop||0
 const ascending=playEdition&&ascensionSelected()
 const slots=Object.keys(fighters).map(id=>{
  const owned=draft.includes(id),captain=id===draft[0]
  const star=owned?'<button data-captain="'+id+'" aria-pressed="'+captain+'" aria-label="Make '+heroName(id)+' captain" title="'+(captain?'Captain':'Make captain')+'">'+(ascending?crownIcon():captain?'★':'☆')+'</button>':''
  return '<div class="deckSlot"><button data-unit="'+id+'" data-rarity="'+rarity[id]+'" class="'+(owned?'inDeck':'')+'" aria-label="'+heroName(id)+'" aria-description="'+rarity[id]+'" aria-pressed="'+owned+'"><img src="'+assets[id]+'" alt=""><span>'+plateName(id)+'</span><b>'+cards[id][1]+'</b></button>'+star+'</div>'
 }).join('')
 showSheet('<div class="sheetTop">'+(editingRival?'Rival deck':'Your deck')+' <small>'+draft.length+' / 10</small></div><div class="sub">Captain starts in hand · <button id="switchDeck">'+(editingRival?'Edit your deck':'Edit rival deck')+'</button></div><div id="grid">'+slots+
 '</div><div id="inspect"></div><div class="links"><button id="toggle"></button><button id="captain"></button><button id="resetDeck">Reset</button></div>'+
 '<div class="links tail"><button id="back">Cancel</button><button id="save" '+(draft.length===10?'':'disabled')+'>'+(draft.length===10?'Save deck':'Choose '+(10-draft.length)+' more')+'</button></div>')
 inspectDeckFighter($('grid').querySelector('[data-unit="'+detailId+'"]'))
 if(playEdition){
  $('sheet').querySelector('.sheetTop small').insertAdjacentHTML('beforeend','<span class="pickHint">'+doublePress()+' to add or remove</span>')
  const sub=$('sheet').querySelector('.sub')
  sub.outerHTML='<div class="collection"><input id="searchFighter" type="search" placeholder="Find a fighter" aria-label="Find a fighter"><select id="reachFilter" aria-label="Filter fighters"><option value="all">All fighters</option><option value="chosen">In deck</option><optgroup label="Rarity"><option>Common</option><option>Rare</option><option>Legendary</option><option>Mythic</option></optgroup><optgroup label="Attack range"><option value="1">Melee · 1</option><option value="2">Range 2</option><option value="3">Range 3</option></optgroup></select></div>'
  if(ascending){
   captainLineup(promote)
   $('reachFilter').options[0].textContent='All 90 fighters'
   $('reachFilter').insertAdjacentHTML('beforeend','<optgroup label="Captain class"><option>Warrior</option><option>Commander</option><option>Conqueror</option></optgroup>')
  }
  $('searchFighter').value=collectionQuery
  $('reachFilter').value=collectionRange
  $('searchFighter').oninput=e=>{collectionQuery=e.target.value;filterDeck()}
  $('reachFilter').onchange=e=>{collectionRange=e.target.value;filterDeck()}
  $('resetDeck').textContent='Clear'
  $('resetDeck').onclick=()=>{draft=[];collectionRange='all';collectionQuery='';drawDeck()}
  $('back').onclick=cancelDraft
  $('save').onclick=()=>{
   personal=draft.slice()
   if(format!=='local')savePersonalDeck()
   deckPick=presets.length;showDeckMenu()
  }
  filterDeck()
 }else{
 $('back').onclick=closeSheet
 const edited=()=>draft.join()!==(editingRival?rivalDeck():deck).join()
 $('switchDeck').onclick=()=>{
  if(edited()){$('switchDeck').textContent='Save changes first';return}
  openDeck(!editingRival)
 }
 $('resetDeck').onclick=()=>{
  if(editingRival){customRival=null;closeSheet();render();return}
  draft=starter.slice();detailId=draft[0];drawDeck()
 }
 $('save').onclick=()=>{
  if(editingRival){customRival=draft.slice();closeSheet();render();return}
  deck=draft.slice()
  try{localStorage.setItem(storeKey,JSON.stringify(deck))}catch{}
  closeSheet();render()
 }
 }
 $('toggle').onclick=()=>{
  if(draft.includes(detailId))draft=draft.filter(k=>k!==detailId)
  else if(draft.length===10){chooseReplacement(detailId);return}
  else draft.push(detailId)
  drawDeck()
 }
 function promote(id){
  if(draft[0]===id)return
  detailId=id
  draft=[id,...draft.filter(k=>k!==id)]
  drawDeck()
  $('grid').querySelector('[data-captain="'+id+'"]').focus({preventScroll:true})
 }
 $('captain').onclick=()=>promote(detailId)
 for(const star of $('grid').querySelectorAll('[data-captain]'))star.onclick=()=>promote(star.dataset.captain)
 $('grid').scrollTop=scroll
 bindQuickPicks($('grid'),inspectDeckFighter,()=>$('toggle').click())
}
// Keep the editor mounted so Cancel preserves the filter, scroll and inspected card.
function chooseReplacement(incoming){
 const picker=document.createElement('dialog')
 const mark=playEdition&&ascensionSelected()?crownIcon():'★ '
 picker.id='replacement'
 picker.setAttribute('aria-labelledby','replaceTitle')
 picker.innerHTML='<h2 id="replaceTitle">Make room for '+plateName(incoming)+'</h2>'+
  '<p>Choose who leaves. Replacing the captain makes '+plateName(incoming)+' captain.</p><div>'+
  draft.map((id,i)=>'<button data-replace="'+id+'" aria-label="Replace '+heroName(id)+(i===0?', captain':'')+'"><img src="'+assets[id]+'" alt=""><span>'+(i===0?mark:'')+plateName(id)+'</span></button>').join('')+
  '</div><button id="cancelReplace" autofocus>Cancel</button>'
 $('sheet').append(picker)
 // The native close event is queued. Remove the old picker before a rapid
 // second request can look up its buttons or confuse the Escape handler.
 function dismiss(){
  picker.close()
  picker.remove()
 }
 picker.oncancel=e=>{e.preventDefault();dismiss()}
 $('cancelReplace').onclick=dismiss
 for(const button of picker.querySelectorAll('[data-replace]'))button.onclick=()=>{
  const outgoing=button.dataset.replace
  draft[draft.indexOf(outgoing)]=incoming
  dismiss()
  drawDeck()
  tell(plateName(incoming)+' replaced '+plateName(outgoing))
 }
 picker.showModal()
}
let obstacles=new Set([16,9]),sightEnd=10
function openGuide(){
 if(!$('sheet').hidden){dismissSheet();return}
 if(mode==='film'){showLog();return}
 if(grab||mode==='ready')return
 if(lift)selectCard(null)
 const ascending=state?state.version===captainRulesVersion:playEdition&&ascensionSelected()
 showSheet('<div class="sheetTop">Field guide <small>7 × 7</small></div>'+
 '<div id="rules"><p><b>Reach the right edge.</b> Cross with more fighters than your rival in one round. Tied runners leave play. A tie after round 20 is a draw.</p>'+
 (ascending?'<p><b>Ascension.</b> Both captains start in hand and are revealed at the start. Only captains can earn XP. Warriors earn 1 XP per round when their team damages enemy HP. Commanders earn 1 per charge spent by their team. Conquerors earn 1 per round if a teammate or the captain reaches midfield for the first time through friendly movement.</p>'+
 '<p><b>Promote your captain.</b> Only the first XP can be earned in hand. Start the round on the field to promote once per round, even after round 12. At 1, 2 and 3 total XP, pay 2, 2 and 3 energy for ranks II, III and IV. New stats apply at reveal. New orders are available next round.</p>':'')+
 '<p><b>Summon on the left.</b> Drag a card or select it to read its ability, then choose a lit tile twice. Field up to '+(ascending?'six':'five')+'. New arrivals act next round. Red tiles mark runners two steps away. Summon there before they advance. Once a runner is one step away, you need a fighter already in play to block them.</p>'+
 '<p><b>Build your hand.</b> Open with four cards. Gain 3 energy per round and draw one after the first, up to 9 energy and five cards. Summons end after round 12.</p>'+
 '<p><b>One order each.</b> Select a tile twice to confirm. '+(movementFirst(state?.version)?'Shields and healing first, then ability moves, then ability hits. Jump out of a hit or into its path. Melee, normal steps and ranged shots follow. A push or pull cancels your step.':abilityFirst(state?.version)?'Ability moves land before melee. Normal steps follow, then ranged shots. A push or pull cancels your step. Defeated fighters lose later actions.':stagedRules(state?.version)?'Abilities first, then melee, movement and ranged shots. Defeated fighters lose later actions.':'Attacks land before moves.')+' Two moves to one tile in the same phase cancel. Hold skips your action. Each gold diamond grants one signature use.</p>'+
 (!state||state.map?'<p><b>Arena events.</b> Every fourth round, Ash Storm stops basic attacks for both sides on Ashen Strand. You can still move and use signatures. On Laurel Falls, Rising Ridge pushes fighters out of the center and blocks basic shots across it. Tap the event icon beside the map name for details.</p>':'')+
 (state?.version===previousRulesVersion?'':'<p><b>Follow an ally.</b> Confirm the front fighter’s move first. Choose Move on a neighbor, then select the ally’s tile twice. If the leader stops, the line stops. Changing a move clears the orders behind it.</p>')+
 (legacyRules(state?.version)?'':'<p><b>Basic attacks.</b> '+(stagedRules(state?.version)?'Aim in any direction. '+(tileAiming(state?.version)?'Tap an empty blue tile twice to shoot whoever moves there. Allies are safe. ':'')+'Step off the shot’s path to dodge. Moving along it can still get you hit.':'Aim along a clear row or column.')+' Range 2 and 3 fighters deal 1 less damage on adjacent tiles, minimum 1. Signatures and linked shots follow their own rules.</p>')+
 '<p><b>Review the round.</b> At Orders ready, select one of your fighters to edit its order. During replay, tap the field to pause or resume. Select an event in the log to watch from there.</p>'+
 '<p><b>Scout.</b> Blue tiles show attack range. Gold marks show skill range. When inspecting, select the same fighter to switch where available. Lost counts fallen fighters, even after revival.</p></div>'+
 '<div class="sheetTop small">Line of sight <button id="angle"></button></div>'+
 '<div id="sight"><div id="rayGrid"></div><div><b id="result"></b><p>Select a tile to add or remove '+(shotsPassAllies(state?.version)?'an enemy. Basic shots pass through allies. Enemies and cover block them.':'a fighter. Either side blocks a shot.')+' Reach ignores cover.</p></div></div>'+
 '<div class="links tail">'+(mode==='lobby'?'':'<button id="quit">Leave duel</button>')+'<button id="back">'+(mode==='lobby'?'Got it':'Resume')+'</button></div>')
 $('back').onclick=closeSheet
 if(mode==='lobby'&&!playEdition)$('back').insertAdjacentHTML('beforebegin','<a class=labLink href=expert-lab.html>Compare bots</a>')
 if($('quit')&&playEdition&&room?.saved){
  $('back').insertAdjacentHTML('beforebegin','<button id="saveExit">Save &amp; exit</button>')
  $('saveExit').onclick=room.saveAndExit
 }
 if($('quit'))$('quit').onclick=()=>{
  $('quit').textContent='Confirm exit'
  $('quit').onclick=()=>{closeSheet();returnLobby()}
 }
 drawSight()
}
function drawSight(){
 const tiles=$('rayGrid'),board={}
 const old=legacyRules(state?.version),ends=old?[24,17]:[10,22]
 if(!ends.includes(sightEnd))sightEnd=ends[0]
 const swap=ends[Number(sightEnd===ends[0])]
 tiles.classList.toggle('horizontal',sightEnd===10)
 tiles.classList.toggle('vertical',sightEnd===22)
 $('angle').textContent='Try B2 → '+label(swap)
 $('angle').onclick=()=>{sightEnd=swap;obstacles.delete(swap);drawSight()}
 tiles.classList.toggle('shallow',sightEnd===17)
 tiles.replaceChildren()
 for(let j=0;j<4;j++)for(let i=0;i<4;i++){
  const k=at(i,j),button=document.createElement('button'),obj=obstacles.has(k)
  if(obj)board[k]={k}
  button.disabled=k===8||k===sightEnd
  button.className=button.disabled?'fixed':obj?'obstacle':''
  button.setAttribute('aria-pressed',obj)
  button.setAttribute('aria-label',label(k))
  button.textContent=label(k)
  button.onclick=()=>{if(obj)obstacles.delete(k);else obstacles.add(k);drawSight()}
  tiles.append(button)
 }
 const hit=blocker(board,8,sightEnd)
 $('result').textContent=hit?'Blocked by '+label(hit.k):'B2 → '+label(sightEnd)+' is clear'
 tiles.classList.toggle('clear',!hit)
}

function dismissSheet(){
 if(playEdition){
  if($('deckPreview')&&!$('deckPreview').hidden){$('deckDismiss').click();return}
  if($('searchFighter')){cancelDraft();return}
  if($('premades')){$('menuBack').click();return}
  if(room?.hall){room.hall.back();return}
  if($('menuBack')){exitMenu();return}
 }
 closeSheet()
}
