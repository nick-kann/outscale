// Mulan III (B/C) and IV (D) comparisons. Only this Node process changes a kit.
// See mulan-shield.md and mulan-flank.md for schedules and reproduction.
const assert=require('node:assert/strict')
const c=require('../board/core.cjs')
const {sets}=require('./field-decks.cjs')
const [group,shard='0',count='1',alternative='C']=process.argv.slice(2)
assert(['B','C','D'].includes(alternative))
const attackTrial=alternative==='D'
const collection=group==='collection'
assert((alternative!=='C'?['fresh','repeat','collection']:['fresh','repeat','robin']).includes(group))
assert(Number.isInteger(+shard)&&Number.isInteger(+count)&&+shard>=0&&+shard<+count)
assert.equal(c.captainRulesVersion,'pantheon-captains-12')
const {Stack,Guard,Relief,Raiders,Infirmary}=sets
const fill=require('./collection-fill.cjs')
const swap=d=>d.map(k=>k==='mulan'?'aladdin':k)
const lists={Stack,Guard,Relief,Raiders,Carpet:swap(Stack),Ward:swap(Infirmary)}
const kit=c.fighterKits.mulan,original=kit.protect,originalEnd=kit.end
// Match the commonBasicHit convention used by Hook and Mermaid.
// IV applies immediately, but promotion itself grants no charge.
function attackRefresh(ctx,u){
 if(u.rank===4&&ctx.damageLog.some(hit=>hit.id===u.id&&hit.basic&&hit.loss>0))u.ready=true
}
// The full protection hook only grants Mulan's own shield. Switching it
// here gives both bots' searches and the authoritative turn identical rules.
function versionB(ctx,u){
 // Keep the original eligibility check and only change the personal grant.
 original({...ctx,shield(id,n){
  assert.equal(id,u.id)
  assert.equal(n,2)
  ctx.shield(id,1)
 }},u)
}
function versionC(ctx,u){
 if(!ctx.skill(u.id))original(ctx,u)
}
const variant=attackTrial?original:alternative==='B'?versionB:versionC
// The wounded runner can win around the Horseman with two shield.
// Mirror the goal attempt and check she can still hold or bring Tin.
function checkFinish(seat,flank,escort,modified){
 const decks=[Guard,sets.Pins]
 if(seat)decks.reverse()
 const st=c.createMatch(decks,16,'strand',c.captainRulesVersion)
 st.round=13
 Object.assign(st.teams[seat],{rank:4,xp:3})
 const tile=(x,y)=>c.at(seat?6-x:x,y)
 function put(name,x,y,side){
  const id=(side?'r-':'')+name
  st.teams[side].played.push(name)
  return st.board[id]=c.spawn(id,tile(x,y),!!side)
 }
 const m=put('mulan',5,2,seat),h=put('horseman',6,2,1-seat)
 Object.assign(m,{rank:4,hp:3})
 if(escort)put('tin',5,3,seat)
 const plans=[{orders:{}},{orders:{}}]
 const ix=c.boardIndex(st.board,st.marks,st.teams,c.eventAt(st.map,st.round),st.version)
 function skill(u,k){
  const action=c.legal(st.board,u,st.round,ix).find(o=>o.skill&&o.k===k)
  assert(action)
  plans[+u.foe].orders[u.id]=action
 }
 skill(h,m.k)
 if(flank)skill(m,tile(6,1))
 kit.protect=modified?variant:original
 const {scene,next}=c.resolveRound(st,plans)
 kit.protect=original
 const personal=modified?(alternative==='B'?1:flank?0:2):2
 const shield=personal+Number(escort)
 if(!flank)assert.equal(scene.shields[m.id]||0,shield)
 if(!flank)assert.equal(next.board[m.id].hp,3)
 else if(shield)assert.equal(scene.crossings.find(u=>u.id===m.id)?.hp,shield)
 else assert(scene.fallen.includes(m.id))
}
// Compare actual legal orders from both seats, including the promotion
// turn, spent charges, full absorption and the dash's damaging skill.
function checkAttackRefresh(seat){
 const decks=[Guard,sets.Pins]
 if(seat)decks.reverse()
 const tile=(x,y)=>c.at(seat?6-x:x,y)
 function check(rank,ready,action,expected,{promote=false,shield=0}={}){
  const st=c.createMatch(decks,16,'strand',c.captainRulesVersion)
  st.round=9
  Object.assign(st.teams[seat],{rank,xp:3})
  const id=seat?'r-mulan':'mulan',target=seat?'beowulf':'r-beowulf'
  const m=st.board[id]=c.spawn(id,tile(2,2),!!seat)
  const v=st.board[target]=c.spawn(target,tile(action==='dash'?4:3,2),!seat)
  Object.assign(m,{rank,ready})
  v.aegis=shield
  st.teams[seat].played.push('mulan')
  st.teams[1-seat].played.push('beowulf')
  const plans=[{orders:{}},{orders:{}}]
  if(promote)plans[seat].promote=true
  if(action!=='hold'){
   const ix=c.boardIndex(st.board,st.marks,st.teams,c.eventAt(st.map,st.round),st.version)
   const o=c.legal(st.board,m,st.round,ix).find(a=>a.kind==='hit'&&!!a.skill===(action==='dash'))
   assert(o)
   plans[seat].orders[id]=o
  }
  const {next,scene}=c.resolveRound(st,plans)
  if(action!=='hold')assert.equal(scene.events.some(e=>e.id===id&&e.phase==='hit'&&e.loss>0),!shield)
  assert.equal(next.board[id].ready,expected)
 }
 kit.end=attackRefresh
 try{
  check(3,false,'basic',false)
  check(3,false,'hold',false,{promote:true})
  check(3,true,'hold',true,{promote:true})
  check(3,false,'basic',true,{promote:true})
  check(3,true,'dash',false,{promote:true})
  check(4,false,'hold',false)
  check(4,false,'basic',true)
  check(4,false,'basic',false,{shield:9})
  check(4,true,'dash',false)
 }finally{kit.end=originalEnd}
}
for(const seat of [0,1]){
 if(attackTrial)checkAttackRefresh(seat)
 else for(const move of [false,true])for(const tin of [false,true])for(const change of [false,true]){
  checkFinish(seat,move,tin,change)
 }
}
function play(team,rival,seed,map,seat,version){
 const draft=[lists[team],sets[rival]],id=seat?'r-mulan':'mulan'
 if(team==='Substitutes'){
  // Keep Mulan, Robin and six supports. Both seats and both rules
  // must see the same two missing teammates and the same replacements.
  const draw=c.randomStream(seed+1)
  const first=Math.floor(draw()*8),second=(first+1+Math.floor(draw()*7))%8
  draft[0]=fill(Stack,[2+first,2+second],seed+2)
 }
 let st=c.createMatch(draft,seed,map,c.captainRulesVersion)
 if(group==='robin'){
  assert(st.teams[0].hand.includes('robin'))
  st.teams[0].captain='robin'
 }
 if(seat)st.teams.reverse()
 const result={group,team,rival,seed,map,seat,version,exposed:[],rounds:0,healing:0,casts:0}
 if(collection)result.lineup=draft[0]
 const modified=version===alternative
 if(attackTrial){
  kit.end=modified?attackRefresh:originalEnd
  result.flank={attempts:0,hits:0,reloads:0,reuses:0,uses:0}
 }
 kit.protect=modified?variant:original
 while(st.winner===null){
  const {round,board}=st
  const plans=st.teams.map((_,i)=>c.chooseLevel('lookahead',c.publicView(st,i),'balanced',seed*43+round*2+(i^seat),draft[i^seat],{},672))
  // Observe only this recorded turn. A canceled ability or a petrified
  // Mulan should not be counted as receiving her personal shield.
  let granted=0
  const protect=kit.protect
  if(alternative==='B')kit.protect=(ctx,u)=>protect({...ctx,shield(target,n){
   if(target===id)granted+=n
   ctx.shield(target,n)
  }},u)
  const {next,scene}=c.resolveRound(st,plans)
  kit.protect=protect
  const quick=c.exchange(st,plans.map((p,i)=>c.validate(st,i,p)),false)
  assert.deepEqual(quick.final,next.board)
  assert.equal(quick.winner,next.winner)
  const u=board[id],rank=next.teams[seat].rank
  const cast=scene.events.some(e=>e.phase==='cast'&&e.id===id)
  const crossed=scene.events.some(e=>e.phase==='score'&&e.id===id)
  if(scene.events.some(e=>e.phase==='support'&&e.heal&&Number(e.id.startsWith('r-'))===seat))result.healing++
  if(scene.spent[seat].includes('mulan'))result.entry=round
  if(scene.fallen.includes(id))result.fell=round
  if(cast)result.casts++
  if(crossed){
   result.goal=round
   if(cast)result.flankGoal=round
  }
  if(attackTrial&&u){
   const f=result.flank,after=next.board[id]
   const basic=scene.orders[id]?.kind==='hit'&&!scene.orders[id].skill
   const hit=basic&&scene.events.some(e=>e.id===id&&e.phase==='hit'&&e.loss>0)
   const spent=scene.fired.includes(id)
   if(spent){
    if(f.uses&&cast){
     f.reuses++
     if(crossed)f.repeatGoal=true
    }
    f.uses++
   }
   if(rank===4){
    if(u.rank===4)f.turnAfter=true
    else{
     f.ascension=round
     f.empty=!u.ready||spent
    }
    if(basic)f.attempts++
    if(hit)f.hits++
    if(after&&modified)assert.equal(!!after.ready,!!((u.ready&&!spent)||hit))
    if(after&&next.winner===null&&(!u.ready||spent)&&after.ready){
     f.reloads++
     if(u.rank===3)f.onPromotion=true
    }
   }
  }
  const blocker=!attackTrial&&u&&c.units(board).find(v=>v.k===u.k+(seat?-1:1))
  if(granted||alternative==='C'&&group!=='robin'&&cast&&rank>=3&&blocker){
   // Replay the same turn with the other rule. Measure the immediate
   // consequence separately from changes in strategy over an entire game.
   if(cast)assert.equal(scene.orders[id].kind,'walk')
   if(alternative==='B'){
    assert(blocker&&rank>=3)
    assert.equal(granted,modified?1:2)
   }
   kit.protect=modified?original:variant
   const other=c.resolveRound(st,plans)
   kit.protect=modified?variant:original
   const [a,b]=modified?[other,{next,scene}]:[{next,scene},other]
   const hp=s=>s.next.board[id]?.hp??s.scene.crossings.find(e=>e.id===id)?.hp??0
   result.exposed.push({round,...(alternative==='B'?{flank:cast,ally:blocker.foe===u.foe}:{}),loss:hp(a)-hp(b),ko:!a.scene.fallen.includes(id)&&b.scene.fallen.includes(id),
    denied:a.scene.crossings.some(e=>e.id===id)&&!b.scene.crossings.some(e=>e.id===id)})
  }
  st=next
  result.rounds=round
 }
 kit.protect=original
 kit.end=originalEnd
 result.rank=st.teams[seat].rank
 result.score=st.winner===-1?.5:Number(st.winner===seat)
 console.log(JSON.stringify(result))
}
const random=c.randomStream(collection?7429001:group==='fresh'?8713165:4513102)
const lineupNames=collection?['Stack','Substitutes']:group==='fresh'?Object.keys(lists):['Guard','Relief']
let i=0
for(const rival of ['Pins','Hunters','Harvest','Olympus','Warband','Commons','Duel','Highway']){
 for(const map of ['valley','strand']){
  let seed
  do seed=Math.floor(random()*4294967296)
  while(!collection&&group!=='fresh'&&!c.createMatch([Guard,sets[rival]],seed,map,c.captainRulesVersion).teams[0].hand.includes('robin'))
  for(const team of lineupNames){
   const control=!collection&&lists[team][0]!=='mulan'
   if(alternative!=='C'&&control)continue
   const versions=group==='robin'?['Robin']:control?['control']:['A',alternative]
   for(const seat of [0,1]){
    if(i++%count!==+shard)continue
    for(const version of versions)play(team,rival,seed,map,seat,version)
   }
  }
 }
}
