import assert from 'node:assert/strict'
import test from 'node:test'
import core from './pantheon/board/core.cjs'
import {duelViews} from './pantheon/board/duel-views.mjs'
import {gameService,turnLife,matchLife} from './pantheon/board/rooms/game.mjs'

const service=gameService(core),seats=duelViews(core)
const decks=[core.starter,core.styles.build.deck]
function begin(timed=false){
 const room=service.create('host','invite',{deck:decks[0],timed},0)
 service.update(room,1,{type:'join',token:'guest',deck:decks[1]},100)
 return room
}
const empty={orders:[],drops:[]}
const lock=(packet=empty,round=1,game=1)=>({type:'lock',round,game,packet})
const persist=room=>JSON.parse(JSON.stringify(room))
test('server validates a single lock, rejects conflicting retries and resumes through a full game',()=>{
 let r=begin()
 const mull=lock({drops:[['mulan',21]],orders:[]})
 assert.throws(()=>service.update(r,0,lock({drops:[['not-real',21]],orders:[]}),103),/plan/)
 assert.throws(()=>service.update(r,0,lock({drops:[['mulan',27]],orders:[]}),103),/plan/)
 const missing=Object.keys(core.fighters).find(id=>!r.match.teams[0].hand.includes(id)&&core.cards[id][1]<=3)
 assert.throws(()=>service.update(r,0,lock({drops:[[missing,21]],orders:[]}),103),/plan/)
 assert.ok(service.update(r,0,mull,104))
 r=persist(r)
 const view=service.view(r,1)
 assert.equal(view.locked,false)
 assert.equal(JSON.stringify(view).includes('host'),false)
 assert.equal(view.locks,undefined)
 assert.deepEqual(view.position.teams[0].hand,[])
 assert.deepEqual(view.position.teams.map(t=>t.pile),[[],[]])
 assert.equal(service.view(r,0).locked,true)
 assert.equal(service.update(r,0,mull,109),false)
 assert.throws(()=>service.update(r,0,lock(),110),/conflict/)
 service.update(r,1,lock(),111)
 assert.equal(service.update(r,0,mull,112),false)
 assert.equal(r.match.round,2)
 assert.equal(service.view(r,1).position.round,1)
 for(let i=1;i<=6;i++){
  for(const side of [0,1])service.update(r,side,{type:'advance',round:i,game:1},112+i)
  const packet=seats.pack(r.match,0,{orders:{mulan:{kind:'walk',to:21+i,k:21+i}},drops:[]})
  service.update(r,1,lock(empty,i+1),120+i)
  r=persist(r)
  service.update(r,0,lock(packet,i+1),130+i)
  assert.equal(service.update(r,0,lock(packet,i+1),131+i),false)
 }
 assert.equal(r.match.winner,0)
 for(const side of [0,1])service.update(r,side,{type:'again',game:1},200)
 assert.equal(r.game,2)
 assert.equal(r.match.round,1)
 assert.throws(()=>service.update(r,1,lock(),201),/stale/)
 assert.equal(r.expires,200+matchLife)
})
test('only a pending lock can be cancelled, and late retries cannot replace or withdraw its successor',()=>{
 for(const side of [0,1]){
  let r=begin(true)
  delete r.lockVersions // Rooms saved before cancel was available.
  const original=lock(),unlock={type:'unlock',round:1,game:1,lockVersion:0}
  const deadline=r.deadline
  service.update(r,side,original,101)
  assert.equal(service.view(r,side).lockVersion,0)
  assert.throws(()=>service.update(r,1-side,unlock,102),/stale/)
  assert.throws(()=>service.update(r,side,{...unlock,round:2},103),/stale/)
  assert.ok(service.update(r,side,unlock,104))
  r=persist(r)
  assert.equal(service.update(r,side,unlock,105),false)
  assert.equal(service.view(r,side).locked,false)
  assert.equal(service.view(r,side).lockVersion,1)
  assert.equal(service.view(r,1-side).lockVersion,0)
  assert.equal(r.deadline,deadline)
  assert.throws(()=>service.update(r,side,original,106),/stale/)
  const replacement={...lock(),lockVersion:1}
  assert.ok(service.update(r,side,replacement,107))
  assert.throws(()=>service.update(r,side,unlock,108),/stale/)
  assert.equal(service.view(r,side).locked,true)
  service.update(r,1-side,lock(),109)
  assert.throws(()=>service.update(r,side,{...unlock,lockVersion:1},110),/stale/)
  assert.equal(service.update(r,side,replacement,111),false)
  assert.ok(service.view(r,side).scene)
  service.update(r,side,{type:'advance',round:1,game:1},112)
  assert.equal(service.view(r,side).lockVersion,0)
 }
})
test('a deadline or a second lock wins the race against cancellation',()=>{
 for(const timeout of [false,true]){
  const r=begin(true)
  service.update(r,0,lock({orders:[],drops:[['mulan',21]]}),101)
  if(timeout)service.tick(r,r.deadline)
  else service.update(r,1,lock(),102)
  const before=persist(r)
  assert.throws(()=>service.update(r,0,{type:'unlock',game:1,round:1,lockVersion:0},turnLife+101),/stale/)
  assert.deepEqual(persist(r),before)
  assert.equal(r.match.board.mulan.k,21)
 }
})
test('a timed room resolves one missing move once, while relaxed rooms have no turn timeout',()=>{
 const r=begin(true),relaxed=begin()
 service.update(r,0,lock({drops:[['mulan',21]],orders:[]}),101)
 assert.ok(!service.tick(r,turnLife+99))
 assert.ok(service.tick(r,turnLife+100))
 assert.ok(!service.tick(r,turnLife*2))
 assert.ok(!service.tick(relaxed,turnLife*10))
 assert.throws(()=>service.update(r,1,lock(),turnLife*2),/stale/)
 assert.equal(r.match.board.mulan.k,21)
 assert.equal(r.match.round,2)
 service.update(r,0,{type:'advance',game:1,round:1},turnLife*2)
 assert.equal(r.deadline,null)
 service.update(r,1,{type:'advance',game:1,round:1},turnLife*2+300)
 assert.equal(r.deadline,turnLife*3+300)
})
test('the next position and Trojan passenger stay private until that player advances',()=>{
 const r=begin()
 r.match.board.odysseus=core.spawn('odysseus',22)
 r.match.teams[0].hand=['mulan']
 const horse=core.legal(r.match.board,r.match.board.odysseus,1,core.boardIndex(r.match.board,[],r.match.teams)).find(o=>o.passenger)
 service.update(r,0,lock(seats.pack(r.match,0,{orders:{odysseus:horse},drops:[]})),101)
 service.update(r,1,lock(),102)
 const guest=service.view(r,1)
 assert.equal(guest.scene.final.mulan,undefined)
 assert.equal(guest.scene.orders.odysseus.passenger,undefined)
 assert.equal(guest.next.board,undefined)
 service.update(r,1,{type:'advance',game:1,round:1},103)
 assert.equal(service.view(r,1).position.board.mulan.k,horse.k)
})

