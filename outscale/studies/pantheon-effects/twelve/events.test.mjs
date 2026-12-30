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
  assert.equal(count,36)
  assert.equal(before,JSON.stringify(records))
})
const losses=(id,key)=>play(id,key).hits.map(h=>h.loss)
const path=(id,key)=>play(id,key).steps.filter(m=>!m.clash).map(m=>square(atCell(m.to)))
const forced=(id,key)=>play(id,key).steps.filter(m=>m.phase==='displace'&&!m.clash).map(m=>m.id)
test('Giant Slayer passes the intervening fighter and respects Aegis',()=>{
  assert.equal(play('david','over',impact.david-1).target.hp,7)
  assert.equal(play('david','over',impact.david).target.hp,4)
  assert.deepEqual(losses('david','shield'),[0])
  assert.equal(play('david','finish').target.hp,0)
})
test('Broadside hits each occupant on either axis and skips gaps',()=>{
  for(const key of ['line','down'])assert.deepEqual(losses('blackbeard',key),[2,2,2])
  assert.deepEqual(play('blackbeard','gap').hits.map(h=>h.target),['r-david','r-leonidas'])
})
test('Riveted Plate absorbs two once a ranged hit triggers it',()=>{
  for(const [key,fired,hp] of [['volley',true,4],['near',false,4],['spent',false,5]]){
    const v=play('tin',key)
    assert.equal(v.fired,fired)
    assert.equal(v.caster.hp,hp)
  }
})
test('Harpoon reels after movement and deals damage even when blocked',()=>{
  assert.deepEqual(path('ahab','drag'),['E4'])
  assert.deepEqual(path('ahab','step'),['G4','F4'])
  assert.deepEqual(forced('ahab','block'),[])
  assert.deepEqual(losses('ahab','block'),[1])
})
test('Blood Hunt requires survival and can be spent at full health',()=>{
  assert.equal(play('werewolf','feed',healing-1).caster.hp,2)
  assert.equal(play('werewolf','feed',healing).caster.hp,4)
  const full=play('werewolf','full')
  assert(full.fired&&full.heal===0)
  const trade=play('werewolf','fallen')
  assert(!trade.fired&&!trade.target.hp&&!trade.caster.hp)
})
test('Rally protects wounded allies, with extra protection ahead',()=>{
  assert.deepEqual(play('joan','safe').group.map(u=>[u.id,u.shield]),[['leonidas',2],['mulan',1],['robin',1]])
  assert.deepEqual(losses('joan','line'),[0,0])
  assert.deepEqual(losses('joan','rear'),[0])
})
test('Bull Rush stops short of a target, or travels two open squares',()=>{
  assert.deepEqual(path('minotaur','rush'),['D4'])
  assert.deepEqual(path('minotaur','near'),[])
  for(const key of ['rush','near'])assert.deepEqual(losses('minotaur',key),[3])
  assert.deepEqual(path('minotaur','run'),['E4'])
  assert.deepEqual(losses('minotaur','run'),[])
})
test('Air Lift respects claimed landing squares and preserves wounds',()=>{
  assert.deepEqual(path('pegasus','lift'),['C3'])
  assert.deepEqual(path('pegasus','other'),['C5'])
  assert.deepEqual(forced('pegasus','block'),[])
  for(const k of ['lift','other','block'])assert.equal(play('pegasus',k).target.hp,2)
})
test('Lion’s Blow resolves shield and overkill before displaying losses',()=>{
  assert.deepEqual(['smash','wall','finish'].map(key=>play('hercules',key).target.hp),[1,4,0])
})
test('Sunshaft resolves both clear diagonals and a fully shielded target',()=>{
  for(const [key,sq,loss] of [['short','D4',3],['long','F2',3],['shield','F2',0]]){
    const v=play('apollo',key)
    assert.equal(square(atCell(v.target.k)),sq)
    assert.equal(v.hits[0].loss,loss)
  }
})
test('Battle Frenzy gains damage at two adjacent enemies',()=>{
  assert.deepEqual(losses('ares','one'),[1])
  assert.deepEqual(losses('ares','pair'),[2,2])
  assert.deepEqual(losses('ares','surround'),[2,2,2,2])
})
test('Switch Places uses post-step positions and requires adjacency',()=>{
  assert.deepEqual(path('loki','swap'),['E5','E4'])
  assert.deepEqual(path('loki','move'),['F4','F5','F5','F4'])
  assert.deepEqual(forced('loki','split'),[])
})
