import {test} from 'node:test'
import assert from 'node:assert/strict'
import {actors,fixture,impact,aid,atCell,length,square} from './events.js'
import {records} from './records.js'
const play=(id,trial,time=actors[id].cast)=>fixture({id,trial,time,phase:'cast'})
test('four per tier, prototype clocks and reversible home placements',()=>{
  const heroes=Object.keys(actors)
  assert.equal(heroes.length,8)
  for(const [tier,duration] of [['Common',620],['Rare',830]]){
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
      const k=v.steps.find(m=>m.unit===u&&!m.clash)?.to??u.k
      assert(!destinations.has(k))
      destinations.add(k)
      assert.equal(u.hp,u.final)
    }
    for(const t of [1112,523,0,253,734])play(id,key,t)
    assert.deepEqual(play(id,key),v)
    count++
  }
  assert.equal(count,25)
  assert.equal(before,JSON.stringify(records))
})
test('Shield Wall protects edge neighbors and has an optional counterstrike',()=>{
  const v=play('leonidas','strike')
  assert.deepEqual(v.wall.map(u=>u.id).sort(),['david','leonidas','mulan','robin'])
  assert.equal(v.hits.find(h=>h.from===v.caster).loss,2)
  assert.equal(play('leonidas','hold').hits.length,3)
  assert.equal(play('leonidas','breach').caster.hp,4)
})
test('Flank permits a scoring diagonal but respects shared claims',()=>{
  assert.equal(square(atCell(play('mulan','slip').steps[0].to)),'D3')
  assert(play('mulan','clash').steps.every(m=>m.clash))
  assert.equal(play('mulan','score').score,1)
})
test('Thread the Needle checks wounds at lock, then applies protection and healing',()=>{
  assert.equal(play('robin','guard').target.hp,1)
  assert.equal(play('robin','heal',impact.robin-1).target.hp,7)
  assert.equal(play('robin','heal').target.hp,4)
  assert.equal(play('robin','shield').hits[0].loss,0)
})
test('Field Dressing heals first and stops at maximum hearts',()=>{
  for(const [t,hp] of [[aid.nightingale-1,1],[aid.nightingale,4],[impact.nightingale,2]])
    assert.equal(play('nightingale','rescue',t).target.hp,hp)
  assert.equal(play('nightingale','cap').target.hp,6)
})
test('Three Heads checks three forward destinations after movement',()=>{
  for(const [trial,n] of [['pack',3],['leave',2],['empty',0]]){
    const v=play('cerberus',trial)
    assert.equal(v.hits.length,n)
    assert(v.steps.every(step=>step.end<impact.cerberus))
    assert(v.hits.every(e=>e.loss===2&&['D3','D4','D5'].includes(square(atCell(e.k)))))
  }
})
test('Boulder clears the intervening unit on either axis',()=>{
  for(const [trial,delta] of [['over',2],['side',14],['shield',2]]){
    const v=play('cyclops',trial)
    assert.equal(v.target.k-v.caster.k,delta)
    assert.equal(v.hits.length,1)
    assert.equal(v.hits[0].loss,trial==='shield'?0:3)
  }
})
test('Golden Touch respects the cap and only converts basic orders',()=>{
  for(const [trial,energy,hp] of [['gold',6,5],['cap',9,5],['skill',4,0]]){
    const v=play('midas',trial)
    assert.equal(v.energy[1],energy)
    assert.equal(v.caster.hp,hp)
  }
})
test('the grin catches one direct hit independently of a collision',()=>{
  const two=play('cheshire','two')
  assert.equal(two.fooled.name,'blackbeard')
  assert.equal(two.hits[0].from.name,'david')
  assert.equal(two.caster.hp,2)
  assert.equal(play('cheshire','area').caster.hp,1)
  const clash=play('cheshire','clash')
  assert.equal(clash.caster.hp,3)
  assert(clash.steps.every(m=>m.clash))
})
