// Optional argument points to a baseline board directory.
const fs=require('node:fs'),path=require('node:path')
const c=require('../core.cjs')
const lab=require('../lab/positions.json')
const ids=Object.keys(c.fighters)
const crowded=Array.from({length:36},(_,i)=>{
 const deck=Array.from({length:20},(_,j)=>ids[(i*5+j*19)%90])
 const decks=[deck.slice(0,10),deck.slice(10)]
 const s=c.createMatch(decks,i)
 s.round=7
 for(const [side,d] of decks.entries()){
  Object.assign(s.teams[side],{played:d.slice(0,5),hand:d.slice(5),energy:7,pile:[]})
  for(const [j,id] of d.slice(0,5).entries()){
   const u=c.spawn(id,c.at(side?4+j%2:2-j%2,j+1),!!side)
   s.board[u.id]=u
  }
 }
 return {view:c.publicView(s,i%2),deck:decks[i%2],profile:['build','rush','defense'][i%3],seed:98000+i}
})
fs.writeFileSync('dist/crowded.json',JSON.stringify(crowded))
function bench(name,core,positions){
 const run=f=>core.chooseLevel('mcts',f.view,f.profile,f.seed,f.deck,null,672)
 for(const f of positions.slice(0,6))run(f)
 const times=[],begin=process.cpuUsage()
 for(let i=0;i<72;i++){
  const start=performance.now()
  run(positions[(i*17)%positions.length])
  times.push(performance.now()-start)
 }
 const elapsed=process.cpuUsage(begin)
 times.sort((a,b)=>a-b)
 console.log({name,cpu:(elapsed.user+elapsed.system)/72000,median:times[36],p95:times[68]})
}
if(process.argv[2])bench('baseline',require(path.resolve(process.argv[2],'core.cjs')),lab)
bench('updated',c,lab)
bench('crowded',c,crowded)
