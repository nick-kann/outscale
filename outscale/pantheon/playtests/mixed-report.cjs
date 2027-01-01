// Usage and exact file layout in mixed.md. No dependencies outside Node.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const c=require('../board/core.cjs')
const tiers=require('../board/rarities.json')
const [before,after]=process.argv.slice(2)
const key=g=>[g.role,g.id,g.seed,g.rival,g.map,g.flip].join('/')
function load(dir,mode,count){
 const xs=fs.readdirSync(dir).filter(f=>f===mode||f.startsWith(mode+'-'))
  .flatMap(f=>fs.readFileSync(path.join(dir,f),'utf8').trim().split('\n').map(line=>JSON.parse(line)))
 assert.equal(xs.length,count,mode)
 assert.equal(new Set(xs.map(key)).size,count,mode)
 assert(xs.every(x=>x.version===(dir===before?'pantheon-captains-2':c.captainRulesVersion)))
 return xs
}
const mixed=load(before,'mixed',1824),updates=load(after,'revised',384)
const revised=[...new Set(updates.map(g=>g.id))].sort()
assert.equal(revised.length,12)
const current=[...mixed.filter(g=>!revised.includes(g.id)),...updates]
const teams=load(before,'teams',224),newTeams=load(after,'teams',224)
const hard=load(before,'hard',192),newHard=load(after,'hard',192)
const florence=load(before,'florence',56),newFlorence=load(after,'florence',56)
const fresh=load(after,'fresh',336)
const oldStack=load(before,'stack',56),control=load(after,'stack',112)
const stack=fresh.filter(g=>g.role==='Stack')
const deal=g=>[g.seed,g.rival,g.map,g.flip].join('/')
for(const role of ['Robin','Split']){
 const matches=control.filter(g=>g.role===role)
 assert.deepEqual(matches.map(deal).sort(),stack.map(deal).sort())
}
for(const [a,b] of [[oldStack,stack],[mixed,current],[teams,newTeams],[hard,newHard],[florence,newFlorence]])
 assert.deepEqual(a.map(key).sort(),b.map(key).sort())
function group(xs,fn,reduce){
 const groups=Object.groupBy(xs,fn)
 return Object.fromEntries(Object.keys(groups).sort().map(k=>[k,reduce(groups[k])]))
}
const sum=(xs,f)=>xs.reduce((t,g)=>t+Number(f(g)),0)
const pct=(xs,f)=>Math.round(sum(xs,f)*10000/xs.length)/100
function basics(xs){
 return {games:xs.length,score:pct(xs,g=>g.score),fielded:sum(xs,g=>g.entry>0)}
}
function captain(xs){
 return {...basics(xs),IV:sum(xs,g=>g.rank===4),fell:sum(xs,g=>g.fell),cast:sum(xs,g=>g.casts>0)}
}
function team(xs){
 const lengths=xs.map(g=>g.round).sort((a,b)=>a-b)
 return {...captain(xs),wins:sum(xs,g=>g.score===1),winsWithCaptainCrossing:sum(xs,g=>g.score===1&&g.crossed),
  healing:sum(xs,g=>g.teamHeal),blocked:sum(xs,g=>g.blocked),
  draws:sum(xs,g=>g.score===.5),limit:sum(xs,g=>g.round===20),
  median:(lengths[xs.length/2-1]+lengths[xs.length/2])/2}
}
function roles(xs){
 return group(xs,g=>g.role,g=>g[0].role==='ally'?basics(g):captain(g))
}
const rarity=g=>tiers.Common.includes(g.id)?'Common':'Comparison'
function field(xs){
 return group(xs,rarity,gs=>({...roles(gs),byCost:group(gs,g=>c.cards[g.id][1],roles)}))
}
function effects(xs){
 const events=xs.flatMap(g=>Object.entries(g.recurring).map(([id,v])=>({id,...v})))
 return group(events,e=>e.id,gs=>({games:gs.length,healing:sum(gs,g=>g.heal),shields:sum(gs,g=>g.shield)}))
}
const total=mixed.length+updates.length+teams.length+newTeams.length+hard.length+newHard.length+florence.length+newFlorence.length+fresh.length+oldStack.length+control.length
const report={total,revised,previous:field(mixed),current:field(current),
 fighters:group(current,g=>g.id,gs=>({cost:c.cards[gs[0].id][1],...roles(gs)})),
 revisedBefore:group(mixed.filter(g=>revised.includes(g.id)),g=>g.id,roles),
 hard:{before:captain(hard),after:captain(newHard),byCaptain:group(newHard,g=>g.id,gs=>({
  before:captain(hard.filter(g=>g.id===gs[0].id)),after:captain(gs)}))},
 florence:{before:team(florence),after:team(newFlorence)},
 teams:{before:group(teams,g=>g.role,team),after:group(newTeams,g=>g.role,team),fresh:group(fresh,g=>g.role,team)},
 stack:{previous:team(oldStack),controls:group(control,g=>g.role,team),byRival:group(stack,g=>g.rival,team)},
 recurring:group(fresh,g=>g.role,effects)}
for(const id of tiers.Common){
 const stats=report.fighters[id]
 assert.equal(stats.ally.games,16)
 assert.equal(stats.captain.games,16)
}
console.log(JSON.stringify(report,null,2))
