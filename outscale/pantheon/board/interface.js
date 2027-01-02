function pawn(u,ghost=false,board){
 const {id,k,hp,foe}=u,{x:a,y:b,size}=pose(u,board)
 const state=ghost?' ghost':mode==='plan'&&id===active?' focus inspected':pending?.victim===id?' target':''
 const cells=Array.from({length:maxHearts(u)},(_,i)=>'<b class="'+(i<hp?'':'lost')+'"></b>').join('')
 return '<div id="u-'+id+'" class="pawn'+(foe?' foe':'')+state+(!hp?' doomed':'')+'" style="--cast:'+round(valley?25+(a-210)*.047:Math.atan((a-261)/(b-topY+95))*180/PI)+'deg;width:'+size+'px;height:'+size+'px;top:'+round(b)+'px;left:'+round(a)+'px;z-index:'+b+'"><img class="cast" src="'+assets[id]+'" alt=""><div class="foot"></div><img class="sprite" alt="'+heroName(id)+'" src="'+assets[id]+'"><span class="charge '+(u.ready?'lit':'')+'"></span>'+(u.aegis?'<span class="ward">'+u.aegis+'</span>':'')+'<i aria-label="'+hp+' of '+maxHearts(u)+' health">'+cells+'</i></div>'
}
function showRanks(id,count){
 const label=$(id)
 if(label.textContent===String(count))return
 label.textContent=count
 const helmets=label.closest('.fighters').querySelectorAll('canvas')
 helmets.forEach((el,i)=>el.classList.toggle('lit',i<count))
}
function body(board,exhibition=false){
 $('bodies').innerHTML=units(board).map(u=>pawn(u,false,board)).join('')
 const marks=mode==='film'?film[beat].props:mode==='end'?scene.marks:state?.marks||[]
 for(const u of units(board)){
  const el=$('u-'+u.id)
  fitBar(el,pose(u,board))
  battleArt.status(el,u,marks)
 }
 if(inAscension())captainArt.mount(board)
 if(playEdition)fighterMotion.mount(board,exhibition)
 else installIdle()
 const living=units(board).filter(u=>u.hp>0)
 showRanks('leftCount',deploymentCount(living.filter(u=>!u.foe))+(inAscension()?coffinSlot(state.marks,0):0))
 showRanks('rightCount',deploymentCount(living.filter(u=>u.foe))+(inAscension()?coffinSlot(state.marks,1):0))
}
function clean(){
 $('finish').hidden=$('verdict').hidden=true
 rangeLabels.clear()
 battleArt.stopReveal()
 battleArt.clear()
 for(let ctx of [ground,air,ink])ctx.clearRect(0,0,W,H)
 $('focusMark').hidden=$('cue').hidden=true
 $('cover').style.opacity=0
 $('damage').replaceChildren()
}
function tell(msg){
 if(watching)return
 $('message').hidden=false;$('message').textContent=msg
 clearTimeout(alertTimer);alertTimer=setTimeout(()=>$('message').hidden=true,1700)
}
function footnote(title,info,controls=[]){
 dismissSummonHint?.()
 $('desc').classList.remove('compact')
 $('desc').innerHTML=(title?'<b>'+title+'</b>':'')+(info?'<span>'+info+'</span>':'')
 $('tools').replaceChildren()
 for(const [text,fun,style] of controls){
  const el=document.createElement(fun?'button':'span')
  el.textContent=text;el.className=style||(!fun?'hint':'')
  if(fun)el.onclick=()=>{if((!watching||mode==='film')&&!grab)fun()}
  if(style==='go'){
   let c=document.createElement('canvas');c.className='glyph';elementGlyph(c,pointer);el.prepend(c)
  }
  $('tools').append(el)
 }
}
let mode='lobby',summons=[],card=null,slot=null,hover=null,orders={},active=null,action='hit',pending=null
let scene=null,serial=0,editTimer,alertTimer,grab=null
let state=null,nextState,profile='rush',deck=starter.slice(),seed,botPlan,hand=[],start={},roster=[]
const watching=false
const unitSize=id=>round(min(49+(baseId(id)==='robin'?4:0),(btm-topY)/7+6+(baseId(id)==='robin'?3:0)))
const foot=k=>feet(X(k),Y(k)),mid=k=>view(X(k)+.5,Y(k)+.5)
const skin=(k,pal,type)=>inlay(X(k),Y(k),pal,type)
const planning=()=>({...start,...Object.fromEntries(summons.map(u=>[u.id,u]))})
const planIndex=()=>boardIndex(start,state.marks,state.teams,eventAt(state.map,state.round),state.version)
const reservedBy=(k,except)=>Object.entries(orders).some(([id,o])=>id!==except&&destinations(o).includes(k))
const home=()=>freeHomes(start,0,planIndex()).filter(k=>!lookup(planning(),k)&&!reservedBy(k))
const used=id=>summons.some(u=>u.id===id)||orders.odysseus?.passenger===id
const available=(except=null)=>state.teams[0].energy-(promoteQueued?promotionCost(state,0):0)-summons.reduce((n,u)=>n+cards[u.id][1],0)-
 (except!=='odysseus'&&orders.odysseus?.passenger?cards[orders.odysseus.passenger][1]:0)
