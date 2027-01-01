// Pantheon board playtest. This module contains no rendering or player input.
// Coordinates rotate the paper rules sideways. A is home for seat 0, G for seat 1.
const previousRulesVersion='pantheon-board-90-v3',lastRulesVersion='pantheon-board-90-v4',eventRulesVersion='pantheon-board-90-v5'
const balanceRulesVersion='pantheon-board-90-v6',allyRulesVersion='pantheon-board-90-v7'
const stageRulesVersion='pantheon-board-90-v8',aimRulesVersion='pantheon-board-90-v9',returnRulesVersion='pantheon-board-90-v10',travelRulesVersion='pantheon-board-90-v11',rulesVersion='pantheon-board-90-v12'
const baseId=id=>{
 const type=id.startsWith('r-')?id.slice(2):id
 return type==='monkey1'||type==='monkey2'?'wukong':type
}
const uid=(type,seat)=>seat?'r-'+type:type
const bySeat=roster=>({...roster,...Object.fromEntries(Object.entries(roster).map(([key,val])=>['r-'+key,val]))})
const cards=bySeat(fighters)
// Body aliases are legal board targets but never cards in the draft pool.
for(const id of ['monkey1','monkey2','r-monkey1','r-monkey2'])
 Object.defineProperty(cards,id,{value:cards.wukong})
