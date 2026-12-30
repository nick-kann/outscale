import {test} from 'node:test'
import assert from 'node:assert/strict'
import {actors,fixture,square,atCell,length,impact} from './events.js'
import {records} from './records.js'
const play=(id,trial,time=actors[id].cast)=>fixture({id,trial,time,phase:'cast'})
const losses=(id,key)=>play(id,key).hits.map(h=>h.loss)
const path=(id,key)=>play(id,key).steps.filter(m=>!m.clash).map(m=>square(atCell(m.to)))
const wounds=(id,key)=>play(id,key).hits.map(h=>h.unit.name)
test('22 new cards use tier clocks and seven reversible home placements',()=>{
  const ids=Object.keys(actors)
  assert.equal(ids.length,22)
  for(const [tier,n,duration] of [['Common',12,620],['Rare',8,830],['Legendary',2,1160]]){
    const heroes=ids.filter(id=>actors[id].tier===tier)
    assert.equal(heroes.length,n)
    for(const id of heroes)for(let home=0;home<7;home++){
      const s={id,home,phase:'summon',time:duration}
      assert.equal(length(s),duration)
      const {caster,units}=fixture(s)
      assert.equal(units.length,10)
      assert.equal(new Set(units.map(u=>u.x+u.y*7)).size,10)
      assert.equal(square([caster.x,caster.y]),'A'+(home+1))
      assert.equal(fixture({...s,undo:true}).units.length,9)
    }
  }
})
test('66 resolved examples have correct final cells and hearts and deterministic seeks',()=>{
  const start=JSON.stringify(records)
  let n=0
  for(const [id,a] of Object.entries(actors))for(const [key] of a.trials){
    const v=play(id,key),cells=new Set()
    assert.equal(v.units.length,10)
    assert.equal(v.fired,true)
    for(const m of v.steps)assert(m.end<=a.cast&&m.end>m.start)
    for(const u of v.units){
      assert.equal(u.hp,u.final,id+' '+key+' '+u.id)
      if(u.hp){
        const k=v.steps.filter(m=>m.unit===u&&!m.clash).at(-1)?.to??u.k
        assert(!cells.has(k))
        cells.add(k)
      }
    }
    for(const h of v.hits){
      assert(h.at>0&&h.at<a.cast)
      const hp=play(id,key,h.at-1).find(h.target).hp
      const sum=v.hits.filter(e=>e.target===h.target).reduce((n,e)=>n+e.loss,0)
      assert.equal(hp-play(id,key,h.at).find(h.target).hp,sum)
    }
    for(const t of [1181,0,919,631,10])play(id,key,t)
    assert.deepEqual(play(id,key).units,v.units)
    n++
  }
  assert.equal(n,66)
  assert.equal(JSON.stringify(records),start)
})
test('Drink Me misses at range and keeps close attacks',()=>{
  assert.deepEqual(losses('alice','miss'),[])
  assert.deepEqual(losses('alice','near'),[2])
  assert.deepEqual(losses('alice','both'),[2])
})
test('Crooked Hook resolves after retreat or fails into an occupied square',()=>{
  assert.deepEqual(path('hook','grab'),['D4'])
  assert.deepEqual(path('hook','run'),['E3','D4'])
  assert.equal(play('hook','block').steps[0].unit.name,'david')
  assert.equal(play('hook','block').steps.length,1)
})
test('Escape Act relocates before either shooter can hit',()=>{
  assert.deepEqual(path('houdini','left'),['A2'])
  assert.deepEqual(path('houdini','shot'),['A4'])
  assert.deepEqual(losses('houdini','shot'),[])
  assert(play('houdini','shot').steps[0].end<impact.houdini)
})
test('Bent Light binds Robin’s shot to the order and respects protection',()=>{
  const v=play('einstein','bend')
  assert.equal(v.link,v.hits[0].from)
  assert.equal(v.target.x-v.link.x,4)
  assert.deepEqual(losses('einstein','reach'),[2])
  assert.deepEqual(losses('einstein','aegis'),[0])
})
test('Clear Cut caps at five before applying shields',()=>{
  assert.deepEqual(['plain','split','wall'].map(k=>play('bunyan',k).hits[0].amount),[2,5,5])
  assert.deepEqual(losses('bunyan','wall'),[0])
})
test('Ambush returns to the starting square even after a knockout',()=>{
  assert.deepEqual(losses('shere','close'),[3])
  assert.equal(play('shere','finish').target.hp,0)
  assert.deepEqual(path('shere','finish'),[])
})
test('Break the Line enters the vacated square only on a knockout',()=>{
  assert.deepEqual(path('spartacus','break'),['D4'])
  for(const k of ['guard','stays'])assert.deepEqual(path('spartacus',k),[])
})
test('Silver Bolt checks healing on both relevant rounds',()=>{
  assert.equal(play('helsing','fresh',500).target.hp,7)
  assert.deepEqual(['fresh','last','normal'].map(k=>losses('helsing',k)[0]),[4,4,2])
})
test('Undertow follows a basic attack',()=>{
  assert(play('mermaid','tide').steps[0].start>impact.mermaid)
  assert.deepEqual(path('mermaid','short'),['D4'])
  assert.deepEqual(path('mermaid','hold'),[])
})
test('Safe Passage moves both partners or neither',()=>{
  assert.deepEqual(path('bigfoot','both'),['C4','C3'])
  assert.deepEqual(path('bigfoot','below'),['C4','C5'])
  assert.deepEqual(path('bigfoot','clash'),[])
})
test('Take the Blow transfers only the largest hit',()=>{
  assert.deepEqual(wounds('monster','two'),['monster','mulan'])
  assert.deepEqual(losses('monster','two'),[3,2])
  assert.equal(play('monster','heavy').caster.hp,1)
})
test('Shell applies a single limit for the volley and shows spent even on Hold',()=>{
  assert.deepEqual(losses('tortoise','hard'),[1])
  assert.deepEqual(losses('tortoise','pair'),[1,0])
  assert(play('tortoise','quiet').fired)
})
test('Companion Charge protects before resolving the collision',()=>{
  assert.deepEqual(losses('alexander','alone'),[2])
  assert.deepEqual(losses('alexander','clash'),[0])
  assert.deepEqual(path('alexander','clash'),['D4'])
})
test('Grapple punishes a movement attempt without canceling a committed attack',()=>{
  assert.deepEqual(losses('beowulf','lock'),[2])
  assert.deepEqual(wounds('beowulf','fight'),['beowulf'])
  assert.deepEqual(losses('beowulf','wait'),[])
})
test('Covering Fire checks retreat and final adjacency',()=>{
  assert.deepEqual(losses('napoleon','fire'),[2,2])
  assert.deepEqual(losses('napoleon','one'),[2])
  assert.deepEqual(losses('napoleon','side'),[])
})
test('Deduction grants three protection for a correct call',()=>{
  assert.deepEqual(losses('holmes','right'),[0])
  assert.equal(play('holmes','move').find('mulan').shield,3)
  assert.equal(play('holmes','wrong').find('mulan').shield,0)
})
test('Dive avoids a line shot and area damage',()=>{
  assert.deepEqual(path('nemo','deep'),['C6'])
  assert.deepEqual(path('nemo','up'),['C2'])
  assert.deepEqual(losses('nemo','area'),[])
})
test('Transformation survives the cost and preserves the bonus into a second exchange',()=>{
  assert.equal(play('jekyll','edge').caster.hp,1)
  assert.equal(play('jekyll','test').changes[0].bonus,2)
  assert.deepEqual(losses('jekyll','test'),[3])
})
test('Ice Trail waits for enemy entry and then freezes for the following round',()=>{
  assert.equal(play('frost','ice').marks[0].kind,'ice')
  assert.equal(play('frost','ally').marks[0].kind,'ice')
  assert.equal(play('frost','enter').marks.length,0)
  assert.equal(play('frost','enter').changes[0].frozen,true)
})
test('Mirror Shield returns Sleep Dust but still admits basic damage',()=>{
  assert(play('perseus','sleep').changes.some(u=>u.id==='r-sandman'&&u.sleep))
  assert.deepEqual(losses('perseus','hit'),[3])
})
test('Bifröst can contest a crossing or move to either home square',()=>{
  assert(play('heimdall','stop').steps.every(m=>m.clash))
  assert.deepEqual(path('heimdall','near'),['A4'])
  assert.deepEqual(path('heimdall','open'),['A3'])
})
test('Foresight only blinks on a basic aimed at the threatened ally',()=>{
  assert.deepEqual(path('merlin','blink'),['D3'])
  assert.equal(play('merlin','special').target.hp,0)
  assert.deepEqual(path('merlin','hold'),[])
})