const slotsLeft=except=>deploymentLimit(state.version)-deploymentCount(mine(start,0))-coffinSlot(state.marks,0)-summons.length-Object.entries(orders).filter(([id,o])=>id!==except&&(o.passenger||o.revive)).length
const canAdd=()=>state.round<=12&&slotsLeft()>0&&home().length>0
const possible=id=>canAdd()&&hand.includes(id)&&!used(id)&&available()>=cards[id][1]
// Both seats plan with home on the left. Only flag a real opportunity to
// recruit before a runner can close this tile with one ordinary step.
function runnerWarnings(legal=home()){
 if(mode!=='deal'||state.round>12||slotsLeft()<=0||
    !hand.some(id=>!used(id)&&cards[id][1]<=available()))return []
 const {tiles,walls}=planIndex()
 return legal.filter(k=>{
  const runner=tiles[k+2]
  return runner?.foe&&!runner.frozen&&!tiles[k+1]&&!walls.has(k+1)
 })
}
const homeReason=k=>k==null||X(k)!==0?'Summon on the left edge':lookup(planning(),k)?'That tile is occupied':lookup(start,k+1)?.foe?'A runner threatens that square':'Reserved or blocked'
function choices(id,a){
 const options=legal(start,start[id],state.round,planIndex(),hand,a==='hit'?cells:[])
 if(orders.earhart?.kind==='earhart'&&id!=='earhart'){
  const shot=spotted(start[id],orders.earhart,start)
  if(shot&&!options.some(o=>isBasic(o)&&o.k===shot.k))options.push(shot)
 }
 return options.filter(o=>(a==='skill'?o.skill:!o.skill&&o.kind===a)
  &&(!o.follow||state.version!==previousRulesVersion&&canFollow(orders,id,o.follow))
  &&destinations(o).every(k=>(o.follow||!lookup(planning(),k))&&!reservedBy(k,id))
  &&(!o.link||!orders[o.link]?.assist||orders[o.link].assist===id)
  &&(!(o.passenger||o.revive)||slotsLeft(id)>0)
  &&(!o.passenger||!summons.some(u=>u.id===o.passenger)&&cards[o.passenger][1]<=available(id)))
}
function drawEnergyGem(icon){
 elementGlyph(icon,[
  '.....ggg.....','....gwwwg....','...gwwgggy...','..gwwggggyy..',
  '.gwwgggggyyc.','gwgggggggyyyc','ggggggggyyyyc','gyyyyyyyyyycc',
  '.cyyyyyyyycc.','..cyyyyyycc..','...cyyyycc...','....cyycc....','.....ccc.....'
 ])
}
function showBank(id,count){
 const bank=$(id)
 const compact=inAscension()
 if(bank.textContent===count+' energy'&&bank.classList.contains('compactBank')===compact)return
 bank.classList.toggle('compactBank',compact)
 if(compact){
  bank.innerHTML='<canvas aria-hidden="true"></canvas>'+(count==null?
   '<b aria-hidden="true">?</b><span class="bankUnit">Energy concealed</span>':
   '<b>'+count+'</b><span class="bankUnit"> energy</span>')
  drawEnergyGem(bank.firstChild)
 }else if(count==null)bank.textContent='Concealed'
 else bank.innerHTML='<b>'+count+'</b><span class="bankUnit"> energy</span><span class="meter" aria-hidden="true">'+energyDiamonds(count)+'</span>'
}
function arenaNav(picking){
 for(const id of ['strand','valley'])$(id).hidden=$(id).disabled=!picking
 $('arenaName').hidden=picking
 if(!picking)arenaEvents.sync()
 else arenaEvents.stop()
}
function sections(){
 $('omens').textContent=''
 preview.dataset.mode=mode
 if(mode!=='film')$('stageRail').hidden=true
 // Previews clear the drawing layers repeatedly. Only retire the opening
 // hint on a committed drop, a phase change or a restored later round.
 if(mode!=='deal'||summons.length||state.round!==1)$('goals').hidden=true
 if(playEdition){boardAudio.sync();reactions.sync();room?.chat?.dock(mode==='waiting')}
 if(mode!=='plan')delete $('focusMark').dataset.fighter
 $('lobby').hidden=$('crest').hidden=mode!=='lobby'
 preview.querySelector('header').hidden=mode==='lobby'
 const reading=mode==='inspect'||mode==='deal'&&card&&!grab?.live||
  mode==='plan'&&(action==='skill'||action==='hit'&&pending&&!pending.tileShot)
 $('signature').hidden=!reading
 if(!reading)abilityDemo.hide()
 $('deal').hidden=mode!=='deal'
 // Keep card geometry for the flight from hand to board.
 $('deal').style.visibility=reading?'hidden':''
 $('plan').hidden=mode!=='plan'||!!reading
 $('story').hidden=!['ready','film','end','waiting'].includes(mode)
 $('hit').style.display=['plan','deal','inspect','waiting','ready'].includes(mode)?'':'none'
 $('watch').textContent=!$('sheet').hidden?'Close':mode==='lobby'?'How to play':mode==='film'?'Replay log':'Guide'
 $('strand').setAttribute('aria-pressed',!valley)
 $('valley').setAttribute('aria-pressed',valley)
 arenaNav(mode==='lobby'&&$('sheet').hidden)
 $('watch').disabled=mode==='ready'
 $('ownSide').disabled=$('theirSide').disabled=!['deal','plan','waiting'].includes(mode)
 const names=playEdition&&room?.names
 const own=names&&names[room.side]||'You'
 const rival=playEdition&&room?names?.[1-room.side]||'Opponent':styles[profile].name.slice(4)
 for(const [button,name,team] of [[$('ownSide'),own,'allies'],[$('theirSide'),rival,'rivals']]){
  button.firstElementChild.textContent=name
  button.classList.toggle('longName',name.length>9)
  button.title=name
  button.setAttribute('aria-label',name+' · Inspect '+team)
 }
 captainHud()
 if(!state||mode==='lobby')return
 $('roundNo').textContent=state.round
 $('roundNo').classList.toggle('double',state.round>=10)
 // Saved duels withhold the next position until the viewer advances.
 // The projected replay already has each side's final list of fallen fighters.
 const lost=i=>teamLosses(state.teams[i],mode==='end'?scene.dead[i]:null)
 $('leftLost').textContent=lost(0)
 $('rightLost').textContent=lost(1)
 const reveal=mode==='film'||mode==='end'
 showBank('leftBank',reveal?scene.energy[0]:available())
 const concealed=reveal&&scene.horses.some(h=>h.foe)
 showBank('rightBank',concealed?null:reveal?scene.energy[1]:state.teams[1].energy)
}
// Death sites are never terrain. Show open graves for each ready Hades.
const graveGlyph=[
 '...#####...',
 '..#wgggy#..',
 '.#ggyycyb#.',
 '.#yycbccb#.',
 '.#ycbwbyb#.',
 '.#ybgwgbb#.',
 '.#ycbwbyb#.',
 '.#yccbccb#.',
 '#ggyyyyycc#',
 '#cbbbcccbb#',
 '.#########.']