test('private lobby admits two seats, keeps chat bounded and starts the clock only on mutual readiness',()=>{
 const r=service.create('host','invite',{lobby:true},0)
 const action=(seat,type,fields={},now=10)=>service.update(r,seat,{type,game:0,...fields},now)
 const ready=(seat,on=true,now)=>action(seat,'ready',{ready:on,timed:true,deck:decks[seat]},now)
 const expires=r.expires
 action(0,'clock',{timed:true})
 assert.throws(()=>action(0,'ready',{ready:true,timed:true,deck:[]}),/deck/)
 ready(0)
 assert.equal(r.expires,expires)
 assert.equal(r.game,0)
 assert.throws(()=>ready(1),/stale/)
 action(1,'join',{token:'guest',lobby:true})
 assert.throws(()=>action(1,'join',{token:'third',lobby:true}),/full/)
 assert.equal(r.game,0)
 assert.equal(service.view(r,1).deck,null)
 assert.deepEqual(service.view(r,1).ready,[true,false])
 assert.throws(()=>action(0,'clock',{timed:false}),/stale/)
 ready(0,false)
 ready(1)
 assert.equal(r.game,0)
 assert.equal(r.decks[0],null)
 assert.ok(!r.deadline)
 const chat={id:'a'.repeat(32),text:'Hello!'}
 assert.throws(()=>action(1,'chat',{...chat,text:' '.repeat(20)}),/chat/)
 assert.throws(()=>action(1,'chat',{...chat,text:'x'.repeat(241)}),/chat/)
 for(let i=0;i<32;i++)action(0,'chat',{id:String(i).padStart(32,'0'),text:'Hi'})
 action(1,'chat',chat)
 assert.equal(action(1,'chat',chat),false)
 const view=service.view(persist(r),0)
 assert.equal(view.chat.length,32)
 assert.deepEqual(view.chat.at(-1),{side:1,text:'Hello!'})
 assert.ok(!view.decks&&!view.tokens&&!view.invite)
 ready(0,true,9000)
 assert.equal(r.game,1)
 assert.equal(r.deadline,9000+turnLife)
 assert.ok(!r.lobby)
 assert.equal(service.view(r,1).chat.at(-1).text,'Hello!')
 assert.throws(()=>ready(1),/stale/)
})

