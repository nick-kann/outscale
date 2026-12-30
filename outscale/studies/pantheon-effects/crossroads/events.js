import {records} from './records.js'
const clocks={Common:620,Rare:830,Legendary:1160}
const hero=(tier,name,title,cast,trials)=>({name,tier,title,cast,trials,summon:clocks[tier]})
export const actors={
  aladdin:hero('Common','Aladdin','Magic Carpet',1510,[
    ['guard','Enemy','Aladdin vaults over Hercules on D4. The carpet lands on E4, short of the goal.'],
    ['friend','Ally','Leonidas holds D4. Aladdin can fly over a teammate just as easily.'],
    ['clash','Clash','Blackbeard claims E4 too. Both return to their starting squares.']
  ]),
  gingerbread:hero('Common','Gingerbread Man','Catch Me',1280,[
    ['far','Two','The rival sees both open squares while Catch Me is ready. He runs two squares to C3.'],
    ['near','One','The same two options are visible. This time he stops short at C2.'],
    ['clash','Clash','Hercules also steps toward C3. Neither fighter gets the square.']
  ]),
  billy:hero('Common','Billy the Kid','Quick Draw',1460,[
    ['quick','Draw','Billy hits for 2 before Blackbeard can fire his basic attack. The knockout cancels it.'],
    ['duel','Trade','Blackbeard survives the first shot and returns fire for 2.'],
    ['wait','Hold','Blackbeard holds. With no basic attack to interrupt, Billy keeps his gun down.']
  ]),
  zorro:hero('Common','Zorro','Disarming Slash',1610,[
    ['break','Disarm','Zorro cuts Hercules for 1. Lion’s Blow loses 2 damage and hits Zorro for 3.'],
    ['basic','Basic','Hercules takes 1. His basic attack keeps its full 3 damage.'],
    ['quiet','Hold','Hercules holds. The cut still costs him 1 heart.']
  ]),
  horseman:hero('Rare','Headless Horseman','Pursuit',1780,[
    ['flee','Retreat','The wounded Hercules leaves E4. Pursuit follows him to F4 and hits for 3 after movement.'],
    ['hold','Stay','Hercules stays on E4. The mark burns out without a hit.'],
    ['clash','Clash','Robin contests F4. Hercules ends where he started, so Pursuit misses.']
  ]),
  musashi:hero('Rare','Miyamoto Musashi','Two Swords',1600,[
    ['parry','Counter','Musashi faces one adjacent enemy. He parries the basic attack and strikes back for 3.'],
    ['special','Signature','Lion’s Blow gets through the parry. Musashi takes 5 and falls.'],
    ['hold','Hold','Hercules holds. Musashi has no basic attack to turn back.']
  ]),
  suntzu:hero('Rare','Sun Tzu','Divide',1810,[
    ['pair','Pair','The marked enemies stay together through movement. Both take 2.'],
    ['diagonal','Diagonal','David moves to F5. The pair still touch diagonally, so both take 2.'],
    ['split','Split','David steps to E6. The pair break contact before Divide can hit.']
  ]),
  genghis:hero('Rare','Genghis Khan','Encircle',1490,[
    ['flank','Flank','Leonidas stands directly opposite Genghis Khan. Their trapped enemy takes 4.'],
    ['alone','Alone','The opposite square is empty. Hercules loses just 1 heart.'],
    ['guard','Aegis','The flank is complete. Aegis absorbs 3 of the 4 damage.']
  ]),
  genie:hero('Legendary','The Genie','Three Wishes',2010,[
    ['life','Life','One wish per duel. Life restores 4 to Leonidas before Hercules hits him for 3.'],
    ['power','Power','Power adds 2 to Leonidas’s basic attack this round. Hercules loses 4.'],
    ['free','Freedom','Leonidas steps to C4. Freedom then sends him one square up from there to C3.'],
    ['clash','Blocked','Blackbeard claims D3 during movement. Freedom cannot send Leonidas there.']
  ]),
  hermes:hero('Legendary','Hermes','Winged Sandals',1430,[
    ['dash','Three','Hermes flies three squares sideways to C3 beside Mulan.'],
    ['short','One','Hermes takes the shorter route to C5 beside Robin.'],
    ['clash','Clash','Hercules contests C3. Both stay on their original squares.']
  ]),
  michael:hero('Legendary','Archangel Michael','Guardian Wings',1910,[
    ['guard','Guard','The wings shield Mulan for 2. David’s hit is absorbed. Both enemies beside Michael lose 1.'],
    ['heavy','Heavy','Mulan takes 1 through the wings. Michael strikes both his adjacent enemies for 1 each.'],
    ['safe','Safe','Mulan gets 2 shield. Nobody attacks her, so the wings never strike back.']
  ]),
  santa:hero('Legendary','Santa Claus','Special Delivery',1890,[
    ['three','Three','Three wounded allies in different lanes each regain 1 heart.'],
    ['two','Two','Santa picks Mulan and Robin. Only the two recipients gain a heart.'],
    ['one','One','A single parcel goes to Mulan. She regains 1 heart.']
  ])
}
export const length=s=>actors[s.id][s.phase]
export const square=([x,y])=>'ABCDEFG'[x]+(y+1)
export const homeSquare=s=>[0,s.home]
export const atCell=k=>[k%7,Math.floor(k/7)]
const hp={aladdin:3,gingerbread:3,billy:3,zorro:4,horseman:5,musashi:5,suntzu:5,genghis:4,genie:5,hermes:4,michael:5,santa:5}
const crowd=[['mulan',2,0,4],['nightingale',2,2,3],['leonidas',2,4,6],['robin',1,6,3],
  ['leonidas',5,1,6],['hercules',4,3,7],['blackbeard',6,5,5],['mulan',4,6,4],['robin',6,3,3]]
