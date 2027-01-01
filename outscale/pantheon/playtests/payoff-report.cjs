// Every row is paired by deal, opposing captain, collection gap and seat.
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const seeds=require('./payoff-seeds.cjs')
const rivals=Object.keys(require('../board/captain-decks.json'))
const rows=process.argv.slice(2).flatMap(f=>readFileSync(f,'utf8').trim().split('\n').map(s=>JSON.parse(s)))
const metrics={Duel:['guarded','special','open','tries','heel'],Highway:['ride','rivalRide','iceShield'],
 Monte:['split','popped','tricked'],Parts:['anyGrave','validGrave','near','enemyNear','graft','both','used','looted']}
metrics.Flank=metrics.Duel
const result={games:rows.length,decks:{}}
assert.equal(rows.length,1152)
for(const [name,stats] of Object.entries(metrics)){
 const deck=result.decks[name]={}
 for(const old of [true,false]){
  const totals=deck[old?'before':'after']={games:0,score:0,full:0,four:0,repeat:0,fresh:0}
  if(!old)Object.assign(totals,{better:0,worse:0})
  for(const [i,seed] of seeds.entries())for(const missing of name==='Flank'?[0]:[0,4])for(const seat of [0,1]){
   const pair=rows.filter(r=>r.seed===seed&&r.name===name&&r.seat===seat&&r.missing===missing)
   assert.equal(pair.length,2)
   const r=pair.find(row=>row.old===old)
   assert.equal(r.rival,name==='Flank'?'Flankers':rivals[i%8])
   assert([0,.5,1].includes(r.score))
   if(!old){
    const prior=pair.find(row=>row.old)
    if(prior.score<r.score)totals.better++
    if(prior.score>r.score)totals.worse++
   }
   totals.games++
   totals.score+=r.score
   totals[missing?'four':'full']+=r.score
   totals[i<16?'repeat':'fresh']+=r.score
   for(const k of ['fielded','active','third','fourth','cross',...stats]){
    const v=old&&k==='looted'?0:r[k]
    assert(Number.isInteger(v)&&v>=0,k)
    totals[k]=(totals[k]||0)+v
   }
  }
  if(name==='Flank')delete totals.four
  for(const k of ['score','full','four','repeat','fresh'])if(k in totals){
   const n=k==='score'||name==='Flank'&&k==='full'?totals.games:totals.games/2
   totals[k]=+(totals[k]*100/n).toFixed(1)
  }
 }
}
console.log(JSON.stringify(result,null,2))
