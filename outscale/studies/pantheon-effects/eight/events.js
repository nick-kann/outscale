import {records} from './records.js'
const common=(name,title,cast,trials)=>({name,title,cast,trials,tier:'Common',summon:620})
const rare=(name,title,cast,trials)=>({name,title,cast,trials,tier:'Rare',summon:830})
export const actors={
  leonidas:common('Leonidas','Shield Wall',1580,[
    ['strike','Strike','Leonidas gets 3 shield, adjacent allies get 2 each. His spear hits Hercules for 2.'],
    ['hold','Brace','Leonidas skips the optional strike. All three hits land on the wall.'],
    ['breach','Breach','Lion’s Blow hits for 5. The wall absorbs 3 and Leonidas loses 2 hearts.']
  ]),
  mulan:common('Mulan','Flank',1190,[
    ['slip','Slip past','Mulan steps diagonally forward to D3 and slips past Hercules.'],
    ['clash','Clash','Both fighters choose D3. They stay on their starting squares.'],
    ['score','Score','Mulan reaches the far edge at G5. Her diagonal step wins the duel.']
  ]),
  robin:common('Robin Hood','Thread the Needle',1430,[
    ['guard','Guard','Robin shoots over Leonidas to hit wounded Hercules for 3 from three squares away.'],
    ['heal','Heal first','Florence heals Hercules to full after lock. The arrow still hits for 3.'],
    ['shield','Aegis','Athena’s 3 shield points absorb the arrow. Hercules keeps his 4 hearts.']
  ]),
  nightingale:common('Florence Nightingale','Field Dressing',1490,[
    ['rescue','Rescue','Florence heals Leonidas from 1 to 4 before Blackbeard hits for 2.'],
    ['cap','At cap','Leonidas only needs 1 heart to reach his maximum of 6.'],
    ['cover','Reach','Florence reaches past Mulan to heal a wounded ally two squares away for 3.']
  ]),
  cerberus:rare('Cerberus','Three Heads',1640,[
    ['pack','Three','After movement, all three guarded squares hold enemies. Each takes 2.'],
    ['leave','Escape','Hercules steps out. Cerberus bites only the two newcomers for 2 each.'],
    ['empty','Miss','Hercules leaves and nobody steps in. All three jaws close on empty air.']
  ]),
  cyclops:rare('Cyclops','Boulder',1810,[
    ['over','Over','The rock clears Blackbeard and hits Hercules exactly two squares away for 3.'],
    ['side','Sideways','Cyclops throws straight down the file. The middle fighter is safe.'],
    ['shield','Aegis','Aegis absorbs 3. The boulder shatters without costing Hercules a heart.']
  ]),
  midas:rare('King Midas','Golden Touch',1740,[
    ['gold','Convert','Hercules’ basic attack becomes 2 energy for Midas’s team. Nobody takes damage.'],
    ['cap','At cap','The attack is canceled. Only 1 energy fits before the team reaches 9.'],
    ['skill','Signature','Lion’s Blow is a signature. It still hits for 5 and gives no energy.']
  ]),
  cheshire:rare('Cheshire Cat','Only a Grin',1650,[
    ['grin','Decoy','The grin takes Blackbeard’s shot. The cat steps sideways to C3.'],
    ['two','Two hits','The decoy catches the first shot. David’s stone costs the cat 1 heart.'],
    ['clash','Clash','The decoy works, but Hercules also claims C3. Both fighters stay put.'],
    ['area','Area','Broadside covers the whole line. The decoy cannot stop its 2 damage.']
  ])
}
export const length=s=>actors[s.id][s.phase]
export const square=([x,y])=>'ABCDEFG'[x]+(y+1)
export const homeSquare=s=>[0,s.home]
export const atCell=k=>[k%7,Math.floor(k/7)]
export const impact={leonidas:842,robin:980,nightingale:1120,cerberus:1090,cyclops:1320,midas:940,cheshire:806}
export const aid={nightingale:716,robin:391,cyclops:440,leonidas:414}
const crowd=[['david',1,0,3],['athena',2,1,5],['hercules',2,4,7],['blackbeard',1,6,5],
  ['leonidas',5,1,6],['hercules',4,3,7],['blackbeard',6,5,5],['mulan',4,6,4],['robin',6,3,3]]
const hp={leonidas:6,mulan:4,robin:3,nightingale:3,cerberus:6,cyclops:5,midas:5,cheshire:3}
// The referee supplies loss, HP and steps. This adapter only controls playback.
export function fixture(s){
  const {id,phase,time:t}=s
  if(phase==='summon'){
    const units=crowd.map(([name,x,y,max],i)=>({id:(i>3?'r-':'')+name,name,x,y,foe:i>3,max,hp:max}))
    const caster={id,name:id,x:0,y:s.home,foe:false,hp:hp[id],max:hp[id]}
    if(!s.undo)units.push(caster)
    return {units,caster,hits:[],steps:[]}
  }
  const a=records[id+'-'+(s.trial||actors[id].trials[0][0])]
  const units=a.units.map(u=>{
    const [x,y]=atCell(u.k)
    return {...u,x,y,name:u.id.replace(/^r-/,''),foe:u.id.startsWith('r-'),start:u.hp,
      hp:t>=aid[id]?u.protected:u.hp}
  })
  const byId=key=>units.find(u=>u.id===key)
  const caster=byId(id)
  const hits=a.events.map(e=>{
    const unit=byId(e.target)
    if(t>=impact[id])unit.hp=e.hp
    return {...e,from:byId(e.id),unit,at:impact[id]}
  })
  const [start,end]=id==='cheshire'?[951,1381]:id==='mulan'?[221,684]:[167,612]
  const steps=a.steps.map(m=>({...m,start,end,unit:byId(m.id)}))
  const wall=units.filter(u=>id==='leonidas'&&!u.foe&&(u.shield||hits.some(h=>h.unit===u&&h.loss<h.amount)))
  return {caster,units,hits,steps,wall,target:byId(a.victim),fooled:byId(a.fooled),score:a.score,energy:a.energy}
}
