// Hold the entire deal fixed, including both potential leaders in hand.
// Change one captain, XP rule or opening policy at a time. See duo.md and mermaid.md.
const assert=require('node:assert/strict')
const core=require(process.env.SONG_BASE||'../board/core.cjs')
const opponents=require('../board/captain-decks.json')
const {Parts}=require('../board/collection-decks.json')
const {Crossfire,Undercurrent}=require('../board/focus-decks.json')
const builds={
 Parts,
 Wall:'monster leonidas tin nightingale robin billy athena medusa david beowulf'.split(' '),
 Salvage:'monster earhart robin david hercules thor hook medusa nightingale werewolf'.split(' '),
 Trade:'monster mulan robin david billy aladdin hook werewolf leonidas nightingale'.split(' '),
 Crossfire,Undercurrent,
 Chorus:'mermaid leonidas tin athena werewolf robin beowulf billy medusa david'.split(' '),
 Escort:'mermaid mulan tin alexander robin nightingale leonidas athena david werewolf'.split(' ')
}
const [shard='0',count='1',...modes]=process.argv.slice(2)
assert(Number.isInteger(+shard)&&Number.isInteger(+count)&&+shard>=0&&+shard<+count)
// Pass ten repeats only the Mermaid captain and teammate games on the real engine.
const fresh=modes[0]==='fresh'
const song=fresh||modes[0]==='song'
if(process.env.SONG_BASE)assert(song)
assert.equal(core.captainRulesVersion,song&&!process.env.SONG_BASE?'pantheon-captains-10':'pantheon-captains-9')
if(song)modes.splice(0,modes.length,...(fresh?['lead']:['lead','swap']))
const trial={}
const branch='if(earns){xp++;'
const update='return {rank,xp,crossed:'
assert(core.source.includes(branch)&&core.source.includes(update))
let src=core.source.replace(branch,`if(earns){
 const gain=trial.mode==='all'&&s===trial.seat&&board[id]?
  [...used].filter(k=>+board[k].foe===s).length:1
 xp=Math.min(3,xp+gain);`).replace(update,`
 if(trial.mode==='grant'&&s===trial.seat&&!board[id]&&work[id])xp=3
 `+update)