test('only the host picks the shared map before play and both seats confirm the new choice',()=>{
 const r=service.create('host','invite',{lobby:true,map:'valley'},0)
 const action=(side,cmd)=>service.update(r,side,{game:0,...cmd},100)
 action(1,{type:'join',lobby:true,token:'guest'})
 assert.equal(service.view(r,1).map,'valley')
 const ready=(side,map)=>action(side,{type:'ready',timed:false,ready:true,deck:decks[side],map})
 const change={type:'map',map:'strand'}
 assert.throws(()=>action(1,change),/stale/)
 assert.throws(()=>action(0,{...change,map:'unknown'}),/stale/)
 ready(1,'valley')
 action(0,change)
 assert.deepEqual(service.view(r,1).ready,[false,false])
 assert.throws(()=>ready(1,'valley'),/stale/)
 ready(0,'strand')
 ready(1,'strand')
 assert.equal(r.game,1)
 assert.throws(()=>action(0,{game:1,type:'map',map:'valley'}),/action/)
 for(const side of [0,1])assert.equal(service.view(persist(r),side).map,'strand')
})

test('Existing v3 rooms keep their movement rules while new rooms accept a follow',()=>{
 for(const legacy of [false,true]){
  const r=begin()
  if(legacy)r.match.version=r.version='pantheon-board-90-v3'
  r.match.board={robin:core.spawn('robin',22),mulan:core.spawn('mulan',23)}
  const walk=k=>({kind:'walk',k,to:k})
  const updated={...r.match,version:core.rulesVersion}
  const move=seats.pack(updated,0,{orders:{robin:walk(23),mulan:walk(24)},drops:[]})
  if(legacy){
   assert.throws(()=>service.update(r,0,lock(move),105),/plan/)
   service.update(r,0,lock(),106)
  }else service.update(r,0,lock(move),105)
  service.update(r,1,lock(),107)
  assert.equal(r.match.board.robin.k,legacy?22:23)
  assert.equal(r.match.version,r.version)
 }
})

test('server preserves the room version across reloads and applies events from v5 onward',()=>{
 for(const version of [core.lastRulesVersion,core.eventRulesVersion,core.balanceRulesVersion,core.allyRulesVersion,core.stageRulesVersion,core.aimRulesVersion,core.returnRulesVersion,core.travelRulesVersion,core.rulesVersion]){
  const r=service.create('host','invite',{lobby:true,map:'valley'},0)
  r.version=version
  const legacy=version===core.lastRulesVersion
  assert.equal(service.view(r,0).version,version)
  service.update(r,1,{type:'join',lobby:true,token:'guest'},100)
  for(const side of [0,1])service.update(r,side,{type:'ready',game:0,timed:false,ready:true,deck:decks[side],map:'valley'},101)
  r.match.round=3
  r.match.board={tin:core.spawn('tin',24)}
  for(const side of [0,1])service.update(r,side,lock(empty,3),102)
  const restored=persist(r)
  for(const side of [0,1]){
   assert.equal(service.view(restored,side).scene.final.tin.k,24)
   service.update(restored,side,{type:'advance',game:1,round:3},103)
   const {position}=service.view(restored,side)
   assert.equal(position.version,version)
   assert.equal(position.map,legacy?undefined:'valley')
   assert.equal(position.board.tin.k,legacy?24:23)
  }
 }
})

