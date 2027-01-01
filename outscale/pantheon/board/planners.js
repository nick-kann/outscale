// Experimental board planners. They work entirely from publicView, the
// player's own original deck list (unordered), and an independent search seed.
const policies=['current','tactics','lookahead','mcts']
const botNames={current:'Current',tactics:'Tactics',lookahead:'Lookahead',mcts:'Tree search'}
const bestIndex=arr=>arr.reduce((i,x,j)=>x>arr[i]?j:i,0)
const leftOf=g=>g.foe?6:0
function tacticalBoard(v,s,index=boardIndex(v.board,v.marks,v.teams,eventAt(v.map,v.round),v.version)){
 const {board,marks,round}=v,us=index.sides[s],them=index.sides[1-s]
 const goals=new Set()
 for(const u of them)if(progressOf(u)===5)
  for(const a of legal(board,u,round,index))if(a.to!==undefined&&X(a.to)===6-leftOf(u))goals.add(a.to)
 const deployed=deploymentCount(us)+coffinSlot(marks,s),capacity=deploymentLimit(v.version)
 const lanes=round<=12&&deployed<capacity?freeHomes(board,s,index):[]
 const hasHorse=us.some(u=>u.ready&&baseId(u.id)==='odysseus'&&round<=12)
 // Forecast forward steps using only the public board.
 const lanesAhead=them.filter(t=>!t.frozen).map(t=>t.k+forward(t)).filter(k=>!index.walls.has(k))
 const all=us.map(u=>{
  const options=legal(board,u,round,index,[],lanesAhead)
  // Prefer existing targets unless a prediction can stop a crossing.
  if(options.some(o=>isBasic(o)&&o.victim))return options.filter(o=>!o.tileShot||goals.has(o.k))
  return options
 })
 const advancing=them.some(t=>basicRange(t)===3&&progressOf(t)>0)
 const warning=marks.find(m=>m.kind==='palm'&&m.due!==false&&Number(m.foe)!==s)
 const palm=warning&&board[warning.id]&&palmResponse(board[warning.id],us,all)
 const marked=k=>marks.some(m=>Number(m.foe)!==s&&(
  evolutionRules(v.version)?m.kind==='odin'&&(m.lane===Y(k)||m.column===X(k)):!m.due&&m.lane===Y(k)))
 const memo=new Map(),exposed=[]
 function options(style,hand){
  const key=hasHorse?style.name+hand.join(','):style
  if(memo.has(key))return memo.get(key)
  const list=us.map((u,i)=>(hasHorse&&baseId(u.id)==='odysseus'?legal(board,u,round,index,hand):all[i]).map((o,ordinal)=>{
   const k=o.to??u.k,goal=X(k)===6-leftOf(u),stop=goals.has(k)
   const impact=evolutionRules(v.version)&&!o.skill?u.k:k
   const dodge=u.hp<=3&&marked(u.k)&&!marked(impact)
   const bad=u.hp<=3&&marked(impact)
   if(advancing||style===styles.rush)exposed[i]??=volleyRisk(u,them,board,index.tiles)>=u.hp
   let w=orderWeight(u,o,board,style,round,marks,index,exposed[i])
   // Resolve the previous Gungnir before claiming a crossing. Preserve
   // shots by a doomed unit, because they land before the delayed strike.
   if(bad&&o.kind==='walk')w=stop?98:-55
   if(dodge)w+=24
   if(stop&&!bad)w+=110
   if(o.kind==='heal'&&board[o.victim].hp<=3&&marked(o.k))w+=36
   if(o.kind==='walk'&&!goal&&(u.foe?6-X(k):X(k))===5)w+=4
   if(o.cancel&&cards[o.victim][3]>=2)w+=3
   const target=o.victim&&board[o.victim]
   if(target&&target.foe!==u.foe&&progressOf(target)===5&&o.hits)w+=3
   // A goal step normally outranks every other order. Keep a shot in
   // the search too when a runner could be killed or the goal contested.
   const fight=style===styles.rush&&progressOf(u)===5&&o.hits?.length&&
    (exposed[i]||o.hits.some(h=>distance(board[h.victim].k,u.k+forward(u))===1))
   if(advancing){
    // Take the shot before a fatal volley. Keep a way to protect an
    // exposed ally and consider removing a shooter ahead of a runner.
    if(exposed[i]&&!goal&&!stop&&o.kind==='walk'&&!o.skill&&style!==styles.rush)w-=9
    if(o.hits?.some(h=>basicRange(board[h.victim])===3))w+=4
    if(o.kind==='shield'||o.kind==='heal'){
     const ally=board[o.victim]
     if(volleyRisk(ally,them,board,index.tiles)>=ally.hp)w+=12
    }
   }
   const ordinary=w
   if(palm)w=palm.weight(u,o,w,goal,stop)
   return {o,w,ordinary,ordinal,priority:goal&&!bad?5:stop?4:dodge?3:
    o.kind==='stone'&&target&&progressOf(target)===5?4:fight?2:0}
  }))
  memo.set(key,list)
  return list
 }
 const lanesByY=[]
 for(const home of lanes){
  const y=Y(home)
  let danger=-1,reach=0
  for(const u of them)if(Y(u.k)===y){
   danger=Math.max(danger,progressOf(u))
   reach=Math.max(reach,basicRange(u))
  }
  const entry=home+(s?-1:1)
  const road=evolutionRules(v.version)&&marks.some(m=>m.kind==='highway'&&m.k===entry)
  lanesByY[y]={danger,reach,road,friend:us.some(u=>Y(u.k)===y),near:us.some(u=>distance(u.k,home)<=2)}
 }
 return {board,round,deployed,capacity,upgrade:promotionCost(v,s),captain:v.teams[s].rank&&v.teams[s].captain,energy:v.teams[s].energy,s,us,them,lanes,options,lanesByY,palm,advancing}
}
function dropKey(drops){
 return drops.map(u=>u.id+':'+u.k).sort().join(',')
}
function moveKey(plan){
 return (plan.promote?'^':'')+Object.keys(plan.orders).sort().map(id=>{
  const a=plan.orders[id];return id+':'+optionKey(a)
 }).join(',')+'|'+dropKey(plan.drops)
}
// Seed with coordinated replies as well as local orders. For each hand, try
// several personalities on that same hand. A repeat signature never takes
// two slots just because a different fighter was enumerated first.
function tacticalPlans(ctx,hand,style,rand,limit,mixed=false,light=false){
 const {board,round,energy,s,us,them,lanes,options,lanesByY,palm,advancing}=ctx
 const pool=lanes.length?hand.filter(id=>cards[id][1]<=energy&&!board[uid(id,s)]):[]
 // A new recruit on the cast round will be hit. A new recruit on the
 // impact round is safe. Include waiting for the warning as an option.
 const imminent=!light&&pool.length&&!palm&&them.some(t=>t.ready&&baseId(t.id)==='buddha')
 const canSave=!light&&round<12&&pool.length&&(imminent||hand.some(t=>cards[t][1]>energy))
 const seeds=[{}],special=[],seen=new Set(),out=[]
 // Keep a spending alternative even when the board is full. Charge
 // passenger costs first so neither the tree nor a bot can overdraw.
 const upgrade=ctx.upgrade<=energy?ctx.upgrade:0
 if(upgrade)seeds.push({})
 const start=options(style,hand)
 const indices=us.map((u,i)=>i)
 const followers=indices.filter(j=>start[j].some(a=>a.o.follow))
  .sort((a,b)=>progressOf(us[b])-progressOf(us[a]))
 if(palm){
  // Keep alternative joint replies even when one order outranks the
  // others by more than the random sampling noise.
  if(palm.lethal)seeds.push({focus:palm.id})
  // Easy and the three-choice tree rollouts have no forced-order pass.
  // Use one slot to pair a crossing with the rescue or caster attack.
  if(light&&limit>=3&&start.some(list=>list.some(a=>a.priority===5)))
   seeds.push({rescue:true})
  else seeds.push({ordinary:true})
  if(!light||!start.some(list=>list.some(a=>a.priority>=4)))seeds.push({brace:true})
 }
 if(!light){
  for(const [i,actions] of start.entries()){
   for(const a of actions)if(a.priority)special.push({i,forced:a,prio:a.priority})
  }
  special.sort((a,b)=>b.prio-a.prio)
  for(const t of them.slice().sort((a,b)=>progressOf(b)-progressOf(a))){
   const hitters=start.filter(actions=>actions.some(a=>a.o.hits?.some(h=>h.victim===t.id)))
   if(hitters.length>=2&&!(palm?.lethal&&t.id===palm.id))seeds.push({focus:t.id})
  }
  if(canSave)seeds.push({save:true})
  seeds.push(...special)
 }
 const attempts=light?limit+1:Math.max(14,limit*3,seeds.length+4)
 // Below the root, keys are local to one board. Fighters and legal choices
 // stay in fixed order, even while we shuffle who gets first choice.
 const choicesByFighter=[],reserved=[]
 for(let i=0;i<attempts;i++){
  const rule=seeds[i]||{}
  const which=mixed?personas[(i+personas.indexOf(style))%personas.length]:style,opts=options(which,hand)
  const incoming={},orders={},drops=[]
  const ids=i?sample(indices,indices.length,rand):indices
  if(rule.forced){ids.splice(ids.indexOf(rule.i),1);ids.unshift(rule.i)}
  let value=0,left=energy,extra=0,passenger,linked=false
  for(const j of ids){
   if(orders[us[j].id])continue
   let best=-Infinity,chosen,raw=0
   for(const a of opts[j]){
    const o=a.o
    if(o.follow)continue
    if(o.to!=null&&reserved[o.to]===i||o.landing!=null&&reserved[o.landing]===i)continue
    if(o.kind==='monte'&&(reserved[o.k]===i||reserved[o.second]===i))continue
    if(o.link&&orders[o.link]||((o.passenger||o.revive)&&ctx.deployed+extra>=ctx.capacity))continue
    let val=rule.ordinary||rule.rescue&&a.priority===5?a.ordinary:a.w
    if(rule.brace&&o.kind==='hold')val+=1500
    if(j===rule.i&&rule.forced.o===o)val+=2000
    for(const hit of o.hits||[]){
     const prev=incoming[hit.victim]||0,hp=board[hit.victim].hp+(palm?.id===hit.victim?board[hit.victim].aegis:0)
     if(prev>=hp)val-=310
     else if(rule.focus===hit.victim)val+=palm?.id===hit.victim?900:440
     else if(prev&&prev+hit.amount>=hp)val+=26
    }
    const rank=val+(i===0?0:rand()*(i<seeds.length?2:i%3===0?5:12))
    if(rank>best){best=rank;chosen=o;raw=a.w;choicesByFighter[j]=a.ordinal}
   }
   orders[us[j].id]=chosen
   if(chosen.kind==='monte')reserved[chosen.k]=reserved[chosen.second]=i
   if(chosen.to!=null)reserved[chosen.to]=i
   if(chosen.landing!=null)reserved[chosen.landing]=i
   if(chosen.passenger){passenger=chosen.passenger;left-=cards[passenger][1]}
   if(chosen.passenger||chosen.revive)extra++
   if(chosen.link){orders[chosen.link]=linkedShot(chosen,us[j].id);linked=true}
   if(chosen.kind==='earhart'){
    for(const ally of us)if(!orders[ally.id]){
     const shot=spotted(ally,chosen,board)
     if(shot&&!goalFor(ally,ally.k+forward(ally))){orders[ally.id]=shot;linked=true}
    }
   }
   for(const h of chosen.hits||[])incoming[h.victim]=(incoming[h.victim]||0)+h.amount
   value+=raw
  }
  // Build chains from the front after normal orders are known. Keep attacks,
  // skills and forced replies, and never redirect a walk another unit relies on.
  if(followers.length&&!rule.brace){
   const leading=new Set()
   for(let pass=1;pass<us.length;pass++){
    let changed=false
    for(const j of followers){
     const id=us[j].id,p=orders[id]
     if(p.skill||p.assist||p.follow||leading.has(id)||rule.i===j||p.kind!=='hold'&&p.kind!=='walk')continue
     const prior=opts[j][choicesByFighter[j]]
     let best=prior
     for(const a of opts[j]){
      const leader=orders[a.o.follow]
      if(leader?.kind==='walk'&&!leader.skill&&reserved[a.o.to]!==i&&a.w>best.w)best=a
     }
     if(best===prior)continue
     if(p.to!=null)reserved[p.to]=-1
     leading.add(best.o.follow)
     orders[id]=best.o;reserved[best.o.to]=i;choicesByFighter[j]=best.ordinal
     value+=best.w-prior.w
     changed=true
    }
    if(!changed)break
   }
  }
  const promote=!!upgrade&&left>=upgrade&&i%2===0
  if(promote)left-=upgrade
  const save=rule.save||(!light&&i>=seeds.length&&i%8===7)
  const used=pool.length?new Set():null
  while(!save&&pool.length&&ctx.deployed+extra+drops.length<ctx.capacity){
   let best=-Infinity,id,k
   for(const type of pool){
    const [,cost,hp,atk,r]=cards[type]
    if(type===passenger||cost>left||used.has(type))continue
    for(const home of lanes){
     if(reserved[home]===i)continue
     const {danger,reach,road,friend,near}=lanesByY[Y(home)]
     let rank=hp+atk+r+rand()*(i?8:2)-(friend?2:0)+(road?5:0)
     // Line up covering fire immediately. Flank a longer weapon instead
     // of sending a runner straight down its file. Urgent blocks still win.
     if(type===ctx.captain)rank+=5
     if(which===styles.rush)rank+=4*r-.6*cost+(reach===0?0:r>=reach?3:-4)
     if(which===styles.defense)rank+=2*r+1.8*danger
     if(which===styles.build)rank+=.6*cost+(near?1:0)+(danger>=3?11:0)+(round<=3&&cost<=3?4:0)
     // A forward shooter can cover several files. Contest it with our
     // own range, spread out, and avoid direct mismatches in open play.
     if(advancing){
      rank+=2*r+(near?1:0)-(friend?4:0)
      if(reach===3&&r===3)rank+=3
      if(danger>=0&&danger<4)rank+=r>=reach?3:-1
     }
     if(danger>=4)rank+=12*which.guard
     if(rank>best){best=rank;id=type;k=home}
    }
   }
   if(!id)break
   used.add(id);reserved[k]=i;drops.push(spawn(id,k,!!s));left-=cards[id][1];value+=best
   if(i>=seeds.length&&i%4===2)break
  }
  const key=light&&!linked&&!passenger?(promote?'^':'')+choicesByFighter.join(',')+'|'+dropKey(drops):moveKey({orders,drops,promote})
  if(seen.has(key))continue
  seen.add(key)
  // Light rollouts stop at the limit. They never enter the diversity shortlist.
  if(light){
   out.push({orders,drops,...(promote?{promote}:{}),key})
   if(out.length>=limit)break
   continue
  }
  const tag=indices.map(j=>{
   const o=orders[us[j].id]
   return o.hits?o.victim||'multi':o.kind==='walk'?(X(o.to)-X(us[j].k))+'/'+(Y(o.to)-Y(us[j].k)):o.kind
  }).join(';')+'|'+drops.map(u=>u.id).join(',')
  out.push({orders,drops,...(promote?{promote}:{}),key,tag,value,keep:i<seeds.length||i===0})
 }
 if(out.length<=limit)return out
 const pinned=out.filter(a=>a.keep).slice(0,limit)
 return pinned.concat(shortlist(out.filter(a=>!a.keep),limit-pinned.length,p=>p.value,p=>p.tag)).slice(0,limit)
}
function rootChoices(view,style,random){
 const s=view.seat
 const ours=tacticalPlans(tacticalBoard(view,s),view.hand,style,random,10)
 const groups=[]
 if(ours.length>1){
  const rival=tacticalBoard(view,1-s)
  for(let i=0;i<3;i++){
   const hand=sampleRival(view.teams[1-s],random)
   const plans=tacticalPlans(rival,hand,personas[i],random,5,true)
   groups.push({hand,plans})
  }
 }
 return {ours,groups}
}
function forecast(view,s,own,other){
 return exchange(view,s?[other,own]:[own,other],false)
}
// A deck is never received in draw order. Generate mock private draws
// without replacement. Only each player's own sampled cards feed its moves.
function futureHand(team,hand,result,side,deck,round,rand){
 const deployed=result.spent[side]
 const left=hand.filter(id=>!deployed.includes(id))
 const played=team.played.concat(deployed)
 if(round<12&&left.length<5&&left.length+played.length<10){
  const pool=deck.filter(id=>!played.includes(id)&&!left.includes(id))
  if(pool.length)left.push(pool[Math.floor(rand()*pool.length)])
 }
 return {hand:left,team:{...result.progress?.[side],energy:Math.min(9,result.energy[side]+(round<12?3:0)),dead:result.dead[side],count:left.length,captain:team.captain,played}}
}
const unknownPool=Object.keys(fighters)
function nextPosition(v,boardResult,ownHand,otherHand,a,b,deck,rand){
 const s=v.seat
 const us=futureHand(v.teams[s],ownHand,boardResult,s,deck,v.round,rand)
 const enemy=futureHand(v.teams[1-s],otherHand,boardResult,1-s,unknownPool,v.round,rand)
 return {version:v.version,map:v.map,round:v.round+1,board:boardResult.final,marks:boardResult.marks,seat:s,
  hand:us.hand,rival:enemy.hand,teams:s?[enemy.team,us.team]:[us.team,enemy.team]}
}
function sampleIndex(probs,r){
 let q=r()
 for(let i=0;i<probs.length;i++)if((q-=probs[i])<=0)return i
 return probs.length-1
}
function pairTable(v,style,root){
 const size=Math.max(...root.groups.map(g=>g.plans.length))
 const cols=root.groups.flatMap((g,gi)=>Array.from({length:size},(_,j)=>({plan:g.plans[j%g.plans.length],gi,hand:g.hand})))
 const all=root.ours.map(a=>{
  const seen=new Map()
  return cols.map(({plan:b})=>{
   if(!seen.has(b.key)){
    const scene=forecast(v,v.seat,a,b)
    const value=positionScore(scene,v,v.seat,style,a)
    seen.set(b.key,{value,scene})
   }
   return seen.get(b.key)
  })
 })
 return {all,cols,size,matrix:all.map(row=>row.map(cell=>cell.value))}
}
function scoreNext(v,entry,style,own,other,hand,deck,rand){
 const n=nextPosition(v,entry.scene,v.hand,hand,own,other,deck,rand)
 const ownPlans=tacticalPlans(tacticalBoard(n,n.seat),n.hand,style,rand,2,false,true)
 const rival=tacticalPlans(tacticalBoard(n,1-n.seat),n.rival,styles.rush,rand,2,false,true)
 const matrix=ownPlans.map(a=>rival.map(b=>{
  const result=forecast(n,n.seat,a,b)
  if(result.winner!==null)return result.winner===-1?0:result.winner===n.seat?420:-420
  return positionScore(result,n,n.seat,style,a)
 }))
 return equilibrium(matrix,10,1).value
}
// A selective two-round extension. Solve a small simultaneous game in the
// most dangerous reply per sampled hand, only at consequential positions.
function extend(v,root,table,style,deck,rand,stats){
 if(v.round>=20||(!v.marks.length&&!units(v.board).some(u=>progressOf(u)>=3||['odin','buddha','thor'].includes(baseId(u.id))&&u.ready)))return
 const {all,matrix,cols,size}=table
 const initial=equilibrium(matrix,20,3)
 const ranked=initial.mix.map((p,i)=>({i,p,mean:matrix[i].reduce((x,y)=>x+y,0)/matrix[i].length}))
 ranked.sort((a,b)=>b.p-a.p||b.mean-a.mean)
 const candidates=ranked.slice(0,4)
 for(const {i} of candidates){
  const seen=new Map()
  for(let g=0;g<3;g++){
   const lo=g*size,hi=lo+size
   let j=lo
   for(let h=lo+1;h<hi;h++)if(matrix[i][h]<matrix[i][j])j=h
   const {scene,value}=all[i][j]
   if(scene.winner!==null||!scene.marks.length&&!units(scene.final).some(u=>progressOf(u)>=4))continue
   const code=cols[j].plan.key+(v.round>=12?'':'/'+g)
   if(!seen.has(code)){
    const deeper=scoreNext(v,all[i][j],style,root.ours[i],cols[j].plan,cols[j].hand,deck,rand)
    seen.set(code,(deeper-value)*.58)
    if(stats)stats.extensions=(stats.extensions||0)+1
   }
   const shift=seen.get(code)
   for(let h=lo;h<hi;h++)if(all[i][h].scene.winner===null)matrix[i][h]+=shift
  }
 }
}


