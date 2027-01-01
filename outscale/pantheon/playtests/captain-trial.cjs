// Run from the repo root. Output is one JSON record per duel.
const assert=require('node:assert/strict')
const c=require('../board/core.cjs')
const decks=require('../board/captain-decks.json')
const [method='lookahead',mode='captains',shard='0',shards='1']=process.argv.slice(2)
const version={live:c.rulesVersion,bases:c.baseTrialVersion,captains:c.captainRulesVersion,
 recheck:c.captainRulesVersion,tuning:c.captainRulesVersion,swap:c.captainRulesVersion,tempo:c.captainRulesVersion,screen:c.captainRulesVersion,bank:c.captainRulesVersion}[mode]
assert(version&&+shard>=0&&+shard<+shards)
const names=Object.keys(decks),ids=Object.keys(c.fighters).sort()
// Isolated sensitivity checks. These edits live only inside this process.
// No rival in this panel has Mulan or Florence as captain.
if(mode==='tuning'){
 // Keep the other second-pass rules. Restore every-turn Flank or require
 // Hold for recurring Florence care. The three opponents use neither leader.
 c.fighterKits.mulan.end=(ctx,u)=>{if(u.rank===4)u.ready=true}
 const original=c.fighterKits.nightingale.protect
 c.fighterKits.nightingale.protect=(ctx,u)=>{
  if(u.rank==null||ctx.holding(u.id)||ctx.skill(u.id))original(ctx,u)
 }
}
const slots=(v,s)=>c.deploymentCount(c.mine(v.board,s))+c.coffinSlot(v.marks,s)
const blank=()=>({orders:{},drops:[]})
function match(a,b,deal,flip,bank=false){
 const map=deal%2?'strand':'valley',seed=85107+deal
 const draft=[decks[a],decks[b]]
 let state=c.createMatch(draft,seed,map,version)
 if(flip)state.teams.reverse()
 const players=[a,b].map(deck=>({deck,cap:decks[deck][0],entry:null,rank:1,promotions:[],overflow:0,full:0,
  heals:0,blocked:0,spent:0,slots:0,activeIV:0,castIV:0,advance:0,banked:0}))
 while(state.winner===null){
  const {round,board,teams}=state
  const raw=teams.map((team,s)=>{
   const i=s^flip,p=players[i],view=c.publicView(state,s)
   if(round<=12){
    p.slots++
    if(slots(state,s)===c.deploymentLimit(version))p.full++
   }
   // A deliberate two-pass opening. Play the same captain on R3, then
   // return to normal play. The other arm can buy early teammates freely.
   if(mode==='tempo'&&!i&&round<=3){
    const p=blank()
    if(!bank&&round===1)p.drops.push({id:team.hand.find(id=>c.cards[id][1]<=2),k:c.at(s?6:0,1)})
    if(!bank&&round>1)for(const u of c.mine(board,s)){
     const step=c.legal(board,u,round).find(o=>!o.skill&&o.to===u.k+(s?-1:1)&&!o.follow)
     if(step)p.orders[u.id]=step
    }
    if(round===3)p.drops.push({id:team.captain,k:c.at(s?6:0,3)})
    return p
   }
   if(bank&&!i&&round<3)return blank()
   if(bank&&!i&&round===3)return {...blank(),drops:[{id:p.cap,k:c.freeHomes(board,s)[3]}]}
   return c.chooseLevel(method,view,'balanced',seed*43+round*2+i,draft[i],{},672)
  })
  const {next,scene}=c.resolveRound(state,raw)
  // Fast search must agree with full playback, including terrain and XP.
  assert.equal(new Set(c.units(next.board).map(u=>u.k)).size,c.units(next.board).length)
  const fast=c.exchange(state,raw.map((r,s)=>c.validate(state,s,r)),false)
  assert.deepEqual(fast.final,next.board)
  assert.deepEqual(fast.marks,next.marks)
  assert.deepEqual(fast.progress,scene.progress)
  assert.equal(fast.winner,next.winner)
  teams.forEach((t,s)=>{
   const p=players[s^flip],id=(s?'r-':'')+p.cap
   if(scene.spent[s].includes(p.cap))p.entry=round
   if(mode==='recheck'&&!(s^flip)){
    // Separate earning enough XP from getting a turn to spend it.
    p.xp=next.teams[s].xp
    p.couldAscend=!!p.couldAscend||c.promotionCost(state,s)===3&&t.energy>=3
    p.fell=!!p.fell||scene.fallen.includes(id)
   }
   p.spent+=t.energy-scene.energy[s]
   if(round<12&&next.winner===null)p.overflow+=Math.max(0,scene.energy[s]-6)
   if(round===12)p.banked=scene.energy[s]
   if(raw[s].promote){p.promotions.push(round);p.rank++}
   if(p.rank===4&&board[id]){
    p.activeIV++
    if(scene.fired.includes(id))p.castIV++
   }
   if(p.rank===4&&next.board[id]&&next.winner===null)p.advance++
   for(const u of c.mine(board,s)){
    p.heals+=scene.heals[u.id]||0
    p.blocked+=scene.blocked[u.id]||0
   }
   assert(scene.energy[s]>=0&&slots(next,s)<=c.deploymentLimit(version))
   for(const u of c.mine(next.board,s))assert(u.hp>0&&u.hp<=c.maxHearts(u))
  })
  state=next
 }
 return {mode,method,map,seed,flip,bank,round:state.round,winner:state.winner<0?-1:state.winner^flip,players}
}
let n=0
function pair(a,b,deal,bank=false){
 for(const flip of [0,1])if(n++%+shards===+shard)console.log(JSON.stringify(match(a,b,deal,flip,bank)))
}
function mulanLeads(team){
 const d=decks[team].slice(),name=team+'Mulan'
 d[d.indexOf('mulan')]=d[0]
 d[0]='mulan'
 decks[name]=d
 return name
}
if(mode==='screen'){
 // Rotate every fighter through the captain slot against the same opposition.
 for(const [j,id] of ids.entries()){
  decks[id]=[id,...decks.Vanguard.filter(t=>t!==id)].slice(0,10)
  for(let d=0;d<2;d++)pair(id,'Commons',j*2+d)
 }
}else if(mode==='recheck'){
 // Follow up the biggest captain-swap gap on fresh deals against the
 // entire field. Four deals per rival, split evenly between both maps.
 const partner=mulanLeads('Infirmary')
 let deal=1400
 for(const rival of names)if(rival!=='Infirmary')for(let i=0;i<4;i++,deal++)
  for(const team of ['Infirmary',partner])pair(team,rival,deal)
}else if(mode==='swap'||mode==='tuning'){
 // Change only the captain and the recruit who occupies their former slot.
 for(const team of ['Commons','Infirmary']){
  const partner=mulanLeads(team)
  for(let i=0;i<18;i++)for(const name of (mode==='tuning'&&team==='Commons'?[partner]:[team,partner]))
   pair(name,['Olympus','Warband','Harvest'][i%3],1200+i)
 }
}else if(mode==='tempo'){
 let eligible=0
 for(let d=800;eligible<32;d++){
  const deal=c.createMatch([decks.Olympus,decks.Commons],85107+d,'valley',version)
  if(!deal.teams[0].hand.some(id=>c.cards[id][1]<=2))continue
  for(const pass of [false,true])pair('Olympus',['Commons','Infirmary','Warband','Harvest'][eligible%4],d,pass)
  eligible++
 }
}else if(mode==='bank'){
 for(let d=0;d<24;d++)for(const pass of [false,true])pair('Olympus',['Commons','Infirmary','Warband','Harvest'][Math.floor(d/2)%4],d+500,pass)
}else{
 let deal=0
 for(const [i,a] of names.entries())for(const b of names.slice(i+1))
  for(let d=0;d<2;d++)pair(a,b,deal++)
}
