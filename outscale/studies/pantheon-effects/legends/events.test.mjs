import {test} from 'node:test'
import assert from 'node:assert/strict'
import {actors,fixture,length,timing,square,atCell} from './events.js'
import {records} from './records.js'
const play=(id,trial,phase='cast',time=actors[id][phase])=>fixture({id,trial,phase,time})
test('review selection, duration, every home square and undo',()=>{
  assert.deepEqual(Object.keys(actors),['poseidon','hades','anubis','athena'])
  for(const id of Object.keys(actors))for(let home=0;home<7;home++){
    const s={id,home,phase:'summon',time:1160}
    assert.equal(length(s),1160)
    assert.equal(actors[id].tier,'Legendary')
    const {units,caster}=fixture(s)
    assert.equal(units.length,10)
    assert.equal(new Set(units.map(u=>u.x+7*u.y)).size,10)
    assert.equal(square([caster.x,caster.y]),'A'+(home+1))
    assert.equal(fixture({...s,undo:true}).units.length,9)
  }
})
test('all exchanges have consistent final hearts, armor and playable squares',()=>{
  const before=JSON.stringify(records)
  for(const [id,a] of Object.entries(actors)){
    for(const [trial] of a.trials)for(const phase of a.next?['cast','next']:['cast']){
      const v=play(id,trial,phase)
      const cells=new Set()
      for(const u of v.units){
        assert.equal(u.hp,u.final)
        assert.equal(u.armor,u.end)
        const k=v.steps.filter(m=>m.unit===u&&!m.clash).at(-1)?.to??u.k
        assert(k>=0&&k<49&&!cells.has(k))
        cells.add(k)
      }
      assert.equal(cells.size,id==='hades'&&phase==='next'?9:10)
      for(const t of [700,480,0,654])play(id,trial,phase,t)
      assert.deepEqual(play(id,trial,phase),v)
    }
  }
  assert.equal(before,JSON.stringify(records))
})
test('Breaking Wave respects the post-step strip and resistant squares',()=>{
  for(const [key,count] of [['crest',3],['block',2],['across',1],['evade',1]]){
    const {strip,steps,hits}=play('poseidon',key)
    const moved=steps.filter(m=>m.phase==='displace')
    assert.equal(moved.length,count)
    assert.equal(hits.length,0)
    assert.equal(strip.length,3)
    assert(moved.every(m=>strip.includes(m.from)&&m.to===m.from+1))
    if(key==='block')assert(!moved.some(m=>m.id==='r-hercules'))
    if(key==='across')assert.equal(moved[0].id,'r-blackbeard')
    if(key==='evade')assert(steps[1].end<moved[0].start)
  }
})
test('Shade stays on the casualty through planning and clears after movement',()=>{
  const shade=(p,t)=>play('hades','ally',p,t).shade
  assert.equal(shade('cast',timing.shade-1),null)
  assert.equal(square(atCell(shade('cast',2050).k)),'D4')
  assert.deepEqual(shade('cast',2050),shade('next',0))
  assert(shade('next',timing.clear-1))
  for(const [key] of actors.hades.trials){
    const {shade,steps}=play('hades',key,'next')
    assert.equal(shade,null)
    assert(steps.every(m=>m.to!==24&&m.end<timing.clear))
  }
})
test('each return fills exactly one slot with three hearts and no charge',()=>{
  for(const [key] of actors.anubis.trials){
    const {returned,units,steps}=play('anubis',key)
    assert.equal(returned.x,0)
    assert.equal(returned.id,key)
    assert.equal(returned.hp,3)
    assert.equal(units.filter(u=>u!==returned).length,9)
    assert.equal(steps.length,0)
    assert.equal(records['anubis-'+key].drop[0].ready,false)
  }
})
test('Aegis intercepts before movement, carries over, breaks or expires',()=>{
  const read=(time)=>play('athena','break','cast',time).guard.armor
  assert.equal(read(timing.give-1),0)
  assert.equal(read(timing.give),3)
  assert.equal(read(timing.guard),1)
  const give=play('athena','break')
  assert.equal(give.hits[0].loss,0)
  assert.equal(give.steps[0].to,25)
  for(const [key,hp] of [['break',4],['absorb',6],['wait',6]]){
    const first=play('athena',key,'next',0).guard
    assert.equal(first.k,25)
    assert.equal(first.armor,1)
    const last=play('athena',key,'next').guard
    assert.equal(last.armor,0)
    assert.equal(last.hp,hp)
  }
  assert.equal(play('athena','wait','next',timing.expire-1).guard.armor,1)
})
