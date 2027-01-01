import assert from 'node:assert/strict'
import test from 'node:test'
import {chargeCase} from './pantheon/board/tests/charges.mjs'
import {abilityExample} from './pantheon/board/ability-examples.mjs'
import c from './pantheon/board/core.cjs'
import {duelViews} from './pantheon/board/duel-views.mjs'

const seats=duelViews(c)
const eq=assert.deepEqual
test('each signature has a self-contained sprite example with valid positions and health',()=>{
 for(const id of Object.keys(c.fighters)){
  const {hero,actors,events,columns,grid}=abilityExample(id,c.fighters)
  assert.equal(hero.type,id)
  assert.ok(columns>=(grid?1:2)&&columns<=4,id)
  for(const u of actors){
   const full=c.fighters[u.type][2]
   assert.ok(u.x>=0&&u.x<columns,id)
   if(u.move)assert.ok(u.move.to>=0&&u.move.to<columns,id)
   if(grid)for(const y of [u.row??0,u.move?.toRow??0])assert.ok(y>=0&&y<grid.rows,id)
   let hp=u.hp
   assert.ok(hp>=0&&hp<=full,id)
   for(const e of events)if(e.unit===u&&e.hp){
    hp+=e.hp
    assert.ok(hp>=0&&hp<=full,id)
   }
  }
 }
 const nemo=abilityExample('nemo',c.fighters).hero
 assert.equal(nemo.move.to,nemo.x)
 assert.equal(nemo.move.toRow,2)
 const robin=abilityExample('robin',c.fighters)
 const shot=robin.events.find(e=>e.kind==='arrow')
 assert.equal(shot.unit.x-robin.hero.x,3)
 assert.ok(shot.unit.hp<c.fighters[shot.unit.type][2])
 assert.equal(robin.events.find(e=>e.unit===shot.unit&&e.hp).hp,-3)
 const chain=abilityExample('zeus',c.fighters)
 eq(chain.events.filter(e=>e.hp).map(e=>e.hp),[-4,-3,-2])
})

const pos=str=>c.at(str.charCodeAt(0)-65,+str[1]-1)
const board=(...rows)=>{
 const s=c.createMatch([c.starter,c.starter],123)
 for(const [id,k,h] of rows){
  const u=c.spawn(id,pos(k),id.startsWith('r-'),h)
  s.board[u.id]=u
 }
 return s
}
const opts=(s,id)=>c.legal(s.board,s.board[id],s.round,c.boardIndex(s.board,s.marks,s.teams,c.eventAt(s.map,s.round),s.version))
const order=(s,id,kind='skill',at,extra={})=>{
 const o=opts(s,id).find(o=>(kind==='skill'?o.skill:!o.skill&&o.kind===kind)&&(!at||o.k===pos(at))&&Object.keys(extra).every(k=>o[k]===extra[k]))
 assert.ok(o,[id,kind,at,JSON.stringify(extra)].join(' '))
 return {[id]:o}
}
const use=(s,id,at,extra)=>order(s,id,'skill',at,extra)
const walk=(s,id,at)=>order(s,id,'walk',at)
const shoot=(s,id,at)=>order(s,id,'hit',at)
function play(s,...args){
 const raw=[{orders:{}},{orders:{}}]
 for(const [id,o] of Object.entries(Object.assign({},...args)))raw[+s.board[id].foe].orders[id]=o
 const plans=raw.map((p,i)=>c.validate(s,i,p))
 const before=structuredClone(s)
 const {next,scene}=c.resolveRound(s,raw)
 // The guest gives orders on a reflected field. The wire format must
 // preserve every signature, including conditional and linked orders.
 const packets=plans.map((plan,i)=>seats.pack(s,i,seats.plan(plan,i)))
 eq(seats.resolve(s,packets),{next,scene})
 eq(seats.playback(scene,1).winner,seats.position(next,1).winner)
 const quick=c.exchange(s,plans,false)
 for(const k of Object.keys(quick))eq(quick[k],scene[k])
 eq(before,s)
 return {next,scene}
}
// Put the preview on the real board, away from the goal and deployment edges.
function previewBoard(id,pull=true){
 const ex=abilityExample(id,c.fighters,false,pull)
 const key=u=>(u.foe?'r-':'')+u.type
 const cell=(x,y=0)=>c.at(1+x,1+y)
 const end=u=>cell(u.move?.to??u.x,u.move?.toRow??u.row)
 const s=board()
 for(const u of ex.actors)if(!u.clone){
  s.board[key(u)]=c.spawn(key(u),cell(u.x,u.row),u.foe,u.hp)
 }
 return {...ex,s,end,key,cell,choices:opts(s,id).filter(o=>o.skill)}
}

test('preview destinations agree with legal signature orders',()=>{
 for(const id of ['nemo','gingerbread','cheshire','hermes','pegasus','leonardo']){
  const {hero,actors,end,choices}=previewBoard(id)
  const ally=actors.find(u=>!u.foe&&u!==hero)
  assert.ok(choices.some(o=>(!hero.move||o.to===end(hero))&&(!ally||o.landing===end(ally))),id)
 }
 for(const pull of [true,false]){
  const {s,actors,end,key,cell,grid}=previewBoard('poseidon',pull)
  const k=cell(...grid.marked[1])
  const {next}=play(s,use(s,'poseidon',c.label(k),{choice:(pull?'Pull':'Push')+' · Vertical'}))
  for(const u of actors)eq(next.board[key(u)].k,end(u))
 }
})

