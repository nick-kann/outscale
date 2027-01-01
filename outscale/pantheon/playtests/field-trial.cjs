// Each opening deal is played from both seats, with the bot seed following
// the deck. Report only authoritative game outcomes and public replay events.
const assert=require('node:assert/strict')
const c=require('../board/core.cjs')
const {decks,sets}=require('./field-decks.cjs')
const [mode,shard=0,count=1]=process.argv.slice(2)
assert.equal(c.captainRulesVersion,'pantheon-captains-12')
assert(Number.isInteger(+shard)&&Number.isInteger(+count)&&+shard>=0&&+shard<+count)
const roster=mode==='roster'||mode==='xp'
const method=roster||mode==='leaders'?'tactics':'lookahead'
// Replay the first deal on each map changing one captain's XP only.
// Mirror the alternative in the search as well as the recorded exchange.
const probe={}
function diagnostic(){
 const role='const role=fighterKits[t.captain].class',gain='xp=Math.min(fielded?3:1,xp+gain)'
 for(const token of [role,gain])assert.equal(c.source.split(token).length,2)
 const src=c.source.replace(role,"const role=t.captain===probe.id?probe.role:fighterKits[t.captain].class")
  .replace(gain,"if(t.captain===probe.id&&role==='Commander')gain=Math.min(1,gain)\n    "+gain)
 return Function('probe',src+'\nreturn {chooseLevel,resolveRound}')(probe)
}
const engine=mode==='xp'?diagnostic():c
const ids=Object.keys(decks)
const presets=Object.keys(sets)
// Selected after the roster screen. Hold both candidates in the opening
// hand with the same order so only the captain designation changes.
const leadership=mode==='leaders'||mode==='mulan'
const leaders={Guard:'robin',Relief:'robin',buddha:'leonidas',odin:'hook',ra:'aladdin',reaper:'david',wukong:'tinker',zeus:'mulan',
 gingerbread:'aladdin',leonardo:'robin',nightingale:'tin',tesla:'piper'}
