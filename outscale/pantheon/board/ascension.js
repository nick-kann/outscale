// Match presentation always follows the deal, including a resumed friend's game.
// The menu choice applies only when creating a match.
const inAscension=()=>playEdition&&state?.version===captainRulesVersion
const skillTitle=id=>inAscension()?ascensionSkill(baseId(id)):cards[id][5]
const skillCopy=id=>inAscension()?ascensionText(baseId(id)):cards[id][6]
const rankNumber=['','I','II','III','IV']
const rankName=['','Captain','Veteran','Awakening','Ascension']
let promoteQueued=false
const currentPlan=()=>({orders,drops:summons,...(promoteQueued?{promote:true}:{})})
const canPlanPromotion=()=>['plan','deal','ready'].includes(mode)&&!grab&&!labPending?.wait
function setupCaptainHud(){
 for(const [s,side] of [...document.querySelectorAll('header .side')].entries()){
  const b=document.createElement('button')
  b.className='captainBadge';b.hidden=true
  b.innerHTML='<img alt=""><canvas aria-hidden="true"></canvas><canvas class="captainXP" width="43" height="13" aria-hidden="true"></canvas>'
  b.onclick=()=>openCaptain(s)
  side.append(b)
 }
 for(const id of ['monkey1','monkey2','r-monkey1','r-monkey2'])assets[id]=assets.wukong
}
function drawExperience(canvas,xp){
 const c=canvas.getContext('2d')
 c.clearRect(0,0,canvas.width,canvas.height)
 for(let i=0;i<3;i++){
  const x=i*15+6,lit=i<xp
  for(let j=-6;j<=6;j++){
   const d=6-abs(j)
   pix(c,x-d,j+6,'#160f1e',2*d+1)
   if(d)pix(c,x-d+1,j+6,lit?(j<1?'#ffeb94':'#c67b2a'):(j<1?'#d3bb9f':'#967888'),2*d-1)
   if(d>2)pix(c,x-d+3,j+6,lit?'#ffbc36':'#271d30',2*d-5)
  }
  if(lit)pix(c,x-2,4,'#fff9cc',3,3)
 }
}
function captainHud(contact=false){
 if(!playEdition)return
 const on=inAscension()
 preview.classList.toggle('ascending',on)
 for(const [s,b] of [...document.querySelectorAll('.captainBadge')].entries()){
  b.hidden=!on
  const limit=$(s?'rightLimit':'leftLimit')
  if(limit.textContent!==(on?'6':'5'))limit.textContent=on?'6':'5'
  if(!on)continue
  const team=state.teams[s],id=team.captain
  const promoted=mode==='film'&&(contact||film.some((b,i)=>b.type==='promotion'&&(i<beat||i===beat&&!b.beforeContact)))
  const rank=(mode==='end'||promoted)&&nextState?.teams[s].rank||team.rank
  const xp=mode==='end'?nextState.teams[s].xp??team.xp:team.xp
  const queued=!s&&canPlanPromotion()&&promoteQueued
  const cost=!s&&canPlanPromotion()&&promotionCost(state,0)
  const ready=cost&&available()>=cost&&!queued
  b.disabled=!['deal','plan','ready','waiting'].includes(mode)||!!labPending?.wait
  b.classList.toggle('primed',!!ready)
  b.classList.toggle('reserved',!!queued)
  if(!s)b.dataset.offer=queued?'Queued':ready?'Promote':''
  const text=(s?'Rival captain':'Your captain')+' · '+heroName(id)+' '+rankNumber[rank]+' · '+xp+'/3 XP'+
    (queued?' · Promotion queued':ready?' · Promote for '+cost+' energy':'')
  if(b.title===text)continue
  b.title=text;b.setAttribute('aria-label',text)
  const [img,crown,gems]=b.children
  if(img.dataset.id!==id){img.src=portraits[id];img.dataset.id=id}
  captainArt.crown(crown,rank)
  drawExperience(gems,xp)
 }
}
function introduceCaptains(){
 const panels=state.teams.map(({captain:id},s)=>
  '<button data-leader="'+id+'"><small>'+(s?'Rival captain':'Your captain')+'</small><img class="leaderArt" src="'+portraits[id]+'" alt=""><img class="leaderCrown" src="'+captainCrown()+'" alt=""><strong>'+heroName(id)+'</strong><span>'+fighterKits[id].class+'</span></button>').join('')
 showSheet('<div class="sheetTop">Captains<small>Pantheon Ascension</small></div>'+
  '<div class="captainIntro">'+panels+'</div><div class="captainTips"><b>'+captainEarn(state.teams[0].captain)+'</b>'+
  '<p>Summon your captain to earn beyond 1 XP. '+pressVerb()+' their portrait in battle to promote.</p></div>'+
  '<div class="links tail"><button id="startPlanning">Plan round 1</button></div>')
 for(const b of $('sheet').querySelectorAll('[data-leader]'))b.onclick=()=>showCaptainCard(b.dataset.leader,1)
 $('startPlanning').onclick=closeSheet
 $('startPlanning').focus({preventScroll:true})
}
// Keep the upgrade visible on short screens. The full example stays one tap away.
function focusPromotion(list,target){
 const overflow=()=>target.getBoundingClientRect().bottom-list.getBoundingClientRect().bottom
 if(overflow()<=0)return
 const base=list.querySelector('[data-rank="1"]>div')
 const details=document.createElement('details'),summary=document.createElement('summary')
 summary.append(base.querySelector('h3'))
 details.append(summary,...base.children)
 base.append(details)
 if(overflow()>0)list.scrollTop=overflow()+1
}
function openCaptain(s){
 if(!inAscension()||grab||!$('sheet').hidden||labPending?.wait)return
 const {captain:id,xp,rank,played}=state.teams[s]
 const unit=captainBody(start,id,s),cost=promotionCost(state,s),next=rank+1
 const editable=!s&&canPlanPromotion(),queued=editable&&promoteQueued
 const offer=editable&&cost
 const shortfall=offer&&!queued?max(0,cost-available()):0
 const status=unit?'On field':played.includes(id)?'Off field':used(id)&&!s?'Arriving':'In hand'
 const tip=rank===4?'Fully ascended':!unit?played.includes(id)?'Captain off the field':'Summon first · Up to 1 XP in hand':
  xp<rank?(rank-xp)+' more XP to promote':queued?'Reserved · '+cost+' energy':shortfall?'Need '+shortfall+' more energy':''
 const reviewing=mode==='ready',turn=state
 if(reviewing)stopTimer()
 const dialog=showCaptainCard(id,rank)
 if(reviewing)dialog.addEventListener('close',()=>{
  if(state===turn&&mode==='ready')ready()
 },{once:true})
 dialog.querySelector('.captainBio span').textContent=rankName[rank]+' '+rankNumber[rank]+' · '+xp+'/3 XP · '+status
 const buttons=dialog.querySelector('.rankActions')
 if(tip)buttons.insertAdjacentHTML('beforebegin','<div class="captainStatus">'+tip+'</div>')
 if(!offer)return
 dialog.querySelector('.earn span').remove()
 const button=document.createElement('button')
 button.id='promoteCaptain'
 button.disabled=shortfall>0
 if(queued){
  button.className='cancelPromotion'
  button.textContent='Cancel promotion'
 }else{
  button.innerHTML=crownIcon()+'Promote to '+rankNumber[next]+
   '<span class="rankCost"><canvas aria-hidden="true"></canvas>'+cost+' energy</span>'
  drawEnergyGem(button.querySelector('canvas'))
 }
 buttons.append(button)
 const list=dialog.querySelector('.rankList'),target=list.querySelector('[data-rank="'+next+'"]')
 if(!shortfall){
  target.dataset.offer=queued?'queued':'ready'
  target.querySelector('small').textContent=queued?'Queued':'Ready'
 }
 focusPromotion(list,target)
 button.onclick=()=>{
  if(!canPlanPromotion()||!promotionCost(state,0)||!promoteQueued&&available()<cost)return
  promoteQueued=!promoteQueued
  // Any open targeting preview may have spent the newly reserved energy.
  if(pending?.passenger&&cards[pending.passenger][1]>available(active)){pending=null;beforeSkill=null}
  if(mode==='deal'){card=hover=slot=null;clearLift()}
  dialog.close()
  if(!reviewing)render()
  tell(promoteQueued?rankName[next]+' queued · '+cost+' energy':'Promotion cancelled')
 }
}
function actionTitle(id,u){
 return inAscension()&&baseId(id)==='reaper'&&u?.rank===4?'Death Sentence':skillTitle(id)
}
function chargeLabel(u){
 if(inAscension()){
  if(u.monte)return u.foe?'Identity hidden':u.king?'Real':'Decoy'
  if(baseId(u.id)==='achilles')return 'Passive'
  if(baseId(u.id)==='reaper')return u.souls?u.souls+(u.souls===1?' soul':' souls'):u.ready?'Passive':'Spent'
  if(u.warReady)return 'Ready R'+u.warReady
 }
 return !u.ready?'Spent':passive(u.id)?'Passive':'Ready'
}
// The small action example doubles as a shortcut to the full rank card.
function skillReference(id,u){
 $('rankReference')?.remove()
 $('abilityDemo').onclick=null
 if(!inAscension())return
 const button=document.createElement('button')
 button.id='rankReference'
 const rank=u?.rank||state.teams[+!!u?.foe].captain===baseId(id)&&1||0
 button.textContent=(rank?'Rank '+rankNumber[rank]:'Ranks')+' ›'
 button.setAttribute('aria-haspopup','dialog')
 button.onclick=()=>showCaptainCard(id,rank)
 $('identity').firstElementChild.after(button)
 $('abilityDemo').onclick=button.onclick
 $('signature').scrollTop=0
}
