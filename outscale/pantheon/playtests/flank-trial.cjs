// Replay the fifth-pass bot on the fifth-pass roster. Only the size of the
// heel target changes. Supply the frozen board/core.cjs from 9cf4b84.
const assert=require('node:assert/strict')
const original=require(process.env.FIFTH_CORE)
assert.equal(original.captainRulesVersion,'pantheon-captains-5')
const decks={...require('../board/trick-decks.json'),...require('../board/formation-decks.json')}
const rivals=require('../board/captain-decks.json')
const [shard='0',count='1']=process.argv.slice(2).map(Number)
let source=original.source
for(const [a,b] of [
 ['const heelTile=u=>offset(u.k,-forward(u))','const atHeel=(u,k)=>X(k)===X(u.k)-forward(u)&&Math.abs(Y(k)-Y(u.k))<=1'],
 ['board[id].k===heelTile(board[v])','atHeel(board[v],board[id].k)'],
 ['u.k===heelTile(t)','atHeel(t,u.k)'],['k===heelTile(t)','atHeel(t,k)'],
 ['distance(k,v.k)<=rng*rng&&eventAllows','(distance(k,v.k)<=rng*rng||evolutionRules(index.version)&&baseId(v.id)==="achilles"&&atHeel(v,k))&&eventAllows'],
 ['distance(work[id].k,work[v].k)===1)queue','distance(work[id].k,work[v].k)===1||evolved&&typeOf(v)==="achilles"&&atHeel(board[v],board[id].k)&&atHeel(work[v],work[id].k))queue']
]){
 assert(source.includes(a),a)
 source=source.replace(a,b)
}
const wider=Function(source+'\nreturn {captainRulesVersion,createMatch,chooseLevel,publicView,resolveRound,boardIndex,eventAt,legal,units,X,Y,progressOf}')()
function run(wide,name,seed,rival,map,seat){
 const c=wide?wider:original
 const teams=[decks[name],rivals[rival]||decks[rival]],id=seat?'r-achilles':'achilles'
 let state=c.createMatch(teams,seed,map,c.captainRulesVersion)
 if(seat)state.teams.reverse()
 const g={wide,name,seed,rival,map,seat,turns:0,open:0,tries:0,kills:0,couldScore:0,choseGoal:0,diagonal:0,near:0,setup:0}
 while(state.winner===null){
  const {board,marks,round}=state
  const plans=[0,1].map(s=>c.chooseLevel('lookahead',c.publicView(state,s),'balanced',seed*43+round*2+(s^seat),teams[s^seat],{},672))
  const {scene,next}=c.resolveRound(state,plans)
  const u=board[id]
  if(u){
   g.turns++
   const ix=c.boardIndex(board,marks,state.teams,c.eventAt(map,round),state.version)
   const rear=k=>c.X(k)===c.X(u.k)+(seat?1:-1)&&Math.abs(c.Y(k)-c.Y(u.k))<=Number(wide)
   let could=false,tried=false,approach=false,took=false
   for(const v of c.units(board))if(v.foe!==u.foe){
    const o=scene.orders[v.id],options=c.legal(board,v,round,ix)
    const scores=a=>a?.to!=null&&c.X(a.to)===(seat?6:0)
    if(rear(v.k)&&options.some(a=>!a.skill&&a.kind==='hit'&&a.victim===id)){
     could=true
     if(options.some(scores))g.couldScore++
     if(scores(o))g.choseGoal++
     if(o&&!o.skill&&o.kind==='hit'&&o.victim===id)tried=true
    }else if(!rear(v.k)&&options.some(a=>a.to!=null&&rear(a.to)&&!scores(a)&&!a.follow)){
     approach=true
     if(o?.to!=null&&rear(o.to)&&!scores(o))took=true
    }
   }
   if(could)g.open++
   if(tried)g.tries++
   if(approach)g.near++
   if(took)g.setup++
   for(const e of scene.events)if(e.heel&&e.target===id){
    g.kills++
    if(c.Y(board[e.id].k)!==c.Y(u.k))g.diagonal++
   }
  }
  state=next
 }
 return {...g,score:state.winner===-1?.5:Number(state.winner===seat)}
}
let i=0
for(let d=0;d<32;d++)for(const name of ['Duel','Phalanx','Breakaway'])for(const rival of [Object.keys(rivals)[d%8],...(name==='Breakaway'?[]:['Flankers'])])
 for(const wide of [false,true])for(const seat of [0,1])if(i++%count===+shard)
  console.log(JSON.stringify(run(wide,name,114000+d,rival,d%16<8?'valley':'strand',seat)))
