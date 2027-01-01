function energyDiamonds(count,gain=0){
 return Array.from({length:9},(_,i)=>
  '<i class="'+(i<count?'lit':i<count+gain?'incoming':'')+'"></i>').join('')
}
function showEnergy(count){
 const meter=$('energy')
 const gain=state.round<12?Math.min(3,9-count):0
 const description=state.round>12?'Round '+state.round+' / 20':count+' of 9 energy'+(gain?', plus '+gain+' next round':'')
 // Keep the pulse running through card selections and board previews.
 if(meter.getAttribute('aria-label')===description)return
 meter.setAttribute('role','img')
 meter.setAttribute('aria-label',description)
 if(state.round>12)meter.textContent=description
 else meter.innerHTML='<small>Energy</small>'+energyDiamonds(count,gain)+'<span>'+count+'/9</span>'
}
function dealUI(){
 const count=available()
 showEnergy(count)
 $('summonTitle').textContent=state.round===12?'Last summons':state.round>12?'Battle':'Summon'
 for(let el of $('hand').querySelectorAll('.card')){
  let id=el.dataset.card
  el.className='card'+(id===card?' chosen':'')+(used(id)?' placed':'')
  el.classList.toggle('dim',!possible(id));el.classList.toggle('drawn',id===lastDraw&&!used(id));el.setAttribute('aria-pressed',card===id)
  el.querySelector('em').textContent=used(id)?label(summons.find(u=>u.id===id)?.k??orders.odysseus.k):''
 }
 if(card&&!grab?.live){
  const cost=cards[card][1]
  abilityDetails(card)
  const hint=used(card)?'Already summoned':!canAdd()?'No open positions':cost>count?'Not enough energy':
   slot==null?pressVerb()+' a lit tile to preview':pressVerb()+' '+label(slot)+' again to summon'
  footnote('Cost '+cost+' · '+count+' available',hint,[['‹ Hand',()=>selectCard(null),'backOrders']])
  return
 }
 cardDetail(null)
 const buttons=[]
 if(summons.length)buttons.push(['Undo',undo,'quiet'])
 buttons.push([roster.length?(summons.length?'Orders':'Skip summon'):summons.length?(playEdition&&room?'Lock in':'Reveal'):'Pass round',toOrders,'go'])
 if(summons.length){
  const last=summons[summons.length-1]
  footnote('Summoned · '+label(last.k),heroName(last.id),buttons)
 }
 else if(!roster.length&&state.round<12&&hand.length){
  footnote(state.round===1?'Reach the right edge':hand.length===5?'Full hand':'No fighters in play',
   count===9?'Energy full · 9 max':'Keep '+count+' energy · '+Math.min(9,count+3)+' next round',buttons)
 }else footnote('Round '+state.round+(state.round<=12&&hand.length===5?' · Full hand':''),state.round>12?'Final push':state.round===12?'Last call':(13-state.round)+' summon rounds left',buttons)
 if(!hand.length||state.round>12)$('hand').innerHTML='<div class="emptyHand">'+(state.round>12?'Final push':'Deck exhausted')+'</div>'
}
function cardDetail(id){
 const note=$('detail')
 if(id){
  const [name,,h,a,r]=cards[id]
  note.innerHTML='<strong>'+name+'</strong><small>HP</small>'+h+'<small>ATK</small>'+a+'<small>Range</small>'+r
  return
 }
 const threats=runnerWarnings()
 if(threats.length){
  note.textContent=(threats.length===1?'Runner':'Runners')+' two steps away · Summon on red'
 }else note.textContent=state.round>12?'Summoning has ended.':summons.length?'New arrivals act next round.':!canAdd()?'No open positions this round.':!hand.length?'No cards left in hand.':!hand.some(possible)?pressVerb()+' a card to read its ability.':pressVerb()+' for abilities or drag to summon.'
}
function makeHand(){
 $('hand').replaceChildren()
 for(const id of hand){
  let el=document.createElement('button')
  el.className='card';el.dataset.card=id
  el.dataset.rarity=rarity[id]
  el.setAttribute('aria-label',heroName(id)+', '+rarity[id]+', '+cards[id][1]+' energy, view '+skillTitle(id))
  el.innerHTML='<img draggable="false" alt="" src="'+portraits[id]+'"><canvas></canvas><b>'+cards[id][1]+'</b><span>'+plateName(id)+'</span><em></em>'
  if(inAscension()&&state.teams[0].captain===id){
   el.insertAdjacentHTML('beforeend','<img class="handCrown" alt="" src="'+captainCrown()+'">')
   el.setAttribute('aria-label','Captain · '+el.getAttribute('aria-label'))
  }
  drawCard(el)
  el.onclick=e=>{
   if(performance.now()<ignoreClickUntil)return
   if(!watching&&!grab)selectCard(card===id?null:id)
  }
  el.onpointerenter=e=>{
   if(wide&&mode==='deal'&&e.pointerType==='mouse'&&!card&&!grab)cardDetail(id)
  }
  el.onpointerleave=()=>{if(wide&&mode==='deal'&&!card&&!grab)cardDetail(null)}
  el.onpointerdown=e=>beginDrag(e,id)
  el.oncontextmenu=e=>e.preventDefault()
  el.onlostpointercapture=e=>{if(grab?.pointer===e.pointerId)cancelGrab()}
  $('hand').append(el)
 }
}
function selectCard(id){
 if(mode!=='deal'||id&&!hand.includes(id))return
 const previous=card
 clearLift();card=id;slot=null;hover=null;render()
 if(!grab&&id)$('signature').focus({preventScroll:true})
 else if(!id&&previous)handCard(previous)?.focus({preventScroll:true})
}
function undo(){
 summons.pop();selectCard(null)
}
function toOrders(){
 if(mode!=='deal')return
 clearLift();finishEntrance();card=slot=hover=null
 // Banking energy can leave the board in deal mode while the bot plans.
 if(!roster.length){$('goals').hidden=true;reveal();return}
 mode='plan'
 selectHero(roster.find(id=>!orders[id])||roster[0])
}
function selectHero(id){
 if(mode!=='plan')return
 active=id
 pending=null;action=''
 setAction(choices(id,'hit').some(o=>!o.tileShot)?'hit':choices(id,'walk').length?'walk':'hold')
}
let beforeSkill
function backToOrders(){
 if(beforeSkill?.id===active){
  action=beforeSkill.action;pending=beforeSkill.pending;render()
 }else selectHero(active)
 $('commands').querySelector('.skill').focus({preventScroll:true})
}
function setAction(next){
 if(mode!=='plan')return
 if(next==='hold'&&action==='hold'&&pending){accept();return}
 if(next==='hold'&&choices(active,next).length>1){
  action=next;pending=null;render();chooseCell(start[active].k);return
 }
 if(next==='skill'&&action!=='skill')beforeSkill={id:active,action,pending}
 action=next
 pending=next==='hold'?choices(active,next)[0]:null
 render()
 if(next==='skill')$('signature').focus({preventScroll:true})
 else if(next==='hit')$('commands').querySelector('.hit').focus({preventScroll:true})
}
// Either marked enemy can be the first tap. Keep the canonical engine key
// for validation and remember only the tapped square for confirmation.
function aimCell(o){return o?.aim??o?.k}
function chooseCell(k){
 if(mode==='ready'){
  const id=roster.find(id=>start[id].k===k)
  if(id&&orders[id])edit(id)
  return
 }
 if(mode==='deal'){selectSlot(k);return}
 if(mode==='inspect'||mode==='waiting'){
  const fighter=lookup(planning(),k)
  if(mode==='inspect'&&fighter&&fighter.id===inspectIds[inspecting]&&canInspectSkill(fighter)){
   inspectSkill=!inspectSkill
   render()
  }else if(fighter)inspectSide(+fighter.foe,fighter.id)
  else if(mode==='inspect')closeThreat()
  return
 }
 if(mode!=='plan')return
 let unit=lookup(planning(),k)
 if(aimCell(pending)===k){accept();return}
 const listForAction=choices(active,action)
 if(unit&&roster.includes(unit.id)&&unit.id!==active&&!listForAction.some(o=>o.k===k)){selectHero(unit.id);return}
 if(unit&&used(unit.id)){inspectSide(0,unit.id);return}
 const list=listForAction.filter(o=>o.k===k||
  o.kind==='monte'&&o.second===k||
  o.kind==='ares'&&o.targets.includes(unit?.id)||
  o.kind==='hades'&&o.hits.some(h=>h.victim===unit?.id))
 if(list.length>1){
  const monte=list[0].kind==='monte',backup=list[0].tileShot
  const info=monte?'First tile · '+label(k)+'. Choose the other tile on the left, then tap where the real Wukong will be.':backup?'Choose a second tile in case the first shot misses.':skillCopy(active)
  showSheet('<div class="sheetTop">'+(backup?'Backup shot':skillTitle(active))+'<small>'+label(k)+'</small></div><p>'+info+'</p><div id="variants"></div><div class="links tail"><button id="back">Back</button></div>')
  if(monte)$('variants').className='monteVariants'
  if(backup)$('variants').className='backupVariants'
  const rows=new Map()
  $('back').onclick=closeSheet
  for(const o of list){
   const b=document.createElement('button')
   b.onclick=()=>{closeSheet();pending=o.k===k?o:{...o,aim:k};render()}
   if(monte){
    const other=label(o.k===k?o.second:o.k)
    if(!rows.has(other)){
     const row=document.createElement('div')
     row.innerHTML='<strong>+ '+other+'</strong>'
     $('variants').append(row);rows.set(other,row)
    }
    b.textContent=label(o.real)
    b.setAttribute('aria-label','Also '+other+' · Real '+label(o.real))
    rows.get(other).append(b)
   }else{
    b.textContent=backup?o.second==null?'No backup':label(o.second):orderDetail(active,o)
    $('variants').append(b)
   }
  }
  return
 }
 let option=list[0]
 if(!option&&unit?.foe){inspectSide(1,unit.id);return}
 if(!option&&action==='skill'){
  if(unit?.id===active){backToOrders();return}
  if(listForAction.length)tell('Choose a highlighted target')
  return
 }
 if(!option){
  let alternate=unit?.foe?'hit':unit?.id===active?'hold':'walk'
  option=choices(active,alternate).find(o=>o.k===k)
  if(option)action=alternate
 }
 if(!option){
  if(Object.values(orders).some(o=>o.to===k))tell('An ally has reserved that square')
  else {pending=null;if(action==='hold'){action='walk'}render()}
  return
 }
 pending=option;render()
 if(action==='hit'&&!pending.tileShot)$('signature').focus({preventScroll:true})
}
function releaseOrder(id){
 // Clear the whole tail before picking the next unordered fighter. This
 // also covers a signature taking over a teammate's existing walk.
 const follower=roster.find(other=>orders[other]?.follow===id)
 const cleared=follower?1+releaseOrder(follower):0
 const parent=orders[id]?.assist
 if(parent&&orders[parent]?.link===id)delete orders[parent]
 for(const other of roster)if(orders[other]?.assist===id)delete orders[other]
 delete orders[id]
 return cleared
}
function accept(){
 if(mode!=='plan'||!pending)return
 const confirmed=active
 if(pending.aim!=null){pending={...pending};delete pending.aim}
 const sameStep=pending.kind==='walk'&&!pending.skill&&orders[active]?.kind==='walk'&&
  !orders[active].skill&&orders[active].to===pending.to
 let cleared=sameStep?0:releaseOrder(active)
 if(pending.link){
  cleared+=releaseOrder(pending.link)
  orders[pending.link]=linkedShot(pending,active)
 }
 if(playEdition&&pending.kind==='walk')boardAudio.effect('confirm')
 orders[active]=pending;pending=null
 const next=roster.find(id=>!orders[id])
 if(next)selectHero(next)
 else ready()
 if(cleared)tell(cleared===1?'Follow order cleared':cleared+' follow orders cleared')
 // The marker stays until revised. Only a new confirmation gets the accent.
 if(!abridge.matches)$('order-'+confirmed).animate([
  {transform:'scale(1.32)',filter:'brightness(1.7)'},{transform:'scale(1)',filter:'brightness(1)'}
 ],{duration:350,easing:'ease-out'})
}
function orderDetail(id,o){
 if(o.part)return o.choice+' · '+(o.kind==='hold'?'Hold':'Move to '+label(o.to))
 if(o.kind==='monte')return label(o.k)+' + '+label(o.second)+(o.real==null?'':' · Real '+label(o.real))
 if(o.kind==='sentence')return short(o.victim)+' · '+o.amount+' after next Move'
 if(o.kind==='leonardo'&&inAscension())return short(o.victim)+' → '+label(o.landing)+' · '+(o.other?'Shoot '+short(o.other):'Hold')
 if(o.tileShot&&o.second!=null)return label(o.k)+' · Backup '+label(o.second)
 if(o.tileShot)return label(o.k)+' · '+o.amount+' damage if an enemy lands here'
 const type=baseId(id)
 if(o.skill){
  if(inAscension()&&type==='odin')return 'Hit for 3 · '+o.choice+' for 2 next round'
  if(inAscension()&&type==='zeus')return o.choice+' · '+o.hits.map(h=>short(h.victim)+' −'+h.amount).join(' · ')
  if(type==='thor'&&earlyReturns(state.version))return label(o.k)+(state.round<19?' · Returns in R'+(state.round+2)+' Abilities':' · No return before round limit')
  if(type==='hermes')return label(o.to)+' · '+short(o.link)+' to '+label(o.landing)+' · Both orders'
  if(type==='heimdall')return 'Guard '+label(o.to)+' · Clash stops both'
  if(type==='athena'&&!legacyRules(state.version))return short(o.victim)+' +4 · '+short(o.other)+' +3 (+2 next if adjacent)'
  if(type==='athena')return short(o.victim)+' +3 now · '+short(o.other)+' +2 if adjacent'
  if(type==='hercules'&&!o.other)return short(o.victim)+' −3 · Push away'
  if(type==='ares')return o.targets.map(short).join(' + ')+' · 0, 2 or 3 each'
  if(type==='hades')return o.hits.map(h=>label(h.grave)+' '+short(h.spirit)+' → '+short(h.victim)+' −'+h.amount).join(' · ')
 }
 if(o.follow)return 'Follow '+short(o.follow)+' to '+label(o.to)
 if(o.kind==='hold')return 'Hold position'
 if(o.kind==='palm')return (earlyReturns(state.version)?'R'+(state.round+2)+' Abilities':'Next round')+' · 3 to all enemies, 1 for Hold'
 if(o.mark!=null&&earlyReturns(state.version))return 'Hit for 3 · Row '+(o.mark+1)+' takes 2 next Abilities'
 if(o.kind==='walk')return label(start[id].k)+' → '+label(o.to)+(o.link?' with '+short(o.link):'')
 if(o.kind==='vanish')return 'Vanished'
 if(o.kind==='piper'){
  const v=start[o.victim]
  if(o.preview===v.k)return short(o.victim)+' · path blocked'
  return short(o.victim)+' '+label(v.k)+' → '+label(o.preview)+(lookup(start,o.preview)?' · blocked':goalFor(v,o.preview)?' · cannot score':progressOf({...v,k:o.preview})>progressOf(v)?' · toward goal':'')
 }
 if(o.passenger)return short(o.passenger)+' · '+cards[o.passenger][1]+' energy · '+label(o.k)
 if(o.revive)return short(o.revive)+' · 3 HP'
 if(o.second!=null)return label(o.k)+' + '+label(o.second)
 if(o.link&&isBasic(o.order))return short(o.link)+' shoots '+short(o.victim)
 if(o.targets)return [o.choice,...o.targets.map(short)].filter(Boolean).join(' · ')
 if(o.hits?.length)return o.hits.map(h=>short(h.victim)+' −'+h.amount).join(' · ')
 if(o.other)return short(o.victim)+' + '+short(o.other)
 return [o.choice,o.victim!==id?short(o.victim):label(o.k),o.landing!=null?'→ '+label(o.landing):'',o.link?'Hold':''].filter(Boolean).join(' ')
}
function describe(id,o){
 if(o.part)return orderDetail(id,o)
 if(o.assist&&baseId(o.assist)==='hermes')return 'Fly with Hermes'
 if(o.kind==='hold')return 'Hold position'
 if(o.tileShot||o.follow)return orderDetail(id,o)
 if(o.skill)return (o.kind==='sentence'?'Death Sentence':skillTitle(id))+' · '+orderDetail(id,o)
 return o.kind==='walk'?'Move to '+label(o.to):'Attack '+short(o.victim)
}
function paintReview(){
 const board=planning()
 clean();body(board);markLanes(state.marks);orderPins();placeTargets(board)
}
function ready(){
 mode='ready';sections();paintReview()
 const details=roster.map(id=>eventLine(id,describe(id,orders[id]),true))
 if(promoteQueued)details.unshift(eventLine(state.teams[0].captain,'Promote to '+rankNumber[state.teams[0].rank+1]+' · '+promotionCost(state,0)+' energy'))
 story('Orders ready',details,roster.length+' / '+roster.length)
 for(const row of $('events').querySelectorAll('[data-edit]'))row.onclick=()=>{
  if(mode==='ready')edit(row.dataset.edit)
 }
 const hint=pressVerb()+' a fighter or order to edit'
 if(playEdition&&room){
  footnote('Round '+state.round,hint,[['Edit',edit,'quiet'],['Lock in',reveal,'go']])
  return
 }
 footnote('Auto-reveal',hint,[['Edit',edit,'quiet'],['Reveal',reveal,'go']])
 $('time').getAnimations().forEach(a=>a.cancel())
 if(!abridge.matches)$('time').animate([{transform:'scaleX(1)'},{transform:'scaleX(0)'}],3100)
 editTimer=setTimeout(reveal,3100)
}
function stopTimer(){
 clearTimeout(editTimer);$('time').getAnimations().forEach(a=>a.cancel())
}
function edit(id=active){
 stopTimer();mode='plan';active=id
 // Keep a chain intact until a changed step is confirmed. Other orders
 // release their reservations immediately, as before.
 if(!orders[active]?.follow&&!roster.some(id=>orders[id]?.follow===active))releaseOrder(active)
 selectHero(active)
}
function planUI(){
 const id=active,u=start[id],range=basicRange(u,rosterFor(state.version)),power=actionTitle(id,u)
 if(action==='skill'){
  showSignature(id,u)
  return
 }
 if(action==='hit'&&pending&&!pending.tileShot){
  const enemy=start[pending.victim]
  abilityDetails(enemy.id,enemy)
  const heel=inAscension()&&baseId(enemy.id)==='achilles'
  const detail=heel&&atHeel(enemy,u.k)?'Heel strike · Lethal through shields':
   heel&&fighterKits.achilles.guards(enemy,u.k)?'Guarded from this angle':fighterStats(enemy)
  const attack='<em class="attacker">'+plateName(id)+'</em> → <em class="target">'+plateName(baseId(enemy.id))+'</em>'
  footnote(attack+' <em>'+pressVerb()+' again to attack</em>',heel?detail:'Target '+fighterStats(enemy),[['‹ Orders',()=>setAction('hit'),'backOrders']])
  return
 }
 $('actor').src=assets[id]
 document.querySelector('.heroTitle').textContent=short(id)
 document.querySelector('.role').textContent=label(u.k)+' · '+chargeLabel(u)+(u.aegis?' · '+u.aegis+' ward':'')
 showStats($('bio'),id,u)
 for(const b of $('commands').children){
  const a=b.dataset.action;b.setAttribute('aria-pressed',a===action)
  if(a==='skill')b.lastChild.textContent=id==='hades'?'Underworld':power
  // Count aimed shots at empty tiles and attacks granted by spotting.
  const unavailable=choices(id,a).length===0
  if(a==='hit'){
   const storm=eventAt(state.map,state.round)==='storm'
   b.disabled=storm&&unavailable
   b.lastChild.textContent=storm?(b.disabled?'Attack · Storm':'Spotted shot'):'Attack'
  }
  b.classList.toggle('unavailable',unavailable)
  b.setAttribute('aria-label',(a==='skill'?power+' details':b.textContent)+(unavailable?', unavailable':''))
 }
 if(pending?.follow){
  const leader=pending.follow
  footnote(pressVerb()+' again to follow',orderDetail(id,pending),[['Edit '+short(leader),()=>selectHero(leader),'backOrders']])
  return
 }
 const title=action==='hold'?'Hold position':action==='walk'?'Move':'Attack · Range '+range
 let desc=action==='walk'?choices(id,'walk').length?'Choose a lit square':'No free tiles':choices(id,'hit').length?'Choose a target':'No clear targets in range'
 if(action==='hit'&&range>1&&stagedRules(state.version))desc=choices(id,'hit').length?(tileAiming(state.version)?'Aim at an enemy or an empty blue tile':'Aim freely · Step off the line to dodge'):'No clear shot within range'
 if(action==='hit'&&range>1&&straightOnly(state.version))desc=choices(id,'hit').length?'Straight shots · −1 up close (min 1)':'No clear shot in a row or column'
 if(action==='walk'&&choices(id,'walk').some(o=>o.follow))desc='Choose a tile or follow a moving ally'
 let hint=''
 if(pending){
  const o=pending
  desc=orderDetail(id,o)
  hint=pressVerb()+' again to '+(o.kind==='hold'?'hold':o.kind==='walk'?'move':'attack')
 }
 const count=Object.keys(orders).length
 footnote((orders[id]?'Revise':(count+1)+' / '+roster.length)+' · '+title,desc,hint?[[hint]]:[['Summons',backToDeal,'quiet']])
 $('desc').classList.toggle('compact',desc.length>53)
}
function backToDeal(){
 pending=active=null;mode='deal';render()
}
function fighterStats(u){
 const roster=rosterFor(state.version),hp=maxHearts(u,roster),atk=roster[u.id][3]+rankDamage(u),range=basicRange(u,roster)
 return 'HP '+u.hp+'/'+hp+' · ATK '+(atk+(u.bonus||0))+' · Range '+range
}
function showStats(panel,id,u){
 const roster=rosterFor(state.version),[,,baseHP,atk,range]=roster[id]
 const hp=u?maxHearts(u,roster):baseHP
 const [health,attack,reach]=panel.querySelectorAll('.stats b')
 const current=u?.hp??hp,bonus=u?rankDamage(u)+(u.bonus||0):0
 health.textContent=current+'/'+hp
 health.classList.toggle('down',current<hp)
 health.classList.toggle('up',current>hp)
 attack.textContent=atk+bonus
 attack.classList.toggle('up',bonus>0)
 attack.classList.toggle('down',bonus<0)
 reach.textContent=u?basicRange(u,roster):range
}
function abilityDetails(id,u){
 const panel=$('signature'),power=actionTitle(id,u)
 const info=power==='Death Sentence'?fighterKits.reaper.ascend.split(' · ')[1]:skillCopy(id)
 showStats(panel,id,u)
 panel.classList.toggle('rival',!!u?.foe)
 const wave=mode==='plan'&&active===id&&pending?.kind==='poseidon'
 abilityDemo.show(baseId(id),!!u?.foe,wave?pending.choice.startsWith('Pull'):undefined,u?.rank||0)
 skillReference(id,u)
 $('powerName').classList.toggle('long',power.length>20)
 const status=u?[u.foe?'Rival':'Ally',label(u.k)]:[]
 if(u&&(u.foe||mode==='inspect'))status.push(!start[id]?'New':chargeLabel(u))
 $('identity').firstElementChild.textContent=plateName(baseId(id))
 $('identity').lastElementChild.textContent=status.join(' · ')
 $('powerName').textContent=power
 showSkillReach(skillPattern(id))
 panel.classList.toggle('skillView',mode==='inspect'&&inspectSkill)
 $('powerInfo').textContent=info
 panel.classList.toggle('dense',info.length>145)
}
function showSignature(id,u){
 const options=choices(id,'skill')
 abilityDetails(id,u)
 let title='Aim',desc=({
  athena:'Choose the first ally, then their shield partner',
  poseidon:'Choose the middle tile of the wave',
  hades:'Choose a target, then one or two grave shots',
  hermes:'Pick a landing · Your ally also spends an order',
  heimdall:'Choose a home tile to contest',
  hercules:'Strike and push · Line up two for a collision',
  ares:'Mark one or two enemies who may trade blows'
 })[id]||(options.every(o=>o.k===u.k)?pressVerb()+' '+short(id)+' to preview':pressVerb()+(skillPattern(id)?' a target with an arrow':' a lit tile to preview'))
 if(!options.length){
  title='Signature'
  desc=!u.ready?'Already used':chargeLabel(u)==='Passive'?'Triggers automatically':'No eligible target'
  if(inAscension()&&id==='reaper')desc=u.rank!==4?'Harvest souls on each first defeat':!u.ready?'Sentence spent':!u.souls?'Harvest a soul first':'No eligible target'
  if(u.monte)desc=u.king?'Attack to reveal yourself':'Decoys can only move or hold'
 }else if(pending){
  title=pressVerb()+' again to cast'
  desc=orderDetail(id,pending)
 }
 if(inAscension()&&options.length&&!pending){
  if(id==='wukong')desc='Choose the first of two lit tiles'
  if(id==='reaper')desc='Mark a rival anywhere · '+u.souls+' souls'
  if(id==='mermaid')desc=pressVerb()+' Mermaid to sing'
 }
 footnote(title,desc,[['‹ Orders',backToOrders,'backOrders']])
 $('desc').classList.toggle('compact',desc.length>53)
}
function moveFacing(from,to){
 if(X(from)===X(to))return to>from?2:0
 return X(to)>X(from)?1:3
}
// Count confirmed attackers, not predicted damage. A chain can mark several
// enemies, but even two of Hades' spirits count once on the same enemy.
function attackTargets(o){
 if(o.hits)return new Set(o.hits.map(h=>h.victim))
 // These targeted strikes depend on the other player's hidden orders.
 if(o.kind==='ares')return o.targets
 if(o.kind==='suntzu')return [o.victim,o.other]
 if(['billy','beowulf','musashi','horseman'].includes(o.kind))return [o.victim]
 return []
}
function orderPins(){
 const incoming=new Map()
 for(const [id,o] of Object.entries(orders)){
  if(mode==='plan'&&(id===active||o.assist===active))continue
  for(const target of attackTargets(o)){
   if(start[target]?.foe)incoming.set(target,(incoming.get(target)||0)+1)
  }
  const [x,y]=foot(start[id].k)
  const to=o.assist==='hermes'?orders.hermes.landing:o.to
  const icon=o.follow?followArrow:to!=null?lead:o.kind==='hold'||o.kind==='wall'||o.kind==='shield'?waitMark:bladeMark
  const dir=to!=null?moveFacing(start[id].k,to):0
  const pin=makeCanvas(28,16),c=pin.getContext('2d')
  pin.className='orderPin';pin.id='order-'+id
  pin.setAttribute('aria-hidden','true')
  position(pin,round(x-25),round(y-12))
  glyph(c,orderCheck,8,8,0,jade)
  glyph(c,icon,22,8,dir,o.skill?gold:o.kind==='hit'?amber:sky)
  $('bodies').append(pin)
  if(to!=null)skin(to,jade,'open')
  else if(o.kind==='hades')for(const h of o.hits)route(ink,h.grave,start[h.victim].k,gold)
  else if(o.kind==='ares')for(const t of o.targets)skin(start[t].k,gold,'aim')
  else if(o.tileShot||o.victim&&o.victim!==id)route(ink,start[id].k,o.k,o.skill?gold:amber)
 }
 for(const [target,count] of incoming)attackPin(start[target],count)
}
// Summons don't block shots until the next round. Use the same starting
// position and sight test as legal(), even while previewing reserved tiles.
function attackRange(id,k,targets=[]){
 const roster=rosterFor(state.version),r=start[id]?basicRange(start[id],roster):roster[id][4],index=planIndex()
 const foe=start[id]?.foe??false
 for(const tile of cells){
  if(tile===k)continue
  if(targets.some(o=>!o.tileShot&&o.k===tile)){rangeLabels.set(tile,', Attack target');continue}
  if(distance(k,tile)>r*r)continue
  if(index.straightOnly&&!straight(k,tile)||!eventAllows(index.tiles.event,k,tile))continue
  const occupant=index.tiles[tile]
  if(basicBlocker(start,k,tile,index.tiles,foe)){
   if(occupant&&occupant.foe!==foe)blockedMark(tile)
  }else{
   skin(tile,sky,'open')
   rangeLabels.set(tile,', Attack range')
  }
 }
}
function crownClearance(id){
 return start[id]?.rank&&!$('u-'+id)?.classList.contains('stacked')?13:0
}
function boardOrders(){
 const id=active,u=start[id],k=u.k,[x,y]=foot(k),size=unitSize(id)
 const opts=choices(active,action),board=planning()
 if(action==='hit')attackRange(id,k,opts)
 if(action==='skill'&&u.ready&&!pending)skillRange(id,k,opts)
 if(pending?.preview!=null){
  skin(pending.preview,gold,'set')
  if(start[pending.victim].k!==pending.preview)route(ink,start[pending.victim].k,pending.preview,gold)
 }
 if(pending?.kind==='poseidon'){
  const d=waveAxis(pending),{tiles,walls}=planIndex()
  for(const t of [pending.k-d,pending.k,pending.k+d])skin(t,gold,'set')
  for(const target of pending.targets){
   const v=start[target],to=waveLanding(u,v.k,pending)
   if(to==null||tiles[to]||walls.has(to)||goalFor(v,to))blockedMark(v.k)
   else{
    skin(to,sky,'open')
    const [x,y]=mid(to)
    glyph(ground,step,round(x),round(y),moveFacing(v.k,to),sky)
   }
  }
 }
 if(action==='skill'&&baseId(id)==='cerberus')for(const t of cells){
  if(inBiteZone(u,t,legacyRules(state.version)))skin(t,gold,'open')
 }
 if(pending?.hits&&pending.to!=null){
  skin(pending.to,gold,'set')
  route(ink,k,pending.to,gold)
 }
 if(pending?.targets)for(const t of pending.targets)skin(start[t].k,gold,'set')
 if(pending?.link)skin(start[pending.link].k,sky,'set')
 if(pending?.landing!=null)skin(pending.landing,gold,'set')
 if(pending?.second!=null)skin(pending.second,gold,'set')
 if(pending?.other)skin(start[pending.other].k,gold,'set')
 if(pending?.mark!=null||pending?.column!=null)markLanes([{lane:pending.mark,column:pending.column,foe:false}])
 if(pending?.hits){
  let from=k
  for(const h of pending.hits){
   const target=start[h.victim].k
   skin(target,amber,'aim')
   if(h.spirit){skin(h.grave,gold,'set');route(ink,h.grave,target,gold)}
   if(id==='zeus'&&from!==k)route(ink,from,target,gold)
   from=target
  }
 }
 commandFocus(u)
 orderPins()
 const aims=new Map(opts.map(o=>[o.k,o]))
 for(const o of opts)if(o.kind==='monte'&&!aims.has(o.second))aims.set(o.second,{...o,k:o.second})
 for(const o of aims.values()){
  if(pending?.kind==='poseidon'&&pending.k!==o.k)continue
  const lit=aimCell(pending)===o.k
  if(o.kind==='monte'){
   skin(o.k,lit||pending?.second===o.k||pending?.k===o.k?gold:sky,lit?'set':'open')
   glyph(ink,focus,...mid(o.k).map(round),0,lit?gold:sky)
   continue
  }
  if(o.tileShot){
   if(lit){
    skin(o.k,amber,'set')
    route(ink,k,o.k,amber)
    glyph(ink,focus,...mid(o.k).map(round),0,amber)
   }
   continue
  }
  if(o.kind==='walk'){
   let [px,py]=mid(o.to),q=moveFacing(k,o.to)
   skin(o.to,lit?gold:jade,lit?'set':'open')
   if(o.follow){
    // Keep the cue to the side of the teammate instead of over their face.
    const [a,b]=foot(o.to)
    const side=X(o.to)>3?-1:1
    const cx=round(a+side*18),cy=round(b-18)
    if(lit)hoverCue(followArrow,cx,cy,q,gold)
    else glyph(ground,followArrow,cx,cy,q,jade)
    continue
   }
   let art=step,lift=2
   if(o.to===k-7){
    const edge=view(X(k),Y(k)-1)[1],free=y-size-6-edge
    if(free<26)art=free<21?smallStep:shortStep
    if(free<21)lift=1.25
    py=min(py,edge+free/2+1)
   }
   if(o.to===k+7)py=max(py,y+17)
   // Leave room for the bar of a fighter in the next row, even on short screens.
   const neighbor=lookup(board,o.to+7)
   if(neighbor&&neighbor.id!==id){
    const p=pose(neighbor,board)
    if(!p.crowded)py=min(py,p.y-p.size-6-(lit?12:7))
   }
   if(o.skill&&id==='mulan'){
    const below=Y(o.to)>Y(k)
    if(lit)hoverCue(diagonal,px,py,below?1:0,gold,lift)
    else glyph(ground,bend,round(px),round(py),below?1:0,jade)
   }else if(lit)hoverCue(art,px,py,q,gold,lift)
   else glyph(ground,lead,round(px),round(py),q,jade)
  }else if(o.kind==='hold'||o.kind==='wall'||o.kind==='clones'||o.k===k){
   const arrowY=y-size-19-crownClearance(id)
   if(lit)hoverCue(o.kind==='hold'?hourglass:focus,x,arrowY)
   else glyph(ink,focus,round(x),round(arrowY),0,gold)
  }else{
   const p=o.skill?gold:amber,[a,b]=foot(o.k)
   const arrowY=b-unitSize(o.victim||id)-crownClearance(o.victim)
   skin(o.k,p,lit?'set':'aim')
   if((lit||opts.length===1)&&!['hades','poseidon'].includes(o.kind))route(ink,k,o.k,p)
   if(lit){
    baseRing(ground,a,b,22,4,p)
    hoverCue(focus,a,arrowY-18,0,p)
   }else{
    glyph(ink,focus,round(a),round(arrowY-15),0,p)
   }
  }
 }
}
function placeTargets(board=planning()){
 const threats=mode==='deal'?runnerWarnings():[]
 for(let el of $('hit').children){
  const k=+el.dataset.k,u=lookup(board,k),[x,y]=mid(k)
  const h=view(0,Y(k)+1)[1]-view(0,Y(k))[1]
  const w=view(1,Y(k)+.5)[0]-view(0,Y(k)+.5)[0]
  const on=mode==='plan'?aimCell(pending)===k:mode==='deal'&&slot===k
  let cy=y
  if(mode==='plan'&&k===start[active].k-7)cy-=3
  position(el,round(x),round(cy));el.style.width=round(w)+'px';el.style.height=round(h)+'px'
  el.className=on?'previewCell':''
  if(mode==='ready'){
   const editable=u&&roster.includes(u.id)&&orders[u.id]
   if(editable)el.className='revise'
   el.removeAttribute('aria-current')
   el.setAttribute('aria-label',editable?'Edit '+heroName(u.id)+' · '+describe(u.id,orders[u.id]):'')
   continue
  }
  if(on&&(u||mode==='deal')&&!lookup(board,k-7)){
   el.classList.add('overhead')
   el.style.setProperty('--marker-y',($('cue').offsetTop+18-round(cy)+round(h)/2)+'px')
  }
  const current=mode==='plan'&&u?.id===active||mode==='inspect'&&u?.id===inspectIds[inspecting]
  const grave=!u&&state.marks.find(m=>m.kind==='grave'&&m.k===k&&openGrave(m,board))
  el.setAttribute('aria-current',String(current))
  const order=mode==='plan'&&u&&!current&&orders[u.id]
  const follow=order&&action==='walk'&&choices(active,'walk').find(o=>o.follow===u.id)
  const status=u&&$('u-'+u.id)?.querySelector('.conditions')?.getAttribute('aria-label')
  const count=u?.foe&&$('attacks-'+u.id)?.dataset.count
  el.setAttribute('aria-label',(current&&mode==='plan'?'Commanding ':'')+(on?'Confirm ':'')+(u?(u.foe?'Rival ':'')+heroName(u.id)+' '+u.hp+' HP, ':grave?heroName(grave.id)+' grave, ':'')+label(k)+
   (rangeLabels.get(k)||'')+
   state.marks.filter(m=>m.kind!=='grave'&&(m.k===k||m.lane===Y(k))).map(m=>', '+skillTitle(m.id||uid('odin',m.foe))).join('')+
   (status?', '+status:'')+
   (current&&mode==='inspect'&&canInspectSkill(u)?', select again for '+(inspectSkill?'attack':skillTitle(u.id))+' range':'')+
   (threats.includes(k)?', Runner two steps away, summon here to block':'')+
   (follow?', '+describe(active,follow):'')+(order?', Order set, '+describe(u.id,order):'')+(count?', '+count+(count==='1'?' attacker':' attackers')+' confirmed':''))
 }
}

