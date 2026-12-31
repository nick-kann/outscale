import assert from 'node:assert/strict'
import test from 'node:test'
import c from './pantheon/board/core.cjs'
import {duelViews} from './pantheon/board/duel-views.mjs'

const views=duelViews(c)
const decks=[c.starter,c.styles.build.deck]
const hold=[{orders:{},drops:[]},{orders:{},drops:[]}]
function match(map,round,...fighters){
 const state=c.createMatch(decks,42,map)
 state.round=round
 for(const u of fighters)state.board[u.id]=u
 return state
}
function choices(s,id){
 return c.legal(s.board,s.board[id],s.round,c.boardIndex(s.board,s.marks,s.teams,c.eventAt(s.map,s.round)))
}
test('map events last a single round, limit only basic attacks and survive both seat projections',()=>{
 for(const map of ['strand','valley']){
  const s=match(map,3,c.spawn('zeus',23),c.spawn('robin',25,true))
  const basic=choices(s,'zeus').find(o=>o.kind==='hit'&&!o.skill)
  assert.ok(basic)
  const packet=views.pack(s,0,{orders:{zeus:basic},drops:[]})
  for(let round=1;round<=20;round++){
   s.round=round
   for(const side of [0,1]){
    const orders=choices(views.position(s,side),side?'robin':'zeus')
    assert.equal(orders.some(o=>o.kind==='hit'&&!o.skill),round%4!==0)
    assert.ok(orders.some(o=>o.kind==='walk'&&o.k===24))
   }
   assert.ok(choices(s,'zeus').some(o=>o.skill&&o.kind==='hit'))
   if(round%4===0){
    assert.throws(()=>views.unpack(s,0,packet),/Bad order/)
    assert.throws(()=>c.validate(s,0,{orders:{zeus:basic}}))
   }
  }
 }
 const canHit=(map,a,b)=>choices(match(map,4,c.spawn('zeus',a),c.spawn('tin',b,true)),'zeus').some(o=>o.kind==='hit'&&!o.skill)
 assert.ok(!canHit('strand',23,24))
 assert.ok(!canHit('strand',23,31))
 assert.ok(canHit('valley',22,24)&&canHit('valley',24,26)&&canHit('valley',21,23))
 assert.ok(!canHit('valley',23,32))
 assert.ok(canHit(undefined,23,25))
})
test('Ash Storm blocks adjacent basic attacks for both teams and leaves moves and signatures available',()=>{
 const s=match('strand',3,c.spawn('leonidas',23),c.spawn('zeus',24,true))
 const ids=['leonidas','r-zeus']
 const basic=id=>choices(s,id).find(o=>o.kind==='hit'&&!o.skill)
 const packets=ids.map((id,side)=>views.pack(s,side,views.plan({orders:{[id]:basic(id)},drops:[]},side)))
 const storm=c.resolveRound(s,hold).next
 for(const [side,id] of ids.entries()){
  const opts=choices(storm,id)
  assert.ok(!opts.some(o=>o.kind==='hit'&&!o.skill))
  assert.ok(opts.some(o=>o.kind==='walk'))
  assert.ok(opts.some(o=>o.kind==='hit'&&o.skill))
  assert.throws(()=>views.unpack(storm,side,packets[side]),/Bad order/)
 }
 const plans=ids.map((id,i)=>({orders:{[id]:choices(storm,id).find(o=>o.kind==='walk'&&o.to===s.board[id].k+7)}}))
 const {next}=c.resolveRound(storm,plans)
 for(const id of ids){
  assert.equal(next.board[id].k,s.board[id].k+7)
  assert.ok(choices(next,id).some(o=>o.kind==='hit'&&!o.skill))
 }
})
test('ridge pushes once before planning, preserves the replay and skips blocked rows',()=>{
 const s=match('valley',3,c.spawn('tin',3),c.spawn('zeus',2),c.spawn('robin',10,true),
  c.spawn('odin',17),c.spawn('apollo',16,true),c.spawn('athena',15),c.spawn('mulan',14))
 const initial=structuredClone(s)
 const {scene,next}=c.resolveRound(s,hold)
 assert.deepEqual(s,initial)
 assert.equal(scene.final.tin.k,3)
 assert.equal(next.board.tin.k,1)
 assert.equal(next.board['r-robin'].k,11)
 assert.equal(next.board.odin.k,17)
 assert.equal(views.position(next,1).board.robin.k,9)
 assert.deepEqual(next.board,c.exchange(s,hold,false).final)
 assert.deepEqual(next.board,c.resolveRound(next,hold).next.board)
 const win=match('valley',3,c.spawn('tin',3),c.spawn('mulan',5))
 const walk=choices(win,'mulan').find(o=>o.to===6)
 const result=c.resolveRound(win,[{orders:{mulan:walk}},hold[1]])
 assert.equal(result.next.winner,0)
 assert.equal(result.next.board.tin.k,3)
})
test('Hard and Expert use legal event orders from the public view',()=>{
 for(const map of ['valley','strand']){
  const s=match(map,4,c.spawn('zeus',23),c.spawn('robin',25,true))
  for(const [seat,method] of ['lookahead','mcts'].entries()){
   const v=c.publicView(s,seat)
   assert.equal(v.map,map)
   const plan=c.chooseLevel(method,v,'build',871,decks[seat],{},672)
   c.validate(s,seat,plan)
  }
 }
})