test('multi-row previews show legal targets and damage',()=>{
 const army=previewBoard('wukong')
 const staff=army.events.filter(e=>e.kind==='staff')
 eq(staff.length,3)
 for(const e of staff)eq(e.from.row,e.unit.row)
 eq(army.choices.find(o=>o.kind==='hit').hits,army.events.filter(e=>e.hp).map(e=>({
  victim:army.key(e.unit),amount:-e.hp
 })))
 const gifts=previewBoard('santa')
 const targets=gifts.events.filter(e=>e.hp>0).map(e=>gifts.key(e.unit))
 eq(targets.length,3)
 assert.ok(gifts.choices.some(o=>o.targets.length===3&&targets.every(v=>o.targets.includes(v))))
 const flank=previewBoard('mowgli')
 assert.ok(flank.choices.some(o=>o.k===flank.end(flank.actors.find(u=>u.foe))))
 const shot=previewBoard('einstein')
 const shooter=shot.actors.find(u=>u.type===shot.choices[0].link)
 eq(shot.actors.find(u=>u.foe).x-shooter.x,c.fighters[shooter.type][4]+1)
})

test('Invisible Man vanishes before direct orders, moves before ordinary steps and takes area damage',()=>{
 const s=board(['invisible','C4'],['r-robin','C3'],['r-blackbeard','E4'])
 const vanish=use(s,'invisible','D4')
 const {scene,next}=play(s,vanish,shoot(s,'r-robin','C4'),use(s,'r-blackbeard'))
 eq(next.board.invisible.k,pos('D4'));eq(next.board.invisible.hp,3)
 const rival=c.sceneFor(scene,1)
 eq(rival.steps,[]);eq(rival.orders.invisible.k,pos('C4'))
 for(const k of ['opening','beforeTravel','beforeReturns','preMelee','postShots','moved','after','hits'])eq(rival[k].invisible,undefined)
 eq(rival.final.invisible.k,pos('D4'))
 eq(play(s,vanish,walk(s,'r-blackbeard','D4')).next.board.invisible.k,pos('D4'))
 s.board.invisible.k=pos('F4')
 assert.ok(!opts(s,'invisible').some(o=>o.skill&&o.k===pos('G4')))
})
test('Gungnir strikes before movement, even if Odin is gone, and bypasses shields and armor',()=>{
 const s=board(['odin','B4'],['r-leonidas','E4'],['r-mulan','F3'],['r-tin','G4'])
 const warned=play(s,use(s,'odin','E4')).next
 eq(warned.marks[0].due,true)
 delete warned.board.odin
 const {next,scene}=play(warned,use(warned,'r-leonidas'),walk(warned,'r-mulan','F4'),walk(warned,'r-tin','G5'))
 eq(scene.preMelee['r-leonidas'].hp,2)
 eq(next.board['r-mulan'].hp,5)
 eq(next.board['r-tin'].hp,5)
 eq(next.marks,[])
})
test('v9 Gungnir hits the marked row after movement, including new occupants and shielded enemies',()=>{
 assert.match(c.fighters.odin[6],/\brow\b/i)
 assert.doesNotMatch(c.fighters.odin[6],/\bcolumn\b/i)
 const s=board(['odin','B4'],['r-leonidas','E4'],['r-mulan','F3'],['r-tin','G4'],['r-robin','E2'])
 s.version=c.aimRulesVersion
 const warned=play(s,use(s,'odin','E4')).next
 eq(warned.marks[0].lane,c.Y(pos('E4')))
 eq(warned.board['r-leonidas'].hp,4)
 const {next}=play(warned,use(warned,'r-leonidas'),walk(warned,'r-mulan','F4'),walk(warned,'r-tin','G5'))
 eq(next.board['r-leonidas'].hp,1)
 eq(next.board['r-mulan'].hp,2)
 eq(next.board['r-tin'].hp,7)
 eq(next.board['r-robin'].hp,3)
})
test('Palm uses actual Hold, survives petrification after cast, and checks both casters together',()=>{
 let s=board(['buddha','B4'],['r-buddha','E4'],['r-david','D3'],['robin','B3'],['r-medusa','D4'])
 s=play(s,use(s,'buddha'),use(s,'r-buddha')).next
 eq(s.marks.length,2)
 eq(s.marks[0].due,false)
 s=play(s).next
 eq(s.marks[0].due,true)
 s.board.buddha.hp=1;s.board['r-buddha'].hp=1
 let q=play(s,walk(s,'r-david','C3'),walk(s,'robin','C3'))
 eq(q.next.board.buddha,undefined);eq(q.next.board['r-buddha'],undefined)
 eq(q.next.board.robin,undefined);eq(q.next.board['r-david'],undefined)
 q=play(s,use(s,'r-medusa'))
 eq(q.next.board.buddha.hp,1);eq(q.next.board['r-david'].hp,2)
 s.round=19;s.board.buddha.ready=true
 assert.ok(!opts(s,'buddha').some(o=>o.skill))
})
test('Palm cancels on knockout even with Sunrise. Warning arrivals are exposed and impact arrivals safe',()=>{
 let s=board(['buddha','C4',2],['ra','B4'],['r-robin','E4'])
 let q=c.resolveRound(s,[{orders:use(s,'buddha')},{drops:[{id:'mulan',k:pos('G4')}]}])
 s=q.next
 eq(play(s,shoot(s,'r-robin','C4')).next.board.buddha.hp,3)
 eq(play(s,shoot(s,'r-robin','C4')).next.board['r-mulan'].hp,5)
 s=play(s).next
 s.teams[1].hand=['david']
 q=c.resolveRound(s,[{},{orders:walk(s,'r-mulan','F4'),drops:[{id:'david',k:pos('G3')}]}])
 eq(q.next.board['r-mulan'].hp,2);eq(q.next.board['r-david'].hp,3)
})
test('Medusa needs a clear forward file, cancels a signature and allows mutual stone',()=>{
 const s=board(['medusa','B3'],['r-medusa','D3'],['r-david','C3'],['r-buddha','B4'])
 eq(Object.keys(use(s,'medusa','C3')),['medusa'])
 assert.ok(!opts(s,'medusa').some(o=>o.skill&&o.k!==pos('C3')))
 delete s.board['r-david']
 s.marks=[{kind:'cover',k:pos('C3')}]
 assert.ok(!opts(s,'medusa').some(o=>o.skill))
 s.marks=[]
 eq(play(s,use(s,'medusa'),use(s,'r-medusa')).scene.notes.length,2)
 s.board['r-buddha'].k=pos('C3')
 eq(play(s,use(s,'medusa'),use(s,'r-buddha')).next.marks,[])
})
test('Three Wishes are distinct, single-charge choices. No scoring, priority over normal steps',()=>{
 const s=board(['genie','E2'],['robin','F2',1],['r-robin','F4'])
 const wish=choice=>use(s,'genie','F2',{choice})
 let q=play(s,wish('Life'),shoot(s,'r-robin','F2'))
 eq(q.next.board.robin.hp,1);eq(q.next.board.genie.ready,false)
 eq(play(s,wish('Power'),shoot(s,'robin','F4')).next.board['r-robin'],undefined)
 const hop=use(s,'genie','F2',{choice:'Freedom',landing:pos('F3')})
 eq(play(s,hop).next.board.robin.k,pos('F3'))
 eq(play(s,hop,walk(s,'r-robin','F3')).next.board.robin.k,pos('F3'))
 assert.ok(!opts(s,'genie').some(o=>o.landing===pos('G2')))
})
test('Hammer traces the actual return, ignores a corner touch and disappears on a knockout',()=>{
 const s=board(['thor','B3'],['r-tin','D3'],['r-werewolf','C3'],['r-mulan','C4'])
 const q=play(s,use(s,'thor','D3')).next
 eq(q.board['r-tin'].hp,6)
 const warning=play(q,walk(q,'thor','B4')).next
 eq(warning.board['r-tin'].hp,6)
 const r=play(warning).next
 eq(r.board['r-tin'].hp,4);eq(r.board['r-werewolf'],undefined);eq(r.board['r-mulan'].hp,2)
 q.board.thor.hp=1
 eq(play(q,shoot(q,'r-werewolf','B3')).next.board['r-tin'].hp,6)
 const diagonal=board(['thor','B2'],['r-mulan','B3'],['r-werewolf','C3'])
 diagonal.marks=[{id:'thor',kind:'hammer',foe:false,k:pos('D4')}]
 eq(play(diagonal).next.board['r-mulan'].hp,5)
})
test('Horse pays once, conceals passenger, respects slots, refunds both opposing claims',()=>{
 const s=board(['odysseus','C3'],['r-odysseus','E3'])
 const horse=id=>use(s,id,'D3',{passenger:'mulan'})
 const q=play(s,horse('odysseus'))
 eq(q.next.teams[0].energy,4);eq(q.next.board.mulan.ready,true)
 assert.ok(!JSON.stringify(c.sceneFor(q.scene,1)).includes('mulan'))
 eq(play(q.next,walk(q.next,'mulan','D4')).next.teams[0].energy,7)
 const tie=play(s,horse('odysseus'),horse('r-odysseus'))
 for(const t of tie.next.teams){eq(t.energy,6);assert.ok(t.hand.includes('mulan'))}
 assert.throws(()=>c.resolveRound(s,[{drops:[{id:'mulan',k:0}],orders:horse('odysseus')},{}]))
 for(const [i,id] of ['ra','tin','joan','thor'].entries())s.board[id]=c.spawn(id,i)
 assert.ok(!opts(s,'odysseus').some(o=>o.skill))
})
test('Static Trap triggers only on successful enemy entry in the following round, before scoring',()=>{
 let s=board(['tesla','A3'],['r-mulan','B4',2])
 const cast=use(s,'tesla','A4')
 eq(play(s,cast,walk(s,'r-mulan','A4')).next.winner,1)
 s=play(s,cast).next
 eq(play(s,walk(s,'r-mulan','A4')).next.winner,null)
 eq(play(s,walk(s,'tesla','A4')).next.board.tesla.hp,3)
 const clash=play(s,walk(s,'tesla','A4'),walk(s,'r-mulan','A4')).next
 eq(clash.board['r-mulan'].hp,2);eq(clash.marks,[])
})
test('a revival preserves the loss tally and a second defeat counts on both screens',()=>{
 let s=board(['anubis','B3'],['mulan','B4',1],['r-zeus','C4'])
 s=play(s,shoot(s,'r-zeus','B4')).next
 eq(s.teams[0].losses,1)
 s=play(s,use(s,'anubis','A4')).next
 eq(s.teams[0].dead,[])
 eq(s.teams[0].losses,1)
 s=play(s,shoot(s,'r-zeus','A4')).next
 eq(s.teams.map(t=>t.losses),[2,0])
 eq(seats.position(s,1).teams.map(t=>t.losses),[0,2])
})
test('adopted vault, spent revival, pursuit, pull and assisted shot',()=>{
 let s=board(['hannibal','B2'],['tin','C2'])
 eq(play(s,use(s,'hannibal')).next.board.hannibal.k,pos('D2'))
 s=board(['anubis','B3']);s.teams[0].dead=['zeus']
 const z=play(s,use(s,'anubis','A4')).next.board.zeus
 eq([z.ready,z.hp],[false,3])
 s=board(['horseman','D3'],['piper','E4'],['r-tin','D4',5])
 const pull=use(s,'piper','E3')
 eq(pull.piper.preview,pos('D4'))
 const n=play(s,pull,use(s,'horseman'),walk(s,'r-tin','D5')).next
 eq(n.board['r-tin'].hp,4)
 s=board(['einstein','B2'],['robin','B3'],['tin','C3'],['r-mulan','F3'])
 eq(play(s,use(s,'einstein')).next.board['r-mulan'].hp,3)
 assert.throws(()=>play(s,use(s,'einstein'),walk(s,'robin','B4')))
})

