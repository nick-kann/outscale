// Aggregate newline-delimited results. See focus.md for the replay commands.
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const builds=Object.keys(require('../board/focus-decks.json')).filter(k=>!['Hunters','Pins'].includes(k))
const dir=process.argv[2]
const sum=(xs,f)=>xs.reduce((n,x)=>n+Number(f(x)),0)
const pct=n=>Math.round(n*10000)/100
const sumFields=(xs,fields)=>Object.fromEntries(fields.split(' ').map(k=>[k,sum(xs,x=>x[k]||0)]))
function stats(xs,mode){
 const games=xs.length
 const g={games,score:pct(sum(xs,x=>x.score)/games),wins:sum(xs,x=>x.score===1),draws:sum(xs,x=>x.score===.5),
  fielded:sum(xs,x=>x.entry>0),acted:sum(xs,x=>x.rounds>0),fell:sum(xs,x=>x.fall>0),crossed:sum(xs,x=>x.crossed>0),
  used:sum(xs,x=>x.casts>0),...sumFields(xs,'rounds casts damage')}
 const leads=mode!=='allies'&&!xs[0].role.endsWith('Swap')&&!['Robin','SplitRobin'].includes(xs[0].role)
 if(leads)Object.assign(g,{III:sum(xs,x=>x.rank>=3),IV:sum(xs,x=>x.rank===4),
  plannedIV:sum(xs,x=>x.turnsIV>0),...sumFields(xs,'turnsIV')})
 const id=xs[0].id
 if(id==='mulan'){
  Object.assign(g,sumFields(xs,'diagonals dashes flankGoal walkGoal repeatGoal aroundBlock healed shield overlap'))
  if(mode==='audit'||mode==='counter')Object.assign(g,sumFields(xs,'blockedHP guardedHits'))
  if(mode==='audit'&&xs[0].role==='Stack')Object.assign(g,sumFields(xs,'inFront helped prevented saved'))
  assert.equal(g.flankGoal+g.walkGoal,g.crossed)
 }
 const extra={
  blackbeard:'multi broadsideHP',sandman:'vsBasic lingering cleared',holmes:'correct deductionHit',
  mermaid:'option moved linked boosted auraTurns given',leonardo:'option moved auraTurns given',
  nemo:'option banked protectedIV armedShot armedHit'
 }
 if(extra[id])Object.assign(g,sumFields(xs,extra[id]))
 return g
}
// Pair the seats first so that a mirrored opening counts as one deal.
// A descriptive interval on the mean difference, in percentage points.
function compare(a,b){
 const means=xs=>Object.values(Object.groupBy(xs,x=>x.seed)).map(pair=>{
  assert.equal(pair.length,2)
  return sum(pair,x=>x.score)/2
 })
 const control=means(b)
 const diffs=means(a).map((n,i)=>n-control[i])
 const n=diffs.length,avg=sum(diffs,d=>d)/n
 const se=Math.sqrt(sum(diffs,d=>(d-avg)**2)/(n*(n-1)))
 const margin=({16:2.131,24:2.069,28:2.052,32:2.04})[n]*se
 assert(Number.isFinite(margin))
 return {deals:n,delta:pct(avg),low:pct(avg-margin),high:pct(avg+margin)}
}
const formats={race:[6,64],audit:[2,56],counter:[3,48],fresh:[3,64],allies:[8,64],captains:[6,64],builds:[16,32]}
const pairs={
 race:[['Stack','Robin'],['Stack','NoReload'],['Stack','NoGuard'],['Stack','Split'],['Robin','SplitRobin']],
 audit:[['Stack','NoReload']],counter:[['Hunters','Commons'],['Pins','Commons']],
 fresh:[['Stack','Robin'],['Stack','OneReload']],allies:[['blackbeard','cyclops'],['sandman','frost']],
 captains:[['holmes','frost'],['leonardo','frost'],['mermaid','frost'],['nemo','hannibal']],
 builds:builds.map(k=>[k,k+'Swap'])
}
const report={total:0,comparisons:{}}
for(const [mode,[variants,games]] of Object.entries(formats)){
 const xs=fs.readdirSync(dir).filter(f=>f===mode||f.startsWith(mode+'-'))
  .flatMap(f=>fs.readFileSync(path.join(dir,f),'utf8').trim().split('\n').map(s=>JSON.parse(s)))
 assert.equal(xs.length,variants*games,mode)
 const groups=Object.groupBy(xs,x=>x.role)
 assert.equal(Object.keys(groups).length,variants)
 report[mode]={}
 report.total+=xs.length
 let expected
 for(const role of Object.keys(groups).sort()){
  const rows=groups[role]
  const ids=rows.map(g=>[g.seed,g.flip,g.map,mode==='counter'?'':g.rival].join('/')).sort()
  assert.equal(rows.length,games)
  assert.equal(new Set(ids).size,games)
  expected??=ids
  assert.deepEqual(ids,expected)
  report[mode][role]=stats(rows,mode)
 }
 report.comparisons[mode]=Object.fromEntries(pairs[mode].map(([a,b])=>[a+'-'+b,compare(groups[a],groups[b])]))
}
const old=require('./mixed-results.json').teams.fresh.Stack
for(const k of ['wins','score','draws','IV','fell'])assert.equal(report.audit.Stack[k],old[k])
console.log(JSON.stringify(report,null,2))
