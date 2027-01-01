// Reproduce with the commands in focus.md. Alternatives only affect this Node process.
const assert=require('node:assert/strict')
const c=require('../board/core.cjs')
const decks=require('../board/captain-decks.json')
const {Stack}=require('../board/mixed-decks.json')
const [mode,shard='0',count='1']=process.argv.slice(2)
const replay=process.env.REPLAY
assert(Number.isInteger(+shard)&&+shard>=0&&Number.isInteger(+count)&&+count>+shard)
assert.equal(c.captainRulesVersion,'pantheon-captains-3')
const isAttack=o=>o?.kind==='hit'&&!o.skill
const total=(xs,f)=>xs.reduce((n,x)=>n+f(x),0)
const flipDeck=d=>[d[1],d[0],...d.slice(2)]
const split=[...Stack.slice(0,6),'david','billy','aladdin','loki']
const {Hunters,Pins,...builds}=require('../board/focus-decks.json')
const racers={Stack,Robin:flipDeck(Stack),Split:split,SplitRobin:flipDeck(split),NoReload:Stack,NoGuard:Stack}
const rivals=Object.keys(decks)
const answers={Hunters,Pins}
function seeds(start,n){
 const keys=[]
 for(let i=start;keys.length<n;i++){
  const s=c.createMatch([Stack,decks.Harvest],i,'valley',c.captainRulesVersion)
  if(s.teams[0].hand.includes('robin'))keys.push(i)
 }
 return keys
}
function run(deck,role,id,seed,rival,map,flip){
 const key=(flip?'r-':'')+id
 const teams=[deck,decks[rival]||answers[rival]]
 let state=c.createMatch(teams,seed,map,c.captainRulesVersion)
 if(['race','allies','captains','builds'].includes(mode))assert(state.teams[0].hand.includes(deck[1]))
 if(flip)state.teams.reverse()
 const game={role,id,seed,rival,map,flip,rounds:0,casts:0,entry:0,damage:0,fall:0,crossed:0}
 const add=(k,n=1)=>{if(n)game[k]=(game[k]||0)+n}
 // Keep the rival's Mulan unchanged. Bots see the same rules as the resolver.
 const kit=c.fighterKits.mulan
 const fn=role==='NoGuard'?'protect':['NoReload','OneReload'].includes(role)?'end':null
 const original=kit[fn]
 if(fn)kit[fn]=(ctx,u)=>{if(u.id!==key||role==='OneReload'&&ctx.promoted.has(key))original(ctx,u)}
 while(state.winner===null){
  const {round,board}=state
  const plans=[0,1].map(s=>c.chooseLevel('lookahead',c.publicView(state,s),'balanced',seed*43+round*2+(s^flip),teams[s^flip],{},672))
  const {next,scene}=c.resolveRound(state,plans)
  const quick=c.exchange(c.publicView(state,flip),plans.map((p,s)=>c.validate(state,s,p)),false)
  assert.deepEqual(quick.final,next.board)
  assert.deepEqual(quick.progress,scene.progress)
  assert.equal(quick.winner,next.winner)
  const {orders,events,attacks}=scene
  if(replay){
   const unit=board[key],action=orders[key]
   console.error(JSON.stringify({round,cell:unit&&c.label(unit.k),rank:unit?.rank,
    plan:action&&[action.kind,c.label(action.k),action.choice],events:events.filter(e=>e.id===key||e.target===key),
    steps:scene.steps.filter(m=>m.id===key||m.source===key).map(m=>[c.label(m.from),c.label(m.to),m.clash])}))
  }
  if(scene.spent[flip].includes(id))game.entry=round
  const u=board[key],o=orders[key],rank=next.teams[flip].rank
  if(u){
   add('rounds')
   if(u.rank===4)add('turnsIV')
   if(u.rank>=3)add('turnsIII')
   if(scene.fallen.includes(key))game.fall=round
   const cast=events.find(e=>e.phase==='cast'&&e.id===key)
   if(cast)add('casts')
   const hits=events.filter(e=>e.id===key&&e.phase==='hit'&&e.loss)
   add('damage',total(hits,e=>e.loss))
   const crosses=events.some(e=>e.phase==='score'&&e.id===key)
   if(crosses)game.crossed=round
   const grants=events.filter(e=>e.phase==='support'&&e.target===key)
   add('healed',total(grants,e=>e.heal||0))
   add('shield',total(grants,e=>e.shield||0))
   if(mode==='counter'||mode==='audit'){
    add('blockedHP',scene.blocked[key]||0)
    if(grants.some(e=>e.shield)&&scene.blocked[key])add('guardedHits')
   }
   if(new Set(grants.filter(e=>e.shield).map(e=>e.id)).size>=2)add('overlap')
   if(mode==='audit'&&role==='Stack'&&rank>=3&&boardAtForward(u,board)){
    // Replay the locked orders without her personal shield for this round.
    // Keep teammates' grants and the original match history intact.
    const protect=kit.protect
    kit.protect=(ctx,v)=>{if(v.id!==key)protect(ctx,v)}
    try{
     const replay=c.resolveRound(state,plans).scene
     const lost=s=>total(s.events.filter(e=>e.target===key),e=>e.loss||0)
     const saved=lost(replay)-lost(scene)
     add('inFront')
     add('prevented',saved)
     if(saved>0)add('helped')
     if(!scene.fallen.includes(key)&&replay.fallen.includes(key))add('saved')
    }finally{kit.protect=protect}
   }
   if(id==='mulan'){
    if(cast)add(o.kind==='walk'?'diagonals':'dashes')
    if(crosses)add(cast?'flankGoal':'walkGoal')
    if(crosses&&rank<4)add('earlyGoal')
    if(crosses&&cast&&game.casts>1)add('repeatGoal')
    if(crosses&&cast&&boardAtForward(u,board))add('aroundBlock')
   }
   inspect({id,key,add,u,rank,cast,o,board,orders,scene,events,attacks,hits,next,state})
  }
  state=next
 }
 if(fn)kit[fn]=original
 const score=state.winner===-1?.5:Number(state.winner===flip)
 return {...game,round:state.round,score,rank:state.teams[flip].rank}
}
function boardAtForward(u,board){
 return c.units(board).some(v=>v.k===u.k+(u.foe?-1:1))
}
function inspect({id,key,add,u,rank,cast,o,board,orders,scene,events,attacks,hits,next,state}){
 if(id==='mulan')return
 const grants=events.filter(e=>e.phase==='support'&&e.id===key&&e.shield)
 add('given',total(grants,e=>e.shield))
 if(isAttack(o))add('basics')
 if(cast&&rank===4)add('castIV')
 if(id==='blackbeard'&&cast){
  const targets=attacks.filter(a=>a.id===key&&a.skill&&a.v)
  if(targets.length>1)add('multi')
  add('broadsideHP',total(hits,e=>e.loss))
 }
 if(id==='sandman'&&cast){
  if(isAttack(orders[o.victim]))add('vsBasic')
  else if(next.board[o.victim]?.sleep)add('lingering')
  else add('cleared')
 }
 if(id==='holmes'&&cast){
  const a=orders[o.victim]
  const guess=a?.skill?'Skill':isAttack(a)?'Attack':a?.to!=null?'Move':'Hold'
  if(o.choice===guess)add('correct')
  if(hits.length)add('deductionHit')
 }
 if(id==='leonardo'||id==='mermaid'){
  const moved=cast&&scene.steps.some(t=>t.source===key&&t.id===o.victim&&!t.clash)
  if(moved)add('moved')
  if(!cast&&grants.length)add('auraTurns')
  if(cast&&isAttack(orders[o.victim])){
   add('linked')
   if(moved&&rank===4&&attacks.some(a=>a.id===o.victim&&!a.skill&&a.stage===0&&a.v))add('boosted')
  }
 }
 if(id==='nemo'){
  if(rank===4&&u.aegis){
   add('protectedIV')
   if(isAttack(o))add('armedShot')
   if(isAttack(o)&&hits.length)add('armedHit')
  }
  if(next.board[key]?.aegis)add('banked')
 }
 if((id==='leonardo'||id==='mermaid'||id==='nemo')&&u.ready){
  const ix=c.boardIndex(board,state.marks,state.teams,c.eventAt(state.map,state.round),state.version)
  if(c.legal(board,u,state.round,ix).some(v=>v.skill))add('option')
 }
}
const shells=[
 ['ares','robin','medusa','werewolf','hook','leonidas','nightingale','david','hermes'],
 ['arthur','robin','odin','mulan','athena','bigfoot','genghis','toothfairy','apollo']
]
const subjects=['blackbeard','cyclops','sandman','frost','helsing','spartacus','piper','aladdin']
const captains=['holmes','nemo','leonardo','mermaid','frost','hannibal']

