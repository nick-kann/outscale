// Read concatenated output from mulan-shield.cjs. Keep shared deals
// together when estimating uncertainty in the paired score difference.
const assert=require('node:assert/strict')
const rows=require('node:fs').readFileSync(0,'utf8').trim().split('\n').map(s=>JSON.parse(s))
const alternative=rows.find(x=>['B','C','D'].includes(x.version))?.version
assert(alternative)
const sum=(xs,f)=>xs.reduce((n,x)=>n+f(x),0)
const count=(xs,f)=>xs.filter(f).length
const pct=rate=>Math.round(1000*rate)/10
const group=(xs,key,fn)=>Object.fromEntries(Object.entries(Object.groupBy(xs,key)).sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>[k,fn(v)]))
function profile(xs){
 const turns=xs.flatMap(x=>x.exposed)
 return {games:xs.length,score:pct(sum(xs,x=>x.score)/xs.length),wins:count(xs,x=>x.score===1),draws:count(xs,x=>x.score===.5),
  rounds:sum(xs,x=>x.rounds),repeatHealing:count(xs,x=>x.healing>=2),
  entered:count(xs,x=>x.entry),awakened:count(xs,x=>x.rank>=3),ascended:count(xs,x=>x.rank===4),
  fell:count(xs,x=>x.fell),crossed:count(xs,x=>x.goal),flankGoals:count(xs,x=>x.flankGoal),
  ...(alternative!=='C'?{
   winsWithoutCrossing:count(xs,x=>x.score===1&&!x.goal),winsDespiteFall:count(xs,x=>x.score===1&&x.fell),
  }:{}),
  ...(alternative==='D'?{
   turnAfter:count(xs,x=>x.flank.turnAfter),spentByPromotion:count(xs,x=>x.flank.empty),
   basicAttempted:count(xs,x=>x.flank.attempts),basicLanded:count(xs,x=>x.flank.hits),
   usableRefresh:count(xs,x=>x.flank.reloads),promotionRefresh:count(xs,x=>x.flank.onPromotion),
   reused:count(xs,x=>x.flank.reuses),repeatGoal:count(xs,x=>x.flank.repeatGoal)
  }:{}),
  ...(alternative==='B'?{
   withAllyAhead:count(turns,x=>x.ally),duringFlank:count(turns,x=>x.flank),
   hurtDuringFlank:count(turns,x=>x.flank&&x.loss>0),hurtGames:count(xs,x=>x.exposed.some(e=>e.loss>0))
  }:{}),
  ...(alternative!=='D'?{
   activated:count(xs,x=>x.exposed.length),turns:turns.length,hurt:count(turns,x=>x.loss>0),
   loss:sum(turns,x=>x.loss),knockouts:count(turns,x=>x.ko),denied:count(turns,x=>x.denied)
  }:{})}
}
const byDeal=Object.groupBy(rows,x=>[x.group,x.seed,x.seat,x.team].join('/'))
const pairs=[],controls=[],robin=[],collection=[]
for(const deal of Object.values(byDeal)){
 const [a,b]=deal.sort((x,y)=>x.version.localeCompare(y.version))
 if(a.version==='Robin'){
  assert.equal(deal.length,1)
  assert.equal(a.group,'robin')
  robin.push(a)
 }else if(a.version==='control'){
  assert.equal(deal.length,1)
  assert.equal(a.group,'fresh')
  assert(['Carpet','Ward'].includes(a.team))
  controls.push(a)
 }else{
  assert.deepEqual(deal.map(x=>x.version),['A',alternative])
  assert.equal(a.map,b.map)
  assert.equal(a.rival,b.rival)
  const list=a.group==='collection'?collection:pairs
  list.push({a,b,delta:b.score-a.score})
 }
}
function compare(list){
 const deals=Object.values(Object.groupBy(list,p=>p.a.seed))
 const n=deals.length,mean=sum(list,p=>p.delta)/list.length
 // Cluster by opening, weighting every game equally even when the
 // fresh and repeated openings have different numbers of lineups.
 const residuals=deals.map(ps=>sum(ps,p=>p.delta-mean))
 const margin=(n===16?2.131:2.04)*Math.sqrt(n/(n-1)*sum(residuals,r=>r*r))/list.length
 return {A:profile(list.map(p=>p.a)),[alternative]:profile(list.map(p=>p.b)),better:count(list,p=>p.delta>0),
  same:count(list,p=>!p.delta),worse:count(list,p=>p.delta<0),change:pct(mean),
  deals:n,interval:margin?[pct(mean-margin),pct(mean+margin)]:null}
}
assert.equal(pairs.length,192)
assert.equal(collection.length,alternative==='C'?0:64)
if(alternative==='D')for(const {flank:f,version,rank,flankGoal} of rows){
 assert.equal(!!f.ascension,rank===4)
 assert(f.reuses<=f.reloads)
 if(f.repeatGoal)assert(flankGoal&&f.reuses)
 if(version==='D')assert(f.reloads<=f.hits)
}
assert.equal(controls.length,alternative==='C'?64:0)
assert.equal(robin.length,controls.length)
for(const r of robin){
 const pair=byDeal[['repeat',r.seed,r.seat,r.team].join('/')]
 assert.equal(pair[0].rival,r.rival)
 assert.equal(pair[0].map,r.map)
}
const lineups={fresh:['Guard','Raiders','Relief','Stack'],repeat:['Guard','Relief']}
if(collection.length)lineups.collection=['Stack','Substitutes']
for(const [scope,teams] of Object.entries(lineups)){
 const games=[...pairs,...collection].filter(p=>p.a.group===scope)
 assert.deepEqual([...new Set(games.map(p=>p.a.team))].sort(),teams)
 const openings=Object.values(Object.groupBy(games,p=>p.a.seed))
 assert.equal(openings.length,16)
 for(const ps of openings){
  assert.equal(new Set(ps.map(p=>p.a.rival+'/'+p.a.map)).size,1)
  for(const team of teams){
   const both=ps.filter(p=>p.a.team===team)
   assert.deepEqual(both.map(p=>p.a.seat).sort(),[0,1])
   if(scope==='collection'){
    const base=require('./field-decks.cjs').sets.Stack
    const lineup=both[0].a.lineup
    assert.deepEqual(lineup.slice(0,2),base.slice(0,2))
    assert.equal(count(lineup,id=>!base.includes(id)),team==='Stack'?0:2)
    for(const {a,b} of both){
     assert.deepEqual(a.lineup,lineup)
     assert.deepEqual(b.lineup,lineup)
    }
   }
  }
 }
}
for(const [name,games] of Object.entries(Object.groupBy(rows,x=>[x.group,x.team,x.version].join('/')))){
 assert.equal(games.length,32,name)
 assert.equal(new Set(games.map(x=>[x.rival,x.map,x.seat].join('/'))).size,32)
 assert.equal(new Set(games.map(x=>[x.seed,x.seat].join('/'))).size,32)
}
const support=pairs.filter(p=>p.a.team!=='Raiders')
const results={all:compare(pairs),support:compare(support),supportBySample:group(support,p=>p.a.group,compare),
 lineups:group(pairs,p=>p.a.team,compare),samples:group(pairs,p=>p.a.group+' '+p.a.team,compare)}
if(alternative==='C'){
 results.controls=group(controls,x=>x.team,profile)
 results.robin=profile(robin)
}else{
 results.collection=group(collection,p=>p.a.team,compare)
 results.distinctSubstitutes=new Set(collection.filter(p=>p.a.team==='Substitutes').map(p=>p.a.lineup.join('/'))).size
}
const prior=require('./field-results.json').mulan.overall
// The older report recorded the last scorer. Count every Mulan finish
// here, even if multiple allies cross or the game continues after a tie.
for(const [now,then] of [[results.supportBySample.repeat.A,prior.original],[results.robin,prior.common]]){
 if(!now)continue
 for(const k of ['score','repeatHealing'])assert.equal(now[k],then[k])
 assert.equal(now.ascended,then.IV)
}
console.log(JSON.stringify(results,null,2))
