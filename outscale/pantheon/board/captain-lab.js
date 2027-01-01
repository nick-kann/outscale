// Offline, single-player review. All rules and orders come from the shared core.
const main=document.querySelector('main'),dialog=document.querySelector('dialog')
const $=id=>document.getElementById(id)
const ranks=['','I','II','III','IV']
const earn={
 Warrior:'Damage enemy HP.',
 Commander:'Gain 1 XP per charge your team spends, even in the same round.',
 Conqueror:'Reach midfield or beyond by friendly movement. Each fighter counts once.'
}
let deck=presets.Harvest.slice(),pick='reaper',query='',tier='All',role='All',changed=false,opponent='Warband',arena='valley',level='tactics'
// Personal preview links load an editable preset. Starting a duel stays manual.
const previewParams=new URLSearchParams(location.search)
const presetParam=key=>{
 const name=previewParams.get(key)
 return name&&Object.hasOwn(presets,name)?name:null
}
const initialDeck=presetParam('deck')
if(initialDeck){deck=presets[initialDeck].slice();pick=deck[0]}
opponent=presetParam('rival')||opponent
const revised=new Set(['mermaid','achilles','wukong','frost','monster','helsing','bunyan','mulan'])
const supporters=new Set(['mermaid','nightingale','santa','bigfoot','toothfairy','tin','leonidas','napoleon','alexander','leonardo','michael','frost'])
let updated=false,supportOnly=false
let duel,plan,focus,mode,log,seed,busy=false,choices=[]
const button=(action,text,cls='',off=false)=>`<button data-do="${action}" class="${cls}" ${off?'disabled':''}>${text}</button>`
const select=(id,list,current)=>`<select id="${id}">${Object.entries(list).map(([v,t])=>`<option value="${v}" ${current===v?'selected':''}>${t}</option>`).join('')}</select>`
const named=list=>Object.fromEntries(list.map(v=>[v,v]))
const sprite=id=>`<img data-sprite="${baseId(id)}" alt="">`
function draw(node,html){
 node.innerHTML=html
 for(const img of node.querySelectorAll('[data-sprite]'))img.src=sprites[img.dataset.sprite]
 for(const img of node.querySelectorAll('[data-art]'))img.src=portraits[img.dataset.art]
}
function popup(html){
 draw(dialog.querySelector('section'),html)
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
const kitOf=id=>fighterKits[baseId(id)]
const titleOf=id=>kitOf(id).title||cards[id][5]
function mixedCard(id){
 if(baseId(id)==='mulan')return `<details><summary>Flank results</summary>
  <p>In ${mulanTrial.D.games} Hard games, Mulan ascended ${mulanTrial.D.ascended} times. She earned another Flank in ${mulanTrial.D.usableRefresh} games and used it in ${mulanTrial.D.reused}.</p></details>`
 const latest=Object.entries(guardTrial.decks).filter(([name])=>presets[name]?.[0]===baseId(id))
 if(latest.length)return latest.map(([name,r])=>`<details><summary>Collection test · ${name}</summary>
  <p>Team score · ${r.full.score}% with the original deck and ${r.four.score}% with four Common replacements.</p>
  <small>Five slots · 64 Hard games per group. See Results for the full comparison.</small></details>`).join('')
 const prior=Object.entries(payoffTrial.decks).find(([name])=>presets[name]?.[0]===baseId(id))
 if(prior){
  const [name,r]=prior
  return `<details><summary>Collection test · ${name}</summary>
   <p>Team score · ${r.after.full}% with the original deck and ${r.after.four}% with four Common replacements.</p>
   <small>Pass seven · 64 Hard games per group. Includes games spent in hand. See Results for the full comparison.</small></details>`
 }
 if(baseId(id)==='dracula'){
  const r=collectionTrial.decks.Coffin
  return `<details><summary>Earlier collection test · Coffin</summary>
   <p>Team score · ${r.full.score}% with the original deck, ${r.one.score}% without Leonidas and ${r.four.score}% with four substitutions.</p>
   <small>Pass six · 64 Hard games per group. Dracula’s kit is unchanged.</small></details>`
 }
 if(['mermaid','leonardo'].includes(baseId(id))){
  const r=songTrial.groups[baseId(id)]
  return `<details><summary>Mixed deck results</summary>
   ${baseId(id)==='leonardo'?'<small>Before the latest III and IV buffs</small>':'<small>Before her shield and extra song at III</small>'}
   <p>As captain · ${r.score}% team score. Recruited in ${r.fielded} of ${r.games} games. Reached IV in ${r.captainIV}.</p>
   <small>32 opening deals played from both sides on Hard. See results for two more decks as a teammate.</small></details>`
 }
 const row=study.fighters[baseId(id)]
 if(!row)return ''
 const {ally,captain}=row
 return `<details><summary>Mixed deck results</summary>
  <p>As a teammate · ${ally.score}% team score. Recruited in ${ally.fielded} of ${ally.games} games.</p>
  <p>As captain · ${captain.score}% team score. Recruited in ${captain.fielded} of ${captain.games} games. Reached IV in ${captain.IV}.</p>
  <small>Eight opening deals played from both sides on Normal. Includes games spent in hand. Draws count half. Treat small differences cautiously.</small></details>`
}
function powers(id,rank=0){
 const [name,cost,hp,atk,rng,old,text]=cards[id],kit=kitOf(id)
 const forms=[[titleOf(id),kit.base||text],['Veteran · 2 energy','Gain 2 current and maximum HP.'],
 ['Awaken · 2 energy','+1 basic damage. '+kit.awaken],['Ascend · 3 energy','+2 current and maximum HP. '+kit.ascend]]
 return `<div class="row bio"><img class="portrait" data-art="${baseId(id)}" alt=""><div class="grow">
  <div class="eyebrow">${tiers[baseId(id)]} · ${kit.class}</div><h1>${name}</h1>
  <div class="row"><b>${cost} energy</b><span>${hp} HP</span><span>${atk} ATK</span><span>${rng} range</span></div>
  <small>XP · ${earn[kit.class]}</small></div></div>`+
  forms.map(([a,b],i)=>`<div class="form ${rank===i+1?'live':''}"><strong>${ranks[i+1]}</strong><div><b>${a}</b><small>${b}</small></div></div>`).join('')+
  `<div class="group"><p><b>Build around</b> · ${kit.plan}</p><p><b>Counter</b> · ${kit.counter}</p></div>`+
  (kit.base?`<details><summary>Compare with v12</summary><b>${old}</b> · ${text}</details>`:'')+mixedCard(id)
}
function picker(ids,action,active,hand=false){
 return ids.map(id=>button(action+' '+id,sprite(id)+short(id)+
  (hand?`<span class="cost">${cards[id][1]}</span>`:''),
  id===active?'on':'')).join('')
}
function catalog(){
 const ids=Object.keys(fighters).filter(id=>(!supportOnly||supporters.has(id))&&(!updated||revised.has(id))&&(!changed||kitOf(id).base&&!kitOf(id).wordingOnly)&&(tier==='All'||tiers[id]===tier)&&(role==='All'||kitOf(id).class===role)
  &&(heroName(id)+' '+id+' '+titleOf(id)).toLowerCase().includes(query.toLowerCase()))
 draw($('catalog'),picker(ids,'view',pick)||'No matches')
 $('count').textContent=ids.length+' fighters'
}
const strategies={
 Stack:'Keep Mulan near a healer. At IV, damage a blocker with a basic to earn another Flank. If the rival crowds her lane, send a teammate through another.',
 Guard:'Use Tin and Leonidas to protect Mulan. Hold Flank for the goal or earn it back with a damaging basic at IV.',
 Relief:'Use your healers to keep Mulan in the fight. At IV, hit a defender for HP damage to ready Flank for next round.',
 Highway:'Walk Jack down a lane and turn aside. Lay ice or slide along friendly ice for 2 shield through the next round. Leave a guard in case the rival rides it back.',
 Parts:'End within 2 of a grave marked † from either team. Robin gives 3 range and Thor gives 4 attack. Even Alice gives 3 attack.',
 Monte:'Pick two open tiles and the real Wukong. Only you see the crown. Protect the decoys for a +4 basic or sneak the real one across.',
 Coffin:'Dracula leaves a coffin on his first interior tile. Keep enemies off it and clear it for his return. Each return costs a round.',
 Trojan:'Save a slot and 2 energy. Hide Mulan in a horse one step from the goal, then Flank diagonally. Medusa can stop her once she emerges.',
 Fishhook:'Pull a shooter with Hook or Piper while Ahab is on the board. Even if he Holds, Ahab deals 1 to an enemy your team drags. Block the landing to stop Hook.',
 Keelhaul:'At III, drag a shooter beside Hook for 2 damage. With Ahab present, add 1 more. Leave no open tile ahead of Hook to stop his pull.',
 Icebox:'At III, step away with Snow Queen, set Tesla’s trap on her ice, then lure a fighter onto it with Piper. Change lanes while Tesla arms the trap to escape.',
 Tripwire:'Mark a Tesla trap beside Piper. Pull an enemy exactly onto it for extra damage at III. Stay more than 2 steps from the trap to avoid the combo.',
 Vanish:'Send Invisible Man down one lane and Cheshire down another. Vanish to dodge a direct shot. A broadside can still catch him, and he must be visible to cross.',
 Duel:'Hook a defender into Achilles’s lane. Guard all three rear tiles. At III all forward angles are safe. At IV only rear attacks hurt.',
 Phalanx:'March Achilles with Tin and Alexander. Cover his rear diagonals. Force the formation apart with pulls.',
 Breakaway:'Push straight with Achilles while Peter and Aladdin jump down the other lane. Watch for a rival landing behind Achilles.',
 Flankers:'Jump over Achilles with Aladdin or Peter. Next round, attack from any marked rear tile to kill through shields. Watch for a defender who can intercept the hit.',
 Broadside:'Let Hook, Ahab and Piper bring enemies together. Sweep the group with Thor or Cerberus. Avoid lining up.',
 Stowaway:'Let Odysseus deliver Cerberus to bite a crowd, or sneak in a runner if they spread out. Keep one slot free.',
 Mirrors:'Walk Perseus into a firing lane. Reflect a distant basic with Mirror Shield while Aladdin jumps past. Wait out the mirror or strike up close.',
 Shellgame:'Get Baba ahead of a runner, then swap with them while they Hold. They take the lead with 3 shield. A rival pull can disrupt the swap.',
 Workshop:'Slide Robin into Leonardo’s row while he shoots. He gets 2 shield now and row protection next round.',
 Switchyard:'Use Pulley to move a runner around a blocker. Strike it on the way out. Save Baba’s swap for the next obstacle.',
 Crossfire:'Keep Robin and David within 2 of Mermaid. She gains 1 shield and their basic hits heal them. For a burst heal, choose Skill and tap Mermaid’s own tile.',
 Undercurrent:'Let Bigfoot tend the front line. At III, Mermaid readies her song and its range grows to 3. At IV, land a basic to sing again.',
 Manhunt:'Mark a lane with Odin. Predict Skill if the rival can dash clear next round. Ordinary steps happen too late to dodge the mark.',
 Decoy:'Threaten a crossing with Mulan. Predict how the defender will stop her or use Hook to pull the defender aside.',
 Periscope:'Change rows at III to bank shield. At IV, fire the next round while protected. Athena can pass shield to Nemo too.',
 Regatta:'Rush midfield with different runners for XP. Dive past danger, change lanes and line up a protected basic at IV.',
 Hunters:'Against Stack, use Van Helsing on freshly healed enemies. Save Beowulf for the runner and use Wolf or Lupin to strip shields.',
 Pins:'Save Medusa’s stone for a runner about to cross. Use Hook and Poseidon to pull apart the formation.'
}
function setup(){
 duel=null
 const current=deck[0]===pick
 const selected=Object.keys(presets).find(n=>presets[n].join()===deck.join())||'custom'
 const ideas=Object.keys(strategies).filter(n=>presets[n][0]===pick&&n!==selected)
 draw(main,`<div class="layout"><article class="panel" id="card">
  <div class="row quick">${button('toDeck','My deck')}${button('browse','Roster')}${button('start','Play '+short(deck[0]),'primary grow')}</div>
  ${powers(pick)}
  <div class="buttons">${button('captain',current?'★ Your captain':'Make captain','primary',current)}
  ${!deck.includes(pick)?button('replace','Add as teammate'):''}
  ${button('browse','Browse fighters')}</div>
  ${ideas.length?`<p>Try a deck led by ${heroName(pick)}</p><div class="buttons">${ideas.map(n=>button('build '+n,n)).join('')}</div>`:''}
 </article><div><section class="panel" id="myDeck">
 <div class="row"><h2>Your deck</h2>${select('preset',{custom:'Custom deck',...named(Object.keys(presets))},selected)}</div>
 <details id="trickList"><summary>Try a trick deck</summary>
 <small>Start with ten cards. Swap teammates from the roster to fit your collection.</small>
 ${['frost','monster','wukong','dracula','achilles','odysseus','hook',null].map(id=>{
  const names=Object.keys(tricks).filter(k=>id?tricks[k][0]===id:!['frost','monster','wukong','dracula','achilles','odysseus','hook'].includes(tricks[k][0]))
  return '<small>'+(id?heroName(id):'More tricks')+'</small><div class="buttons">'+names.map(n=>button('build '+n,n)).join('')+'</div>'
 }).join('')}</details>
 <small>★ ${heroName(deck[0])} starts in hand. Tap a fighter to inspect.</small>
 ${strategies[selected]?`<div class="group" id="strategy">${strategies[selected]}</div>`:''}
 <div class="picks">${picker(deck,'view',pick,true)}</div>
 <div class="row"><label>Rival${select('rival',named(Object.keys(presets)),opponent)}</label>
 <label>Arena${select('arena',{valley:'Valley',strand:'Strand'},arena)}</label>
 <label>Bot${select('level',{easy:'Easy',tactics:'Normal',lookahead:'Hard'},level)}</label></div>
 <button class="primary" id="launch" data-do="start">Play as ${heroName(deck[0])} →</button>
 <small>Solo trial · 20 rounds · Separate from saved games</small></section>
 <section class="panel" id="browse"><div class="row"><h2>Roster</h2><small id="count"></small></div>
 <div class="row"><input class="grow" type="search" id="search" aria-label="Search fighters" placeholder="Search">
 <label>Rarity${select('tier',named(['All','Common','Rare','Legendary','Mythic']),tier)}</label>
 <label>Class${select('role',named(['All',...Object.keys(earn)]),role)}</label></div>
 <label class="toggle"><input type="checkbox" id="supportOnly" ${supportOnly?'checked':''}> Repeatable team heals or shields at base</label>
 <label class="toggle"><input type="checkbox" id="changed" ${changed?'checked':''}> Show reworked base abilities only</label>
 <label class="toggle"><input type="checkbox" id="revised" ${updated?'checked':''}> Recently updated · ${revised.size} fighters</label>
 <div class="picks" id="catalog"></div></section></div></div>`)
 $('search').value=query
 $('search').oninput=e=>{query=e.target.value;catalog()}
 $('supportOnly').onchange=e=>{supportOnly=e.target.checked;catalog()}
 $('changed').onchange=e=>{changed=e.target.checked;catalog()}
 $('revised').onchange=e=>{updated=e.target.checked;catalog()}
 $('tier').onchange=e=>{tier=e.target.value;catalog()}
 $('role').onchange=e=>{role=e.target.value;catalog()}
 $('level').onchange=e=>level=e.target.value
 $('rival').onchange=e=>opponent=e.target.value
 $('arena').onchange=e=>arena=e.target.value
 $('preset').onchange=e=>{
  const d=presets[e.target.value]
  if(d){deck=d.slice();pick=deck[0];setup();window.scrollTo(0,0)}
 }
 catalog()
}
function clearFocus(){focus=null;mode=null}
function newPlan(){
 clearFocus()
 plan={drops:[],orders:{}}
}
function start(){
 seed=Math.floor(Math.random()*1e9)
 duel=createMatch([deck,presets[opponent]],seed,arena,captainRulesVersion)
 log=[]
 newPlan()
 battle()
 window.scrollTo(0,0)
}
const team=()=>duel.teams[0]
const indexNow=()=>boardIndex(duel.board,duel.marks,duel.teams,eventAt(duel.map,duel.round),duel.version)
const reserved=()=>plan.drops.map(u=>u.id).concat(units(plan.orders).map(o=>o.passenger).filter(Boolean))
const balance=()=>team().energy-reserved().reduce((sum,id)=>sum+cards[id][1],0)-(plan.promote?promotionCost(duel,0):0)
const optionsFor=(u,index)=>{
 const list=legal(duel.board,u,duel.round,index,team().hand,cells)
 for(const o of units(plan.orders))if(o.kind==='earhart'&&u.id!=='earhart'){
  const assist=spotted(u,o,duel.board)
  if(assist&&!list.some(a=>isBasic(a)&&a.victim===assist.victim))list.push(assist)
 }
 const existing=plan.orders[u.id]
 const room=slots()<deploymentLimit(duel.version)||existing?.passenger||existing?.revive
 return list.filter(o=>(room||!(o.passenger||o.revive))&&(!o.follow||canFollow(plan.orders,u.id,o.follow)))
}
const category=o=>o.skill?'Skill':isBasic(o)?'Attack':o.kind==='hold'?'Hold':'Move'
function targets(){
 if(!focus)return []
 const i=indexNow()
 if(mode==='Summon'){
  if(duel.round>12||balance()<cards[focus][1]||slots()>=deploymentLimit(duel.version)||reserved().includes(focus))return []
  return freeHomes(duel.board,0,i).filter(k=>!plan.drops.some(u=>u.k===k)).map(k=>({k}))
 }
 const u=duel.board[focus]
 return !u||u.foe?[]:optionsFor(u,i).filter(o=>category(o)===mode)
}
const owner=id=>id.startsWith('r-')?'Rival':'You'
const who=id=>owner(id)+' · '+short(id)
function describe(o,id){
 if(o.kind==='hold')return o.choice?'Hold · '+o.choice:'Hold'
 if(o.kind==='monte')return 'Monte · '+label(o.k)+' + '+label(o.second)+(o.real==null?'':' · ♛ '+label(o.real))
 if(o.kind==='leonardo')return `Pulley · ${short(o.victim)} to ${label(o.landing)} · ${o.other?'Attack '+short(o.other)+' '+label(o.order.k):'Hold'}`
 if(o.kind==='vanish')return 'Vanish'
 const act=o.skill?(o.kind==='sentence'?'Death Sentence':titleOf(id)):o.follow?'Follow':o.tileShot?'Aim':category(o)
 return [act,label(o.k),o.choice,o.landing!=null&&'to '+label(o.landing),o.other&&short(o.other),
  o.revive&&short(o.revive),o.passenger&&short(o.passenger),o.link&&short(o.link),
  o.targets?.map(short).join(' + '),o.hits?.map(h=>short(h.victim)+' −'+h.amount).join(', ')].filter(Boolean).join(' · ')
}
function chargeText(u){
 if(baseId(u.id)==='achilles')return 'Passive'
 if(baseId(u.id)==='reaper'&&u.ready)return u.rank===4?(u.souls?'Ready':'No souls'):'Passive'
 return u.ready?'Ready':'Spent'
}
function status(u){
 const atk=cards[u.id][3]+(u.bonus||0)+rankDamage(u)
 const charge=chargeText(u)
 return [u.monte&&u.foe?'Identity hidden':u.monte&&!u.king?'Decoy':u.hp+'/'+maxHearts(u)+' HP',
  u.monte&&(u.foe?'Monte':u.king?'♛ Real':'Steps only')+' · '+u.monte+' rounds left',
  atk+' ATK',u.arms&&'Arms from '+short(u.arms),u.eyes&&basicRange(u)+' range from '+short(u.eyes),charge,u.aegis&&u.aegis+' shield',u.souls&&u.souls+' souls',u.warReady&&'Ready R'+u.warReady,u.frozen&&'Frozen',u.sleep&&'Asleep',u.lost&&'Hurt',u.healed&&'Healed'].filter(Boolean).join(' · ')
}
function capTile(t,s){
 const u=captainBody(duel.board,t.captain,s),id=u?.id||uid(t.captain,s)
 return button('inspect '+id,`${s?'Rival':'You'} · ${short(id)} <b>${ranks[t.rank]}</b>
 <small>${t.xp}/3 XP · ${u?chargeText(u):t.played.includes(t.captain)?'Off board':'In hand'} · ${s?t.energy:balance()} ⚡</small>`,'cap')
}
function warning(m){
 if(m.kind==='coffin')return who(m.id)+' · Coffin '+label(m.k)+' · '+(m.pending?'returns here at round end · keep clear · one slot reserved':m.returns+' returns left · enemy entry breaks it')
 const tiles=[m.k!=null&&label(m.k),m.lane!=null&&'row '+(m.lane+1),m.column!=null&&'column '+label(m.column)[0]].filter(Boolean)
 return [who(m.id),m.kind==='sentence'?'Death Sentence −'+m.amount:m.kind,m.target&&short(m.target),...tiles,m.due===true?'due now':m.due===false?'next round':''].filter(Boolean).join(' · ')
}
const rearTiles=u=>[u.k-forward(u),u.k-forward(u)-7,u.k-forward(u)+7].filter(k=>cells.includes(k)&&atHeel(u,k))
function heelWarnings(index){
 return units(duel.board).filter(u=>baseId(u.id)==='achilles').map(u=>{
  const rear=rearTiles(u)
  const rank=(u.rank||1)+Number(!u.foe&&!!plan.promote)
  const guard=rank===4?'Only hits from behind hurt':rank===3?'Blocks all front angles':'Blocks straight ahead'
  if(!rear.length)return `<small class="notice heelHint">${who(u.id)} · ${guard}</small>`
  const v=rear.map(k=>index.tiles[k]).find(t=>t&&t.foe!==u.foe&&
   legal(duel.board,t.monte&&t.foe?{...t,king:true}:t,duel.round,index,[]).some(o=>isBasic(o)&&o.victim===u.id))
  return `<small class="notice heelHint">${who(u.id)} · ${guard} · Heel ${rear.map(label).join(' ')} · ${v?short(v.id)+(v.monte&&v.foe?' if real':'')+' can land a lethal basic':'A basic from here kills through shields'}</small>`
 }).join('')
}
function boardHTML(index,replay=false){
 const heels=index.sides.flat().filter(u=>baseId(u.id)==='achilles').flatMap(rearTiles)
 const legalTiles=replay?[]:targets().flatMap(o=>o.kind==='monte'?[o.k,o.second]:[o.k])
 const salvage=index.sides.flat().filter(u=>baseId(u.id)==='monster')
 return cells.map(k=>{
  const drop=!replay&&plan.drops.find(d=>d.k===k),u=index.tiles[k]||drop
  const marks=index.marks.filter(m=>m.k===k)
  const danger=index.marks.some(m=>!['grave','highway','coffin'].includes(m.kind)&&(m.k===k||m.lane===Y(k)||m.column===X(k)||u&&m.target===u.id))
  const heel=heels.includes(k),ice=marks.find(m=>m.kind==='highway'),coffin=marks.find(m=>m.kind==='coffin')
  const grave=salvage.some(v=>monsterParts(v,k,marks).length)
  const features=[heel&&'Achilles heel',ice&&(ice.foe?'Rival ice':'Friendly ice'),coffin&&'Coffin',grave&&'Spare parts',u?.monte&&!u.foe&&(u.king?'Real':'Decoy')].filter(Boolean)
  const badge=(ice?'❄':'')+(coffin?'⚰':'')+(grave?'†':'')
  const css=['tile',heel&&'heel',ice&&'highway',ice?.foe&&'enemyIce',coffin&&'coffin',X(k)===0?'home':X(k)===6?'goal':X(k)===3&&index.tiles.event==='ridge'?'ridge':'',danger&&'mark',
    index.walls.has(k)&&'wall',legalTiles.includes(k)&&'target',!replay&&u&&u.id===focus&&'active',drop&&'drop',u?.foe&&'rival',!replay&&plan.orders[u?.id]&&'planned'].filter(Boolean).join(' ')
  const hp=u?.monte?(u.foe?'?':u.king?'♛'+u.hp:'Fake'):u?.hp
  return `<button class="${css}" ${replay?'tabindex="-1"':'data-do="tile '+k+'"'} aria-label="${[label(k),u?who(u.id):'empty',...features].join(' · ')}">${heel?'<b aria-hidden="true">!</b>':''}${u?sprite(u.id)+'<span>'+hp+'</span>'+(u.rank?'<em>'+ranks[u.rank]+'</em>':''):''}${badge?'<i aria-hidden="true">'+badge+'</i>':''}</button>`
 }).join('')
}
function fieldHints(index){
 const hints=[]
 if(index.marks.some(m=>m.kind==='highway'))hints.push('❄ Lay or slide on blue ice for 2 shield through next round. Rivals get shield on pink ice.')
 for(const u of index.sides.flat())if(baseId(u.id)==='monster'){
  const choices=index.marks.filter(m=>m.kind==='grave').flatMap(m=>monsterParts(u,m.k,[m]).map(p=>label(m.k)+' '+p.choice))
  if(choices.length)hints.push('† '+who(u.id)+' · End within 2 · enemy on grave blocks · '+choices.join(' / '))
 }
 return hints.map(line=>'<small>'+line+'</small>').join('')
}
function slots(){
 return deploymentCount(mine(duel.board,0))+coffinSlot(duel.marks,0)+reserved().length+units(plan.orders).filter(o=>o.revive).length
}
function controls(index){
 if(!focus)return '<small>Tap a recruit or fighter. Unassigned fighters Hold. Cross to the red edge to win.</small>'
 const u=duel.board[focus]
 const info=button('inspect '+focus,'Card')
 if(!u)return `<div class="row"><div>${heroName(focus)} · <b>${cards[focus][1]} ⚡</b><small>${duel.round>12?'Recruitment ended':slots()>=deploymentLimit(duel.version)?'All six slots filled.':balance()<cards[focus][1]?'Bank more energy to recruit.':'Tap a glowing home tile to recruit.'}</small></div>${info}</div>`
 const actions=optionsFor(u,index)
 return `<div class="row"><div><b>${short(focus)}</b><small>${status(u)}</small></div>${info}</div>
 <div class="buttons">${['Move','Attack','Skill','Hold'].map(v=>button('mode '+v,v,mode===v?'on':'',!actions.some(o=>category(o)===v))).join('')}</div>
 <small>${mode==='Skill'&&focus==='wukong'?'Tap either new tile, then choose the other tile and the real Wukong. Both tiles must stay clear.':mode==='Skill'?titleOf(focus)+' · '+(focus==='mermaid'?'Tap your own tile. ':'')+(kitOf(focus).base||cards[focus][6]):mode==='Attack'?'Tap a target or predict an empty tile.':mode==='Move'?'Tap a destination. Order the leader first to follow.':'Select an order.'}</small>`
}
function supportLine(e){
 const amount=e.heal?'+'+e.heal+' HP':e.carry?e.carry+' shield next round':e.shield+' shield'
 if(e.id===e.target)return short(e.id)+' · '+amount
 return short(e.id)+' → '+short(e.target)+' · '+amount
}
function supportPreview(){
 if(!mine(duel.board,0).length)return ''
 // Use only public information. Never ask the rival bot for its orders.
 const scene=exchange(guessMonte(publicView(duel,0),seed+duel.round),[validate(duel,0,plan),{drops:[],orders:{}}])
 const view=sceneFor(scene,0)
 const gifts=view.events.filter(e=>e.phase==='support'&&!duel.board[e.id].foe).map(supportLine)
 for(const e of view.events)if(e.phase==='graft'&&!duel.board[e.id].foe)gifts.push('Monster · '+e.part+' from '+(owner(e.id)===owner(e.donor)?'':'enemy ')+short(e.donor))
 for(const e of view.events){
  if(e.phase==='skate'&&!duel.board[e.target].foe)gifts.push(short(e.target)+' · 2 ice shield through next round')
  if(e.phase==='bluff'&&!duel.board[e.id].foe)gifts.push('Wukong · +'+e.amount+' damage from decoys')
  if(e.phase==='contested'&&!duel.board[e.id].foe)gifts.push(short(e.donor)+' · both Monsters want this grave')
  if(e.guard&&duel.board[e.target].foe)gifts.push('Achilles blocks '+e.guard+' damage')
 }
 const slides=new Map()
 for(const e of view.steps)if(e.phase==='slide'&&!duel.board[e.id].foe)slides.set(e.id,e.to)
 for(const [id,k] of slides)gifts.push(short(id)+' slides to '+label(k))
 return gifts.length?'<small id="support" aria-live="polite"><b>If the rival Holds</b><br>'+gifts.join('<br>')+'</small>':''
}
function battle(){
 const {round,winner,teams,marks}=duel,index=indexNow(),cost=promotionCost(duel,0),done=winner!==null
 const event=index.tiles.event,terrain=event==='storm'?'Storm · No basic attacks':event==='ridge'?'Ridge · Blocks basic fire':arena==='valley'?'Valley':'Strand'
 const t=team(),kit=kitOf(t.captain)
 const next=cost?button('promote',(plan.promote?'Undo':'Promote')+' '+ranks[t.rank+1]+' · '+cost+' ⚡',plan.promote?'on':'',!plan.promote&&balance()<cost):''
 const ownOrders=Object.entries(plan.orders).map(([id,o])=>button('clear '+id,short(id)+(duel.board[id]?.monte?' '+label(duel.board[id].k):'')+' · '+describe(o,id)+' ×'))
 const summary=ownOrders.concat(plan.drops.map(u=>button('remove '+u.id,short(u.id)+' → '+label(u.k)+' ×'))).join('')
 const end=winner<0?'Draw':winner===0?'You crossed first':'Rival victory'
 const hand=t.hand.filter(id=>!reserved().includes(id))
 draw(main,`<div class="layout battle"><section class="panel">
 <div class="row"><b>Round ${round}/20</b><small>${terrain}</small>${button('exit','Decks')}</div>
 <div class="row">${teams.map(capTile).join('')}</div>
 <div class="board">${boardHTML(index)}</div>
 ${done?'':heelWarnings(index)+fieldHints(index)}
 ${marks.filter(m=>m.kind!=='grave'&&m.kind!=='highway').map(m=>'<small class="notice">'+warning(m)+'</small>').join('')}
 ${done?`<h2>${end}</h2><div class="buttons">${button('start','Rematch','primary')}${button('exit','Change deck')}</div>`:
 `<div class="row"><b>${balance()} energy · ${slots()}/${deploymentLimit(duel.version)}</b>${next||'<small>'+kit.class+' · '+t.xp+' XP</small>'}</div>
 <div class="picks">${picker(hand,'hand',focus,true)}</div>
 <div id="orders">${controls(index)}</div>
 ${supportPreview()}
 <div class="row controls">${button('reset','Reset')}${button('suggest','Suggest')}${button('lock','Lock round '+round,'primary grow')}</div>`}
 </section><div><section class="panel">
 <div class="eyebrow">${done?'Match complete':'Captain progress'}</div>
 <h2>${heroName(t.captain)} · ${ranks[t.rank]}</h2>
 <small>${kit.class} · ${earn[kit.class]} ${t.rank===4?'Fully ascended.':t.xp<t.rank?'Need '+t.rank+' XP for '+ranks[t.rank+1]+'.':cost?'Promotion available.':'Field your captain to promote.'}</small>
 <div class="group">${plan.promote?'<p><b>Reserved</b> · '+cost+' energy for '+ranks[t.rank+1]+'</p>':''}
 <div class="buttons">${summary||'<small>'+(done?'Final round resolved.':'No orders yet.')+'</small>'}</div></div>
 <small>${round<12?'Gain 3 energy next round, up to 9.':round===12?'Final recruitment round. Save energy for later promotions.':'Recruitment and income ended.'} Tap a captain for all forms.</small></section>
 <section class="panel"><h2>Battle log</h2>${log.length?log.map((l,i)=>`<details ${i?'':'open'}><summary>Round ${l.round}</summary>${button('replay '+i,'Review round')}${l.text}</details>`).join(''):'<small>Both sides lock orders together. Abilities resolve before melee, movement and ranged attacks.</small>'}</section>
 </div></div>`)
}
function review(i,step=0){
 const {scene,round,start,end,text}=log[i]
 const teams=step===0?start:end
 const stages=[['Opening','opening'],['Abilities','preMelee'],['Melee','alive'],['Ranged','postShots'],['Finish','final']]
 const [title,key]=stages[step]
 const board=scene[key],index=boardIndex(board,step===4?scene.marks:log[i].marks,[],eventAt(duel.map,round),duel.version)
 const captains=teams.map((t,s)=>{
  const u=captainBody(board,t.captain,s),id=u?.id||uid(t.captain,s)
  return '<small>'+who(id)+' · '+ranks[t.rank]+' · '+(step===4?t.xp:start[s].xp)+' XP · '+(u?status(u):'Off board')+'</small>'
 }).join('')
 popup(`<h2>Round ${round} · ${title}</h2>
  <div class="buttons">${stages.map(([name],j)=>button('replay '+i+' '+j,name,j===step?'on':'')).join('')}</div>
  <div class="board">${boardHTML(index,true)}</div>
  ${captains}<p class="hint">Movement resolves between melee and ranged fire.</p>${text}`)
}
function record(scene,next){
 const lines=[],remaining={...scene.heals}
 for(const e of scene.events){
  if(e.phase==='support'){
   lines.push(owner(e.id)+' · '+supportLine(e))
   if(e.heal)remaining[e.target]-=e.heal
  }
  const name=who(e.id)
  if(e.phase==='coffin')lines.push(name+' · coffin '+label(e.k)+' · '+e.action)
  if(e.phase==='graft')lines.push(name+' took '+e.part+' from '+(owner(e.id)===owner(e.donor)?'':'enemy ')+short(e.donor))
  if(e.phase==='skate')lines.push(who(e.target)+' gained 2 ice shield through next round')
  if(e.phase==='bluff')lines.push(name+' · +'+e.amount+' damage from decoys')
  if(e.phase==='contested')lines.push(name+' could not claim '+short(e.donor)+'’s contested grave')
  if(e.phase==='promotion')lines.push(name+' promoted to '+ranks[e.rank])
  if(e.phase==='xp')lines.push(name+' gained '+e.gain+' XP · '+e.xp+' total')
  if(e.phase==='arrival')lines.push(name+' arrived at '+label(e.k))
  if(e.phase==='cast')lines.push(name+' used '+describe(scene.orders[e.id],e.id))
  if(e.phase==='score')lines.push(name+' crossed')
  if(e.heel)lines.push(name+' struck the heel of '+short(e.target)+' · lethal through shields')
  if(e.guard)lines.push(who(e.target)+' blocked '+e.guard+' damage')
  if(e.loss!=null)lines.push(name+' → '+short(e.target)+' · '+(e.loss?'−'+e.loss+' HP':'blocked'))
 }
 for(const note of scene.notes)if(note.startsWith('Wukong'))lines.push(note)
 for(const {id,to,clash,phase} of scene.steps)lines.push(who(id)+(clash?' clashed at ':phase==='slide'?' slid to ':' → ')+label(to))
 for(const [id,n] of Object.entries(remaining))if(n&&scene.opening[id])lines.push(who(id)+' healed '+n)
 for(const id of scene.saved)lines.push(who(id)+' rescued')
 for(const id of scene.fallen)if(scene.opening[id])lines.push(who(id)+' fell')
 const progress=st=>st.teams.map(({captain,rank,xp})=>({captain,rank,xp}))
 log.unshift({round:duel.round,marks:duel.marks,scene,start:progress(duel),end:progress(next),
  text:'<small>'+(lines.join('<br>')||'No change')+'</small>'})
}
function edit(next){
 try{validate(duel,0,next)}
 catch(e){popup('<h2>Order unavailable</h2>'+e.message+'. Clear competing orders or free up energy and try again.');return}
 plan=next
 clearFocus()
 battle()
}
function setOrder(o){
 const orders={...plan.orders}
 for(const [id,p] of Object.entries(orders))if(p.assist===focus||p.link===focus)delete orders[id]
 if(o.link)delete orders[o.link]
 orders[focus]=o
 edit({...plan,orders})
}
function tile(k){
 const opts=targets().filter(o=>o.k===k||o.kind==='monte'&&o.second===k),u=lookup(duel.board,k)
 if(opts[0]?.kind==='monte'){
  choices=opts
  const other=o=>o.k===k?o.second:o.k
  popup('<h2>First tile · '+label(k)+'</h2><p>Choose the second tile and the real Wukong.</p>'+
   [...new Set(opts.map(other))].map(t=>'<small>Also '+label(t)+'</small><div class="buttons">'+opts.map((o,i)=>other(o)===t?button('choice '+i,'♛ '+label(o.real)):'').join('')+'</div>').join(''))
  return
 }
 if(opts.length){
  if(mode==='Summon')edit({...plan,drops:plan.drops.concat({id:focus,k})})
  else if(opts.length===1)setOrder(opts[0])
  else{
   choices=opts
   popup('<h2>'+short(focus)+' · '+label(k)+'</h2><div class="buttons">'+opts.map((o,i)=>button('choice '+i,describe(o,focus))).join('')+'</div>')
  }
  return
 }
 const pending=plan.drops.find(v=>v.k===k)
 if(pending)return edit({...plan,drops:plan.drops.filter(v=>v!==pending)})
 if(u?.foe||u&&duel.winner!==null)return inspect(u.id)
 clearFocus()
 if(u){focus=u.id;mode='Move'}
 battle()
}
function inspect(id){
 const u=duel?.board[id]
 const t=duel?.teams[+id.startsWith('r-')]
 popup((u?'<p>'+who(id)+' · '+status(u)+'</p>':'')+powers(id,t?.captain===baseId(id)?t.rank:0))
}
function botPlan(s){
 return chooseLevel(level,publicView(duel,s),'balanced',seed+2*duel.round+s,s?presets[opponent]:deck,{},672)
}
function processTurn(suggest){
 busy=true
 main.inert=true
 const lock=main.querySelector('[data-do="lock"]')
 lock.textContent='Planning…'
 setTimeout(()=>{
  try{
   if(suggest){
    const next=botPlan(0)
    edit({...next,drops:next.drops.map(({id,k})=>({id,k}))})
   }else{
    const result=resolveRound(duel,[plan,botPlan(1)])
    record(sceneFor(result.scene,0),result.next)
    duel=result.next
    newPlan()
    battle()
    window.scrollTo(0,0)
   }
  }catch(e){console.error(e);battle();popup('Could not resolve. '+e.message)}
  finally{main.inert=false;busy=false}
 },35)
}
document.addEventListener('click',e=>{
 const action=e.target.closest('[data-do]')?.dataset.do
 if(!action||busy)return
 const [cmd,arg,step]=action.split(' ')
 if(dialog.open)dialog.close()
 switch(cmd){
 case 'replay':review(+arg,+step||0);return
 case 'results':results();return
 case 'help':popup(`<h2>Cross the board</h2>
 <p>Reach the red edge with more fighters than the rival sends across in the same round. Tied crossers leave play. A tie at round 20 is a draw.</p>
 <p><b>Recruit</b> · Tap a card and a glowing home tile. You have six fighter slots. New arrivals act next round. Income is 3 up to 9. Draws, income and recruitment end after round 12.</p>
 <p><b>Plan</b> · Tap a fighter, select an action and tap a glowing tile. Unassigned fighters Hold. Select a planned fighter again to edit it. Skills spend one charge unless passive. Healing and shielding can repeat. Your plan previews team support if the rival Holds. The battle log shows shields granted even when no one attacks.</p>
 <p><b>Resolve</b> · Abilities, melee, movement, ranged fire. Every fourth round the ridge pushes fighters out of midfield and blocks basic fire across it in Valley, or a storm blocks basic attacks on the Strand.</p>
 <h2>Promote your captain</h2>
 <p>Only the first XP can come in hand. To earn more, your captain must start the round on the field. Warriors and Conquerors earn at most 1 XP per round. Commanders can earn several, up to 3 total XP.</p>
 <p>${Object.entries(earn).map(([a,b])=>'<b>'+a+'</b> · '+b).join('</p><p>')}</p>
 <p>At 1, 2 and 3 total XP pay 2, 2 and 3 energy to advance. Promote once per planning round, even after recruitment ends. Pick an order with your current form. Stats and passive effects apply at reveal. Newly unlocked orders become available next round.</p>
 <p>Try <b>Suggest</b> to preview a bot plan. Review or edit it before locking.</p>`);return
 case 'view':{
  const offset=$('catalog').scrollTop
  pick=arg;setup();$('catalog').scrollTop=offset;window.scrollTo(0,0);return
 }
 case 'build':deck=presets[arg].slice();pick=deck[0];setup();$('myDeck').scrollIntoView();return
 case 'toDeck':$('myDeck').scrollIntoView();return
 case 'browse':$('browse').scrollIntoView();$('search').focus({preventScroll:true});return
 case 'replace':popup('<h2>Replace a teammate</h2><div class="picks">'+picker(deck.slice(1),'swap')+'</div>');return
 case 'swap':deck[deck.indexOf(arg)]=pick;setup();return
 case 'captain':{
  const i=deck.indexOf(pick)
  if(i>0)deck[i]=deck[0]
  deck[0]=pick
  setup();return
 }
 case 'start':start();return
 case 'exit':if(duel.winner===null){popup('<h2>Leave this duel?</h2><p>This practice match will be lost.</p>'+button('quit','Return to decks'));return}
 case 'quit':setup();window.scrollTo(0,0);return
 case 'inspect':inspect(arg);return
 case 'hand':if(focus===arg)clearFocus();else{focus=arg;mode='Summon'}break
 case 'tile':tile(+arg);return
 case 'mode':if(arg==='Hold'){
   mode=arg
   return tile(duel.board[focus].k)
  }
  mode=arg;break
 case 'choice':setOrder(choices[+arg]);return
 case 'remove':edit({...plan,drops:plan.drops.filter(u=>u.id!==arg)});return
 case 'clear':{
  const orders={...plan.orders}
  delete orders[arg]
  for(const [id,o] of Object.entries(orders))if(o.assist===arg||o.link===arg)delete orders[id]
  edit({...plan,orders});return
 }
 case 'promote':edit({...plan,promote:!plan.promote});return
 case 'reset':newPlan();break
 case 'lock':case 'suggest':processTurn(cmd==='suggest');return
 }
 battle()
})
setup()

// Snapshot of the seeded comparison, kept out of the live game.
function results(){
 const hard=trials['lookahead-captains'],expert=trials['mcts-captains']
 const {Infirmary:florence,InfirmaryMulan:mulan}=trials['lookahead-recheck'].decks
 const pct=n=>Math.round(n)+'%'
 const games=Object.values(trials).reduce((n,t)=>n+t.games,0)
 const table=(rows,a='Hard',b='Expert')=>`<table class="scorecard"><tr><th></th><th>${a}</th><th>${b}</th></tr>`+
  rows.map(([key,a,b])=>'<tr><td>'+key+'</td><td>'+a+'</td><td>'+b+'</td></tr>').join('')+'</table>'
 const compare=(name,f)=>[name,f(hard,'lookahead'),f(expert,'mcts')]
 const {Common,Comparison}=study.current
 const medic=study.florence
 const g=songTrial.groups
 const builds={...followup.builds,...g},allies=followup.allies
 const song=g.Crossfire,duet=g.Undercurrent,shop=g.Workshop,yard=g.Switchyard
 const {builds:variants,cores}=heelTrial
 const {poolSingle:single,poolWide:wide,flankersWide}=flankTrial
 const groups=collectionTrial.decks
 const count=(name,key)=>Object.values(groups[name]).reduce((n,r)=>n+r[key],0)
 const study7=payoffTrial.decks
 const {Duel,Highway,Monte,Parts,Flank}=study7
 const latest=guardTrial.decks
 const {buffs,freshBolt,roles}=fieldTrial
 popup(`<div class="eyebrow">Current rules · Six slots</div>
  <h2>How does Mulan earn Flank?</h2>
  <p>At IV, deal HP damage with a basic attack. A hit on the promotion turn counts. A fully shielded hit earns nothing.</p>
  ${table([['Mulan crossings',mulanTrial.A.crossed,mulanTrial.D.crossed],['Repeat Flank finishes',mulanTrial.A.repeatGoal,mulanTrial.D.repeatGoal]],'Auto','On hit')}
  <small>${mulanTrial.D.games} Hard games per rule with the same deals. Try Stack against Hunters or Pins.</small>
  <div class="eyebrow">Earlier six-slot rules · Automatic Flank</div>
  <h2>How often do captains ascend?</h2>
  <p>All 90 captains played on both maps and from both seats. The median duel lasted ${fieldTrial.median} rounds.</p>
  ${table(Object.entries(roles).map(([name,r])=>[name,pct(100*r.III/r.starts),pct(100*r.IV/r.starts)]),'Rank III','Rank IV')}
  <small>${fieldTrial.games} Normal games with the original teams. Includes captains who stayed in hand. Teams with four Common replacements scored ${fieldTrial.swaps}% against the same rivals.</small>
  <h3>Three revised upgrades</h3>
  ${table(['wukong','bunyan','helsing'].map(id=>[short(id),buffs[id].before.score+'%',buffs[id].after.score+'%']),'Before','Now')}
  <small>Team score over 64 Hard games per cell. Each pair uses the same two lineups and deals. Draws count half.</small>
  <p>Wukong had shield after Awakening in ${buffs.wukong.after.shielded} games. Bunyan cleaved in ${buffs.bunyan.after.cleave}, up from ${buffs.bunyan.before.cleave}. Van Helsing fired twice in ${buffs.helsing.after.repeat}.</p>
  <p>Across 64 games with fresh deals, Van Helsing’s team score went from ${freshBolt.helsing.before.score}% to ${freshBolt.helsing.after.score}%. Try Hunters and decide when to save Silver Bolt for a runner.</p>
  <div class="eyebrow">Earlier five-slot rules · ${guardTrial.games} Hard games</div>
  <h2>Achilles without Spear</h2>
  <p>Achilles now relies on his guard and basic attacks. Duel scored ${latest.Duel.all.score}% across both collections, down from ${Duel.after.score}%. Against Flankers alone the full deck scored ${latest.Flank.full.score}%.</p>
  ${table(Object.entries(latest).filter(([,r])=>r.four).map(([name,r])=>[name,r.full.score+'%',r.four.score+'%']),'Full','4 swaps')}
  <small>64 games per cell. Four teammates were replaced with Commons close in cost. Draws count half.</small>
  <p>Hook cast in ${latest.Keelhaul.all.cast} of 128 Keelhaul games and ${latest.Broadside.all.cast} of 128 Broadside games. Monster collected both parts in ${latest.Parts.all.both} of 128 games.</p>
  <div class="eyebrow">Earlier rules · Seventh pass · ${payoffTrial.games.toLocaleString('en-US')} Hard games</div>
  <h2>Did the tricks pay off?</h2>
  ${table(Object.entries(study7).map(([name,r])=>[name==='Flank'?'Duel vs Flankers':name,pct(r.before.score),pct(r.after.score)]),'Pass 6','Pass 7')}
  <small>Same deals and seats. Each deck played 64 games with its full list and 64 with four Common replacements per version. Duel also played 64 games against Flankers with its full list. Draws count half. Small differences can easily reverse.</small>
  <h3>What changed?</h3>
  <p><b>Achilles</b> blocked damage in ${Duel.after.guarded} games and reached IV in ${Duel.after.fourth}. Rivals landed ${Duel.after.heel} heel executions, previously ${Duel.before.heel}. Flankers landed another ${Flank.after.heel} in the separate matchup.</p>
  <p><b>Jack Frost</b> gave ice shields in ${Highway.after.iceShield} games. Teammates rode his road in ${Highway.after.ride}, rivals in ${Highway.after.rivalRide}.</p>
  <p><b>Wukong</b> split in ${Monte.after.split} games and gained extra attack from his decoys in ${Monte.after.tricked}. Bots guess one identity. A human bluff may play out differently.</p>
  <p><b>Monster</b> took a part in ${Parts.after.graft} games, up from ${Parts.before.graft}. He got both parts in ${Parts.after.both}, up from ${Parts.before.both}.</p>
  <div class="eyebrow">Earlier rules · Missing teammates · ${collectionTrial.games.toLocaleString('en-US')} Hard games</div>
  <h2>Can I swap a partner?</h2>
  <p>We replayed 32 deals from both sides. First we replaced the first teammate in each list with a Common. Then we replaced four teammates, including that partner. The other side kept its original cards.</p>
  <table class="scorecard"><tr><th>Deck</th><th>Full</th><th>1 swap</th><th>4 swaps</th></tr>
   ${Object.entries(groups).map(([k,r])=>'<tr><td>'+k+'</td><td>'+pct(r.full.score)+'</td><td>'+pct(r.one.score)+'</td><td>'+pct(r.four.score)+'</td></tr>').join('')}</table>
  <small>Team score · 64 games per cell, draws count half. In the first 16 deals the second teammate was always drawn last. The other 16 varied the order. Small differences can easily reverse.</small>
  <h3>Did the trick happen?</h3>
  <p>Across ${count('Highway','games')} games per deck, an ally rode Jack’s ice in ${count('Highway','ride')} and a rival used it in ${count('Highway','enemyRide')}. The Monster collected a part in ${count('Parts','grafted')} and both parts in ${count('Parts','both')}.</p>
  <p>Wukong split in ${count('Monte','split')} games. At least one decoy took damage in ${count('Monte','popped')}. Dracula returned in ${count('Coffin','returned')}. Rivals broke a coffin in ${count('Coffin','broken')}.</p>
  <div class="eyebrow">Rear diagonals · 640 Hard games</div>
  <h2>Who guards the heel?</h2>
  <p>We replayed ${wide.games} games with both rear diagonals exposed. Legal attack rounds rose from ${single.open} to ${wide.open}. Rivals tried ${wide.tries} times and killed Achilles ${wide.kills} times. Even melee can strike from those diagonals.</p>
  <p>In the wider version, a legal shot appeared in ${wide.exposed} of ${wide.active} games where Achilles had a turn. His opponent could still win by crossing instead.</p>
  <p>Achilles teams scored ${wide.score}% with three exposed tiles, down from ${single.score}%. Against Flankers they scored ${flankersWide.score}%. Only the heel changed in this comparison.</p>
  <div class="eyebrow">Earlier rules · One rear tile · ${heelTrial.games} Hard games</div>
  <h3>Three earlier lineups</h3>
  <p>These teams shared ${cores.achilles.map(short).join(', ')}. Hercules matches Achilles in price, stats and XP class.</p>
  ${table(['Duel','Phalanx','Breakaway'].map(k=>[k,pct(variants[k].score),pct(variants[k].hercules.score)]),'Achilles','Hercules')}
  <h3>Two builds per captain</h3>
  ${['hook','odysseus'].map(id=>'<p>'+cores[id].map(short).join(' · ')+'</p><small>'+
    Object.keys(variants).filter(k=>presets[k][0]===id).map(k=>k+' '+pct(variants[k].score)).join(' · ')+'</small>').join('')}
  <small>64 games per team. Different hands and bot choices can swing the scores.</small>
  <div class="eyebrow">Trick decks · ${trickTrial.games} Hard games</div>
  <h2>Does the trick help?</h2>
  <small>Earlier test · Achilles used the old Duel ability here.</small>
  <p>Same deals, both sides. The second score shows what happened when the captain couldn’t use their signature. Teammates kept all their abilities.</p>
  ${table(Object.entries(trickTrial.decks).map(([name,r])=>[name+' · '+r.games,pct(r.score),pct(r.without)]),'With','Without')}
  <small>Games per version beside each deck. Draws count half. Removing a skill changes the bot’s choices and can slow promotions. Use the deck menu to try each trick and its counter.</small>
  <div class="eyebrow">Fourth playtest · ${songTrial.games} Hard games</div>
  <h2>Who should lead?</h2>
  <small>These results predate Mermaid’s shield and extra song at III, and Leonardo’s Pulley upgrades.</small>
  <p>Across two decks each, Mermaid restored ${song.healed+duet.healed} HP as captain but only sang in ${song.used+duet.used} of ${song.games+duet.games} games. Leonardo paired ${shop.shots+yard.shots} of ${shop.casts+yard.casts} Pulley uses with an attack.</p>
  ${table(['mermaid','leonardo'].map(id=>[heroName(id),pct(g[id].previous),pct(g[id].score)]),'Before','Now')}
  <small>64 Hard games leading general decks per fighter. The bots also learned the new abilities.</small>
  <p>Two decks per captain. Each pair kept all ten cards, the same opening hand members and the same rivals. Both possible leaders started in hand.</p>
  ${['mermaid','leonardo','holmes','nemo'].map(id=>(id==='holmes'?'<p>Earlier tests · pass three</p>':'')+`<h3>${heroName(id)}</h3>`+
    Object.keys(strategies).filter(k=>presets[k][0]===id).map(k=>{
     const b=builds[k],swap=builds[k+'Swap']
     return `<div class="group"><b>${k} · ${pct(b.score)}</b><p>${strategies[k]}</p><small>Reached IV in ${b.captainIV??b.IV}/${b.games} games. With ${short(presets[k][1])} leading · ${pct(swap.score)}</small></div>`
    }).join('')).join('')}
  <small>32 games per leader. Draws count half. Small samples and bot choices can make a big difference.</small>
  <h3>Mulan and eight supports · pass four</h3>
  <p>Over 32 deals from both seats, Stack scored ${pct(g.Stack.score)}. Replacing Bigfoot with Mermaid gave ${pct(g.Replace_bigfoot.score)}. With five healers it scored ${pct(g.FiveReordered.score)} or ${pct(g.Replace_leonardo.score)} depending on draw order. Mermaid only played ${g.Replace_leonardo.fielded} times in the higher scoring version. Try Hunters or Pins against Stack.</p>
  <h3>Commons in mixed decks · pass three</h3>
  <p>In 64 games each, teams with Blackbeard scored ${pct(allies.blackbeard.score)} and teams with Sandman scored ${pct(allies.sandman.score)}. Both did better here than in the smaller Normal test.</p>
  <details><summary>Previous results · pass three</summary><div class="eyebrow">Third playtest · ${study.total.toLocaleString('en-US')} bot duels</div>
  <h2>How do Commons fit?</h2>
  ${table([['45 Commons',pct(Common.ally.score),pct(Common.captain.score)],['12 others',pct(Comparison.ally.score),pct(Comparison.captain.score)]],'Ally','Captain')}
  <p>One slot changed at a time. Each fighter started in hand for 16 Normal games per role. The comparison includes ten Rares and two Legendaries. Open a fighter’s mixed deck results to see how often they played.</p>
  <h3>Fresh deals on Hard</h3>
  ${table(['Commons','March','Raiders','Guard','Relief','Stack'].map(k=>{
   const r=study.teams.fresh[k]
   return [k,pct(r.score),r.limit]
  }),'Score','Round 20')}
  <small>56 games per deck. Draws count half. The last column counts games that reached round 20.</small>
  <p>Try three all-Common teams first. Then compare Guard’s four original supports with Relief’s four new ones. Stack brings all eight and gives up four attackers.</p>
  <p>Mulan crossed in ${study.teams.fresh.Stack.winsWithCaptainCrossing} of Stack’s ${study.teams.fresh.Stack.wins} wins. With Robin leading the same ten cards, Stack scored ${pct(study.stack.controls.Robin.score)}. Replacing the four new supports with equally priced David, Billy, Aladdin and Loki under Mulan scored ${pct(study.stack.controls.Split.score)}. Try racing the other lane.</p>
  <div class="group"><b>Protect Florence</b><p>Keep a teammate ahead within two tiles for 1 shield. Across the same 56 Infirmary games, Florence reached IV ${medic.after.IV} times, up from ${medic.before.IV}. Both her abilities and the bot’s positioning changed.</p></div></details>
  <details><summary>Previous results · pass two</summary><div class="eyebrow">Second playtest · ${games.toLocaleString('en-US')} bot duels</div>
  <h2>Captain results</h2>
  <p>Promotions gave energy a second use. Both bots wasted less income.</p>
  <div class="group"><b>Can healers keep up?</b>
  <p>Florence and Santa restored 81 HP through repeatable team heals across 56 Infirmary games, up from 17. Tin’s automatic shield saved 13 HP, up from zero.</p>
  <p>Try leading Infirmary with Florence, then Mulan. Against seven opponents on fresh deals, Florence scored ${pct(florence.score)} and Mulan ${pct(mulan.score)} over 56 Hard games each. Florence’s team healed more, but she reached IV just ${Math.round(florence.IV*florence.n/100)} times. Try keeping her behind a runner.</p></div>
  <h3>Pace and promotions</h3>
  ${table([
   compare('Median rounds · v12',(t,k)=>trials[k+'-live'].median),
   compare('Median rounds · trial',t=>t.median),
   compare('Reached round 20',t=>pct(100*t.atLimit/t.games)),
   compare('Energy lost · v12',(t,k)=>trials[k+'-live'].players.overflow),
   compare('Energy lost · trial',t=>t.players.overflow),
   compare('Reached III',t=>pct(t.players.III)),
   compare('Reached IV',t=>pct(t.players.IV)),
   compare('Rounds at IV',t=>t.players.roundsIV)
  ])}
  <small>112 games per difficulty per ruleset. Energy lost is average overflow per player. Rounds at IV count the promotion round.</small>
  <div class="group"><b>Wait for Zeus?</b><p>Both plans recruited Zeus on round three. Playing a cheap ally first scored ${pct(trials['lookahead-tempo-cheap'].players.score)} against the test decks. Passing twice scored ${pct(trials['lookahead-tempo-pass'].players.score)}. Each plan played 64 Hard games.</p></div>
  <h3>Deck scores with captains</h3>
  ${table(Object.keys(hard.decks).map(name=>compare(name,t=>pct(t.decks[name].score))))}
  <p class="hint">28 games per deck per difficulty. Draws count half. These small samples help choose what to try with people.</p></details>`)
}
