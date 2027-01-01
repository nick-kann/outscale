// Read all shards from economy-trial.cjs. Pair by draft, shuffle and seat.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const rows=process.argv.slice(2).flatMap(path=>fs.readFileSync(path,'utf8').trim().split('\n').map(s=>JSON.parse(s)))
const sum=(xs,f)=>xs.reduce((n,x)=>n+Number(f(x)),0)
const mean=(xs,f)=>+(sum(xs,f)/xs.length).toFixed(2)
const percent=(xs,f)=>+(100*sum(xs,f)/xs.length).toFixed(1)
function median(xs){
 if(!xs.length)return null
 xs.sort((a,b)=>a-b)
 return (xs[Math.floor((xs.length-1)/2)]+xs[Math.floor(xs.length/2)])/2
}
function panel(batch,key,values,size,identity){
 let reference
 return Object.fromEntries(values.map(value=>{
  const games=batch.filter(r=>r[key]===value)
  const ids=games.map(identity).sort()
  assert.equal(games.length,size,value)
  assert.equal(new Set(ids).size,size,value)
  if(reference)assert.deepEqual(ids,reference)
  else reference=ids
  return [value,games]
 }))
}
const match=g=>[g.seed,g.map,g.flip,...g.players.map(p=>p.name)].join('/')
const normal=panel(rows.filter(r=>r.method==='tactics'),'mode',
 ['now','bases','low','alternate','six','late','large'],132,match)
const hard=panel(rows.filter(r=>r.method==='lookahead'),'mode',['now','six'],48,match)
const openings=panel(rows,'plan',['cheap','wait','only'],96,
 g=>[g.seed,g.map,g.flip,g.rival,g.ally].join('/'))
assert.equal(rows.length,1308)
for(const group of [normal,hard])for(const [mode,games] of Object.entries(group)){
 const p=games.flatMap(r=>r.players)
 const avg=k=>mean(p,u=>u[k]),any=k=>percent(p,u=>!!u[k])
 const turns=k=>+(100*sum(p,u=>u[k])/sum(p,u=>u.rounds)).toFixed(1)
 const timing=k=>median(p.map(u=>u[k]).filter(Boolean))
 console.log(games[0].method,mode,JSON.stringify({
  medianRounds:median(games.map(g=>g.round)),avgRounds:mean(games,g=>g.round),round20:percent(games,g=>g.round===20),draws:percent(games,g=>g.score===.5),
  recruits:avg('buys'),overflow:avg('overflow'),promotionCost:avg('spentPromo'),entry:any('entry'),
  III:any('iii'),IV:any('iv'),medianIII:timing('iii'),medianIV:timing('iv'),activeIV:timing('activeIV'),
  conflict:any('conflict'),missedCost:any('miss'),full:turns('full'),blocked:turns('blocked'),
  noAffordable:turns('short'),sixth:percent(p,u=>u.peak>=6),late:any('late'),post12Promo:any('post'),
  allSeen:percent(p,u=>!u.unseen),allRecruited:any('empty'),handFull:turns('handFull'),
  olympusMythics:mean(p.filter(u=>u.name==='Olympus'),u=>u.myths),
  round12Bank:mean(p.filter(u=>u.lockBank!=null),u=>u.lockBank)
 }))
}
for(const [plan,games] of Object.entries(openings)){
 console.log(plan,JSON.stringify({score:percent(games,g=>g.score),IV:percent(games,g=>g.iv),
  mythics:mean(games,g=>g.myths),recruits:mean(games,g=>g.played)}))
}