test('a join request stays private until the host admits that exact guest',()=>{
 const r=service.create('host',undefined,{lobby:true,approval:true},0)
 const request=(token,type='join')=>service.request(r,{type,token})
 const decide=(id,accept,side=0)=>service.update(r,side,{type:'admit',request:id,accept,game:0},30)
 const expires=r.expires
 service.update(r,0,{type:'chat',id:'a'.repeat(32),text:'Hello',game:0},5)
 const pending=request('visitor')
 assert.equal(pending.chat,undefined)
 assert.equal(pending.ready,undefined)
 assert.equal(request('visitor','sync').waiting,pending.waiting)
 assert.deepEqual(request('visitor'),pending)
 assert.throws(()=>request('other'),/pending/)
 assert.throws(()=>request('visitor','ready'),/seat/)
 assert.throws(()=>request('visitor','admit'),/seat/)
 assert.throws(()=>request('other','leave'),/declined/)
 assert.throws(()=>decide(pending.waiting,true,1),/stale/)
 assert.throws(()=>service.update(r,1,{type:'join',token:'visitor',lobby:true},15),/full/)
 assert.equal(service.view(r,0).request,pending.waiting)
 assert.equal(service.view(r,0).joined,false)
 decide(pending.waiting,false)
 assert.throws(()=>request('visitor','sync'),/declined/)
 request('other')
 assert.ok(request('other','leave').left)
 assert.equal(r.expires,expires)
 const guest=request('guest')
 assert.throws(()=>decide(pending.waiting,true),/stale/)
 assert.equal(r.tokens.length,1)
 decide(guest.waiting,true)
 assert.deepEqual(r.tokens,['host','guest'])
 assert.equal(service.view(r,1).chat[0].text,'Hello')
 assert.equal(r.request,undefined)
 assert.equal(r.expires,30+matchLife)
 assert.throws(()=>request('other'),/full/)
})

test('names stay with their seats through approval, a rename and the first deal',()=>{
 const r=service.create('host',undefined,{lobby:true,approval:true},0)
 const name=(side,name)=>service.update(r,side,{type:'name',game:0,name},40)
 name(0,'  Rune   King ')
 const pending=service.request(r,{type:'join',token:'visitor'})
 const rename={type:'name',game:0,name:'Écho',token:'visitor'}
 assert.throws(()=>service.request(r,{...rename,token:'other'}),/declined/)
 assert.equal(service.request(r,{...rename,name:'A'.repeat(24)}).name,'A'.repeat(24))
 assert.throws(()=>service.request(r,{...rename,name:'A'.repeat(25)}),/stale/)
 const waiting=service.request(r,rename)
 assert.equal(waiting.names,undefined)
 assert.equal(waiting.name,'Écho')
 assert.equal(service.view(r,0).requestName,'Écho')
 service.update(r,0,{type:'admit',game:0,request:pending.waiting,accept:true},50)
 assert.deepEqual(service.view(r,1).names,['Rune King','Écho'])
 assert.throws(()=>name(1,{}),/stale/)
 name(1,'')
 assert.deepEqual(service.view(r,0).names,['Rune King',''])
 name(1,'A\u202Etlas')
 for(const side of [0,1])service.update(r,side,{type:'ready',game:0,timed:false,ready:true,deck:decks[side]},60)
 assert.deepEqual(service.view(persist(r),1).names,['Rune King','Atlas'])
 assert.throws(()=>name(1,'Other'),/stale/)
})

test('battle chat survives locks, reloads and rematches without touching the turn',()=>{
 const r=begin(true)
 delete r.chat // a duel that was underway before the update
 const say=(i,side=0,now=500)=>service.update(r,side,{type:'chat',game:1,id:i.toString(16).padStart(32,'0'),text:'  Move '+i+'  '},now)
 service.update(r,1,lock(),200)
 const before=persist(r)
 assert.throws(()=>say(1,2),/stale/)
 assert.throws(()=>service.update(r,1,{type:'chat',game:1,id:'1'.repeat(32),text:' '},201),/chat/)
 for(let i=0;i<8;i++)say(i)
 assert.equal(say(7),false)
 assert.throws(()=>say(8),/slow/)
 say(9,1)
 assert.deepEqual(r.match,before.match)
 assert.deepEqual(r.locks,before.locks)
 assert.equal(r.deadline,before.deadline)
 const snapshot=service.view(persist(r),0)
 assert.equal(snapshot.chat[7].id,'7'.padStart(32,'0'))
 assert.deepEqual(snapshot.chat.at(-1),{side:1,text:'Move 9',seq:r.revision})
 assert.deepEqual(snapshot.position.teams[1].hand,[])
 service.update(r,0,lock(),600)
 for(let i=10;i<45;i++)say(i,0,5000+i*600)
 assert.equal(service.view(r,1).chat.length,32)
 assert.equal(service.view(r,1).chat[0].text,'Move 13')
 r.match.winner=1
 for(const side of [0,1])service.update(r,side,{type:'again',game:1},35000)
 assert.equal(service.view(r,0).chat.at(-1).text,'Move 44')
 assert.throws(()=>say(45),/stale/)
})

