// Swap only the test player's XP trigger. All changes stay in this process.
const assert=require('node:assert/strict')
const core=require('../board/core.cjs')
const decks=Object.assign({},...['captain','mixed','collection','trick','formation','focus'].map(k=>require('../board/'+k+'-decks.json')))
const roles=['Commander','Warrior','Conqueror']
const lineups={
 nightingale:['Infirmary','Stack'],zeus:['Olympus','Vanguard'],monster:['Parts','March'],frost:['Highway','Icebox'],
 hook:['Keelhaul','Broadside'],leonardo:['Workshop','Switchyard'],mermaid:['Crossfire','Undercurrent'],holmes:['Manhunt','Decoy'],
 reaper:['Harvest','reaper david robin werewolf nightingale medusa hook aladdin leonidas anubis'],
 ares:['Warband','Relief'],robin:['Archers','Commons'],achilles:['Duel','Phalanx'],
 dracula:['Coffin','dracula tin hook nightingale medusa aladdin piper david leonidas santa'],
 ahab:['Fishhook','Broadside'],werewolf:['Guard','Warband'],david:['Hunters','Harvest'],
 mulan:['Stack','Raiders'],arthur:['Roundtable','arthur tin leonidas robin michael nightingale santa david mulan athena'],
 odysseus:['Trojan','Stowaway'],wukong:['Monte','wukong mulan medusa leonidas nightingale hook david tin peter robin'],
 nemo:['Periscope','Regatta'],aladdin:['Flankers','Highway'],peter:['Highway','Stowaway'],tin:['Infirmary','Phalanx']
}
function select(id,name){
 const list=decks[name]||name.split(' ')
 assert(list.includes(id),id+' in '+name)
 return [id,...list.filter(x=>x!==id)]
}
const [shard='0',count='1',method='tactics',...only]=process.argv.slice(2)
assert.equal(core.captainRulesVersion,'pantheon-captains-9')
assert(['tactics','lookahead'].includes(method))
assert(Number.isInteger(+shard)&&Number.isInteger(+count)&&+shard>=0&&+shard<+count)
// "pair" tests up to two distinct charge spenders per round for a deployed
// Commander, retaining the single point in hand and one promotion per turn.
// "all" credits each charge until all three total XP have been earned.
const limit=only.includes('all')?Infinity:only.includes('pair')?2:1
const multi=limit>1
if(multi)assert.equal(only.length,1)
const trial={}
const original='const role=fighterKits[t.captain]?.class'
assert(core.source.includes(original))
let src=core.source.replace(original,'const role=s===trial.seat?trial.rule:fighterKits[t.captain]?.class')
if(multi){
 const gain="if(earns){xp++;"
 assert(src.includes(gain))
 src=src.replace(gain,`if(earns){
  const spent=s===trial.seat&&captainBody(board,t.captain,s)
   ?[...used].filter(key=>+board[key].foe===s).length:1
  xp=Math.min(3,xp+Math.min(${limit},spent));`)
}
const c=Function('trial',src+'\nreturn {createMatch,chooseLevel,publicView,resolveRound,captainBody,captainRulesVersion}')(trial)
function play(id,list,rival,seed,map,seat,rule,side=0){
 Object.assign(trial,{seat,rule:multi?'Commander':rule})
 const native=core.fighterKits[id].class,draft=[select(id,lineups[id][list]),decks[rival]]
 // Replaying an earlier match may put the test player second in the deal.
 if(side)draft.reverse()
 const flip=seat^side
 let state=c.createMatch(draft,seed,map,c.captainRulesVersion)
 if(flip)state.teams.reverse()
 const p={method,id,list,rival,seed,map,seat,native,rule,xp:[0,0,0],up:[0,0,0],entry:0,afterIV:0,
  inactiveSpends:0,extraSpends:0,turnsAtTwo:0,ready:0,options:0,exit:0}
 while(state.winner===null){
  const {teams,round,board,marks,version}=state,t=teams[seat]
  const active=c.captainBody(board,id,seat)
  const plans=teams.map((_,s)=>c.chooseLevel(method,c.publicView(state,s),'balanced',seed*43+round*2+(s^flip),draft[s^flip],{},672))
  const {scene,next}=c.resolveRound(state,plans)
  const u=next.teams[seat],gain=u.xp-t.xp
  assert(gain>=0&&gain<=limit&&u.xp<=3)
  for(let x=t.xp;x<u.xp;x++)p.xp[x]=round
  if(scene.spent[seat].includes(id))p.entry=round
  if(u.rank>t.rank)p.up[t.rank-1]=round
  if(active&&t.rank===4)p.afterIV++
  if(active&&!c.captainBody(next.board,id,seat))p.exit=round
  if((rule==='Commander'||multi)&&t.xp<3){
   const fired=new Set(scene.fired.filter(k=>+board[k].foe===seat)).size
   const canEarn=!!active||(!t.xp&&!t.played.includes(id))
   assert.equal(gain,canEarn?Math.min(fired,3-t.xp,active?limit:1):0)
   if(!canEarn&&!t.played.includes(id))p.inactiveSpends+=fired
   if(canEarn)p.extraSpends+=Math.max(fired-1,0)
   if(active&&t.xp===2){
    p.turnsAtTwo++
    const index=core.boardIndex(board,marks,teams,core.eventAt(map,round),version)
    // Neither Achilles nor a pre-IV Reaper has a charge to spend.
    // Ready passive charges (Tin, Ra, Werewolf) can trigger without an order.
    const ready=core.mine(board,seat).filter(v=>v.ready&&!v.monte&&
      !['achilles','reaper'].includes(core.baseId(v.id)))
    if(ready.length)p.ready++
    if(ready.some(v=>core.legal(board,v,round,index,t.hand).some(o=>o.skill)))p.options++
   }
  }
  state=next
 }
 return {...p,round:state.round,score:state.winner<0?.5:Number(state.winner===seat)}
}
const emit=row=>console.log(JSON.stringify(row))
// Revisit the prior promotion study separately. Keep the originally dealt
// hands and require exactly the same XP, promotion rounds, finish and winner.
if(only[0]==='audit'){
 assert.equal(+count,1)
 for(const file of only.slice(1)){
  const lines=require('node:fs').readFileSync(file,'utf8').trim().split('\n')
  for(const line of lines){
   const g=JSON.parse(line)
   if(g.method!==method||g.mode!=='current')continue
   for(const [side,u] of g.p.entries()){
    if(u.role!=='Commander'||!u.earned[1]||u.earned[2])continue
    const id=decks[u.deck][0]
    assert.equal(lineups[id][0],u.deck)
    const r=play(id,0,g.p[1-side].deck,g.seed,g.map,g.flip^side,'Commander',side)
    assert.equal(r.round,g.round)
    assert.equal(r.score,g.winner<0?.5:Number(g.winner===side))
    assert.deepEqual(r.xp,u.earned.slice(0,3))
    assert.deepEqual(r.up,u.bought)
    emit(r)
   }
  }
 }
 return
}
// Use the same opponent mix for each group of eight captains. Sixteen
// lineups per class. Each faces all three rival roles on Normal.
const foes=[['Infirmary','Keelhaul','Parts','Commons'],['Harvest','Warband','Duel','Archers'],['Trojan','Roundtable','Stack','Monte']]
const hard=method==='lookahead'
let n=0
for(const [j,id] of Object.keys(lineups).entries()){
 assert.equal(core.fighterKits[id].class,roles[Math.floor(j/8)])
 for(const list of [0,1]){
  const i=j%8+8*list
  const opponents=hard?[(i+1)%3]:[0,1,2]
  for(const k of opponents){
   const rival=foes[k][(i+k+list+Number(hard)*2)%4]
   const map=(i+k+list+Number(hard))%2?'strand':'valley'
   const seed=Math.floor(core.randomStream((hard?364301:612163)+7919*n++)()*1e8)
   for(const seat of [0,1])for(const rule of only.length?only:roles){
    if(multi&&core.fighterKits[id].class!=='Commander')continue
    assert(multi||roles.includes(rule))
    if(((n-1)*2+seat)%count===+shard)emit(play(id,list,rival,seed,map,seat,rule))
   }
  }
 }
}
