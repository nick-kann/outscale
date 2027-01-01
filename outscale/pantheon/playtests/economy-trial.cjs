// Pass eight economy review. See economy.md for the comparison and commands.
// Only the in-memory bot and engine copies see alternative rules.
const emit=row=>console.log(JSON.stringify(row))
const assert=require('node:assert/strict')
const board=name=>require('../board/'+name)
const core=board('core.cjs')
assert.equal(core.captainRulesVersion,'pantheon-captains-8')
const {Stack}=board('mixed-decks.json'),{Duel,Trojan}=board('trick-decks.json'),{Parts}=board('collection-decks.json')
const decks={...board('captain-decks.json'),Stack,Duel,Trojan,Parts}
const mythics=new Set(decks.Olympus.slice(0,6))
const [shard='0',count='1']=process.argv.slice(2)
assert(Number.isInteger(+shard)&&Number.isInteger(+count)&&+shard>=0&&+shard<+count)
const hard=process.argv[4]==='hard'
const method=hard?'lookahead':'tactics'
const modes=hard?['now','six']:['now','bases','low','alternate','six','late','large']
function settings(mode){
 const cap=mode==='six'?6:5,last=mode==='late'?14:12,deckSize=mode==='large'?12:10
 const income=mode==='low'?'2':mode==='alternate'?'(round%2?2:3)':'3'
 let src=core.source
 function change(a,b){
  assert(src.includes(a),a)
  src=src.replaceAll(a,b)
 }
 if(income!=='3'){
  change('t.energy+3','t.energy+'+income)
  change('round<12?3:0','round<12?'+income+':0')
  change('<=left+3','<=left+'+income.replace('round','view.round'))
 }
 if(cap!==5){
  for(const prefix of ['++slots>','coffinSlot(index.marks,s)<','deployed<','ctx.deployed+extra>=','ctx.deployed+extra+drops.length<'])change(prefix+'5',prefix+cap)
 }
 if(last!==12)for(const op of ['<','<=','>','>='])change('round'+op+'12','round'+op+last)
 if(deckSize!==10)for(const prefix of ['deck.length!==','new Set(deck).size!==','spent[i].length===','left.length+played.length<'])change(prefix+'10',prefix+deckSize)
 const c=Function(src+'\nreturn {createMatch,chooseLevel,publicView,resolveRound,boardIndex,freeHomes,mine,deploymentCount,coffinSlot,eventAt,promotionCost,randomStream,cards,captainRulesVersion,baseTrialVersion}')()
 return {c,cap,last,deckSize,inc:Function('round','return '+income)}
}
function run(mode,cfg,a,b,seed,map,flip){
 const {c,cap,last,inc,deckSize}=cfg
 const names=[a,b],draft=names.map(n=>decks[n]),version=mode==='bases'?c.baseTrialVersion:c.captainRulesVersion
 // Preserve order of the ten original fighters. Interleave two random new
 // teammates uniformly among the 11 shuffled non-captains.
 let st=core.createMatch(draft,seed,map,version)
 if(mode==='large'){
  const rand=c.randomStream(seed^19368)
  for(const [i,t] of st.teams.entries()){
   draft[i]=draft[i].slice()
   const pool=t.hand.slice(1).concat(t.pile)
   for(let j=0;j<2;j++){
    const available=Object.keys(core.fighters).filter(id=>!draft[i].includes(id))
    const extra=available[Math.floor(rand()*available.length)]
    pool.splice(Math.floor(rand()*(pool.length+1)),0,extra);draft[i].push(extra)
   }
   t.hand=[t.captain,...pool.slice(0,3)];t.pile=pool.slice(3)
  }
 }
 if(flip)st.teams.reverse()
 const players=names.map(name=>({name,overflow:0,blocked:0,full:0,rounds:0,conflict:0,spentPromo:0,buys:0,late:0,entry:0,iv:0,iii:0,activeIV:0,post:0,unseen:0,myths:0,empty:0,lockBank:null,handFull:0,short:0,miss:0,peak:0,first:0}))
 while(st.winner===null){
  const {round:r,teams,board,marks}=st
  const ix=c.boardIndex(board,marks,teams,c.eventAt(st.map,r),st.version)
  const plans=teams.map((t,s)=>c.chooseLevel(method,c.publicView(st,s),'balanced',seed*43+r*2+(s^flip),draft[s^flip],{},672))
  const {scene,next}=c.resolveRound(st,plans)
  for(const [s,t] of teams.entries()){
   const g=players[s^flip],u=next.teams[s],cost=c.promotionCost(st,s)
   const slots=c.deploymentCount(c.mine(board,s))+c.coffinSlot(marks,s)
   const free=c.freeHomes(board,s,ix).length
   assert(slots<=cap && scene.energy[s]>=0)
   g.peak=Math.max(g.peak,slots)
   if(r<=last){
    g.rounds++
    if(slots===cap)g.full++
    const prices=t.hand.map(id=>c.cards[id][1])
    if(slots===cap&&free&&prices.some(n=>n<=t.energy))g.blocked++
    if(slots<cap&&free&&prices.length&&prices.every(n=>n>t.energy))g.short++
    if(t.hand.length===5&&t.pile.length)g.handFull++
    if(slots<cap&&free&&cost&&cost<=t.energy&&prices.some(n=>n<=t.energy&&n+cost>t.energy))g.conflict++
    if(r<last&&next.winner===null)g.overflow+=Math.max(0,scene.energy[s]+inc(r)-9)
   }
   if(cost>t.energy)g.miss++
   if(scene.spent[s].includes(t.captain))g.entry=r
   if(scene.spent[s].length&&!g.first)g.first=r
   g.buys+=scene.spent[s].length
   if(r>12)g.late+=scene.spent[s].length
   g.myths+=scene.spent[s].filter(id=>mythics.has(id)).length
   if(plans[s].promote){
    g.spentPromo+=cost
    if(u.rank===3)g.iii=r
    if(u.rank===4)g.iv=r
    if(r>12)g.post++
   }
   if(r===12)g.lockBank=scene.energy[s]
   if(u.rank===4&&board[(s?'r-':'')+t.captain])g.activeIV++
   g.unseen=u.pile.length
   if(!u.pile.length&&!u.hand.length)g.empty=1
   assert.equal(g.buys+u.pile.length+u.hand.length,deckSize)
   if(next.winner===null)assert.equal(u.energy,Math.min(9,scene.energy[s]+(r<last?inc(r):0)))
  }
  st=next
 }
 emit({method,mode,seed,map,flip,round:st.round,score:st.winner<0?.5:Number(st.winner===flip),players})
}
const names=Object.keys(decks)
for(const mode of modes){
 const cfg=settings(mode)
 let i=0
 for(const [j,a] of names.entries()){
  // On Hard, each deck faces four others, on fresh deals across both arenas.
  const rivals=hard?[1,4].map(offset=>names[(j+offset)%names.length]):names.slice(j+1)
  for(const b of rivals){
   const seed=core.randomStream((hard?803907:97827)+7919*i)()
   for(let f=0;f<2;f++)if((2*i+f)%count===+shard)run(mode,cfg,a,b,Math.floor(seed*1e8),i%2?'strand':'valley',f)
   i++
  }
 }
}

