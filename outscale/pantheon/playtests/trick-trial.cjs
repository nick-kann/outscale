// Isolate each captain's signature on the same deals. The control changes
// legal orders for one fighter on one side, only inside this Node process.
const assert=require('node:assert/strict')
const c=require('../board/core.cjs')
const decks=require('../board/trick-decks.json')
const rivals=require('../board/captain-decks.json')
const [shard='0',count='1',sample='both']=process.argv.slice(2)
assert(['first','repeat','both'].includes(sample))
const repeat=['Trojan','Icebox','Duel','Tripwire','Keelhaul']
assert(Number.isInteger(+shard)&&+shard>=0&&Number.isInteger(+count)&&+count>+shard)
function play(name,rival,seed,map,seat,control){
 const deck=decks[name],captain=deck[0],teams=[deck,rivals[rival]]
 const key=(seat?'r-':'')+captain
 const kit=c.fighterKits[captain]
 assert(!kit.orders)
 assert.equal(new Set(deck).size,10)
 assert(!teams.flat().includes('leonardo'))
 if(control)kit.orders=(options,u)=>{
  if(u.id===key)for(let i=options.length-1;i>=0;i--)if(options[i].skill)options.splice(i,1)
 }
 let state=c.createMatch(teams,seed,map,c.captainRulesVersion)
 if(seat)state.teams.reverse()
 let fielded=false,casts=0,effects=0,crossed='',passenger=''
 while(state.winner===null){
  const {round}=state
  const plans=[0,1].map(s=>c.chooseLevel('lookahead',c.publicView(state,s),'balanced',seed*43+round*2+(s^seat),teams[s^seat],{},672))
  const {next,scene}=c.resolveRound(state,plans)
  if(scene.spent[seat].includes(captain))fielded=true
  const o=scene.orders[key]
  if(scene.events.some(e=>e.phase==='cast'&&e.id===key)){
   casts++
   if(captain==='odysseus'){
    const h=scene.horses.find(v=>+v.foe===seat)
    if(h){passenger=c.baseId(h.id);effects++}
   }
   if(['ahab','hook','piper','baba'].includes(captain)&&scene.steps.some(m=>m.source===key&&!m.clash&&m.id!==key))effects++
   if(captain==='invisible'&&scene.steps.some(m=>m.id===key&&!m.clash))effects++
   if(captain==='snowqueen'&&scene.marks.some(m=>m.kind==='wall'&&m.id===key&&c.units(next.board).some(v=>+v.foe!==seat&&v.k+(seat?1:-1)===m.k)))effects++
   if(captain==='perseus'&&scene.notes.some(n=>n.startsWith('Mirror Shield · reflected')))effects++
  }
  if(captain==='achilles'&&state.marks.some(m=>m.id===key&&m.kind==='duel'&&o?.kind==='hit'&&!o.skill&&o.victim===m.target&&scene.orders[m.target]?.kind==='hit'&&!scene.orders[m.target].skill&&scene.orders[m.target].victim===key))effects++
  for(const v of scene.crossings)if(+v.foe===seat)crossed=c.baseId(v.id)
  state=next
 }
 if(control){delete kit.orders;assert.equal(casts,0)}
 return {name,rival,seed,map,seat,control,fielded,casts,effects,crossed,passenger,rank:state.teams[seat].rank,round:state.round,score:state.winner===-1?.5:Number(state.winner===seat)}
}
let i=0
for(let d=0;d<32;d++)for(const name of d<16?Object.keys(decks):repeat)for(const seat of [0,1])for(const control of [false,true]){
 if(sample!=='both'&&sample!==(d<16?'first':'repeat'))continue
 if(i++%count===+shard)console.log(JSON.stringify(play(name,Object.keys(rivals)[d%8],114000+d,Math.floor(d/8)%2?'strand':'valley',seat,control)))
}
