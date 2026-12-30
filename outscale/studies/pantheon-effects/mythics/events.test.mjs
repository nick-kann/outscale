import {test} from 'node:test'
import assert from 'node:assert/strict'
import {actors,length,fixture,timing} from './events.js'
import {records} from './records.js'
const cast=(id,trial,time=9999,phase='cast')=>fixture({id,trial,time,phase})
test('Only the remaining four Mythics, full boards, every home and reversible placement',()=>{
  assert.deepEqual(Object.keys(actors),['zeus','odin','reaper','ra'])
  for(const id of Object.keys(actors))for(let home=0;home<7;home++){
    const s={id,home,phase:'summon',time:0}
    assert.equal(length(s),1660)
    const v=fixture(s)
    assert.equal(v.units.length,10)
    assert.equal(v.units.filter(u=>u.foe).length,5)
    assert.equal(new Set(v.units.map(u=>u.x+u.y*7)).size,10)
    assert.deepEqual(fixture({...s,undo:true}).units,v.units.slice(0,-1))
    assert.equal(v.hits.length,0)
  }
})
test('All 16 public recordings preserve opening and final engine health after seek and replay',()=>{
  assert.equal(Object.keys(records).length,16)
  for(const [key,r] of Object.entries(records)){
    const [id,trial]=key.split('-')
    const phase=id==='odin'&&trial!=='mark'?'next':'cast'
    const s={id,phase,trial}
    assert.equal(r.units.length,10)
    const end=cast(id,trial,length(s),phase)
    assert.deepEqual(end.units.map(u=>u.hp),r.units.map(u=>u.final))
    assert.deepEqual(cast(id,trial,0,phase).units.map(u=>u.hp),r.units.map(u=>u.hp))
    assert.deepEqual(end,cast(id,trial,length(s),phase))
    for(const h of end.hits){
      assert.ok(h.at<length(s))
      assert.equal(cast(id,trial,h.at,phase).units.find(u=>u.id===h.target).hp,h.hp)
    }
  }
})
test('Chain Lightning uses the selected ordered path with diagonal links and simultaneous damage',()=>{
  const v=cast('zeus','chain')
  assert.deepEqual(v.chain.map(u=>u.name),['hercules','athena','blackbeard'])
  assert.deepEqual(v.hits.map(h=>h.loss),[3,2,1])
  assert.ok(v.hits.every(h=>h.at===timing.zeus))
  assert.equal(cast('zeus','pair').hits.length,2)
  assert.equal(cast('zeus','single').hits.length,1)
  assert.deepEqual(cast('zeus','shield').hits.map(h=>h.loss),[0,2,1])
})
test('Gungnir remains in lane 4 through planning, resolves after movement and survives Odin',()=>{
  const follow=trial=>cast('odin',trial,2120,'next')
  assert.equal(cast('odin','mark').hits[0].loss,2)
  assert.equal(cast('odin','mark').lane,3)
  assert.equal(follow('dodge').hits.length,0)
  assert.deepEqual(follow('cross').hits.map(h=>h.k).sort(),[21,25,26])
  const v=follow('fallen')
  assert.equal(v.caster.hp,0)
  assert.deepEqual(v.hits.map(h=>h.loss),[1,3,3])
  assert.equal(follow('hold').hits.length,2)
})
test('Last Hour bypasses Aegis but respects plate and prior healing',()=>{
  const target=trial=>cast('reaper',trial).hits[0].unit
  assert.equal(target('pierce').shield,3)
  assert.equal(target('pierce').hp,0)
  assert.equal(target('plate').hp,2)
  assert.equal(target('heal').protected,6)
  assert.equal(target('heal').hp,3)
})
test('Sunrise brings back one eligible ally in place only when Ra survives',()=>{
  for(const choice of ['rise','two']){
    const before=cast('ra',choice,timing.save-1),after=cast('ra',choice,timing.save)
    assert.equal(before.saved[0].hp,0)
    assert.equal(after.saved.length,1)
    assert.equal(after.saved[0].id,'leonidas')
    assert.equal(after.saved[0].hp,3)
    assert.equal(after.saved[0].k,before.saved[0].k)
    assert.equal(after.steps.length,0)
  }
  assert.equal(cast('ra','two').units.find(u=>u.id==='robin').hp,0)
  for(const choice of ['range','fallen'])assert.equal(cast('ra',choice).saved.length,0)
})