test('all 90 charges from both seats, canonical validation, immutable forecast and distinct mirrors',()=>{
 const ids=Object.keys(c.fighters)
 eq(ids.length,90)
 for(const side of [false,true])for(const type of ids){
  const {s,id,args}=chargeCase(type,side)
  const {scene,next}=play(s,...args)
  assert.ok(scene.fired.includes(id),type)
  for(const m of scene.steps)if(m.skill)assert.ok(["escape","ability"].includes(m.phase),type)
  if(next.board[id]){
   eq(next.board[id].ready,false)
   assert.ok(!opts(next,id).some(o=>o.skill))
  }
 }
})

test('Quick Draw interrupts a lethal basic, but a shielded shooter fires and a skill is safe',()=>{
 const s=board(['billy','D4'],['r-robin','E4',2],['r-athena','E3'],['r-tin','F3'])
 const quick=use(s,'billy','E4'),shot=shoot(s,'r-robin','D4')
 eq(play(s,quick,shot).next.board.billy.hp,3)
 const q=play(s,quick,shot,use(s,'r-athena','E4'))
 eq(q.next.board.billy.hp,2);eq(q.next.board['r-robin'].hp,2)
 s.board.billy.hp=2
 eq(play(s,quick,use(s,'r-robin','D4')).next.board.billy,undefined)
})
test('Duel requires reciprocal basics and the target can decline',()=>{
 const s=board(['achilles','D4'],['r-hercules','E4'])
 const n=play(s,use(s,'achilles')).next
 const q=play(n,shoot(n,'achilles','E4'),shoot(n,'r-hercules','D4'))
 eq(q.next.board.achilles.hp,7);eq(q.next.board['r-hercules'].hp,1)
 eq(play(n,shoot(n,'achilles','E4')).next.board['r-hercules'].hp,3)
})
test('assisted basics have a real source and interruption removes the benefit',()=>{
 const s=board(['earhart','D2'],['robin','D3'],['tin','E3'],['r-medusa','F2'],['r-zeus','F3'])
 const spot=use(s,'earhart','F3')
 const shot={robin:{assist:'earhart',kind:'hit',victim:'r-zeus',k:pos('F3'),hits:[{amount:99}]}}
 assert.throws(()=>play(s,shot))
 eq(play(s,spot,shot).next.board['r-zeus'].hp,3)
 eq(play(s,spot,shot,use(s,'r-medusa')).next.board['r-zeus'].hp,5)
})
test('terrain blocks either lines or movement and expires on schedule',()=>{
 const s=board(['pigs','D2'],['robin','C3'],['r-mulan','E3'],['snowqueen','B2'])
 const t=play(s,use(s,'pigs','D3'),use(s,'snowqueen','E4',{second:pos('F4')})).next
 assert.ok(!opts(t,'robin').some(o=>!o.skill&&o.kind==='hit'))
 assert.ok(!opts(t,'r-mulan').some(o=>o.to===pos('E4')))
 const n=play(t).next
 eq(n.marks.map(m=>m.kind),['cover'])
 eq(play(n).next.marks,[])
 eq(play(t,walk(t,'r-mulan','D3')).next.marks,[])
})
test('displacements read a common snapshot and competing claims both fail',()=>{
 const s=board(['hook','C4'],['r-robin','D3'],['r-genie','E5'],['r-mulan','D5'])
 const grab=use(s,'hook'),wish=use(s,'r-genie','D5',{choice:'Freedom',landing:pos('D4')})
 const q=play(s,grab,wish)
 eq(q.next.board['r-robin'].k,pos('D3'));eq(q.next.board['r-mulan'].k,pos('D5'))
 eq(q.scene.steps.filter(m=>m.clash).length,2)
})
test('the fast planner spends Break the Line for a lethal advance and can save the Horse',()=>{
 for(const side of [0,1]){
  const s=board(['spartacus','D3'],['r-mulan','E3',2],['odysseus','A6'])
  if(side){
   s.board=Object.fromEntries(c.units(s.board).map(u=>{
    const t=c.spawn(c.baseId(u.id),48-u.k,!u.foe,u.hp)
    return [t.id,t]
   }))
  }
  const v=c.publicView(s,side)
  const [p]=c.tacticalPlans(c.tacticalBoard(v,side),v.hand,c.styles.rush,c.randomStream(321),1,false,true)
  const id=side?'r-spartacus':'spartacus'
  assert.ok(p.orders[id].skill)
  assert.ok(!p.orders[side?'r-odysseus':'odysseus'].passenger)
  eq(c.resolveRound(s,side?[{},p]:[p,{}]).next.board[id].k,side?48-pos('E3'):pos('E3'))
 }
})

