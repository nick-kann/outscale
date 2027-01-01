// Build from the viewer's film so seeking never carries highlights backwards.
// The log and paused view keep the original, simultaneous event rows.
function lineUp(ids,caption){
 const sprites=[...new Set(ids)].map(id=>'<img alt="" class="'+(id.startsWith('r-')?'rival':'')+'" src="'+assets[id]+'">')
 return '<div class="lineUp"><div>'+sprites.join('')+'</div>'+caption+'</div>'
}
function defeatLine(s,id){
 // Avoid assigning credit when multiple fighters combined for the knockout.
 const hits=s.events.filter(e=>e.target===id&&e.loss>0)
 const source=hits.find(e=>e.hp===0)?.id
 return eventLine(id,source&&source!==id&&hits.every(e=>e.id===source)?'Fell to '+short(source):'Defeated')
}
function roundHighlights(reel,s){
 let recent=[]
 for(const b of reel){
  if(b.type==='idle')continue
  const {type,data}=b
  let lines=[],at=0,runners=[]
  if(type==='cast')lines=data.map(id=>eventLine(id,actionTitle(id,b.board[id])))
  if(type==='score'){
   lines=data.map(u=>eventLine(u.id,'Reached the far edge'))
   b.hold=400
  }
  if(type==='damage'||type==='delayed'){
   const ids=type==='damage'?data:[...new Set(data.map(h=>h.target))]
   for(const id of ids){
    if(!b.board[id]?.hp){
     // A rescue is shown on its own beat after the hit.
     if(type==='delayed'&&s.saved.includes(id))continue
     lines.push(defeatLine(s,id))
    }else if(type==='damage'&&s.saved.includes(id))lines.push(eventLine(id,'Revived'))
   }
   if(lines.length)b.hold=(b.hold||0)+360
   if(type==='delayed')at=b.contact||0
  }
  if(type==='attack'){
   const blocks=b.impacts.filter(h=>h.before&&!h.loss)
   lines=blocks.map(h=>eventLine(h.id,'Blocked the hit'))
   at=max(0,...blocks.map(h=>h.at))
  }
  if(type==='move'){
   runners=data.moves.filter(m=>!m.clash&&data.to[m.id]&&progressOf(data.to[m.id])===5&&progressOf(b.board[m.id])<5)
   lines=runners.map(m=>eventLine(m.id,'One step from the edge'))
   at=.81*b.duration
  }
  if(['quiet','promotion','outcome','formation'].includes(type))lines=b.lines
  const actors=type==='move'?data.moves.map(m=>m.id):type==='attack'||type==='drop'?data.map(u=>u.id):b.due||[]
  b.preview=recent.length?recent.map(h=>h.row):[lineUp(actors,b.name)]
  // A score replaces the approach to the edge. Retire warnings for fallen runners.
  if(type==='score')recent=[]
  const board=type==='move'?data.to:b.board
  recent=recent.filter(h=>!h.runner||board[h.runner]?.hp&&progressOf(board[h.runner])===5)
  const fresh=lines.map((row,i)=>({row,runner:runners[i]?.id}))
  recent=[...fresh,...recent].slice(0,2)
  b.highlights=recent.length?recent.map(h=>h.row):[lineUp(actors,b.name)]
  b.highlightAt=at
 }
}
function filmStory(b){
 const stage=scene.preMelee?stageNames[b.stage]||(b.stage===4?'Outcome':'Opening'):(beat+1)+' / '+film.length
 if(paused||['idle','promotion','outcome','formation'].includes(b.type))story(b.name,paused?b.lines.concat(b.details||[]):b.lines,stage)
 else story('Highlights',elapsed<b.highlightAt&&!abridge.matches?b.preview:b.highlights,stage)
}

// Keep the result to three rows. Group simultaneous losses by side and keep
// individual events and carry-over warnings available in the battle log.
function roundSummary(s,over){
 const fallen=[...new Set([...s.fallen,...s.delayed.filter(id=>s.after[id]?.hp===0)])]
 const lines=[]
 function bySide(ids,action){
  for(const rival of [false,true]){
   const group=ids.filter(id=>id.startsWith('r-')===rival)
   if(!group.length)continue
   if(group.length===1)lines.push(action==='Defeated'?defeatLine(s,group[0]):eventLine(group[0],action))
   else{
    const side=rival?'rival':''
    const sprites=group.map(id=>'<img alt="'+short(id)+'" class="'+side+'" src="'+assets[id]+'">')
    lines.push('<div class="event"><div class="company">'+sprites.join('')+'</div><strong class="'+side+'">'+group.length+(rival?' rivals':' allies')+'</strong><span>'+action+'</span></div>')
   }
  }
 }
 bySide(s.crossings.map(u=>u.id),'Reached the far edge')
 const reminders=[]
 if(inAscension())for(const e of s.events){
  if(e.phase==='promotion')reminders.push(eventLine(e.id,rankName[e.rank]+' · '+rankNumber[e.rank]))
  if(e.phase==='xp')reminders.push(eventLine(e.id,'+'+e.gain+' XP · '+e.xp+'/3'))
 }
 if(!over){
  for(const u of units(s.final))if(progressOf(u)===5)reminders.push(eventLine(u.id,'One step from the edge'))
  reminders.push(...roundWarnings(s))
 }
 for(const id of s.saved)if(!fallen.includes(id))reminders.push(eventLine(id,'Revived'))
 if(lines.length+fallen.length+reminders.length<=3)lines.push(...fallen.map(id=>defeatLine(s,id)))
 else bySide(fallen,'Defeated')
 lines.push(...reminders)
 if(!lines.length){
  for(const u of s.drops)lines.push(eventLine(u.id,'Joined the battle'))
  for(const m of s.steps)if(m.clash)lines.push(eventLine(m.id,'Move blocked'))
  if(!lines.length){
   for(const u of [0,1].map(seat=>mine(s.final,seat).sort((a,b)=>progressOf(b)-progressOf(a))[0]).filter(Boolean)){
    lines.push(eventLine(u.id,(6-progressOf(u))+' steps from the edge'))
   }
  }
 }
 return lines.length?lines.slice(0,3):['<p>Neither side advanced.</p>']
}
function roundWarnings(s){
 const lines=[]
 for(const m of s.marks)if(!['grave','highway','coffin'].includes(m.kind))lines.push(eventLine(m.id||uid('odin',m.foe),
  m.kind==='sentence'?'Death Sentence · '+short(m.target)+' −'+m.amount+' after Move':m.due!=null?returnWarning(m,state.round+1):m.lane!=null?'Gungnir hits row '+(m.lane+1)+' next round':m.kind==='palm'?'Palm next round · Hold for 1 instead of 3':skillTitle(m.id)+(m.k!=null?' · '+label(m.k):'')))
 for(const h of s.horses)lines.push(eventLine(uid('odysseus',h.foe),'Horse · '+label(h.k)))
 for(const [id,o] of Object.entries(s.orders))if(o.kind==='vanish'&&s.final[id])lines.push(eventLine(id,'Revealed at '+label(s.final[id].k)))
 return lines
}
