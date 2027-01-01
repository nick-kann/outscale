import test from 'node:test'
import assert from 'node:assert/strict'
import c from './pantheon/board/core.cjs'
import {readFileSync} from 'node:fs'

const decks=JSON.parse(readFileSync(new URL('./pantheon/board/captain-decks.json',import.meta.url)))
const make=(id,version=c.captainRulesVersion)=>{
 const deck=[id,...c.starter.filter(a=>a!==id)].slice(0,10)
 const st=c.createMatch([deck,deck],1337,'valley',version)
 st.round=5
 return st
}
function enter(st,id,k,seat=0){
 const t=st.teams[seat],u=c.spawn(id,k,seat)
 if(id===t.captain&&t.rank){
  u.rank=t.rank
  u.hp=c.maxHearts(u)
 }
 t.played.push(id)
 t.hand=t.hand.filter(a=>a!==id)
 t.pile=t.pile.filter(a=>a!==id)
 st.board[u.id]=u
 return u
}
function order(st,id,test){
 const i=c.boardIndex(st.board,st.marks,st.teams,c.eventAt(st.map,st.round),st.version)
 const o=c.legal(st.board,st.board[id],st.round,i).find(test)
 assert.ok(o,'Missing order for '+id)
 return o
}
const run=(st,a={},b={})=>c.resolveRound(st,[a,b]).next

test('all 90 fighters have complete trial cards, unique evolutions and real effects',()=>{
 const kits=Object.values(c.fighterKits)
 assert.deepEqual(Object.keys(c.fighterKits).sort(),Object.keys(c.fighters).sort())
 for(const k of kits){
  assert.ok(['Commander','Warrior','Conqueror'].includes(k.class))
  for(const key of ['ascend','awaken','plan','counter'])assert.ok(k[key]?.length>10)
  assert.ok(Object.values(k).some(f=>typeof f==='function'))
 }
 assert.equal(new Set(kits.map(k=>k.awaken+k.ascend)).size,90)
 for(const deck of Object.values(decks))c.createMatch([deck,deck],1,'strand')
})

test('no experimental actions or progression in v12, bases alone only change cards',()=>{
 const st=c.createMatch([c.starter,c.starter],1,'strand')
 assert.equal(st.version,c.rulesVersion)
 assert.equal(c.publicView(st,0).version,undefined)
 assert.equal(st.teams[0].rank,undefined)
 for(const version of [c.rulesVersion,c.baseTrialVersion]){
  const s=make('david',version)
  enter(s,'david',22)
  const opponent=enter(s,'zeus',24,1)
  const role=order(s,'david',o=>o.victim&&!o.skill)
  assert.throws(()=>run(s,{promote:true}),/promotion/)
  const next=run(s,{orders:{david:role}})
  assert.equal(next.teams[0].xp,undefined)
  assert.equal(next.board[opponent.id].hp,opponent.hp-(version===c.baseTrialVersion?2:1))
 }
})

