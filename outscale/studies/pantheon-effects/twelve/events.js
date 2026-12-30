import {records} from './records.js'
const clocks={Common:620,Rare:830,Legendary:1160}
const hero=(tier,name,title,cast,trials)=>({name,tier,title,cast,trials,summon:clocks[tier]})
export const actors={
  david:hero('Common','David','Giant Slayer',1280,[
    ['over','Reach','David slings a stone past Leonidas. It hits Hercules for 3 from three squares away.'],
    ['shield','Aegis','Athena protects Hercules before the hit. Aegis absorbs all 3.'],
    ['finish','Finish','Hercules costs 5 energy and has 3 hearts left. The stone drops him.']
  ]),
  blackbeard:hero('Common','Blackbeard','Broadside',1520,[
    ['line','Three','A single broadside hits all three enemies in line for 2 each.'],
    ['gap','Gap','Hercules stands off the line. David and Leonidas each lose 2.'],
    ['down','Down','Blackbeard fires down the file. Even the third enemy takes 2.']
  ]),
  tin:hero('Common','Tin Woodman','Riveted Plate',1420,[
    ['volley','Volley','Passive · A ranged hit triggers the plate. It blocks 2 of the 5 damage this round.'],
    ['near','Melee','Hercules hits from an adjacent square for 3. The plate stays ready.'],
    ['spent','Spent','Tin used his plate earlier. Blackbeard’s shot costs him 2 hearts.']
  ]),
  ahab:hero('Common','Captain Ahab','Harpoon',1830,[
    ['drag','Reel in','Ahab hits the first enemy four squares away for 1, then pulls him to E4.'],
    ['step','Retreat','Hercules takes 1 and steps back to G4. The rope pulls him back to F4.'],
    ['block','Blocked','Blackbeard steps onto E4. Hercules loses 1 but the pull fails.']
  ]),
  werewolf:hero('Rare','Werewolf','Blood Hunt',1680,[
    ['feed','Hunt','Passive · David falls to the basic hit. Werewolf survives and heals 2.'],
    ['full','Full','Werewolf is at full health. The takedown still spends his charge.'],
    ['fallen','Trade','David and Werewolf fall in the same exchange. Blood Hunt cannot heal Werewolf.']
  ]),
  joan:hero('Rare','Joan of Arc','Rally',1690,[
    ['line','Defend','Rally blocks 2 on Leonidas ahead of Joan and 1 on Mulan behind her.'],
    ['rear','Rear','Mulan’s shield stops David’s stone. Only wounded allies within two squares qualify.'],
    ['safe','No hits','Leonidas gets 2 shield. Mulan and Robin get 1 each. Unused shields expire.']
  ]),
  minotaur:hero('Rare','Minotaur','Bull Rush',1420,[
    ['rush','Charge','Minotaur charges to D4 and deals 3 to the first enemy on E4.'],
    ['near','Adjacent','Hercules is already adjacent. Minotaur deals 3 without changing squares.'],
    ['run','Open','Two clear squares let Minotaur charge to E4 without hitting anyone.']
  ]),
  pegasus:hero('Rare','Pegasus','Air Lift',1790,[
    ['lift','Above','Pegasus lifts wounded Mulan from two squares away and sets her down on C3.'],
    ['other','Below','Mulan lands beside Pegasus on C5 with the same 2 hearts.'],
    ['block','Blocked','Hercules moves into C3 first. Mulan stays on E4.']
  ]),
  hercules:hero('Legendary','Hercules','Lion’s Blow',1610,[
    ['smash','Strike','Hercules hits adjacent Leonidas for 5. He has 1 heart left.'],
    ['wall','Brace','Shield Wall absorbs 3 of the blow. Leonidas loses 2 hearts.'],
    ['finish','Finish','Leonidas has 4 hearts left. The five-point blow knocks him out.']
  ]),
  apollo:hero('Legendary','Apollo','Sunshaft',1690,[
    ['long','Four','The arrow travels four clear diagonal steps from B6 to F2 and deals 3.'],
    ['short','Two','A clear two-step diagonal reaches Hercules on D4 for 3.'],
    ['shield','Aegis','The shot reaches F2. Athena’s shield absorbs all 3.']
  ]),
  ares:hero('Legendary','Ares','Battle Frenzy',1600,[
    ['surround','Four','Ares is surrounded. Every enemy sharing an edge takes 2.'],
    ['pair','Pair','Two enemies are enough to trigger the bonus. Both lose 2 hearts.'],
    ['one','One','Only Hercules shares an edge with Ares. He takes 1.']
  ]),
  loki:hero('Legendary','Loki','Switch Places',1840,[
    ['swap','Swap','Hercules and David stay side by side. Loki swaps their positions.'],
    ['move','Both move','Both step toward home. They remain adjacent and swap their new squares.'],
    ['split','Split','David moves away before the spell resolves. The pair stays apart.']
  ])
}
export const length=s=>actors[s.id][s.phase]
export const square=([x,y])=>'ABCDEFG'[x]+(y+1)
export const homeSquare=s=>[0,s.home]
export const atCell=k=>[k%7,Math.floor(k/7)]
export const impact={david:752,blackbeard:867,tin:790,ahab:723,werewolf:590,joan:1080,minotaur:737,hercules:891,apollo:1042,ares:885}
export const healing=1170
const crowd=[['mulan',1,0,4],['athena',2,1,5],['leonidas',2,4,6],['robin',1,6,3],
  ['leonidas',5,1,6],['hercules',4,3,7],['blackbeard',6,5,5],['mulan',4,6,4],['robin',6,3,3]]
const hp={david:3,blackbeard:5,tin:7,ahab:4,werewolf:5,joan:5,minotaur:6,pegasus:4,hercules:7,apollo:4,ares:6,loki:4}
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
    return {...u,x,y,name:u.id.replace(/^r-/,''),foe:u.id.startsWith('r-'),start:u.hp}
  })
  const find=key=>units.find(u=>u.id===key)
  const hits=a.events.map(e=>{
    const unit=find(e.target)
    if(t>=impact[id])unit.hp=e.hp
    return {...e,from:find(e.id),unit,at:impact[id]}
  })
  const caster=find(id)
  if(t>=healing&&a.heals[id])caster.hp=caster.final
  const steps=a.steps.map(m=>{
    const [start,end]=m.phase==='displace'?
      ({loki:[849,1459],ahab:[1236,1588],pegasus:[607,1420]})[id]:
      id==='ahab'?[814,1183]:id==='minotaur'?[258,737]:[102,514]
    return {...m,start,end,unit:find(m.id)}
  })
  return {caster,units,hits,steps,target:find(a.victim),other:find(a.other),fired:a.fired,
    heal:a.heals[id]||0,landing:a.landing,group:(a.group||[]).map(find),line:a.line}
}