function openGrave(m,board){
 return board[uid('hades',m.foe)]?.ready&&!lookup(board,m.k)
}
function markLanes(marks,board=start){
 if(mode!=='film'&&marks.some(m=>m.kind==='palm'))battleArt.warning(ground)
 for(const m of marks)if(m.k!=null){
  if(m.kind==='coffin'||m.kind==='highway'||m.kind==='ice'&&inAscension())continue
  if(m.kind==='grave'){
   if(openGrave(m,board)&&!summons.some(u=>u.k===m.k))
    glyph(ink,graveGlyph,...mid(m.k).map(round),0,m.foe?amber:sky)
  }else skin(m.k,m.foe?amber:sky,'aim')
 }
 if(inAscension()){
  captainArt.terrain(marks,board)
  for(const m of marks)if(m.column!=null)for(let y=0;y<7;y++)skin(at(m.column,y),m.foe?amber:sky,'aim')
 }
 for(const m of marks)if(m.lane!=null)for(let x=0;x<7;x++){
  skin(at(x,m.lane),m.foe?amber:sky,'aim')
 }
 // Keep row warnings behind range previews. In planning and inspection,
 // draw the objects after the tile tints so their colors stay legible.
 if(mode!=='film')battleArt.props(mode==='plan'||mode==='inspect'?marks.filter(m=>m.lane!=null):marks)
}
function render(){
 $('message').hidden=true
 finishEntrance()
 clean();sections()
 if(mode==='lobby'){showLobby();return}
 if(mode==='inspect'){showThreat();return}
 if(mode==='waiting'){
  body(planning());markLanes(state.marks);orderPins();placeTargets()
  waitingControls()
  return
 }
 if(mode==='plan'||mode==='deal'){
  body(planning())
  markLanes(state.marks)
  if(mode==='deal'){showHand();dealUI()}
  else{
   boardOrders()
   battleArt.props(state.marks.filter(m=>m.k!=null))
   planUI()
  }
  warnings(state.marks)
  placeTargets()
 }
}

