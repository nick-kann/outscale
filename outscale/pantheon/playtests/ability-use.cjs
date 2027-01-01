// Count opportunities and actual use, once per game. Keep each fixture's deal on a seat swap.
const assert=require('node:assert/strict')
const c=require('../board/core.cjs')
assert.equal(c.captainRulesVersion,'pantheon-captains-11')
const rivals=require('../board/captain-decks.json')
const decks={...rivals,...require('../board/focus-decks.json'),...require('../board/collection-decks.json')}
const lineups={
 wukong:[decks.Monte,'wukong mulan medusa leonidas nightingale hook david tin peter robin'],
 zeus:[decks.Olympus,decks.Vanguard],
 bunyan:['bunyan ahab hook piper medusa leonidas robin mulan david tin','bunyan ahab hook napoleon nightingale mulan robin leonidas werewolf medusa'],
 helsing:[decks.Hunters,decks.Crossfire]
}
// Observe only the recorded exchange, never a bot forecast. Check the target
// at impact, before a later heal or redirect changes the evidence.
let watching
const volley=c.fighterKits.helsing.volley
c.fighterKits.helsing.volley=(ctx,u)=>{
 const shot=u.id===watching?.id&&u.rank===4&&ctx.volley.find(a=>a.id===u.id&&!a.special)
 if(shot){
  watching.seen.add('hit')
  if(ctx.board[shot.v].healed||ctx.work[shot.v].healed)watching.seen.add('bonus')
 }
 volley(ctx,u)
}
function review(name,team,rival,map,seed,seat){
 const deck=[name,...team.filter(x=>x!==name)],draft=[deck,rivals[rival]]
 let s=c.createMatch(draft,seed,map,c.captainRulesVersion)
 if(seat)s.teams.reverse()
 const id=(seat?'r-':'')+name,seen=new Set()
 while(s.winner===null){
  const {round,teams,board,marks,version}=s
  const u=board[id]||(name==='wukong'&&c.mine(board,seat).find(v=>v.monte))
  const plans=teams.map((_,i)=>c.chooseLevel('lookahead',c.publicView(s,i),'balanced',seed*43+round*2+(i^seat),draft[i^seat],{},672))
  watching={id,seen}
  const {next,scene}=c.resolveRound(s,plans)
  watching=null
  const before=teams[seat].rank,rank=next.teams[seat].rank,o=scene.orders[id]
  if(next.teams[seat].played.includes(name))seen.add('fielded')
  if(rank>=3)seen.add('III')
  if(rank===4)seen.add('IV')
  if(before===4&&u)seen.add('later')
  if(name==='wukong'){
   if(rank===3&&before===2&&u&&!u.ready)seen.add('spentAtIII')
   if(o?.kind==='monte'&&next.board[id]?.monte){
    seen.add('split')
    seen.add('split'+rank)
   }
  }
  if(name==='zeus'&&before===4&&u){
   const options=c.legal(board,u,round,c.boardIndex(board,marks,teams,c.eventAt(map,round),version))
   if(options.some(a=>a.skill&&a.hits.length===4))seen.add('fourPossible')
   if(o?.skill){
    seen.add('cast')
    if(o.hits.length===4)seen.add('fourChosen')
    if(scene.attacks.filter(a=>a.id===id&&a.skill&&!a.miss).length===4)seen.add('fourHits')
   }
  }
  if(name==='bunyan'&&u&&rank===4){
   const options=c.legal(board,u,round,c.boardIndex(board,marks,teams,c.eventAt(map,round),version))
   if(options.some(a=>a.kind==='hit'&&!a.skill&&c.mine(board,1-seat).some(v=>v.k===2*a.k-u.k)))seen.add('linedUp')
   if(o?.kind==='hit'&&!o.skill){
    seen.add('attack')
    if(scene.attacks.some(a=>a.id===id&&a.skill&&!a.miss))seen.add('cleave')
   }
  }
  if(name==='helsing'&&u&&rank===4){
   if(o?.kind==='hit'&&!o.skill)seen.add('attack')
  }
  s=next
 }
 return [...seen]
}
if(process.argv[2])assert(Object.hasOwn(lineups,process.argv[2]))
for(const [name,lists] of Object.entries(lineups)){
 if(process.argv[2]&&process.argv[2]!==name)continue
 for(const [n,list] of lists.entries()){
  const team=typeof list==='string'?list.split(' '):list
  const counts={games:0}
  assert(team.includes(name))
  for(const [j,rival] of Object.keys(rivals).entries())for(const [i,map] of ['valley','strand'].entries())for(const seat of [0,1]){
   counts.games++
   for(const key of review(name,team,rival,map,113500+2*j+i,seat))counts[key]=(counts[key]||0)+1
  }
  console.log(name,n+1,JSON.stringify(counts))
 }
}
