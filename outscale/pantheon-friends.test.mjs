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

test('A full line can turn a corner, follow a crossing and travel through guest packets in either order',()=>{
 for(const side of [0,1]){
  const names=['mulan','robin','david','athena','tin']
  const cells=[26,25,18,17,16]
  const local=field(...names.map((id,i)=>[id,cells[i]]))
  const s=views.position(local,side)
  const steps=names.map((id,i)=>[id,options(local,id).find(o=>!o.skill&&o.to===(i?cells[i-1]:27))])
  for(const entries of [steps,steps.slice().reverse()]){
   const orders=Object.fromEntries(entries)
   const packet=views.pack(s,side,{orders,drops:[]})
   const packets=[{orders:[],drops:[]},{orders:[],drops:[]}]
   packets[side]=packet
   const {scene,next}=views.resolve(s,packets)
   const view=views.playback(scene,side)
   assert.equal(next.winner,side)
   assert.deepEqual(view.orders,orders)
   assert.deepEqual(names.slice(1).map(id=>view.final[id].k),cells.slice(0,-1))
   assert.equal(view.steps.filter(m=>!m.clash).length,5)
   const forecast=core.exchange(s,packets.map((p,i)=>core.validate(s,i,views.unpack(s,i,p))),false)
   assert.deepEqual(forecast.final,next.board)
   packet.orders=packet.orders.filter(([key])=>core.baseId(key)!=='mulan')
   assert.throws(()=>views.resolve(s,packets),/Invalid follow/)
  }
 }
})

test('Follow requires ordinary, acyclic steps and cannot trust a supplied leader',()=>{
 const s=field(['robin',22],['mulan',23],['david',29],['athena',30],['r-tin',21])
 const step=k=>({kind:'walk',k,to:k})
 const validate=orders=>core.validate(s,0,{orders})
 assert.throws(()=>validate({robin:step(21)}),/Illegal order/)
 assert.throws(()=>validate({robin:{...step(23),follow:'david'},david:step(36)}),/Invalid follow/)
 assert.throws(()=>validate({robin:step(23),mulan:step(22)}),/Invalid follow/)
 assert.throws(()=>validate({robin:step(23),mulan:step(30),athena:step(29),david:step(22)}),/Invalid follow/)
 assert.throws(()=>validate({robin:step(23),mulan:{...step(17),skill:true}}),/Invalid follow/)
 assert.throws(()=>validate({robin:step(23),athena:step(23),mulan:step(24)}),/reserved/)
 assert.throws(()=>validate({robin:step(23),mulan:{kind:'hold',k:23}}),/Invalid follow/)
 s.board.mulan.frozen=true
 assert.throws(()=>validate({robin:step(23),mulan:step(24)}),/Illegal order/)
})

test('Collision, knockout or petrification at the front stops followers, including the bot forecast',()=>{
 for(const cause of ['clash','hit','stone']){
  const s=field(['david',22],['robin',23],['mulan',24],['r-medusa',26])
  if(cause==='hit'){
   // An adjacent melee blow lands before the line moves.
   s.board.mulan.hp=1
   s.board['r-hercules']=core.spawn('hercules',31,true)
  }
  const orders=Object.fromEntries(['david','robin','mulan'].map(id=>[id,options(s,id).find(o=>o.to===s.board[id].k+1&&!o.skill)]))
  const actor=cause==='hit'?'r-hercules':'r-medusa'
  const reply=options(s,actor).find(o=>cause==='clash'?o.to===25:o.kind===cause)
  assert.ok(reply)
  const plans=[{orders},{orders:{[actor]:reply}}].map((p,i)=>core.validate(s,i,p))
  const {scene,next}=core.resolveRound(s,plans)
  assert.equal(next.board.robin.k,23)
  assert.equal(next.board.david.k,22)
  assert.equal(scene.steps.filter(m=>m.clash&&orders[m.id]?.follow).length,2)
  assert.deepEqual(core.exchange(s,plans,false).final,next.board)
 }
})

