// Verify complete groups, summarize how often the trick actually occurred
// and compare scores against the full list on the exact same opening.
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {Common}=require('../board/rarities.json')
const {Duel,Trojan,Keelhaul}=require('../board/trick-decks.json')
const decks={...require('../board/collection-decks.json'),Duel,Trojan,Keelhaul}
const rivals=Object.keys(require('../board/captain-decks.json'))
const rows=process.argv.slice(2).flatMap(f=>readFileSync(f,'utf8').trim().split('\n').map(s=>JSON.parse(s)))
const level='lookahead',seeds=require('./collection-seeds.cjs'),deals=seeds.length
const result={level,games:rows.length,decks:{}}
assert.equal(rows.length,deals*6*Object.keys(decks).length)
const metrics={Highway:['laid','ride','enemyRide'],Parts:['grafted','both'],Monte:['split','popped'],Coffin:['placed','pending','returned','broken'],Duel:['guard','heel'],Trojan:['cast'],Keelhaul:['cast']}
for(const [name,base] of Object.entries(decks)){
 const groups=result.decks[name]={}
 for(let d=0;d<deals;d++)for(const seat of [0,1]){
  const group=rows.filter(r=>r.name===name&&r.seed===seeds[d]&&r.seat===seat).sort((a,b)=>a.missing.length-b.missing.length)
  assert.deepEqual(group.map(r=>r.missing.length),[0,1,4])
  for(const r of group){
   assert.equal(r.level,level)
   assert.equal(r.map,d%16<8?'valley':'strand')
   assert.equal(r.rival,rivals[d%8])
   const n=r.missing.length
   assert.equal(r.added.length,n)
   if(n)assert.equal(r.missing[0],base[1])
   if(n===4)assert.deepEqual(r.missing,[base[1],base[2],base[3+d%7],base[3+(d+3)%7]])
   assert.equal(new Set([...base,...r.added]).size,10+n)
   assert(r.added.every(k=>Common.includes(k)))
   const row=groups[n===0?'full':n===1?'one':'four']??={games:0,score:0,first:0,spread:0,better:0,worse:0}
   row.games++
   row.score+=r.score
   row[d<16?'first':'spread']+=r.score
   if(r.score>group[0].score)row.better++
   if(r.score<group[0].score)row.worse++
   for(const k of ['fielded',...metrics[name]])row[k]=(row[k]||0)+r[k]
  }
 }
 for(const [key,row] of Object.entries(groups)){
  for(const field of ['score','first','spread'])row[field]=+(row[field]*(field==='score'?100:200)/row.games).toFixed(1)
  const lists=rows.filter(r=>r.name===name&&r.missing.length===({full:0,one:1,four:4})[key])
  row.collections=new Set(lists.map(r=>r.missing.map((id,i)=>id+'-'+r.added[i]).join())).size
 }
}
console.log(JSON.stringify(result,null,2))