function deploymentCount(side){
 let bodies=0
 for(const u of side)if(u.monte)bodies++
 return side.length-Math.max(0,bodies-1)
}
function visibleBody(u,s){
 if(!u.monte||+u.foe===s)return u
 const {king,...body}=u
 return body
}
const priorCards=bySeat({...fighters,...priorFighters})
const movementFirst=version=>!version||version===rulesVersion||evolutionRules(version)
const abilityFirst=version=>movementFirst(version)||version===travelRulesVersion
const earlyReturns=version=>abilityFirst(version)||version===returnRulesVersion
const tileAiming=version=>earlyReturns(version)||version===aimRulesVersion
const stagedRules=version=>tileAiming(version)||version===stageRulesVersion
const shotsPassAllies=version=>stagedRules(version)||version===allyRulesVersion
const legacyRules=version=>!shotsPassAllies(version)&&version!==balanceRulesVersion
const straightOnly=version=>version===balanceRulesVersion||version===allyRulesVersion
const rosterFor=version=>legacyRules(version)?priorCards:cards
const heroName=id=>cards[id][0],short=id=>({robin:'Robin',reaper:'Reaper',tin:'Tin',wukong:'Wukong',nightingale:'Florence',monster:'Monster',jekyll:'Jekyll',michael:'Michael',mermaid:'Mermaid',horseman:'Horseman',invisible:'Invisible',pigs:'Pig',gingerbread:'Gingerbread',alexander:'Alexander',witch:'Witch',cyclops:'Cyclops',minotaur:'Minotaur'}[baseId(id)]||heroName(id))
const passive=id=>['ra','werewolf','tin'].includes(baseId(id))
const at=(x,y)=>7*y+x,X=k=>k%7,Y=k=>Math.floor(k/7)
const label=k=>String.fromCharCode(65+X(k))+(1+Y(k))
const cells=Array.from({length:49},(_,i)=>i)
const distance=(a,b)=>(X(a)-X(b))**2+(Y(a)-Y(b))**2
const progressOf=u=>u.foe?6-X(u.k):X(u.k)
const units=Object.values,lookup=(b,k)=>units(b).find(u=>u.k===k)
const mine=(board,s)=>units(board).filter(u=>Number(u.foe)===s)
const spawn=(id,k,foe=false,hp=cards[id][2])=>({id:uid(baseId(id),foe),k,foe:!!foe,hp,ready:true,aegis:0})
function copyBoard(b){
 const result={}
 for(const id of Object.keys(b))result[id]={...b[id]}
 return result
}
const eventPeriod=4
function eventAt(map,round){
 if(round%eventPeriod)return null
 return map==='strand'?'storm':map==='valley'?'ridge':null
}
// Only ordinary attacks use this gate. Signatures have their own targeting.
function eventAllows(event,a,b){
 if(event==='storm')return false
 if(event==='ridge')return (X(a)-3)*(X(b)-3)>=0
 return true
}
// Only index immutable positions. Moving fighters invalidates this lookup.
function boardIndex(board,marks=[],teams=[],event=null,version=rulesVersion){
 const sides=[[],[]],tiles=new Array(49)
 for(const u of units(board)){
  sides[Number(u.foe)].push(u)
  tiles[u.k]=u
 }
 const walls=new Set(),cover=new Set()
 for(const m of marks){
  if(m.kind==='wall')walls.add(m.k)
  if(m.kind==='cover')cover.add(m.k)
 }
 tiles.cover=cover
 tiles.event=event
 tiles.passAllies=shotsPassAllies(version)
 return {sides,tiles,walls,marks,teams,version,early:earlyReturns(version),tileAiming:tileAiming(version),legacy:legacyRules(version),straightOnly:straightOnly(version)}
}
const neighbors=cells.map(k=>cells.filter(i=>distance(k,i)===1))
function randomStream(seed){
 let s=seed>>>0
 return ()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296}
}
// Walk the center ray across grid boundaries. At an exact corner both axes
// advance together, so neither of the squares merely touched can block it.
function ray(a,b){
 const dx=X(b)-X(a),dy=Y(b)-Y(a),ax=Math.abs(dx),ay=Math.abs(dy)
 let x=X(a),y=Y(a),ix=0,iy=0
 const path=[]
 while(ix<ax||iy<ay){
  const compare=(2*ix+1)*ay-(2*iy+1)*ax
  if(compare<=0){x+=Math.sign(dx);ix++}
  if(compare>=0){y+=Math.sign(dy);iy++}
  if(at(x,y)!==b)path.push(at(x,y))
 }
 return path
}
const rays=cells.map(a=>cells.map(b=>ray(a,b)))
// The locked ray must cross the interior of the target's new tile. The
// cross product measures lateral offset. A corner touch alone misses.
function onShotPath(from,aim,tile){
 const dx=X(aim)-X(from),dy=Y(aim)-Y(from),tx=X(tile)-X(from),ty=Y(tile)-Y(from)
 return dx*tx+dy*ty>0&&2*Math.abs(dx*ty-dy*tx)<Math.abs(dx)+Math.abs(dy)
}
// Only ordinary attacks can pass through allies. Cover on their tile still blocks.
function basicBlocker(board,a,b,tiles,foe){
 return blocker(board,a,b,tiles,tiles.passAllies?foe:undefined)
}
function blocker(board,a,b,tiles,ignoreSide){
 for(const k of rays[a][b]){
  const u=tiles?tiles[k]:lookup(board,k)
  if(u&&(ignoreSide===undefined||u.foe!==ignoreSide))return u
  if(tiles?.cover.has(k))return {k,cover:true}
 }
 return null
}
function createMatch(decks,seed,map,version=rulesVersion){
 if(version!==rulesVersion&&!evolutionRules(version))throw Error("Unsupported new match rules")
 const rand=randomStream(seed)
 const teams=decks.map(deck=>{
  if(deck.length!==10||new Set(deck).size!==10||deck.some(id=>!Object.hasOwn(fighters,id)))throw Error('Choose ten distinct fighters')
  const pile=deck.slice(1)
  for(let i=pile.length-1;i>0;i--){let j=Math.floor(rand()*(i+1));[pile[i],pile[j]]=[pile[j],pile[i]]}
  return {captain:deck[0],pile,played:[],dead:[],losses:0,hand:[deck[0],...pile.splice(0,3)],energy:3}
 })
 if(version===captainRulesVersion)for(const t of teams)Object.assign(t,{xp:0,rank:1})
 return {version,map,teams,board:{},round:1,marks:[],winner:null}
}
function freeHomes(board,seat,index=boardIndex(board)){
 const homes=[]
 for(let k=seat?6:0;k<49;k+=7){
  const front=index.tiles[k+(seat?-1:1)]
  if(!index.walls.has(k)&&!index.tiles[k]&&(!front||Number(front.foe)===seat))homes.push(k)
 }
 return homes
}
const basicRange=(u,roster=cards)=>u.reach||roster[u.id][4]
// Linked shots and signatures keep their own geometry and power.
function basicPower(u,target){
 const card=cards[u.id],close=basicRange(u)>1&&distance(u.k,target)===1
 return Math.max(1,card[3]+(u.bonus||0)-Number(close))+rankDamage(u)
}
function legal(board,u,round,index=boardIndex(board),hand=index.teams[+u.foe]?.hand||[],aimTiles=[]){
 const options=standardOrders(board,u,round,index,hand,aimTiles)
 if(evolutionRules(index.version))fighterKits[baseId(u.id)]?.orders?.(options,u,board,round,index,hand,aimTiles)
 return options
}
function standardOrders(board,u,round,index,hand,aimTiles){
 const {legacy}=index,cards=legacy?priorCards:rosterFor()
 const {id,k,foe}=u,type=baseId(id),[,cost,hp,atk]=cards[id],rng=basicRange(u,cards)
 const {tiles,sides}=index,foes=sides[Number(!foe)],friends=sides[Number(foe)]
 const options=[{kind:'hold',k}]
 if(!u.frozen)for(const to of neighbors[k]){
  if(index.walls.has(to))continue
  const ally=tiles[to]
  if(!ally)options.push({kind:'walk',k:to,to})
  else if(ally.foe===foe&&!ally.frozen)options.push({kind:'walk',k:to,to,follow:ally.id})
 }
 function hit(v,power){return {victim:v.id,amount:power}}
 function attack(v,power,skill=false,extra={}){
  options.push({kind:'hit',k:v.k,victim:v.id,skill,hits:[hit(v,power)],...extra})
 }
 if(u.monte&&!u.king)return options
 for(const v of foes)if((!index.straightOnly||straight(k,v.k))&&(distance(k,v.k)<=rng*rng||evolutionRules(index.version)&&baseId(v.id)==='achilles'&&atHeel(v,k))&&eventAllows(tiles.event,k,v.k)&&!basicBlocker(board,k,v.k,tiles,foe))
  attack(v,legacy?atk+(u.bonus||0):basicPower(u,v.k))
 // A prediction locks a square without naming a fighter. Only expand requested cells.
 if(index.tileAiming&&rng>1)for(const t of aimTiles){
  if(cells.includes(t)&&!tiles[t]&&distance(k,t)<=rng*rng&&eventAllows(tiles.event,k,t)&&!basicBlocker(board,k,t,tiles,foe))
   options.push({kind:'hit',k:t,tileShot:true,amount:basicPower(u,t)})
 }
 if(!u.ready||passive(id)||u.monte)return options
 const special=(kind,target,extra={})=>options.push({skill:true,kind,k:target.k,victim:target.id,...extra})
 switch(type){
 case 'buddha':
  if(round<(index.early?19:20))special('palm',u)
  break
 case 'medusa':
  for(const v of foes)if(Y(k)===Y(v.k)&&(X(v.k)-X(k))*(foe?-1:1)>0&&distance(k,v.k)<=4&&!blocker(board,k,v.k,tiles))special('stone',v)
  break
 case 'mulan':{
  const gap=offset(k,forward(u)),target=gap==null?null:tiles[offset(gap,forward(u))]
  if(!legacy&&!u.frozen&&target&&target.foe!==foe&&!tiles[gap]&&!index.walls.has(gap))attack(target,3,true,{to:gap})
  for(const to of cells)if(X(to)-X(k)===(foe?-1:1)&&Math.abs(Y(to)-Y(k))===1&&!tiles[to]&&!index.walls.has(to)&&!u.frozen)
   options.push({kind:'walk',k:to,to,skill:true})
  break
 }
 case 'leonidas':
  special('wall',u)
  for(const v of foes)if(distance(k,v.k)===1)attack(v,2,true)
  break
 case 'nightingale':
  for(const v of friends)if(v.id!==id&&distance(k,v.k)<=4&&hurt(v,cards))special('heal',v)
  break
 case 'athena':{
  const allies=friends.filter(v=>v.id!==id&&distance(k,v.k)<=4)
  for(const v of allies)for(const w of allies)if(w!==v)special('shield',v,{other:w.id})
  break
 }
 case 'blackbeard':
  for(const dir of [-1,1,-7,7]){
   const line=cells.filter(t=>dir===1||dir===-1?Y(t)===Y(k)&&(t-k)*dir>0&&distance(t,k)<=9:X(t)===X(k)&&(t-k)*dir>0&&distance(t,k)<=9)
   const targets=foes.filter(v=>line.includes(v.k)).sort((a,b)=>distance(k,a.k)-distance(k,b.k))
   if(targets.length)special('hit',targets[0],{hits:targets.map(v=>hit(v,2)),line})
  }
  break
 case 'wukong':{
  const hits=[]
  for(const row of [Y(k)-1,Y(k)+1]){
   const v=foes.filter(t=>Y(t.k)===row&&Math.abs(X(t.k)-X(k))<=2).sort((a,b)=>progressOf(a)-progressOf(b))[0]
   if(v)hits.push(hit(v,2))
  }
  const staff=foes.filter(v=>Y(v.k)===Y(k)&&distance(v.k,k)<=4&&!blocker(board,k,v.k,tiles))
  for(const v of staff)special('hit',v,{hits:[hit(v,3),...hits]})
  if(hits.length)special('clones',u,{hits})
  break
 }
 case 'david':case 'robin':case 'reaper':case 'hercules':case 'odin':case 'zeus':
  for(const v of foes){
   const d=distance(k,v.k)
   if(type==='david'&&d<=9&&cards[v.id][1]>=5)attack(v,3,true)
   if(type==='robin'&&d<=9&&v.hp<maxHearts(v,cards))attack(v,3,true)
   if(type==='reaper'&&d<=9&&v.hp<=3)attack(v,3,true,{pierce:true})
   if(type==='hercules'&&d===1){
    const back=tiles[offset(v.k,v.k-k)]
    if(back&&back.foe===v.foe)attack(v,4,true,{hits:[hit(v,4),hit(back,legacy?1:3)],other:back.id})
    else attack(v,3,true)
   }
   if(d>9||blocker(board,k,v.k,tiles))continue
   if(type==='odin'&&round<20)attack(v,legacy?2:3,true,{mark:Y(v.k)})
   if(type==='zeus'){
    // Choose the longest chain for this first target. Ties prefer lethal jumps.
    const power=legacy?3:4
    let best=[hit(v,power)],score=0
    for(const second of foes)if(second!==v&&distance(v.k,second.k)<=2){
     const third=foes.filter(t=>t!==v&&t!==second&&distance(t.k,second.k)<=2).sort((a,b)=>a.hp-b.hp)[0]
     const value=(third?10:1)+(second.hp<=power-1?2:0)+(third?.hp<=power-2?1:0)
     if(value>score){score=value;best=[hit(v,power),hit(second,power-1)];if(third)best.push(hit(third,power-2))}
    }
    attack(v,power,true,{hits:best})
   }
  }
  break
 default: additionalOrders(options,u,board,index,round,hand)
 }
 return options
}
function optionKey(o){
 return [o.kind,o.k,+!!o.skill,o.victim,o.other,
  o.kind==='hades'?o.hits.map(h=>h.spirit+'>'+h.victim).join('/'):o.choice,o.landing,o.second,o.passenger,o.revive,
  o.link,o.targets?.join('.'),o.assist].join(':')
}
const destinations=o=>o.kind==='monte'?[o.k,o.second]:o.landing==null?(o.to==null?[]:[o.to]):o.to==null?[o.landing]:[o.to,o.landing]
const isBasic=o=>o?.kind==='hit'&&!o.skill
function linkedShot(o,id){return o.order&&{...o.order,assist:id}}
// Spotting can grant more than one shot. Reconstruct conditional basics from
// the selected spotter, never from attack data supplied by a client.
function spotted(u,o,board,cards=rosterFor()){
 if(u.monte&&!u.king)return
 const v=board[o.victim]
 if(v&&u.foe!==v.foe&&distance(u.k,v.k)<=basicRange(u,cards)**2)
  return {...basicOrder(u,v,cards),assist:uid('earhart',u.foe)}
}
// A conditional step must end in a plain walk into an initially empty cell.
// Planning and validation use the same test, independent of packet order.
function canFollow(orders,id,leader){
 for(let i=0;i<6;i++){ // four teammates and up to two copies
  const step=orders[leader]
  if(leader===id||step?.kind!=='walk'||step.skill)return false
  if(!step.follow)return true
  leader=step.follow
 }
 return false
}
function validate(state,s,plan){
 if(state.winner!==null)throw Error('Match finished')
 const {board,round,teams,marks}=state,index=boardIndex(board,marks,teams,eventAt(state.map,round),state.version)
 const cards=rosterFor(state.version)
 const team=teams[s],free=freeHomes(board,s,index),taken=new Set(),types=new Set()
 const drops=plan.drops||[],orders={},raw=plan.orders||{}
 let left=team.energy,slots=deploymentCount(index.sides[s])+coffinSlot(marks,s)
 if(plan.promote){
  const cost=promotionCost(state,s)
  if(plan.promote!==true||!cost||cost>left)throw Error('Unavailable promotion')
  left-=cost
 }
 function claim(k){
  if(taken.has(k))throw Error('Destination reserved')
  taken.add(k)
 }
 function recruit(type,k){
  if(++slots>deploymentLimit(state.version)||round>12)throw Error('No open deployment slot')
  if(type){
   if(!team.hand.includes(type)||types.has(type)||board[uid(type,s)])throw Error('Illegal summon')
   left-=cards[type][1];types.add(type)
   if(left<0)throw Error('Insufficient energy')
  }
  claim(k)
 }
 for(const {id,k} of drops){
  if(!free.includes(k)||id!==uid(baseId(id),id.startsWith('r-')))throw Error('Illegal summon')
  recruit(baseId(id),k)
 }
 for(const [id,o] of Object.entries(raw)){
  const u=board[id]
  if(!u||Number(u.foe)!==s)throw Error('Illegal fighter')
  if(o.assist)continue
  const key=optionKey(o)
  const found=legal(board,u,round,index,undefined,[o.k]).find(p=>optionKey(p)===key)
  if(!found)throw Error('Illegal order for '+id)
  if(found.passenger||found.revive)recruit(found.passenger,found.k)
  else for(const k of destinations(found))claim(k)
  orders[id]=found
 }
 for(const [id,o] of Object.entries(orders))if(o.link){
  const prev=orders[o.link]
  if(prev&&optionKey(prev)!==optionKey(o.order))throw Error('Ally already committed')
  orders[o.link]=linkedShot(o,id)
 }
 for(const [id,o] of Object.entries(raw))if(o.assist){
  const source=orders[o.assist]
  if(source?.kind==='earhart')orders[id]=spotted(board[id],source,board,cards)
  if(!orders[id]||optionKey(orders[id])!==optionKey(o))throw Error('Invalid assisted order')
 }
 for(const [id,o] of Object.entries(orders))if(o.follow){
  if(state.version===previousRulesVersion||!canFollow(orders,id,o.follow))throw Error('Invalid follow')
 }
 return {orders,...(plan.promote?{promote:true}:{}),drops:drops.map(u=>spawn(u.id,u.k,!!s,cards[u.id][2]))}
}