function play(keys,variant,seed,map,flip){
 const draft=keys.map((k,i)=>{
  if(mode==='leaders'&&i===0)return decks[k][0]
  if(roster)return decks[k][Number(mode==='roster'&&i===variant)]
  return sets[k]
 })
 if(mode==='xp'){
  probe.id=keys[variant]
  const orig=c.fighterKits[probe.id].class
  probe.role={Warrior:'Conqueror',Conqueror:'Warrior',Commander:'Commander'}[orig]
 }
 let st=c.createMatch(draft,seed,map,c.captainRulesVersion)
 if(leadership){
  const alt=leaders[keys[0]],team=st.teams[0]
  assert(team.hand.includes(alt))
  if(variant)team.captain=alt
 }
 if(flip)st.teams.reverse()
 const p=keys.map((key,i)=>({id:st.teams[i^flip].captain,team:key,role:c.fighterKits[st.teams[i^flip].captain].class,up:[0,0,0],entry:0,
  recruited:0,overflow:0,full:0,burst:0,afterIV:0,heal:0,healRounds:0,blocked:0,short:0}))
 while(st.winner===null){
  const {round,board,teams}=st
  const plans=teams.map((_,i)=>engine.chooseLevel(method,c.publicView(st,i),'balanced',seed*43+round*2+(i^flip),draft[i^flip],{},672))
  const {next,scene}=engine.resolveRound(st,plans)
  for(const [s,t] of teams.entries()){
   const r=p[s^flip],u=next.teams[s],side=c.mine(next.board,s)
   const active=c.mine(board,s).some(v=>c.baseId(v.id)===r.id)
   const slots=c.deploymentCount(side)+c.coffinSlot(next.marks,s)
   assert(slots<=6&&u.energy>=0&&u.energy<=9)
   assert(u.rank===t.rank+Number(!!plans[s].promote))
   const gain=u.xp-t.xp
   assert(gain>=0&&u.xp<=3)
   if(gain>1){
    assert(active&&r.role==='Commander')
    r.burst++
   }
   if(u.rank>t.rank)r.up[t.rank-1]=round
   if(t.rank===4&&active)r.afterIV++
   if(c.promotionCost(st,s)>t.energy)r.short++
   if(scene.spent[s].includes(r.id))r.entry=round
   if(scene.spent[s].length&&r.recruited===0)r.first=round
   r.recruited+=scene.spent[s].length
   if(slots===6)r.full=1
   if(next.winner===null&&round<12)r.overflow+=Math.max(0,scene.energy[s]-6)
   const own=id=>Number(id.startsWith('r-'))===s
   const healing=scene.events.filter(e=>e.phase==='support'&&own(e.id)&&e.target!==e.id&&e.heal)
   if(healing.length)r.healRounds++
   for(const e of healing)r.heal+=e.heal
   for(const [id,n] of Object.entries(scene.blocked))if(own(id))r.blocked+=n
   for(const e of scene.events){
    if(e.heel&&own(e.target))r.heel=1
    if(e.phase==='score'&&own(e.id))r.cross=c.baseId(e.id)
    if(e.phase==='arrival'&&e.method==='horse'&&own(e.id))r.passenger=c.baseId(e.id)
   }
  }
  st=next
 }
 const winner=st.winner<0?-1:st.winner^flip
 console.log(JSON.stringify({mode,variant,seed,map,flip,rounds:st.round,winner,p}))
}
const random=c.randomStream(9427611)
let index=0
function fixture(a,b,map){
 const seed=Math.floor(random()*4294967296)
 for(const variant of mode==='roster'?[-1,0,1]:mode==='xp'?[0,1]:[-1])for(const flip of [0,1]){
  if(index++%count===+shard)play([a,b],variant,seed,map,flip)
 }
}
// An even field gets a different opposing captain every round. Keep maps
// balanced for each deck. No variant ever replaces both players' cards.
if(roster||mode==='presets'){
 const pool=roster?ids:presets
 assert.equal(pool.length%2,0)
 for(let i=pool.length-1;i>0;i--){
  const j=Math.floor(random()*(i+1))
  ;[pool[i],pool[j]]=[pool[j],pool[i]]
 }
 for(let n=0;n<(mode==='xp'?2:mode==='roster'?6:8);n++){
  for(let i=0;i<pool.length/2;i++)fixture(pool[i],pool[pool.length-1-i],n%2?'strand':'valley')
  pool.splice(1,0,pool.pop())
 }
}else if(mode==='stress'){
 // Fresh deals for deliberate counters and alternate leaders.
 for(const [a,b] of [['Stack','Pins'],['Stack','Hunters'],['Duel','Flankers'],['Trojan','Pins'],
  ['Crossfire','Warband'],['Undercurrent','Warband'],['Infirmary','Hunters'],['Commons','Olympus']]){
  for(let n=0;n<8;n++)fixture(a,b,n%2?'strand':'valley')
 }
}else if(mode==='leaders'){
 const next=c.randomStream(174441)
 for(const [id,alt] of Object.entries(leaders)){
  if(!decks[id])continue
  assert(decks[id][0].includes(alt))
  for(const [j,rival] of Object.keys(require('../board/captain-decks.json')).entries()){
   const map=j%2?'strand':'valley'
   let seed
   do seed=Math.floor(next()*4294967296)
   while(!c.createMatch([decks[id][0],sets[rival]],seed,map,c.captainRulesVersion).teams[0].hand.includes(alt))
   for(const variant of [0,1])for(const flip of [0,1]){
    if(index++%count===+shard)play([id,rival],variant,seed,map,flip)
   }
  }
 }
}else if(mode==='mulan'){
 // The two highest preset scores shared a Mulan / Robin core. Give
 // each leader the same opening against the same eight opponents.
 const next=c.randomStream(4513102)
 for(const rival of ['Pins','Hunters','Harvest','Olympus','Warband','Commons','Duel','Highway']){
  for(const map of ['valley','strand']){
   let seed
   do seed=Math.floor(next()*4294967296)
   while(!c.createMatch([sets.Guard,sets[rival]],seed,map,c.captainRulesVersion).teams[0].hand.includes('robin'))
   for(const id of ['Guard','Relief'])for(const variant of [0,1])for(const flip of [0,1]){
    if(index++%count===+shard)play([id,rival],variant,seed,map,flip)
   }
  }
 }
}else throw Error('Choose roster, presets, xp, leaders, mulan or stress')
