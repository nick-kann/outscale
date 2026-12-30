// Research-only adapter for 7d8efcd. Insert rules into the same engine used for
// search, order validation and actual play. Fail if a source hook changes.
const original=require('../../board/core.cjs')
const six=['hercules','athena','hermes','heimdall','ares','hades']
const myth=['zeus','wukong','buddha','odin','reaper','ra']
const names=['Earthshaker','Divine Phalanx','Wings of Olympus','Bifröst','God of War','Army of the Underworld']
function engine(except='',aggressive=false){
 let src=original.source
 function edit(a,b){
  if(src.split(a).length!==2)throw Error('Ambiguous or missing hook '+a)
  src=src.replace(a,()=>b)
 }
 const on=id=>except!==id
 edit('pantheon-board-90-v2','pantheon-board-90-v2-six-r1'+(except?'-old-'+except:''))
 // Shared damage accounting. Only real heart loss in the initial exchange
 // counts for War. No recursive counterattacks between opposing Ares.
 edit('const retaliation=new Set()',`const retaliation=new Set(),dealt=new Set(),received=new Set(),launched=new Set()`)
 edit('t.lost=true','t.lost=true;dealt.add(id);received.add(v)')
 if(on('athena')){
  edit("special(type==='athena'?'shield':'heal',v)",`if(type==='athena'){
    for(const w of friends)if(w!==v&&w!==u&&distance(k,w.k)<=4)special('shield',v,{other:w.id})
   }else special('heal',v)`)
  edit('work[v].aegis+=3;fresh[v]=3','shield(v,3)')
  edit('const after=record?snapshot():null',`for(const {type,id,v,o} of casts)if(type==='athena'){
  const a=work[v],b=work[o.other]
  if(a.hp&&b.hp&&distance(a.k,b.k)===1&&progressOf(a)<6&&progressOf(b)<6&&round<20){
   b.aegis+=2;event('relay',id,{target:b.id,amount:2})
  }
 }
 const after=record?snapshot():null`)
 }
 if(on('hercules')){
  edit('if(type===\'hercules\'&&d===1)attack(v,5,true)',`if(type==='hercules'&&d===1){
    const back=tiles[offset(v.k,v.k-k)]
    if(back&&back.foe===v.foe)attack(v,4,true,{hits:[hit(v,4),hit(back,1)],other:back.id})
    else attack(v,3,true)
   }`)
  edit("const area=o.area||type==='blackbeard'", "const area=o.area||type==='hercules'&&i===1||type==='blackbeard'")
  edit("if(typeOf(a.id)==='dracula'",`if(typeOf(a.id)==='hercules'&&a.special&&a.v===orders[a.id].victim)launched.add(a.id)
  if(typeOf(a.id)==='dracula'`)
  edit("case 'spartacus':if(!t.hp)",`case 'hercules':
   if(!o.other&&launched.has(id))push(v,offset(t.k,board[v].k-u.k),id)
   break
  case 'spartacus':if(!t.hp)`)
 }
 if(on('hermes')){
  edit("case 'invisible':for(const t",`case 'hermes':
  for(const v of allies)if(adj(v)&&!v.frozen)
   for(const t of sideSteps(k,3,true)){
    const landing=v.k+t-k
    if(landing>=0&&landing<49&&vacant(landing))walk(t,{victim:v.id,landing,...hold(v)})
   }
  break
 case 'invisible':for(const t`)
  edit("case 'heimdall':case 'hermes':","case 'heimdall':")
  edit('o.landing!=null&&!canMove(o.victim)','o.landing!=null&&(!canMove(o.victim)||typeOf(id)===\'hermes\'&&missed.has(o.victim))')
 }
 if(on('heimdall')){
  edit("case 'nemo':case 'cheshire':case 'gingerbread':case 'heimdall':",`case 'heimdall':
  for(let t=s?6:0;t<49;t+=7)walk(t)
  break
 case 'nemo':case 'cheshire':case 'gingerbread':`)
 }
 if(on('ares')){
  edit("case 'joan':case 'arthur':case 'ares':{",`case 'ares':{
  const nearby=them.filter(v=>distance(k,v.k)<=4)
  for(const [i,v] of nearby.entries()){
   cast(v,{targets:[v.id]})
   for(const w of nearby.slice(i+1))cast(v,{targets:[v.id,w.id]})
  }
  break
 }
 case 'joan':case 'arthur':{`)
  edit('for(const {id,type} of casts)if(type===\'dracula\'',`const war=[]
 for(const {type,id,o} of casts)if(type==='ares')for(const v of o.targets){
  if(ignored(v,false)||!work[v].hp||typeOf(v)==='alice'&&skill(v)&&distance(board[id].k,board[v].k)>1)continue
  const n=+dealt.has(v)+received.has(v)
  if(n&&n+1>(weak[id]||0))war.push({id,v,amount:n+1-(weak[id]||0)})
 }
 for(const {id,v,amount} of war){
  if(decoy.delete(v))continue
  const dest=redirect[v]||v
  delete redirect[v]
  strike(id,dest,amount)
 }
 for(const {id,type} of casts)if(type==='dracula'`)
 }
 if(on('hades')){
  edit("'ra','werewolf','tin','hades'","'ra','werewolf','tin'")
  edit("case 'tesla':case 'pigs':",`case 'hades':{
  const shots=[]
  for(const g of index.marks)if(g.kind==='grave'&&g.foe===foe&&clear(g.k)){
   const [,,,power,reach]=cards[g.id]
   for(const t of them)if(distance(g.k,t.k)<=reach*reach&&!blocker(board,g.k,t.k,tiles))
    shots.push({...hit(t,Math.min(2,power)),grave:g.k,spirit:g.id})
  }
  const summon=hits=>cast(board[hits[0].victim],{hits,choice:hits.map(h=>h.spirit+'>'+h.victim).join('/')})
  for(const [i,h] of shots.entries()){
   summon([h])
   for(const b of shots.slice(i+1))if(h.grave!==b.grave)summon([h,b])
  }
  break
 }
 case 'tesla':case 'pigs':`)
  edit(`const h=uid('hades',v.foe)
  if(h!==v.id&&board[h]&&work[h].ready&&active(h)&&work[h].hp){
   trigger(h);mark(h,'shade',{k:v.k})
  }`,`mark(v.id,'grave',{k:v.k})`)
  edit('const after=record?snapshot():null',`for(const g of state.marks)if(g.kind==='grave'&&!work[g.id]&&round<20)marks.push(g)
 const after=record?snapshot():null`)
  edit('function queue(id,v,n,special=true,pierce=false,area=false){','function queue(id,v,n,special=true,pierce=false,area=false,origin=board[id].k){')
  edit('distance(board[id].k,board[v].k)>1)return','distance(origin,board[v].k)>1)return')
  edit('volley.push({id,v,n,special,pierce,area})','volley.push({id,v,n,special,pierce,area,origin})')
  edit('queue(id,target,n,true,!!o.pierce,area)',`if(type==='hades'&&(drops.some(t=>t.k===h.grave)||work[h.spirit]))continue
   queue(id,target,n,true,!!o.pierce,area,h.grave)`)
  edit('distance(board[a.id].k,board[a.v].k)>1','distance(a.origin,board[a.v].k)>1')
  edit('function wound(id,v,n,phase,pierce=false,bypass=false){','function wound(id,v,n,phase,pierce=false,bypass=false,origin){')
  edit('distance((work[id]||board[id]||t).k,t.k)','distance(origin??(work[id]||board[id]||t).k,t.k)')
  edit("pierce=false,phase='hit'){","pierce=false,phase='hit',origin){")
  edit('return wound(id,v,n,phase,pierce)','return wound(id,v,n,phase,pierce,false,origin)')
  edit('strike(a.id,a.v,a.n,a.special,a.pierce)',"strike(a.id,a.v,a.n,a.special,a.pierce,'hit',typeOf(a.id)==='hades'?a.origin:undefined)")
 }
 // No hidden orders or hands. Alternative heroes use the shipping weights.
 const priors={
  hercules:"return o.other?6:runner(v)?12:4",
  athena:"return (distance(board[o.other].k,v.k)===1?3:0)+(danger(board[o.other])?2:0)",
  heimdall:"return them.some(t=>runner(t)&&Y(t.k)===Y(o.to))?15:-16",
  hermes:`{
   const open=t=>!them.some(e=>Y(t)===Y(e.k)&&(e.k-t)*f>0)
   const gain=+open(o.to)+open(o.landing)-open(k)-open(v.k)
   if(runner(v)&&open(v.k))return -50
   return 7*gain+(tiles[k+f]||tiles[v.k+f]?5:0)+(progressOf(u)>=2?2:-4)
  }`,
  ares:`return o.targets.reduce((n,t)=>{
   const e=board[t],shoots=shooting(e),hit=us.some(a=>a!==u&&distance(a.k,e.k)<=cards[a.id][4]**2&&!blocker(board,a.k,e.k,tiles))
   return n+(shoots&&hit?10:shoots||hit?7:0)
  },0)`,
  hades:"return o.hits.length===2?5:1"
 }
 edit("case 'buddha':return them.length",six.filter(on).map(id=>"case '"+id+"':"+priors[id]+"\n ").join('')+"case 'buddha':return them.length")
 // Optional stress policy gives a linked move first pick and a little more
 // priority to using a signature. Used only in designated challenge games.
 if(aggressive){
  edit('const ordinary=w',`if(o.skill&&stressIds.includes(baseId(u.id)))w+=4
   const ordinary=w`)
  edit('if(rule.forced){ids.splice',`if(!i)ids.sort((a,b)=>Number(baseId(us[b].id)==='hermes')-Number(baseId(us[a].id)==='hermes'))
  if(rule.forced){ids.splice`)
 }
 const api=Object.keys(original).filter(k=>k!=='source').join(',')
 const result=Function('stressIds',src+'\nreturn {'+api+'}')(aggressive==='relay'?['hermes']:six)
 six.forEach((id,i)=>{if(on(id))result.fighters[id][5]=names[i]})
 return result
}
module.exports={six,myth,engine,original}
