// Small play-and-counterplay checks. Mirror the same puzzle for both seats.
// These are constructed positions, independent of the bot scores.
const c=require('../board/core.cjs')
const assert=require('node:assert/strict')
const decks=require('../board/trick-decks.json')
for(let s=0;s<2;s++){
 const key=n=>s?(n.startsWith('r-')?n.slice(2):'r-'+n):n
 const k=t=>c.at(s?71-t.charCodeAt(0):t.charCodeAt(0)-65,+t[1]-1)
 function pos(captain,pieces,rank=1){
  const teams=[c.starter,c.starter]
  teams[s]=Object.values(decks).find(deck=>deck[0]===captain)
  const st=c.createMatch(teams,16,undefined,c.captainRulesVersion)
  st.round=8
  for(const [name,t] of Object.entries(pieces)){
   const id=key(name),u=st.board[id]=c.spawn(id,k(t),id.startsWith('r-'))
   st.teams[+u.foe].played.push(c.baseId(id))
   if(name===captain){u.rank=rank;u.hp=c.maxHearts(u);st.teams[s].rank=rank}
  }
  return st
 }
 function play(st,...actions){
  const plans=[{orders:{}},{orders:{}}]
  for(const [name,t,kind='s',passenger] of actions){
   const id=key(name),u=st.board[id]
   const options=c.legal(st.board,u,st.round,c.boardIndex(st.board,st.marks,st.teams,null,st.version))
   const o=options.find(o=>o.k===k(t)&&(kind==='s'?o.skill:!o.skill&&o.kind===kind)&&(!passenger||o.passenger===passenger))
   assert.ok(o,[id,t,kind,JSON.stringify(options)].join(' '))
   plans[+u.foe].orders[id]=o
  }
  return c.resolveRound(st,plans)
 }

 // Trojan
 {
  const st=pos('odysseus',{odysseus:'E3','r-medusa':'G3'})
  st.teams[s].hand=['mulan']; st.teams[s].energy=3
  const drop=play(st,['odysseus','F3','s','mulan'])
  assert(!JSON.stringify(c.sceneFor(drop.scene,1-s)).includes('mulan'))
  const m=['mulan','G2']
  const crossed=play(drop.next,m), blocked=play(drop.next,m,['r-medusa','F3'])
  assert.equal(crossed.next.winner,s)
  assert.equal(blocked.next.winner,null)
  assert.equal(blocked.next.board[key('mulan')].k,k('F3'))
 }

 // Fishhook and Keelhaul
 {
  const st=pos('ahab',{ahab:'B4',hook:'C3','r-robin':'F3'})
  const shoot=['r-robin','C3','hit'],pull=['hook','F3']
  const boosted=pos('hook',{ahab:'B4',hook:'C3','r-robin':'F3'},3)
  assert.equal(play(boosted,pull,shoot).next.board[key('r-robin')],undefined)
  const normal=play(st,shoot),yank=play(st,pull,shoot)
  assert.equal(normal.next.board[key('hook')].hp,2)
  assert.equal(yank.next.board[key('hook')].hp,4)
  assert.equal(yank.next.board[key('r-robin')].hp,2)
  assert.equal(yank.next.board[key('r-robin')].k,k('D3'))
  const blocked=pos('ahab',{ahab:'B4',hook:'C3','r-robin':'F3','r-mulan':'D3'})
  assert(!c.legal(blocked.board,blocked.board[key('hook')],8,c.boardIndex(blocked.board,[],blocked.teams,null,blocked.version)).some(o=>o.skill))
 }

 // Icebox
 {
  const st=pos('snowqueen',{snowqueen:'D3',tesla:'D2',piper:'C3','r-robin':'F3'},3)
  const ice=play(st,['snowqueen','D4','walk'])
  const bait=play(ice.next,['tesla','D3'])
  const pulled=play(bait.next,['piper','D3'],['r-robin','C3','hit'])
  const v=pulled.next.board[key('r-robin')]
  assert.equal(pulled.next.board[key('piper')].hp,c.cards.piper[2])
  assert.equal(v.k,k('D3'))
  assert.equal(v.hp,1)
  assert.equal(v.frozen,true)
  // Leave the range of a full two-tile lure before it fires.
  const away=play(ice.next,['tesla','D3'],['r-robin','F4','walk'])
  const dodge=play(away.next,['piper','D3'])
  const w=dodge.next.board[key('r-robin')]
  assert.equal(w.k,k('E3'))
  assert.equal(w.hp,3)
  assert(!w.frozen)
 }

 // Duel
 {
  const st=pos('achilles',{achilles:'D3','r-beowulf':'E3','r-werewolf':'C3'},4)
  const strike=['achilles','E3','hit']
  const traded=play(st,strike,['r-beowulf','D3','hit'])
  const flanked=play(st,strike,['r-werewolf','D3','hit'])
  const side=play(pos('achilles',{achilles:'D3','r-beowulf':'E3','r-werewolf':'D2'},4),strike,['r-werewolf','D3','hit'])
  assert.equal(traded.next.board[key('achilles')].hp,11)
  assert.equal(flanked.next.board[key('achilles')],undefined)
  assert(flanked.scene.events.some(e=>e.heel&&e.target===key('achilles')))
  for(const rear of ['C2','C4']){
   const diag=pos('achilles',{achilles:'D3','r-werewolf':rear},4)
   assert(play(diag,['r-werewolf','D3','hit']).scene.events.some(e=>e.heel))
  }
  // Aladdin leaps over Achilles and needs another order to strike.
  const jump=pos('achilles',{achilles:'D3','r-aladdin':'E3'},4)
  const behind=play(jump,['r-aladdin','C3'])
  assert.equal(behind.next.board[key('achilles')].hp,11)
  assert.equal(play(behind.next,['r-aladdin','D3','hit']).next.board[key('achilles')],undefined)
  assert.equal(side.next.board[key('achilles')].hp,11)
 }

 // Vanish
 {
  const st=pos('invisible',{invisible:'C4','r-robin':'C3','r-blackbeard':'E4'})
  const vanish=['invisible','D4'],shot=['r-robin','C4','hit']
  const dodged=play(st,vanish,shot),broad=play(st,vanish,shot,['r-blackbeard','C4'])
  assert.equal(dodged.next.board[key('invisible')].hp,5)
  assert.equal(broad.next.board[key('invisible')].hp,3)
 }

 // Tripwire
 {
  const st=pos('piper',{piper:'C3',tesla:'D2','r-robin':'F3'},3)
  const lure=['piper','D3'],trap=['tesla','D3']
  const armed=play(st,trap)
  assert.equal(play(armed.next,lure).next.board[key('r-robin')],undefined)
  const sidestep=play(st,trap,['r-robin','F4','walk'])
  assert.equal(play(sidestep.next,lure).next.board[key('r-robin')].hp,3)
 }

 // Mirrors
 {
  const st=pos('perseus',{perseus:'D3','r-robin':'F3','r-beowulf':'C3'})
  const reflect=['perseus','D3']
  const shot=play(st,reflect,['r-robin','D3','hit'])
  assert.equal(shot.next.board[key('r-robin')].hp,1)
  assert.equal(shot.next.board[key('perseus')].hp,5)
  assert.equal(play(st,reflect,['r-beowulf','D3','hit']).next.board[key('perseus')].hp,3)
 }

 // Shellgame
 {
  const st=pos('baba',{baba:'E3',mulan:'C3','r-hook':'E4'})
  const swap=['baba','C3']
  const moved=play(st,swap)
  assert.equal(moved.next.board[key('mulan')].k,k('E3'))
  assert.equal(moved.scene.shields[key('mulan')],3)
  const contested=play(st,swap,['r-hook','C3'])
  assert.notEqual(contested.next.board[key('mulan')].k,k('E3'))
 }
 console.log('All nine decks checked for seat',s)
}
