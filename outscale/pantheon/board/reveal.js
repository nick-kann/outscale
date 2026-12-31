let lastDraw=null,film=[],beat=0,paused=false,elapsed=0,frameId,stamp=0,path
function returnLobby(){
 if(playEdition){boardAudio.stopEffects();leaveRoom();clearMenu();closeSheet()}
 cancelLab()
 stopTimer();cancelAnimationFrame(frameId);serial++;clearLift();finishEntrance()
 mode='lobby';state=nextState=scene=pending=active=card=slot=hover=null
 $('message').hidden=true;$('time').style.transform='scaleX(0)'
 render()
}
function startDuel(){
 const [deal,roll]=crypto.getRandomValues(new Uint32Array(2))
 seed=deal
 if(playEdition){
  const profiles=Object.keys(styles)
  profile=profiles[roll%profiles.length]
 }
 enterRound(createMatch([deck,rivalDeck()],seed,valley?'valley':'strand'))
}
function enterRound(s){
 const before=scene?.final
 const horses=s.round>1&&scene?scene.horses:[]
 lastDraw=state&&s.round>1?s.teams[0].hand.find(k=>!state.teams[0].hand.includes(k)):null
 state=s;ignoreClickUntil=0;serial++;stopTimer();cancelAnimationFrame(frameId)
 orders={};summons=[];scene=nextState=active=pending=card=slot=hover=null
 $('message').hidden=true
 start=state.board;roster=mine(start,0).map(u=>u.id);hand=state.round<=12?state.teams[0].hand:[]
 if(!playEdition||!room)requestLab()
 mode='deal';makeHand();render()
 if(s.round===1)openingGoals()
 if(!hand.some(possible)&&roster.length)toOrders()
 arenaEvents.displace(before)
 arenaEvents.announce()
 if(horses.length)battleArt.uncover(horses.map(h=>lookup(start,h.k)).filter(Boolean),true)
}
function reveal(){
 if(mode!=='ready'&&mode!=='deal')return
 if((!playEdition||!room)&&awaitLab())return
 if(playEdition)boardAudio.effect('lock-orders')
 if(playEdition&&room){lockTurn();return}
 stopTimer();finishEntrance();clearLift()
 const result=resolveRound(state,[{orders,drops:summons},botPlan])
 scene=sceneFor(result.scene,0);nextState=result.next
 film=buildFilm(scene)
 replay()
}
function buildFilm(s){
 const reel=[],act=(name,type,board,lines,duration,data=[])=>reel.push({name,type,board,lines,duration,data})
 const cast=Object.keys(s.orders).filter(id=>s.orders[id].kind==='vanish'||s.events.some(e=>e.phase==='cast'&&e.id===id))
 const guards=s.fired.filter(id=>passive(id)&&s.hits[id])
 const groups=(items,fn)=>{for(let i=0;i<items.length;i+=4)fn(items.slice(i,i+4))}
 // A full-field Mythic needs a clear stage. Local effects still play together.
 let delay=0
 const entrants=s.drops.map(u=>{
  const duration=entranceInfo(u.id).duration,offset=duration>2000?delay:0
  if(duration>2000)delay+=duration
  return {...u,offset,duration}
 })
 if(s.horses.length)act('Trojan Horse','quiet',s.opening,s.horses.map(h=>eventLine(uid('odysseus',h.foe),'Horse at '+label(h.k)+' · opens next round')),1200)
 if(s.drops.length)act('Summons','drop',s.opening,s.drops.map(u=>eventLine(u.id,'Arrives at '+label(u.k))),max(980,...entrants.map(u=>u.offset+u.duration+230)),entrants)
 const escapes=s.steps.filter(m=>m.phase==='escape')
 if(escapes.length)act('Escape','move',s.opening,escapes.map(m=>eventLine(m.id,m.clash?'Blocked':label(m.from)+' → '+label(m.to))),1400,{moves:escapes,to:s.protectedBoard})
 if(cast.length)groups(cast,list=>{
  const spotlight=list.length===1&&cards[list[0]][1]>=5
  const lines=list.map(id=>spotlight?'<div class="cut"><img alt="" src="'+assets[id]+'"><div><strong>'+cards[id][5]+'</strong><span>'+(start[id].foe?'Rival · ':'Ally · ')+heroName(id)+'</span></div></div>':eventLine(id,describe(id,s.orders[id])))
  act('Signatures','cast',s.protectedBoard,lines,1350+list.length*185,list)
 })
 // Keep War after the opening exchange without counting it as delayed damage.
 const strikesByOrder=resolvedStrikes(s)
 const attackPhase=a=>a.skill&&baseId(a.id)==='ares'?'war':a.phase
 for(const phase of ['quick','hit','war']){
  const volley=strikesByOrder.filter(a=>attackPhase(a)===phase)
  const actors=[...new Set(volley.map(a=>a.id))]
  if(actors.length)groups(actors,list=>{
   const strikes=volley.filter(a=>list.includes(a.id)).map(a=>{
    if(!a.skill||baseId(a.id)!=='zeus')return {...a,source:a.id}
    const path=s.orders[a.id].hits.filter(h=>s.protectedBoard[h.victim]),index=path.findIndex(h=>h.victim===a.v)
    if(index<0)return {...a,source:a.id}
    return {...a,source:index?path[index-1].victim:a.id,chain:index,count:path.length}
   })
   act(phase==='quick'?'Quick Draw':phase==='war'?'God of War':'Attacks','attack',s.protectedBoard,list.map(id=>{
    const hits=strikes.filter(a=>a.id===id)
    return eventLine(id,hits.map(a=>(a.spirit?short(a.spirit)+' → ':'')+short(a.v)+(a.loss?' −'+a.loss:a.excess?'':' Guard')).join(' · '))
   }),1470+list.length*160,strikes)
  })
 }
 // Ordinary hits resolve on contact. Keep a separate recap only for
 // knockouts, saves and passives with their own effect.
 const targets=[...new Set([...s.fallen,...guards,...s.saved])].filter(id=>s.hits[id])
 const stopped=s.notes.filter(note=>note.includes('canceled')||note.includes('sealed'))
 if(stopped.length)act('Interrupted','quiet',s.protectedBoard,stopped.map(note=>'<p>'+note+'</p>'),1350)
 if(targets.length)groups(targets,list=>act('After the clash','damage',s.hits,list.map(id=>{
  const u=s.hits[id],n=s.blocked[id]||0
  return eventLine(id,(s.saved.includes(id)?'Revived · ':n?n+' blocked · ':'')+(u.hp?u.hp+' HP left':'Defeated'))
 }),820+list.length*80,list))
 let from=s.alive
 for(const phase of ['step','displace']){
  const moves=s.steps.filter(m=>m.phase===phase)
  if(!moves.length)continue
  const to=copyBoard(from)
  for(const m of moves)if(!m.clash)to[m.id].k=m.to
  const lines=moves.map(m=>{
   const leader=phase==='step'&&s.orders[m.id]?.follow
   if(leader)return eventLine(m.id,m.clash?short(leader)+' stopped · stays':'Follows '+short(leader)+' → '+label(m.to))
   return eventLine(m.id,m.clash?'Clash on '+label(m.to)+' · stays':label(m.from)+' → '+label(m.to))
  })
  act(phase==='step'?'Movement':'Displacement','move',from,lines,1540,{moves,to})
  from=to
 }
 const late=s.events.filter(e=>e.loss!=null&&!['quick','hit'].includes(e.phase))
 // A returning hammer, spear or Palm can miss the entire public board.
 // Never infer a hidden hit from the presence or absence of its effect.
 const scheduled=['hammer','odin','palm']
 const phases=new Set(late.map(e=>e.phase).filter(p=>!scheduled.includes(p)))
 for(const phase of [...phases,...scheduled]){
  const hits=late.filter(e=>e.phase===phase)
  const due=state.marks.filter(m=>m.kind===phase&&scheduled.includes(phase))
   .map(m=>m.id||uid('odin',m.foe)).filter(id=>phase==='odin'||from[id]?.hp&&!s.saved.includes(id))
  if(!hits.length&&!due.length)continue
  const to=copyBoard(from)
  for(const h of hits)to[h.target].hp=h.hp
  const lines=hits.map(h=>eventLine(h.target,(h.loss?'−'+h.loss+' · ':h.hp?'Guard · ':'')+(h.hp?h.hp+' HP left':'Defeated')))
  act(cards[hits[0]?.id||due[0]][5],'delayed',to,lines.length?lines:due.map(id=>eventLine(id,cards[id][5])),1500,hits)
  Object.assign(reel.at(-1),{due,prior:from,contact:({hammer:905,odin:1240,palm:1320,trap:700,pursuit:1196,divide:1220,napoleon:1197,cerberus:1090,mowgli:1150})[phase]})
  from=to
 }
 for(const e of s.events)if(e.phase==='relay'&&s.final[e.target]){
  act('Divine Phalanx','quiet',s.after,[eventLine(e.target,'Shield +2 next round')],1000)
  reel.at(-1).relay=e.id
 }
 if(s.crossings.length)act('Breakthrough','score',s.after,s.crossings.map(u=>eventLine(u.id,'Crosses at '+label(u.k))),1400,s.crossings)
 if(!reel.length)act('Both sides wait','quiet',s.final,['<p>Neither side advanced.</p>'],900)
 scoreEffects(reel,s,state.marks)
 scheduleImpacts(reel,s)
 return reel
}
function replay(){
 $('message').hidden=true
 mode='film';paused=false;beat=elapsed=0;serial++
 if(playEdition)boardAudio.resetCue()
 sections();paintBeat()
}
function paintBeat(){
 cancelAnimationFrame(frameId)
 const b=film[beat]
 clean()
 b.beforeContact=!!b.prior&&!abridge.matches&&elapsed<b.contact
 body(b.beforeContact?b.prior:b.board)
 story(b.name,b.lines,(beat+1)+' / '+film.length)
 for(const h of scene.horses){
  skin(h.k,gold,'set')
  glyph(ink,waitMark,...mid(h.k).map(round),0,gold)
 }
 if(playEdition&&b.type==='attack')for(const a of b.data)if(a.spirit)fighterMotion.cel(baseId(a.spirit),'attack',0)
 if(b.type==='move')path=passage(b.board,b.data.to,b.data.moves)
 if(b.type==='attack')for(const a of b.data)if(!a.skill||abridge.matches||!b.effects.some(e=>e.key===a.id))route(ink,a.origin??b.board[a.source].k,b.board[a.v].k,a.skill?gold:b.board[a.id].foe?amber:sky)
 if(b.type==='cast')for(const id of b.data){
  const o=scene.orders[id]
  if(!b.board[id])continue
  skin(o.k,gold,'set')
  if(o.kind==='hades')for(const h of o.hits)skin(h.grave,gold,'set')
  if(o.kind==='ares')for(const t of o.targets)if(b.board[t])skin(b.board[t].k,gold,'set')
  if(o.link&&o.landing!=null)skin(o.landing,gold,'set')
  if(o.mark!=null)markLanes([{foe:b.board[id].foe,lane:o.mark}])
 }
 if(b.type==='score'){
  for(const u of b.data)skin(u.k,gold,'set')
  showVerdict(scene.winner)
 }
 if(b.type==='delayed')markLanes(state.marks)
 if(b.warning)battleArt.warning(ground)
 filmControls()
 stamp=performance.now();animateBeat(stamp)
}
function filmControls(){
 footnote('Round '+state.round,paused?'Paused':'Both sides',paused?[
  ['Back',()=>changeBeat(-1),'quiet'],['Play',pauseFilm,'go'],['Next',()=>changeBeat(1)],['Skip',endRound,'quiet']
 ]:[['Pause',pauseFilm],['Skip',endRound,'quiet']])
}
function pauseFilm(){
 paused=!paused
 if(playEdition&&paused)boardAudio.stopEffects()
 filmControls();cancelAnimationFrame(frameId)
 if(!paused){stamp=performance.now();animateBeat(stamp)}
}
function changeBeat(n){
 beat=max(0,beat+n);elapsed=0
 if(playEdition)boardAudio.resetCue()
 if(beat===film.length)endRound()
 else paintBeat()
}
let nextPaint=0
function animateBeat(now){
 if(mode!=='film')return
 if(!paused&&now>stamp&&now<nextPaint){frameId=requestAnimationFrame(animateBeat);return}
 nextPaint=now===stamp?now+1000/24:max(now,nextPaint+1000/24)
 elapsed+=min(80,now-stamp);stamp=now
 const b=film[beat],t=sat(elapsed/b.duration)
 $('time').style.transform='scaleX('+t+')'
 battleArt.clear()
 air.clearRect(0,0,W,H);$('damage').replaceChildren()
 if(b.beforeContact&&(elapsed>=b.contact||abridge.matches)){
  b.beforeContact=false;body(b.board)
 }
 if(playEdition)fighterMotion.paint()
 if(playEdition&&!paused)boardAudio.filmCue(b,t)
 const f=abridge.matches?1:t
 switch(b.type){
  case 'drop':
   for(const u of b.data){
    const el=$('u-'+u.id)
    if(!abridge.matches&&elapsed<u.offset)el.style.opacity='0'
    else drawEntrance(u.id,u.k,sat((elapsed-u.offset)/u.duration),el)
   }
   break
  case 'cast':
   for(const id of b.data){
    const u=b.board[id],o=scene.orders[id]
    if(!u)continue
    baseRing(air,...foot(u.k),24,6,gold)
    if(o.kind==='heal'||o.kind==='shield'||o.kind==='stone'||o.kind==='wall'){
     sparks(o.k,f,jade)
     flyText(o.k,o.kind==='heal'?'+'+scene.heals[o.victim]:o.kind==='stone'?'Petrified':'Guard',f,true)
    }
   }
   break
  case 'attack':
   for(const a of b.data){
    if(!abridge.matches&&b.effects.some(e=>e.key===a.id&&a.skill))continue
    const u=b.board[a.source],v=b.board[a.v],p=a.skill?gold:u.foe?amber:sky
    if(a.chain!==undefined){
     const jump=(f-.09)/.68*a.count-a.chain
     if(jump>0&&jump<1.33)chainArc(u.k,v.k,jump)
     sparks(v.k,sat((jump-.52)/1.12),gold)
     continue
    }
    const from=a.origin??u.k
    if(a.spirit)glyph(air,graveGlyph,...mid(from).map(round),0,gold)
    if(distance(from,v.k)===1)slash(from,v.k,phaseAt(f,basicContact-.24,basicContact+.21),p)
    else shoot(from,v.k,phaseAt(f,.16,basicContact),p,a.skill)
    sparks(v.k,phaseAt(f,basicContact,.95),p)
   }
   break
  case 'damage':case 'delayed':
   if(b.beforeContact)break
   for(const item of b.data){
    const id=item.target||item
    const u=b.board[id]
    if(b.type==='damage'&&scene.saved.includes(id))flyText(u.k,'Revived',f,true)
    if(!u.hp){
     const fade=b.type==='delayed'?phaseAt(elapsed,b.contact+250,b.duration):phaseAt(f,.55,.96)
     $('u-'+id).style.opacity=1-.83*(abridge.matches?1:fade)
    }
   }
   break
  case 'move':{
   const move=phaseAt(f,.17,.81)
   followRanks(path,(1-cos(PI*move))/2,move)
   for(const m of b.data.moves)if(m.clash)sparks(m.to,phaseAt(f,.45,.9),amber)
   break
  }
  case 'score':
   for(const u of b.data){
    baseRing(air,...foot(u.k),25,6,gold)
    if(+u.foe===scene.winner)crossingBurst(u,f)
   }
   break
 }
 paintImpacts(b)
 if(!abridge.matches)paintEffects(b)
 if(paused)return
 if(t>=1){changeBeat(1);return}
 frameId=requestAnimationFrame(animateBeat)
}
function showLog(){
 if(mode==='film'&&!paused)pauseFilm()
 showSheet('<div class="sheetTop">Round '+state.round+'<small>Battle log</small></div><div class="log">'+film.map(b=>'<h3>'+b.name+'</h3>'+b.lines.join('')).join('')+
 scene.notes.filter(msg=>!msg.includes('canceled')&&!msg.includes('sealed')).map(msg=>'<p>'+msg+'</p>').join('')+'</div><div class="links tail"><button id="back">Back</button></div>')
 $('back').onclick=closeSheet
}
function endRound(){
 if(playEdition&&mode==='film'&&beat<film.length)boardAudio.stopEffects()
 cancelAnimationFrame(frameId);mode='end';clean();sections()
 $('time').style.transform='scaleX(0)'
 const w=nextState.winner,over=w!==null
 body(scene.crossings.length&&over?{...scene.final,...Object.fromEntries(scene.crossings.map(u=>[u.id,u]))}:scene.final)
 if(over){
  for(const u of scene.crossings)skin(u.k,gold,'set')
  showVerdict(w)
 }
 for(const h of scene.horses){
  skin(h.k,gold,'set');glyph(ink,waitMark,...mid(h.k).map(round),0,gold)
 }
 if(!over)markLanes(scene.marks,scene.final)
 if(beat===film.length)battleArt.uncover(units(scene.final).filter(u=>baseId(u.id)==='invisible'&&scene.orders[u.id]?.skill))
 const lines=[]
 if(scene.crossings.length)lines.push(...scene.crossings.map(u=>eventLine(u.id,'Reached the far edge')))
 const fallen=[...scene.fallen,...scene.delayed.filter(id=>!scene.after[id].hp)]
 if(fallen.length)lines.push(...fallen.map(id=>eventLine(id,'Defeated')))
 if(!over)for(const m of scene.marks)if(m.kind!=='grave')lines.push(eventLine(m.id||uid('odin',m.foe),
  m.lane!=null?'Gungnir hits row '+(m.lane+1)+' next round':m.kind==='palm'?'Palm next round · Hold for 1 instead of 3':cards[m.id][5]+(m.k!=null?' · '+label(m.k):'')))
 for(const h of scene.horses)lines.push(eventLine(uid('odysseus',h.foe),'Horse · '+label(h.k)))
 for(const [id,o] of Object.entries(scene.orders))if(o.kind==='vanish'&&scene.final[id])lines.push(eventLine(id,'Revealed at '+label(scene.final[id].k)))
 if(!lines.length){
  const arrivals=scene.drops.map(u=>eventLine(u.id,'Summoned · '+label(u.k)))
  const clash=scene.steps.filter(m=>m.clash).map(m=>eventLine(m.id,'Blocked at '+label(m.to)))
  lines.push(...arrivals,...clash)
  if(!lines.length){
   for(const u of [0,1].map(seat=>mine(scene.final,seat).sort((a,b)=>progressOf(b)-progressOf(a))[0]).filter(Boolean)){
    const n=6-progressOf(u);lines.push(eventLine(u.id,n+' step'+(n===1?'':'s')+' from the edge'))
   }
  }
 }
 if(!lines.length)lines.push('<p>Both sides saved their energy.</p>')
 story(over?['Victory','Defeat'][w]||'Draw':'Round '+state.round+' complete',lines,over?'Round '+state.round:nextState.round>12?'Final push':nextState.teams[0].energy+' energy next')
 footnote(over?'Duel finished':'Round '+state.round,over?(playEdition&&room?'Two-player duel':styles[profile].name):scene.crossings.length?'Tied crossing':'Review the turn',
  [['Log',showLog,'quiet'],['Replay',replay,'quiet'],...(playEdition&&room?duelControls(over):over?[['Lobby',returnLobby,'quiet'],['Rematch',startDuel,'go']]:[['Next round',()=>enterRound(nextState),'go']])])
}