for(const seat of [0,1]){
 const at=(x,y)=>c.at(seat?6-x:x,y)
 const play=(st,a,b={})=>seat?run(st,b,a):run(st,a,b)
 test('Warrior earns one point in hand, only on real HP loss · seat '+seat,()=>{
  const s=make('ares'),t=s.teams[seat]
  const a=enter(s,'mulan',at(2,1),seat),b=enter(s,'robin',at(2,2),seat)
  const enemy=enter(s,'leonidas',at(3,1),1-seat)
  const plans={orders:Object.fromEntries([a,b].map(u=>[u.id,order(s,u.id,o=>o.victim&&!o.skill)]))}
  enemy.aegis=8
  assert.equal(play(s,plans).teams[seat].xp,0)
  enemy.aegis=0
  const result=play(s,plans)
  assert.equal(result.teams[seat].xp,1)
  assert.equal(play(result,plans).teams[seat].xp,1)
  assert.equal(t.xp,0)
 })
 test('Conqueror counts each ally once and caps simultaneous progress · seat '+seat,()=>{
  const s=make('mulan')
  const us=['mulan','robin'].map((id,j)=>enter(s,id,at(2,j),seat))
  function move(st,x){
   return play(st,{orders:Object.fromEntries(us.map((u,y)=>[u.id,order(st,u.id,o=>o.to===at(x,y)&&!o.skill)]))})
  }
  const first=move(s,3)
  assert.equal(first.teams[seat].xp,1)
  assert.equal(move(first,4).teams[seat].xp,1)
  assert.deepEqual(first.teams[seat].crossed.sort(),['mulan','robin'])
 })
 test('Commander counts passive expenditure and interrupted orders · seat '+seat,()=>{
  const s=make('leonidas'),cap=enter(s,'leonidas',at(2,1),seat)
  const enemy=enter(s,'medusa',at(3,1),1-seat)
  const result=play(s,{orders:{[cap.id]:order(s,cap.id,o=>o.skill)}},
   {orders:{[enemy.id]:order(s,enemy.id,o=>o.skill)}})
  assert.equal(result.teams[seat].xp,1)
  assert.equal(result.board[cap.id].ready,false)
  const p=make('leonidas'),tin=enter(p,'tin',at(2,3),seat),shot=enter(p,'robin',at(4,3),1-seat)
  const next=play(p,{}, {orders:{[shot.id]:order(p,shot.id,o=>o.victim&&!o.skill)}})
  assert.equal(next.board[tin.id].hp,tin.hp)
  assert.equal(next.teams[seat].xp,1)
 })
 test('Commander stacks distinct charges, including a passive, and still buys one rank · seat '+seat,()=>{
  const s=make('leonidas')
  const cap=enter(s,'leonidas',at(2,0),seat)
  const alice=enter(s,'alice',at(2,1),seat)
  const tin=enter(s,'tin',at(2,5),seat)
  const shot=enter(s,'robin',at(4,5),1-seat)
  const orders={[cap.id]:order(s,cap.id,o=>o.skill),[alice.id]:order(s,alice.id,o=>o.skill)}
  const attack={orders:{[shot.id]:order(s,shot.id,o=>o.victim===tin.id&&!o.skill)}}
  assert.equal(play(s,{orders}).teams[seat].xp,2)
  const plans=seat?[attack,{orders}]:[{orders},attack]
  const {scene,next}=c.resolveRound(s,plans)
  assert.equal(next.teams[seat].xp,3)
  assert.equal(next.teams[1-seat].xp,0)
  assert.equal(next.teams[seat].rank,1)
  assert.equal(play(next,{promote:true}).teams[seat].rank,2)
  assert.deepEqual(c.exchange(s,plans.map((p,i)=>c.validate(s,i,p)),false).progress,scene.progress)
  for(const viewer of [0,1]){
   assert.equal(c.publicView(next,viewer).teams[seat].xp,3)
   assert.deepEqual(c.sceneFor(scene,viewer).events.filter(e=>e.phase==='xp'),
    [{phase:'xp',id:cap.id,xp:3,gain:3}])
  }
  s.teams[seat].xp=2
  const capped=c.resolveRound(s,plans)
  assert.equal(capped.next.teams[seat].xp,3)
  assert.equal(capped.scene.events.find(e=>e.phase==='xp').gain,1)
 })
 test('Commander can bank only one XP before entering, and none after leaving · seat '+seat,()=>{
  const s=make('leonidas')
  const t=s.teams[seat]
  const orders={}
  for(const [y,id] of ['alice','tortoise'].entries()){
   const u=enter(s,id,at(1,y),seat)
   orders[u.id]=order(s,u.id,o=>o.skill)
  }
  assert.equal(play(s,{orders}).teams[seat].xp,1)
  const recruit={orders,drops:[c.spawn('leonidas',at(0,3),seat)]}
  assert.equal(play(s,recruit).teams[seat].xp,1)
  t.xp=1
  assert.equal(play(s,recruit).teams[seat].xp,1)
  t.xp=0
  t.played.push(t.captain)
  t.hand=[]
  assert.equal(play(s,{orders}).teams[seat].xp,0)
 })
 test('Commander counts an interrupted cast with another skill, never free support · seat '+seat,()=>{
  const s=make('mermaid')
  const cap=enter(s,'mermaid',at(1,2),seat)
  const ally=enter(s,'leonidas',at(2,2),seat)
  const other=enter(s,'alice',at(1,1),seat)
  const enemy=enter(s,'medusa',at(3,2),1-seat)
  const hold=play(s,{})
  assert.equal(hold.teams[seat].xp,0)
  const orders={[ally.id]:order(s,ally.id,o=>o.skill),[other.id]:order(s,other.id,o=>o.skill)}
  const next=play(s,{orders},{orders:{[enemy.id]:order(s,enemy.id,o=>o.skill&&o.victim===ally.id)}})
  assert.equal(next.teams[seat].xp,2)
  assert.equal(next.teams[1-seat].xp,1)
  assert.equal(next.board[cap.id].ready,true)
 })
 test('one paid rank per round after recruitment closes, including point blank · seat '+seat,()=>{
  const s=make('david'),t=s.teams[seat]
  s.round=13
  Object.assign(t,{xp:3,energy:7})
  const a=enter(s,'david',at(1,3),seat),e=enter(s,'mulan',at(2,3),1-seat)
  const one=play(s,{promote:true})
  assert.equal(one.board[a.id].hp,a.hp+2)
  assert.equal(one.teams[seat].energy,5)
  const hit=order(one,a.id,o=>o.victim&&!o.skill)
  const two=play(one,{promote:true,orders:{[a.id]:hit}})
  assert.equal(two.board[e.id].hp,e.hp-2)
  const again=order(two,a.id,o=>o.victim&&!o.skill)
  assert.equal(again.hits[0].amount,2)
  const three=play(two,{promote:true,orders:{[a.id]:again}})
  assert.equal(three.teams[seat].energy,0)
  assert.equal(three.board[a.id].hp,a.hp+4)
  assert.equal(c.maxHearts(three.board[a.id]),a.hp+4)
  assert.equal(three.teams[seat].rank,4)
  assert.throws(()=>play(three,{promote:true}),/promotion/)
 })
}

