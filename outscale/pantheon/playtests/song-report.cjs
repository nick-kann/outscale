// One or more shards from song-trial.cjs. The comparable earlier results
// are in focus-results.json at revision bf13c4b.
const fs=require('node:fs')
const assert=require('node:assert/strict')
const before=require('./focus-results.json')
const rows=process.argv.slice(2).flatMap(file=>fs.readFileSync(file,'utf8').trim().split('\n').map(line=>JSON.parse(line)))
const roles=Object.groupBy(rows,g=>g.role)
const builds=['Workshop','Switchyard','Crossfire','Undercurrent']
const swaps=builds.map(k=>k+'Swap')
const stack=['Stack','Replace_leonardo','Replace_bigfoot','FiveReordered']
const report={games:rows.length,groups:{}}
const sum=(xs,f)=>xs.reduce((n,x)=>n+Number(f(x)),0)
const keys=xs=>xs.map(g=>[g.seed,g.map,g.rival,g.flip].join('/')).sort()
for(const names of [[...builds,...swaps],['mermaid','leonardo'],stack]){
 const expected=keys(roles[names[0]])
 const n=names[0]==='Workshop'?32:64
 assert.equal(new Set(expected).size,n)
 assert.equal(expected.length,n)
 for(const k of names){
  const xs=roles[k]
  assert.deepEqual(keys(xs),expected)
  const old=before.builds[k]||before.captains[k]||before.fresh[k]
  const g=report.groups[k]={
   games:n,previous:old?.score,score:Math.round(sum(xs,x=>x.score)*10000/n)/100,
   wins:sum(xs,x=>x.score===1),draws:sum(xs,x=>x.score===.5),limit:sum(xs,x=>x.round===20),
   subject:xs[0].id,fielded:sum(xs,x=>x.fielded),used:sum(xs,x=>x.casts>0),fell:sum(xs,x=>x.fall),
   captainIV:sum(xs,x=>x.rank===4),healingGames:sum(xs,x=>x.healed>0),
   repeated:sum(xs,x=>x.casts>1)
  }
  for(const field of ['turns','casts','healed','passive','shields','slides','shots','hit'])g[field]=sum(xs,x=>x[field])
 }
}
assert.equal(report.games,640)
console.log(JSON.stringify(report,null,2))
