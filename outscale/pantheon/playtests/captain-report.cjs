// Read one or more captain-trial.cjs outputs, with all shards represented.
const {readFileSync}=require('node:fs')
const c=require('../board/core.cjs')
const tiers=require('../board/rarities.json')
const rows=process.argv.slice(2).flatMap(file=>readFileSync(file,'utf8').trim().split('\n').map(line=>JSON.parse(line)))
const keys=new Set(rows.map(r=>[r.method,r.mode,r.seed,r.flip,r.bank,...r.players.map(p=>p.deck)].join('/')))
if(keys.size!==rows.length)throw Error('Duplicate duel. Include each shard once.')
const total=(xs,f)=>xs.reduce((n,x)=>n+Number(f(x)),0)
const round=x=>Math.round(100*x)/100
const mean=(xs,f)=>xs.length?round(total(xs,f)/xs.length):null
const pct=(xs,f)=>mean(xs,x=>100*f(x))
function median(xs){
 if(!xs.length)return null
 xs.sort((a,b)=>a-b)
 return (xs[Math.floor(xs.length/2)]+xs[Math.floor((xs.length-1)/2)])/2
}
function group(xs,key,summary){
 return Object.fromEntries([...new Set(xs.map(key))].sort().map(k=>[k,summary(xs.filter(x=>key(x)===k))]))
}
function teamStats(ps){
 const full=ps.filter(p=>p.rank===4)
 return {n:ps.length,score:pct(ps,p=>p.score),entry:pct(ps,p=>p.entry!==null),
  overflow:mean(ps,p=>p.overflow),full:pct(ps,p=>p.full/p.slots),heals:mean(ps,p=>p.heals),blocked:mean(ps,p=>p.blocked),
  ...(ps[0].xp==null?{}:{earnedThree:total(ps,p=>p.xp===3),couldAscend:total(ps,p=>p.couldAscend),fell:total(ps,p=>p.fell)}),
  II:pct(ps,p=>p.rank>=2),III:pct(ps,p=>p.rank>=3),IV:pct(ps,p=>p.rank===4),
  atIII:median(ps.filter(p=>p.rank>=3).map(p=>p.promotions[1])),atIV:median(full.map(p=>p.promotions[2])),
  roundsIV:median(full.map(p=>p.activeIV)),anotherTurn:pct(full,p=>p.advance>0),castIV:pct(full,p=>p.castIV>0)}
}
const result=group(rows,r=>r.method+'-'+r.mode+(['bank','tempo'].includes(r.mode)?(r.bank?'-pass':r.mode==='tempo'?'-cheap':'-free'):''),xs=>{
 const plays=xs.flatMap(r=>r.players.map((p,i)=>({...p,score:r.winner===-1?.5:Number(i===r.winner)})))
 const screen=xs[0].mode==='screen'
 const ps=screen||['tempo','bank','swap','tuning','recheck'].includes(xs[0].mode)?plays.filter((p,i)=>i%2===0):plays
 const decks=group(ps,p=>p.deck,teamStats)
 return {games:xs.length,median:median(xs.map(r=>r.round)),draws:total(xs,r=>r.winner===-1),
  atLimit:total(xs,r=>r.round===20),left:pct(xs,r=>r.winner===-1?.5:r.winner===r.flip),
  players:teamStats(ps),...(screen?{
    classes:group(ps,p=>c.fighterKits[p.cap].class,teamStats),
    rarities:group(ps,p=>Object.keys(tiers).find(t=>tiers[t].includes(p.cap)),teamStats),
    neverEntered:Object.keys(decks).filter(d=>!decks[d].entry),
    reachedIV:Object.keys(decks).filter(d=>decks[d].IV).length
   }:{decks})}
})
console.log(JSON.stringify(result,null,2))
