import assert from 'node:assert/strict'
import test from 'node:test'
import {createRequire} from 'node:module'
import c from './pantheon/board/core.cjs'
import {chargeCase} from './pantheon/board/tests/charges.mjs'

const {Legendary,Rare}=createRequire(import.meta.url)('./pantheon/board/rarities.json')
const eq=assert.deepEqual
const tile=s=>c.at(s.charCodeAt(0)-65,Number(s[1])-1)
const skills=(state,id,aim=[])=>c.legal(state.board,state.board[id],state.round,
 c.boardIndex(state.board,state.marks,state.teams,null,state.version),undefined,aim)
const cast=(k,extra)=>({skill:true,...(k?{k:tile(k)}:{}),...extra})
const step=k=>({kind:'walk',k:tile(k)})
const hit=k=>({kind:'hit',k:tile(k)})
function setup(rank,rows){
 const state=c.createMatch([c.starter,c.starter],482,null,c.captainRulesVersion)
 const captain=rows[0][0]
 Object.assign(state.teams[0],{captain,rank,xp:3,energy:9})
 for(const [id,k,hp] of rows){
  const u=c.spawn(id,tile(k),id.startsWith('r-'))
  if(id===captain)u.rank=rank
  u.hp=hp??c.maxHearts(u)
  state.board[id]=u
 }
 return state
}
// Validate empty, linked and active orders the same way as the game. All
// fixtures compare the search result and authoritative replay automatically.
function play(state,choices={},promotion=-1){
 const plans=[{orders:{}},{orders:{}}]
 if(promotion>=0)plans[promotion].promote=true
 for(const [id,pick] of Object.entries(choices)){
  const o=skills(state,id,pick.tileShot?[pick.k]:[]).find(o=>!!o.skill===!!pick.skill&&Object.keys(pick).every(k=>o[k]===pick[k]))
  assert.ok(o,id+' '+JSON.stringify(pick))
  plans[+state.board[id].foe].orders[id]=o
 }
 const before=structuredClone(state)
 const result=c.resolveRound(state,plans)
 const fast=c.exchange(state,plans.map((p,s)=>c.validate(state,s,p)),false)
 for(const key of Object.keys(fast))eq(fast[key],result.scene[key],key)
 eq(state,before)
 return result
}
test('39 Rare and Legendary cards resolve on either seat at all ranks, including spent-charge promotions',()=>{
 for(const type of [...Legendary,...Rare])for(const side of [false,true]){
  for(const rank of [1,2,3,4]){
   const {s,id}=chargeCase(type,side)
   s.version=c.captainRulesVersion
   for(const t of s.teams)Object.assign(t,{rank:1,xp:3})
   Object.assign(s.teams[+side],{captain:type,rank})
   s.board[id].rank=rank
   const options=skills(s,id)
   eq(new Set(options.map(c.optionKey)).size,options.length,type)
   const action=['werewolf','achilles'].includes(type)?hit(c.label(s.board[side?'hercules':'r-hercules'].k)):cast()
   const {scene}=play(s,{[id]:action})
   eq(scene.fired.includes(id),type!=='achilles',type)
   if(type==='achilles')eq(options.some(o=>o.skill),false)
   if(rank===2||rank===3){
    s.board[id].ready=false
    const {next}=play(s,{},+side)
    eq(next.board[id].rank,rank+1,type)
    if(type==='achilles')eq(next.board[id].ready,false)
    eq(next.teams[+side].rank,rank+1,type)
    eq(next.teams[+side].energy,9,type)
   }
  }
 }
})