test('promotion reserves the same energy as a summon and stays private until reveal',()=>{
 const s=make('david'),t=s.teams[0]
 t.hand=['david','mulan']
 t.energy=3
 t.xp=1
 assert.throws(()=>run(s,{promote:true,drops:[{id:'david',k:0}]}),/promotion/)
 enter(s,'david',14)
 const plan={promote:true,drops:[{id:'mulan',k:7}]}
 assert.throws(()=>run(s,plan),/energy/)
 t.energy=4
 const before=structuredClone(s)
 const {next,scene}=c.resolveRound(s,[plan,{}])
 assert.deepEqual(s,before)
 assert.equal(next.teams[0].energy,3)
 assert.equal(next.board.mulan.rank,undefined)
 assert.equal(c.publicView(s,1).teams[0].rank,1)
 assert.equal(c.publicView(next,1).teams[0].hand,undefined)
 for(const seat of [0,1])assert.ok(c.sceneFor(scene,seat).events.some(e=>e.phase==='promotion'&&e.rank===2))
 assert.throws(()=>run(s,{promote:2}),/promotion/)
 t.xp=0
 assert.throws(()=>run(s,plan),/promotion/)
})

test('a revived captain keeps rank, returns at three HP and receives no duplicate bonus',()=>{
 const s=make('david'),t=s.teams[0]
 Object.assign(t,{rank:3,xp:3,played:['david'],dead:['david'],losses:1})
 t.hand=[]
 enter(s,'anubis',15)
 const revive=order(s,'anubis',o=>o.revive==='david')
 const next=run(s,{orders:{anubis:revive}})
 assert.equal(next.board.david.hp,3)
 assert.equal(next.board.david.rank,3)
 assert.equal(next.board.david.ready,false)
 const final=run(next,{promote:true})
 assert.equal(final.board.david.hp,5)
 assert.equal(c.maxHearts(final.board.david),7)
})

