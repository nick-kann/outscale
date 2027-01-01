const assert = require('node:assert/strict')
const {at, X, Y, label, cells, rays, units, freeHomes, spawn, starter, createMatch, resolveRound, legal,
       styles, chooseBot, publicView, travelRulesVersion} = require('../core.cjs')

const eq=assert.deepEqual
const board=(...us)=>Object.fromEntries(us.map(u=>[u.id,u]))
const pos=s=>at(s.charCodeAt(0)-65,Number(s[1])-1)
const fig=(id,s,h)=>spawn(id,pos(s),id.startsWith('r-'),h)
const match=(...items)=>({...createMatch([starter,starter],313),board:board(...items)})
const get=(s,id,kind,tile,power=false)=>legal(s.board,s.board[id],s.round).find(o=>o.k===pos(tile)&&o.kind===kind&&!!o.skill===power)
const action=(s,id,kind,tile,power=false)=>{
 const o=get(s,id,kind,tile,power)
 assert.ok(o,[id,kind,tile,power].join(' '))
 return {[id]:o}
}
const walk=(...args)=>action(args[0],args[1],'walk',args[2],args[3])
const hit=(...args)=>action(args[0],args[1],'hit',args[2],args[3])
const play=(s,left={},right={})=>resolveRound(s,[{orders:left},{orders:right}])
const line=(a,b)=>rays[pos(a)][pos(b)].map(label)
eq(line('B2','D4'),['C3'])
eq(line('B2','D3'),['C2','C3'])
eq(line('B2','E3'),['C2','D3'])
// Independent test of segment-square intersection for every ordered pair.
for(const a of cells)for(const b of cells){
 eq(rays[a][b],rays[b][a].slice().reverse())
 for(const k of cells){
  if(k===a||k===b)continue
  let lo=0,hi=1
  for(const f of [X,Y]){
   const delta=f(b)-f(a)
   if(!delta){if(f(a)!==f(k))hi=0;continue}
   const center=(f(k)-f(a))/delta,span=.5/Math.abs(delta)
   lo=Math.max(lo,center-span);hi=Math.min(hi,center+span)
  }
  eq(rays[a][b].includes(k),hi-lo>1e-10)
 }
}
let s=match(fig('robin','B2'),fig('r-zeus','D4',4),fig('david','C2'),fig('r-hercules','B3'))
assert.ok(get(s,'robin','hit','D4'))
for(const id of ['tin','r-tin']){
 s.board[id]=fig(id,'C3')
assert.equal(!!get(s,'robin','hit','D4'),id==='tin')
 eq(play(s,hit(s,'robin','D4',true)).next.board['r-zeus'].hp,1)
 delete s.board[id]
}
assert.throws(()=>createMatch([starter,new Array(10).fill('mulan')],123))
s=match()
eq(s.teams[0].hand.length,4);eq(s.teams[0].hand[0],starter[0])
eq(s.teams[0].energy,3)
assert.throws(()=>resolveRound(s,[{drops:[fig('mulan','C2')]},{}]))
let q=resolveRound(s,[{drops:[fig('mulan','A2')]},{drops:[fig('r-mulan','G2')]}])
eq(q.next.teams[0].energy,4);eq(q.next.teams[0].hand.length,4)
eq(units(q.next.board).length,2)
q.next.board.mulan.hp=1
eq(q.next.board['r-mulan'].hp,5)
for(let i=0;i<11;i++)s=play(s).next
eq(s.round,12);eq(s.teams[0].energy,9);eq(s.teams[0].hand.length,5)
eq(play(s).next.winner,-1)
s=match(fig('robin','A2'),fig('r-zeus','A4'))
q=resolveRound(s,[{drops:[fig('mulan','A3')],orders:hit(s,'robin','A4')},{}])
eq(q.scene.postShots['r-zeus'].hp,3)
assert.throws(()=>resolveRound(s,[{drops:[fig('mulan','A3')],orders:walk(s,'robin','A3')},{}]))
s=match(fig('r-robin','B2'))
assert.ok(!freeHomes(s.board,0).includes(pos('A2')))
s=match(fig('mulan','D4'),fig('r-mulan','F4'))
q=play(s,walk(s,'mulan','E4'),walk(s,'r-mulan','E4'))
assert.ok(q.scene.steps.every(m=>m.clash));eq(q.next.board.mulan.k,pos('D4'))
s=match(fig('mulan','F4'),fig('r-mulan','B4'))
q=play(s,walk(s,'mulan','G3',true),walk(s,'r-mulan','A4'))
eq(q.next.winner,null);eq(q.next.board,{})
eq(q.next.teams.map(t=>t.losses),[0,0])
eq(play(s,walk(s,'mulan','G3',true)).next.winner,0)
s.round=20;eq(play(s).next.winner,-1)
s=match(fig('mulan','F4',2),fig('r-leonidas','G4'))
q=play(s,walk(s,'mulan','G3',true),hit(s,'r-leonidas','F4',true))
eq(q.next.winner,0);eq(q.scene.attacks[0].miss,'Dodged')
s.version=travelRulesVersion
eq(play(s,walk(s,'mulan','G3',true),hit(s,'r-leonidas','F4',true)).next.winner,null)
s=match(fig('robin','B2',1),fig('r-robin','C2',1))
q=play(s,hit(s,'robin','C2'),hit(s,'r-robin','B2'));eq(q.next.board,{})
eq(q.next.teams.map(t=>t.losses),[1,1])
eq(play(q.next).next.teams.map(t=>t.losses),[1,1])
s=match(fig('mulan','F4',4),fig('r-odin','E4'))
q=play(s,{},hit(s,'r-odin','F4',true));eq(q.next.marks.length,1)
let n=q.next
q=play(n,walk(n,'mulan','G4'))
eq(q.next.winner,null);eq(q.scene.fallen,['mulan'])
eq(q.next.teams.map(t=>t.losses),[1,0])
eq(play(n,walk(n,'mulan','G3',true)).next.winner,0)
s=match(fig('athena','D2'),fig('mulan','C3'),fig('tin','D3',3),fig('r-reaper','F3'))
q=play(s,action(s,'athena','shield','D3',true),hit(s,'r-reaper','D3',true))
eq(q.next.board.tin.hp,2);eq(q.next.board.tin.aegis,0);eq(q.next.board.mulan.aegis,2);eq(q.next.board.tin.ready,false)
n=q.next;q=play(n,{},hit(n,'r-reaper','D3'));eq(q.next.board.tin,undefined);eq(q.next.board.mulan.aegis,0)
s=match(fig('ra','D4'),fig('mulan','E4',1),fig('r-hercules','E5'))
q=play(s,walk(s,'mulan','F4'),hit(s,'r-hercules','E4',true))
eq(q.next.board.mulan.hp,3);eq(q.next.board.mulan.k,pos('E4'));eq(q.next.board.ra.ready,false)
eq(q.next.teams.map(t=>t.losses),[0,0])
s=match(fig('nightingale','D3'),fig('robin','D4',1),fig('r-medusa','F4'))
q=play(s,{...action(s,'nightingale','heal','D4',true),...hit(s,'robin','F4')},action(s,'r-medusa','stone','D4',true))
eq(q.next.board.robin.hp,3);eq(q.next.board['r-medusa'].hp,4)
s=match(fig('buddha','D3'),fig('david','D4'),fig('r-zeus','F3'))
q=play(s,action(s,'buddha','palm','D3',true))
eq(q.next.marks[0].kind,'palm')
eq(play(q.next).next.board['r-zeus'].hp,5)
eq(play(play(q.next).next).next.board['r-zeus'].hp,4)
s=match(fig('zeus','C3'),fig('r-athena','D3'),fig('r-mulan','E4'),fig('r-david','F5'))
q=play(s,hit(s,'zeus','D3',true))
eq(q.scene.attacks.map(a=>a.amount),[4,3,2])
assert.ok(!get(q.next,'zeus','hit','D3',true))
s=match(fig('werewolf','C3',2),fig('r-mulan','C4',1))
eq(play(s,hit(s,'werewolf','C4')).next.board.werewolf.hp,4)
s=match(fig('wukong','C4'),fig('r-hercules','D4'),fig('r-david','E3'),fig('r-mulan','D3'))
q=play(s,hit(s,'wukong','D4',true));eq(q.scene.attacks.map(a=>a.v),['r-hercules','r-david'])
s=match(fig('blackbeard','C4'),fig('r-hercules','D4'),fig('r-david','E4'),fig('r-mulan','F4'))
eq(play(s,hit(s,'blackbeard','D4',true)).scene.attacks.length,3)
for(const profile of Object.keys(styles)){
 s=match(fig('r-mulan','B4'))
 const plan=chooseBot(publicView(s,1),profile,12)
 eq(resolveRound(s,[{},plan]).next.winner,1)
 const changed=structuredClone(s)
 changed.teams[0].hand.reverse();changed.teams[0].pile.reverse()
 eq(publicView(s,1),publicView(changed,1))
 eq(plan,chooseBot(publicView(changed,1),profile,12))
}
console.log('Passed all 2401 sight lines, cover, deployments, collisions, all 17 signatures, ties, bot goals and private hands.')
