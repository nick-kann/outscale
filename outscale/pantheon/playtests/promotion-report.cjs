// Match the deals, maps and seats before summarizing each setting.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const rows=process.argv.slice(2).flatMap(f=>fs.readFileSync(f,'utf8').trim().split('\n').map(s=>JSON.parse(s)))
const modes=['current','early','cheap','slow','fast']
const count=(xs,test)=>xs.filter(test).length
const pct=(xs,test)=>+(100*count(xs,test)/xs.length).toFixed(1)
const avg=(xs,pick)=>+(xs.reduce((n,x)=>n+pick(x),0)/xs.length).toFixed(2)
function median(xs){
 if(!xs.length)return null
 xs.sort((a,b)=>a-b)
 return (xs[(xs.length-1)>>1]+xs[xs.length>>1])/2
}
function access(ps,goal=3){
 return {
  players:ps.length,entered:count(ps,u=>u.entry),
  earned:count(ps,u=>u.earned[goal-1]),eligible:count(ps,u=>u.eligible[2]),
  affordable:count(ps,u=>u.afford[2]),purchased:count(ps,u=>u.bought[2]),
  laterTurn:count(ps,u=>u.nextIV),IV:pct(ps,u=>u.bought[2])
 }
}
function summary(games,mode){
 const ps=games.flatMap(g=>g.p)
 const at=i=>median(ps.map(u=>u.bought[i]).filter(Boolean))
 return {
  ...access(ps,mode==='fast'?2:mode==='slow'?4:3),
  II:pct(ps,u=>u.bought[0]),III:pct(ps,u=>u.bought[1]),
  earnedXP:[0,1,2,3].map(i=>count(ps,u=>u.earned[i])),
  ready:[0,1,2].map(i=>count(ps,u=>u.eligible[i])),
  canPay:[0,1,2].map(i=>count(ps,u=>u.afford[i])),
  bought:[0,1,2].map(i=>count(ps,u=>u.bought[i])),
  medianPurchase:[at(0),at(1),at(2)],byRound7:pct(ps,u=>u.bought[2]&&u.bought[2]<=7),
  turnsAfterIV:median(ps.filter(u=>u.bought[2]).map(u=>u.nextIV)),
  spent:avg(ps,u=>u.spent),recruits:avg(ps,u=>u.buys),overflow:avg(ps,u=>u.overflow),
  shortOnEnergy:[0,1,2].map(i=>count(ps,u=>u.short[i])),
  avgRounds:avg(games,g=>g.round),draws:count(games,g=>g.winner===-1)
 }
}
const result={games:rows.length}
for(const [method,n] of [['tactics',132],['lookahead',48]]){
 const data=result[method]={}
 let expected
 for(const mode of modes){
  const games=rows.filter(r=>r.method===method&&r.mode===mode)
  const keys=games.map(g=>[g.seed,g.map,g.flip,...g.p.map(u=>u.deck)].join('/')).sort()
  assert.equal(keys.length,n,mode)
  assert.equal(new Set(keys).size,n)
  if(expected)assert.deepEqual(keys,expected)
  else expected=keys
  data[mode]=summary(games,mode)
 }
}
assert.equal(rows.length,900)
result.combined={}
for(const mode of modes)result.combined[mode]=summary(rows.filter(g=>g.mode===mode),mode)
const current=rows.filter(g=>g.mode==='current').flatMap(g=>g.p)
result.classes={}
for(const role of ['Commander','Conqueror','Warrior']){
 const ps=current.filter(p=>p.role===role)
 assert.equal(ps.length,120)
 result.classes[role]={...access(ps),earnedTwo:count(ps,u=>u.earned[1]),awakened:count(ps,u=>u.bought[1])}
}
result.decks={}
for(const deck of [...new Set(current.map(u=>u.deck))].sort()){
 const ps=current.filter(u=>u.deck===deck)
 assert.equal(ps.length,30)
 result.decks[deck]=access(ps)
}
console.log(JSON.stringify(result,null,2))
