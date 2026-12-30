import {test} from 'node:test'
import assert from 'node:assert/strict'
import {actors,fixture,length,square} from './events.js'

const view=(id,trial,phase='cast',time=3000)=>fixture({id,phase,time,trial,home:3})
const losses=v=>Object.fromEntries(v.units.filter(u=>u.loss).map(u=>[square([u.x,u.y]),u.loss]))
const petrified=v=>v.statues.map(u=>u.name)
const trials={
  medusa:['clear','guard','mirror','cover'],thor:['hold','move','fallen'],
  tesla:['enter','ally','blocked','empty'],wukong:['full','clones','flank','cover']
}
test('Only the second group is offered. Both Rares stay shorter than the Legendary and Mythic.',()=>{
  assert.deepEqual(Object.keys(actors),Object.keys(trials))
  assert.equal(actors.medusa.summon,actors.tesla.summon)
  assert.ok(actors.tesla.summon<actors.thor.summon&&actors.thor.summon<actors.wukong.summon)
})
test('Seven legal placements, five per seat, no overlap, undo removes only the new arrival',()=>{
  for(const id of Object.keys(actors)){
    for(let home=0;home<7;home++){
      const s={id,phase:'summon',home,time:0}
      const {units,caster}=fixture(s)
      assert.deepEqual([caster.x,caster.y],[0,home])
      assert.equal(units.filter(u=>u.foe).length,5)
      assert.equal(units.length,10)
      assert.equal(new Set(units.map(u=>square([u.x,u.y]))).size,10)
      assert.deepEqual(fixture({...s,undo:true}).units,units.slice(1))
    }
  }
})
test('Preview fixtures are seekable and never award damage twice on replay',()=>{
  for(const [id,cases] of Object.entries(trials))for(const trial of cases){
    for(const phase of actors[id].next?['cast','next']:['cast']){
      const s={id,trial,phase,time:length({id,phase})}
      const last=fixture(s),initial=fixture({...s,time:0})
      assert.equal(last.units.length,trial==='fallen'&&phase==='next'?9:10)
      assert.equal(new Set(last.units.map(u=>[u.x,u.y].join())).size,last.units.length)
      assert.equal(new Set(last.hits.map(h=>h.unit)).size,last.hits.length)
      for(const {unit,at,amount} of last.hits){
        assert.ok(unit.foe&&at<s.time)
        const index=last.units.indexOf(unit)
        assert.equal(fixture({...s,time:at-1}).units[index].loss,initial.units[index].loss)
        assert.equal(fixture({...s,time:at}).units[index].loss,initial.units[index].loss+amount)
      }
      assert.deepEqual(last,fixture(s))
    }
  }
})
test('Petrification stops at the first obstacle, supports mutual stone and deals no damage',()=>{
  assert.deepEqual(petrified(view('medusa','clear')),['athena'])
  assert.deepEqual(petrified(view('medusa','guard')),['hercules'])
  assert.deepEqual(petrified(view('medusa','mirror')),['medusa','medusa'])
  assert.deepEqual(petrified(view('medusa','cover')),[])
  for(const choice of trials.medusa)assert.deepEqual(losses(view('medusa',choice)),{})
})
test('Mjölnir stays on F4, starts its second pass there after movement and stops if Thor fell',()=>{
  const outward=view('thor','move')
  assert.deepEqual(outward.hammer,[5,3])
  assert.deepEqual(losses(outward),{E4:2,F4:2})
  assert.deepEqual(losses(view('thor','move','next',599)),{E4:2,F4:2})
  const moved=view('thor','move','next')
  assert.deepEqual(moved.move.to,[2,2])
  assert.deepEqual(losses(moved),{E4:4,F4:4,D3:2})
  assert.deepEqual(losses(view('thor','hold','next')),{E4:4,F4:4})
  const canceled=view('thor','fallen','next')
  assert.ok(canceled.dispel)
  assert.deepEqual(canceled.hits,[])
  assert.deepEqual(losses(canceled),losses(outward))
})
test('Static Trap marks an empty adjacent square and harms only a successful enemy entrant next round',()=>{
  const cast=view('tesla','enter')
  assert.deepEqual(cast.trap,[3,3])
  assert.ok(!cast.units.some(u=>u.x===3&&u.y===3))
  assert.deepEqual(cast.hits,[])
  const entered=view('tesla','enter','next')
  assert.equal(entered.hits.length,1)
  assert.deepEqual(entered.move.to,entered.trap)
  assert.equal(entered.hits[0].unit,entered.move.unit)
  assert.equal(entered.move.unit.loss,2)
  for(const trial of ['blocked','ally','empty'])assert.deepEqual(view('tesla',trial,'next').hits,[])
})
test('Monkey Army hits the rear pair, skips a missing flank and respects staff-only cover',()=>{
  const full=view('wukong','full')
  assert.deepEqual(losses(full),{F3:2,F4:3,F5:2})
  assert.deepEqual(new Set(full.hits.map(h=>h.at)),new Set([883]))
  assert.deepEqual(losses(view('wukong','flank')),{F3:2,F4:3})
  for(const trial of ['cover','clones'])assert.deepEqual(losses(view('wukong',trial)),{F3:2,F5:2})
})
