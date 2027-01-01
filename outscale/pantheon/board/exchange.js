// A ridge displaces each center fighter once. Never pass the home edge.
function raiseRidge(board,marks){
 const blocked=new Set(marks.filter(m=>m.kind==='cover'||m.kind==='wall').map(m=>m.k))
 for(const u of units(board))blocked.add(u.k)
 for(const u of units(board))if(X(u.k)===3){
  for(let i=1;i<=3;i++){
   const k=u.k+(u.foe?i:-i)
   if(!blocked.has(k)){u.k=k;break}
  }
 }
}
// One resolver for the worker, tournament and duel. Intermediate boards and
// cues exist only for playback. Never mutate a position cached by search.
function exchange(state,plans,record=true){
 if(state.seat!=null)state=guessMonte(state,state.round)
 const {board,round,teams}=state,original=units(board)
 const evolved=evolutionRules(state.version)
 const legacy=legacyRules(state.version),cards=rosterFor(state.version)
 const orders={...plans[0].orders,...plans[1].orders}
 const entries=Object.entries(orders),work=copyBoard(board)
 const spent=[[],[]],energy=teams.map(t=>t.energy),dead=teams.map(t=>(t.dead||[]).slice())
 const drops=[],horses=[],marks=[],fired=[],notes=[],events=[]
 const first=abilityFirst(state.version),movesFirst=movementFirst(state.version)
 const staged=stagedRules(state.version),timed=earlyReturns(state.version)
 let stage=0
 const shields={},heals={},damage={},blocked={},attacks=[],saved=[],delayed=[],steps=[]
 const stone=new Set(),gone=new Set(),locked=new Set(),cancel=new Set(),ko=new Set()
 const armor={},fresh={},weak={},power={},redirect={},wings={},duel={},decoy=new Set()
 const snapshot=()=>record?copyBoard(work):work
 const active=id=>!stone.has(id)&&!gone.has(id)
 const holding=id=>!orders[id]||orders[id].kind==='hold'
 const basic=id=>isBasic(orders[id])
 const skill=id=>orders[id]?.skill&&active(id)
 const typeOf=id=>baseId(id)
 function event(phase,id,data){if(record)events.push({phase,id,...data})}
 const promoted=new Set(),used=new Set(),damageLog=[]
 const entered=[],clashes=new Set()
 function trigger(id){
  if(evolved)used.add(id)
  work[id].ready=false
  if(record)fired.push(id)
 }
 // Label grants separately from damage actually blocked. Only recorded
 // trial exchanges need source information for the lab and replay.
 let supporter=null
 function heal(id,n){
  const v=work[id],add=Math.min(n,maxHearts(v,cards)-v.hp)
  v.hp+=add
  if(add){
   v.healed=true;heals[id]=(heals[id]||0)+add
   if(supporter&&supporter!==id)event('support',supporter,{target:id,heal:add})
  }
 }
 function shield(id,n){
  shields[id]=(shields[id]||0)+n
  if(supporter&&supporter!==id&&n)event('support',supporter,{target:id,shield:n})
 }
 function mark(id,kind,data={}){
  if(round>=20)return
  if(timed&&['palm','hammer','odin'].includes(kind)){
   if(kind!=='odin'&&round>=19)return
   data.due=kind==='odin'
  }
  marks.push({id,kind,foe:board[id].foe,...data})
 }
 function drop(u,method){
  const s=+u.foe,t=typeOf(u.id)
  if(evolved)u={...u}
  if(teams[s].rank&&t===teams[s].captain)u.rank=teams[s].rank
  if(method==='revive'){
   if(evolved)u.revived=true
   dead[s]=dead[s].filter(v=>v!==t)
   u.ready=false
  }else{
   spent[s].push(t);energy[s]-=cards[u.id][1]
  }
  if(method==='horse')horses.push(u)
  drops.push(u);work[u.id]={...u}
  event('arrival',u.id,{k:u.k,method})
 }
 if(state.version===captainRulesVersion)for(let s=0;s<2;s++)if(plans[s].promote){
  const id=uid(teams[s].captain,s),u=captainBody(work,teams[s].captain,s)
  const cost=promotionCost(state,s)
  energy[s]-=cost
  for(const body of u.monte?mine(work,s).filter(a=>a.monte):[u]){
   body.rank=teams[s].rank+1
   if(body.rank!==3)body.hp+=2
   promoted.add(body.id)
  }
  promoted.add(id)
  event('promotion',u.id,{rank:u.rank,cost})
 }
 for(const plan of plans)for(const u of plan.drops)drop(u,'summon')
 for(const u of original){
  const v=work[u.id]
  if(v.lost)v.lost=false
  if(v.healed)v.healed=false
  if(v.frozen)v.frozen=false
 }
 // Vanishing beats direct targeting. Petrifications share one snapshot.
 for(const [id,o] of entries)if(o.skill&&['invisible','nemo'].includes(typeOf(id)))gone.add(id)
 for(const [id,o] of entries)if(o.kind==='stone'&&!gone.has(o.victim))stone.add(o.victim)
 for(const id of stone)if(record)notes.push(short(id)+' · petrified, order canceled')
 const casts=[]
 for(const [id,o] of entries)if(o.skill){
  trigger(id)
  if(stone.has(id)&&o.kind!=='stone')continue
  const type=typeOf(id),v=o.victim
  casts.push({id,o,type,v,u:board[id]})
  event('cast',id,{k:o.k,target:v,choice:o.kind==='monte'?undefined:o.choice,landing:o.landing,other:o.other,targets:o.targets})
 }
 const direct=v=>!gone.has(v)&&!stone.has(v)
 for(const {id,o,type,v,u} of casts){
  const s=+u.foe
  if(record&&evolved)supporter=id
  switch(type){
  case 'odysseus':case 'anubis':
   if(!casts.some(c=>c.id!==id&&(c.o.passenger||c.o.revive)&&c.o.k===o.k)){
    drop(o.passenger?spawn(o.passenger,o.k,s,cards[o.passenger][2]):spawn(o.revive,o.k,s,3),o.passenger?'horse':'revive')
   }else if(record)notes.push('Contested arrival · '+label(o.k))
   break
  case 'buddha':mark(id,'palm');break
  case 'thor':mark(id,'hammer',{k:o.k});break
  case 'odin':
   if(evolved)mark(id,'odin',{...(o.mark!=null?{lane:o.mark}:{}),...(o.column!=null?{column:o.column}:{})})
   else if(direct(v))mark(id,'odin',{lane:o.mark})
   break
  case 'tesla':mark(id,'trap',{k:o.k});break
  case 'snowqueen':for(const k of [o.k,o.second])mark(id,'wall',{k});break
  case 'pigs':mark(id,'cover',{k:o.k,life:2});break
  case 'achilles':if(!evolved&&direct(v))mark(id,'duel',{target:v});break
  case 'nightingale':heal(v,3);break
  case 'genie':
   if(o.choice==='Life')heal(v,4)
   if(o.choice==='Power')power[v]=2
   break
  case 'santa':for(const t of o.targets)heal(t,1);break
  case 'toothfairy':if(holding(v))heal(v,2);break
  case 'athena':
   shield(v,legacy?3:4)
   if(!legacy)shield(o.other,3)
   break
  case 'leonidas':
   for(const t of original)if(t.foe===u.foe&&distance(u.k,t.k)<=(legacy?1:4))shield(t.id,legacy?(t.id===id?3:2):4)
   break
  case 'alexander':
   if(evolved)break // Trial marches share one formation check in the kit.
   for(const t of original)if(t.foe===u.foe&&X(t.k)===X(u.k)&&distance(t.k,u.k)===1&&orders[t.id]?.to===t.k+forward(u))shield(t.id,2)
   break
  case 'michael':shield(v,legacy?2:4);wings[v]=id;break
  case 'joan':for(const t of o.targets)shield(t,(progressOf(board[t])>progressOf(u)?2:1)*(legacy?1:2));break
  case 'arthur':for(const t of o.targets)shield(t,legacy?Math.min(3,o.targets.length-1):Math.min(4,o.targets.length+1));break
  case 'baba':if(holding(v))shield(v,1);break
  case 'gilgamesh':shield(id,legacy?1:3);break
  case 'mowgli':for(const t of original)if(t.foe===u.foe&&t.k===o.k)shield(t.id,2);break
  case 'monster':redirect[v]=id;break
  case 'cheshire':decoy.add(id);break
  case 'jekyll':work[id].hp-=2;work[id].bonus=2;break
  case 'holmes':{
   const guess=orders[v]?.skill?'Skill':basic(v)?'Attack':orders[v]?.to!=null?'Move':'Hold'
   if(guess===o.choice&&direct(v)){
    const nearest=original.filter(t=>t.foe===u.foe).sort((a,b)=>distance(a.k,o.k)-distance(b.k,o.k)||a.k-b.k)[0]
    shield(nearest.id,3)
   }
   break
  }
  }
 }
 supporter=null
 // A kit only receives units present at planning. New summons are never actors or targets.
 // Hook order depends on starting tiles, independent of private order insertion order.
 const kitActors=evolved?original.slice().sort((a,b)=>a.k-b.k):[]
 const banked={}
 function carry(id,n){
  banked[id]=(banked[id]||0)+n
  if(supporter&&supporter!==id&&n&&round<20)event('support',supporter,{target:id,carry:n})
 }
 // An ice maker can also ride an older stretch in the same step.
 const skaters=new Set()
 function skate(id,u){
  if(skaters.has(u.id))return
  skaters.add(u.id)
  u.aegis+=2
  fresh[u.id]=(fresh[u.id]||0)+2
  event('skate',id,{target:u.id,k:u.k,amount:2})
 }
 const context=evolved?{state,round,board,work,orders,original,casts,marks,shield,heal,event,mark,skate,
   active,holding,basic,skill,stone,gone,trigger,power,shields,redirect,ko,entered,clashes,
   cancel,weak,damageLog,used,promoted,carry,late}:null
 function kitPhase(phase){
  for(const a of kitActors){
   const kit=fighterKits[typeOf(a.id)]
   if(record)supporter=a.id
   kit?.[phase]?.(context,work[a.id])
  }
  supporter=null
 }
 if(evolved)kitPhase('protect')
 const opening=record?{...copyBoard(board),...Object.fromEntries(drops.map(d=>[d.id,d]))}:null
 const removedCover=new Set()
 function strip(id,n=Infinity){
  const a=Math.min(work[id].aegis,n),b=Math.min(shields[id]||0,n-a)
  work[id].aegis-=a;shields[id]=(shields[id]||0)-b
  return a+b
 }
 const mirror=id=>typeOf(id)==='perseus'&&skill(id)
 for(const {id,o,type,v,u} of casts){
  if(type==='wolf'){
   for(let i=1;i<=3;i++){
    const t=u.k+i*forward(u)
    if(Y(t)!==Y(u.k))break
    removedCover.add(t)
    for(const a of original)if(a.k===t)strip(a.id)
   }
  }
  if(!direct(v))continue
  switch(type){
  case 'piper':case 'hook':if(!legacy&&basic(v))cancel.add(v);break
  case 'lupin':shield(id,strip(v,3));break
  case 'puss':strip(v);power[v]=(power[v]||0)-1;break
  case 'zorro':weak[v]=2;break
  case 'beowulf':case 'mummy':
   if(mirror(v))locked.add(id)
   else if(type==='beowulf'||orders[v]?.to==null||distance(orders[v].to,u.k)!==1)locked.add(v)
   if(type==='beowulf')locked.add(id)
   break
  case 'midas':
   if(basic(v)){cancel.add(v);energy[+u.foe]=Math.min(9,energy[+u.foe]+2)}
   break
  case 'sandman':if(mirror(v))work[id].sleep=true;else work[v].sleep=true;break
  case 'musashi':if(basic(v)&&orders[v].victim===id)cancel.add(v);break
  }
 }
 for(const m of state.marks)if(m.kind==='duel'&&basic(m.id)&&basic(m.target)&&orders[m.id].victim===m.target&&orders[m.target].victim===m.id){
  cancel.add(m.target);duel[m.id]=2
 }
 for(const u of original)if(work[u.id].sleep&&basic(u.id)){cancel.add(u.id);work[u.id].sleep=false}
 // Track actual entries, even when another displacement follows.
 const visited=new Map()
 function move(id,to,source,phase,clash=false){
  const v=work[id],from=v.k
  if(record)steps.push({id,from,to,source,phase,clash,skill:!!orders[source]?.skill})
  if(!clash){
   v.k=to;visited.set(to,id);entered.push({id,to,stage,source})
  }
 }
 const early=[]
 for(const {id,o,type,v} of casts){
  if(type==='houdini')early.push({id,to:o.to,source:id})
  if(type==='merlin'&&entries.some(([a,b])=>basic(a)&&b.victim===v&&active(a)))early.push({id:v,to:o.landing,source:id})
 }
 const missed=new Set()
 for(const m of early)if(!stone.has(m.id)&&!locked.has(m.id)){
  const clash=early.some(n=>m!==n&&(m.to===n.to||m.id===n.id))||drops.some(d=>d.k===m.to)
  move(m.id,m.to,m.source,'escape',clash)
  if(!clash)missed.add(m.id)
 }
 const protectedBoard=record?snapshot():null
 const ignored=(v,area)=>stone.has(v)||gone.has(v)&&(!area||typeOf(v)==='nemo')||missed.has(v)&&!area
 // Only track combat participation for rounds that need a War snapshot.
 const retaliation=new Set(),launched=new Set()
 const warActive=casts.some(c=>c.type==='ares')
 const dealt=warActive&&new Set(),received=warActive&&new Set()
 function wound(id,v,n,phase,pierce=false,bypass=false,origin,spirit,basic=false,heel=false){
  const t=work[v]
  if(!t||stone.has(v)||n<=0)return 0
  const guard=evolved&&!heel&&typeOf(v)==='achilles'&&fighterKits.achilles.guards(t,origin??work[id]?.k)?n:0
  let loss=n-guard
  if(!bypass){
   if(typeOf(v)==='tin'&&t.ready&&distance(origin??(work[id]||board[id]||t).k,t.k)>1){
    trigger(v);armor[v]=2
   }
   const reduce=Math.min(armor[v]||0,loss)
   if(reduce){loss-=reduce;armor[v]-=reduce}
   if(!pierce){
    const a=Math.min(t.aegis,loss)
    t.aegis-=a;loss-=a
    const b=Math.min(shields[v]||0,loss)
    if(b){
     shields[v]-=b;loss-=b
     if(wings[v]&&!retaliation.has(wings[v]))retaliation.add(wings[v])
    }
   }
   if(typeOf(v)==='tortoise'&&skill(v))loss=Math.min(loss,t.lost?0:1)
  }
  const taken=Math.min(isCopy(t)?Math.min(t.hp,1):t.hp,loss)
  if(taken&&isCopy(t))t.hp=0
  else t.hp-=taken
  if(taken){
   if(evolved)damageLog.push({id,target:v,loss:taken,phase,stage,basic})
   t.lost=true
   if(warActive){dealt.add(id);received.add(v)}
   if(t.sleep)t.sleep=false
   if(!t.hp)ko.add(v)
  }
  if(record){
   const hit={target:v,k:t.k,amount:n,loss:taken,hp:t.hp}
   if(heel&&taken)hit.heel=true
   if(guard)hit.guard=guard
   if(spirit)Object.assign(hit,{origin,spirit})
   if(first)hit.stage=stage
   event(phase,id,hit)
   if(phase==='hit'||phase==='quick'){
    damage[v]=(damage[v]||0)+n;blocked[v]=(blocked[v]||0)+n-loss
   }else if(!first&&(!timed||stage!==0)&&!delayed.includes(v))delayed.push(v)
  }
  return taken
 }
 function strike(id,v,n,special=true,pierce=false,phase='hit',origin,spirit){
  // Only a named basic from the visible starting square can execute.
  // Check after dodges, interrupts and redirects, before applying shields.
  const heel=evolved&&!special&&n>0&&typeOf(v)==='achilles'&&orders[id]?.victim===v&&atHeel(board[v],board[id].k)
  if(heel){
   n=work[v].hp
   pierce=true
  }
  if(record){
   const attack={id,v,stage,amount:n,skill:special,pierce,phase}
   if(spirit)Object.assign(attack,{origin,spirit})
   attacks.push(attack)
  }
  return wound(id,v,n,phase,pierce,false,origin,spirit,!special,heel)
 }
 const canMove=id=>work[id]?.hp&&!locked.has(id)&&!stone.has(id)&&!saved.includes(id)
 const occupied=k=>units(work).some(t=>t.hp&&t.k===k)
 function stepClaims(ability){
  const claims=[]
  for(const [id,o] of entries)if((!first||!!o.skill===ability)&&o.to!=null&&canMove(id)&&!(o.skill&&typeOf(id)==='houdini')&&!missed.has(id)){
   if(first&&!ability&&work[id].k!==board[id].k){
    if(record)steps.push({id,from:work[id].k,to:o.to,source:id,phase:'step',clash:true,skill:false,displaced:true})
    continue
   }
   if(o.landing!=null&&(!canMove(o.victim)||first&&missed.has(o.victim)))continue
   if(typeOf(id)==='hermes'&&missed.has(o.victim))continue
   claims.push({id,to:o.to,source:id})
   if(o.landing!=null)claims.push({id:o.victim,to:o.landing,source:id})
  }
  return claims
 }
 function displacements(claims,reaction){
  const pushed=[]

  const blockedCell=k=>state.marks.some(m=>m.kind==='wall'&&m.k===k)
  function push(id,to,source,swap=false){
   if(!canMove(id)||to==null||goalFor(work[id],to)||blockedCell(to)||!swap&&occupied(to))return false
   pushed.push({id,to,source,swap})
   return true
  }
  // Pulls and swaps read one board. A swap must succeed at both ends.
  for(const {id,o,v,type,u} of casts){
   // Knockback needs a landed punch. Spartacus needs a knockout.
   if(movesFirst&&reaction!==(type==='hercules'||type==='spartacus'))continue
   const t=work[v]
   const swap=(a,b)=>{
    if(!canMove(a)||!canMove(b)||goalFor(work[a],work[b].k)||goalFor(work[b],work[a].k))return
    push(a,work[b].k,id,true);push(b,work[a].k,id,true)
   }
   switch(type){
   case 'baba':if(holding(v))swap(id,v);break
   case 'loki':if(direct(v)&&direct(o.other)&&distance(t.k,work[o.other].k)===1)swap(v,o.other);break
   case 'genie':
    if(o.choice==='Freedom'){
     const dest=offset(t.k,o.landing-board[v].k)
     if(first||!claims.some(c=>c.to===dest))push(v,dest,id)
    }
    break
   case 'leonardo':
    if(holding(v)||evolved&&orders[v]?.assist===id)push(v,o.landing,id)
    break
   case 'peter':if(holding(v))push(v,o.landing,id);break
   case 'pegasus':push(v,o.landing,id);break
   case 'mermaid':
    if(!evolved&&basic(v)&&!cancel.has(v)&&(!first||!orders[v].assist||skill(orders[v].assist)))push(v,o.landing,id)
    break
   case 'hercules':
    if(!o.other&&launched.has(id))push(v,offset(t.k,board[v].k-u.k),id)
    break
   case 'spartacus':if(!t.hp&&(!movesFirst||t.k===o.k&&work[id].k===u.k))push(id,o.k,id);break
   case 'ahab':if(direct(v)&&!missed.has(v))push(v,offset(t.k,toward(t.k,u.k)),id);break
   case 'hook':if(direct(v))push(v,o.landing,id);break
   case 'piper':
    if(direct(v)&&distance(t.k,o.k)<=(legacy?4:9)){
     const dest=lureTarget(t,o.k,k=>occupied(k)||blockedCell(k),legacy)
     if(dest!==t.k)push(v,dest,id)
    }
    break
   case 'poseidon':
    for(const a of original)if(a.foe!==u.foe&&work[a.id].hp&&!(gone.has(a.id)&&typeOf(a.id)==='nemo')){
     const d=waveAxis(o)
     if([o.k-d,o.k,o.k+d].includes(work[a.id].k))push(a.id,waveLanding(u,work[a.id].k,o),id)
    }
    break
   }
  }
  return pushed
 }
 function resolveAbilities(reaction=false){
  const claims=reaction?[]:stepClaims(true)
  const forced=displacements(claims,reaction)
  // All active travel shares priority, including both members of a flight.
  // A single failed claim cancels every landing from that ability.
  for(const a of claims)if(occupied(a.to))clashes.add(a.source)
  const moves=claims.concat(forced)
  for(const a of moves)if(moves.some(b=>a!==b&&(a.id===b.id||a.to===b.to))){
   if(a.swap||claims.includes(a))clashes.add(a.source)
   else a.blocked=true
  }
  for(const a of moves)move(a.id,a.to,a.source,reaction?'reaction':'ability',a.blocked||clashes.has(a.source))
 }
 function terrainAndGuards(){
  for(const {id,type,u,v} of casts){
   if(type==='frost'&&work[id].k!==u.k)mark(id,'ice',{k:u.k})
   if(type==='tinker'&&clashes.has(v)&&work[v].hp){
    work[v].aegis+=3;fresh[v]=(fresh[v]||0)+3
   }
  }
 }
 // In v12, use the landing squares for both direct dodges and area damage.
 if(movesFirst)resolveAbilities()
 const abilityBoard=movesFirst?work:board
 const dodged=v=>movesFirst&&work[v].k!==board[v].k
 // Quick Draw can interrupt an order before the first shared volley.
 for(const {id,type,v} of casts)if(type==='billy'&&basic(v)&&!dodged(v)&&!ignored(v,false)){
  strike(id,v,2-(weak[id]||0),true,false,'quick')
  if(!work[v].hp)cancel.add(v)
 }
 const volley=[],drain={},shots=[],swings=[]
 const linkedPulls=first&&!evolved?new Set(casts.filter(c=>c.type==='mermaid'&&basic(c.v)).map(c=>c.v)):null
 function queue(id,v,n,special=true,pierce=false,area=false,shade){
  const origin=shade?.clone??shade?.grave??(first&&stage>0?work:abilityBoard)[id].k
  const target=(first&&stage>0?work:abilityBoard)[v].k
  if(ignored(v,area)||typeOf(v)==='alice'&&skill(v)&&distance(origin,target)>1)return
  if(!legacy&&!special&&mirror(v)&&distance(origin,target)>1){
   if(n>0)volley.push({id:v,v:id,n,special:true,pierce:false,area:false,origin:target})
   if(record)notes.push('Mirror Shield · reflected '+short(id)+'’s shot')
   return
  }
  if(special)n-=weak[id]||0
  if(n>0)volley.push({id,v,n,special,pierce,area,origin,spirit:shade?.spirit})
 }
 for(const [id,o] of entries){
  const type=typeOf(id),v=o.victim
  if(!active(id))continue
  if(basic(id)){
   if(cancel.has(id)||o.assist&&!skill(o.assist)){
    if(record)notes.push(short(id)+' · attack canceled')
    continue
   }
   const n=Number(promoted.has(id)&&work[id].rank===3)+(o.tileShot?o.amount:o.hits[0].amount)+(power[id]||0)+(duel[id]||0)
   // Linked fire belongs to the signature. Older rooms share a single volley.
   // Undertow links the ally's basic to the pull. An empty-tile prediction
   // is still empty during Abilities and cannot acquire a later target.
   if(linkedPulls?.has(id)&&!v){
    if(record)attacks.push({id,k:o.k,miss:'Miss',stage,amount:0,skill:false,phase:'hit'})
   }else if(!staged||o.assist||linkedPulls?.has(id)){
    if(!dodged(v))queue(id,v,n,false)
    else if(record)attacks.push({id,v,k:o.k,miss:'Dodged',stage,amount:0,skill:false,phase:'hit'})
   }
   else if(basicRange(work[id],cards)>1)shots.push({id,v,n,k:o.k})
   else swings.push({id,v,n})
   continue
  }
  if(!o.skill)continue
  if(first&&type==='cerberus')for(const a of original){
   if(a.foe!==board[id].foe&&inBiteZone(abilityBoard[id],abilityBoard[a.id].k,legacy))queue(id,a.id,2,true,false,true)
  }
  if(first&&type==='suntzu'&&direct(v)&&direct(o.other)&&distance(abilityBoard[v].k,abilityBoard[o.other].k)<=2){
   queue(id,v,2);queue(id,o.other,2)
  }
  if(type==='beowulf'&&orders[v]?.to!=null&&!mirror(v))queue(id,v,2)
  if(type==='musashi'&&basic(v)&&orders[v].victim===id)queue(id,v,3)
  // Aiming a line or blast locks the tiles, not the list of fighters on them.
  if(movesFirst&&(type==='thor'||type==='blackbeard'||type==='gilgamesh')){
   const path=type==='thor'?[...rays[board[id].k][o.k],o.k]:type==='blackbeard'?o.line:[o.k]
   for(const a of original)if(a.foe!==board[id].foe){
    const k=work[a.id].k
    if(path.includes(k))queue(id,a.id,type==='blackbeard'?2:3,true,false,true)
    else if(type==='thor'&&path.some(p=>distance(p,k)<=1))queue(id,a.id,1,true,false,true)
    else if(type==='gilgamesh'&&distance(o.k,k)<=2)queue(id,a.id,2,true,false,true)
   }
   continue
  }
  if(movesFirst&&type==='wukong'){
   if(evolved)continue
   // Only the staff has a chosen target. Clones scan their rows at impact.
   if(o.kind==='hit'&&!dodged(v))queue(id,v,3)
   const k=work[id].k
   for(const row of [Y(k)-1,Y(k)+1]){
    let rear
    for(const a of original)if(a.foe!==board[id].foe){
     const t=work[a.id]
     if(Y(t.k)===row&&Math.abs(X(t.k)-X(k))<=2&&(!rear||progressOf(t)<progressOf(rear)))rear=t
    }
    if(rear)queue(id,rear.id,2,true,false,true)
   }
   continue
  }
  for(const [i,h] of (o.hits||[]).entries()){
   const target=h.victim
   if(evolved&&type==='zeus'){
    if(i===o.via&&(!active(o.other)||dodged(o.other)))break
    if(!direct(target))break
   }
   // Ahab's own pull carries the hit with it. A missed chain cannot jump onward.
   if(dodged(target)&&!(type==='ahab'&&entered.some(e=>e.id===target&&e.source===id))){
    if(record&&!gone.has(target))attacks.push({id,v:target,k:board[target].k,miss:'Dodged',stage,amount:0,skill:true,phase:'hit'})
    if(type==='zeus'||type==='hercules')break
    continue
   }
   let n=h.amount
   if(type==='bunyan')n=Math.min(5,2+work[target].aegis+(shields[target]||0))
   if(type==='helsing'&&heals[target])n=4
   const area=o.area||type==='hercules'&&i===1||type==='blackbeard'||type==='zeus'&&i>0||type==='wukong'&&target!==o.victim
   // A new arrival may occupy a chosen grave. Anubis can also retire it this round.
   if(h.spirit&&(drops.some(t=>t.k===h.grave)||work[h.spirit]))continue
   queue(id,target,n,true,!!o.pierce,area,h)
  }
 }
 function applyVolley(){
  const positions=first&&stage>0?work:abilityBoard
  if(evolved){
   Object.assign(context,{volley,stage,queue})
   kitPhase('volley')
   kitPhase('defend')
   kitPhase('save')
  }
  // Deterministic ties, independent of the order players clicked their units.
  volley.sort((a,b)=>Number(b.pierce)-Number(a.pierce)||b.n-a.n||board[a.id].k-board[b.id].k)
  const arcs=evolved&&stage===3?staticTargets(work,original,volley,ignored):null
  // Riveted Plate applies to the whole volley, piercing first, even if
  // an adjacent hit sorts ahead of the ranged trigger.
  for(const a of volley)if(typeOf(a.v)==='tin'&&work[a.v].ready&&!redirect[a.v]&&distance(a.origin,positions[a.v].k)>1){
   trigger(a.v);armor[a.v]=2
  }
  for(const a of volley){
   // A dodged or redirected punch cannot also hit the fighter behind its target.
   if(a.area&&typeOf(a.id)==='hercules'&&!launched.has(a.id))continue
   if(!a.area&&decoy.delete(a.v)){a.miss=true;continue}
   if(!a.area&&redirect[a.v]){
    const r=redirect[a.v];delete redirect[a.v];a.v=r
   }
   const remote=a.spirit||evolved&&a.special&&typeOf(a.id)==='wukong'
   const n=strike(a.id,a.v,a.n,a.special,a.pierce,'hit',remote?a.origin:undefined,a.spirit)
   if(n&&arcs?.[a.v]&&!a.special&&typeOf(a.id)==='zeus'&&work[a.id].rank>=3)
    strike(a.id,arcs[a.v],1)
   if(a.special&&typeOf(a.id)==='hercules'&&a.v===orders[a.id].victim)launched.add(a.id)
   if(typeOf(a.id)==='dracula'&&a.special&&n)drain[a.id]=n
  }
 }
 // Guardian Wings can be triggered by any volley, once per round.
 const retaliated=new Set()
 function counter(positions){
  for(const id of retaliation)if(!retaliated.has(id)){
   retaliated.add(id)
   for(const v of original)if(v.foe!==board[id].foe&&distance(positions[v.id].k,positions[id].k)===1)strike(id,v.id,1)
  }
 }
 function drainLife(){
  for(const {id,type} of casts)if(type==='dracula'&&work[id].hp&&drain[id])heal(id,drain[id])
 }
 applyVolley()
 if(first)drainLife()
 // A fresh Palm or hammer gives both sides a full response round.
 // Gungnir is already due on the first round after the cast.
 const beforeReturns=record&&timed?snapshot():null
 if(timed){
  for(const m of state.marks)if(m.due===false)marks.push({...m,due:true})
  returns(state.marks.filter(m=>m.due!==false))
 }
 counter(abilityBoard)
 const beforeTravel=record&&first?(movesFirst?protectedBoard:snapshot()):null
 if(first){
  resolveAbilities(movesFirst)
  entryHazards()
 }
 const preMelee=record&&staged?snapshot():null
 if(staged){
  stage=1
  volley.length=0
  for(const {id,v,n} of swings)if(work[id].hp&&work[v].hp){
   // Diagonal melee is allowed only for an exposed heel at lock and impact.
   const flank=evolved&&typeOf(v)==='achilles'&&atHeel(board[v],board[id].k)&&atHeel(work[v],work[id].k)
   if(!first||distance(work[id].k,work[v].k)===1||flank)queue(id,v,n,false)
   else if(record)attacks.push({id,v,k:board[v].k,miss:'Out of reach',stage,amount:0,skill:false,phase:'hit'})
  }
  applyVolley()
  counter(first?work:board)
 }
 // Snapshot both sides before the first retaliation so two Ares cannot trigger one another.
 const war=[]
 for(const {type,id,o} of casts)if(type==='ares')for(const v of o.targets){
  if(ignored(v,false)||!work[v].hp||typeOf(v)==='alice'&&skill(v)&&distance(board[id].k,board[v].k)>1)continue
  const n=Number(dealt.has(v))+Number(received.has(v))
  if(n&&n+1>(weak[id]||0))war.push({id,v,amount:n+1-(weak[id]||0)})
 }
 for(const {id,v,amount} of war){
  if(decoy.delete(v))continue
  const dest=redirect[v]||v
  delete redirect[v]
  strike(id,dest,amount)
 }
 if(!first)drainLife()
 const fallen=[]
 function sunrise(positions){
  if(evolved){
   // Read both rescue lanes before returning anyone. Cover and surviving
   // fighters block long rescues. Nearby allies never require line of sight.
   const rescue=[]
   for(const {id} of original)if(typeOf(id)==='ra'&&active(id)&&work[id].ready&&work[id].hp){
    const allies=sunriseTargets(work,original,state.marks,work[id],fallen)
    if(allies.length)rescue.push({id,allies})
   }
   for(const {id,allies} of uncontestedRescues(rescue)){
    trigger(id)
    for(const ally of allies){
     ally.hp=3;saved.push(ally.id)
     if(record)notes.push(short(ally.id)+' · revived')
    }
   }
   return
  }
  for(const {id,foe} of original)if(typeOf(id)==='ra'&&active(id)&&work[id].ready&&work[id].hp){
   const ally=mine(work,+foe).filter(v=>!v.hp&&!fallen.includes(v.id)&&(!first||!occupied(v.k))&&distance(positions[id].k,v.k)<=4)
    .sort((a,b)=>progressOf(b)-progressOf(a)||Y(a.k)-Y(b.k))[0]
   if(ally){trigger(id);ally.hp=3;saved.push(ally.id);if(record)notes.push(short(ally.id)+' · revived')}
  }
 }
 sunrise(first?work:board)
 for(const a of volley)if(!a.miss&&typeOf(a.id)==='werewolf'&&!a.special&&work[a.id].hp&&work[a.id].ready&&!work[a.v].hp){
  trigger(a.id);heal(a.id,2)
 }
 const hits=record?snapshot():null
 for(const v of original)if(!work[v.id].hp)fallen.push(v.id)
 const alive=record?snapshot():null
 if(record)for(const id of fallen)delete alive[id]
 if(first)stage=2
 const claims=stepClaims(false)
 // Decide all failures on the same snapshot. A fallen or interrupted ally
 // leaves no step claim, even if their square is now empty.
 let following=false
 for(const a of claims){
  const leader=orders[a.source].follow
  if(leader)following=true
  const blocked=leader?work[leader]?.k!==a.to||!claims.some(b=>b.source===leader):occupied(a.to)
  if(blocked||claims.some(b=>b!==a&&a.to===b.to))clashes.add(a.source)
 }
 if(following)for(const a of claims){
  for(let id=orders[a.source].follow;id;id=orders[id].follow){
   if(clashes.has(id)){clashes.add(a.source);break}
  }
 }
 for(const a of claims)move(a.id,a.to,a.source,'step',clashes.has(a.source))
 if(evolved&&state.marks.some(m=>m.kind==='highway')){
  if(round<20)for(const m of state.marks)if(m.kind==='highway')marks.push(m)
  const blocked=k=>occupied(k)||state.marks.some(m=>m.kind==='wall'&&m.k===k)
  const slides=claims.filter(a=>!clashes.has(a.source)&&!orders[a.source].skill).map(({id,to})=>
   ({id,route:highwayRoute(board[id],to,state.marks,blocked)}))
  // Leave contested path tiles empty, regardless of order entry.
  for(const rider of slides){
   const u=work[rider.id],start=u.k
   for(const k of rider.route){
    if(slides.some(other=>other!==rider&&other.route.includes(k)))break
    move(rider.id,k,rider.id,'slide')
   }
   if(start===u.k)continue
   const ice=state.marks.find(m=>m.kind==='highway'&&m.k===start)
   if(ice.foe!==u.foe)continue
   // One grant per actual slide. Only what survives this volley carries over.
   skate(ice.id,u)
  }
 }

 if(first){
  movementTriggers()
  if(evolved)kitPhase('move')
  for(const u of original)if(!work[u.id].hp&&!fallen.includes(u.id))fallen.push(u.id)
 }
 if(shots.length){
  stage=3
  volley.length=0
  // Keep new summons out of sight checks. All shots see the same surviving blockers.
  const tiles=new Array(49)
  for(const {id} of original)if(work[id].hp)tiles[work[id].k]=work[id]
  tiles.passAllies=true
  tiles.cover=new Set(state.marks.filter(m=>m.kind==='cover').map(m=>m.k))
  const terrain=eventAt(state.map,round)
  for(const {id,v,n,k} of shots){
   if(!work[id].hp||saved.includes(id))continue
   const a=first?work[id].k:board[id].k
   if(evolved&&!v&&typeOf(id)==='odin'&&orders[id].second!=null){
    const o=orders[id]
    let hit=false
    for(const tile of [k,o.second]){
     const target=tiles[tile]
     if(!target||target.foe===board[id].foe||ignored(target.id,false))continue
     if(distance(a,tile)>9||!eventAllows(terrain,a,tile)||basicBlocker(work,a,tile,tiles,board[id].foe))continue
     queue(id,target.id,tile===k?n:n+o.backup-o.amount,false)
     hit=true
     break
    }
    if(record&&!hit)attacks.push({id,k,miss:'Miss',stage,amount:0,skill:false,phase:'hit'})
    continue
   }
   if(first&&(distance(a,k)>basicRange(work[id],cards)**2||!eventAllows(terrain,a,k)||a===k)){
    if(record)attacks.push({id,v,k,miss:'Out of reach',stage,amount:0,skill:false,phase:'hit'})
    continue
   }
   if(!v){
    const target=tiles[k]
    const blocked=basicBlocker(work,a,k,tiles,board[id].foe)
    if(!blocked&&target&&target.foe!==board[id].foe&&!ignored(target.id,false))queue(id,target.id,n,false)
    else if(record)attacks.push({id,k,miss:blocked?'Blocked':'Miss',stage,amount:0,skill:false,phase:'hit'})
    continue
   }
   if(!work[v].hp)continue
   const b=board[v].k,t=work[v].k
   let miss
   if(!onShotPath(a,b,t)||distance(a,t)>basicRange(work[id],cards)**2||!eventAllows(terrain,a,t))miss='Dodged'
   else if(basicBlocker(work,a,t,tiles,board[id].foe))miss='Blocked'
   if(!miss)queue(id,v,n,false)
   else if(record)attacks.push({id,v,k:b,miss,stage,amount:0,skill:false,phase:'hit'})
  }
  applyVolley()
  counter(work)
  sunrise(work)
  for(const u of original)if(!work[u.id].hp&&!fallen.includes(u.id))fallen.push(u.id)
 }
 const postShots=record&&staged?snapshot():null
 terrainAndGuards()
 if(!first){
  const pushed=displacements(claims)
  const conflict=a=>pushed.some(b=>a!==b&&(a.id===b.id||a.to===b.to))
  for(const a of pushed){
   const clash=conflict(a)||a.swap&&pushed.some(b=>b.source===a.source&&conflict(b))
   move(a.id,a.to,a.source,'displace',clash)
  }
 }
 const moved=record?snapshot():null
 if(record)for(const id of fallen)delete moved[id]
 function late(id,v,n,phase){
  if(work[v]?.hp&&!stone.has(v)&&!(gone.has(v)&&typeOf(v)==='nemo'))
   wound(id,v,n,phase,false,phase==='odin')
 }
 function entryHazards(){
  for(const m of state.marks){
   if(m.kind==='trap'||m.kind==='ice'){
    const entry=entered.find(e=>e.to===m.k&&work[e.id].foe!==m.foe)
    if(!entry&&m.kind==='ice'&&round<20&&(!first||stage===2))marks.push(m)
    if(entry&&(!first||entry.stage===stage)){
     if(m.kind==='trap')late(m.id,entry.id,2,'trap')
     else work[entry.id].frozen=true
    }
   }
  }
 }
 function movementTriggers(){
  entryHazards()
  for(const m of state.marks){
   if(m.kind==='cover'&&m.life>1&&!drops.some(d=>d.k===m.k)&&!visited.has(m.k)&&!removedCover.has(m.k))marks.push({...m,life:m.life-1})
  }
  for(const {id,o,type,v,u} of casts){
   const t=work[v],n=2-(weak[id]||0)
   switch(type){
   case 'horseman':if(direct(v)&&t.k!==board[v].k)late(id,v,n+1,'pursuit');break
   case 'suntzu':
    if(!first&&direct(v)&&direct(o.other)&&t.hp&&work[o.other].hp&&distance(t.k,work[o.other].k)<=2){
     late(id,v,n,'divide');late(id,o.other,n,'divide')
    }
    break
   case 'napoleon':case 'cerberus':case 'mowgli':
    for(const a of original)if(a.foe!==u.foe){
     const k=work[a.id].k
     if((!first&&type==='cerberus'&&inBiteZone(u,k,legacy))||
        type==='napoleon'&&(progressOf(t)<progressOf(board[v])||evolved&&X(t.k)===X(o.k)&&t.k!==o.k)&&distance(k,o.k)===1||
        type==='mowgli'&&visited.get(o.k)===a.id)late(id,a.id,n,type)
    }
    break
   }
  }
 }
 if(!first)movementTriggers()
 function returns(pending){
  const survives=m=>work[m.id]?.hp&&!ko.has(m.id)
  for(const m of pending)if(m.kind==='hammer'&&survives(m)){
   const path=[m.k,...rays[m.k][work[m.id].k]]
   for(const a of original)if(a.foe!==m.foe&&path.includes(work[a.id].k))late(m.id,a.id,2,'hammer')
  }
  for(const m of pending)if(m.lane!=null||evolved&&m.column!=null)for(const a of original)
   if(a.foe!==m.foe&&(Y(work[a.id].k)===m.lane||evolved&&X(work[a.id].k)===m.column))late(m.id||uid('odin',m.foe),a.id,timed?2:3,'odin')
  const palms=pending.filter(m=>m.kind==='palm'&&survives(m))
  const braced=evolved&&palms.length?original.filter(a=>work[a.id].hp&&active(a.id)&&holding(a.id)):null
  for(const m of palms)for(const a of original)if(a.foe!==m.foe){
   const protectedByAlly=braced?.some(v=>v.foe===a.foe&&distance(work[a.id].k,work[v.id].k)===1)
   late(m.id,a.id,holding(a.id)||protectedByAlly?1:3,'palm')
  }
 }
 if(!timed)returns(state.marks)
 if(evolved)kitPhase('end')
 const progress=state.version===captainRulesVersion?captainProgress(context):null
 for(const a of original){
  const v=work[a.id]
  v.aegis=Math.min(v.aegis,fresh[a.id]||0)+(banked[a.id]||0)
  if(v.hp||isCopy(v))continue
  dead[+v.foe].push(typeOf(v.id))
  // Record deaths before Hades enters play too. A grave never occupies a tile.
  if(v.monte&&round<20)marks.push({id:uid('wukong',v.foe),foe:v.foe,kind:'grave',k:v.k})
  else mark(v.id,'grave',{k:v.k})
 }
 for(const {type,id,v,o} of casts)if(type==='athena'){
  const a=work[v],b=work[o.other]
  if(a.hp&&b.hp&&distance(a.k,b.k)===1&&progressOf(a)<6&&progressOf(b)<6&&round<20){
   b.aegis+=2;event('relay',id,{target:b.id,amount:2,k:b.k})
  }
 }
 // A revival consumes the grave. A later defeat may leave a new one.
 if(round<20)for(const g of state.marks)if(g.kind==='grave'&&!work[g.id])marks.push(g)
 if(evolved)resolveCoffins(context,dead)
 if(evolved&&marks.some(g=>g.kind==='grave')){
  context.grafts=[]
  kitPhase('graft')
  settleParts(context)
 }
 const after=record?snapshot():null
 if(record)for(const id of fallen)delete after[id]
 if(evolved&&(original.some(a=>a.monte)||casts.some(a=>a.o.kind==='monte'))){
  if(record)for(let i=fallen.length-1;i>=0;i--){
   const v=work[fallen[i]]
   if(!isCopy(v))continue
   notes.push('Wukong · decoy popped at '+label(v.k))
   fallen.splice(i,1)
  }
  resolveMonte(context,notes)
 }
 const final=work,score=[0,0],crossings=[]
 for(const v of units(work)){
  if(!v.hp)delete final[v.id]
  else if(progressOf(v)===6){
   crossings.push(v);score[+v.foe]++;delete final[v.id]
   event('score',v.id,{k:v.k})
  }
 }
 for(let i=marks.length-1;i>=0;i--){
  const m=marks[i]
  if((['hammer','palm','duel'].includes(m.kind)&&(!final[m.id]||ko.has(m.id)))||
     (m.kind==='cover'&&(removedCover.has(m.k)||occupied(m.k))))marks.splice(i,1)
 }
 const exhausted=round>=12||teams.every((t,i)=>t.played.length+spent[i].length===10)
 const empty=exhausted&&!units(final).length&&!marks.some(m=>m.kind==='coffin'&&m.pending)
 const winner=score[0]!==score[1]?(score[0]>score[1]?0:1):round>=20||empty?-1:null
 const result={final,marks,winner,dead,spent,energy,...(progress?{progress}:{})}
 if(winner===null&&eventAt(state.map,round+1)==='ridge'){
  if(record)result.beforeRidge=copyBoard(final)
  raiseRidge(final,marks)
  // Forced landings break a coffin even between planning rounds.
  if(evolved)for(let i=marks.length-1;i>=0;i--){
   const m=marks[i]
   if(m.kind==='coffin'&&units(final).some(v=>v.k===m.k&&v.foe!==m.foe)){
    marks.splice(i,1)
    event('coffin',m.id,{k:m.k,action:'broken'})
   }
  }
 }
 if(!record)return result
 return {...result,movesFirst,beforeTravel,beforeReturns,preMelee,postShots,opening,protectedBoard,orders,drops,horses,fired,attacks,damage,blocked,shields,heals,hits,fallen,saved,alive,steps,moved,after,delayed,notes,crossings,score,events}
}

