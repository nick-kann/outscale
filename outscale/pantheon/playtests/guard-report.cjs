// Check coverage before comparing teams. Each seat and replacement set
// plays the same 32 deals as the previous guard study.
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const seeds=require('./payoff-seeds.cjs')
const rivals=Object.keys(require('../board/captain-decks.json'))
const rows=process.argv.slice(2).flatMap(f=>readFileSync(f,'utf8').trim().split('\n').map(s=>JSON.parse(s)))
assert.equal(rows.length,576)
const decks={}
const metrics={Duel:['heel','guarded','cross'],Flank:['heel','guarded','cross'],
 Keelhaul:['cast'],Broadside:['cast'],Parts:['graft','both','used']}
for(const [name,keys] of Object.entries(metrics)){
 const scores=decks[name]={}
 const games=rows.filter(r=>r.name===name)
 for(const [i,seed] of seeds.entries())for(const seat of [0,1])for(const missing of name==='Flank'?[0]:[0,4]){
  const matches=games.filter(r=>r.seed===seed&&r.seat===seat&&r.missing===missing)
  assert.equal(matches.length,1)
  const [r]=matches
  assert.equal(r.old,false)
  assert.equal(r.rival,name==='Flank'?'Flankers':rivals[i%8])
  assert([0,.5,1].includes(r.score))
  if(name==='Duel'||name==='Flank')assert.equal(r.cast,0)
 }
 function total(group){
  const sum=key=>group.reduce((n,r)=>n+r[key],0)
  const result={games:group.length,score:+(100*sum('score')/group.length).toFixed(1)}
  for(const key of keys)result[key]=sum(key)
  return result
 }
 scores.all=total(games)
 scores.full=total(games.filter(r=>!r.missing))
 if(name!=='Flank')scores.four=total(games.filter(r=>r.missing))
}
console.log(JSON.stringify({games:rows.length,decks},null,2))