test('Anubis rewards real deaths and standing on allied graves, not a survivor or an empty lane',()=>{
 const s=setup(4,[['anubis','C2'],['robin','D4',1],['r-hercules','D3'],['r-monster','E2']])
 const {next}=play(s,{'r-hercules':hit('D4')})
 eq(next.board.anubis.aegis,1)
 eq(next.marks[0].kind,'grave')
 next.board.anubis.k=tile('D4')
 eq(play(next,{anubis:hit('D3')}).scene.damage['r-hercules'],4)
 next.marks=[]
 eq(play(next,{anubis:hit('D3')}).scene.damage['r-hercules'],2)
})
test('Apollo can fire through a teammate, never through cover, and ascends to four rays',()=>{
 const s=setup(1,[['apollo','C3'],['mulan','D4'],['r-hercules','E5'],['r-monster','B4']])
 const v12={...s,version:c.rulesVersion}
 assert.ok(!skills(v12,'apollo').some(o=>o.skill&&o.k===tile('E5')))
 eq(play(s,{apollo:cast('E5')}).scene.damage,{'r-hercules':4})
 s.board.apollo.rank=4
 eq(play(s,{apollo:cast('E5')}).scene.damage,{'r-hercules':4,'r-monster':3})
 eq(play(s,{apollo:hit('E5')}).scene.damage['r-hercules'],4)
 s.marks.push({id:'mulan',foe:false,kind:'cover',k:tile('D4'),life:1})
 assert.ok(!skills(s,'apollo').some(o=>o.k===tile('E5')))
})
test('Ares banks shields for distinct allies who draw blood and gets War back three rounds after use',()=>{
 const s=setup(3,[['ares','C3'],['mulan','C2'],['robin','B4'],['r-hercules','D2'],['r-monster','D4']])
 s.board.ares.ready=false
 s.board['r-monster'].aegis=4
 const promoted=play(s,{mulan:hit('D2'),robin:hit('D4')},0).next
 eq(promoted.board.ares.aegis,1)
 assert.ok(promoted.board.ares.ready)
 const castRound=play(promoted,{ares:cast('D2'),mulan:hit('D2'),robin:hit('D4')}).next
 eq(castRound.board.ares.aegis,2)
 eq(castRound.board.ares.warReady,promoted.round+3)
 assert.equal(castRound.board.ares.ready,false)
 const waiting=play(castRound).next
 assert.equal(waiting.board.ares.ready,false)
 const returned=play(waiting).next
 assert.ok(returned.board.ares.ready)
 assert.equal(returned.board.ares.warReady,undefined)
})
test('Athena arms both partners while a broken formation loses its relay',()=>{
 const s=setup(4,[['athena','B3'],['mulan','C3'],['robin','C4'],['r-hercules','D3'],['r-monster','E4']])
 const {next,scene}=play(s,{athena:cast('C3'),mulan:hit('D3'),robin:hit('E4')})
 eq(scene.shields.athena,1)
 eq(scene.damage,{'r-hercules':4,'r-monster':4})
 eq(next.board.robin.aegis,2)
 eq(play(s,{athena:cast('C3'),robin:step('C5')}).next.board.robin.aegis,0)
})
test('Genie protects a wish group now and banks protection only for spent charges',()=>{
 const s=setup(4,[['genie','B2'],['mulan','C2'],['robin','C3'],['thor','F1']])
 const {next,scene}=play(s,{genie:cast('C3',{choice:'Power'}),mulan:cast('D1')})
 eq(scene.shields.mulan,2)
 eq(scene.shields.robin,2)
 assert.equal(scene.shields.thor,undefined)
 eq(next.board.mulan.aegis,2)
 eq(next.board.robin.aegis,0)
})
test('Hades invests even a short-range grave with reach, but occupying it shuts down the shot',()=>{
 const s=setup(4,[['hades','B2'],['r-hercules','E4']])
 s.marks=[{kind:'grave',id:'cheshire',foe:false,k:tile('C4')}]
 s.board['r-hercules'].aegis=4
 eq(play(s,{hades:cast('E4')}).next.board['r-hercules'].hp,4)
 s.board.hades.k=tile('C4')
 assert.ok(!skills(s,'hades').some(o=>o.skill))
})
test('Heimdall strikes at the landing, never on a contested bridge',()=>{
 const s=setup(4,[['heimdall','B5'],['r-hercules','B2'],['r-mulan','B1']])
 const order={heimdall:cast('A2')}
 eq(play(s,order).scene.damage['r-hercules'],3)
 const clash=play(s,{...order,'r-mulan':cast('A2')})
 eq(clash.next.board.heimdall.k,tile('B5'))
 assert.equal(clash.scene.damage['r-hercules'],undefined)
 eq(play(s,order).scene.shields.heimdall,2)
 s.board.heimdall.k=tile('D5')
 assert.equal(play(s,order).scene.shields.heimdall,undefined)
})
test('Earthshaker punches through shields and a pinned basic gains damage only with a second enemy',()=>{
 const s=setup(4,[['hercules','C4'],['r-monster','D4'],['r-achilles','E4']])
 s.board['r-monster'].aegis=8
 const {next}=play(s,{hercules:cast('D4')})
 eq(next.board['r-monster'].hp,2)
 eq(next.board['r-achilles'].hp,7)
 eq(play(s,{hercules:hit('D4')}).scene.damage['r-monster'],7)
 s.board['r-achilles'].k=tile('E5')
 eq(play(s,{hercules:hit('D4')}).scene.damage['r-monster'],5)
})
test('Hermes can cross six rows and both flyers lose their shield on a clash',()=>{
 const s=setup(4,[['hermes','B1'],['mulan','C1'],['r-invisible','C6']])
 const flight={hermes:cast('B7')}
 const {scene}=play(s,flight)
 eq([scene.shields.hermes,scene.shields.mulan],[2,2])
 const clash=play(s,{...flight,'r-invisible':cast('C7')})
 eq(clash.next.board.hermes.k,tile('B1'))
 assert.equal(clash.scene.shields.mulan,undefined)
})
test('Loki and Poseidon reward different outcomes for forced movement',()=>{
 const s=setup(4,[['loki','B2'],['r-hercules','D3'],['r-monster','D4']])
 eq(play(s,{loki:cast()}).scene.damage,{'r-hercules':2,'r-monster':2})
 const p=setup(4,[['poseidon','B2'],['r-hercules','D2'],['r-monster','E2'],['r-achilles','D3']])
 const wave={poseidon:cast('D2',{choice:'Push · Vertical'})}
 eq(play(p,wave).scene.damage,{'r-hercules':4,'r-achilles':2})
 p.board.poseidon.rank=1
 eq(play(p,wave).scene.damage,{'r-hercules':2})
})
test('Merlin needs a real escape to earn another blink, while Michael guards a fragile teammate',()=>{
 const s=setup(4,[['merlin','B2'],['mulan','C3'],['r-robin','E3'],['r-apollo','C5']])
 const order={merlin:cast('C3',{landing:tile('B3')})}
 assert.equal(play(s,order).next.board.merlin.ready,false)
 const {next,scene}=play(s,{...order,'r-robin':hit('C3'),'r-apollo':hit('C3')})
 eq(next.board.merlin.ready,true)
 eq(scene.shields.mulan,2)
 const m=setup(4,[['michael','B3'],['mulan','C3',2],['r-robin','E3']])
 const defended=play(m,{'r-robin':hit('C3')}).scene
 eq(defended.shields.mulan+defended.blocked.mulan,4)
})
test('Santa heals his final row even after moving or giving a gift',()=>{
 const s=setup(1,[['santa','A3'],['mulan','E3',1],['arthur','C2',2],['robin','D6',1]])
 eq(play(s).scene.heals,{mulan:1})
 eq(play(s,{santa:step('A2')}).scene.heals,{arthur:1})
 s.board.santa.rank=4
 eq(play(s).scene.heals,{mulan:1,arthur:1})
 const {scene}=play(s,{santa:cast('E3')})
 eq(scene.heals,{mulan:3,arthur:1})
 eq(scene.shields.mulan,3)
})
test('Thor cannot throw twice while his hammer is still in flight',()=>{
 const s=setup(4,[['thor','C4'],['r-hercules','D4'],['r-monster','C3']])
 eq(play(s,{thor:hit('D4')}).scene.damage['r-monster'],1)
 const {next,scene}=play(s,{thor:cast('E4')})
 eq(scene.damage['r-hercules'],5)
 const warning=play(next).next
 eq(warning.board.thor.ready,false)
 eq(play(warning).next.board.thor.ready,true)
})

