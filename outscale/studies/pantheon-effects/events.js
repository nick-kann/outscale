// Fixtures only. Do not derive combat outcomes from the presentation clock.
export const lineup=[
  ['robin',1,5,3],['leonidas',2,1,6],['mulan',1,0,4],
  ['buddha',1,3,8],['invisible',3,3,4],
  ['athena',5,1,5],['blackbeard',6,3,5],['hercules',4,4,7],
  ['zeus',6,5,5],['wukong',4,6,6]
]
export const arrivals=['arrival','lotus']
export const hero=clip=>clip==='arrival'||clip==='vanish'?'invisible':'buddha'
export const forecast=(holds,id)=>holds.has(id)?1:3

// The opponent's stream has no destination, abort reason, RNG seed or motion
// entity before roundEnd. In production this projection belongs on the server.
export function invisibleEvent(phase,trial,finalSquare){
  const start=[3,3]
  const damage=trial==='area'?2:0
  switch(phase){
    case 'reveal':return {phase,cell:start,damage:0}
    case 'attacks':return {phase,directMiss:trial==='shot',damage}
    case 'movement':return {phase,damage}
    case 'roundEnd':return {phase,cell:trial==='block'?start:finalSquare,damage,blocked:trial==='block'}
    default:throw Error('Unknown phase')
  }
}
export function sample({clip,time,trial,holds,home},destination=[3,2]){
  const vanishing=clip==='vanish'
  const palm=['cast','resolve','cancel'].includes(clip)
  const striking=clip==='resolve'
  const contact=striking&&time>=1320
  const warning=palm&&!contact&&clip!=='cancel'
  const event=vanishing?invisibleEvent(time<805?'reveal':time<1480?'attacks':time<1830?'movement':'roundEnd',trial,destination):null
  const units=[]
  lineup.forEach(([id,col,row,hp],i)=>{
    const enemy=i>=5
    if(vanishing&&id==='athena'){col=4;row=2}
    const summon=arrivals.includes(clip)&&hero(clip)===id
    if(summon){col=0;row=home}
    if(id==='buddha'&&clip==='cancel')return
    let loss=0
    if(id==='invisible'&&event){
      if(!event.cell)return
      ;[col,row]=event.cell
      loss=event.damage
    }
    const hit=enemy&&palm?forecast(holds,id):0
    if(contact)loss=hit
    // One unbraced enemy demonstrates movement before the delayed hit.
    const moving=striking&&id==='zeus'&&!holds.has(id)
    if(moving&&time>=450)col--
    units.push({id,col,row,enemy,summon,hp,loss,moving,expected:warning?hit:0})
  })
  return {units,event,contact,warning}
}
