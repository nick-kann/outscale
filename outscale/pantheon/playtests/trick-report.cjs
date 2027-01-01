// Pair by deck, opponent, seed, arena and seat. Give draws half credit.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const decks=require('../board/trick-decks.json')
const rivals=Object.keys(require('../board/captain-decks.json'))
const rows=process.argv.slice(2).flatMap(file=>fs.readFileSync(file,'utf8').trim().split('\n').map(line=>JSON.parse(line)))
const key=g=>[g.name,g.rival,g.seed,g.map,g.seat,Number(g.control)].join('/')
const games=new Map(rows.map(g=>[key(g),g]))
const sum=(xs,f)=>xs.reduce((n,x)=>n+Number(f(x)),0)
const pct=xs=>Math.round(sum(xs,x=>x.score)*10000/xs.length)/100
const report={games:rows.length,decks:{}}
assert.equal(games.size,rows.length)
for(const [name,[captain]] of Object.entries(decks)){
 const regular=[],controls=[]
 let better=0,worse=0
 const deals=['Trojan','Icebox','Duel','Tripwire','Keelhaul'].includes(name)?32:16
 for(let d=0;d<deals;d++){
  const fixture={name,rival:rivals[d%8],seed:114000+d,map:d%16<8?'valley':'strand'}
  let delta=0
  for(const seat of [0,1])for(const control of [false,true]){
   const k=key({...fixture,seat,control}),g=games.get(k)
   assert(g,k)
   if(control)assert.equal(g.casts,0)
   games.delete(k)
   delta+=control?-g.score:g.score
   if(control)controls.push(g)
   else regular.push(g)
  }
  if(delta>0)better++
  if(delta<0)worse++
 }
 report.decks[name]={
  captain,games:regular.length,score:pct(regular),without:pct(controls),better,worse,
  first:[pct(regular.slice(0,32)),pct(controls.slice(0,32))],
  ...(deals===32?{repeat:[pct(regular.slice(32)),pct(controls.slice(32))]}:{}),
  wins:sum(regular,g=>g.score===1),draws:sum(regular,g=>g.score===.5),
  fielded:sum(regular,g=>g.fielded),used:sum(regular,g=>g.casts>0),
  effectGames:sum(regular,g=>g.effects>0),winsWithEffect:sum(regular,g=>g.score===1&&g.effects>0),
  captainCrossings:sum(regular,g=>g.crossed===captain),roundLimit:sum(regular,g=>g.round===20),
  ...(captain==='odysseus'?{passengerCrossings:sum(regular,g=>g.passenger&&g.passenger===g.crossed?1:0)}:{})
 }
}
assert.equal(games.size,0)
console.log(JSON.stringify(report,null,2))
