// Replay only the Infirmary fixtures from captain-trial.cjs. Observe the
// locked orders, never the simulated branches considered during planning.
const assert=require('node:assert/strict')
const c=require('../board/core.cjs')
const decks=require('../board/captain-decks.json')
const [method='lookahead',shard=0,shards=1]=process.argv.slice(2)
const sources={nightingale:'protect',santa:'end',tin:'protect',leonidas:'protect',alexander:'protect'}
const counters=()=>({turns:0,holds:0,heal:0,healRounds:0,mobileHeal:0,shield:0,shieldRounds:0,lessLoss:0,lessLossRounds:0})
if(method==='summary'){
 const {readFileSync}=require('node:fs')
 const input=process.argv.slice(3).flatMap(file=>readFileSync(file,'utf8').trim().split('\n').map(line=>JSON.parse(line)))
 const games=input.filter(g=>g.stats),original=input.filter(g=>g.mode==='captains')
 assert(games.length)
 for(const level of new Set(games.map(g=>g.method))){
  const rows=games.filter(g=>g.method===level)
  assert.equal(rows.length,28)
  assert.equal(new Set(rows.map(g=>g.seed+'-'+g.flip)).size,28)
  // When the main trial is supplied, require every replay to match its
  // original duel before using the measurements.
  if(original.length)for(const g of rows){
   const matches=original.filter(r=>r.method===level&&r.seed===g.seed&&r.flip===g.flip)
   assert.equal(matches.length,1)
   const [r]=matches
   assert.deepEqual([r.winner,r.round,r.players.map(p=>p.deck)],[g.winner,g.round,g.names])
  }
  for(const id of Object.keys(sources)){
   const logs=rows.map(g=>g.stats[id]),totals=counters()
   for(const p of logs)for(const k of Object.keys(totals))totals[k]+=p[k]
   const count=(k,n=1)=>logs.filter(p=>p[k]>=n).length
   console.log(JSON.stringify({level,id,fielded:count('turns'),healed:count('healRounds'),
    repeatedHeal:count('healRounds',2),shielded:count('shieldRounds'),...totals}))
  }
 }
 process.exit(0)
}
assert(['lookahead','mcts'].includes(method)&&+shard>=0&&+shard<+shards)
function damage(scene,s){
 return scene.events.reduce((sum,e)=>sum+(e.loss&&Number(scene.opening[e.target].foe)===s?e.loss:0),0)
}
function play(names,deal,flip){
 const seed=85107+deal,map=deal%2?'strand':'valley',draft=names.map(n=>decks[n])
 const seat=names.indexOf('Infirmary')^flip
 const stats=Object.fromEntries(Object.keys(sources).map(id=>[id,counters()]))
 let state=c.createMatch(draft,seed,map,c.captainRulesVersion)
 if(flip)state.teams.reverse()
 while(state.winner===null){
  const {round}=state
  const raw=[0,1].map(s=>c.chooseLevel(method,c.publicView(state,s),'balanced',seed*43+round*2+(s^flip),draft[s^flip],{},672))
  const {scene,next}=c.resolveRound(state,raw)
  for(const [id,phase] of Object.entries(sources)){
   const key=(seat?'r-':'')+id
   if(!state.board[key])continue
   const held=!scene.orders[key]||scene.orders[key].kind==='hold'
   const p=stats[id]
   p.turns++
   if(held)p.holds++
   // Exclude signatures. Santa's row heal and Leonidas's passive run in
   // separate hooks from their casts, so keep those even on a cast turn.
   // Remove only this source's recurring team shield in the replay.
   if(scene.orders[key]?.skill&&!['santa','leonidas'].includes(id))continue
   const kit=c.fighterKits[id],hook=kit[phase]
   let healed=0,shielded=0
   kit[phase]=(ctx,u)=>{
    if(u.id!==key)return hook(ctx,u)
    hook({...ctx,heal(target,n){
     const before=ctx.work[target].hp
     ctx.heal(target,n)
     if(target!==key)healed+=ctx.work[target].hp-before
    },shield(target,n){
     if(target===key)ctx.shield(target,n)
     else shielded+=n
    }},u)
   }
   try{
    const replay=c.resolveRound(state,raw)
    if(!shielded)assert.deepEqual(replay.next,next)
    const prevented=damage(replay.scene,seat)-damage(scene,seat)
    if(!held)p.mobileHeal+=healed
    p.heal+=healed
    p.healRounds+=Number(healed>0)
    p.shield+=shielded
    p.shieldRounds+=Number(shielded>0)
    p.lessLoss+=prevented
    p.lessLossRounds+=Number(prevented>0)
   }finally{kit[phase]=hook}
  }
  state=next
 }
 console.log(JSON.stringify({method,names,seed,flip,winner:state.winner===-1?-1:state.winner^flip,round:state.round,stats}))
}
let deal=0,n=0
const names=Object.keys(decks)
for(const [i,a] of names.entries())for(const b of names.slice(i+1))
 for(let d=0;d<2;d++,deal++)if([a,b].includes('Infirmary'))
  for(const flip of [0,1])if(n++%shards===+shard)play([a,b],deal,flip)