test('v6 restricts ordinary attacks while v5 rooms retain old damage, diagonals and recruits',()=>{
 for(const id of ['robin','odin','zeus','apollo','napoleon','blackbeard']){
  const s=board([id,'B3'],['r-hercules','C4'],['r-mulan','C3'],['r-tin','B6'])
  s.version=c.balanceRulesVersion
  const hits=()=>opts(s,id).filter(o=>o.kind==='hit'&&!o.skill)
  eq(hits().some(o=>o.k===pos('C4')),false)
  eq(hits().some(o=>o.k===pos('B6')),!['napoleon','blackbeard'].includes(id))
  eq(play(s,shoot(s,id,'C3')).next.board['r-mulan'].hp,5-Math.max(1,c.cards[id][3]-1))
  s.version=c.eventRulesVersion
  const old=shoot(s,id,'C4')
  eq(play(s,old).next.board['r-hercules'].hp,7-c.cards[id][3])
  eq(play(s,shoot(s,id,'C3')).next.board['r-mulan'].hp,5-c.cards[id][3])
  s.version=c.allyRulesVersion
  assert.throws(()=>play(s,old),/Illegal order/)
 }
 const s=board()
 s.teams[0].hand=['mulan','apollo']
 s.teams[0].energy=6
 const plans=[{drops:[{id:'mulan',k:0},{id:'apollo',k:7}]},{}]
 assert.throws(()=>c.resolveRound(s,plans),/energy/)
 s.version=c.eventRulesVersion
 eq(c.resolveRound(s,plans).next.board.mulan.hp,4)
})