// Extra timing comparison. Keep both hands, costs, forecasts and the
// opposing bot intact. Only restrict the test bot's own recruitment pool.
if(modes.includes('wait')){
 assert.deepEqual(modes,['wait'])
 const pool='const pool=lanes.length?hand.filter(id=>'
 assert(src.includes(pool))
 src=src.replace(pool,pool+'!(trial.planning===s&&s===trial.seat&&round<=2&&id===ctx.captain)&&')
}
const c=song?core:Function('trial',src+'\nreturn {createMatch,resolveRound,publicView,chooseLevel}')(trial)
const version=core.captainRulesVersion
// Probe a coordinated opening against a holding opponent. A player can
// bank the XP early but cannot buy several promotions in the same turn.
if(modes[0]==='opening'){
 const helpers=['alice','tortoise','tinker']
 const deck=['monster',...helpers,...Parts.slice(4)]
 for(const seat of [0,1])for(const mode of ['all','lead','spread']){
  Object.assign(trial,{mode,seat})
  let state
  for(let seed=1;seed<10000;seed++){
   state=c.createMatch([deck,opponents.Harvest],seed,'valley',version)
   if(helpers.every(id=>state.teams[0].hand.includes(id)))break
  }
  assert(helpers.every(id=>state.teams[0].hand.includes(id)))
  if(seat)state.teams.reverse()
  const row=[]
  for(let r=1;r<=6;r++){
   const plan={orders:{}},t=state.teams[seat]
   const drop=(id,y)=>core.spawn(id,core.at(seat?6:0,y),seat)
   if(r===1)plan.drops=[drop('monster',3)]
   if(r===2)plan.drops=helpers.map(drop)
   const index=core.boardIndex(state.board,state.marks,state.teams,core.eventAt(state.map,r),version)
   for(const [j,id] of helpers.entries())if(r===(mode==='spread'?3+j:3)){
    const key=(seat?'r-':'')+id
    const cast=core.legal(state.board,state.board[key],r,index).find(o=>o.skill)
    assert(cast)
    plan.orders[key]=cast
   }
   if(t.xp>=t.rank)plan.promote=true
   state=c.resolveRound(state,seat?[{},plan]:[plan,{}]).next
   row.push([state.teams[seat].xp,state.teams[seat].rank])
  }
  assert.deepEqual(row[2],mode==='all'?[3,1]:[1,1])
  assert.deepEqual(row[5],mode==='lead'?[1,2]:[3,4])
  console.log(JSON.stringify({seat,mode,row}))
 }
 return
}
function play(name,rival,method,map,seed,seat,mode){
 const [id,other,...rest]=builds[name],alt=mode==='swap'
 const draft=[alt?[other,id,...rest]:builds[name],opponents[rival]]
 Object.assign(trial,{mode,seat})
 let st=c.createMatch(draft,seed,map,version)
 if(!fresh){
  assert(st.teams[0].hand.includes(draft[0][1]))
  // Use the same hand order under every rule. Seed parity sets the first candidate.
  const h=st.teams[0].hand,k=h.indexOf(draft[0][1])
  if(alt!==!!(seed%2))[h[0],h[k]]=[h[k],h[0]]
 }
 const deal=st.teams.map(t=>t.hand.concat(t.pile).join(',')).join('/')
 if(seat)st.teams.reverse()
 const key=(seat?'r-':'')+id
 const p={name,id,other,rival,method,map,seed,seat,mode,deal,entry:0,turns:0,fallen:0,
  cast:0,heals:0,parts:0,afterBoth:0,hitAfterBoth:0,afterIV:0,third:0,awake:0,ascend:0,burst:0}
 while(st.winner===null){
  const {board,teams,round}=st
  const t=teams[seat],actor=board[key]
  const plans=teams.map((_,s)=>{
   trial.planning=s
   return c.chooseLevel(method,c.publicView(st,s),'balanced',seed*43+round*2+(s^seat),draft[s^seat],{},672)
  })
  const {scene,next}=c.resolveRound(st,plans)
  const u=next.teams[seat]
  if(mode==='grant'){
   if(u.played.includes(id))assert.equal(u.xp,3)
  }else if(!alt){
   const canEarn=!!actor||(!t.xp&&!t.played.includes(id))
   const spent=new Set(scene.fired.filter(k=>+board[k].foe===seat)).size
   assert.equal(u.xp-t.xp,canEarn?Math.min(spent,3-t.xp,mode==='all'&&actor?3:1):0)
  }
  assert(u.rank-t.rank===Number(!!plans[seat].promote))
  if(scene.spent[seat].includes(id))p.entry=round
  if(mode==='wait'&&round<=2)assert(!p.entry)
  if(u.xp===3&&!p.third)p.third=round
  if(u.xp-t.xp===3)p.burst++
  if(u.rank===3&&!p.awake)p.awake=round
  if(u.rank===4&&!p.ascend)p.ascend=round
  if(t.rank===4&&board[(seat?'r-':'')+t.captain])p.afterIV++
  if(actor){
   p.turns++
   if(scene.fallen.includes(key))p.fallen=1
   if(actor.eyes&&actor.arms)p.afterBoth++
   for(const e of scene.events)if(e.id===key){
    if(e.phase==='cast')p.cast++
    if(e.phase==='support')p.heals+=e.heal||0
    if(e.phase==='graft')p.parts++
    if(actor.eyes&&actor.arms&&e.loss>0)p.hitAfterBoth++
   }
  }
  st=next
 }
 return {...p,round:st.round,score:st.winner===-1?.5:Number(st.winner===seat)}
}
const settings=['lead','swap','all','grant']
let n=0
for(const method of ['tactics','lookahead'])for(const [j,rival] of Object.keys(opponents).entries()){
 const map=(j+Number(method==='lookahead'))%2?'strand':'valley'
 // Same deck length and same shuffle across all eight lineups.
 let seed=Math.floor(core.randomStream(391201+j*7919+(method==='lookahead'?131031:0))()*1e8)
 // Independent follow-up with a normal opening hand. Only Mermaid is guaranteed.
 if(fresh)seed+=724987
 else while(!c.createMatch([Parts,opponents[rival]],seed,map,version).teams[0].hand.includes(Parts[1]))seed++
 for(const name of Object.keys(builds))for(const seat of [0,1]){
  if(song&&builds[name][0]!=='mermaid')continue
  if(n++%count!==+shard)continue
  for(const mode of modes.length?modes:settings){
   assert(mode==='wait'||settings.includes(mode))
   console.log(JSON.stringify(play(name,rival,method,map,seed,seat,mode)))
  }
 }
}
