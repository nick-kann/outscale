// Each test lineup faces the same deals under all three XP triggers.
// Scores count a draw as half a win. Report only the side under study.
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const audit=process.argv[2]==='audit'
const games=process.argv.slice(audit?3:2).flatMap(path=>readFileSync(path,'utf8').trim().split('\n').map(s=>JSON.parse(s)))
const roles=['Commander','Warrior','Conqueror']
const key=u=>[u.method,u.id,u.list,u.rival,u.map,u.seed,u.seat].join('/')
const rows=new Map()
for(const u of games){
 assert([0,.5,1].includes(u.score))
 assert([0,1].includes(u.seat)&&[0,1].includes(u.list))
 assert(roles.includes(u.native))
 assert(u.rule==='pair'?u.native==='Commander':roles.includes(u.rule))
 const k=key(u)
 if(!rows.has(k))rows.set(k,{})
 const row=rows.get(k)
 assert(!row[u.rule],k)
 row[u.rule]=u
}
if(audit){
 assert.equal(rows.size,35)
 assert.equal(games.length,35)
 assert(games.every(u=>u.native==='Commander'&&u.rule==='Commander'&&u.xp[1]&&!u.xp[2]))
 const captains=[...new Set(games.map(u=>u.id))].sort()
 const byCaptain=Object.fromEntries(captains.map(id=>[id,stalls(games.filter(u=>u.id===id))]))
 console.log(JSON.stringify({all:stalls(games),byCaptain},null,2))
 return
}
assert.equal(rows.size,384)
assert.equal(games.length,1280)
for(const row of rows.values()){
 const u=row.Commander
 for(const rule of roles)assert.equal(row[rule].native,u.native)
 if(u.native==='Commander')assert.equal(row.pair.native,u.native)
 const reverse=rows.get(key({...u,seat:1-u.seat}))
 assert(reverse)
}
const ids=xs=>[...new Set(xs.map(u=>u.id))].sort()
for(const role of roles){
 const group=games.filter(u=>u.native===role&&u.rule===role)
 assert.equal(ids(group).length,8)
 for(const id of ids(group))for(const list of [0,1]){
  const ps=group.filter(u=>u.id===id&&u.list===list)
  assert.equal(ps.length,8)
  assert.equal(ps.filter(u=>u.method==='tactics').length,6)
  assert.equal(ps.filter(u=>u.method==='lookahead').length,2)
  assert.equal(new Set(ps.map(u=>u.map)).size,2)
  assert.equal(new Set(ps.filter(u=>u.method==='tactics').map(u=>u.rival)).size,3)
 }
}
function count(xs,f){return xs.filter(f).length}
const total=(xs,f)=>xs.reduce((n,u)=>n+f(u),0)
const pct=(n,d)=>+(100*n/d).toFixed(1)
function median(xs){
 xs=xs.filter(Boolean).sort((a,b)=>a-b)
 return xs.length?(xs[(xs.length-1)>>1]+xs[xs.length>>1])/2:null
}
function summary(xs){
 const n=xs.length
 return {games:n,points:total(xs,u=>u.score),score:pct(total(xs,u=>u.score),n),
  entered:count(xs,u=>u.entry),xp:[0,1,2].map(i=>count(xs,u=>u.xp[i])),
  promotions:[0,1,2].map(i=>count(xs,u=>u.up[i])),
  medianXP:[0,1,2].map(i=>median(xs.map(u=>u.xp[i]))),
  medianPurchase:[0,1,2].map(i=>median(xs.map(u=>u.up[i]))),
  III:pct(count(xs,u=>u.up[1]),n),IV:pct(count(xs,u=>u.up[2]),n),
  byRound7:count(xs,u=>u.up[2]&&u.up[2]<=7),laterTurn:count(xs,u=>u.afterIV)}
}
function stalls(xs){
 const ps=xs.filter(u=>u.xp[1]&&!u.xp[2])
 const opportunities=ps.filter(u=>u.turnsAtTwo)
 return {stalled:ps.length,
  matchEnded:count(ps,u=>u.round===u.xp[1]),
  captainLeft:count(ps,u=>u.round>u.xp[1]&&!u.turnsAtTwo),
  hadSkill:count(opportunities,u=>u.options),
  readyOnly:count(opportunities,u=>u.ready&&!u.options),
  noReady:count(opportunities,u=>!u.ready),
  severalTurns:count(ps,u=>u.turnsAtTwo>=2),
  leftBeforeEnd:count(ps,u=>u.exit>=u.xp[1]&&u.exit<u.round),
  earlySpends:count(ps,u=>u.inactiveSpends),multipleSpends:count(ps,u=>u.extraSpends),
  won:count(ps,u=>u.score===1)}
}
function compare(xs,rule){
 const diffs=xs.map(u=>rows.get(key(u))[rule].score-u.score)
 const delta=id=>total(xs.filter(u=>u.id===id),u=>rows.get(key(u))[rule].score-u.score)
 const byCaptain=ids(xs).map(delta)
 const changes=ds=>({improved:count(ds,x=>x>0),unchanged:count(ds,x=>x===0),declined:count(ds,x=>x<0)})
 return {games:changes(diffs),points:total(diffs,d=>d),captains:changes(byCaptain)}
}
function section(xs){
 const out={byTrigger:{},native:{},vsCommander:{}}
 for(const rule of roles){
  out.byTrigger[rule]=summary(xs.filter(u=>u.rule===rule))
  out.native[rule]=summary(xs.filter(u=>u.rule===rule&&u.native===rule))
  if(rule!=='Commander')out.vsCommander[rule]=compare(xs.filter(u=>u.rule==='Commander'),rule)
 }
 const commanders=xs.filter(u=>u.native==='Commander'&&u.rule==='Commander')
 out.stalls=stalls(commanders)
 out.pair=summary(xs.filter(u=>u.rule==='pair'))
 out.pairChange=compare(commanders,'pair')
 return out
}
const result={games:games.length,all:section(games),normal:section(games.filter(u=>u.method==='tactics')),
 hard:section(games.filter(u=>u.method==='lookahead')),byNative:{},captains:{}}
for(const role of roles){
 const xs=games.filter(u=>u.native===role)
 result.byNative[role]=Object.fromEntries(roles.map(r=>[r,summary(xs.filter(u=>u.rule===r))]))
}
for(const id of ids(games)){
 const xs=games.filter(u=>u.id===id)
 const role=xs[0].native,base=xs.filter(u=>u.rule===role)
 const tally=ps=>[total(ps,u=>u.score),count(ps,u=>u.xp[2]),count(ps,u=>u.up[2])]
 result.captains[id]={role,first:tally(base.filter(u=>u.list===0)),second:tally(base.filter(u=>u.list===1)),
  ...Object.fromEntries([...roles,'pair'].filter(r=>r!=='pair'||role==='Commander').map(r=>[r,tally(xs.filter(u=>u.rule===r))]))}
}
console.log(JSON.stringify(result,null,2))