// Force the same round-three Zeus in all arms. Only the Olympus bot's
// recruitment pool changes for the Mythics-only arm. Keep arena, draw
// order, hand size, legal orders and energy accounting intact.
function openingTrial(c){
 const api='return {chooseLevel,deploymentCount}'
 const strict=Function(c.source.replace('hand.filter(id=>cards[id][1]<=energy', 'hand.filter(id=>(ctx.captain!=="zeus"||'+JSON.stringify([...mythics])+'.includes(id))&&cards[id][1]<=energy')+'\n'+api)()
 const method='lookahead'
 const rivals=['Commons','Infirmary','Warband','Harvest','Vanguard','Archers','Roundtable','Stack']
 function run(idx,seed,flip,plan){
  const map=Math.floor(idx/8)%2?'strand':'valley',rival=rivals[idx%8]
  const draft=[decks.Olympus,decks[rival]]
  let st=c.createMatch(draft,seed,map,c.captainRulesVersion)
  if(flip)st.teams.reverse()
  const ally=st.teams[flip].hand.find(id=>c.cards[id][1]<=2)
  while(st.winner===null){
   const {board,round}=st
   const orders=st.teams.map((t,s)=>{
    const i=s^flip
    if(!i&&round<=3){
     const p={orders:{},drops:[]}
     if(plan==='cheap'&&round===1)p.drops.push({id:ally,k:c.at(s?6:0,1)})
     if(plan==='cheap'&&round>1)for(const u of c.mine(board,s)){
      const move=c.legal(board,u,round,c.boardIndex(board,st.marks,st.teams,c.eventAt(st.map,round),st.version)).find(o=>!o.skill&&o.to===u.k+(s?-1:1)&&!o.follow)
      if(move)p.orders[u.id]=move
     }
     if(round===3)p.drops.push({id:'zeus',k:c.at(s?6:0,3)})
     return p
    }
    const bot=!i&&plan==='only'?strict:c
    return bot.chooseLevel(method,c.publicView(st,s),'balanced',seed*43+round*2+i,draft[i],{},672)
   })
   const {next,scene}=c.resolveRound(st,orders)
   if(round===3)assert(scene.spent[flip].includes('zeus'))
   for(const s of [0,1])assert(scene.energy[s]>=0&&strict.deploymentCount(c.mine(next.board,s))<=5)
   st=next
  }
  const t=st.teams[flip],myths=t.played.filter(id=>mythics.has(id)).length
  if(plan==='only')assert.equal(myths,t.played.length)
  emit({seed,flip,ally,map,rival,plan,myths,played:t.played.length,iv:t.rank===4,score:st.winner<0?.5:Number(st.winner===flip)})
 }
 let n=0
 for(let i=0,d=3080;i<48;d++){
  const seed=85107+d
  if(!c.createMatch([decks.Olympus,decks.Commons],seed,'valley',c.captainRulesVersion).teams[0].hand.some(id=>c.cards[id][1]<=2))continue
  for(const plan of ['cheap','wait','only'])for(let flip=0;flip<2;flip++)if(n++%count===+shard)run(i,seed,flip,plan)
  i++
 }
}
if(!hard)openingTrial(core)