test('Breaking Wave selects a push or pull on the same strip, before ordinary steps',()=>{
 for(const axis of ['Across','Vertical']){
  const s=board(['poseidon','B4'],['r-robin','E4'])
  const wave=mode=>use(s,'poseidon','E4',{choice:mode+' · '+axis})
  eq(play(s,wave('Push')).next.board['r-robin'].k,pos('F4'))
  eq(play(s,wave('Pull')).next.board['r-robin'].k,pos('D4'))
  const n=play(s,wave('Pull'),walk(s,'r-robin','E5')).next
  eq(n.board['r-robin'].k,pos('D4'))
  s.version=c.returnRulesVersion
  const prior=play(s,wave('Pull'),walk(s,'r-robin','E5')).next
  s.version=c.rulesVersion
  eq(prior.board['r-robin'].k,pos(axis==='Vertical'?'E4':'E5'))
  s.board.tin=c.spawn('tin',pos('D4'))
  eq(play(s,wave('Pull')).next.board['r-robin'].k,pos('E4'))
  s.version=c.eventRulesVersion
  eq(play(s,use(s,'poseidon','E4',{choice:axis})).next.board['r-robin'].k,pos('F4'))
 }
})

test('pulls interrupt basic fire and Mirror Shield returns each distant shot',()=>{
 for(const id of ['hook','piper']){
  const s=board([id,'B4'],['r-robin','E4'])
  const n=play(s,use(s,id,id==='hook'?'E4':'C4'),shoot(s,'r-robin','B4')).next
  eq(n.board['r-robin'].k,pos('C4'))
  eq(n.board[id].hp,c.cards[id][2])
 }
 const s=board(['perseus','C3'],['r-robin','E3'],['r-zeus','C5'])
 const n=play(s,use(s,'perseus'),shoot(s,'r-robin','C3'),shoot(s,'r-zeus','C3')).next
 eq(n.board.perseus.hp,c.cards.perseus[2])
 eq(n.board['r-robin'].hp,1)
 eq(n.board['r-zeus'].hp,2)
})

