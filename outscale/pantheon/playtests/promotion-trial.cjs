// Six slots in all arms. Only the in-memory copy sees alternative promotion rules.
const assert=require('node:assert/strict')
const core=require('../board/core.cjs')
const decks={...require('../board/captain-decks.json'),...require('../board/mixed-decks.json'),
 ...require('../board/trick-decks.json'),...require('../board/collection-decks.json')}
const names=['Harvest','Olympus','Stack','Duel','Infirmary','Monte',
 'Warband','Parts','Roundtable','Archers','Highway','Trojan']
const [shard='0',count='1',method='tactics',...only]=process.argv.slice(2)
assert.equal(core.captainRulesVersion,'pantheon-captains-9')
assert(['tactics','lookahead'].includes(method))
assert(Number.isInteger(+shard)&&Number.isInteger(+count)&&+shard>=0&&+shard<+count)
const settings={current:[3,2,3],early:[3,1,3],cheap:[3,2,2],slow:[4,2,3],fast:[2,2,3]}
function rules(name){
 const [goal,first,last]=settings[name]
 // II and III still need 1 and 2 XP. IV can require 2, 3 or 4 total.
 const src=core.source.replace('xp<rank||','xp<(rank===3?'+goal+':rank)||')
  .replace('if(xp<3&&','if(xp<'+goal+'&&')
  .replace('return rank===3?3:2','return rank===3?'+last+':rank===1?'+first+':2')
 const c=Function(src+'\nreturn {createMatch,chooseLevel,publicView,resolveRound,captainBody,promotionCost,deploymentLimit,randomStream,captainRulesVersion}')()
 assert.equal(c.deploymentLimit(c.captainRulesVersion),6)
 return c
}
function play(mode,c,a,b,seed,map,flip){
 const draft=[decks[a],decks[b]]
 let st=c.createMatch(draft,seed,map,c.captainRulesVersion)
 if(flip)st.teams.reverse()
 const p=[a,b].map(deck=>({deck,role:core.fighterKits[decks[deck][0]].class,entry:0,
  earned:[0,0,0,0],eligible:[0,0,0],afford:[0,0,0],bought:[0,0,0],short:[0,0,0],
  nextIV:0,buys:0,spent:0,overflow:0}))
 const [goal,first,last]=settings[mode]
 while(st.winner===null){
  const {board,round,teams}=st
  const plans=teams.map((t,s)=>c.chooseLevel(method,c.publicView(st,s),'balanced',seed*43+round*2+(s^flip),draft[s^flip],{},672))
  const {scene,next}=c.resolveRound(st,plans)
  for(const [s,t] of teams.entries()){
   const player=p[s^flip],u=next.teams[s],idx=t.rank-1
   const active=!!c.captainBody(board,t.captain,s)
   const cost=c.promotionCost(st,s)
   const available=active&&t.xp>=[1,2,goal][idx]
   assert.equal(cost,available?[first,2,last][idx]:0)
   assert(u.xp<=goal&&u.xp>=t.xp&&u.xp-t.xp<=1)
   if(u.xp>t.xp)player.earned[u.xp-1]=round
   if(cost){
    player.eligible[idx]||=round
    if(t.energy>=cost)player.afford[idx]||=round
    else player.short[idx]++
   }
   if(plans[s].promote){
    assert(cost&&t.energy>=cost)
    player.bought[idx]=round
    player.spent+=cost
   }
   if(scene.spent[s].includes(t.captain))player.entry=round
   player.buys+=scene.spent[s].length
   if(active&&t.rank===4)player.nextIV++
   if(next.winner===null&&round<12)player.overflow+=Math.max(0,scene.energy[s]-6)
  }
  st=next
 }
 console.log(JSON.stringify({method,mode,map,seed,flip,round:st.round,winner:st.winner<0?-1:st.winner^flip,p}))
}
for(const mode of only.length?only:Object.keys(settings)){
 const c=rules(mode)
 let n=0
 for(const [j,a] of names.entries()){
  const rivals=method==='tactics'?names.slice(j+1):[1,5].map(i=>names[(j+i)%names.length])
  for(const b of rivals){
   const seed=Math.floor(c.randomStream((method==='tactics'?324117:705221)+7919*n)()*1e8)
   for(const flip of [0,1])if((2*n+flip)%count===+shard)play(mode,c,a,b,seed,n%2?'strand':'valley',flip)
   n++
  }
 }
}
