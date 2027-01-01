// Check paired deals, both seats, both maps and rival coverage before scoring.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const rows=process.argv.slice(2).flatMap(f=>fs.readFileSync(f,'utf8').trim().split('\n').map(s=>JSON.parse(s)))
const unique=xs=>[...new Set(xs)].sort()
const count=(xs,f)=>xs.filter(f).length
const sum=(xs,f)=>xs.reduce((a,x)=>a+f(x),0)
const pct=(xs,f)=>+(100*sum(xs,f)/xs.length).toFixed(1)
const score=u=>u.score
function median(xs){
 xs=xs.filter(Boolean).sort((a,b)=>a-b)
 return xs.length?(xs[(xs.length-1)>>1]+xs[xs.length>>1])/2:null
}
function changes(xs,base,field){
 const delta=xs.map(u=>u.score-base.get(field(u)).score)
 return {better:count(delta,x=>x>0),same:count(delta,x=>!x),worse:count(delta,x=>x<0)}
}
const key=u=>[u.id,u.name??u.list,u.method,u.rival,u.map,u.seed,u.seat].join('/')
function paired(xs,labels,field,n){
 const groups={}
 for(const label of labels){
  const list=xs.filter(u=>u[field]===label)
  assert.equal(list.length,n,label)
  const group=groups[label]=new Map(list.map(u=>[key(u),u]))
  assert.equal(group.size,n)
  for(const u of list){
   assert([0,.5,1].includes(u.score)&&[0,1].includes(u.seat))
   assert(group.has(key({...u,seat:1-u.seat})))
   const control=groups[labels[0]].get(key(u))
   assert(control)
   assert.equal(control.deal,u.deal)
   assert.equal(control.other,u.other)
  }
 }
 return groups
}
const result={}
const commanders=rows.filter(u=>u.native==='Commander'&&['Commander','pair','all'].includes(u.rule))
const limits=['Commander','pair','all']
const reference=paired(commanders,limits,'rule',128)
result.commanders={}
for(const rule of limits){
 const xs=commanders.filter(u=>u.rule===rule)
 assert.equal(unique(xs.map(u=>u.id)).length,8)
 assert.equal(count(xs,u=>u.method==='lookahead'),32)
 result.commanders[rule]={
  games:xs.length,points:sum(xs,score),score:pct(xs,score),
  third:count(xs,u=>u.xp[2]),III:count(xs,u=>u.up[1]),IV:count(xs,u=>u.up[2]),
  medianIV:median(xs.map(u=>u.up[2])),burst:count(xs,u=>u.xp[0]&&u.xp[0]===u.xp[2]),
  vsCurrent:changes(xs,reference.Commander,key),vsPair:changes(xs,reference.pair,key),
  differentIVRoundFromPair:count(xs,u=>u.up[2]!==reference.pair.get(key(u)).up[2])
 }
}
const settings=['lead','swap','all','grant','wait']
const duels=rows.filter(u=>u.mode)
assert.equal(duels.length,1280)
const {lead}=paired(duels,settings,'mode',256)
const rivals=Object.keys(require('../board/captain-decks.json')).sort()
function summarize(xs){
 const n=xs.length
 const stats={games:n,points:sum(xs,score),score:pct(xs,score),vsLead:changes(xs,lead,key),
  fielded:count(xs,u=>u.entry),firstRound:count(xs,u=>u.entry===1),
  fell:count(xs,u=>u.fallen),medianTurns:median(xs.map(u=>u.turns)),
  third:count(xs,u=>u.third),III:count(xs,u=>u.awake),IV:count(xs,u=>u.ascend),
  medianIV:median(xs.map(u=>u.ascend)),laterTurn:count(xs,u=>u.afterIV),
  usedSkill:count(xs,u=>u.cast),repeat:count(xs,u=>u.cast>=2),
  threeAtOnce:count(xs,u=>u.burst)}
 if(xs[0].id==='monster'){
  stats.grafted=count(xs,u=>u.parts)
  stats.both=count(xs,u=>u.parts===2)
  stats.turnWithBoth=count(xs,u=>u.afterBoth)
  stats.hitWithBoth=count(xs,u=>u.hitAfterBoth)
 }else{
  stats.healed=count(xs,u=>u.heals)
  stats.hp=sum(xs,u=>u.heals)
  stats.fellWithoutHealing=count(xs,u=>u.fallen&&!u.heals)
 }
 return stats
}
const table=xs=>Object.fromEntries(settings.map(mode=>[mode,summarize(xs.filter(u=>u.mode===mode))]))
for(const id of ['monster','mermaid']){
 const xs=duels.filter(u=>u.id===id)
 const names=unique(xs.map(u=>u.name))
 assert.equal(names.length,4)
 const normal=xs.filter(u=>u.method==='tactics'),hard=xs.filter(u=>u.method==='lookahead')
 const decks={}
 for(const name of names){
  const group=xs.filter(u=>u.name===name)
  const games=group.filter(u=>u.mode==='lead')
  assert.equal(games.length,32)
  assert.equal(unique(group.map(u=>u.other)).length,1)
  for(const method of ['tactics','lookahead']){
   const deals=games.filter(u=>u.method===method&&u.seat===0)
   assert.deepEqual(deals.map(u=>u.rival).sort(),rivals)
   assert.equal(count(deals,u=>u.map==='valley'),4)
  }
  for(const rival of rivals)assert.equal(unique(games.filter(u=>u.rival===rival).map(u=>u.map)).length,2)
  // Compact per-deck rows are [team points, captain IV, games with a graft or heal].
  const detail=group=>[sum(group,score),count(group,u=>u.ascend),count(group,u=>u.parts||u.heals)]
  decks[name]={other:games[0].other,...Object.fromEntries(settings.map(mode=>[mode,detail(group.filter(u=>u.mode===mode))]))}
 }
 result[id]={overall:table(xs),normal:table(normal),hard:table(hard),decks}
}
console.log(JSON.stringify(result,null,2))
