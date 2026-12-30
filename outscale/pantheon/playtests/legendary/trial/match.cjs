// Adapted from ../league.cjs for the isolated rules study. Every match goes through the playable
// validator and resolver, including public hand boundaries and charge costs.
const fs=require('node:fs')
const {original:c,six,myth}=require('./rules.cjs')
const ids=Object.keys(c.fighters),profiles=['rush','build','defense']
const decks={
 column:'werewolf tin tortoise invisible hannibal beowulf bigfoot hercules buddha musashi',
 screen:'tin tortoise ra werewolf invisible leonidas athena bigfoot joan nightingale',
 breakaway:'werewolf tin tortoise invisible hannibal beowulf bigfoot hercules mulan aladdin',
 sweep:'buddha zeus suntzu blackbeard robin david tin ra werewolf odin',
 flank:'tortoise werewolf david mulan invisible cheshire aladdin hannibal athena peter',
 relief:'buddha david tin tortoise werewolf nightingale mulan ra invisible leonidas',
 battery:'zeus odin apollo blackbeard robin david tin ra werewolf suntzu',
 range:'robin blackbeard napoleon apollo suntzu zeus reaper odin werewolf nemo',
 melee:'tortoise tin leonidas athena monster werewolf invisible joan nightingale hercules',
 cheap:'robin david leonidas mulan werewolf hercules tin blackbeard nightingale medusa',
 myth:'robin zeus odin buddha reaper ra wukong nightingale mulan david',
 rush:'werewolf aladdin mulan spartacus invisible david peter bigfoot tortoise cheshire',
 guard:'leonidas arthur michael joan athena ra tin monster tesla nightingale',
 counter:'tin zeus leonidas apollo david nemo ra robin blackbeard werewolf',
 palm:'buddha odysseus tin werewolf leonidas invisible athena robin mulan david',
 ...Object.fromEntries(profiles.map(p=>[p,c.styles[p].deck.join(' ')]).filter(([p])=>p!=='rush')),
 raider:c.styles.rush.deck.join(' ')
}
for(const k in decks)decks[k]=decks[k].split(' ')
function draw(rand,fixed=[]){
 const a=fixed.slice()
 while(a.length<10){
  const t=ids[Math.floor(rand()*90)]
  if(!a.includes(t))a.push(t)
 }
 return a
}
function game(c,seed,ds,ps,swap,method='fast',off=[],pair=[],save=false){
 const flip=a=>swap?[a[1],a[0]]:a
 const state=c.createMatch(ds,seed)
 if(pair.length){
  const t=state.teams[0]
  for(const [j,id] of pair.entries())if(!t.hand.includes(id)){
   const i=t.pile.indexOf(id)
   t.pile[i]=t.hand[j+1];t.hand[j+1]=id
  }
 }
 state.teams=flip(state.teams)
 const used=[new Set(),new Set()],field=[new Set(),new Set()],log=[]
 let s=state,palm=[0,0,0,0],feats=[{},{}]
 while(s.winner===null){
  const plans=ds.map((deck,i)=>{
   const seat=i^swap,v=c.publicView(s,seat),style=ps[i],r=seed+371*s.round+i*23875
   if(method!=='fast')return c.chooseLevel(method,v,style,r,deck,null,672)
   const ctx=c.tacticalBoard(v,seat)
   // Fixed formation trials modify local order weights before joint planning.
   const profile=style==='stage'?'build':style==='fire'?'defense':style==='dash'?'rush':style
   const opts=ctx.options(c.styles[profile],v.hand)
   if(profile!==style)for(const list of opts)for(const a of list){
    const u=c.lookup(v.board,list[0].o.k),o=a.o
    if(style==='dash'&&o.to===u.k+(seat?-1:1)&&!ctx.them.some(t=>c.progressOf(t)===5))a.w+=15
    if(style==='stage'&&s.round<=3&&o.kind==='hold')a.w+=14
    if(o.to===u.k+(seat?-1:1)&&(style==='stage'?s.round>=4:s.round>=4||!c.progressOf(u)))a.w+=style==='stage'?6:4
    if(style==='fire'&&o.hits?.length)a.w+=9
   }
   return c.tacticalPlans(ctx,v.hand,c.styles[profile],c.randomStream(r),1,false,true)[0]
  })
  const {next,scene}=c.resolveRound(s,flip(plans))
  const sides=[0,0],occupied=new Set()
  for(const u of Object.values(next.board)){
   if(u.hp<=0||u.hp>c.cards[u.id][2]||u.k<0||u.k>=49||occupied.has(u.k)||++sides[+u.foe]>5)throw Error('board invariant '+seed+' '+s.round+' '+u.id)
   occupied.add(u.k)
  }
  for(const id of scene.fired){
   const side=+s.board[id].foe^swap,who=c.baseId(id)
   if(used[side].has(who))throw Error('double spend '+who)
   if(!six.includes(who)&&!myth.includes(who))continue
   const o=scene.orders[id],f=feats[side][who]={casts:1}
   if(!s.board[id].ready)throw Error('spent order')
   const steps=scene.steps.filter(m=>m.source===id)
   if(who==='hermes'&&steps.length===2&&!steps[0].clash)f.transport=1
   if(who==='heimdall'&&steps.some(m=>m.clash&&scene.steps.some(t=>t.clash&&t.to===m.to&&s.board[t.id].foe!==s.board[id].foe&&c.progressOf(s.board[t.id])===5)))f.contest=1
   if(who==='hercules'){
    if(steps.some(m=>m.phase==='displace'&&!m.clash))f.push=1
    if(o.other)f.collision=1
   }
   if(who==='athena'&&scene.events.some(e=>e.phase==='relay'&&e.id===id))f.relay=1
   if(who==='hades'&&o.hits?.length===2)f.two=1
   if(who==='ra')f.rescue=1
  }
  for(const e of scene.events){
   if(e.loss==null||!e.id)continue
   const side=+(e.id.startsWith('r-'))^swap,who=c.baseId(e.id),f=feats[side][who]
   if(!f||!(e.phase==='palm'||e.phase==='odin'||e.phase==='hit'&&scene.orders[e.id]?.skill))continue
   f.loss=(f.loss||0)+e.loss
   if(e.loss>0){f.hits=(f.hits||0)+1; if(!e.hp)f.ko=(f.ko||0)+1}
  }
  if(save)log.push({round:s.round,plans:flip(plans).map(({orders,drops})=>({orders,drops})),events:scene.events,steps:scene.steps,score:scene.score})
  for(const u of scene.drops){
   const i=+u.foe^swap,id=c.baseId(u.id)
   field[i].add(id)
   if(!i&&off.includes(id)&&next.board[u.id])next.board[u.id].ready=false
  }
  for(const id of scene.fired)used[+s.board[id].foe^swap].add(c.baseId(id))
  for(const m of s.marks)if(m.kind==='palm'){
   palm[0]++
   const hits=scene.events.filter(e=>e.phase==='palm'&&e.id===m.id)
   if(hits.length)palm[1]++
   for(const h of hits){palm[2]++;if(h.amount===1)palm[3]++}
  }
  s=next
 }
 if(save)fs.writeFileSync('replay-'+seed+'.json',JSON.stringify({version:c.rulesVersion,state,log,winner:s.winner}))
 return {score:s.winner===-1?.5:+(s.winner===swap),used,field,round:s.round,palm,feats}
}
module.exports={ids,profiles,decks,draw,game}
