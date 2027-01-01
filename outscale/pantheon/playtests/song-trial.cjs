// Replay the matched Hard deals from focus.md under the fourth trial rules.
const assert=require('node:assert/strict')
const c=require('../board/core.cjs')
const decks=require('../board/captain-decks.json')
const {Stack}=require('../board/mixed-decks.json')
const builds=require('../board/focus-decks.json')
const rivals=Object.keys(decks)
const [shard='0',count='1']=process.argv.slice(2)
assert(Number.isInteger(+shard)&&+shard>=0&&Number.isInteger(+count)&&+count>+shard)
assert.equal(c.captainRulesVersion,'pantheon-captains-4')
function* deals(start,n){
 for(let seed=start,i=0;i<n;seed++){
  if(start!==110000&&!c.createMatch([Stack,decks.Harvest],seed,'valley',c.captainRulesVersion).teams[0].hand.includes('robin'))continue
  const strand=start===106000?i>=16:Math.floor(i/8)%2
  yield [seed,rivals[i%8],strand?'strand':'valley',i++]
 }
}
function* fixtures(){
 for(const [seed,rival,map] of deals(112000,16))for(const role of ['Workshop','Switchyard','Crossfire','Undercurrent']){
  const d=builds[role]
  yield [d,role,d[0],seed,rival,map]
  yield [[d[1],d[0],...d.slice(2)],role+'Swap',d[0],seed,rival,map]
 }
 const cores=[
  ['ares','robin','medusa','werewolf','hook','leonidas','nightingale','david','hermes'],
  ['arthur','robin','odin','mulan','athena','bigfoot','genghis','toothfairy','apollo']
 ]
 for(const [seed,rival,map,i] of deals(106000,32))for(const id of ['leonardo','mermaid']){
  yield [[id,...cores[(Math.floor(i/8)+i)%2]],id,id,seed,rival,map]
 }
 for(const [seed,rival,map] of deals(110000,32)){
  // Repeat the five-healer deck with the new healer in Bigfoot's draw slot.
  yield [Stack.map(id=>id==='bigfoot'?'mermaid':id==='leonardo'?'bigfoot':id),'FiveReordered','mermaid',seed,rival,map]
  yield [Stack,'Stack','leonardo',seed,rival,map]
  for(const replace of ['leonardo','bigfoot']){
   assert.equal(c.cards[replace][1],c.cards.mermaid[1])
   yield [Stack.map(id=>id===replace?'mermaid':id),'Replace_'+replace,'mermaid',seed,rival,map]
  }
 }
}
function play(deck,role,id,seed,rival,map,flip){
 const teams=[deck,decks[rival]]
 let state=c.createMatch(teams,seed,map,c.captainRulesVersion)
 if(seed<110000||seed>=112000)assert(state.teams[0].hand.includes(deck[1]))
 if(flip)state.teams.reverse()
 const key=(flip?'r-':'')+id
 const g={role,id,seed,rival,map,flip,fielded:0,turns:0,casts:0,fall:0,healed:0,passive:0,shields:0,slides:0,shots:0,hit:0}
 while(state.winner===null){
  const {round,board}=state
  const plans=[0,1].map(s=>c.chooseLevel('lookahead',c.publicView(state,s),'balanced',seed*43+round*2+(s^flip),teams[s^flip],{},672))
  const {next,scene}=c.resolveRound(state,plans)
  const fast=c.exchange(c.publicView(state,flip),plans.map((p,s)=>c.validate(state,s,p)),false)
  assert.deepEqual(fast.final,next.board)
  assert.deepEqual(fast.progress,scene.progress)
  assert.equal(fast.winner,next.winner)
  if(scene.spent[flip].includes(id))g.fielded=1
  if(board[key]){
   g.turns++
   if(scene.fallen.includes(key))g.fall=1
   const o=scene.orders[key]
   for(const e of scene.events)if(e.id===key){
    if(e.phase==='cast'){
     g.casts++
     if(o.other){
      g.shots++
      if(scene.events.some(t=>t.id===o.victim&&t.phase==='hit'&&t.stage===0&&t.loss))g.hit++
     }
    }
    if(e.phase==='support'){
     g.healed+=e.heal||0
     if(!o?.skill)g.passive+=e.heal||0
     g.shields+=e.shield||0
    }
   }
   if(scene.steps.some(t=>t.source===key&&t.id!==key&&!t.clash))g.slides++
  }
  state=next
 }
 return {...g,rank:state.teams[flip].rank,round:state.round,score:state.winner===-1?.5:Number(state.winner===flip)}
}
let i=0
for(const args of fixtures())for(const flip of [0,1])if(i++%count===+shard&&(!process.argv[4]||args[1]===process.argv[4]))console.log(JSON.stringify(play(...args,flip)))
