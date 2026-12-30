// Run from board/ after preparing dist/pre-counter. See counterplay.md.
const assert = require('node:assert/strict')
const {readFileSync} = require('node:fs')
const {join} = require('node:path')
const c = require('../board/core.cjs')
const source = name => readFileSync(join(__dirname,'../board/dist/pre-counter',name+'.js'),'utf8')
const before = ['bot','planners'].map(source).join('\n')
const shared = 'const fighters='+JSON.stringify(c.fighters)+'\n'+['engine','abilities','exchange'].map(
 name=>readFileSync(join(__dirname,'../board',name+'.js'),'utf8')).join('\n')
const tiers = readFileSync(join(__dirname,'../board/tiers.js'),'utf8')
// Only the test opponent gets this prior. Keep the original Warden's legal
// actions and planning budget. Give early advances more weight in
// search, using the old Fire trial's local priors at every decision.
function original(advance=false) {
 return Function(shared+'\n'+before+'\n'+tiers+(advance?`
 const prior=orderWeight
 orderWeight=function(u,o,board,style,round,...rest){
  let w=prior(u,o,board,style,round,...rest)
  if(style===styles.defense){
   if(o.to===u.k+forward(u)&&(round>=4||!progressOf(u)))w+=4
   if(o.hits?.length)w+=9
  }
  return w
 }
 styles.defense.advance=1.7
 `:'')+'\nreturn {chooseLevel,tacticalBoard,tacticalPlans,styles}')()
}
const old=original(),fire=original(true)
for(const key of Object.keys(old.styles))assert.deepEqual(c.styles[key].deck,old.styles[key].deck)
const decks={
 ...Object.fromEntries(Object.entries(old.styles).map(([k,v])=>[k,v.deck])),
 battery:'zeus odin apollo blackbeard robin david tin ra werewolf suntzu'.split(' '),
 range:'robin blackbeard napoleon apollo suntzu zeus reaper odin werewolf nemo'.split(' '),
 melee:'tortoise tin leonidas athena monster werewolf invisible joan nightingale hercules'.split(' '),
 escort:'werewolf tin tortoise invisible bigfoot david robin blackbeard suntzu zeus'.split(' '),
 column:'werewolf tin tortoise invisible hannibal beowulf bigfoot hercules buddha musashi'.split(' '),
 assault:'tin aladdin invisible hercules werewolf bigfoot tortoise buddha suntzu zeus'.split(' '),
 sweep:'buddha zeus suntzu blackbeard robin david tin ra werewolf odin'.split(' '),
 relief:'buddha david tin tortoise werewolf nightingale mulan ra invisible leonidas'.split(' '),
 cover:'tin zeus leonidas apollo david nemo ra robin blackbeard werewolf'.split(' '),
 shield:'tin leonidas athena invisible suntzu blackbeard david werewolf robin arthur'.split(' ')
}
function hash(n){
 let x=Math.imul(n^n>>>16,0x7feb352d)
 x=Math.imul(x^x>>>15,0x846ca68b)
 return (x^x>>>16)>>>0
}
// Different captains reuse both the other nine and the opponent's cards.
function deal(ours,theirs,n){
 const rand=c.randomStream(hash(n+1900000))
 function random(size){
  const pool=Object.keys(c.fighters).filter(id=>!['buddha','zeus'].includes(id))
  return Array.from({length:size},()=>pool.splice(Math.floor(rand()*pool.length),1)[0])
 }
 const defender=ours==='random'?random(10):decks[ours]
 const opponent=['buddha','zeus'].includes(theirs)?[theirs,...random(9)]:decks[theirs]
 assert.ok(defender&&opponent)
 return [defender,opponent]
}
function pick(core,method,v,style,seed,deck){
 if(method==='fast')return core.tacticalPlans(core.tacticalBoard(v,v.seat),v.hand,core.styles[style],c.randomStream(seed),1,false,true)[0]
 return core.chooseLevel(method,v,style,seed,deck,null,672)
}
// A public attack script. Bank for the captain after the chosen opening,
// then force a legal cast or voluntarily pass up Palm. No ability edits.
function attacker(method,v,policy,seed,deck){
 if(policy==='liveRush'||policy==='liveBuild')return pick(c,method,v,policy==='liveRush'?'rush':'build',seed,deck)
 const style=policy==='rush'?'rush':policy==='fire'||policy==='ward'?'defense':'build'
 const core=policy==='fire'?fire:old
 const plan=pick(core,method,v,style,seed,deck)
 if(!['late','early','pass'].includes(policy))return plan
 const captain=deck[0],team=v.teams[v.seat],cap=c.mine(v.board,v.seat).find(u=>c.baseId(u.id)===captain)
 if(v.round>(policy==='early'?0:3)&&v.round<=12&&v.hand.includes(captain)){
  const lanes=c.freeHomes(v.board,v.seat)
  if(lanes.length&&!plan.drops.some(d=>c.baseId(d.id)===captain)){
   const cost=c.cards[captain][1]
   if(team.energy<cost)plan.drops=[]
   else{
    const lane=plan.drops[0]?.k??lanes.find(k=>!Object.values(plan.orders).some(o=>o.to===k||o.landing===k))
    if(lane!=null&&c.mine(v.board,v.seat).length<5&&!Object.values(plan.orders).some(o=>o.passenger||o.revive))
     plan.drops=[c.spawn(captain,lane,!!v.seat)]
   }
  }
 }
 if(cap?.ready&&captain==='buddha'){
  const o=plan.orders[cap.id]
  if(policy==='pass'||policy==='late'&&c.mine(v.board,1-v.seat).length<3&&v.round<10){
   if(o.kind==='palm')plan.orders[cap.id]={kind:'hold',k:cap.k}
  }else if(!o.assist&&v.round<20){
   plan.orders[cap.id]=c.legal(v.board,cap,v.round,c.boardIndex(v.board,v.marks,v.teams)).find(a=>a.kind==='palm')
  }
 }
 return plan
}
// At a warning compare four responses on the very same public board.
// Lock the opponent first. Only the real exchange advances the game.
function audit(s,seat,id,other,own,scene,blind){
 const out={}
 const index=c.boardIndex(s.board,s.marks,s.teams)
 const actors=c.mine(s.board,seat)
 const focused={orders:{...own.orders},drops:own.drops}
 for(const u of actors){
  const a=own.orders[u.id]
  if(a.link||a.assist||a.landing!=null||a.passenger||a.revive||a.kind==='earhart')continue
  let best=0
  for(const o of c.legal(s.board,u,s.round,index)){
   if(o.to!=null||o.landing!=null||o.link)continue
   const damage=o.hits?.find(h=>h.victim===id)?.amount||0
   if(damage>best){best=damage;focused.orders[u.id]=o}
  }
 }
 const brace={orders:{},drops:own.drops}
 for(const [label,plan] of Object.entries({chosen:null,brace,blind,focused})){
  const q=plan?c.resolveRound(s,seat?[other,plan]:[plan,other]).scene:scene
  out[label+'Loss']=q.dead[seat].filter(x=>!s.teams[seat].dead.includes(x)).length
  out[label+'Kills']=q.dead[1-seat].filter(x=>!s.teams[1-seat].dead.includes(x)).length
  out[label+'Score']=q.score[seat]-q.score[1-seat]
  out[label+'Cancel']=Number(q.events.some(e=>e.target===id&&e.hp===0&&e.phase!=='palm'))
  out[label+'Palm']=q.events.filter(e=>e.phase==='palm'&&e.id===id&&e.hp===0).length
 }
 return out
}
function game(key,n,seat,method,variant,trace){
 const [ours,style,theirs,policy]=key.split('/')
 const ds=deal(ours,theirs,n),seed=hash(n),foe=1-seat
 let s=c.createMatch(ds,seed)
 if(seat)s.teams.reverse()
 const result={warnings:0,units:0,holds:0,allHold:0,reach:0,canceled:0,events:0,damage:0,kos:0,goals:0,shots:0,push:0}
 while(s.winner===null){
  const r=(seed+s.round*371)>>>0
  const v=c.publicView(s,seat),enemy=c.publicView(s,foe)
  const warning=v.marks.find(m=>m.kind==='palm'&&Number(m.foe)===foe)
  const own=pick(variant==='old'?old:c,method,v,style,r,ds[0])
  const other=attacker(method,enemy,policy,(r+23875)>>>0,ds[1])
  const plans=seat?[other,own]:[own,other]
  const {scene,next}=c.resolveRound(s,plans)
  if(trace)trace(s,scene,next,plans)
  if(warning){
   if(variant==='new'&&method==='lookahead'){
    const ignored={...v,marks:v.marks.filter(m=>m!==warning)}
    const blind=pick(c,method,ignored,style,r,ds[0])
    const stats=audit(s,seat,warning.id,other,own,scene,blind)
    for(const k in stats)result[k]=(result[k]||0)+stats[k]
   }
   const us=c.mine(s.board,seat),hits=scene.events.filter(e=>e.phase==='palm'&&e.id===warning.id)
   const holds=us.filter(u=>scene.orders[u.id].kind==='hold').length
   result.warnings++
   result.units+=us.length
   result.holds+=holds
   if(us.length&&holds===us.length)result.allHold++
   if(us.some(u=>c.legal(s.board,u,s.round,c.boardIndex(s.board,s.marks,s.teams)).some(o=>!o.skill&&o.victim===warning.id)))result.reach++
   if(scene.fallen.includes(warning.id)||scene.saved.includes(warning.id)||scene.events.some(e=>e.target===warning.id&&e.hp===0&&e.phase!=='palm'))result.canceled++
   result.goals+=scene.score[seat]
   for(const e of hits){result.events++;result.damage+=e.loss;if(e.hp===0)result.kos++}
  }
  if(s.round<=6){
   if(c.mine(next.board,foe).some(u=>c.cards[u.id][4]===3&&c.progressOf(u)>=2))result.push=1
   result.shots+=scene.attacks.filter(a=>Number(s.board[a.id].foe)===foe&&c.cards[a.id][4]===3).length
  }
  s=next
 }
 return {...result,score:s.winner===-1 ? .5 : Number(s.winner===seat),round:s.round}
}
function run(key,method,start,count,variant){
 const totals={},pairs=[]
 for(let n=start;n<start+count;n++){
  let score=0
  for(const seat of [0,1]){
   const g=game(key,n,seat,method,variant)
   for(const k in g)totals[k]=(totals[k]||0)+g[k]
   score+=g.score
  }
  pairs.push(2*score)
 }
 return {key,method,start,count,variant,totals,pairs:pairs.join('')}
}
// A matchup is defender deck / defender personality / attacker deck / policy.
const main=[
 'random/rush/buddha/late','random/build/buddha/late','random/defense/buddha/late',
 'assault/rush/range/fire','escort/rush/range/fire','melee/rush/range/fire',
 'defense/defense/range/fire','cover/defense/range/fire','shield/build/range/fire'
]
const captains=['random/rush/buddha/pass','random/rush/zeus/late','random/rush/buddha/early']
const challengers=[
 'range/defense/sweep/late','cover/defense/sweep/late','assault/rush/sweep/late','escort/rush/relief/late',
 'assault/rush/range/ward','cover/defense/range/ward','range/rush/range/fire','sweep/build/range/fire'
]
const suite=[
 ['lookahead',501000,64,['old','new'],main],
 ['lookahead',501000,64,['new'],captains],
 ['lookahead',501000,48,['new'],challengers],
 ['lookahead',701000,40,['new'],[
  'range/defense/sweep/liveBuild','cover/defense/sweep/liveBuild',
  'assault/rush/range/liveRush','cover/defense/range/liveRush'
 ]],
 ['lookahead',702000,48,['new'],[
  'battery/defense/range/liveRush','cover/rush/range/liveRush',
  'sweep/rush/range/liveRush','sweep/build/range/liveRush'
 ]],
 ['lookahead',801000,96,['old','new'],['cover/rush/range/liveRush']],
 ['lookahead',801000,96,['new'],['column/rush/range/liveRush','cover/rush/sweep/late']],
 ['fast',603000,192,['old','new'],main],
 ['fast',603000,192,['new'],[
  ...captains,...challengers,'range/defense/relief/late','range/rush/buddha/late',
  'cover/defense/buddha/late','shield/defense/relief/late','column/rush/range/fire',
  'range/defense/range/fire','assault/rush/range/rush','cover/defense/range/rush'
 ]]
]
function batch(method,start,count,variants,keys){
 for(const key of keys)for(const variant of variants)
  console.log(JSON.stringify(run(key,method,start,count,variant)))
}
function summarize(rows){
 const byKey=new Map()
 const id=(method,start,key,variant)=>[method,start,key,variant].join(':')
 for(const r of rows){
  const name=id(r.method,r.start,r.key,r.variant)
  assert.ok(!byKey.has(name),name)
  assert.match(r.pairs,/^[0-4]+$/)
  assert.equal(r.pairs.length,r.count)
  assert.equal(Array.from(r.pairs,Number).reduce((a,b)=>a+b,0)/2,r.totals.score)
  byKey.set(name,r)
 }
 const output=[]
 for(const [method,start,count,variants,keys] of suite){
  for(const key of keys)for(const variant of variants){
   const row=byKey.get(id(method,start,key,variant))
   assert.equal(row?.count,count,key)
   const old=byKey.get(id(method,start,key,'old'))
   // Each digit is twice the sum of the scores on the two seats. Use
   // the deal mean (0, .25, .5, .75 or 1) as the independent observation.
   function stats(base){
    const xs=Array.from(row.pairs,(v,i)=>(Number(v)-(base?Number(base.pairs[i]):0))*25)
    const mean=xs.reduce((a,b)=>a+b,0)/count
    const se=Math.sqrt(xs.reduce((a,b)=>a+(b-mean)**2,0)/(count*(count-1)))
    return [mean,se].map(x=>+x.toFixed(3))
   }
   output.push({...row,points:stats(),...(old&&old!==row?{gain:stats(old)}:{})})
  }
 }
 assert.equal(byKey.size,output.length)
 return output
}
module.exports={game,run,old,fire,c,deal,pick,suite,summarize}
if(require.main===module){
 const [method,start,count,variants,keys,seat]=process.argv.slice(2)
 if(method==='suite'){
  for(const args of suite)batch(...args)
 }else if(method==='report'){
  const rows=readFileSync(0,'utf8').trim().split('\n').map(l=>JSON.parse(l))
  console.log('[\n'+summarize(rows).map(row=>'  '+JSON.stringify(row)).join(',\n')+'\n]')
 }else{
  assert.ok(['lookahead','fast','tactics','easy','mcts'].includes(method))
  assert.ok(Number.isSafeInteger(+start)&&+start>=0&&Number.isSafeInteger(+count)&&+count>0)
  assert.ok(variants.split(',').every(v=>['old','new'].includes(v)))
  assert.ok(keys.split(',').every(k=>suite.some(args=>args[4].includes(k))))
  if(seat==null)batch(method,+start,+count,variants.split(','),keys.split(','))
  else{
   assert.ok(['0','1'].includes(seat)&&+count===1&&!keys.includes(',')&&!variants.includes(','))
   const rounds=[]
   const result=game(keys,+start,+seat,method,variants,(s,scene,next,plans)=>{
    rounds.push({round:s.round,board:s.board,marks:s.marks,plans:plans.map(({orders,drops})=>({orders,drops})),
     events:scene.events,steps:scene.steps,score:scene.score})
   })
   console.log(JSON.stringify({keys,method,variant:variants,seat:+seat,deal:+start,rounds,result},null,2))
  }
 }
}