test('The Raider advances a column and leaves no dangling follow order in its alternatives',()=>{
 const s=field(['david',22],['robin',23],['mulan',24])
 s.board.mulan.ready=false // A diagonal Flank cannot lead a line.
 const v=core.publicView(s,0)
 const plans=core.tacticalPlans(core.tacticalBoard(v,0),v.hand,core.styles.rush,core.randomStream(7),10)
 for(const p of plans)core.validate(s,0,p)
 assert.equal(plans[0].orders.robin.follow,'mulan')
 assert.equal(plans[0].orders.david.follow,'robin')
})

test('Ascension peer replicas keep a public captain and private decks, promotions and played cards',()=>{
 const version=core.captainRulesVersion
 const peers=decks.map((deck,i)=>views.initial(deck,14+i,i,'valley',version,decks[1-i][0]))
 const packets=peers.map((s,i)=>views.pack(s,i,i?{}:{drops:[core.spawn('mulan',21)]}))
 for(const [i,s] of peers.entries()){
  assert.equal(s.teams[1-i].captain,decks[1-i][0])
  assert.deepEqual(s.teams[1-i].hand,[])
  peers[i]=views.resolve(s,packets).next
  peers[i].teams[0].xp=1
 }
 const again=[views.pack(peers[0],0,{promote:true}),views.pack(peers[1],1,{drops:[]})]
 const results=peers.map(s=>views.resolve(s,again))
 assert.deepEqual(results[0].scene,results[1].scene)
 for(const [i,{next}] of results.entries()){
  assert.equal(next.teams[0].rank,2)
  assert.deepEqual(next.teams[1-i].pile,[])
  assert.deepEqual(next.teams[1-i].hand,[])
 }
 assert.throws(()=>views.resolve(results[1].next,packets),/Bad recruit/)
})

test('Guest packets allow six slots plus two copies, and mirror Ascension targets and choices',()=>{
 const version=core.captainRulesVersion
 const board=core.createMatch(decks,9,'strand',version)
 for(const id of ['wukong','monkey1','monkey2','odin','tin','mulan','zeus','monster']){
  const k=Object.keys(board.board).length+18
  board.board[id]={...core.spawn(id,k),id,...(core.baseId(id)==='wukong'?{monte:2,king:id==='monkey2'}:{})}
 }
 const guest=views.position(board,1)
 assert.deepEqual(views.position(guest,1),board)
 const orders=Object.fromEntries(Object.values(board.board).map(u=>[u.id,{kind:'hold',k:u.k}]))
 const packet=views.pack(guest,1,{orders})
 assert.equal(views.unpack(guest,1,packet).orders['r-monkey2'].k,views.flip(orders.monkey2).k)
 assert.equal(packet.orders.length,8)
 const cases=[
  [{kind:'hit',column:1,choice:'Column B'},{kind:'hit',column:5,choice:'Column F'}],
  [{kind:'hit',second:7,choice:'Backup A2'},{kind:'hit',second:13,choice:'Backup G2'}],
  [{choice:'Via G6',other:'monkey1'},{choice:'Via A6',other:'r-monkey1'}],
  [{arms:'robin',donor:'r-tin'},{arms:'r-robin',donor:'tin'}]
 ]
 for(const [a,b] of cases)assert.deepEqual(views.flip(a),b)
})

test('A tied lightning route keeps the same conductor in both guest orientations',()=>{
 const local=field(['zeus',23],['mulan',16],['robin',18],['r-tin',24],['r-david',10])
 local.version=core.captainRulesVersion
 const idx=core.boardIndex(local.board,[],local.teams,null,local.version)
 const relay=core.legal(local.board,local.board.zeus,1,idx).find(o=>o.other==='mulan'&&o.k===24)
 assert.equal(relay.choice,'Via C3')
 const match=views.position(local,1)
 const packet=views.pack(match,1,{orders:{zeus:relay}})
 const move=views.unpack(match,1,packet).orders['r-zeus']
 assert.equal(move.choice,'Via E3')
 assert.equal(move.other,'r-mulan')
 assert.deepEqual(views.flip(move),relay)
})