// Playback only receives a viewer projection. Reveal the final square at
// round end and release the horse passenger on entering the next position.
function sceneFor(scene,seat){
 const hidden=new Set(Object.keys(scene.orders).filter(id=>+scene.opening[id].foe!==seat&&
  ['invisible','nemo'].includes(baseId(id))&&scene.orders[id].skill))
 const passengers=new Set(scene.horses.map(u=>u.id))
 const view={...scene,orders:{...scene.orders},horses:scene.horses.map(({k,foe})=>({k,foe}))}
 delete view.progress
 delete view.spent
 view.energy=scene.energy.slice()
 for(const h of scene.horses)if(+h.foe!==seat)view.energy[+h.foe]=null
 view.drops=scene.drops.filter(u=>!passengers.has(u.id))
 for(const id of hidden)view.orders[id]={kind:'vanish',skill:true,k:scene.opening[id].k,victim:id}
 for(const [id,o] of Object.entries(view.orders))if(o.kind==='monte'&&+scene.opening[id].foe!==seat){
  const {choice,real,...shown}=o
  view.orders[id]=shown
 }
 for(const id of Object.keys(view.orders))if(view.orders[id].passenger){
  const {passenger,...publicOrder}=view.orders[id];view.orders[id]=publicOrder
 }
 for(const key of ['opening','beforeTravel','beforeReturns','preMelee','postShots','protectedBoard','hits','alive','moved','after','beforeRidge','final']){
  if(!scene[key])continue
  const b=view[key]={...scene[key]}
  for(const u of units(b))if(u.monte)b[u.id]=visibleBody(u,seat)
  for(const id of passengers)delete b[id]
  if(key!=='final')for(const id of hidden)delete b[id]
 }
 view.steps=scene.steps.filter(m=>!hidden.has(m.id)&&!hidden.has(m.source))
 // A blocked rival step may imply a collision, but no effect or path should
 // identify the hidden claimant. Keep state-derived cues out of playback.
 view.marks=scene.marks.filter(m=>!hidden.has(m.id)&&!passengers.has(m.id))
 view.saved=scene.saved.filter(id=>!hidden.has(id))
 view.attacks=scene.attacks.filter(a=>!hidden.has(a.v))
 view.delayed=scene.delayed.filter(id=>!hidden.has(id))
 view.events=scene.events.filter(e=>!passengers.has(e.id)&&!hidden.has(e.id)&&!hidden.has(e.target))
 view.damage={...scene.damage}
 for(const id of hidden)delete view.damage[id]
 return view
}