test('Achilles guards frontal hits, including skills, and gains side protection at IV',()=>{
 const rows=[['achilles','C4'],['r-hercules','D4'],['r-mulan','C3']]
 const trade={achilles:hit('D4'),'r-hercules':hit('C4'),'r-mulan':hit('C4')}
 const ordinary=play(setup(1,rows),trade)
 eq(ordinary.next.board.achilles.hp,5)
 eq(ordinary.scene.blocked.achilles,c.cards.hercules[3])
 const ascended=play(setup(4,rows),trade)
 eq(ascended.next.board.achilles.hp,11)
 eq(ascended.scene.blocked.achilles,c.cards.hercules[3]+2)
 eq(play(setup(1,rows),{'r-hercules':cast('C4')}).next.board.achilles.hp,7)
 eq(play(setup(3,rows),trade).next.board.achilles.hp,7)
 const aim=setup(4,[['achilles','C3'],['r-robin','F4']])
 eq(play(aim,{achilles:step('C4'),'r-robin':{...hit('C4'),tileShot:true}}).scene.blocked.achilles,2)
})
test('The guard widens on promotion. A rear shot still hurts and control still works',()=>{
 for(const foe of [false,true]){
  const key=foe?'r-achilles':'achilles',attacker=foe?'robin':'r-robin'
  const diagonal=foe?'C3':'E3',rear=foe?'F4':'B4'
  for(const rank of [1,2,3,4]){
   const s=setup(rank,[[key,'D4'],[attacker,diagonal]])
   eq(play(s,{[attacker]:hit('D4')}).scene.blocked[key],rank>=3?2:0)
   s.board[attacker].k=tile(rear)
   eq(play(s,{[attacker]:hit('D4')}).scene.blocked[key],0)
  }
 }
 const promo=setup(2,[['achilles','D4'],['r-robin','E3']])
 eq(play(promo,{'r-robin':hit('D4')},0).scene.blocked.achilles,2)
 const pin=setup(4,[['achilles','D4'],['r-medusa','E4']])
 eq(play(pin,{achilles:step('D3'),'r-medusa':cast('D4')}).next.board.achilles.k,tile('D4'))
})
test('Achilles has no active order in either lab. The v12 Duel and dash stay legal only in v12',()=>{
 for(const target of ['D4','E4']){
  const s=setup(1,[['achilles','C4'],['r-beowulf',target]])
  s.version=c.rulesVersion
  const old=skills(s,'achilles').find(o=>o.skill)
  assert.ok(old)
  for(const version of [c.baseTrialVersion,c.captainRulesVersion]){
   s.version=version
   const options=skills(s,'achilles')
   eq(options.some(o=>o.skill),false)
   eq(options.some(o=>o.kind==='hit'),target==='D4')
   assert.throws(()=>c.validate(s,0,{orders:{achilles:old}}))
  }
 }
})
test('Only Achilles exposes rear diagonals to melee in the lab. No edge wrap or extra v12 reach',()=>{
 for(const from of ['C3','C5']){
  const s=setup(4,[['achilles','D4'],['r-mulan',from]])
  s.board.achilles.aegis=5
  const p=play(s,{'r-mulan':hit('D4')})
  eq(p.next.board.achilles,undefined)
  eq(p.scene.events.some(e=>e.heel),true)
  s.version=c.rulesVersion
  eq(skills(s,'r-mulan').some(o=>!o.skill&&o.victim==='achilles'),false)
 }
 for(const [target,at,from] of [['achilles','D1','C7'],['achilles','D4','E5'],['hercules','D4','C3']]){
  const s=setup(1,[[target,at],['r-mulan',from]])
  eq(skills(s,'r-mulan').some(o=>!o.skill&&o.victim===target),false)
 }
})
test('The heel kills through shields, even for a weak ranged basic. Skills and longer shots are ordinary hits',()=>{
 for(const version of [c.captainRulesVersion,c.baseTrialVersion,c.rulesVersion]){
  const s=setup(1,[['achilles','D4'],['r-david','C4']])
  s.version=version
  s.board.achilles.aegis=6
  const p=play(s,{'r-david':hit('D4')})
  const heel=version!==c.rulesVersion
  eq(!p.next.board.achilles,heel)
  eq(p.scene.events.some(e=>e.heel),heel)
  eq(play(s,{'r-david':cast('D4')}).next.board.achilles.hp,7)
 }
 const long=setup(4,[['achilles','D4'],['r-robin','B4']])
 eq(play(long,{'r-robin':hit('D4')}).next.board.achilles.hp,9)
})
test('A canceled or redirected hit never transfers a heel execution. Walking is too late to dodge melee',()=>{
 const s=setup(4,[['achilles','D4'],['r-mulan','C4'],['monster','D3'],['r-beowulf','F4'],['medusa','B4']])
 const attack={'r-mulan':hit('D4')}
 const guarded=play(s,{...attack,monster:cast('D4')})
 eq(guarded.next.board.monster.hp,c.cards.monster[2]-2)
 eq(guarded.next.board.achilles.hp,11)
 eq(play(s,{...attack,medusa:cast('C4')}).next.board.achilles.hp,11)
 eq(play(s,{...attack,achilles:step('E4')}).next.board.achilles,undefined)
})
test('A same-round displacement cannot set up a surprise execution',()=>{
 const s=setup(4,[['achilles','D4'],['r-robin','B4'],['r-leonardo','B3']])
 // A ranged basic still connects as Achilles walks back toward Robin.
 const p=play(s,{achilles:step('C4'),'r-robin':hit('D4')})
 eq(p.next.board.achilles.k,tile('C4'))
 eq(p.next.board.achilles.hp,9)
 eq(p.scene.events.some(e=>e.heel),false)
})
test('Arthur rewards synchronized advances and Joan rewards the allies still ahead',()=>{
 const s=setup(4,[['arthur','B2'],['mulan','B3'],['robin','B4'],['r-monster','D4']])
 const advance=play(s,{arthur:step('C2'),mulan:step('C3'),robin:hit('D4')})
 eq(advance.next.board.mulan.aegis,2)
 eq(advance.next.board.robin.aegis,0)
 eq(advance.scene.damage['r-monster'],3)
 const j=setup(4,[['joan','B2'],['mulan','D2',1],['robin','C3',1]])
 const {next}=play(j,{joan:step('C2')})
 eq([next.board.mulan.hp,next.board.mulan.aegis,next.board.robin.hp],[3,1,1])
})
test('Baba earns a new swap on landing and protects the waiting ally',()=>{
 const s=setup(4,[['baba','B2'],['mulan','C2',2]])
 const {scene,next}=play(s,{baba:cast('C2')})
 eq([scene.shields.baba,scene.shields.mulan,next.board.mulan.hp,next.board.baba.ready],[3,3,4,true])
})
test('Cerberus guards an entry with Hold and a different set of targets with a basic',()=>{
 const s=setup(4,[['cerberus','B3'],['r-hercules','C3'],['r-monster','D4'],['r-arthur','E2']])
 eq(play(s,{'r-arthur':step('D2')}).next.board['r-arthur'].hp,4)
 eq(play(s,{cerberus:hit('C3')}).scene.damage,{'r-hercules':3,'r-monster':2})
})
test('Cheshire must actually step off the shot line to heal and recover the decoy',()=>{
 const s=setup(4,[['cheshire','C4',3],['r-robin','E4']])
 s.board.cheshire.ready=false
 const dodge=play(s,{cheshire:step('C3'),'r-robin':hit('C4')}).next
 eq([dodge.board.cheshire.hp,dodge.board.cheshire.ready],[5,true])
 const straight=play(s,{cheshire:step('D4'),'r-robin':hit('C4')}).next
 eq([straight.board.cheshire.hp,straight.board.cheshire.ready],[1,false])
})
test('Cyclops shoots over a teammate and Boulder splashes at impact',()=>{
 const s=setup(4,[['cyclops','B4'],['mulan','C4'],['r-hercules','D4'],['r-monster','D3']])
 eq(play(s,{cyclops:hit('D4')}).scene.damage,{'r-hercules':5})
 eq(play(s,{cyclops:cast('D4')}).scene.damage,{'r-hercules':3,'r-monster':2})
})
test('Dracula and Werewolf feed after real damage, never on a fully blocked attack',()=>{
 const s=setup(4,[['dracula','B4',2],['mulan','B5',1],['r-monster','C4']])
 eq(play(s,{dracula:hit('C4')}).scene.heals,{dracula:1,mulan:2})
 s.board['r-monster'].aegis=4
 eq(play(s,{dracula:hit('C4')}).scene.heals,{})
 const w=setup(4,[['werewolf','B4',2],['r-monster','C4',4]])
 w.board.werewolf.ready=false
 w.board['r-monster'].lost=true
 const hunt=play(w,{werewolf:hit('C4')})
 eq(hunt.scene.damage['r-monster'],5)
 eq([hunt.next.board.werewolf.hp,hunt.next.board.werewolf.ready],[4,true])
})
test('Genghis rewards closing the flank and Gilgamesh prefers a lane to himself',()=>{
 const s=setup(4,[['genghis','B4'],['mulan','D4'],['r-monster','C4']])
 eq(play(s,{genghis:cast('C4')}).scene.damage['r-monster'],5)
 eq(play(s,{mulan:hit('C4')}).scene.damage['r-monster'],4)
 s.board.mulan.k=tile('C3')
 eq(play(s,{genghis:cast('C4')}).scene.damage['r-monster'],3)
 const g=setup(4,[['gilgamesh','C4'],['r-monster','D4'],['r-arthur','E3']])
 eq(play(g,{gilgamesh:hit('D4')}).scene.damage['r-arthur'],2)
 g.board.mulan=c.spawn('mulan',tile('B4'))
 eq(play(g,{gilgamesh:hit('D4')}).scene.damage,{'r-monster':5})
})
test('Manhunt lets Holmes predict a dash off Odin’s mark. A normal step happens too late.',()=>{
 const s=setup(4,[['holmes','C3'],['odin','B4'],['r-mulan','E4']])
 s.marks=[{kind:'odin',id:'odin',foe:false,lane:3}]
 const predict={holmes:cast('E4',{choice:'Skill'})}
 const dash=play(s,{...predict,'r-mulan':cast('D3')})
 eq(dash.next.board['r-mulan'].hp,2)
 eq(dash.next.board['r-mulan'].k,tile('D3'))
 const walk=play(s,{...predict,'r-mulan':step('E3')})
 eq(walk.next.board['r-mulan'].hp,3)
})
test('Holmes hits on a correct prediction. IV recovers even from a miss',()=>{
 const s=setup(4,[['holmes','B2'],['r-hercules','D2']])
 const order={holmes:cast('D2',{choice:'Move'})}
 const correct=play(s,{...order,'r-hercules':step('C2')})
 eq(correct.scene.damage['r-hercules'],3)
 eq(correct.next.board.holmes.ready,true)
 eq(play(s,order).next.board.holmes.ready,true)
 s.board.holmes.rank=3
 eq(play(s,order).next.board.holmes.ready,false)
 eq(play(s,{...order,'r-hercules':step('C2')}).scene.damage['r-hercules'],2)
})
test('Free Transformation on ascension immediately pierces shields and never stacks with an earlier change',()=>{
 const s=setup(3,[['jekyll','B2'],['r-hercules','D2']])
 s.board['r-hercules'].aegis=7
 const free=play(s,{jekyll:hit('D2')},0)
 eq(free.next.board['r-hercules'].hp,3)
 eq(free.next.board.jekyll.bonus,2)
 eq(free.next.board.jekyll.ready,false)
 const transformed=play(s,{jekyll:cast()}).next
 eq(play(transformed,{},0).next.board.jekyll.bonus,2)
})
test('Medusa gains a clear three-tile gaze and Midas protects his treasury at reveal',()=>{
 const s=setup(4,[['medusa','B2'],['r-hercules','B5']])
 eq(play(s,{medusa:cast('B5'),'r-hercules':step('B4')}).next.board['r-hercules'].k,tile('B5'))
 s.board.mulan=c.spawn('mulan',tile('B4'))
 assert.ok(!skills(s,'medusa').some(o=>o.skill))
 const m=setup(3,[['midas','B2'],['mulan','B3']])
 eq(play(m,{},0).scene.shields,{midas:3,mulan:3})
 m.teams[0].energy=4
 eq(play(m,{},0).scene.shields,{midas:1,mulan:1})
})
test('Minotaur tramples the flanks only if he arrives',()=>{
 const s=setup(4,[['minotaur','B4'],['r-monster','D3'],['r-invisible','D5']])
 const order={minotaur:cast('D4')}
 eq(play(s,order).scene.damage['r-monster'],2)
 eq(play(s,{...order,'r-invisible':cast('D4')}).scene.damage,{})
})
test('Odysseus and Peter reward a successful follow after recruitment closes',()=>{
 for(const id of ['odysseus','peter']){
  const s=setup(4,[[id,'C4'],['mulan','B4'],['r-monster','E4']])
  s.round=14
  const orders={[id]:step('D4'),mulan:step('C4')}
  eq(play(s,orders).next.board.mulan.aegis,id==='odysseus'?3:1)
  eq(play(s,{...orders,'r-monster':step('D4')}).next.board.mulan.aegis,0)
 }
 const p=setup(4,[['peter','B4'],['mulan','C4'],['robin','D4']])
 const jump=play(p,{peter:cast('C4',{landing:tile('E4')})})
 eq(jump.next.board.peter.ready,true)
 eq(jump.scene.shields.mulan,3)
})
test('Pegasus carries healthy distant allies and heals only when the lift succeeds',()=>{
 const s=setup(4,[['pegasus','E4'],['mulan','B4'],['r-invisible','D3']])
 const order={pegasus:cast('B4',{landing:tile('E3')})}
 eq(play(s,order).next.board.mulan.k,tile('E3'))
 s.board.mulan.hp=1
 eq(play(s,order).next.board.mulan.hp,4)
 eq(play(s,{...order,'r-invisible':cast('E3')}).next.board.mulan.hp,1)
})
test('Perseus can repeat a reflection, but each use spends his order',()=>{
 const s=setup(4,[['perseus','B4'],['r-apollo','D4']])
 const orders={perseus:cast(),'r-apollo':hit('B4')}
 const first=play(s,orders).next
 eq(first.board.perseus.ready,true)
 assert.ok(!play(first,orders).next.board['r-apollo'])
 eq(play(s,{perseus:step('C4')}).scene.shields.perseus,2)
})
test('Snow Queen freezes wall neighbors at round end. Tesla sparks only empty adjacent tiles',()=>{
 const s=setup(4,[['snowqueen','B4'],['r-hercules','D4']])
 const wall={snowqueen:cast('C3',{second:tile('D3')})}
 eq(play(s,wall).next.board['r-hercules'].frozen,true)
 assert.ok(!play(s,{...wall,'r-hercules':step('D5')}).next.board['r-hercules'].frozen)
 const ice=play(s,{snowqueen:step('B3')}).next.marks
 eq(ice.map(m=>[m.kind,m.k]),[['ice',tile('B4')]])
 const t=setup(4,[['tesla','C4'],['mulan','B4'],['r-hercules','E4']])
 const armed=play(t,{tesla:cast('C3'),mulan:cast('C5')}).next
 eq(armed.board.tesla.ready,true)
 eq(armed.marks.filter(m=>m.kind==='trap').length,3)
 eq(play(armed,{'r-hercules':step('D4')}).next.board['r-hercules'].hp,5)
})
test('Sun Tzu punishes groups or isolation. Winged Monkeys visit every crowded row',()=>{
 const s=setup(4,[['suntzu','B4'],['robin','B5'],['r-hercules','D4'],['r-monster','D3'],['r-arthur','E3']])
 eq(play(s,{suntzu:cast('D4',{other:'r-monster'})}).scene.damage,{'r-hercules':2,'r-monster':2,'r-arthur':2})
 s.board['r-arthur'].k=tile('E1')
 s.board['r-monster'].k=tile('D1')
 eq(play(s,{robin:hit('D4')}).scene.damage['r-hercules'],3)
 const w=setup(4,[['witch','A1'],['r-hercules','C4'],['r-monster','D4'],['r-arthur','E4'],['r-mulan','D3'],['r-joan','C3']])
 eq(play(w,{witch:cast('E4')}).scene.damage,{'r-arthur':4,'r-mulan':3})
})

