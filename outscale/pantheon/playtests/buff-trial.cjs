// Repeat the final review's 64 Hard starts per fighter on each engine.
// Set PREVIOUS_BOARD to the pass eleven board directory for the controls.
const assert=require('node:assert/strict')
const c=require(process.env.PREVIOUS_BOARD?process.env.PREVIOUS_BOARD+'/core.cjs':'../board/core.cjs')
const rivals=require('../board/captain-decks.json')
const {Monte}=require('../board/collection-decks.json')
const {Hunters,Crossfire}=require('../board/focus-decks.json')
const teams={
 wukong:[Monte,'wukong mulan medusa leonidas nightingale hook david tin peter robin'],
 bunyan:['bunyan ahab hook piper medusa leonidas robin mulan david tin','bunyan ahab hook napoleon nightingale mulan robin leonidas werewolf medusa'],
 helsing:[Hunters,Crossfire]
}
const [shard=0,total=1]=process.argv.slice(2).map(Number)
const fresh=process.env.FRESH_BOLT==='1'
assert(shard>=0&&shard<total)
assert.equal(c.captainRulesVersion,'pantheon-captains-'+(process.env.PREVIOUS_BOARD?11:12))
function play(name,deck,team,rival,seed,map,seat){
 const draft=[[name,...deck.filter(k=>k!==name)],rivals[rival]]
 let s=c.createMatch(draft,seed,map,c.captainRulesVersion)
 if(seat)s.teams.reverse()
 const id=(seat?'r-':'')+name,p={name,team,rival,seed,map,seat}
 const us=board=>c.mine(board,seat).filter(v=>c.baseId(v.id)===name)
 while(s.winner===null){
  const {round,teams,board}=s
  const plans=teams.map((_,i)=>c.chooseLevel('lookahead',c.publicView(s,i),'balanced',seed*43+round*2+(i^seat),draft[i^seat],{},672))
  const {next,scene}=c.resolveRound(s,plans)
  const before=teams[seat].rank,rank=next.teams[seat].rank,o=scene.orders[id]
  if(rank===3)p.III=1
  if(rank===4)p.IV=1
  if(name==='wukong'){
   const bodies=us(next.board)
   if(rank===3&&before===2){
    if(!us(board)[0].ready)p.spent=1
    if(next.winner===null&&bodies.length){
     p.later=1
     if(!process.env.PREVIOUS_BOARD)assert(bodies.every(v=>v.aegis>=1))
    }
   }
   if(rank===3&&next.winner===null&&bodies.length&&
     (before===2||o?.kind==='monte'&&bodies.length===3)&&bodies.every(v=>v.aegis>=1))p.shielded=1
   if(o?.kind==='monte'&&bodies.length===3)p['split'+rank]=1
  }
  if(name==='bunyan'&&rank===4&&o?.kind==='hit'&&!o.skill){
   p.basic=1
   const extra=scene.attacks.filter(a=>a.id===id&&a.skill&&!a.miss)
   if(extra.length)p.cleave=1
   if(extra.length>1)p.multiple=1
   for(const a of extra)p.splash=(p.splash||0)+a.amount
  }
  if(name==='helsing'&&o?.skill){
   if(p.cast&&before===4){
    p.repeat=1
    if(fresh){
     // Hold all other locked orders fixed. A closer basic can deal more
     // damage, but it lands later and may fail against a moving target.
     const index=c.boardIndex(board,s.marks,teams,c.eventAt(map,round),s.version)
     const shot=c.legal(board,board[id],round,index).find(a=>!a.skill&&a.kind==='hit'&&a.victim===o.victim)
     if(shot){
      const swapped=structuredClone(plans)
      swapped[seat].orders[id]=shot
      const alt=c.resolveRound(s,swapped).scene
      const damage=b=>b.events.filter(e=>e.id===id&&e.target===o.victim&&e.loss).reduce((n,e)=>n+e.loss,0)
      p.compare=Math.sign(damage(scene)-damage(alt))
     }
    }
   }
   if(before===4)p.boltIV=1
   p.cast=1
  }
  s=next
 }
 return {...p,score:s.winner<0?.5:Number(s.winner===seat),rounds:s.round}
}
let i=0
const seeds=c.randomStream(903718411)
const deal=Array.from({length:16},(_,i)=>fresh?Math.floor(seeds()*4294967296):113500+i)
for(const [name,lists] of Object.entries(teams))if(!fresh||name==='helsing')for(const [team,list] of lists.entries()){
 const deck=typeof list==='string'?list.split(' '):list
 for(const [j,rival] of Object.keys(rivals).entries())for(const [k,map] of ['valley','strand'].entries())for(const seat of [0,1]){
  if(i++%total===+shard)console.log(JSON.stringify(play(name,deck,team,rival,deal[2*j+k],map,seat)))
 }
}
