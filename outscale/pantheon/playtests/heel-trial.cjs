// Pass a previous board/core.cjs path to replay the same Achilles games on 4.1.
const assert=require('node:assert/strict')
const c=require(process.env.OLD_CORE||'../board/core.cjs')
const old=!!process.env.OLD_CORE
const formations=require('../board/formation-decks.json')
const tricks=require('../board/trick-decks.json')
const rivals=require('../board/captain-decks.json')
const [shard='0',count='1',batch='all']=process.argv.slice(2)
const control=batch==='hercules'||batch==='repeat-hercules'
const repeat=batch.startsWith('repeat')
assert(['all','hercules','repeat','repeat-hercules'].includes(batch)&&!(old&&batch!=='all'))
assert(Number.isInteger(+shard)&&+shard>=0&&Number.isInteger(+count)&&+count>+shard)
assert.equal(c.captainRulesVersion,old?'pantheon-captains-4.1':'pantheon-captains-5')
const lists={...tricks,...formations}
function play(name,rival,seed,map,seat){
 const teams=[lists[name],rivals[rival]||formations[rival]]
 if(control){
  assert.equal(teams[0][0],'achilles')
  assert.deepEqual(c.cards.achilles.slice(1,5),c.cards.hercules.slice(1,5))
  assert.equal(c.fighterKits.achilles.class,c.fighterKits.hercules.class)
  teams[0]=['hercules',...teams[0].slice(1)]
 }
 const id=(seat?'r-':'')+teams[0][0]
 let state=c.createMatch(teams,seed,map,c.captainRulesVersion)
 if(seat)state.teams.reverse()
 const g={old,control,name,rival,seed,map,seat,fielded:0,turns:0,uses:0,open:0,attempts:0,kills:0,guards:0,prevented:0,fell:0,crossed:0}
 while(state.winner===null){
  const {board,round}=state
  const plans=[0,1].map(s=>c.chooseLevel('lookahead',c.publicView(state,s),'balanced',seed*43+round*2+(s^seat),teams[s^seat],{},672))
  const {next,scene}=c.resolveRound(state,plans)
  const u=board[id]
  if(scene.spent[seat].includes(teams[0][0]))g.fielded=1
  if(u){
   g.turns++
   if(scene.events.some(e=>e.id===id&&e.phase==='cast'))g.uses++
   if(scene.fallen.includes(id))g.fell++
   if(scene.crossings.some(v=>v.id===id))g.crossed++
   if(c.baseId(id)==='achilles'){
    const rear=c.progressOf(u)>0&&c.lookup(board,u.k+(seat?1:-1))
    if(rear&&rear.foe!==u.foe){
     const ix=c.boardIndex(board,state.marks,state.teams,c.eventAt(map,round),state.version)
     if(c.legal(board,rear,round,ix).some(o=>!o.skill&&o.kind==='hit'&&o.victim===id))g.open++
     const o=scene.orders[rear.id]
     if(o&&!o.skill&&o.kind==='hit'&&o.victim===id)g.attempts++
    }
    for(const e of scene.events)if(e.target===id){
     if(e.heel)g.kills++
     if(e.guard){g.guards++;g.prevented+=e.guard}
    }
   }
  }
  state=next
 }
 return {...g,rank:state.teams[seat].rank,round:state.round,score:state.winner===-1?.5:Number(state.winner===seat)}
}
let i=0
for(let d=0;d<32;d++){
 const seed=(repeat?127000:114000)+d,map=d%16<8?'valley':'strand'
 const rival=Object.keys(rivals)[d%8]
 const fixtures=(repeat?['Breakaway']:['Duel','Phalanx','Breakaway']).map(name=>[name,rival])
 if(!repeat&&!old&&!control){
  fixtures.push(['Duel','Flankers'],['Phalanx','Flankers'])
  for(const name of ['Keelhaul','Broadside','Trojan','Stowaway'])fixtures.push([name,rival])
 }
 for(const [name,opponent] of fixtures)for(const seat of [0,1])if(i++%count===+shard)
  console.log(JSON.stringify(play(name,opponent,seed,map,seat)))
}
