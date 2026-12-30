import {records} from './records.js'
const legend=(name,title,cast,trials,next,note)=>({name,title,cast,trials,next,note,tier:'Legendary',summon:1160})
export const actors={
  poseidon:legend('Poseidon','Breaking Wave',1650,[
    ['crest','Three','All three enemies on E3–E5 slide one square toward home. No hearts lost.'],
    ['block','Blocked','Robin holds F4. Hercules stays put while the other two slide back.'],
    ['across','Across','In a horizontal strip, only Blackbeard has an open square behind him.'],
    ['evade','Dodge','Mulan and Blackbeard step out before the wave. Only Hercules slides back.']
  ]),
  hades:legend('Hades','Shade',2050,[
    ['ally','Ally detour','D4 blocks both teams. Robin steps up to C3. The shade clears after movement.'],
    ['foe','Foe detour','Hercules goes around to E5. D4 opens again after movement.'],
    ['wait','Hold','Both teams hold. The shade still clears after the movement phase.']
  ],1250,'Passive · Leonidas falls. His shade seals D4 for both teams. Choose the next move.'),
  anubis:legend('Anubis','Weigh the Heart',2090,[
    ['leonidas','Leonidas','Round 12 · Leonidas returns at A4 with 3 hearts. He can act next round, charge spent.'],
    ['robin','Robin','Anubis uses his order to return Robin at A2 with 3 hearts and a spent charge.'],
    ['hercules','Hercules','Hercules fills the last slot at A6. He returns with 3 hearts and a spent charge.']
  ]),
  athena:legend('Athena','Aegis',1860,[
    ['break','Break','Hercules strikes for 3. The last point of Aegis absorbs 1. Leonidas loses 2 hearts.'],
    ['absorb','Absorb','The last point stops David’s stone. Leonidas keeps all 6 hearts.'],
    ['wait','Expire','No one attacks. The unused point expires at the end of this round.']
  ],1390,'Blackbeard hits for 2. Leonidas carries 1 of 3 shield points to E4. Choose the next hit.')
}
export const length=s=>actors[s.id][s.phase]
export const square=([x,y])=>'ABCDEFG'[x]+(y+1)
export const homeSquare=s=>[0,s.home]
export const atCell=k=>[k%7,Math.floor(k/7)]
export const timing={give:580,guard:1050,counter:705,fall:610,shade:1140,clear:810,return:1540,expire:1070}
const crowd=[['mulan',1,0,4],['leonidas',2,1,6],['david',2,4,3],['robin',1,6,3],
  ['david',5,1,3],['hercules',4,3,7],['blackbeard',6,5,5],['mulan',4,6,4],['robin',6,3,3]]
const hp={poseidon:6,hades:5,anubis:5,athena:5}
// Only schedule effects. The resolved view owns the values, positions and casualties.
export function fixture(s){
  const {id,phase,time:t}=s
  if(phase==='summon'){
    const units=crowd.map(([name,x,y,max],i)=>({id:(i>3?'r-':'')+name,name,x,y,foe:i>3,max,hp:max}))
    const caster={id,name:id,x:0,y:s.home,foe:false,hp:hp[id],max:hp[id]}
    if(!s.undo)units.push(caster)
    return {units,caster,hits:[],steps:[]}
  }
  const next=phase==='next'
  const key=(!next&&{athena:'give',hades:'fall'}[id])||s.trial
  const source=records[id+'-'+key]
  const units=source.units.map(u=>{
    const [x,y]=atCell(u.k)
    return {...u,x,y,name:u.id.replace(/^r-/,''),foe:u.id.startsWith('r-'),
      armor:next&&t>=timing.expire?u.end:t<timing.give?u.start:u.shield}
  })
  const byId=key=>units.find(u=>u.id===key)
  const hits=source.events.map(e=>{
    const unit=byId(e.target)
    const at=id==='hades'?timing.fall:next?timing.counter:timing.guard
    if(t>=at){
      unit.hp=e.hp
      unit.armor=next&&t>=timing.expire?unit.end:unit.remaining
    }
    return {...e,unit,at,from:byId(e.id)}
  })
  const steps=source.steps.map(m=>{
    const [start,end]=m.phase==='displace'?[815,1210]:id==='athena'?[1270,1700]:[95,530]
    return {...m,start,end,unit:byId(m.id)}
  })
  const returned=byId(source.drop[0]?.id)
  const shade=id==='hades'&&(next?t<timing.clear:t>=timing.shade)?records['hades-fall'].marks[0]:null
  return {caster:byId(id),units,hits,steps,strip:source.strip,returned,shade,guard:byId('leonidas')}
}