function* fixtures(){
 if(mode==='race'){
  for(const [i,seed] of seeds(102000,32).entries()){
   for(const [role,deck] of Object.entries(racers))
    yield [deck,role,'mulan',seed,rivals[i%8],Math.floor(i/8)%2?'strand':'valley']
  }
 }else if(mode==='builds'){
  for(const [i,seed] of seeds(112000,16).entries()){
   for(const [name,deck] of Object.entries(builds)){
    const match=[deck[0],seed,rivals[i%8],i>=8?'strand':'valley']
    yield [deck,name,...match]
    yield [flipDeck(deck),name+'Swap',...match]
   }
  }
 }else if(mode==='fresh'){
  for(let i=0;i<32;i++)for(const role of ['Stack','Robin','OneReload'])
   yield [role==='Robin'?flipDeck(Stack):Stack,role,'mulan',110000+i,rivals[i%8],Math.floor(i/8)%2?'strand':'valley']
 }else if(mode==='counter'){
  for(let i=0;i<24;i++)for(const rival of ['Commons','Hunters','Pins'])
   yield [Stack,rival,'mulan',108000+i,rival,i%2?'strand':'valley']
 }else if(mode==='audit'){
  // Revisit all 56 original unfiltered Stack games and remove IV reload only.
  const opponents=rivals.filter(x=>x!=='Commons')
  for(let i=0;i<28;i++)for(const role of ['Stack','NoReload'])
   yield [Stack,role,'mulan',97000+i,opponents[i%7],i%2?'strand':'valley']
 }else if(mode==='allies'||mode==='captains'){
  const lead=mode==='captains'
  for(const [i,seed] of seeds(lead?106000:104000,32).entries()){
   const core=shells[(Math.floor(i/8)+i)%2]
   for(const id of lead?captains:subjects){
    const deck=lead?[id,...core]:[core[0],id,...core.slice(1)]
    assert.equal(new Set(deck).size,10)
    yield [deck,id,id,seed,rivals[i%8],i>=16?'strand':'valley']
   }
  }
 }else throw Error(mode)
}
let i=0,played=0
for(const args of fixtures())for(const flip of [0,1]){
 if(i++%count!==+shard)continue
 if(replay&&replay!==[args[1],args[3],flip].join('/'))continue
 console.log(JSON.stringify(run(...args,flip)))
 played++
}
if(replay)assert.equal(played,1,'Check mode, role, seed and seat')
