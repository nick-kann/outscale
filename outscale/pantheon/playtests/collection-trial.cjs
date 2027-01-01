// One starting list per trick. Replay each deal with gaps in the collection.
// Choose replacements by price and availability alone, before seeing the rival.
const assert=require('node:assert/strict')
const c=require('../board/core.cjs')
assert.equal(c.captainRulesVersion,'pantheon-captains-6')
const {Duel,Trojan,Keelhaul}=require('../board/trick-decks.json')
const decks={...require('../board/collection-decks.json'),Duel,Trojan,Keelhaul}
const rivals=require('../board/captain-decks.json')
const {Common}=require('../board/rarities.json')
const [shard='0',count='1']=process.argv.slice(2)
const level='lookahead'
const seeds=require('./collection-seeds.cjs')
const batch=process.env.BATCH||'all'
assert(['first','spread','all'].includes(batch))
function fill(base,gaps,seed){
 const random=c.randomStream(seed)
 const deck=base.slice()
 const price=id=>c.cards[id][1]
 for(const i of gaps){
  const diff=id=>Math.abs(price(id)-price(base[i]))
  const pool=Common.filter(k=>!base.includes(k)&&!deck.includes(k)).sort((a,b)=>diff(a)-diff(b))
  const closest=pool.filter(k=>diff(k)===diff(pool[0]))
  deck[i]=closest[Math.floor(random()*closest.length)]
 }
 assert.equal(new Set(deck).size,10)
 return deck
}
function play(name,gaps,seed,map,rival,seat){
 const base=decks[name],deck=fill(base,gaps,seed),teams=[deck,rivals[rival]]
 let state=c.createMatch(teams,seed,map,c.captainRulesVersion)
 if(seat)state.teams.reverse()
 const id=(seat?'r-':'')+base[0]
 const g={level,name,seed,rival,seat,map,missing:gaps.map(i=>base[i]),added:gaps.map(i=>deck[i]),fielded:0,
  laid:0,ride:0,enemyRide:0,grafted:0,both:0,placed:0,pending:0,returned:0,broken:0,split:0,popped:0,guard:0,heel:0,cast:0}
 while(state.winner===null){
  const {board,round}=state
  const plans=[0,1].map(s=>c.chooseLevel(level,c.publicView(state,s),'balanced',seed*43+round*2+(s^seat),teams[s^seat],{},672))
  const {scene,next}=c.resolveRound(state,plans)
  if(scene.spent[seat].includes(base[0]))g.fielded=1
  if(name==='Highway'){
   if(next.marks.some(m=>m.id===id&&m.kind==='highway'))g.laid=1
   for(const t of scene.steps)if(t.phase==='slide'&&!t.clash&&t.id!==id&&state.marks.some(m=>m.kind==='highway'&&m.id===id&&m.k===t.from))
    g[+board[t.id].foe===seat?'ride':'enemyRide']=1
  }
  if(name==='Parts'&&next.board[id]?.arms&&next.board[id].eyes)g.both=1
  if(name==='Monte'&&c.mine(next.board,seat).some(u=>u.monte))g.split=1
  for(const e of scene.events){
   if(e.id===id){
    if(e.phase==='cast')g.cast=1
    if(e.phase==='coffin'&&e.action in g)g[e.action]=1
    if(e.phase==='graft')g.grafted=1
   }
   if(e.target===id&&e.guard)g.guard=1
   if(e.target===id&&e.heel)g.heel=1
   const target=board[e.target]
   if(name==='Monte'&&e.loss&&target?.monte&&!target.king&&+target.foe===seat)g.popped=1
  }
  state=next
 }
 return {...g,score:state.winner===-1?.5:Number(state.winner===seat)}
}
let i=0
for(let d=0;d<seeds.length;d++)for(const name in decks){
 if(batch!=='all'&&batch!==(d<16?'first':'spread'))continue
 const flex=3+d%7,other=3+(d+3)%7
 for(const gaps of [[],[1],[1,2,flex,other]])for(const seat of [0,1])if(i++%count===+shard)
  console.log(JSON.stringify(play(name,gaps,seeds[d],d%16<8?'valley':'strand',Object.keys(rivals)[d%8],seat)))
}
