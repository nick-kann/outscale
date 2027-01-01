// Pass eight uses the same deals and replacements as pass seven. For the
// historical six vs seven study, supply the archived core described in payoffs.md.
const assert=require('node:assert/strict')
const c=require(process.env.SIXTH_CORE||process.env.SEVENTH_CORE||'../board/core.cjs')
const old=!!process.env.SIXTH_CORE
const current=!old&&!process.env.SEVENTH_CORE
assert.equal(c.captainRulesVersion,old?'pantheon-captains-6':current?'pantheon-captains-8':'pantheon-captains-7')
const {Duel,Keelhaul}=require('../board/trick-decks.json')
const {Highway,Monte,Parts}=require('../board/collection-decks.json')
const {Flankers,Broadside}=require('../board/formation-decks.json')
const rivals=require('../board/captain-decks.json')
const seeds=require('./payoff-seeds.cjs')
const fill=require('./collection-fill.cjs')
function play(name,base,gaps,d,seat){
 const seed=seeds[d-16],rival=name==='Flank'?'Flankers':Object.keys(rivals)[d%8]
 const teams=[fill(base,gaps,seed),rivals[rival]||Flankers]
 const id=(seat?'r-':'')+base[0]
 let state=c.createMatch(teams,seed,d%16<8?'valley':'strand',c.captainRulesVersion)
 if(seat)state.teams.reverse()
 const g={old,name,cast:0,seed,seat,rival,missing:gaps.length,fielded:0,active:0,third:0,fourth:0,cross:0,
  guarded:0,special:0,heel:0,open:0,tries:0,ride:0,rivalRide:0,iceShield:0,looted:0,
  split:0,popped:0,tricked:0,anyGrave:0,validGrave:0,near:0,enemyNear:0,graft:0,both:0,used:0}
 while(state.winner===null){
  const {board,marks,round}=state
  const plans=[0,1].map(s=>c.chooseLevel('lookahead',c.publicView(state,s),'balanced',seed*43+round*2+(s^seat),teams[s^seat],{},672))
  const {scene,next}=c.resolveRound(state,plans)
  if(current&&base[0]==='achilles')assert(!scene.orders[id]?.skill)
  if(scene.events.some(e=>e.id===id&&e.phase==='cast'))g.cast=1
  if(scene.spent[seat].includes(base[0]))g.fielded=1
  if(next.teams[seat].rank>=3)g.third=1
  if(next.teams[seat].rank===4)g.fourth=1
  if(scene.crossings.some(v=>v.id===id))g.cross=1
  const unit=board[id]
  if(unit||c.mine(board,seat).some(v=>v.monte&&base[0]==='wukong'))g.active=1
  if(base[0]==='achilles'&&unit){
   const ix=c.boardIndex(board,marks,state.teams,c.eventAt(state.map,round),state.version)
   for(const v of c.mine(board,1-seat))if(c.X(v.k)===c.X(unit.k)+(seat?1:-1)&&Math.abs(c.Y(v.k)-c.Y(unit.k))<=1){
    const basic=o=>o?.victim===id&&!o.skill&&o.kind==='hit'
    if(c.legal(board,v,round,ix).some(basic))g.open++
    if(basic(scene.orders[v.id]))g.tries++
   }
  }
  if(name==='Highway')for(const step of scene.steps){
   if(step.phase!=='slide'||step.clash||step.id===id||!marks.some(m=>m.kind==='highway'&&m.id===id&&m.k===step.from))continue
   g[+board[step.id].foe===seat?'ride':'rivalRide']=1
  }
  if(name==='Parts'){
   const m=next.board[id]
   if(m?.arms&&m.eyes)g.both=1
   if(unit&&(unit.arms||unit.eyes)&&scene.events.some(e=>e.id===id&&e.loss>0&&e.phase==='hit'))g.used=1
   if(m)for(const a of next.marks)if(a.kind==='grave'){
    const same=+a.foe===seat,close=c.distance(a.k,m.k)<=4
    if(same)g.anyGrave=1
    if(same&&(c.cards[a.id][3]>2||c.cards[a.id][4]>1)){
     g.validGrave=1
     if(close)g.near=1
    }
    if(!same&&close)g.enemyNear=1
   }
  }
  if(name==='Monte'&&c.mine(next.board,seat).some(v=>v.monte))g.split=1
  for(const e of scene.events){
   if(e.id===id&&e.phase==='graft'){
    g.graft=1
    if(+e.donor.startsWith('r-')===seat){
     g.anyGrave=1
     if(c.cards[e.donor][3]>2||c.cards[e.donor][4]>1)g.validGrave=g.near=1
    }
   }
   if(e.target===id&&e.guard){
    g.guarded=1
    if(scene.orders[e.id]?.skill)g.special=1
   }
   if(e.target===id&&e.heel)g.heel=1
   const target=board[e.target]
   if(name==='Monte'&&e.loss&&target?.monte&&!target.king&&+target.foe===seat)g.popped=1
   if(e.phase==='bluff'&&+e.id.startsWith('r-')===seat)g.tricked=1
   if(e.phase==='skate'&&e.id===id)g.iceShield=1
   if(e.id===id&&e.phase==='graft'&&+e.donor.startsWith('r-')!==seat)g.looted=1
  }
  state=next
 }
 return {...g,score:state.winner===-1?.5:Number(state.winner===seat)}
}
const [shard='0',count='1']=process.argv.slice(2)
let i=0
const start=process.env.FRESH==='1'?32:16
const decks=current?{Duel,Keelhaul,Broadside,Parts,Flank:Duel}:{Parts,Duel,Monte,Highway,Flank:Duel}
for(let d=start;d<start+16;d++)for(const [name,deck] of Object.entries(decks))
 for(const gaps of name==='Flank'?[[]]:[[],[1,2,3+d%7,3+(d+3)%7]])
  for(const seat of [0,1])if(i++%count===+shard)console.log(JSON.stringify(play(name,deck,gaps,d,seat)))