test('extended lunges need a target and an open path, and new area attacks punish clusters',()=>{
 for(const [id,k,to,n] of [['mulan','D4','C4',3],['achilles','D4','C4',4],['minotaur','E4','D4',4]]){
  const s=board([id,'B4'],['r-hercules',k])
  const out=play(s,use(s,id,k)).next
  eq(out.board[id].k,pos(to))
  eq(out.board['r-hercules'].hp,7-n)
  s.board.tin=c.spawn('tin',pos('C4'))
  assert.ok(!opts(s,id).some(o=>o.skill&&o.k===pos(k)))
 }
 for(const [id,a,b] of [['thor',3,1],['gilgamesh',3,2],['cerberus',2,2]]){
  const s=board([id,'B4'],['r-hercules','D4'],['r-mulan','D3'])
  const n=play(s,use(s,id,id==='cerberus'?undefined:'D4')).next
  eq(n.board['r-hercules'].hp,7-a)
  eq(n.board['r-mulan'].hp,5-b)
 }
})

test('v7 basics pass through teammates on both seats, while cover, enemies and signatures keep their rules',()=>{
 for(const side of [false,true]){
  const id=name=>side?'r-'+name:name, rival=side?'hercules':'r-hercules'
  const s=board([id('zeus'),'B4'],[id('tin'),'C4'],[id('robin'),'D4'],[rival,'E4'])
  const z=id('zeus'),shot=shoot(s,z,'E4')
  const canShoot=()=>opts(s,z).some(o=>o.victim===rival&&!o.skill)
  eq(play(s,shot).next.board[rival].hp,4)
  assert.ok(!opts(s,z).some(o=>o.skill&&o.victim===rival))
  s.version=c.balanceRulesVersion
  assert.ok(!canShoot())
  assert.throws(()=>play(s,shot),/Illegal order/)
  s.version=c.rulesVersion
  s.marks=[{kind:'cover',k:pos('C4')}]
  assert.ok(!canShoot())
  s.marks=[]
  s.round=4
  for(const map of ['strand','valley']){
   s.map=map
   assert.ok(!canShoot())
  }
  s.round=5
  assert.ok(canShoot())
  delete s.board[id('robin')]
  const enemy=c.spawn('mulan',pos('D4'),!side)
  s.board[enemy.id]=enemy
  assert.ok(!canShoot())
  assert.ok(shoot(s,z,'D4'))
 }
})

test('v8 resolves simultaneous hits within each stage and cancels later actions on defeat',()=>{
 for(const hp of [4,5]){
  const s=board(['zeus','B3'],['r-hercules','D3',hp],['leonidas','D4',7])
  const {next,scene}=play(s,use(s,'zeus','D3'),shoot(s,'r-hercules','D4'))
  eq(next.board.leonidas.hp,hp===4?7:3)
  eq(scene.attacks.map(a=>a.stage),hp===4?[0]:[0,1])
 }
 for(const [id,kind] of [['hercules','skill'],['hercules','hit'],['robin','hit']]){
  const s=board([id,'C3',1],['r-'+id,'D3',1])
  eq(play(s,order(s,id,kind,'D3'),order(s,'r-'+id,kind,'C3')).next.board,{})
 }
 const s=board(['robin','B4',1],['r-hercules','C4',5])
 const duel=()=>play(s,shoot(s,'robin','C4'),shoot(s,'r-hercules','B4')).next
 eq(duel().board['r-hercules'].hp,5)
 s.version=c.allyRulesVersion
 eq(duel().board['r-hercules'].hp,4)
})

test('ranged shots check the original aim after movement, including collisions and new blockers',()=>{
 const hp=(target,to,...others)=>{
  const s=board(['robin','B2'],['r-hercules',target,5],...others)
  return play(s,shoot(s,'robin',target),to?walk(s,'r-hercules',to):{}).next.board['r-hercules'].hp
 }
 eq(hp('D4',null,['tin','C3']),3)
 eq(hp('D4','C4'),5)
 eq(hp('D3','C3'),3)
 eq(hp('D3','D2'),5)
 eq(hp('C3','D3'),5)
 eq(hp('D2','C2'),3)
 eq(hp('E2','F2'),5)
 const s=board(['robin','B4'],['r-hercules','D4',5],['mulan','C3'],['r-tin','C5'])
 const fire=(...moves)=>play(s,shoot(s,'robin','D4'),...moves)
 const dodge=fire(walk(s,'r-hercules','D3'))
 eq(dodge.scene.attacks[0].miss,'Dodged')
 const mirrored=seats.playback(dodge.scene,1)
 eq(mirrored.attacks[0].id,'r-robin')
 eq(mirrored.postShots.hercules.k,pos('D3'))
 eq(mirrored.preMelee.hercules.k,pos('D4'))
 eq(fire(walk(s,'r-hercules','D3'),walk(s,'mulan','D3')).next.board['r-hercules'].hp,3)
 eq(fire(walk(s,'r-tin','C4')).scene.attacks[0].miss,'Blocked')
 eq(fire(walk(s,'mulan','C4')).next.board['r-hercules'].hp,3)
 s.version=c.allyRulesVersion
 eq(fire(walk(s,'r-hercules','D3')).next.board['r-hercules'].hp,3)
})

