const assert=require('node:assert/strict'),fs=require('node:fs')
const {legal,at,styles,starter,policies,publicView,units,spawn,createMatch,resolveRound,chooseLevel}=require('../core.cjs')
// Closed deployment positions played from both ends of the board.
// Unless specified, an order must work against every legal reply.
const cases=[
 {name:'Escape the marked finish',us:[['robin','F4',1]],them:[],mark:3,steps:2},
 {name:'Survive the marked finish',us:[['tin','F4',4]],them:[],mark:3},
 {name:'Flank around Gungnir',us:[['mulan','F4',2]],them:[],mark:3},
 {name:'Win with two crossings against one',us:[['mulan','F2'],['david','F6']],them:[['werewolf','B5']]},
 {name:'Contest an open finish',us:[['nightingale','A3']],them:[['hercules','B4']],stop:true},
 {name:'Stop the flank with an attack',us:[['leonidas','A4']],them:[['mulan','B4',2]],stop:true},
 {name:'Combine two basic attacks',us:[['medusa','B2',4,false],['robin','C4',3,false]],them:[['mulan','B4',3]],stop:true},
 {name:'Heal the runner before damage',us:[['nightingale','E4'],['david','F4',1]],them:[['david','F3']]},
 {name:'Protect the runner with Aegis',us:[['athena','E4'],['robin','F4',2]],them:[['hercules','F3',7,false]]},
 {name:'Petrify a full-health finisher',us:[['medusa','A4']],them:[['mulan','B4',4]],stop:true},
 {name:'Spend a charge to shoot through cover',us:[['robin','D4'],['nightingale','C4',2,false]],them:[['mulan','B4',3]],stop:true}
]
function fixture(spec,seat){
 const board={},cards=[[],[]]
 for(const [side,list] of [[seat,spec.us],[1-seat,spec.them]])for(const [id,t,hp,ready=true] of list){
  const k=at(seat?71-t.charCodeAt(0):t.charCodeAt(0)-65,Number(t[1])-1)
  const u=spawn(id,k,!!side,hp);u.ready=ready
  board[u.id]=u;cards[side].push(id)
 }
 const decks=cards.map(types=>Array.from(new Set(types.concat(starter))).slice(0,10))
 const state=createMatch(decks,713)
 state.round=spec.stop?20:16;state.board=board
 if(spec.mark!=null)state.marks=[{foe:!seat,lane:spec.mark}]
 state.teams.forEach((t,i)=>{
  t.played=cards[i].slice()
  const unplayed=decks[i].filter(k=>!t.played.includes(k))
  t.hand=unplayed.slice(0,5);t.pile=unplayed.slice(5)
 })
 return {state,deck:decks[seat]}
}
const N=4,out=[]
for(const spec of cases){
 const scores={}
 for(const method of ['easy','tactics','lookahead','84','168','336','672']){
  const actual=Number(method)?'mcts':method,budget=Number(method)||84
  let wins=0,total=0
  for(let seat=0;seat<2;seat++){
   const {state,deck}=fixture(spec,seat)
   const enemy=units(state.board).find(u=>Number(u.foe)!==seat)
   const replies=enemy?legal(state.board,enemy,state.round).map(o=>({orders:{[enemy.id]:o}})):[{}]
   for(const profile of Object.keys(styles))for(let i=0;i<N;i++){
    const seed=17531+13223*i
    const plan=chooseLevel(actual,publicView(state,seat),profile,seed,deck,null,budget)
    const pass=replies.every(reply=>{
     let s=resolveRound(state,seat?[reply,plan]:[plan,reply]).next
     if(spec.steps===2&&s.winner===null){
      const follow=chooseLevel(actual,publicView(s,seat),profile,seed+64593,deck,null,budget)
      s=resolveRound(s,seat?[{},follow]:[follow,{}]).next
     }
     return spec.stop?s.winner!==1-seat:s.winner===seat
    })
    total++
    if(pass)wins++
   }
  }
  scores[method]=wins
  assert.equal(total,N*6)
 }
 console.log(spec.name,scores);out.push({name:spec.name,scores})
}
const dist=require('node:path').join(__dirname,'..','dist')
fs.mkdirSync(dist,{recursive:true})
fs.writeFileSync(require('node:path').join(dist,'puzzles.json'),JSON.stringify({cases:out,runsPerCase:N*6},null,2))
