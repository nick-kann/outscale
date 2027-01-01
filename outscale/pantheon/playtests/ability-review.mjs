import assert from 'node:assert/strict'
import c from '../board/core.cjs'
import {chargeCase} from '../board/tests/charges.mjs'

function options(s,id){
 return c.legal(s.board,s.board[id],s.round,c.boardIndex(s.board,s.marks,s.teams,c.eventAt(s.map,s.round),s.version))
}
function play(s,plans){
 const fast=c.exchange(s,plans.map((p,i)=>c.validate(s,i,p)),false)
 const result=c.resolveRound(s,plans)
 // The next board includes the ridge displacement after replay ends.
 for(const key in fast)assert.deepEqual(key==='final'?result.next.board:result.scene[key],fast[key])
 return result
}
// Synthetic positions exercise legal orders at each rank. A spent flag
// isolates promotion behavior even for normally passive fighters.
assert.ok(['pantheon-captains-11','pantheon-captains-12','pantheon-captains-13'].includes(c.captainRulesVersion))
assert.equal(Object.keys(c.fighterKits).length,90)
const reloads=[new Set(),new Set()]
let checks=0
for(const name of Object.keys(c.fighterKits))for(const seat of [0,1]){
 const {s,id}=chargeCase(name,!!seat)
 s.version=c.captainRulesVersion
 for(const t of s.teams)Object.assign(t,{rank:1,xp:3})
 const u=s.board[id],t=s.teams[seat]
 t.captain=name
 for(const rank of [1,2,3,4]){
  t.rank=u.rank=rank
  u.hp=c.maxHearts(u)
  u.ready=true
  if(name==='reaper'&&rank===4)u.bonus=u.souls=2
  const list=options(s,id)
  assert.equal(new Set(list.map(c.optionKey)).size,list.length,name)
  const skill=list.find(o=>o.skill)
  const canCast=!c.passive(id)&&name!=='achilles'&&(name!=='reaper'||rank===4)
  assert.equal(!!skill,canCast,name+' '+rank)
  const plans=[{},{}]
  plans[seat]={orders:{[id]:skill||list.find(o=>o.kind==='hit')||list[0]}}
  play(s,plans)
  checks++
  if(rank===2||rank===3){
   u.ready=false
   plans[seat]={promote:true}
   const {next}=play(s,plans)
   checks++
   assert.equal(next.board[id].rank,rank+1)
   if(next.board[id].ready)reloads[rank-2].add(name)
  }
 }
}
console.log(checks,'positions')
for(const [i,list] of reloads.entries())console.log('Ready after promoting on Hold to rank',i+3,list.size,[...list].join(' '))

// Check timing and targeting behind the revised card tips.
function layout(positions){
 const s=c.createMatch([c.starter,c.starter],10,'valley',c.captainRulesVersion)
 s.round=6
 for(const [id,tile] of Object.entries(positions)){
  s.board[id]=c.spawn(id,c.at(tile.charCodeAt(0)-65,+tile[1]-1),id.startsWith('r-'))
 }
 return s
}
function choose(s,id,pick){
 const o=options(s,id).find(pick)
 assert(o,id)
 return o
}
{
 const s=layout({odin:'C4','r-mulan':'E4'})
 const cast=choose(s,'odin',o=>o.skill&&o.mark===3)
 const {next}=play(s,[{orders:{odin:cast}},{}])
 const escape=skill=>play(next,[{},{orders:{'r-mulan':choose(next,'r-mulan',o=>o.to!=null&&!!o.skill===skill&&c.Y(o.to)===4)}}])
 assert(!escape(false).next.board['r-mulan'])
 assert.equal(escape(true).next.board['r-mulan'].hp,2)
}
{
 const s=layout({monster:'B4',beowulf:'C4','r-zorro':'C3','r-hercules':'D4'})
 const guard=choose(s,'monster',o=>o.skill)
 const jab=choose(s,'r-zorro',o=>o.skill)
 const swing=choose(s,'r-hercules',o=>!o.skill&&o.victim==='beowulf')
 const {scene}=play(s,[{orders:{monster:guard}},{orders:{'r-zorro':jab,'r-hercules':swing}}])
 assert.equal(scene.damage.monster,1)
 assert.equal(scene.damage.beowulf,4)
}
{
 const s=layout({sandman:'C3','r-mulan':'E3'})
 s.board['r-mulan'].aegis=5
 const dust=choose(s,'sandman',o=>o.skill)
 assert(play(s,[{orders:{sandman:dust}},{}]).next.board['r-mulan'].sleep)
 s.board.sandman.rank=4
 const shot=choose(s,'sandman',o=>!o.skill&&o.victim)
 assert(!play(s,[{orders:{sandman:shot}},{}]).next.board['r-mulan'].sleep)
}
{
 const s=layout({earhart:'B3',robin:'C4','r-mulan':'E4'})
 s.marks.push({kind:'cover',k:c.at(3,3),life:1,foe:true,id:'r-pigs'})
 assert(!options(s,'robin').some(o=>o.victim==='r-mulan'&&!o.skill))
 const spot=choose(s,'earhart',o=>o.skill)
 const shot={kind:'hit',k:spot.k,victim:spot.victim,assist:'earhart'}
 const {scene}=play(s,[{orders:{earhart:spot,robin:shot}},{}])
 assert.equal(scene.damage['r-mulan'],3)
}
console.log('Odin, Monster, Sandman and Earhart examples passed')