const stopGlyph=[
 '###.....###',
 '#wg#...#wg#',
 '#gyg#.#gyg#',
 '.#gyg#gyg#.',
 '..#gyyyg#..',
 '...#gyg#...',
 '..#gyyyg#..',
 '.#gyg#gyg#.',
 '#gyg#.#gyg#',
 '#yc#...#yc#',
 '###.....###']
function blockedMark(k){
 const [x,y]=foot(k)
 glyph(ink,stopGlyph,round(x+15),round(y-8),0,amber)
}
let inspectIds=[],inspecting=0,inspectReturn,inspectSkill=false
const canInspectSkill=u=>u.ready&&!!skillPattern(u.id)
function inspectSide(side,id){
 if(grab||!['deal','plan','inspect','waiting'].includes(mode)||!$('sheet').hidden)return
 inspectIds=mine(planning(),side).map(u=>u.id)
 if(!inspectIds.length){
  const lost=inAscension()?' · Lost '+teamLosses(state.teams[side]):''
  tell((side?'No rivals in play':'No active allies')+(lost||' yet'))
  return
 }
 inspecting=max(0,inspectIds.indexOf(id))
 inspectSkill=false
 if(lift)selectCard(null)
 if(mode!=='inspect')inspectReturn=mode
 mode='inspect'
 render()
 $('signature').focus({preventScroll:true})
}
function closeThreat(){
 mode=inspectReturn;render()
}
function showThreat(){
 const board=planning(),id=inspectIds[inspecting],u=board[id]
 body(board)
 warnings(state.marks)
 markLanes(state.marks)
 const heel=inAscension()&&baseId(id)==='achilles'
 if(inspectSkill)skillRange(id,u.k)
 else attackRange(id,u.k)
 if(heel)for(const k of cells)if(atHeel(u,k)){
  skin(k,scarlet,'aim')
  rangeLabels.set(k,', Lethal heel attack from here')
 }
 skin(u.k,gold,'set')
 baseRing(ink,...foot(u.k),21,4,gold)
 if(baseId(id)==='gingerbread'&&u.ready&&start[id])for(const o of legal(start,u,state.round,planIndex()))if(o.skill)skin(o.k,gold,'aim')
 battleArt.props(state.marks.filter(m=>m.k!=null))
 placeTargets(board)
 abilityDetails(id,u)
 const controls=[['‹ Back',closeThreat,'quiet']]
 if(inspectIds.length>1)controls.push(['Next',()=>inspectSide(+u.foe,inspectIds[(inspecting+1)%inspectIds.length]),'go'])
 const storm=eventAt(state.map,state.round)==='storm'
 let title=start[id]?plateName(baseId(id)):'Acts next round'
 if(canInspectSkill(u))title=pressVerb()+' '+plateName(baseId(id))+' for '+(inspectSkill?'attack':'skill')+' range'
 if(!inspectSkill&&u.foe&&inspectReturn==='plan'&&action==='hit'){
  const from=start[active].k,obstacle=basicBlocker(start,from,u.k,planIndex().tiles,start[active].foe)
  if(distance(from,u.k)>basicRange(start[active],rosterFor(state.version))**2)title='Out of range'
  else if(straightOnly(state.version)&&!straight(from,u.k))title='Aim along a row or column'
  else if(obstacle)title='Blocked by '+(obstacle.cover?'cover':short(obstacle.id))+' on '+label(obstacle.k)
 }
 const detail=heel?'Red tiles · Achilles’ heel':inspectSkill?'Showing skill range':storm&&start[id]?'Ash Storm · No basic attacks':'Showing attack range'
 footnote(title,detail,controls)
}