test('Ascension starts only on mutual readiness and carries rules through approval, reload and rematch',()=>{
 const version=core.captainRulesVersion
 const create=version=>service.create('host',undefined,{lobby:true,version,approval:true,map:'valley'},0)
 assert.throws(()=>create(core.baseTrialVersion),/version/)
 assert.throws(()=>create('unknown'),/version/)
 assert.equal(create().version,core.rulesVersion)
 let r=create(version)
 const ready=side=>service.update(r,side,{type:'ready',game:0,timed:false,ready:true,deck:decks[side],map:'valley'},10)
 ready(0)
 const pending=service.request(r,{type:'join',token:'guest'})
 assert.equal(pending.version,version)
 assert.equal(pending.deck,undefined)
 assert.equal(pending.position,undefined)
 service.update(r,0,{type:'admit',game:0,request:pending.waiting,accept:true},11)
 assert.equal(service.view(r,1).deck,null)
 assert.doesNotMatch(JSON.stringify(service.view(r,1)),/mulan|captain":/)
 ready(1)
 const opening=()=>{
  for(const side of [0,1]){
   const {position}=service.view(r,side)
   assert.equal(position.version,version)
   assert.equal(position.map,'valley')
   assert.deepEqual(position.teams.map(t=>[t.captain,t.rank,t.xp]),[['mulan',1,0],['zeus',1,0]])
   assert.equal(position.teams[side].hand[0],decks[side][0])
   assert.deepEqual(position.teams[1-side].hand,[])
   assert.deepEqual(position.teams.map(t=>t.pile),[[],[]])
  }
 }
 opening()
 const promote=lock({...empty,promote:true})
 assert.throws(()=>service.update(r,0,promote,15),/plan/)
 r.match.board.mulan={...core.spawn('mulan',23),rank:1}
 Object.assign(r.match.teams[0],{xp:1,played:['mulan']})
 assert.throws(()=>service.update(r,0,lock({...empty,promote:'true'}),16),/plan/)
 service.update(r,0,promote,17)
 r=persist(r)
 assert.equal(service.view(r,0).locked,true)
 assert.doesNotMatch(JSON.stringify(service.view(r,1)),/promote|promotion|locks/)
 assert.equal(service.update(r,0,promote,18),false)
 assert.throws(()=>service.update(r,0,lock(),19),/conflict/)
 service.update(r,1,lock(),20)
 const review=service.view(persist(r),1)
 assert.equal(review.scene.energy[0],1)
 assert.equal(review.scene.final.mulan.rank,2)
 assert.equal(review.position.teams[0].rank,1)
 assert.deepEqual(review.next.teams[0],{energy:null,captain:'mulan',xp:1,rank:2})
 assert.equal(r.match.teams[0].rank,2)
 r.match.winner=1
 for(const side of [0,1])service.update(r,side,{type:'again',game:1},22)
 opening()
 assert.equal(r.game,2)
 assert.throws(()=>service.update(begin(),0,promote,23),/plan/)
})

test('A saved Wukong split has one real body for its owner and none identifiable by the rival',()=>{
 for(const side of [0,1]){
  const r=begin()
  const version=r.version=core.captainRulesVersion
  const deck=['wukong',...core.starter.slice(1)]
  r.match=core.createMatch([deck,deck],123,'strand',version)
  const u=core.spawn('wukong',24,!!side)
  r.match.board[u.id]={...u,rank:1}
  const local=seats.position(r.match,side)
  const idx=core.boardIndex(local.board,[],local.teams,null,version)
  const move=core.legal(local.board,local.board.wukong,1,idx).find(o=>o.kind==='monte'&&o.k===16&&o.second===18&&o.real===18)
  const packet=seats.pack(r.match,side,{orders:{wukong:move}})
  service.update(r,side,lock(packet),1)
  service.update(r,1-side,lock(),2)
  for(const viewer of [side,1-side]){
   const {scene}=service.view(persist(r),viewer)
   if(viewer!==side)assert.doesNotMatch(JSON.stringify(scene),/"(?:real|king)"|Real [A-G]/)
   service.update(r,viewer,{type:'advance',game:1,round:1},3)
   const {position}=service.view(persist(r),viewer)
   const local=seats.position(position,viewer)
   const bodies=Object.values(local.board)
   assert.equal(bodies.length,3)
   if(viewer===side)assert.equal(bodies.find(v=>v.king).k,18)
   else assert.ok(bodies.every(v=>!('king' in v)))
  }
 }
})
