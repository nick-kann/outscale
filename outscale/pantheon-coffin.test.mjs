import assert from 'node:assert/strict'
import test from 'node:test'
import c from './pantheon/board/core.cjs'

for(const s of [0,1]){
 const tile=(x,y=2)=>c.at(s?6-x:x,y)
 const mine=id=>s?'r-'+id:id
 const foe=id=>s?id:'r-'+id
 const drac=mine('dracula'),enemy=foe('hercules')
 const coffin=state=>state.marks.find(m=>m.kind==='coffin'&&m.id===drac)
 const options=(state,id)=>c.legal(state.board,state.board[id],state.round,
  c.boardIndex(state.board,state.marks,state.teams,null,state.version))
 function add(state,id,k,hp){
  state.board[id]=c.spawn(id,k,id.startsWith('r-'),hp)
 }
 function setup(version=c.captainRulesVersion){
  const state=c.createMatch([c.starter,c.starter],482,null,version)
  add(state,drac,tile(0),1)
  if(version===c.captainRulesVersion){
   Object.assign(state.teams[s],{captain:'dracula',rank:4,played:['dracula']})
   state.board[drac].rank=4
  }
  return state
 }
 function play(state,id,kind,k){
  const plans=[{orders:{}},{orders:{}}]
  if(id){
   const o=options(state,id).find(o=>o.kind===kind&&o.k===k)
   assert.ok(o,[id,kind,k].join(' '))
   plans[+state.board[id].foe].orders[id]=o
  }
  const before=structuredClone(state)
  const {scene,next}=c.resolveRound(state,plans)
  const fast=c.exchange(state,plans.map((p,i)=>c.validate(state,i,p)),false)
  for(const key of Object.keys(fast))assert.deepEqual(fast[key],key==='final'?next.board:scene[key],key)
  assert.deepEqual(before,state)
  return next
 }
 const leaveHome=()=>play(setup(),drac,'walk',tile(1))
 function pending(){
  const state=leaveHome()
  add(state,enemy,tile(2))
  return play(state,enemy,'hit',tile(1))
 }
 test('Coffin Run, seat '+s+' · two delayed returns, one soul, spent Bite, same captain rank',()=>{
  let state=leaveHome()
  assert.equal(coffin(state).k,tile(1))
  add(state,enemy,tile(2))
  add(state,mine('reaper'),tile(0,5))
  for(let i=2;i>=0;i--){
   state=play(state,enemy,'hit',tile(1))
   assert.equal(state.board[drac],undefined)
   assert.equal(state.board[mine('reaper')].souls,1)
   assert.ok(state.marks.some(m=>m.kind==='grave'&&m.id===drac))
   assert.deepEqual(state.teams[s].dead,['dracula'])
   if(!i)break
   assert.equal(coffin(state).returns,i)
   assert.equal(coffin(state).pending,true)
   state=play(state)
   assert.deepEqual(state.teams[s].dead,[])
   assert.ok(!state.marks.some(m=>m.kind==='grave'&&m.id===drac))
   const u=state.board[drac]
   assert.deepEqual([u.k,u.hp,u.ready,u.revived,u.rank],[tile(1),3,false,true,4])
  }
  assert.equal(coffin(state),undefined)
  assert.equal(play(state).board[drac],undefined)
 })
 test('Coffin Run, seat '+s+' · a rival may break it before or after defeat',()=>{
  let state=play(leaveHome(),drac,'walk',tile(2))
  assert.equal(coffin(state).k,tile(1))
  add(state,enemy,tile(1,3))
  state=play(state,enemy,'walk',tile(1))
  assert.equal(coffin(state),undefined)
  state=play(state,enemy,'hit',tile(2))
  assert.equal(coffin(state),undefined)
  assert.equal(play(state).board[drac],undefined)
  state=play(pending(),enemy,'walk',tile(1))
  assert.equal(coffin(state),undefined)
  assert.equal(state.board[drac],undefined)
  add(state,mine('anubis'),tile(2,3))
  const revive=options(state,mine('anubis')).find(o=>o.revive==='dracula')
  assert.ok(revive)
  state=play(state,mine('anubis'),revive.kind,revive.k)
  state=play(state,drac,'walk',state.board[drac].k+(s?-1:1))
  assert.equal(coffin(state),undefined)
 })
 test('Coffin Run, seat '+s+' · reserve one slot, prohibit duplicate revives and blocked returns',()=>{
  let state=pending()
  add(state,mine('anubis'),tile(2,3))
  state.teams[s].dead.push('mulan')
  const revives=options(state,mine('anubis')).filter(o=>o.revive)
  assert.ok(revives.length&&revives.every(o=>o.revive==='mulan'))
  add(state,mine('odysseus'),tile(1,3))
  add(state,mine('tin'),tile(1,4))
  add(state,mine('ra'),tile(1,5))
  Object.assign(state.teams[s],{hand:['david'],energy:9})
  assert.ok(options(state,mine('anubis')).some(o=>o.revive))
  assert.ok(options(state,mine('odysseus')).some(o=>o.passenger))
  assert.doesNotThrow(()=>c.validate(state,s,{drops:[{id:mine('david'),k:tile(0,0)}]}))
  add(state,mine('robin'),tile(1,6))
  assert.ok(!options(state,mine('anubis')).some(o=>o.revive))
  assert.ok(!options(state,mine('odysseus')).some(o=>o.passenger))
  assert.throws(()=>c.validate(state,s,{drops:[{id:mine('david'),k:tile(0,0)}]}),/slot/)
  assert.deepEqual(c.tacticalBoard(state,s).lanes,[])
  state=play(state,mine('odysseus'),'walk',tile(1))
  assert.equal(coffin(state),undefined)
  assert.equal(state.board[drac],undefined)
  assert.ok(state.teams[s].dead.includes('dracula'))
 })
 test('Coffin Run, seat '+s+' · Ra saves the first life without spending a return',()=>{
  let state=leaveHome()
  add(state,mine('ra'),tile(1,3))
  add(state,enemy,tile(2))
  state=play(state,enemy,'hit',tile(1))
  assert.equal(state.board[drac].hp,3)
  assert.equal(coffin(state).pending,false)
  assert.equal(coffin(state).returns,2)
  assert.deepEqual(state.teams[s].dead,[])
 })
 test('Coffin Run, seat '+s+' · a late pending return prevents an empty-board draw',()=>{
  let state=leaveHome()
  state.round=19
  state.marks.push({kind:'odin',id:foe('odin'),foe:!s,lane:2,due:true})
  state=play(state)
  assert.equal(state.winner,null)
  assert.deepEqual(state.board,{})
  assert.equal(coffin(state).pending,true)
  state=play(state)
  assert.equal(state.board[drac].hp,3)
  assert.equal(state.winner,-1)
 })
 test('Coffin Run, seat '+s+' · the horse reveals its coffin only at the next position',()=>{
  const state=setup()
  delete state.board[drac]
  Object.assign(state.teams[s],{played:['odysseus'],hand:['dracula'],energy:4})
  const rider=mine('odysseus')
  add(state,rider,tile(0))
  const horse=options(state,rider).find(o=>o.passenger==='dracula')
  const plans=[{orders:{}},{orders:{}}]
  plans[s].orders[rider]=horse
  const {scene,next}=c.resolveRound(state,plans)
  assert.equal(coffin(next).k,horse.k)
  assert.ok(!JSON.stringify(c.sceneFor(scene,1-s)).includes('dracula'))
 })
 test('Coffin Run, seat '+s+' · a ridge pushing a rival onto the coffin breaks it',()=>{
  let state=setup()
  state.board[drac].k=tile(4)
  state=play(state)
  assert.equal(coffin(state).k,tile(4))
  state.map='valley'
  state.round=3
  add(state,enemy,tile(3))
  state=play(state,drac,'walk',tile(5))
  assert.equal(state.board[enemy].k,tile(4))
  assert.equal(coffin(state),undefined)
 })
 test('Coffin Run, seat '+s+' · ordinary board unchanged',()=>{
  assert.equal(coffin(play(setup(c.rulesVersion),drac,'walk',tile(1))),undefined)
 })
}
