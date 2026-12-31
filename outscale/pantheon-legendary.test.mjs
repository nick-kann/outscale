import assert from 'node:assert/strict'
import test from 'node:test'
import c from './pantheon/board/core.cjs'
import {duelViews} from './pantheon/board/duel-views.mjs'

const eq=assert.deepEqual,views=duelViews(c)
for(const flip of [0,1])test('Legendary signatures, counters and mirrored orders from seat '+flip,()=>{
 const pos=t=>c.at(flip?71-t.charCodeAt(0):t.charCodeAt(0)-65,+t[1]-1)
 const id=t=>!flip?t:t.startsWith('r-')?t.slice(2):'r-'+t
 function board(...rows){
  const s=c.createMatch([c.starter,c.starter],42)
  for(const [key,k,hp] of rows){
   const v=id(key)
   s.board[v]=c.spawn(v,pos(k),v.startsWith('r-'),hp)
  }
  return s
 }
 const unit=(s,t)=>s.board[id(t)]
 const opts=(s,t)=>c.legal(s.board,unit(s,t),s.round,c.boardIndex(s.board,s.marks,s.teams))
 const play=(s,orders,label)=>{
  const plans=[{orders:{},drops:[]},{orders:{},drops:[]}],copy=structuredClone(s)
  for(const [key,cmd,at,other] of orders){
   const o=opts(s,key).find(o=>(cmd==='use'?o.skill:!o.skill&&o.kind===cmd)&&(!at||o.k===pos(at))&&
    (!other||(typeof other==='number'?o.hits?.length===other:(o.other??o.targets?.[1])===id(other))))
   assert.ok(o,key+' '+cmd+' '+at+' '+other)
   plans[+unit(s,key).foe].orders[id(key)]=o
  }
  const {scene,next}=c.resolveRound(s,plans)
  const fast=c.exchange(s,plans.map((p,i)=>c.validate(s,i,p)),false)
  for(const k in fast)eq(fast[k],scene[k])
  for(const who of scene.fired)if(next.board[who])eq(next.board[who].ready,false)
  eq(copy,s)
  const packets=plans.map((p,i)=>views.pack(s,i,views.plan(p,i)))
  eq(views.resolve(s,packets),{scene,next})
  const guest=views.playback(scene,1)
  if(label==='shades'){
   eq(guest.attacks.length,2)
   for(const h of guest.attacks){
    const grave=guest.orders[h.id].hits.find(t=>t.spirit===h.spirit)
    eq(h.origin,grave.grave)
    assert.ok(guest.events.some(e=>e.spirit===h.spirit&&e.origin===h.origin))
   }
  }
  if(label==='phalanx')assert.ok(scene.events.some(e=>e.phase==='relay'&&e.target===id('tin')&&e.amount===2))
  return next
 }
 let s=board(['hercules','C3'],['r-tin','D3'],['r-mulan','E3'])
 let n=play(s,[['hercules','use']],'collision')
 eq(unit(n,'r-tin').hp,3);eq(unit(n,'r-mulan').hp,2);eq(unit(n,'r-tin').k,pos('D3'))
 // No collision damage behind a target that escapes before the volley.
 s=board(['hercules','C3'],['r-invisible','D3'],['r-mulan','E3'])
 n=play(s,[['hercules','use'],['r-invisible','use','D4']])
 eq(unit(n,'r-mulan').hp,5)
 s=board(['hercules','C3'],['r-tin','D3'])
 s.marks.push({id:id('tesla'),foe:!!flip,kind:'trap',k:pos('E3')})
 n=play(s,[['hercules','use']],'knockback')
 eq(unit(n,'r-tin').k,pos('E3'));eq(unit(n,'r-tin').hp,2)
 s=board(['athena','C3'],['david','D3'],['tin','C4'],['r-robin','E3'])
 n=play(s,[['athena','use','D3','tin'],['r-robin','hit','D3'],['tin','walk','D4']],'phalanx')
 eq(unit(n,'david').hp,3);eq(unit(n,'david').aegis,0);eq(unit(n,'tin').aegis,2)
 eq(unit(play(n,[]),'tin').aegis,0)
 eq(unit(play(s,[['athena','use','D3','tin']]),'tin').aegis,0)
 s=board(['hermes','C2'],['hercules','D2'],['r-tin','C3'],['r-mulan','E5'])
 n=play(s,[['hermes','use','C5']],'transport')
 eq(unit(n,'hermes').k,pos('C5'));eq(unit(n,'hercules').k,pos('D5'));eq(unit(n,'hercules').ready,true)
 n=play(s,[['hermes','use','C5'],['r-mulan','walk','D5']],'priority-transport')
 eq(unit(n,'hermes').k,pos('C5'));eq(unit(n,'hercules').k,pos('D5'));eq(unit(n,'r-mulan').k,pos('E5'))
 assert.throws(()=>play(s,[['hermes','use','C5'],['hercules','walk','D1']]),/committed/)
 s=board(['heimdall','E4'],['r-tin','B1'])
 n=play(s,[['heimdall','use','A1'],['r-tin','walk','A1']],'intercept')
 eq(n.winner,null);eq(unit(n,'heimdall').k,pos('A1'));eq(unit(n,'r-tin').k,pos('B1'))
 eq(unit(play(s,[['heimdall','use','A1']]),'heimdall').k,pos('A1'))
 eq(play(s,[['heimdall','use','A2'],['r-tin','walk','A1']]).winner,1-flip)
 s=board(['ares','C4'],['robin','B3'],['r-tin','D3'],['r-werewolf','D4'])
 n=play(s,[['ares','use','D3','r-werewolf'],['robin','hit','D3'],['r-werewolf','hit','C4']])
 eq(unit(n,'r-tin').hp,7);eq(unit(n,'r-werewolf').hp,3)
 // God of War counts ability and melee hits, before ordinary arrows fly.
 s=board(['ares','C4'],['robin','B3'],['r-blackbeard','D3'],['r-werewolf','D4'])
 n=play(s,[['ares','use','D3','r-werewolf'],['robin','hit','D3'],['r-blackbeard','hit','B3'],['r-werewolf','hit','C4']])
 eq(unit(n,'r-blackbeard').hp,3);eq(unit(n,'r-werewolf').hp,3)
 s=board(['ares','C4'],['mulan','C3'],['r-mulan','D3'],['r-werewolf','D4'])
 n=play(s,[['ares','use','D3','r-werewolf'],['mulan','hit','D3'],['r-mulan','hit','C3'],['r-werewolf','hit','C4']],'war')
 eq(unit(n,'r-mulan'),undefined);eq(unit(n,'r-werewolf').hp,3)
 eq(unit(play(s,[['ares','use','D3','r-werewolf'],['mulan','hit','D3']]),'r-mulan').hp,1)
 s=board(['ares','C4'],['r-ares','D4'],['mulan','D3'])
 n=play(s,[['ares','use','D4'],['r-ares','use','C4'],['mulan','hit','D4']])
 eq(unit(n,'ares').hp,6);eq(unit(n,'r-ares').hp,2)
 s=board(['hades','A1'],['robin','D4',1],['hercules','D3',1],['r-blackbeard','E4'],['r-werewolf','E3'])
 n=play(s,[['r-blackbeard','hit','D4'],['r-werewolf','hit','D3']])
 eq(n.marks.filter(m=>m.kind==='grave').length,2)
 eq(unit(n,'hades').ready,true)
 const raised=play(n,[['hades','use','E3',2]],'shades')
 eq(Object.keys(raised.board).length,3);eq(unit(raised,'r-werewolf').hp+unit(raised,'r-blackbeard').hp,6)
 const blocked=play(n,[['r-werewolf','walk','D3'],['r-blackbeard','walk','D4']])
 assert.ok(!opts(blocked,'hades').some(o=>o.skill))
 // Revival removes the grave, even if Hades committed a shot there.
 s=board(['hades','B1'],['anubis','C1'],['r-tin','E2'])
 s.marks=[{id:id('robin'),kind:'grave',k:pos('D2'),foe:!!flip}]
 s.teams[flip].dead=['robin']
 n=play(s,[['anubis','use','A3'],['hades','use','E2']],'revive')
 eq(unit(n,'r-tin').hp,7);eq(n.marks.length,0)
 eq(unit(n,'robin').ready,false);eq(unit(n,'robin').hp,3)
 // Hades can concentrate two clear basic attacks into one target.
 s=board(['hades','A1'],['r-werewolf','D4'])
 s.marks=[{id:id('hercules'),kind:'grave',k:pos('D3'),foe:!!flip},
  {id:id('zeus'),kind:'grave',k:pos('D6'),foe:!!flip}]
 n=play(s,[['hades','use','D4',2]],'concentrated')
 eq(unit(n,'r-werewolf').hp,1)
 // A second runner crosses if Heimdall guesses only one lane.
 s=board(['heimdall','E4'],['r-werewolf','B1'],['r-mulan','B5'])
 n=play(s,[['heimdall','use','A1'],['r-werewolf','walk','A1'],['r-mulan','walk','A5']],'split')
 eq(n.winner,1-flip)
 // Both targets lose hearts while hitting back, producing maximum War.
 s=board(['ares','C4'],['hermes','D2'],['athena','D6'],['r-werewolf','D3'],['r-hercules','D5'])
 n=play(s,[['ares','use','D3','r-hercules'],['hermes','hit','D3'],['athena','hit','D5'],['r-werewolf','hit','D2'],['r-hercules','hit','D6']],'war-max')
 eq(unit(n,'r-hercules').hp,2);eq(unit(n,'r-werewolf'),undefined)
 // One grave can fire only once and intervening units still stop the shot.
 s=board(['hades','A1'],['tin','D2'],['r-tin','E2'])
 s.marks=[{id:id('robin'),kind:'grave',k:pos('C2'),foe:!!flip}]
 assert.ok(!opts(s,'hades').some(o=>o.skill))
})
