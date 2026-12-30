// Run from the Ascend study with node --test check.mjs.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {frame} from './scene.js'
import {record,skills,descriptions} from './events.js'
import {cell} from './spells.js'
import {atlas} from './clips.js'

const root=new URL('./',import.meta.url)
const source=['../../../pantheon/','../reference/'].map(dir=>
  new URL(dir+'playtests/effect-fixtures.json',root)).find(f=>existsSync(f))
const fixtures=JSON.parse(readFileSync(source))
test('12 summons use unchanged atlas frames, every home, both maps, undo',()=>{
  assert.equal(Object.keys(descriptions).length,12)
  for(const id of Object.keys(descriptions))for(const day of [false,true])for(let home=0;home<7;home++){
    const s={id,day,phase:'summon',home,time:750}
    const {units,at}=frame(s)
    assert.equal(units.length,10)
    assert.equal(new Set(units.map(u=>u.k)).size,10)
    assert.equal(at[id].square,home*7)
    assert.ok(units.every(u=>atlas.fighters[u.name]&&u.max>0))
    assert.equal(frame({...s,undo:true}).units.length,9)
  }
})
for(const [id,skill] of Object.entries(skills))for(const [trial,[,end,,suffix]] of skill.trials.entries()){
  const name=skill.title+' · '+suffix
  test(name,()=>{
    const example=fixtures.examples.find(row=>row.name===name)
    assert.equal(fixtures.version,'pantheon-board-90-v3')
    for(const seat of [0,1])for(const day of [false,true])for(const crowd of [false,true]){
      const view=record(id,trial,seat),s={id,trial,phase:'cast',day,crowd}
      assert.deepEqual(view,example.viewers[seat])
      for(const reduced of [false,true]){
        const snapshot=frame({...s,time:end,reduced},view)
        const {units,at}=snapshot
        assert.equal(units.length,crowd?10:Object.keys(view.opening).length)
        assert.equal(new Set(units.map(u=>u.k)).size,units.length)
        for(const u of units){
          const p=at[u.id]
          assert.ok(Number.isFinite(p.x+p.y))
          assert.ok(atlas.fighters[u.name]?.[p.action])
          if(u.spectator)continue
          const final=view.final[u.id]
          if(!final){
            assert.equal(p.a,0)
            continue
          }
          const {x,y}=cell(s,final.k)
          assert.deepEqual([p.x,p.y,p.lift,u.hp,u.aegis||0],[x,y,0,final.hp,final.aegis||0],u.id)
        }
      }
      // Seeking backwards cannot mutate the authoritative viewer projection.
      for(const time of [700,34,952,0,1310,690,0])frame({...s,time},view)
      assert.deepEqual(view,example.viewers[seat])
    }
  })
}
test('Earthshaker collides, recoils and returns to D4 without a game step',()=>{
  for(const day of [false,true]){
    const v=record('hercules',1)
    const at=time=>frame({id:'hercules',phase:'cast',time,day,crowd:true},v)
    const tin=t=>at(t).at['r-tin']
    const mulan=t=>at(t).units.find(u=>u.id==='r-mulan')
    const {punch,impact,land}=at(0).cue.collision
    assert.ok(tin(punch).x<tin(789).x&&tin(789).x<tin(impact).x)
    assert.ok(tin(impact).x>=at(impact).at['r-mulan'].x-22)
    assert.ok(tin(impact).x>tin(1020).x&&tin(1020).x>tin(land).x)
    assert.equal(mulan(impact-1).hp,4)
    assert.equal(mulan(impact).hp,3)
    for(let t=0;t<=1500;t+=10)assert.equal(tin(t).square,24)
    assert.equal(tin(land).x,tin(0).x)
    assert.equal(v.steps.length,0)
    assert.equal(frame({id:'hercules',phase:'cast',time:900,day},record('hercules',0)).cue.collision,null)
  }
})
test('a plan naming a blocker cannot produce a bounce without both confirmed hits',()=>{
  for(const omitted of ['r-tin','r-mulan']){
    const view=structuredClone(record('hercules',1))
    view.events=view.events.filter(e=>e.phase!=='hit'||e.target!==omitted)
    const result=frame({id:'hercules',phase:'cast',time:915,day:true},view)
    assert.equal(result.cue.collision,null)
    assert.equal(result.at['r-tin'].x,cell({day:true},24).x)
  }
})
