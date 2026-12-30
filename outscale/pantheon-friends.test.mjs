import assert from 'node:assert/strict'
import test from 'node:test'
import core from './pantheon/board/core.cjs'
import {duelViews} from './pantheon/board/duel-views.mjs'

const views=duelViews(core)
const decks=[core.starter,core.styles.build.deck]
function options(s,key){
 return core.legal(s.board,s.board[key],s.round,core.boardIndex(s.board,s.marks,s.teams))
}
function field(...pieces){
 const s=core.createMatch(decks,93)
 for(const [id,k] of pieces)s.board[id]=core.spawn(id,k,id.startsWith('r-'))
 return s
}
test('Two private decks resolve the same duel as the board engine, with a left-hand home for both',()=>{
 const replicas=decks.map((d,i)=>views.initial(d,101+i,i))
 const match=field()
 match.teams=replicas.map((s,i)=>s.teams[i])
 let expected=match
 for(let n=0;n<20&&expected.winner===null;n++){
  const plans=replicas.map((s,i)=>{
   const local=views.position(s,i)
   assert.deepEqual(local.teams[1].hand,[])
   assert.deepEqual(local.teams[1].pile,[])
   return core.chooseBot(core.publicView(local,0),i?'build':'rush',32+n)
  })
  const packets=replicas.map((s,i)=>views.pack(s,i,plans[i]))
  const direct=core.resolveRound(expected,plans.map(views.plan))
  expected=direct.next
  for(const i of [0,1]){
   const {scene,next}=views.resolve(replicas[i],JSON.parse(JSON.stringify(packets)))
   assert.deepEqual(scene,direct.scene)
   assert.deepEqual(next.teams[i],expected.teams[i])
   assert.deepEqual(next.board,expected.board)
   const local=views.playback(scene,i)
   assert.equal(local.winner,views.position(expected,i).winner)
   assert.ok(local.drops.every(u=>core.X(u.k)===(u.foe?6:0)))
   replicas[i]=next
  }
 }
 assert.notEqual(expected.winner,null)
})
test('Guest can target both cells of a wall and multi-target waves in reflected coordinates',()=>{
 for(const id of ['snowqueen','poseidon']){
  const s=field(['r-'+id,25],['mulan',23],['robin',22])
  const guest=views.position(s,1)
  assert.deepEqual(views.position(guest,1),s)
  const orders=options(guest,id).filter(o=>o.skill&&(id==='snowqueen'||o.targets.length===2))
  assert.ok(orders.length)
  for(const o of orders){
   const packet=views.pack(s,1,{orders:{[id]:o},drops:[]})
   const {scene}=views.resolve(s,[{orders:[],drops:[]},packet])
   assert.deepEqual(views.playback(scene,1).orders[id],o)
  }
 }
})
test('Hidden passengers, assists and invalid summons use the same rules for both seats',()=>{
 const s=field(['r-odysseus',25],['r-robin',19],['r-earhart',26],['david',18])
 const guest=views.position(s,1)
 guest.teams[0].hand=['mulan']
 const horse=options(guest,'odysseus').find(o=>o.passenger==='mulan')
 const spot=options(guest,'earhart').find(o=>o.skill)
 const assist={kind:'hit',k:guest.board['r-david'].k,assist:'earhart',victim:'r-david'}
 const packet=views.pack(s,1,{orders:{odysseus:horse,earhart:spot,robin:assist},drops:[]})
 const host=views.initial(decks[0],94,0)
 host.board=s.board
 const empty={orders:[],drops:[]}
 const {scene,next}=views.resolve(host,[empty,packet])
 assert.equal(views.playback(scene,0).final['r-mulan'],undefined)
 assert.equal(views.playback(scene,1).orders.robin.assist,'earhart')
 assert.equal(views.position(next,1).board.mulan.k,horse.k)
 assert.deepEqual(next.teams[1].hand,[])
 for(const bad of [
  {orders:[],drops:[['mulan',0]]},
  {orders:[],drops:[['mulan',6],['mulan',13]]},
  {orders:[],drops:[['__proto__',6]]},
  {orders:[['r-robin','forged',null,null,null]],drops:[]}
 ])assert.throws(()=>views.resolve(host,[empty,bad]))
})