test('all planners consider a promotion when banked energy is the only spend',()=>{
 const s=make('david')
 s.round=14
 s.teams[0].xp=1
 enter(s,'david',8)
 const view=c.publicView(s,0)
 const plans=c.tacticalPlans(c.tacticalBoard(view,0),view.hand,c.styles.balanced,c.randomStream(9),10)
 assert.ok(plans.some(p=>p.promote))
 assert.ok(plans.some(p=>!p.promote))
 for(const method of ['easy',...c.policies]){
  const turns=Array.from({length:24},(_,i)=>i+1).map(seed=>c.chooseLevel(method,view,'balanced',seed,c.starter,{},24))
  assert.ok(turns.some(p=>p.promote),method)
  for(const p of turns)c.validate(s,0,p)
 }
})

for(const seat of [0,1])test('The sixth slot is lab-only and shared by drops, passengers and revivals · seat '+seat,()=>{
 for(const version of [c.rulesVersion,c.baseTrialVersion,c.captainRulesVersion]){
  const state=make('odysseus',version),team=state.teams[seat]
  const tile=(x,y)=>c.at(seat?6-x:x,y)
  const ids=['odysseus','anubis','mulan','tin','robin']
  const [horse,reviver]=ids.map((id,y)=>enter(state,id,tile(2,y+1),seat))
  Object.assign(team,{hand:['david','leonidas'],energy:9,dead:['aladdin']})
  const view=c.publicView(state,seat)
  const plans=c.tacticalPlans(c.tacticalBoard(view,seat),view.hand,c.styles.balanced,c.randomStream(3),12)
  const last={drops:[c.spawn('david',tile(0,0),seat)]}
  const special=u=>c.legal(state.board,u,state.round,c.boardIndex(state.board,[],state.teams,null,version))
  const passenger=special(horse).find(o=>o.passenger==='leonidas')
  const revive=special(reviver).find(o=>o.revive==='aladdin'&&o.k!==tile(0,0))
  for(const p of plans)c.validate(state,seat,p)
  if(version===c.rulesVersion){
   assert.throws(()=>c.validate(state,seat,last),/slot/)
   assert.equal(passenger,undefined)
   assert.equal(revive,undefined)
   assert.ok(plans.every(p=>!p.drops.length))
   continue
  }
  // A high-priority revival or Horse may take the last slot before drops.
  assert.ok(plans.some(p=>p.drops.length||Object.values(p.orders).some(o=>o.passenger||o.revive)))
  view.board[horse.id].ready=view.board[reviver.id].ready=false
  const ordinary=c.tacticalPlans(c.tacticalBoard(view,seat),view.hand,c.styles.balanced,c.randomStream(3),12)
  assert.ok(ordinary.some(p=>p.drops.length===1))
  for(const p of ordinary)c.validate(state,seat,p)
  for(const [id,o] of [[horse.id,passenger],[reviver.id,revive]]){
   assert.ok(o)
   const orders={[id]:o}
   c.validate(state,seat,{orders})
   assert.throws(()=>c.validate(state,seat,{...last,orders}),/slot/)
  }
  assert.throws(()=>c.validate(state,seat,{drops:[...last.drops,c.spawn('leonidas',tile(0,6),seat)]}),/slot/)
  const next=run(state,...(seat?[{},last]:[last,{}]))
  assert.equal(c.mine(next.board,seat).length,6)
  assert.deepEqual(c.tacticalBoard(next,seat).lanes,[])
 }
})