// Decoupled UCT. A node is a history of public joint actions. Its own-side
// and rival bandits are indexed separately by their private hands. Root
// decisions pool all sampled rival hands. No player sees the other's
// simultaneous choice. A new edge is evaluated before growing deeper.
function band(plans){
 return {plans,visits:0,counts:new Uint32Array(plans.length),reward:new Float64Array(plans.length)}
}
function pullBandit(b,r){
 const boost=.72*Math.log(1+b.visits)
 let idx=0,best=-Infinity
 for(let i=0;i<b.plans.length;i++){
  const n=b.counts[i]
  const value=n?b.reward[i]/n+Math.sqrt(boost/n)+r()*1e-5:100+r()
  if(value>best){best=value;idx=i}
 }
 return idx
}
function bandUpdate(b,i,reward){b.visits++;b.counts[i]++;b.reward[i]+=reward}
function treeNode(){return {sides:[new Map(),new Map()],children:new Map(),tactics:[],index:null}}
function treePlan(v,root,style,deck,rand,stats,iterations=672){
 const s=v.seat,node=treeNode(),self=band(root.ours),enemies=new Map()
 const guesses=root.groups.map(({hand,plans})=>{
  const id=hand.slice().sort().join(',')
  if(!enemies.has(id))enemies.set(id,band(plans))
  return {hand,opponent:enemies.get(id)}
 })
 function childBand(h,p,side,hand){
  const key=p.round<=12?hand.slice().sort().join(','):''
  const arms=h.sides[side]
  if(!arms.has(key)){
   // A history fixes the board, marks and energy. Cache their legal choices
   // locally, keeping sampled hands and bandit rewards separate.
   h.index??=boardIndex(p.board,p.marks,p.teams,eventAt(p.map,p.round),p.version)
   h.tactics[side]??=tacticalBoard(p,side,h.index)
   const plans=tacticalPlans(h.tactics[side],hand,side===s?style:styles.rush,rand,3,false,true)
   arms.set(key,band(plans))
  }
  return arms.get(key)
 }
 function visit(h,p,own,rival,otherHand,depth){
  if(stats)stats.depth[depth-1]++
  const i=pullBandit(own,rand),j=pullBandit(rival,rand)
  const a=own.plans[i],b=rival.plans[j]
  const code=a.key+'@'+b.key
  let edge=h.children.get(code)
  const expand=!edge
  if(!edge){
   const scene=forecast(p,s,a,b)
   edge={scene,node:null,score:null}
   h.children.set(code,edge)
   if(stats)stats.unique++
  }
  const scene=edge.scene
  let value
  if(scene.winner!==null)value=scene.winner===-1?0:scene.winner===s?1:-1
  else{
   // The build style checks the private draw for an energy bonus. Below
   // the root it can differ on every visit to the same public history.
   if(edge.score===null){
    value=.8*Math.tanh(positionScore(scene,p,s,style,a)/55)
    if(depth===1||style!==styles.build||p.round>=12)edge.score=value
   }else value=edge.score
   if(!expand&&depth<3){
    edge.node??=treeNode()
    const future=nextPosition(p,scene,p.hand,otherHand,a,b,deck,rand)
    const nextUs=childBand(edge.node,future,s,future.hand)
    const nextThem=childBand(edge.node,future,1-s,future.rival)
    const continuation=visit(edge.node,future,nextUs,nextThem,future.rival,depth+1)
    value=.28*value+.72*continuation
   }
  }
  bandUpdate(own,i,value);bandUpdate(rival,j,-value)
  return value
 }
 if(stats){stats.depth=[0,0,0];stats.unique=0}
 const offset=Math.floor(rand()*guesses.length)
 for(let t=0;t<iterations;t++){
  const sampled=guesses[(offset+t)%guesses.length]
  visit(node,v,self,sampled.opponent,sampled.hand,1)
 }
 return root.ours[bestIndex(Array.from(self.counts,(n,i)=>n+.2*self.reward[i]/Math.max(n,1)))]
}
function runBot(method,view,profile,seed,ownDeck,stats,limit){
 view=guessMonte(view,seed)
 if(method==='current')return chooseBot(view,profile,seed)
 if(!policies.includes(method))throw Error('Unknown policy')
 const style=styles[profile],rand=randomStream(seed)
 const root=rootChoices(view,style,rand),deck=ownDeck.slice().sort()
 let plan=root.ours[0]
 if(root.ours.length>1){
  if(method==='mcts')plan=treePlan(view,root,style,deck,rand,stats,limit)
  else{
   const table=pairTable(view,style,root)
   if(method==='lookahead')extend(view,root,table,style,deck,rand,stats)
   const {mix}=equilibrium(table.matrix,32,3)
   plan=root.ours[sampleIndex(mix,rand)]
  }
 }
 return playablePlan(plan)
}
