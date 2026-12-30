// Run from the board directory. Every match goes through the playable
// validator and resolver, including public hand boundaries and charge costs.
const fs=require('node:fs')
const c=require('../board/core.cjs')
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
function game(seed,ds,ps,swap,method='fast',off=[],pair=[],save=false){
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
 let s=state,palm=[0,0,0,0]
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
 if(save)fs.writeFileSync('dist/replay-'+seed+'.json',JSON.stringify({version:c.rulesVersion,state,log,winner:s.winner}))
 return {score:s.winner===-1?.5:+(s.winner===swap),used,field,round:s.round,palm}
}
const table={}
function add(key,g,i=0,watch=[]){
 const t=table[key]??={games:0,wins:0,draws:0,rounds:0,field:0,used:0}
 const score=i?1-g.score:g.score
 t.games++;t.wins+=+(score===1);t.draws+=+(score===.5);t.rounds+=g.round
 t.field+=+watch.every(id=>g.field[i].has(id))
 t.used+=+watch.every(id=>g.used[i].has(id))
}
const [mode,arg='0',size='24',method='fast']=process.argv.slice(2)
const palm=[0,0,0,0]
if(mode==='screen'){
 let index=-1
 for(const [i,a] of ids.entries())for(const b of ids.slice(i+1)){
  if(++index%4!==+arg)continue
  for(let r=0;r<+size;r++){
   const seed=1000000+index*1000+r,rand=c.randomStream(seed)
   const ds=[draw(rand,r%2?[a,b]:[b,a]),draw(rand)]
   const ps=[profiles[(r+index)%3],profiles[(Math.floor(r/3)+index)%3]]
   for(let swap=0;swap<=1;swap++){
    const g=game(seed,ds,ps,swap,method,[],[a,b])
    add('all',g);add(a+'+'+b,g,0,[a,b])
    add(ps.join('/'),g)
    for(let j=0;j<4;j++)palm[j]+=g.palm[j]
    for(const i of [0,1]){
     for(const id of ds[i])add(id,g,i,[id])
     add('captain/'+ds[i][0],g,i,[ds[i][0]])
    }
   }
  }
 }
}else if(mode==='pairs'){
 for(const key of arg.split(',')){
  const pair=key.split('+'),values=[]
  for(let r=0;r<+size;r++){
   const seed=9000000+r,rand=c.randomStream(seed)
   const ds=[draw(rand,r%2?pair:[...pair].reverse()),draw(rand)]
   const ps=[profiles[r%3],profiles[Math.floor(r/3)%3]]
   let delta=0
   for(const [j,off] of [[],[pair[1]],[pair[0]],pair].entries())for(let swap=0;swap<=1;swap++){
    const g=game(seed,ds,ps,swap,method,off,pair)
    add(key+'/'+j,g,0,pair)
    delta+=(j===0||j===3?1:-1)*g.score/2
   }
   values.push(delta)
  }
  const mean=values.reduce((a,b)=>a+b,0)/values.length
  table[key+'/0'].interaction=mean
  table[key+'/0'].se=Math.sqrt(values.reduce((n,v)=>n+(v-mean)**2,0)/values.length/(values.length-1))
 }
}else if(mode==='matches'){
 for(const key of arg.split(',')){
  const [a,b,x,y]=key.split('/')
  for(let r=0;r<+size;r++){
   const seed=8000000+r,rand=c.randomStream(seed)
   const first=decks[a]||draw(rand),second=b==='same'?first:decks[b]||draw(rand)
   for(let swap=0;swap<=1;swap++){
    const g=game(seed,[first,second],[x,y],swap,method)
    add(key,g)
   }
  }
 }
}else if(mode==='probe'){
 // Fresh paired diagnostic only. The process restores each shared card
 // before advancing the deal. Exclude mirrors to avoid changing both sides.
 for(const id of arg.split(',')){
  const values=[]
  for(let r=0;r<+size;r++){
   const seed=11000000+r,rand=c.randomStream(seed)
   const own=draw(rand,[id])
   const slot=r%10
   ;[own[0],own[slot]]=[own[slot],own[0]]
   let other
   do other=draw(rand);while(other.includes(id))
   const ps=[profiles[r%3],profiles[Math.floor(r/3)%3]]
   const diff=[0,0]
   for(let swap=0;swap<=1;swap++){
    const run=off=>game(seed,[own,other],ps,swap,method,off)
    const standard=run([]),without=run([id])
    let plus
    c.fighters[id][2]++
    try{plus=run([])}finally{c.fighters[id][2]--}
    for(const [j,g] of [standard,without,plus].entries())add(id+'/'+j,g,0,[id])
    diff[0]+=(standard.score-without.score)/2
    diff[1]+=(plus.score-standard.score)/2
   }
   values.push(diff)
  }
  table[id+'/0'].effects=[0,1].map(i=>{
   const mean=values.reduce((n,d)=>n+d[i],0)/values.length
   const se=Math.sqrt(values.reduce((n,d)=>n+(d[i]-mean)**2,0)/values.length/(values.length-1))
   return {mean,se}
  })
 }
}else if(mode==='replay'){
 const seed=+arg,rand=c.randomStream(seed)
 game(seed,[draw(rand),draw(rand)],['rush','build'],0,method,[],[],true)
}else throw Error(mode)
console.log(JSON.stringify({rules:c.rulesVersion,mode,arg,size,method,table,palm}))
