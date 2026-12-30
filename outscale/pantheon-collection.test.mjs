import assert from 'node:assert/strict'
import test from 'node:test'
import c from './pantheon/board/core.cjs'
import {duelViews} from './pantheon/board/duel-views.mjs'

const seats=duelViews(c)
const eq=assert.deepEqual
const pos=str=>c.at(str.charCodeAt(0)-65,+str[1]-1)
const board=(...rows)=>{
 const s=c.createMatch([c.starter,c.starter],123)
 for(const [id,k,h] of rows){
  const u=c.spawn(id,pos(k),id.startsWith('r-'),h)
  s.board[u.id]=u
 }
 return s
}
const opts=(s,id)=>c.legal(s.board,s.board[id],s.round,c.boardIndex(s.board,s.marks,s.teams))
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
test('Invisible Man vanishes before direct orders, still collides and takes area damage',()=>{
 const s=board(['invisible','C4'],['r-robin','C3'],['r-blackbeard','E4'])
 const vanish=use(s,'invisible','D4')
 const {scene,next}=play(s,vanish,shoot(s,'r-robin','C4'),use(s,'r-blackbeard'))
 eq(next.board.invisible.k,pos('D4'));eq(next.board.invisible.hp,2)
 const rival=c.sceneFor(scene,1)
 eq(rival.steps,[]);eq(rival.orders.invisible.k,pos('C4'))
 for(const k of ['opening','moved','after','hits'])eq(rival[k].invisible,undefined)
 eq(rival.final.invisible.k,pos('D4'))
 eq(play(s,vanish,walk(s,'r-blackbeard','D4')).next.board.invisible.k,pos('C4'))
 s.board.invisible.k=pos('F4')
 assert.ok(!opts(s,'invisible').some(o=>o.skill&&o.k===pos('G4')))
})
test('Palm uses actual Hold, survives petrification after cast, and checks both casters together',()=>{
 let s=board(['buddha','B4'],['r-buddha','E4'],['r-david','D3'],['robin','B3'],['r-medusa','D4'])
 s=play(s,use(s,'buddha'),use(s,'r-buddha')).next
 eq(s.marks.length,2)
 s.board.buddha.hp=1;s.board['r-buddha'].hp=1
 let q=play(s,walk(s,'r-david','C3'),walk(s,'robin','C3'))
 eq(q.next.board.buddha,undefined);eq(q.next.board['r-buddha'],undefined)
 eq(q.next.board.robin,undefined);eq(q.next.board['r-david'],undefined)
 q=play(s,use(s,'r-medusa'))
 eq(q.next.board.buddha.hp,1);eq(q.next.board['r-david'].hp,2)
 s.round=20;s.board.buddha.ready=true
 assert.ok(!opts(s,'buddha').some(o=>o.skill))
})
test('Palm cancels on knockout even with Sunrise. Warning arrivals are exposed and impact arrivals safe',()=>{
 let s=board(['buddha','C4',2],['ra','B4'],['r-robin','D4'])
 let q=c.resolveRound(s,[{orders:use(s,'buddha')},{drops:[{id:'mulan',k:pos('G4')}]}])
 s=q.next
 eq(play(s,shoot(s,'r-robin','C4')).next.board.buddha.hp,3)
 eq(play(s,shoot(s,'r-robin','C4')).next.board['r-mulan'].hp,4)
 s.teams[1].hand=['david']
 q=c.resolveRound(s,[{},{orders:walk(s,'r-mulan','F4'),drops:[{id:'david',k:pos('G3')}]}])
 eq(q.next.board['r-mulan'].hp,1);eq(q.next.board['r-david'].hp,3)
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
test('Three Wishes are distinct, single-charge choices. No scoring or contested landing',()=>{
 const s=board(['genie','E2'],['robin','F2',1],['r-robin','E3'])
 const wish=choice=>use(s,'genie','F2',{choice})
 let q=play(s,wish('Life'),shoot(s,'r-robin','F2'))
 eq(q.next.board.robin.hp,1);eq(q.next.board.genie.ready,false)
 eq(play(s,wish('Power'),shoot(s,'robin','E3')).next.board['r-robin'],undefined)
 const hop=use(s,'genie','F2',{choice:'Freedom',landing:pos('F3')})
 eq(play(s,hop).next.board.robin.k,pos('F3'))
 eq(play(s,hop,walk(s,'r-robin','F3')).next.board.robin.k,pos('F2'))
 assert.ok(!opts(s,'genie').some(o=>o.landing===pos('G2')))
})
test('Hammer traces the actual return, ignores a corner touch and disappears on a knockout',()=>{
 const s=board(['thor','B3'],['r-tin','D3'],['r-werewolf','C3'],['r-mulan','C4'])
 const q=play(s,use(s,'thor','D3')).next
 eq(q.board['r-tin'].hp,7)
 const r=play(q,walk(q,'thor','B4')).next
 eq(r.board['r-tin'].hp,5);eq(r.board['r-werewolf'].hp,1);eq(r.board['r-mulan'].hp,2)
 q.board.thor.hp=1
 eq(play(q,shoot(q,'r-werewolf','B3')).next.board['r-tin'].hp,7)
 const diagonal=board(['thor','B2'],['r-mulan','B3'],['r-werewolf','C3'])
 diagonal.marks=[{id:'thor',kind:'hammer',foe:false,k:pos('D4')}]
 eq(play(diagonal).next.board['r-mulan'].hp,4)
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
test('adopted vault, spent revival, pursuit, pull and assisted shot',()=>{
 let s=board(['hannibal','B2'],['tin','C2'])
 eq(play(s,use(s,'hannibal')).next.board.hannibal.k,pos('D2'))
 s=board(['anubis','B3']);s.teams[0].dead=['zeus']
 const z=play(s,use(s,'anubis','A4')).next.board.zeus
 eq([z.ready,z.hp],[false,3])
 s=board(['horseman','D3'],['piper','E4'],['r-tin','D4',5])
 const pull=use(s,'piper','E3')
 eq(pull.piper.preview,pos('D3'))
 const n=play(s,pull,use(s,'horseman'),walk(s,'r-tin','D5')).next
 eq(n.board['r-tin'].hp,4)
 s=board(['einstein','B2'],['robin','B3'],['tin','C3'],['r-mulan','F3'])
 eq(play(s,use(s,'einstein')).next.board['r-mulan'].hp,2)
 assert.throws(()=>play(s,use(s,'einstein'),walk(s,'robin','B4')))
})

test('all 90 charges from both seats, canonical validation, immutable forecast and distinct mirrors',()=>{
 const ids=Object.keys(c.fighters)
 eq(ids.length,90)
 for(const side of [false,true])for(const type of ids){
  const s=board(),key=(id,enemy=false)=>(side!==enemy?'r-':'')+id
  function add(id,k,enemy=false,hp){
   const u=c.spawn(id,side?48-pos(k):pos(k),side!==enemy,hp)
   s.board[u.id]=u
   return u
  }
  const id=key(type)
  s.teams[+side].dead=['zeus']
  s.teams[+side].hand=['david']
  s.teams[+side].energy=9
  add(type,type==='heimdall'?'A2':'C2')
  const ally=add(type==='robin'?'apollo':'robin','C3',false,2)
  ally.lost=true
  add(type==='tin'?'athena':'tin','C4',false,3)
  const target=add('hercules','D2',true,5)
  add('zeus','E2',true,4)
  add('david','D3',true,2)
  let args=[]
  if(type==='werewolf'){
   target.hp=1;args=[shoot(s,id,'')];args[0][id]=opts(s,id).find(o=>!o.skill&&o.victim===target.id)
  }else if(type==='tin'){delete s.board[target.id];args=[shoot(s,key('zeus',true))]}
  else if(type==='ra'){
   ally.hp=1
   args=[shoot(s,key('david',true))]
   args[0][key('david',true)]=opts(s,key('david',true)).find(o=>!o.skill&&o.victim===ally.id)
  }else{
   if(type==='shere'||type==='gilgamesh')delete s.board[key('david',true)]
   if(['aladdin','hannibal','shere'].includes(type))delete s.board[key('zeus',true)]
   if(type==='witch')add('mulan','F3',true)
   if(type==='bigfoot'){delete s.board[ally.id];add('mulan','C1',false,2)}
   if(type==='arthur')add('mulan','C1')
   if(type==='alexander'||type==='hook')delete s.board[target.id]
   if(type==='apollo')delete s.board[key('david',true)]
   if(type==='apollo')add('mulan','E4',true)
   if(type==='reaper')target.hp=2
   if(type==='hades')s.marks.push({kind:'grave',id:key('zeus'),foe:side,k:side?48-pos('D1'):pos('D1')})
   if(type==='ares')add('mulan','B2',true)
   if(type==='einstein')delete s.board[key('david',true)]
   if(type==='shere')target.hp=3
   if(type==='leonardo')delete s.board[ally.id]
   if(type==='mermaid'){delete s.board[ally.id];add('robin','E4')}
   const options=opts(s,id).filter(o=>o.skill)
   assert.ok(options.length,type+' needs a legal trigger')
   eq(new Set(options.map(c.optionKey)).size,options.length,type)
   args=[{[id]:options[0]}]
  }
  const {scene,next}=play(s,...args)
  assert.ok(scene.fired.includes(id),type)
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
 eq(q.next.board.billy.hp,1);eq(q.next.board['r-robin'].hp,2)
 s.board.billy.hp=2
 eq(play(s,quick,use(s,'r-robin','D4')).next.board.billy,undefined)
})
test('Duel requires reciprocal basics and the target can decline',()=>{
 const s=board(['achilles','D4'],['r-hercules','E4'])
 const n=play(s,use(s,'achilles')).next
 const q=play(n,shoot(n,'achilles','E4'),shoot(n,'r-hercules','D4'))
 eq(q.next.board.achilles.hp,6);eq(q.next.board['r-hercules'].hp,2)
 eq(play(n,shoot(n,'achilles','E4')).next.board['r-hercules'].hp,4)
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