test('aiming at a vacant tile hits only an enemy that arrives there before ranged fire',()=>{
 const s=board(['robin','B4'],['r-hercules','D4'],['mulan','C3'])
 const aim={robin:{kind:'hit',k:pos('D3')}}
 const result=play(s,aim,walk(s,'r-hercules','D3'))
 eq(result.next.board['r-hercules'].hp,5)
 eq(result.scene.attacks[0].stage,3)
 eq(play(s,aim).scene.attacks[0].miss,'Miss')
 const guest=board(['r-robin','F4'],['hercules','E4'])
 const reply=play(guest,{'r-robin':{kind:'hit',k:pos('E3')}},walk(guest,'hercules','E3'))
 eq(reply.next.board.hercules.hp,5)
 eq(seats.playback(reply.scene,1).orders.robin.k,pos('C3'))
 s.marks=[{kind:'cover',k:pos('C4')}]
 assert.throws(()=>play(s,aim),/Illegal order/)
 s.marks=[]
 s.round=4
 s.map='strand'
 assert.throws(()=>play(s,aim),/Illegal order/)
 s.round=5
 eq(play(s,aim,walk(s,'mulan','D3')).next.board.mulan.hp,5)
 eq(play(s,aim,walk(s,'mulan','D3'),walk(s,'r-hercules','D3')).scene.attacks[0].miss,'Miss')
 assert.throws(()=>play(s,{mulan:{kind:'hit',k:pos('D3')}}),/Illegal order/)
 s.version=c.stageRulesVersion
 assert.throws(()=>play(s,aim),/Illegal order/)
})

test('Bull Rush takes E1 before a normal step, but two ability landings still clash',()=>{
 const s=board(['minotaur','D1'],['r-buddha','F1'],['r-mulan','E2'])
 const rush=use(s,'minotaur','F1'),step=walk(s,'r-mulan','E1')
 const {scene,next}=play(s,rush,step)
 eq(scene.preMelee.minotaur.k,pos('E1'))
 eq(scene.preMelee['r-buddha'].hp,5)
 eq(scene.steps.map(m=>[m.phase,m.clash]),[['ability',false],['step',true]])
 eq(next.board['r-mulan'].k,pos('E2'))
 s.version=c.returnRulesVersion
 eq(play(s,rush,step).next.board.minotaur.k,pos('D1'))
 const t=board(['minotaur','D1'],['r-buddha','F1'],['r-mulan','F2'])
 const clash=play(t,use(t,'minotaur','F1'),use(t,'r-mulan','E1'))
 eq(clash.scene.steps.map(m=>[m.phase,m.clash]),[['ability',true],['ability',true]])
 eq(clash.next.board.minotaur.k,pos('D1'))
 eq(clash.next.board['r-buddha'].hp,5)
})

test('Hermes takes both landings before melee or neither if another ability contests one',()=>{
 const s=board(['hermes','C2'],['aladdin','D2'],['r-tin','C3'],['r-mulan','E4'])
 const fly=use(s,'hermes','C5')
 const {scene,next}=play(s,fly,shoot(s,'r-tin','C2'))
 eq(scene.preMelee.hermes.k,pos('C5'))
 eq(scene.preMelee.aladdin.k,pos('D5'))
 eq(scene.attacks[0].miss,'Out of reach')
 eq(next.board.hermes.hp,5)
 const blocked=play(s,fly,use(s,'r-mulan','D5'))
 eq(blocked.next.board.hermes.k,pos('C2'))
 eq(blocked.next.board.aladdin.k,pos('D2'))
 eq(blocked.next.board['r-mulan'].k,pos('E4'))
})

test('Undertow carries a linked basic through retreat and a displaced shooter rechecks range',()=>{
 const s=board(['mermaid','B4'],['robin','D4'],['r-hercules','G4'])
 const {scene}=play(s,use(s,'mermaid','D4',{landing:pos('C4')}),shoot(s,'robin','G4'))
 eq(scene.attacks.map(a=>a.stage),[0])
 eq(scene.preMelee.robin.k,pos('C4'))
 eq(scene.preMelee['r-hercules'].hp,5)
 const t=board(['poseidon','B4'],['r-robin','E4'])
 const {scene:q}=play(t,use(t,'poseidon','E4',{choice:'Push · Vertical'}),shoot(t,'r-robin','B4'))
 eq(q.preMelee['r-robin'].k,pos('F4'))
 eq(q.attacks[0].miss,'Out of reach')
})

test('an entry trap hits once in the phase that enters the tile',()=>{
 for(const skill of [true,false]){
  const s=board(['minotaur','D4',2],['r-tesla','E3'])
  s.marks=[{kind:'trap',id:'r-tesla',foe:true,k:pos('E4')}]
  const {scene,next}=play(s,skill?use(s,'minotaur','E4'):walk(s,'minotaur','E4'))
  eq(scene.events.filter(e=>e.phase==='trap').map(e=>e.stage),[skill?0:2])
  eq(next.board.minotaur,undefined)
  eq(scene.preMelee.minotaur.hp,skill?0:2)
 }
})

