// Compare one card at a time. Run each version in its own Node process.
// See mixed.md for the fixture list and how to replay a previous engine.
const assert=require('node:assert/strict')
const c=require('../board/core.cjs')
const decks=require('../board/captain-decks.json')
const tiers=require('../board/rarities.json')
const trials=require('../board/mixed-decks.json')
const [mode='mixed',shard='0',shards='1']=process.argv.slice(2)
assert(Number.isInteger(+shard)&&+shard>=0&&Number.isInteger(+shards)&&+shards>+shard)
const cores=[
 ['ares','medusa','werewolf','genghis','hermes','jekyll','perseus','apollo','ra'],
 ['arthur','medusa','werewolf','suntzu','odysseus','genghis','santa','merlin','odin']
]
const peers=['cheshire','holmes','tesla','peter','joan','pegasus','midas','athena','baba','michael','cyclops','minotaur']
const revised=['alexander','bigfoot','einstein','leonardo','mermaid','nemo','nightingale','toothfairy','baba','holmes','peter','michael']
const fixtures=[]
function pair(deck,rival,seed,id,role,method){
 for(const flip of [0,1])fixtures.push({deck,rival,seed,id,role,flip,method})
}
if(['mixed','revised','hard'].includes(mode)){
 // These seeds put deck[1] in the opening hand too, without changing
 // the shuffle. Each candidate and the anchor are available in both roles.
 const seeds=mode==='hard'?[96001,96004,96005,96008,96010,96016,96017,96032]:[93000,93001,93007,93009,93012,93013,93016,93019]
 const rivals=['Harvest','Warband','Archers','Roundtable']
 for(const [i,seed] of seeds.entries()){
  const core=cores[(Math.floor(i/2)+Math.floor(i/4))%2],rival=rivals[i%4]
  const captain=core[0]
  // None of the other 45 candidates' teams or rivals contain a changed kit.
  assert(![...core,...decks[rival]].some(id=>revised.includes(id)))
  for(const id of mode==='mixed'?[...tiers.Common,...peers]:revised){
   if(mode!=='hard')pair([captain,id,...core.slice(1)],rival,seed,id,'ally','tactics')
   pair([id,...core],rival,seed,id,'captain',mode==='hard'?'lookahead':'tactics')
  }
 }
}else if(mode==='fresh'){
 const rivals=Object.keys(decks).filter(d=>d!=='Commons')
 for(const [role,deck] of Object.entries({Commons:decks.Commons,...trials}))
  for(let i=0;i<28;i++)pair(deck,rivals[i%7],97000+i,deck[0],role,'lookahead')
}else if(mode==='stack'){
 // Same deals as fresh. Is the spike specific to the new support package?
 const rivals=Object.keys(decks).filter(d=>d!=='Commons')
 const {Stack}=trials
 const split=[...Stack.slice(0,6),'david','billy','aladdin','loki']
 assert.deepEqual(split.map(id=>c.cards[id][1]),Stack.map(id=>c.cards[id][1]))
 const robin=[Stack[1],Stack[0],...Stack.slice(2)]
 const tests=c.captainRulesVersion==='pantheon-captains-2'?{Stack}:{Split:split,Robin:robin}
 for(const [role,deck] of Object.entries(tests))
  for(let i=0;i<28;i++)pair(deck,rivals[i%7],97000+i,deck[0],role,'lookahead')
}else if(mode==='teams'){
 const rivals=['Harvest','Olympus','Warband','Archers']
 for(const [role,deck] of Object.entries({Commons:decks.Commons,Infirmary:decks.Infirmary,...trials}))
  for(let i=0;i<16;i++)pair(deck,rivals[i%4],95000+10*i,deck[0],role,'lookahead')
}else if(mode==='florence'){
 // Same 56 fixtures as the second pass recheck.
 let seed=86507
 for(const name of Object.keys(decks))if(name!=='Infirmary')
  for(let i=0;i<4;i++)pair(decks.Infirmary,name,seed++,'nightingale','recheck','lookahead')
}else throw Error('Unknown trial')
function run({deck,rival,seed,id,role,flip,method}){
 const draft=[deck,decks[rival]]
 const teams=['teams','stack','fresh'].includes(mode)
 const strand=mode==='fresh'||mode==='stack'?seed%2:mode==='florence'?(seed-85107)%2:teams?Math.floor((seed-95000)/40)%2:Math.floor(seed/10)%2
 const map=strand?'strand':'valley'
 let state=c.createMatch(draft,seed,map,c.captainRulesVersion)
 if(!teams&&mode!=='florence')assert(state.teams[0].hand.includes(deck[1]))
 if(flip)state.teams.reverse()
 const key=(flip?'r-':'')+id
 const log={version:state.version,role,id,rival,seed,flip,map,entry:0,turns:0,casts:0,fell:0,crossed:0,heal:0,shield:0,teamHeal:0,blocked:0}
 if(teams)log.recurring={}
 while(state.winner===null){
  const {round}=state
  const plans=[0,1].map(s=>c.chooseLevel(method,c.publicView(state,s),'balanced',seed*43+round*2+(s^flip),draft[s^flip],{},672))
  const {next,scene}=c.resolveRound(state,plans)
  const quick=c.exchange(c.publicView(state,flip),plans.map((p,s)=>c.validate(state,s,p)),false)
  assert.deepEqual(quick.final,next.board)
  assert.deepEqual(quick.progress,scene.progress)
  assert.equal(quick.winner,next.winner)
  if(scene.spent[flip].includes(id))log.entry=round
  if(state.board[key])log.turns++
  if(scene.fired.includes(key))log.casts++
  if(scene.fallen.includes(key))log.fell=1
  for(const e of scene.events)if(e.id===key){
   if(e.phase==='score')log.crossed=1
   if(e.phase==='support'){log.heal+=e.heal||0;log.shield+=(e.shield||0)+(e.carry||0)}
  }
  if(log.recurring)for(const e of scene.events){
   if(e.phase!=='support'||+state.board[e.id].foe!==flip||scene.orders[e.id]?.skill)continue
   const name=c.baseId(e.id)
   const src=log.recurring[name]??={heal:0,shield:0}
   src.heal+=e.heal||0
   src.shield+=e.shield||0
  }
  for(const u of c.mine(state.board,flip)){
   log.teamHeal+=scene.heals[u.id]||0
   log.blocked+=scene.blocked[u.id]||0
  }
  state=next
 }
 const {rank,xp}=state.teams[flip]
 return {...log,rank,xp,round:state.round,score:state.winner===-1?.5:Number(state.winner===flip)}
}
for(const [i,f] of fixtures.entries())if(i%shards===+shard)console.log(JSON.stringify(run(f)))