export const impact={billy:582,zorro:860,horseman:1196,musashi:913,suntzu:1220,genghis:825,genie:1340,michael:885}
export const healing=751
export const travel={aladdin:[300,1070],gingerbread:[291,862],horseman:[450,865],suntzu:[504,919],genie:[443,817],hermes:[319,984]}
export function fixture(s){
  const {id,phase,time:t}=s
  if(phase==='summon'){
    const units=crowd.map(([name,x,y,max],i)=>({id:(i>3?'r-':'')+name,name,x,y,foe:i>3,max,hp:max}))
    const caster={id,name:id,x:0,y:s.home,foe:false,hp:hp[id],max:hp[id]}
    if(!s.undo)units.push(caster)
    return {units,caster,hits:[],steps:[],gains:[]}
  }
  const a=records[id+'-'+(s.trial||actors[id].trials[0][0])]
  const units=a.units.map(u=>{
    const [x,y]=atCell(u.k)
    return {...u,x,y,name:u.id.replace(/^r-/,''),foe:u.id.startsWith('r-'),start:u.hp}
  })
  const find=key=>units.find(u=>u.id===key)
  const caster=find(id)
  const gains=Object.entries(a.heals).map(([key,n],i)=>{
    const unit=find(key),at=id==='santa'?984+148*i:healing
    if(t>=at)unit.hp+=n
    return {unit,n,at}
  })
  const hits=a.events.map(e=>{
    const unit=find(e.target)
    const at=id==='billy'&&e.phase!=='quick'?908:id==='michael'&&e.id===id?1309:impact[id]
    if(t>=at)unit.hp=e.hp
    return {...e,from:find(e.id),unit,at}
  })
  const steps=a.steps.map(m=>{
    const [start,end]=m.phase==='displace'?[955,1505]:travel[id]
    return {...m,start,end,unit:find(m.id)}
  })
  return {caster,units,hits,steps,target:find(a.victim),other:find(a.other),fired:a.fired,gains,
    landing:a.landing,choice:a.choice,reply:a.reply,hints:a.hints,group:(a.group||[]).map(find)}
}
