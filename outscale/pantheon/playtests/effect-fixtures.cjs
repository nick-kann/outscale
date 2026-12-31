// Rebuild viewer-safe cues from both perspectives. Use board/core.cjs to
// replay, never ship private seeds or raw plans to a network opponent.
const fs=require('node:fs'),path=require('node:path')
const c=require('../board/core.cjs')
const examples=[]
function cue(name,s,left,right){
 const {scene,next}=c.resolveRound(s,[{orders:left},{orders:right}])
 const viewers=[0,1].map(seat=>{
  const v=c.sceneFor(scene,seat)
  return {seat,opening:v.opening,orders:v.orders,horses:v.horses,events:v.events,attacks:v.attacks,steps:v.steps,marks:v.marks,final:v.final,score:v.score,winner:v.winner}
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
s=c.resolveRound(s,[{},{}]).next
s=cue('Vanishing during Palm impact',s,pick(s,'invisible',o=>o.skill&&o.k===17),pick(s,'r-robin',o=>!o.skill&&o.victim==='invisible'))
// Keep one replay contract for the player and the independent effects study.
function position(...rows){
 const state=c.createMatch([c.starter,c.starter],55)
 state.round=13
 for(const [id,k,hp] of rows){
  const u=c.spawn(id,k,id.startsWith('r-'),hp)
  state.board[id]=u
 }
 return state
}
s=position(['hercules',23],['r-tin',24])
cue('Earthshaker · push',s,pick(s,'hercules',skill),{})
s=position(['hercules',23],['r-tin',24],['r-mulan',25])
cue('Earthshaker · collision',s,pick(s,'hercules',skill),{})
s=position(['athena',23],['robin',24],['tin',30],['r-ares',25])
cue('Divine Phalanx · handoff',s,{...pick(s,'athena',o=>o.skill&&o.victim==='robin'),
 ...pick(s,'tin',o=>o.to===31)},pick(s,'r-ares',o=>!o.skill&&o.kind==='hit'))
cue('Divine Phalanx · no handoff',s,pick(s,'athena',o=>o.skill&&o.victim==='robin'),{})
s=position(['hermes',9],['hercules',10],['r-tin',17])
cue('Wings of Olympus · both land',s,pick(s,'hermes',o=>o.skill&&o.to===30),{})
s=position(['hermes',9],['hercules',10],['r-tin',32])
cue('Wings of Olympus · priority over a step',s,pick(s,'hermes',o=>o.skill&&o.to===30),pick(s,'r-tin',o=>o.to===31))
s=position(['heimdall',25],['r-tin',8])
cue('Bifröst · crossing contested',s,pick(s,'heimdall',o=>o.to===7),pick(s,'r-tin',o=>o.to===7))
cue('Bifröst · arrives home',s,pick(s,'heimdall',o=>o.to===7),{})
s=position(['ares',23],['robin',15],['r-blackbeard',17],['r-werewolf',24])
cue('God of War · traded blows',s,{...pick(s,'ares',o=>o.targets?.length===2),...pick(s,'robin',o=>!o.skill&&o.victim==='r-blackbeard')},
 {...pick(s,'r-blackbeard',o=>!o.skill&&o.victim==='robin'),...pick(s,'r-werewolf',o=>!o.skill&&o.victim==='ares')})
cue('God of War · no damage dealt or received',s,pick(s,'ares',o=>o.targets?.length===2),{})
s=position(['hades',8],['robin',24,1],['hercules',17,1],['r-blackbeard',25],['r-werewolf',18])
s=cue('Army of the Underworld · graves',s,{},{
 ...pick(s,'r-blackbeard',o=>!o.skill&&o.victim==='robin'),...pick(s,'r-werewolf',o=>!o.skill&&o.victim==='hercules')})
cue('Army of the Underworld · two shades',s,pick(s,'hades',o=>o.hits?.length===2&&o.hits[0].victim!==o.hits[1].victim),{})
fs.writeFileSync(path.join(__dirname,'effect-fixtures.json'),JSON.stringify({version:c.rulesVersion,examples},null,2)+'\n')