// A revival removes a grave without undoing the earlier defeat.
function teamLosses(team,dead){
 const prior=team.dead||[],losses=team.losses??prior.length
 return dead?losses+dead.filter(id=>!prior.includes(id)).length:losses
}

function resolveRound(state,raw){
 const plans=[0,1].map(s=>validate(state,s,raw[s]))
 const scene=exchange(state,plans)
 const teams=state.teams.map((t,i)=>{
  const pile=t.pile.slice(),hand=t.hand.filter(id=>!scene.spent[i].includes(id))
  const played=t.played.concat(scene.spent[i])
  const dead=scene.dead[i],losses=teamLosses(t,dead)
  return {captain:t.captain,energy:scene.energy[i],played,pile,hand,dead,losses,...scene.progress?.[i]}
 })
 const {winner}=scene,round=state.round
 if(winner===null&&round<12)for(const t of teams){
  t.energy=Math.min(9,t.energy+3)
  if(t.hand.length<5&&t.pile.length)t.hand.push(t.pile.shift())
 }
 const next={map:state.map,version:state.version??rulesVersion,teams,winner,board:scene.final,round:round+Number(winner===null),marks:scene.marks}
 // Playback ends before the next round's terrain changes.
 if(scene.beforeRidge){
  scene.final=scene.beforeRidge
  delete scene.beforeRidge
 }
 return {scene,next}
}
function publicView(state,s){
 const t=state.teams[s],board=copyBoard(state.board)
 for(const u of units(board))if(u.monte)board[u.id]=visibleBody(u,s)
 return {...(evolutionRules(state.version)?{version:state.version}:{}),map:state.map,round:state.round,marks:state.marks.map(m=>({...m})),board,
  hand:t.hand.slice(),seat:s,teams:state.teams.map(t=>({energy:t.energy,played:t.played.slice(),dead:t.dead?.slice()||[],count:t.hand.length,captain:t.captain,...(t.rank?{xp:t.xp,rank:t.rank,crossed:(t.crossed||[]).slice()}:{})}))}
}
