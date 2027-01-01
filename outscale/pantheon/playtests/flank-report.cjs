// Check that both rule sets saw the same deal, deck, seat and rival.
const assert=require('node:assert/strict')
const read=f=>require('node:fs').readFileSync(f,'utf8').trim().split('\n').map(s=>JSON.parse(s))
const groups={},pairs=new Map()
for(const {wide,name,seed,rival,map,seat,...stats} of process.argv.slice(2).flatMap(read)){
 const key=[name,seed,rival,map,seat].join()
 const seen=pairs.get(key)||new Set()
 assert(!seen.has(wide),key)
 pairs.set(key,seen.add(wide))
 const group=(rival==='Flankers'?'flankers':'pool')+(wide?'Wide':'Single')
 const row=groups[group]??={games:0,active:0,exposed:0,decks:{}}
 const deck=row.decks[name]??={games:0,active:0,exposed:0,kills:0,score:0}
 for(const r of [row,deck]){
  r.games++
  if(stats.turns)r.active++
  if(stats.open)r.exposed++
 }
 deck.kills+=stats.kills
 deck.score+=stats.score
 for(const [k,v] of Object.entries(stats))row[k]=(row[k]||0)+v
}
assert.equal(pairs.size,320)
for(const s of pairs.values())assert.equal(s.size,2)
for(const group of Object.values(groups))for(const row of [group,...Object.values(group.decks)])
 row.score=+(100*row.score/row.games).toFixed(1)
console.log(JSON.stringify(groups,null,2))
