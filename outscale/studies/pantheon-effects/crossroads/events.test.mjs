import {test} from 'node:test'
import assert from 'node:assert/strict'
import {actors,fixture,impact,healing,atCell,length,square} from './events.js'
import {records} from './records.js'
const play=(id,trial,time=actors[id].cast)=>fixture({id,trial,time,phase:'cast'})
test('four per tier, prototype clocks and reversible home placements',()=>{
  const heroes=Object.keys(actors)
  assert.equal(heroes.length,12)
  for(const [tier,duration] of [['Common',620],['Rare',830],['Legendary',1160]]){
    const group=heroes.filter(id=>actors[id].tier===tier)
    assert.equal(group.length,4)
    for(const id of group)for(let home=0;home<7;home++){
      const s={id,home,phase:'summon',time:duration}
      assert.equal(length(s),duration)
      const {units,caster}=fixture(s)
      assert.equal(units.length,10)
      assert.equal(new Set(units.map(u=>u.x+u.y*7)).size,10)
      assert.equal(square([caster.x,caster.y]),'A'+(home+1))
      assert.equal(fixture({...s,undo:true}).units.length,9)
    }
  }
})
test('all recorded outcomes are stable across seeks and match after-resolution HP',()=>{
  const before=JSON.stringify(records)
  let count=0
  for(const [id,a] of Object.entries(actors))for(const [key] of a.trials){
    const v=play(id,key)
    assert.equal(v.units.length,10)
    const destinations=new Set()
    for(const u of v.units){
      const k=v.steps.filter(m=>m.unit===u&&!m.clash).at(-1)?.to??u.k
      assert(!destinations.has(k))
      destinations.add(k)
      assert.equal(u.hp,u.final)
    }
    for(const t of [1112,523,0,253,734])play(id,key,t)
    assert.deepEqual(play(id,key),v)
    count++
  }
  assert.equal(count,37)
  assert.equal(before,JSON.stringify(records))
})
const loss=(id,key)=>play(id,key).hits.map(h=>h.loss)
const path=(id,key)=>play(id,key).steps.filter(m=>!m.clash).map(m=>square(atCell(m.to)))
test('health changes follow the recorded order across distinct impact times',()=>{
  for(const [id,a] of Object.entries(actors))for(const [key] of a.trials){
    const v=play(id,key)
    for(const hit of v.hits){
      const health=t=>play(id,key,t).units.find(u=>u.id===hit.unit.id).hp
      assert.equal(health(hit.at-1)-health(hit.at),hit.loss)
      assert.equal(health(hit.at),hit.hp)
    }
    for(const g of v.gains){
      const health=t=>play(id,key,t).units.find(u=>u.id===g.unit.id).hp
      assert.equal(health(g.at)-health(g.at-1),g.n)
    }
  }
})
test('Magic Carpet clears either team and respects a shared destination',()=>{
  assert.deepEqual(path('aladdin','guard'),['E4'])
  assert.deepEqual(path('aladdin','friend'),['E4'])
  assert.deepEqual(path('aladdin','clash'),[])
  assert.equal(play('aladdin','clash').steps.filter(m=>m.clash).length,2)
})
test('Catch Me reveals both open options, then chooses only one',()=>{
  for(const key of ['far','near','clash'])assert.deepEqual(play('gingerbread',key,0).hints.map(k=>square(atCell(k))),['C2','C3'])
  assert.deepEqual(path('gingerbread','far'),['C3'])
  assert.deepEqual(path('gingerbread','near'),['C2'])
  assert.deepEqual(path('gingerbread','clash'),[])
})
test('Quick Draw precedes the basic volley and can cancel a shot',()=>{
  const v=play('billy','duel',impact.billy)
  assert.equal(v.target.hp,3)
  assert.equal(v.caster.hp,3)
  assert.deepEqual(v.hits.map(h=>h.phase),['quick','hit'])
  assert.equal(play('billy','duel').caster.hp,1)
  assert.deepEqual(loss('billy','quick'),[2])
  assert.equal(play('billy','quick').target.hp,0)
  assert.deepEqual(loss('billy','wait'),[])
})
test('Disarming Slash reduces a signature, while a basic still hits for three',()=>{
  for(const key of ['break','basic'])assert.deepEqual(loss('zorro',key),[3,1])
  assert.equal(play('zorro','break').reply,'signature')
  assert.equal(play('zorro','basic').reply,'hit')
  assert.deepEqual(loss('zorro','quiet'),[1])
})
test('Pursuit tests resolved movement, including a blocked retreat',()=>{
  const v=play('horseman','flee')
  assert.equal(v.hits[0].at>v.steps[0].end,true)
  assert.equal(square(atCell(v.hits[0].k)),'F4')
  assert.equal(v.target.hp,2)
  for(const k of ['hold','clash'])assert.deepEqual(loss('horseman',k),[])
})
test('Two Swords only parries a basic attack on Musashi',()=>{
  assert.equal(play('musashi','parry').target.hp,4)
  assert.equal(play('musashi','parry').caster.hp,5)
  assert.equal(play('musashi','special').caster.hp,0)
  assert.deepEqual(loss('musashi','hold'),[])
})
test('Divide tests touching after movement including diagonal contact',()=>{
  for(const k of ['pair','diagonal'])assert.deepEqual(loss('suntzu',k),[2,2])
  assert.deepEqual(path('suntzu','diagonal'),['F5'])
  assert.deepEqual(loss('suntzu','split'),[])
})
test('Encircle checks flanking and then protection',()=>{
  assert.deepEqual(['flank','alone','guard'].map(k=>play('genghis',k).hits[0].amount),[4,1,4])
  assert.deepEqual(['flank','alone','guard'].map(k=>play('genghis',k).hits[0].loss),[4,1,1])
})
test('one wish per trial with Life before damage, basic Power and post-step Freedom',()=>{
  assert.equal(play('genie','life',healing-1).target.hp,2)
  assert.equal(play('genie','life',healing).target.hp,6)
  assert.equal(play('genie','life').target.hp,3)
  assert.equal(play('genie','power').hits[0].from.name,'leonidas')
  assert.deepEqual(loss('genie','power'),[4])
  assert.deepEqual(path('genie','free'),['C4','C3'])
  assert.deepEqual(play('genie','clash').steps.map(m=>m.unit.name),['blackbeard'])
})
test('Winged Sandals ends next to an ally or loses a contested square',()=>{
  for(const key of ['dash','short']){
    const v=play('hermes',key)
    const [x,y]=atCell(v.steps[0].to)
    assert(v.units.some(u=>u!==v.caster&&!u.foe&&Math.abs(u.x-x)+Math.abs(u.y-y)===1))
  }
  assert.deepEqual(path('hermes','clash'),[])
})
test('Guardian Wings strikes around Michael only after absorption',()=>{
  assert.deepEqual(loss('michael','guard'),[0,1,1])
  assert.deepEqual(loss('michael','heavy'),[1,1,1])
  const [hit,...reply]=play('michael','heavy').hits
  assert(reply.every(h=>h.from.id==='michael'&&h.at>hit.at))
  assert.equal(play('michael','safe').target.shield,2)
  assert.deepEqual(loss('michael','safe'),[])
})
test('Special Delivery restores one to each chosen ally in distinct lanes',()=>{
  for(const [i,k] of ['one','two','three'].entries()){
    const v=play('santa',k)
    assert.equal(v.gains.length,i+1)
    assert.equal(new Set(v.gains.map(e=>e.unit.y)).size,i+1)
    assert(v.gains.every(g=>g.n===1&&g.unit.start<g.unit.max))
  }
})
