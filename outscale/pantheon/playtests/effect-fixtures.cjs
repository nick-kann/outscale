// Rebuild viewer-safe cues from both perspectives. Use board/core.cjs to
// replay, never ship private seeds or raw plans to a network opponent.
const fs=require('node:fs'),path=require('node:path')
const c=require('../board/core.cjs')
const examples=[]
function cue(name,s,left,right){
 const {scene,next}=c.resolveRound(s,[{orders:left},{orders:right}])
 const viewers=[0,1].map(seat=>{
  const v=c.sceneFor(scene,seat)
  return {seat,opening:v.opening,orders:v.orders,horses:v.horses,events:v.events,steps:v.steps,marks:v.marks,final:v.final,score:v.score,winner:v.winner}
 })
 examples.push({name,round:s.round,viewers})
 return next
}
function pick(s,id,pred){
 const o=c.legal(s.board,s.board[id],s.round,c.boardIndex(s.board,s.marks,s.teams)).find(pred)
 if(!o)throw Error(id)
 return {[id]:o}
}
const skill=o=>o.skill
let s=c.createMatch([c.starter,c.starter],55)
s.round=7
for(const [id,k] of [['invisible',16],['odysseus',29],['r-buddha',26],['r-robin',18]]){
 const u=c.spawn(id,k,id.startsWith('r-'))
 s.board[id]=u
}
s=cue('Warning and concealed reinforcement',s,pick(s,'odysseus',o=>o.passenger==='mulan'&&o.k===30),pick(s,'r-buddha',skill))
s=cue('Vanishing during Palm impact',s,pick(s,'invisible',o=>o.skill&&o.k===17),pick(s,'r-robin',o=>!o.skill&&o.victim==='invisible'))
fs.writeFileSync(path.join(__dirname,'effect-fixtures.json'),JSON.stringify({version:c.rulesVersion,examples},null,2)+'\n')
