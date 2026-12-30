import test from 'node:test'
import assert from 'node:assert/strict'
import {actors,fixture,raw,length} from './events.js'
import {records} from './records.js'
import {atlas} from './clips.js'

test('Final group has exactly 13 Common and 9 Rare arrivals and 66 examples',()=>{
  const a=Object.values(actors)
  assert.equal(a.length,22)
  assert.equal(a.filter(f=>f.tier==='Common'&&f.summon===620).length,13)
  assert.equal(a.filter(f=>f.tier==='Rare'&&f.summon===830).length,9)
  assert.equal(Object.keys(records).length,66)
})
for(const [id,hero] of Object.entries(actors)){
  test(hero.name+' · '+hero.title,()=>{
    for(let home=0;home<7;home++){
      const s={id,phase:'summon',home,trial:'',time:0}
      const v=fixture(s)
      assert.equal(new Set(v.units.map(u=>u.k)).size,10)
      assert.equal(v.caster.k,home*7)
      assert.equal(fixture({...s,undo:true}).units.length,9)
    }
    for(const [trial] of hero.trials){
      const s={id,trial,phase:'cast'}
      const r=raw(s),copy=structuredClone(r)
      assert.ok(r)
      for(const time of [0,405,1008,1463,314,95,0,length(s)]){
        const v=fixture({...s,time})
        for(const u of v.units){
          assert.ok(atlas.fighters[u.name])
          assert.ok(Number.isInteger(u.hp)&&u.hp>=0&&u.hp<=u.max,u.id)
        }
        if(time===length(s)){
          const size=id==='odysseus'&&trial!=='1'?(trial==='0'?9:8):10
          assert.equal(v.units.length,size)
          assert.equal(new Set(v.units.map(u=>u.k)).size,size)
          for(const u of v.units){
            const final=v.end[u.id]
            assert.equal(u.hp,final?.hp??0)
            const step=v.steps.filter(m=>!m.clash&&m.id===u.id).at(-1)
            if(final)assert.equal(step?.to??u.k,final.k)
          }
          assert.deepEqual(fixture({...s,time:0,reduced:true}).units,v.units)
        }
      }
      assert.deepEqual(r,copy)
    }
  })
}
test('Only the next planning example may identify the Trojan Horse passenger',()=>{
  for(const k of [0,2]){
    const r=records['odysseus'+k]
    assert.doesNotMatch(JSON.stringify(r),/mulan|passenger/i)
    assert.equal(r.horses.length,k?0:1)
  }
  assert.equal(records.odysseus1.opening.find(u=>u.id==='mulan').k,24)
})
test('Persistent marks, collisions, linked displacement and conditional HP',()=>{
  assert.equal(records.pigs0.marks[0].life,2)
  assert.deepEqual(records.pigs1.marks,[])
  assert.equal(records.snowqueen0.marks.length,2)
  assert.equal(records.snowqueen2.marks.length,0)
  assert.equal(records.achilles0.marks[0].kind,'duel')
  assert.equal(records.achilles1.events[0].loss,5)
  assert.equal(records.achilles2.events[0].loss,3)
  assert.equal(records.sandman1.final.find(u=>u.id==='r-blackbeard').sleep,true)
  assert.ok(!records.sandman2.final.some(u=>u.sleep))
  assert.deepEqual(records.piper1.steps.map(m=>m.to),[25,24])
  assert.equal(records.piper2.steps.length,0)
  assert.equal(records.earhart2.events.filter(e=>e.phase==='hit').length,0)
  assert.equal(records.dracula1.heals.dracula,1)
  assert.equal(records.dracula2.heals.dracula,undefined)
  assert.equal(records.tinker0.final.find(u=>u.id==='mulan').aegis,3)
  assert.equal(records.hannibal2.steps.every(m=>m.clash),true)
  assert.equal(records.baba2.steps.length,2)
})
