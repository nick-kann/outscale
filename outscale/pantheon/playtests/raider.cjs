// From board/: node ../playtests/raider.cjs fast 400 20000 old,current build,defense
// Keep the old bot immutable even when playing it against the current worker.
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const assert=require('node:assert/strict')
const c=require('../board/core.cjs')
const history=file=>readFileSync(join(__dirname,'../board/dist/v2',file+'.js'),'utf8')
const baseline=Function('const fighters='+JSON.stringify(c.fighters)+'\n'+
 ['engine','abilities','exchange','bot','planners','tiers'].map(history).join('\n')+
 '\nreturn {chooseLevel,tacticalBoard,tacticalPlans,styles}')()
for(const file of ['engine','abilities','exchange','tiers']){
 assert.equal(history(file),readFileSync(join(__dirname,'../board',file+'.js'),'utf8'),file+' changed since 659b809')
}
for(const key of Object.keys(c.styles))assert.deepEqual(c.styles[key].deck,baseline.styles[key].deck)
const decks={
 raider:baseline.styles.rush.deck,regent:baseline.styles.build.deck,warden:baseline.styles.defense.deck,
 range:'robin blackbeard napoleon apollo suntzu zeus reaper odin werewolf nemo'.split(' '),
 melee:'tortoise tin leonidas athena monster werewolf invisible joan nightingale hercules'.split(' '),
 breakaway:'werewolf tin tortoise invisible hannibal beowulf bigfoot hercules mulan aladdin'.split(' '),
 escort:'werewolf tin tortoise invisible bigfoot david robin blackbeard suntzu zeus'.split(' '),
 column:'werewolf tin tortoise invisible hannibal beowulf bigfoot hercules buddha musashi'.split(' '),
 assault:'tin aladdin invisible hercules werewolf bigfoot tortoise buddha suntzu zeus'.split(' '),
 sweep:'buddha zeus suntzu blackbeard robin david tin ra werewolf odin'.split(' ')
}
// Tested deck, opposing deck, opposing personality, optional control
// personality for the tested deck. "same" copies IDs, never draw order.
const matchups={
 build:['same','same','build'],defense:['same','same','defense'],
 regent:['raider','regent','build'],warden:['raider','warden','defense'],
 range:['raider','range','defense'],melee:['melee','range','defense'],
 advance:['melee','range','fire'],breakaway:['breakaway','range','defense'],
 battery:['range','range','defense'],palm:['raider','sweep','build'],
 escort:['escort','range','defense'],column:['column','range','defense'],assault:['assault','range','defense'],
 escortFire:['escort','range','fire'],columnFire:['column','range','fire'],assaultFire:['assault','range','fire'],
 defend:['raider','range','defense','defense'],stage:['raider','range','defense','build'],
 mixed:['random','random','build'],guard:['random','random','defense']
}
function seedFor(n){
 // Scramble consecutive indices before the game's linear generator.
 let a=Math.imul(n^n>>>16,0x7feb352d)
 a=Math.imul(a^a>>>15,0x846ca68b)
 return (a^a>>>16)>>>0
}
function shuffled(rand){
 const a=Object.keys(c.fighters)
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(rand()*(i+1))
  ;[a[j],a[i]]=[a[i],a[j]]
 }
 return a.slice(0,10)
}
function deal(key,seed){
 const [ours,theirs,style]=matchups[key],rand=c.randomStream(seedFor(seed+380001))
 const first=decks[ours]||shuffled(rand)
 const ds=[first,theirs==='same'?first:decks[theirs]||shuffled(rand)]
 return {ds,style}
}
// Same first-plan screen and experimental advancing archers as league.cjs.
// This is distinct from Easy, which samples up to three plans.
function fast(core,v,profile,seed){
 const ctx=core.tacticalBoard(v,v.seat),style=core.styles[profile==='fire'?'defense':profile]
 if(profile==='fire')for(const [j,list] of ctx.options(style,v.hand).entries()){
  const u=ctx.us[j]
  for(const a of list){
   if(a.o.to===u.k+(v.seat?-1:1)&&(v.round>=4||!c.progressOf(u)))a.w+=4
   if(a.o.hits?.length)a.w+=9
  }
 }
 return core.tacticalPlans(ctx,v.hand,style,c.randomStream(seed),1,false,true)[0]
}
// Keep each deck with its hand and search seeds on the return leg.
function game(key,n,swap,method,player,opponent,trace){
 const seed=seedFor(n),{ds,style}=deal(key,seed),flip=a=>swap?[a[1],a[0]]:a
 let s=c.createMatch(ds,seed)
 s.teams=flip(s.teams)
 let field=0,pressure=0,advance=0,earlyHits=0,rivalPressure=0
 while(s.winner===null){
  const plans=ds.map((deck,i)=>{
   const bot=i?opponent:player,role=i?style:(matchups[key][3]||'rush')
   const v=c.publicView(s,i^swap),r=(seed+s.round*371+i*23875)>>>0
   return method==='fast'?fast(bot,v,role,r):bot.chooseLevel(method,v,role,r,deck,null,672)
  })
  const {scene,next}=c.resolveRound(s,flip(plans))
  if(trace)trace(s,plans,scene)
  if(s.round===3)field=c.mine(next.board,swap).length
  if(s.round<=7){
   for(const side of [0,1]){
    if(scene.score[side]||c.mine(next.board,side).some(u=>c.progressOf(u)>=4)){
     if(side===swap)pressure=1
     else rivalPressure=1
    }
   }
   for(const m of scene.steps)if(!m.clash&&Number(s.board[m.id].foe)===swap){
    advance+=(c.X(m.to)-c.X(m.from))*(swap?-1:1)
   }
   for(const a of scene.attacks)if(Number(s.board[a.id].foe)===swap)earlyHits++
  }
  s=next
 }
 const score=s.winner===-1 ? .5 : Number(s.winner===swap)
 return {score,field,pressure,rivalPressure,advance,earlyHits,round:s.round}
}
// Average each pair of seats before estimating sampling error. The
// difference on the same deal is the observation for a paired gain.
function stats(xs){
 const mean=xs.reduce((n,x)=>n+x,0)/xs.length
 const se=Math.sqrt(xs.reduce((n,x)=>n+(x-mean)**2,0)/(xs.length*(xs.length-1)))
 return [mean,se].map(n=>+n.toFixed(5))
}
function run(key,method,size,start,variants){
 const results={},samples={}
 for(const [name,[player,opp]] of Object.entries(variants)){
  const cases=[]
  for(let i=start;i<start+size;i++)cases.push([0,1].map(s=>game(key,i,s,method,player,opp)))
  const games=cases.flat(),avg=k=>stats(games.map(g=>g[k]))[0]
  const scores=samples[name]=cases.map(pair=>(pair[0].score+pair[1].score)*.5)
  const row=results[name]={wins:games.filter(g=>g.score===1).length,draws:games.filter(g=>g.score===.5).length,
   score:stats(scores),round:avg('round'),field:avg('field'),pressure:avg('pressure'),advance:avg('advance'),earlyHits:avg('earlyHits')}
  if(name==='fixed')row.rivalPressure=avg('rivalPressure')
  if(samples.old&&name!=='old')row.gain=stats(scores.map((x,i)=>x-samples.old[i]))
 }
 return {key,method,size,start,results}
}
function replay(key,index,seat,method,version){
 const rounds=[]
 const result=game(key,index,seat,method,...version,(state,plans,scene)=>{
  const orders=plans.map(({orders,drops})=>({orders,drops}))
  rounds.push({round:state.round,plans:seat?orders.reverse():orders,steps:scene.steps,attacks:scene.attacks,score:scene.score})
 })
 return {key,index,seat,method,seed:seedFor(index),decks:deal(key,seedFor(index)).ds,rounds,result}
}
module.exports={game,run,matchups,baseline,c}
if(require.main===module){
 const [method,count,start,which,keys]=process.argv.slice(2)
 const versions={old:[baseline,baseline],fixed:[c,baseline],current:[c,c]}
 const seat=process.argv[7]
 if(!['fast','easy','tactics','lookahead','mcts'].includes(method)||
    !Number.isSafeInteger(+count)||+count<(seat==null?2:1)||!Number.isSafeInteger(+start)||+start<0||
    !Number.isSafeInteger(+start + +count)||!which||!keys||
    which.split(',').some(k=>!Object.hasOwn(versions,k))||
    keys.split(',').some(k=>!Object.hasOwn(matchups,k)||method!=='fast'&&matchups[k][2]==='fire')){
  throw Error('Expected method, deal count (at least two), start index, versions and matchups. See raider.md.')
 }
 if(seat!=null){
  // The optional seat selects one reproducible replay at the start index.
  if(count!=='1'||!['0','1'].includes(seat)||which.includes(',')||keys.includes(','))throw Error('Use one version, matchup and seat')
  console.log(JSON.stringify(replay(keys,+start,+seat,method,versions[which]),null,2))
  return
 }
 const variants=Object.fromEntries(which.split(',').map(k=>[k,versions[k]]))
 for(const key of keys.split(','))console.log(JSON.stringify(run(key,method,+count,+start,variants)))
}
