// Match every deal and seat. The first three lineups have two comparisons.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const rivals=Object.keys(require('../board/captain-decks.json'))
const decks={...require('../board/trick-decks.json'),...require('../board/formation-decks.json')}
const rows=process.argv.slice(2).flatMap(file=>fs.readFileSync(file,'utf8').trim().split('\n').map(line=>JSON.parse(line)))
const key=g=>[g.old?'old':g.control?'hercules':'current',g.name,g.rival,g.seed,g.map,g.seat].join('/')
const games=new Map(rows.map(g=>[key(g),g]))
assert.equal(rows.length,games.size)
const total=(xs,f)=>xs.reduce((n,g)=>n+Number(f(g)),0)
const pct=x=>Math.round(10000*x)/100
function take(name,kind='current',flank=false,start=114000){
 const list=[]
 for(let i=0;i<32;i++)for(const seat of [0,1]){
  const k=[kind,name,flank?'Flankers':rivals[i%8],start+i,i%16<8?'valley':'strand',seat].join('/')
  assert(games.has(k),k)
  list.push(games.get(k))
  games.delete(k)
 }
 return list
}
function summary(xs){
 const row={games:xs.length,score:pct(total(xs,g=>g.score)/xs.length),
  wins:total(xs,g=>g.score===1),draws:total(xs,g=>g.score===.5),
  used:total(xs,g=>g.uses>0),exposed:total(xs,g=>g.open>0),active:total(xs,g=>g.turns>0)}
 for(const key of ['fielded','turns','uses','open','attempts','kills','guards','prevented','fell','crossed'])row[key]=total(xs,g=>g[key])
 return row
}
function compare(xs,ys){
 const diffs=[]
 for(let i=0;i<xs.length;i+=2)diffs.push((xs[i].score+xs[i+1].score-ys[i].score-ys[i+1].score)/2)
 return {score:summary(ys).score,better:diffs.filter(x=>x>0).length,worse:diffs.filter(x=>x<0).length}
}
const report={games:rows.length,builds:{},flankers:{},cores:{}}
for(const names of [['Duel','Phalanx','Breakaway'],['Keelhaul','Broadside'],['Trojan','Stowaway']]){
 const leader=decks[names[0]][0]
 report.cores[leader]=decks[names[0]].filter(id=>names.every(n=>decks[n].includes(id)))
 for(const name of names){
  const xs=take(name),entry=report.builds[name]=summary(xs)
  if(leader==='achilles'){
   entry.old=compare(xs,take(name,'old'))
   entry.hercules=compare(xs,take(name,'hercules'))
   if(name!=='Breakaway')report.flankers[name]=summary(take(name,'current',true))
  }
 }
}
const fresh=take('Breakaway','current',false,127000)
report.repeat={...summary(fresh),hercules:compare(fresh,take('Breakaway','hercules',false,127000))}
assert.equal(games.size,0)
console.log(JSON.stringify(report,null,2))
