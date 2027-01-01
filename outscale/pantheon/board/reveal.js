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
 enterRound(createMatch([deck,rivalDeck()],seed,valley?'valley':'strand',playEdition&&ascensionSelected()?captainRulesVersion:rulesVersion))
}
function enterRound(s,intro=true){
 const before=scene?.final
 const horses=s.round>1&&scene?scene.horses:[]
 lastDraw=state&&s.round>1?s.teams[0].hand.find(k=>!state.teams[0].hand.includes(k)):null
 state=s;ignoreClickUntil=0;serial++;stopTimer();cancelAnimationFrame(frameId)
 promoteQueued=false;orders={};summons=[];scene=nextState=active=pending=card=slot=hover=null
 $('message').hidden=true
 start=state.board;roster=mine(start,0).map(u=>u.id);hand=state.round<=12?state.teams[0].hand:[]
 if(!playEdition||!room)requestLab()
 mode='deal';makeHand();render()
 if(s.round===1){openingGoals();if(intro&&inAscension())introduceCaptains()}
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
 const result=resolveRound(state,[currentPlan(),botPlan])
 scene=sceneFor(result.scene,0);nextState=result.next
 film=buildFilm(scene)
 replay()
}
// Read the effect from the same kit as inspection. A named form takes
// precedence over the printed skill, including Death Sentence and Encore.
function promotionLine({id,rank}){
 const kit=fighterKits[baseId(id)]
 const copy=rank===4?kit.ascend:rank===3?kit.awaken:''
 const [form,description]=copy.split(' · ')
 const title=description?form:rank===4?skillTitle(id):rankName[rank]
 const stat=rank===3?'+1 basic damage':'+2 HP'
 const side=id.startsWith('r-')?' rival':''
 return '<div class="promotionLine'+side+'"><img src="'+assets[id]+'" alt=""><div><div><strong>'+
  short(id)+' '+rankNumber[rank]+'</strong> · '+title+'<b>'+stat+'</b></div>'+
  (description||copy)+'</div></div>'
}
function buildFilm(s){
 const staged=!!s.preMelee
 let stage=-1
 const reel=[],act=(name,type,board,lines,duration,data=[])=>reel.push({name,type,board,lines,duration,data,stage})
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
 // Summons share the original opening. Apply just the public promotion
 // here, before any protection, payment of HP or ability movement appears.
 let opening=s.opening
 const promotions=s.events.filter(e=>e.phase==='promotion'&&opening[e.id])
 if(promotions.length){
  opening=copyBoard(opening)
  for(const e of promotions)for(const u of units(opening)){
   if(u.id!==e.id&&!(u.monte&&u.foe===opening[e.id].foe))continue
   u.rank=e.rank
   if(e.rank!==3)u.hp+=2
  }
  const rank=max(...promotions.map(e=>e.rank))
  const lines=promotions.map(promotionLine)
  const duration=[0,0,1050,1540,2160][rank]
  act(rankName[rank],'promotion',opening,lines,duration,promotions)
  Object.assign(reel.at(-1),{prior:s.opening,contact:duration*.36})
 }
 if(staged)stage=0
 const escapes=s.steps.filter(m=>m.phase==='escape')
 const escape=()=>act('Escape','move',opening,escapes.map(m=>eventLine(m.id,m.clash?'Blocked':label(m.from)+' → '+label(m.to))),1400,{moves:escapes,to:s.protectedBoard})
 if(escapes.length&&!s.movesFirst)escape()
 if(cast.length)groups(cast,list=>{
  const spotlight=list.length===1&&cards[list[0]][1]>=5
  const title=id=>s.orders[id].kind==='sentence'?'Death Sentence':skillTitle(id)
  const lines=list.map(id=>spotlight?'<div class="cut"><img alt="" src="'+assets[id]+'"><div><strong>'+title(id)+'</strong><span>'+(start[id].foe?'Rival · ':'Ally · ')+heroName(id)+'</span></div></div>':eventLine(id,describe(id,s.orders[id])))
  act('Signatures','cast',s.movesFirst&&escapes.length?opening:s.protectedBoard,lines,1350+list.length*185,list)
 })
 if(escapes.length&&s.movesFirst)escape()
 const strikesByOrder=resolvedStrikes(s)
 // Even a completely empty blast plays after movement. Use only visible hits.
 if(s.movesFirst)for(const id of cast){
  if(s.orders[id].kind==='monte')continue
  if(!['thor','blackbeard','gilgamesh','cerberus','wukong','suntzu'].includes(baseId(id)))continue
  if(!strikesByOrder.some(a=>a.stage===0&&a.id===id))
   strikesByOrder.push({id,stage:0,phase:'hit',skill:true,k:s.orders[id].k,miss:'Miss',loss:0})
 }
 const liveBoard=board=>Object.fromEntries(Object.entries(board).filter(([,u])=>u.hp))
 function attacks(board){
  let started=false
  const title=staged?['Ability hits','Melee clash',null,'Ranged shots'][stage]:'Attacks'
  for(const phase of ['quick','hit','war']){
   const volley=strikesByOrder.filter(a=>(a.miss||board[a.v])&&(!staged||a.stage===stage)&&(a.skill&&baseId(a.id)==='ares'?'war':a.phase)===phase)
   const actors=[...new Set(volley.map(a=>a.id))]
   if(actors.length)groups(actors,list=>{
    const strikes=volley.filter(a=>list.includes(a.id)).map(a=>{
     if(!board[a.id])return {...a,source:a.id,origin:a.origin??s.protectedBoard[a.id].k}
     if(a.miss||!a.skill||baseId(a.id)!=='zeus')return {...a,source:a.id}
     // Static is the short arc from a successful ranged basic. Unlike
     // Chain Lightning it can come from an empty-tile shot with no hit list.
     if(stage===3&&inAscension()){
      const source=volley.find(h=>h.id===a.id&&!h.skill&&!h.miss)?.v
      if(source)return {...a,source,staticArc:true}
     }
     const path=(s.orders[a.id].hits||[]).filter(h=>s.protectedBoard[h.victim]),index=path.findIndex(h=>h.victim===a.v)
     if(index<0)return {...a,source:a.id}
     return {...a,source:index?path[index-1].victim:a.id,chain:index,count:path.length,
      via:index===s.orders[a.id].via?s.orders[a.id].other:null}
    })
    act(phase==='quick'?'Quick Draw':phase==='war'?'God of War':title,'attack',board,list.map(id=>{
     const hits=strikes.filter(a=>a.id===id)
     return eventLine(id,hits.map(a=>a.miss?(a.v?short(a.v):label(a.k))+' · '+a.miss:(a.spirit?short(a.spirit)+' → ':'')+short(a.v)+(a.heel?' · Heel':a.pop?' · Decoy popped':a.loss?' −'+a.loss:a.excess?'':' Guard')).join(' · '))
    }),1260+list.length*120,strikes)
    if(!started)reel.at(-1).resetBoard=board
    started=true
   })
 }
 }
 const seen=new Set()
 function recap(board,ids){
  const targets=[...new Set(ids)].filter(id=>board[id]&&!seen.has(id))
  if(!targets.length)return
  for(const id of targets)seen.add(id)
  groups(targets,list=>act('After the clash','damage',board,list.map(id=>{
   const u=board[id],lost=staged&&!u.hp&&s.orders[id]?.kind==='hit'&&!s.orders[id]?.skill&&stage<(cards[id][4]>1?3:1)
   return eventLine(id,u.hp?(s.saved.includes(id)?'Revived · ':'')+u.hp+' HP left':lost?'Defeated · attack canceled':'Defeated')
  }),800,list))
 }
 function finishStage(board){
  if(!staged)return
  if(reel.at(-1)?.stage!==stage){
   act(stageNames[stage],'idle',board,['<p>No '+['abilities','melee attacks','moves','ranged shots'][stage]+' this round</p>'],390)
  }
  reel.at(-1).hold=340
 }
 const late=s.events.filter(e=>e.loss!=null&&!['quick','hit'].includes(e.phase))
 // A returning hammer, spear or Palm can miss the entire public board.
 // Never infer a hidden hit from the presence or absence of its effect.
 const scheduled=['hammer','odin','palm']
 function effects(from,early){
  const phases=early?[]:[...new Set(late.filter(e=>!s.beforeTravel||e.stage===stage).map(e=>e.phase).filter(p=>!scheduled.includes(p)))]
  if(early||!s.beforeReturns)phases.push(...scheduled)
  for(const phase of phases){
   const hits=late.filter(e=>e.phase===phase&&(!s.beforeTravel||e.stage===stage))
   const due=state.marks.filter(m=>m.due!==false&&m.kind===phase&&scheduled.includes(phase))
    .map(m=>m.id||uid('odin',m.foe)).filter(id=>phase==='odin'||from[id]?.hp&&(early||!s.saved.includes(id)))
   if(!hits.length&&!due.length)continue
   const to=copyBoard(from)
   for(const h of hits)to[h.target].hp=h.hp
   const lines=hits.map(h=>eventLine(h.target,(h.loss?'−'+h.loss+' · ':h.hp?'Guard · ':'')+(h.hp?h.hp+' HP left':'Defeated')))
   act(phase==='sentence'?'Death Sentence':skillTitle(hits[0]?.id||due[0]),'delayed',to,lines.length?lines:due.map(id=>eventLine(id,skillTitle(id))),1500,hits)
   Object.assign(reel.at(-1),{due,prior:from,contact:({sentence:920,hammer:905,odin:1240,palm:1320,trap:700,pursuit:1196,divide:1220,napoleon:1197,cerberus:1090,mowgli:1150})[phase]})
   if(early||s.beforeTravel)for(const h of hits)if(!h.hp&&!s.saved.includes(h.target))seen.add(h.target)
   from=liveBoard(to)
  }
  return from
 }
 let from=s.protectedBoard
 if(s.movesFirst)travel('ability')
 attacks(from)
 const stopped=s.notes.filter(note=>note.includes('canceled')||note.includes('sealed'))
 if(stopped.length)act('Interrupted','quiet',from,stopped.map(note=>'<p>'+note+'</p>'),1100)
 if(s.beforeReturns)from=effects(s.beforeReturns,true)
 const early=staged?s.fallen.filter(id=>s.preMelee[id]?.hp===0):[]
 if(staged){
  if(s.movesFirst){
   // Traps play after the landing. Only recap deaths already caused by hits.
   recap(s.beforeReturns,early.filter(id=>!s.beforeReturns[id]?.hp))
   from=liveBoard(from)
   travel('reaction')
   effects(from,false)
  }else if(s.beforeTravel){
   recap(s.beforeTravel,early.filter(id=>!s.beforeTravel[id]?.hp))
   from=liveBoard(s.beforeTravel)
   travel('ability')
   effects(from,false)
  }else recap(s.preMelee,early)
  const melee=liveBoard(s.preMelee)
  finishStage(melee)
  stage=1
  attacks(melee)
 }
 const hitBoard={...s.hits}
 for(const id of early)delete hitBoard[id]
 const laterGuards=new Set(strikesByOrder.filter(a=>a.stage===3).map(a=>a.v))
 recap(hitBoard,[...s.fallen.filter(id=>!s.hits[id]?.hp),...guards.filter(id=>!laterGuards.has(id)),...s.saved.filter(id=>!laterGuards.has(id))])
 finishStage(s.alive)
 if(staged)stage=2
 from=s.alive
 function travel(phase){
  const moves=s.steps.filter(m=>m.phase===phase)
  if(!moves.length)return
  const to=copyBoard(from)
  for(const m of moves)if(!m.clash)to[m.id].k=m.to
  const lines=moves.map(m=>{
   if(m.displaced)return eventLine(m.id,'Moved by ability · step canceled')
   if(m.clash&&phase==='step'&&s.beforeTravel&&lookup(from,m.to))return eventLine(m.id,label(m.to)+' occupied · stays')
   const leader=phase==='step'&&s.orders[m.id]?.follow
   if(leader)return eventLine(m.id,m.clash?short(leader)+' stopped · stays':'Follows '+short(leader)+' → '+label(m.to))
   return eventLine(m.id,m.clash?'Clash on '+label(m.to)+' · stays':label(m.from)+' → '+label(m.to))
  })
  act(phase==='reaction'?'After the hit':phase==='ability'?'Ability movement':phase==='slide'?'Ice Highway':phase==='step'?'Movement':'Displacement','move',from,lines,phase==='slide'?810:1540,{moves,to})
  from=to
 }

 travel('step')
 travel('slide')
 if(s.beforeTravel)from=effects(from,false)
 finishStage(from)
 if(staged){
  stage=3
  attacks(from)
  const shotBoard=Object.fromEntries(Object.keys(from).map(id=>[id,s.postShots[id]]))
  recap(shotBoard,[...s.fallen,...guards,...s.saved])
  from=liveBoard(shotBoard)
  finishStage(from)
  stage=4
 }
 travel('displace')
 if(!s.beforeTravel)effects(from,false)
 for(const e of s.events)if(e.phase==='relay'&&s.final[e.target]){
  act('Divine Phalanx','quiet',s.after,[eventLine(e.target,'Shield +2 next round')],1000)
  reel.at(-1).relay=e.id
 }
 let outcome=s.after
 if(inAscension())outcome=captainOutcome(s,act)
 if(s.crossings.length)act('Breakthrough','score',outcome,s.crossings.map(u=>eventLine(u.id,'Crosses at '+label(u.k))),1400,s.crossings)
 if(!reel.length)act('Both sides wait','quiet',s.final,['<p>Neither side advanced.</p>'],900)
 scoreEffects(reel,s,state.marks)
 if(inAscension()){
  combatArt.prepare(reel,s)
  captainLog(reel,s)
 }
 scheduleImpacts(reel,s)
 return reel
}
function replay(index=0){
 $('message').hidden=true
 mode='film';paused=false;beat=index;elapsed=0;serial++
 if(playEdition)boardAudio.resetCue()
 sections();paintBeat()
}
function paintedStrike(b,a){
 return a.bent||a.landingHit||a.skill&&b.effects.some(e=>e.key===a.id)
}
function paintBeat(){
 cancelAnimationFrame(frameId)
 const b=film[beat]
 clean()
 b.beforeContact=!!b.prior&&!abridge.matches&&elapsed<b.contact
 body(b.beforeContact?b.prior:b.board)
 if(inAscension()){
  captainHud(b.type==='promotion'&&!b.beforeContact)
  if(b.type!=='delayed')captainArt.terrain(state.marks.filter(m=>m.kind!=='sentence'||b.stage<=2),b.board)
 }
 paintStages(b)
 story(b.name,b.lines,scene.preMelee?stageNames[b.stage]||(b.stage===4?'Outcome':'Opening'):(beat+1)+' / '+film.length)
 for(const h of scene.horses){
  skin(h.k,gold,'set')
  glyph(ink,waitMark,...mid(h.k).map(round),0,gold)
 }
 if(playEdition&&b.type==='attack')for(const a of b.data)if(a.spirit)fighterMotion.cel(baseId(a.spirit),'attack',0)
 if(b.type==='move')path=passage(b.board,b.data.to,b.data.moves)
 if(b.type==='attack')for(const a of b.data)if(abridge.matches||!paintedStrike(b,a)){
  const source=a.origin??b.board[a.source].k
  if(a.via)route(ink,source,b.board[a.via].k,gold)
  route(ink,a.via?b.board[a.via].k:source,a.miss?a.k:b.board[a.v].k,a.skill?gold:b.board[a.id].foe?amber:sky)
 }
 if(b.type==='cast')for(const id of b.data){
  const o=scene.orders[id]
  if(!b.board[id])continue
  skin(o.k,gold,'set')
  if(o.kind==='hades')for(const h of o.hits)skin(h.grave,gold,'set')
  if(o.kind==='ares')for(const t of o.targets)if(b.board[t])skin(b.board[t].k,gold,'set')
  if(o.link&&o.landing!=null)skin(o.landing,gold,'set')
  if(o.kind==='monte')skin(o.second,gold,'set')
  if(o.mark!=null||o.column!=null)markLanes([{foe:b.board[id].foe,lane:o.mark,column:o.column}])
 }
 if(b.type==='score'){
  for(const u of b.data)skin(u.k,gold,'set')
  showVerdict(scene.winner)
 }
 if(b.type==='delayed')markLanes(state.marks,b.board)
 if(b.warning)battleArt.warning(ground)
 filmControls()
 stamp=performance.now();animateBeat(stamp)
}
function filmControls(){
 $('filmTap').setAttribute('aria-label',paused?'Resume replay':'Pause replay')
 footnote('Round '+state.round,paused?'Paused':pressVerb()+' field to pause',paused?[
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
  if(b.type==='promotion')captainHud(true)
 }
 if(playEdition)fighterMotion.paint()
 if(playEdition&&!paused)boardAudio.filmCue(b,t)
 const f=abridge.matches?1:t
 switch(b.type){
  case 'promotion':
   if(!abridge.matches)captainArt.promotion(b)
   break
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
    if(o.kind==='stone'||(!inAscension()||!b.aid)&&['heal','shield','wall'].includes(o.kind)){
     sparks(o.k,f,jade)
     flyText(o.k,o.kind==='heal'?'+'+scene.heals[o.victim]:o.kind==='stone'?'Petrified':'Guard',f,true)
    }
   }
   break
  case 'attack':
   for(const a of b.data){
    if(!abridge.matches&&paintedStrike(b,a)){
     if(a.miss&&f>.52)flyText(a.k,a.miss,phaseAt(f,.52,1),true)
     continue
    }
    const u=b.board[a.source]||scene.protectedBoard[a.source],v=b.board[a.v],p=a.skill?gold:u.foe?amber:sky
    if(a.staticArc){
     if(!abridge.matches){
      const jump=(elapsed-basicContact*b.duration)/274
      if(jump>0&&jump<1.33)chainArc(u.k,v.k,jump)
      sparks(v.k,phaseAt(elapsed,strikeTime(b,a),b.duration),gold)
     }
     continue
    }
    if(a.chain!==undefined){
     const jump=(f-.09)/.68*a.count-a.chain
     if(jump>0&&jump<1.33)chainArc(u.k,v.k,jump)
     sparks(v.k,sat((jump-.52)/1.12),gold)
     continue
    }
    const from=a.origin??u.k
    if(a.miss){
     shoot(from,a.k,phaseAt(f,.12,.63),p,false)
     if(f>.52)flyText(v?.k??a.k,a.miss,phaseAt(f,.52,1),true)
     continue
    }
    if(a.spirit)glyph(air,graveGlyph,...mid(from).map(round),0,gold)
    if(b.stage!==3&&distance(from,v.k)===1)slash(from,v.k,phaseAt(f,basicContact-.24,basicContact+.21),p)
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
   for(const m of b.data.moves)if(m.clash&&!m.displaced)sparks(m.to,phaseAt(f,.45,.9),amber)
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
 if(!abridge.matches){
  paintEffects(b)
  if(inAscension())captainArt.play(b,f)
 }
 if(inAscension())combatArt.play(b,f,abridge.matches)
 if(paused)return
 if(t>=1&&elapsed>=b.duration+(b.hold||0)){changeBeat(1);return}
 frameId=requestAnimationFrame(animateBeat)
}
function showLog(){
 if(mode==='film'&&!paused)pauseFilm()
 // Each group of simultaneous events shares one point in the viewer's replay.
 const entries=film.map((b,i)=>'<section data-beat="'+i+'"><h3><button aria-label="Play from '+b.name+'">'+b.name+'</button></h3>'+b.lines.join('')+(b.details||[]).join('')+'</section>')
 showSheet('<div class="sheetTop">Round '+state.round+'<small>Battle log · '+pressVerb()+' to replay</small></div><div class="log">'+entries.join('')+
 scene.notes.filter(msg=>!msg.includes('canceled')&&!msg.includes('sealed')).map(msg=>'<p>'+msg+'</p>').join('')+'</div><div class="links tail"><button id="back">Back</button></div>')
 for(const b of $('sheet').querySelectorAll('[data-beat]'))b.onclick=()=>{
  closeSheet()
  replay(+b.dataset.beat)
 }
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
 if(inAscension())for(const e of scene.events){
  if(e.phase==='promotion')lines.push(eventLine(e.id,rankName[e.rank]+' · '+rankNumber[e.rank]))
  if(e.phase==='xp')lines.push(eventLine(e.id,'+'+e.gain+' XP · '+e.xp+'/3'))
 }
 if(!over)for(const m of scene.marks)if(!['grave','highway','coffin'].includes(m.kind))lines.push(eventLine(m.id||uid('odin',m.foe),
  m.kind==='sentence'?'Death Sentence · '+short(m.target)+' −'+m.amount+' after Move':m.due!=null?returnWarning(m,state.round+1):m.lane!=null?'Gungnir hits row '+(m.lane+1)+' next round':m.kind==='palm'?'Palm next round · Hold for 1 instead of 3':skillTitle(m.id)+(m.k!=null?' · '+label(m.k):'')))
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

const stageNames=['Abilities','Melee','Move','Ranged']
// Painted in the same coordinates and palettes as the round crest and order pins.
const stageArt=[
 ['......######.','.....#gwwwg#.','....#gwwgy#..','...#gwwgy#...','..#gwwgy####.','.#gwwwwwwgy#.','.#yyywwggy#..','.###gwwgy#...','..#gwwgy#....','..#gwgy#.....','.#gyy#.......','.#y##........','.##..........'],
 bladeMark,
 ['##.....##.....','#wg#...#wg#...','.#wg#...#wg#..','..#wg#...#wg#.','...#wg#...#wg#','..#ggy#..#ggy#','.#ggy#..#ggy#.','#ggy#..#ggy#..','#yy#...#yy#...','.##.....##....'],
 ['......#..####','.....#y##gwg#','....#yy##wy#b','...#y#.#gy##b','...g..#gy#..c','..#g.#gy#..#y','..#g#gy#..#y#','..#ggy#..#y#.','..#yy####y#..','.#gycyyyg#...','#gc##b###....','#y#..........','##...........']
]
function stageFrame(c,n,tight){
 const [dark,bronze,ochre,,light,pearl]=gold
 const stops=[9,116,202,287,391],h=tight?13:16
 c.clearRect(0,0,400,50)
 function plaque(x,end,y,col,cut){
  for(let j=-y;j<=y;j++){
   const trim=max(0,cut-y+abs(j))
   pix(c,x+trim,25+j,typeof col==='string'?col:col(j),end-x-2*trim)
  }
 }
 plaque(3,397,h+2,'#110d19',8)
 plaque(5,395,h,j=>j===-h?light:j<0?ochre:bronze,7)
 plaque(6,394,h-1,j=>j===1-h?'#6c4530':j<0?'#2b1f28':j<h-3?'#211823':'#18131d',7)
 for(const x of [6,394])gem(x,25,4)
 for(let i=1;i<4;i++){
  for(let y=-3;y<=3;y++)pix(c,stops[i]+1-abs(y),25+y,i===n||i===n+1?light:ochre,2)
 }
 const l=stops[n]+2,r=stops[n+1]-2,m=round((l+r)/2)
 plaque(l-1,r+1,h,'#190e19',6)
 plaque(l,r,h-1,j=>j<0?pearl:ochre,5)
 plaque(l+1,r-1,h-2,j=>j===2-h?'#b46d36':j<0?'#7a3926':j<h-4?'#59232a':'#381826',5)
 pix(c,l+6,26-h,pearl,r-l-12)
 pix(c,l+7,24+h,light,r-l-14)
 function gem(x,y,d){
  for(let i=-d;i<=d;i++){
   const a=d-abs(i)
   pix(c,x-a-1,y+i,dark,2*a+3)
   pix(c,x-a,y+i,i<=0?light:ochre,2*a+1)
   if(a)pix(c,x-a+1,y+i,i<=0?pearl:gold[3],2*a-1)
  }
  pix(c,x-1,y-1,'#ffffff',2,2)
 }
 for(let j=0;j<3;j++){
  const w=17-j*5
  pix(c,m-w,25-h-j,j===0?ochre:j===1?light:bronze,2*w)
 }
 gem(m,25-h,5)
 dust(c,l+10,26-h,pearl);dust(c,r-10,24+h,light)
}
function paintStages(b){
 const rail=$('stageRail'),n=b.stage,tight=topY<133
 rail.hidden=n<0||n>3
 if(rail.hidden)return
 rail.style.top=round(max(77,(56+topY-26)/2))+'px'
 if(!rail.childElementCount){
  rail.innerHTML='<canvas width="400" height="50" aria-hidden="true"></canvas>'+stageNames.map(name=>'<span><canvas aria-hidden="true"></canvas>'+name+'</span>').join('')
 }
 if(rail.dataset.beat===n+'-'+tight)return
 rail.dataset.beat=n+'-'+tight
 rail.classList.toggle('tight',tight)
 stageFrame(rail.firstChild.getContext('2d'),n,tight)
 for(const [i,el] of [...rail.querySelectorAll('span')].entries()){
  el.className=i===n?'current':i<n?'done':''
  if(i===n)el.setAttribute('aria-current','step')
  else el.removeAttribute('aria-current')
  elementGlyph(el.firstChild,stageArt[i],[sky,['#201122','#713f34','#a76537','#e8a44b','#a8d9f2','#fffde5'],jade,gold][i])
 }
}

// Only the bodies which are public at resolution can join this last beat.
// Keep the before-ridge cells and wait until recap for invisible landings.
function captainOutcome(s,act){
 const board=copyBoard(s.after),lines=[],data=[]
 for(const e of s.events){
  if(e.phase==='coffin'){
   lines.push(eventLine(e.id,'Coffin '+label(e.k)+' · '+e.action))
   data.push(e)
  }
  if(e.phase==='graft'){
   lines.push(eventLine(e.id,short(e.donor)+' · '+e.part+' fitted'))
   data.push(e)
  }
 }
 for(const foe of [false,true]){
  const id=uid('wukong',foe),split=s.orders[id]?.kind==='monte'
  const bodies=mine(board,+foe).filter(u=>baseId(u.id)==='wukong')
  if(!split&&!bodies.some(u=>u.monte))continue
  const now=[...mine(s.beforeRidge||s.final,+foe),...s.crossings.filter(u=>u.foe===foe)].filter(u=>baseId(u.id)==='wukong')
  const changed=now.some(u=>!board[u.id]||u.k!==board[u.id].k||!!u.monte!==!!board[u.id].monte)
  if(!split&&!changed&&now.length===bodies.length)continue
  if(split&&!now.some(u=>u.monte))continue
  for(const u of bodies)delete board[u.id]
  for(const u of now)board[u.id]=u
  const reveal=now.find(u=>!u.monte)
  lines.push(eventLine(id,split?'Three-Card Monte':reveal?'Revealed at '+label(reveal.k):'Decoy vanished'))
  data.push({phase:'monte',id,tiles:[...new Set([...bodies,...now].map(u=>u.k))]})
 }
 for(const u of units(board))if(baseId(u.id)==='reaper'){
  const souls=u.souls||0,spent=s.orders[u.id]?.kind==='sentence'
  const gained=souls-(spent?0:s.opening[u.id]?.souls||0)
  if(gained>0){
   lines.push(eventLine(u.id,'Soul Harvest · +'+gained+' · '+souls+'/3'))
   data.push({phase:'harvest',id:u.id,k:u.k,amount:gained})
  }
 }
 // Automatic heals can follow the last volley, even on a quiet round.
 for(const u of units(board)){
  const prior=s.postShots[u.id]
  if(!prior?.hp||u.hp<=prior.hp||prior.monte&&!u.monte)continue
  lines.push(eventLine(u.id,'+'+(u.hp-prior.hp)+' HP · '+u.hp+' HP left'))
  data.push({phase:'recovery',id:u.id,k:u.k,hp:u.hp-prior.hp})
 }
 if(lines.length){
  const name={recovery:'Recovery',coffin:'Coffin',monte:'Three-Card Monte',graft:'Spare Parts',harvest:'Soul Harvest'}
  act(data.length===1?name[data[0].phase]:'After the clash','outcome',board,lines,1250,data)
 }
 return board
}

// Extra passive triggers belong to their source beat in the log. They
// shouldn't hold up a round by playing one animation per shield or XP.
function captainLog(reel,s){
 const healed={...s.heals}
 for(const e of s.events){
  let text,b
  if(e.phase==='support'){
   b=reel.find(beat=>beat.aid?.includes(e))
   text=short(e.target)+(e.heal?' +'+e.heal+' HP':e.carry?' +'+e.carry+' shield next round':' +'+e.shield+' shield')
   if(e.heal)healed[e.target]-=e.heal
  }
  if(e.phase==='skate'){
   text=short(e.target)+' · +2 ice shield'
   b=reel.findLast(b=>b.type==='move'&&b.data.moves.some(m=>m.id===e.target))
  }
  if(e.phase==='xp')text='+'+e.gain+' XP · '+e.xp+'/3'
  if(e.phase==='bluff'){
   text='Decoys · +'+e.amount+' damage'
   b=reel.find(b=>b.type==='attack'&&b.data.some(h=>h.id===e.id))
  }
  if(e.phase==='contested')text=short(e.donor)+' · contested grave'
  if(e.guard||e.heel){
   text=short(e.target)+(e.guard?' blocked '+e.guard:' · heel struck')
   b=reel.find(b=>b.type==='attack'&&b.data.some(h=>h.id===e.id&&h.v===e.target))
  }
  if(!text)continue
  b??=reel.at(-1)
  ;(b.details??=[]).push(eventLine(e.id,text))
 }
 for(const [id,hp] of Object.entries(healed))if(hp>0&&s.opening[id])
  (reel.at(-1).details??=[]).push(eventLine(id,'Healed '+hp+' HP'))
}
