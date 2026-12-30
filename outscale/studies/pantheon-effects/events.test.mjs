import test from 'node:test'
import assert from 'node:assert/strict'
import {sample,lineup} from './events.js'

const fixtures={home:3,holds:new Set(['zeus','athena']),trial:'shot'}
const view=(clip,time,options={},target)=>sample({...fixtures,clip,time,...options},target)
const targets=[[3,2],[3,4],[2,3],[4,3]]

test('The projected opponent timeline carries no hidden step through movement',()=>{
  for(const trial of ['shot','area','block'])for(const time of [0,804,805,1200,1480,1829]){
    const one=view('vanish',time,{trial})
    for(const target of targets)assert.deepEqual(view('vanish',time,{trial},target),one)
    if(time>=805){
      assert.equal(one.units.find(u=>u.id==='invisible'),undefined)
      assert.equal(one.event.cell,undefined)
    }
  }
})
test('Only the end of the round publishes a survivor location',()=>{
  for(const target of targets)for(const trial of ['shot','area','block']){
    const result=view('vanish',1830,{trial},target)
    const u=result.units.find(u=>u.id==='invisible')
    assert.deepEqual([u.col,u.row],trial==='block'?[3,3]:target)
    assert.equal(u.loss,trial==='area'?2:0)
  }
  assert.equal(view('vanish',1140).event.directMiss,true)
})
test('Palm stays armed across planning, hits after movement, and drops on knockout',()=>{
  for(const holds of [fixtures.holds,new Set(),new Set(lineup.slice(5).map(([id])=>id))]){
    const a=view('cast',2050,{holds}),b=view('resolve',1319,{holds}),c=view('resolve',1320,{holds})
    assert.equal(a.warning,true)
    assert.equal(b.warning,true)
    assert.equal(c.warning,false)
    for(const [i,u] of c.units.entries()){
      assert.equal(a.units[i].loss,0)
      assert.equal(b.units[i].loss,0)
      assert.equal(u.loss,u.enemy?(holds.has(u.id)?1:3):0)
      assert.equal(u.loss,a.units[i].expected)
      assert.equal(u.loss,b.units[i].expected)
    }
    const stopped=view('cancel',820,{holds})
    assert.equal(stopped.units.length,9)
    assert.ok(stopped.units.every(u=>!u.expected&&!u.loss&&u.id!=='buddha'))
  }
})
test('All 14 summon fixtures have ten unique occupied squares',()=>{
  for(const clip of ['arrival','lotus'])for(let home=0;home<7;home++){
    const {units}=view(clip,999,{home})
    assert.equal(units.length,10)
    assert.equal(new Set(units.map(u=>[u.col,u.row].join())).size,10)
    const entrant=units.find(u=>u.summon)
    assert.deepEqual([entrant.col,entrant.row],[0,home])
  }
})