test('A late hammer never returns and a late landing cannot be a blocked Wave',()=>{
 const s=setup(3,[['thor','C4'],['r-monster','D4']])
 s.round=19
 const late=play(s,{thor:cast('E4')},0)
 eq(late.next.board.thor.ready,false)
 eq(late.next.marks,[])
 const p=setup(4,[['poseidon','B2'],['r-monster','D2'],['r-mulan','E4']])
 const {scene}=play(p,{poseidon:cast('D2',{choice:'Push · Vertical'}),'r-mulan':cast('D3')})
 eq(scene.damage,{'r-monster':2})
})

test('Merlin covers a single shot, Michael shields an injured frontliner above 2 HP',()=>{
 const s=setup(3,[['merlin','A1'],['mulan','C3'],['r-robin','E3']])
 eq(play(s,{'r-robin':hit('C3')}).scene.blocked.mulan,1)
 const m=setup(3,[['michael','C3'],['monster','C4',6],['mulan','B3']])
 eq(play(m).scene.shields,{monster:2})
})
test('Arthur and Joan can guard an advance while standing still. Odysseus rewards regrouping',()=>{
 const s=setup(4,[['arthur','B2'],['robin','B3'],['r-monster','D3']])
 eq(play(s,{robin:step('C3')}).next.board.robin.aegis,2)
 eq(play(s,{robin:hit('D3')}).scene.damage['r-monster'],3)
 const j=setup(4,[['joan','B2'],['mulan','D2',1]])
 const {next}=play(j)
 eq([next.board.mulan.hp,next.board.mulan.aegis],[1,1])
 const o=setup(4,[['odysseus','B2'],['mulan','C3']])
 eq(play(o,{mulan:step('B3')}).next.board.mulan.aegis,1)
 eq(play(o).next.board.mulan.aegis,0)
})
test('Winged Monkeys can pick a single opponent, IV also hits crowded rows once each',()=>{
 const s=setup(1,[['witch','A1'],['r-mulan','C4'],['r-robin','E2'],['r-monster','D3'],['r-joan','C3']])
 const pick={witch:cast('C4')}
 eq(play(s,pick).scene.damage,{'r-mulan':2})
 s.board.witch.rank=4
 eq(play(s,pick).scene.damage,{'r-mulan':2,'r-monster':3})
 eq(play(s,{witch:cast('D3')}).scene.damage,{'r-monster':3})
})
test('Anubis empowers a neighbor of a friendly grave. Poseidon punishes a predicted step',()=>{
 const s=setup(4,[['anubis','A1'],['robin','C3'],['r-monster','E3']])
 s.marks=[{kind:'grave',k:tile('C4'),foe:false,id:'mulan'}]
 eq(play(s,{robin:hit('E3')}).scene.damage['r-monster'],4)
 s.marks[0].foe=true
 eq(play(s,{robin:hit('E3')}).scene.damage['r-monster'],2)
 const p=setup(3,[['poseidon','B2'],['r-monster','D3']])
 const shot={poseidon:{...hit('D2'),tileShot:true},'r-monster':step('D2')}
 eq(play(p,shot).scene.damage['r-monster'],c.cards.poseidon[3]+3)
})

test('Michael shields wounded teammates within two as an ordinary recruit',()=>{
 const s=setup(1,[['mulan','F4'],['michael','C3'],['robin','E3',2],['monster','C6',4]])
 eq(play(s).scene.shields,{robin:1})
 s.version=c.rulesVersion
 eq(play(s).scene.shields,{})
})
test('The hut and Happy Thought reach across two tiles only in the trial',()=>{
 const b=setup(3,[['baba','B3'],['mulan','D3',2]])
 const swap=play(b,{baba:cast('D3')})
 eq([swap.next.board.mulan.k,swap.next.board.mulan.hp],[tile('B3'),4])
 const p=setup(3,[['peter','B2'],['mulan','D2'],['r-monster','E2']])
 const jump=play(p,{peter:cast('D2',{landing:tile('F2')})})
 eq([jump.next.board.mulan.k,jump.next.board.mulan.aegis,jump.next.board.peter.aegis],[tile('F2'),1,1])
 for(const [s,id] of [[b,'baba'],[p,'peter']]){
  s.version=c.rulesVersion
  eq(skills(s,id).some(o=>o.skill),false)
 }
})
