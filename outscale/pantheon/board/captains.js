// Experimental match types are opt-in. The ordinary game and its saved rooms
// keep the original cards, version string, order vocabulary and economy.
const baseTrialVersion='pantheon-bases-10',captainRulesVersion='pantheon-captains-13'
const evolutionRules=v=>v===baseTrialVersion||v===captainRulesVersion
const deploymentLimit=version=>evolutionRules(version)?6:5
const fighterKits={...commonKits,...legendKits,...mythicKits}
const rankDamage=u=>Number(u.rank>=3)
const maxHearts=(u,roster=cards)=>roster[u.id][2]+(u.rank===4?4:u.rank>=2?2:0)

// Eligibility depends only on the public position. Validation also checks
// the combined energy cost of this promotion, drops and Trojan Horse.
function captainBody(board,type,s){
 return board[uid(type,s)]||(type==='wukong'&&units(board).find(u=>u.monte&&+u.foe===s))
}
function promotionCost(state,s){
 if(state.version!==captainRulesVersion)return 0
 const {captain,rank,xp}=state.teams[s]
 if(rank>=4||xp<rank||!captainBody(state.board,captain,s))return 0
 return rank===3?3:2
}

function captainProgress(c){
 const {board,work,state,damageLog,used,entered,promoted}=c
 // A new crossing of midfield counts once per fighter. Anubis returns are
 // already marked if the fighter previously reached midfield.
 const arrivals=[false,false]
 const crossed=state.teams.map(t=>t.crossed||[])
 for(const {id,to,source} of entered){
  const u=work[id],s=+u.foe,type=baseId(id)
  if(board[source]?.foe!==u.foe||progressOf({foe:u.foe,k:to})<3||crossed[s].includes(type))continue
  crossed[s]=crossed[s].concat(type)
  arrivals[s]=true
 }
 return state.teams.map((t,s)=>{
  const id=uid(t.captain,s),rank=t.rank+Number(promoted.has(id))
  let xp=t.xp
  // The guaranteed captain is in hand until recruited. Never gain bench
  // progress on an eliminated captain or on a tied crosser.
  const fielded=captainBody(board,t.captain,s)
  if(xp<3&&(fielded||(!xp&&!t.played.includes(t.captain)))){
   const role=fighterKits[t.captain].class
   let gain=0
   if(role==='Commander'){
    // Each fighter spends at most one charge, even on a multi-target cast.
    for(const key of used)if(+board[key].foe===s)gain++
   }else if(role==='Warrior'){
    if(damageLog.some(e=>+e.id.startsWith('r-')===s&&+e.target.startsWith('r-')!==s))gain=1
   }else if(role==='Conqueror'&&arrivals[s])gain=1
   if(gain){
    xp=Math.min(fielded?3:1,xp+gain)
    c.event('xp',id,{xp,gain:xp-t.xp})
   }
  }
  return {rank,xp,crossed:crossed[s]}
 })
}