test('Magic Carpet dodges Mjölnir before damage in v12, including in mirrored rooms',()=>{
 for(const side of [0,1]){
  const runner=side?'r-aladdin':'aladdin',thor=side?'thor':'r-thor'
  const from=side?'E4':'C4',to=side?'C4':'E4'
  const s=board([runner,from],[thor,'D4'])
  const jump=use(s,runner,to),hammer=use(s,thor,from)
  const {scene,next}=play(s,jump,hammer)
  eq(next.board[runner].k,pos(to))
  eq(next.board[runner].hp,3)
  eq(scene.marks.find(m=>m.kind==='hammer').k,pos(from))
  eq(seats.playback(scene,side).beforeReturns.aladdin.k,pos('E4'))
  eq(play(s,walk(s,runner,side?'E3':'C3'),hammer).next.board[runner],undefined)
  s.version=c.travelRulesVersion
  eq(play(s,jump,hammer).next.board[runner],undefined)
 }
})

test('area damage uses the landing tile and respects protection cast before a flight',()=>{
 const s=board(['hermes','C2'],['aladdin','D2'],['athena','C1'],['r-thor','E4'])
 const fly=use(s,'hermes','C4'),hammer=use(s,'r-thor','C4')
 const shield=use(s,'athena','D2',{other:'hermes'})
 const {scene,next}=play(s,fly,shield,hammer)
 eq(scene.beforeReturns.aladdin.k,pos('D4'))
 eq(scene.blocked.aladdin,3)
 eq(next.board.aladdin.hp,3)
 eq(next.board.hermes.hp,5)
 const bare=play(s,fly,hammer)
 eq(bare.next.board.aladdin,undefined)
 eq(bare.next.board.hermes.hp,2)
})

test('ability moves dodge a returning hammer and Gungnir, while Palm reaches the landing',()=>{
 const s=board(['aladdin','C4'],['r-thor','D4'],['r-buddha','G4'])
 const jump=use(s,'aladdin','E4')
 s.marks=[{kind:'hammer',id:'r-thor',k:pos('C4'),foe:true,due:true}]
 eq(play(s,jump).next.board.aladdin.hp,3)
 s.marks=[{kind:'palm',id:'r-buddha',foe:true,due:true}]
 const palm=play(s,jump)
 eq(palm.scene.preMelee.aladdin.k,pos('E4'))
 eq(palm.next.board.aladdin,undefined)
 const t=board(['gingerbread','C4'],['r-odin','D4'])
 t.marks=[{kind:'odin',id:'r-odin',lane:3,foe:true,due:true}]
 eq(play(t,use(t,'gingerbread','C3')).next.board.gingerbread.hp,3)
 eq(play(t,walk(t,'gingerbread','C3')).next.board.gingerbread.hp,1)
})

test('a failed ability move leaves a target exposed and a successful pull still deals its own hit',()=>{
 const s=board(['minotaur','D1'],['r-buddha','F1'],['r-mulan','F2'],['r-thor','D3'])
 const charge=use(s,'minotaur','F1'),hammer=use(s,'r-thor','D1')
 eq(play(s,charge,hammer).scene.damage.minotaur,1)
 eq(play(s,charge,hammer,use(s,'r-mulan','E1')).scene.damage.minotaur,3)
 const t=board(['ahab','B4'],['r-hercules','E4'])
 const {scene}=play(t,use(t,'ahab','E4'))
 eq(scene.events.find(e=>e.phase==='hit').k,pos('D4'))
 eq(scene.preMelee['r-hercules'].hp,6)
})

test('Wukong and Sun Tzu check the formation after jumps, before ordinary steps',()=>{
 const s=board(['wukong','B4'],['r-gingerbread','C3'],['r-mulan','D3'])
 const clones=use(s,'wukong')
 const move=use(s,'r-mulan','C2')
 eq(play(s,clones,move).scene.damage,{'r-gingerbread':2})
 eq(play(s,clones,walk(s,'r-mulan','D2')).scene.damage,{'r-mulan':2})
 const t=board(['suntzu','A4'],['r-mulan','D3'],['r-gingerbread','E3'])
 const divide=use(t,'suntzu')
 eq(play(t,divide,use(t,'r-mulan','C2')).scene.damage,{})
 eq(play(t,divide,walk(t,'r-mulan','D2')).scene.damage,{'r-mulan':2,'r-gingerbread':2})
})

test('knockback and knockout movement require the hit, then finish before melee',()=>{
 for(const id of ['hercules','spartacus']){
  const s=board([id,'C4'],['r-mulan','D4',id==='hercules'?5:2])
  const attack=use(s,id)
  const {scene}=play(s,attack)
  eq(scene.steps.map(m=>m.phase),['reaction'])
  eq(scene.preMelee[id==='hercules'?'r-mulan':id].k,pos(id==='hercules'?'E4':'D4'))
  const miss=play(s,attack,use(s,'r-mulan','C3')).scene
  eq(miss.steps.map(m=>m.phase),['ability'])
  eq(miss.attacks[0].miss,'Dodged')
 }
})
