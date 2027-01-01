// Additional signatures. k is the tap target. to moves the actor, landing
// reserves a separate destination, and link commits a teammate's order.
const forward=u=>u.foe?-1:1
const goalFor=(u,k)=>X(k)===(u.foe?0:6)
const hurt=(u,roster=cards)=>u.hp<maxHearts(u,roster)
function inBiteZone(u,k,legacy){
 const ahead=(X(k)-X(u.k))*forward(u)
 return ahead>=1&&ahead<=(legacy?1:2)&&Math.abs(Y(k)-Y(u.k))<=1
}
const straight=(a,b)=>X(a)===X(b)||Y(a)===Y(b)
const toward=(k,t)=>Y(k)!==Y(t)?7*Math.sign(Y(t)-Y(k)):Math.sign(X(t)-X(k))
const offset=(k,d)=>k+d>=0&&k+d<49&&distance(k,k+d)===1?k+d:null
// The rear arc faces home. Compare coordinates so edges never wrap.
const atHeel=(u,k)=>X(k)===X(u.k)-forward(u)&&Math.abs(Y(k)-Y(u.k))<=1
const straightAhead=(u,k)=>Y(k)===Y(u.k)&&(k-u.k)*forward(u)>0
// A standing attacker or a remote attack origin sets the angle at impact.
// Hazards without a surviving source cannot bypass the final form.
function achillesGuards(u,k){
 if(k==null)return u.rank===4
 const depth=(X(k)-X(u.k))*forward(u)
 return u.rank===4?depth>=0:u.rank===3?depth>0:straightAhead(u,k)
}
const waveAxis=o=>o.choice.endsWith('Across')?1:7
function waveLanding(caster,k,o){
 return offset(k,o.choice.startsWith('Pull')?toward(k,caster.k):forward(caster))
}
const basicOrder=(u,v,roster=cards)=>({kind:'hit',skill:false,victim:v.id,k:v.k,hits:[{victim:v.id,amount:roster[u.id][3]+(u.bonus||0)+rankDamage(u)}]})
// The preview and resolution both check each step of the lure.
function lureTarget(u,mark,blocked,legacy){
 let k=u.k
 for(let i=0;i<(legacy?1:2)&&k!==mark;i++){
  const next=k+toward(k,mark)
  if(goalFor(u,next)||blocked(next))break
  k=next
 }
 return k
}
function additionalOrders(out,u,board,index,round,hand){
 const {legacy}=index,cards=legacy?priorCards:rosterFor()
 const {id,k,foe}=u,type=baseId(id),s=+foe,f=forward(u)
 const {tiles,sides,walls,teams}=index,us=sides[s],them=sides[1-s],team=teams[s]
 const allies=us.filter(v=>v!==u),adj=v=>distance(k,v.k)===1
 const lab=evolutionRules(index.version)
 const near=v=>distance(k,v.k)<=(lab?4:1)
 const clear=t=>t!=null&&!tiles[t]&&!walls.has(t)
 const empty=neighbors[k].filter(clear)
 const line=v=>!blocker(board,k,v.k,tiles)
 const cast=(v=u,data={})=>out.push({kind:type,skill:true,victim:v.id,k:v.k,...data})
 const hit=(v,amount)=>({victim:v.id,amount})
 const strike=(v,n,data={})=>cast(v,{kind:'hit',hits:[hit(v,n)],...data})
 const walk=(t,data={})=>{
  if(!u.frozen&&clear(t)&&!goalFor(u,t))cast(u,{kind:'walk',k:t,to:t,...data})
 }
 const link=(v,order)=>({link:v.id,order})
 const hold=v=>link(v,{kind:'hold',k:v.k})
 const vacant=t=>clear(t)&&!goalFor(u,t)
 const sideSteps=(start,n,through=false)=>{
  const a=[]
  for(const d of [-7,7])for(let i=1;i<=n;i++){
   const t=start+d*i
   if(clear(t)&&t>=0&&t<49)a.push(t)
   else if(!through)break
  }
  return a
 }
 switch(type){
 case 'hermes':
  for(const v of allies)if(adj(v)&&!v.frozen)
   for(const t of sideSteps(k,3,true)){
    const landing=v.k+t-k
    if(landing>=0&&landing<49&&vacant(landing))walk(t,{victim:v.id,landing,...hold(v)})
   }
  break
 case 'invisible':for(const t of empty)walk(t);break
 case 'genie':
  for(const v of allies)if(distance(v.k,k)<=4){
   if(hurt(v,cards))cast(v,{choice:'Life'})
   cast(v,{choice:'Power'})
   for(const t of neighbors[v.k])if(vacant(t))cast(v,{choice:'Freedom',landing:t})
  }
  break
 case 'thor':
  for(const t of cells)if(t!==k&&straight(k,t)&&distance(k,t)<=9){
   const path=[...rays[k][t],t]
   cast(u,{k:t,hits:them.filter(v=>legacy?path.includes(v.k):path.some(p=>distance(p,v.k)<=1))
    .map(v=>hit(v,legacy?2:path.includes(v.k)?3:1)),area:true})
  }
  break
 case 'hades':{
  const shots=[]
  for(const g of index.marks)if(g.kind==='grave'&&g.foe===foe&&clear(g.k)){
   const [,,,power,reach]=cards[g.id]
   for(const t of them)if(distance(g.k,t.k)<=reach*reach&&!blocker(board,g.k,t.k,tiles))
    shots.push({...hit(t,Math.min(2,power)),grave:g.k,spirit:g.id})
  }
  const summon=hits=>cast(board[hits[0].victim],{hits})
  for(const [i,h] of shots.entries()){
   summon([h])
   for(const b of shots.slice(i+1))if(h.grave!==b.grave)summon([h,b])
  }
  break
 }
 case 'tesla':case 'pigs':
  if(round<20)for(const t of empty)cast(u,{k:t})
  break
 case 'odysseus':
  if(round<=12&&deploymentCount(us)+coffinSlot(index.marks,s)<5&&team)for(const passenger of hand)if(cards[passenger][1]<=team.energy)
   for(const t of empty)if(X(t)!==0&&X(t)!==6)cast(u,{k:t,landing:t,passenger})
  break
 case 'anubis':
  if(round<=12&&deploymentCount(us)+coffinSlot(index.marks,s)<5&&team)for(const revive of team.dead||[]){
   if(revive==='dracula'&&coffinSlot(index.marks,s))continue
   for(const t of freeHomes(board,s,index))cast(u,{k:t,landing:t,revive})
  }
  break
 case 'piper':
  for(const t of empty)for(const v of them)if(distance(t,v.k)<=(legacy?4:9))
   cast(v,{k:t,preview:legacy?v.k+toward(v.k,t):lureTarget(v,t,p=>!clear(p),false)})
  break
 case 'einstein':
  for(const v of allies)if(near(v)&&(!v.monte||v.king)&&basicRange(v,cards)>=2)for(const enemy of them)
   if(distance(v.k,enemy.k)<=(basicRange(v,cards)+1)**2)cast(enemy,link(v,basicOrder(v,enemy,cards)))
  break
 case 'earhart':
  for(const v of them)if(distance(k,v.k)<=16)cast(v)
  break
 case 'aladdin':case 'hannibal':
  for(const t of neighbors[k])if(tiles[t]&&(type==='aladdin'||(t===k+f&&Math.abs(Y(k)-3)>=2)))walk(offset(t,t-k))
  break
 case 'alexander':case 'frost':walk(offset(k,type==='frost'?-f:f));break
 case 'alice':case 'tortoise':case 'perseus':case 'cerberus':case 'wolf':cast();break
 case 'jekyll':if(u.hp>2)cast();break
 case 'michael':case 'monster':case 'baba':case 'bigfoot':case 'peter':
  for(const v of allies)if(type==='baba'||type==='peter'?near(v):adj(v)){
   if(type==='baba')cast(v,hold(v))
   else if(type==='bigfoot'){
    const t=offset(k,-f),dest=offset(v.k,-f)
    if(hurt(v,cards)&&vacant(t)&&vacant(dest))walk(t,{victim:v.id,landing:dest,...hold(v)})
   }else if(type==='peter'){
    for(const m of neighbors[v.k])if(tiles[m]&&(lab||tiles[m].foe===foe)){
     const t=offset(m,m-v.k)
     if(vacant(t)&&!v.frozen)cast(v,{landing:t,...hold(v)})
    }
   }else cast(v)
  }
  break
 case 'ares':{
  const nearby=them.filter(v=>distance(k,v.k)<=4)
  for(const [i,v] of nearby.entries()){
   cast(v,{targets:[v.id]})
   for(const w of nearby.slice(i+1))cast(v,{targets:[v.id,w.id]})
  }
  break
 }
 case 'joan':case 'arthur':{
  const group=allies.filter(v=>!legacy?distance(k,v.k)<=4:
   type==='joan'?hurt(v,cards)&&distance(k,v.k)<=4:distance(k,v.k)<=2)
  if(group.length>(legacy&&type==='arthur'?1:0))cast(u,{targets:group.map(v=>v.id)})
  break
 }
 case 'heimdall':
  // A contested goal is a legal interception, even when deployment there is forbidden.
  for(let t=s?6:0;t<49;t+=7)walk(t)
  break
 case 'nemo':case 'cheshire':case 'gingerbread':
  for(const t of sideSteps(k,type==='cheshire'?1:2,type!=='gingerbread'))walk(t)
  break
 case 'houdini':for(const t of freeHomes(board,s,index))walk(t);break
 case 'gilgamesh':{
  if(allies.some(v=>Y(v.k)===Y(k)))break
  const v=them.filter(v=>Y(v.k)===Y(k)).sort((a,b)=>distance(k,a.k)-distance(k,b.k))[0]
  if(v)strike(v,3,legacy?{}:{hits:[hit(v,3),...them.filter(a=>a!==v&&distance(v.k,a.k)<=2).map(a=>hit(a,2))],area:true})
  break
 }
 case 'loki':case 'suntzu':
  for(const [i,v] of them.entries())for(const w of them.slice(i+1))
   if(distance(v.k,w.k)<=(type==='loki'?1:2))cast(v,{other:w.id})
  break
 case 'leonardo':case 'pegasus':case 'merlin':case 'mermaid':
  if(lab&&type==='mermaid'){
   if(allies.some(v=>distance(k,v.k)<=songRangeSquared(u)&&hurt(v,cards)))cast()
   break
  }
  for(const v of allies){
   if(type==='merlin'){
    for(const t of neighbors[v.k])if(vacant(t))cast(v,{landing:t})
   }else if(type==='pegasus'){
    if(hurt(v,cards)&&distance(v.k,k)<=4)for(const t of sideSteps(k,1))cast(v,{landing:t})
   }else if(type==='leonardo'){
    // Use the passenger's ordinary named attacks at their starting tile.
    // Suppress signatures to avoid enumerating any nested linked orders.
    const shots=lab?standardOrders(board,{...v,ready:false},round,index,hand,[]).filter(isBasic):[]
    // Row distance alone is symmetric. Retain the old cell-index
    // restriction for live matches and saved games.
    for(const t of sideSteps(v.k,2))if(Math.abs(Y(t)-Y(k))<Math.abs(Y(v.k)-Y(k))&&(lab||(t-k)*(v.k-k)>=0)){
     cast(v,{landing:t,...hold(v)})
     for(const shot of shots)cast(v,{landing:t,other:shot.victim,...link(v,shot)})
    }
   }else if(progressOf(v)>progressOf(u)){
    let t=v.k
    for(let i=0;i<2;i++){
     t=offset(t,-f)
     if(!vacant(t)||distance(t,k)>=distance(v.k,k))break
     cast(v,{landing:t})
    }
   }
  }
  break
 case 'napoleon':case 'tinker':case 'toothfairy':
  for(const v of allies)if(type!=='toothfairy'||v.lost&&hurt(v,cards))cast(v,type==='toothfairy'?hold(v):{})
  break
 case 'minotaur':{
  if(!legacy&&!u.frozen&&vacant(offset(k,f))&&vacant(offset(k+f,f))){
   const target=tiles[offset(k+2*f,f)]
   if(target&&target.foe!==foe)strike(target,4,{to:k+2*f})
  }
  let t=k
  for(let i=0;i<2;i++){
   const next=offset(t,f)
   if(next==null)break
   const v=tiles[next]
   if(v&&v.foe!==foe&&(k===t||!u.frozen))strike(v,3,t===k?{}:{to:t})
   if(!vacant(next))break
   t=next;walk(t)
  }
  break
 }
 case 'mowgli':for(const t of neighbors[k])if(X(t)===X(k))cast(u,{k:t});break
 case 'poseidon':
  for(const t of cells)for(const d of [1,7]){
   if(offset(t,d)==null||offset(t,-d)==null)continue
   const targets=them.filter(v=>[t-d,t,t+d].includes(v.k)).map(v=>v.id)
   if(!targets.length)continue
   const axis=d===1?'Across':'Vertical'
   if(legacy)cast(u,{k:t,targets,choice:axis})
   else for(const mode of ['Push','Pull'])cast(u,{k:t,targets,choice:mode+' · '+axis})
  }
  break
 case 'snowqueen':
  if(round<20)for(const t of cells)if(X(t)>0&&X(t)<6&&clear(t))for(const n of neighbors[t])
   if(n>t&&X(n)>0&&X(n)<6&&clear(n))cast(u,{k:t,second:n})
  break
 case 'santa':{
  function combinations(chosen,start){
   if(chosen.length)cast(chosen[0],{targets:chosen.map(v=>v.id)})
   if(chosen.length<3)for(let i=start;i<allies.length;i++){
    const v=allies[i]
    if(hurt(v,cards)&&!chosen.some(w=>Y(w.k)===Y(v.k)))combinations([...chosen,v],i+1)
   }
  }
  combinations([],0);break
 }
 case 'witch':
  for(let y=0;y<7;y++){
   const file=them.filter(v=>Y(v.k)===y).sort((a,b)=>progressOf(a)-progressOf(b))
   if(file.length>=2)strike(file[0],2)
  }
  break
 default:
  for(const v of them){
   const t=v.k,d=distance(k,t)
   switch(type){
   case 'apollo':if(Math.abs(X(k)-X(t))===Math.abs(Y(k)-Y(t))&&d<=32&&line(v))strike(v,3);break
   case 'ahab':case 'sandman':
    if(straight(k,t)&&d<=(type==='ahab'?16:9)&&!rays[k][t].some(i=>tiles[i]?.foe!==foe&&tiles[i]))
     type==='ahab'?strike(v,1):cast(v)
    break
   case 'hook':
    if(vacant(offset(k,f))&&(legacy?d===2:d>1&&d<=9&&distance(k+f,t)<=4&&line(v)))cast(v,{landing:k+f})
    break
   case 'billy':if(d<=4&&line(v))cast(v);break
   case 'cyclops':if(d===4)strike(v,3);break
   case 'lupin':if(d<=4)cast(v);break
   case 'horseman':if(d<=9&&hurt(v,cards))cast(v);break
   case 'helsing':if(d<=9&&line(v))strike(v,v.healed?4:2);break
   case 'shere':if(d<=4&&!them.some(w=>w!==v&&distance(w.k,t)<=2))strike(v,3);break
   case 'holmes':for(const choice of ['Move','Attack','Skill'])cast(v,{choice});break
   case 'musashi':if(d===1&&them.filter(adj).length===1)cast(v);break
   case 'genghis':if(d===1)strike(v,tiles[offset(t,t-k)]?.foe===foe?4:1);break
   case 'bunyan':case 'dracula':case 'spartacus':case 'zorro':if(d===1)strike(v,type==='zorro'?1:2);break
   case 'achilles':
    if(lab&&d===1&&straightAhead(u,t))strike(v,4)
    else if(!lab&&d===1&&round<20)cast(v)
    else if(!legacy&&!u.frozen&&t===k+2*f&&d===4&&vacant(k+f))strike(v,4,{to:k+f})
    break
   case 'puss':if(d===1&&cards[v.id][1]>cards[id][1])cast(v);break
   case 'midas':case 'beowulf':case 'mummy':if(d===1)cast(v);break
   default:throw Error('Missing signature '+type)
   }
  }
 }
}