function returnWarning(m,round){
 const when='R'+(round+Number(!m.due))+' Abilities'
 if(m.kind==='odin'&&m.lane!=null&&m.column!=null)return 'Cross '+label(at(m.column,m.lane))+' · −2 · '+when
 if(m.kind==='odin')return (m.column==null?'Row '+(m.lane+1):'Column '+label(m.column)[0])+' · −2 · '+when
 if(m.kind==='hammer')return 'Hammer '+label(m.k)+' · '+when
 return (m.foe?'Rival':'Your')+' Palm · '+when+(m.due?' · 3 / Hold 1':'')
}
function warnings(marks){
 const palms=marks.filter(m=>m.kind==='palm')
 const signals=marks.filter(m=>m.due!=null).map(m=>returnWarning(m,state.round))
 if(palms.some(m=>m.due!==false)){
  if(palms.every(m=>m.due==null))signals.push((palms.length===2?'Both palms':palms[0].foe?'Rival Palm':'Your Palm')+' · 3 damage / Hold 1')
  for(const u of units(start))if(palms.some(m=>m.due!==false&&m.foe!==u.foe)){
   const o=active===u.id&&pending?pending:orders[u.id]
   const n=u.foe||!o?'3/1':o.kind==='hold'?1:3
   $('u-'+u.id)?.insertAdjacentHTML('beforeend','<span class="palm">−'+n+'</span>')
  }
 }
 for(const m of marks)if(m.due==null&&m.k!=null&&!['grave','highway','coffin'].includes(m.kind)&&(!inAscension()||m.kind!=='ice'))signals.push(m.kind+' '+label(m.k))
 for(const m of marks){
  if(m.kind==='sentence')signals.push(short(m.target)+' −'+m.amount+' after Move · Group to share')
  if(m.kind==='coffin'&&m.pending)signals.push('Coffin '+label(m.k)+' · Return pending')
 }
 $('omens').textContent=signals.join(' · ')
}
