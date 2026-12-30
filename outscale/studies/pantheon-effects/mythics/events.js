import {records} from './records.js'
const mythic=(name,title,cast,trials,next)=>({name,title,cast,trials,next,tier:'Mythic',summon:1660})
export const actors={
  zeus:mythic('Zeus','Chain Lightning',1840,[
    ['chain','Three','The bolt bends through three touching enemies. They lose 3, 2 and 1 hearts.'],
    ['pair','Two','A gap breaks the chain after Hercules and Athena take 3 and 2.'],
    ['single','Isolated','Hercules takes 3. No enemy touches his square, even diagonally.'],
    ['shield','Aegis','Aegis absorbs all 3 on Hercules. The chain still hits Athena and Blackbeard.']
  ]),
  odin:mythic('Odin','Gungnir',1660,[
    ['hold','Stay','Athena and Robin stay in the marked lane. Both fall to the delayed strike.'],
    ['dodge','Dodge','Both targets move sideways. The spear strikes an empty lane.'],
    ['cross','Cross','Robin falls before scoring. Blackbeard enters the lane and takes 3.'],
    ['fallen','Odin falls','David defeats Odin first. His mark remains and both targets still fall.']
  ],2120),
  reaper:mythic('Grim Reaper','Last Hour',1970,[
    ['pierce','Pierce','The scythe bypasses Aegis and reaches past Hercules. Leonidas loses 3.'],
    ['plate','Tin’s armor','Tin’s armor blocks 2. The last point bypasses Aegis. Tin has 2 left.'],
    ['heal','Heal first','Florence heals Leonidas from 3 to 6 first. Last Hour still hits for 3.']
  ]),
  ra:mythic('Ra','Sunrise',2290,[
    ['rise','Rescue','Passive · Ra returns Leonidas to 3 hearts on D4. His planned step is lost.'],
    ['two','Two fall','Passive · Both fall within reach. Ra saves Leonidas, who was closer to scoring.'],
    ['range','Too far','Ra is three squares away. Sunrise only reaches two, so Leonidas stays down.'],
    ['fallen','Ra falls','Ra falls in the same volley. Sunrise cannot rescue Leonidas.']
  ])
}
export const length=s=>s.id==='ra'&&s.phase==='cast'&&['range','fallen'].includes(s.trial)?1580:actors[s.id][s.phase]
export const square=([x,y])=>'ABCDEFG'[x]+(y+1)
export const homeSquare=s=>[0,s.home]
export const atCell=k=>[k%7,Math.floor(k/7)]
export const timing={zeus:1060,odin:866,reaper:957,ra:593,delayed:1240,save:1470}
const crowd=[['mulan',1,0,4],['leonidas',2,1,6],['david',2,4,3],['robin',1,6,3],
  ['athena',5,1,5],['hercules',4,3,7],['blackbeard',6,5,5],['mulan',4,6,4],['robin',6,3,3]]
const hp={zeus:5,odin:6,ra:5,reaper:5}
export function fixture(s){
  const {id,phase,time:t}=s
  if(phase==='summon'){
    const units=crowd.map(([name,x,y,max],i)=>({id:(i>3?'r-':'')+name,name,x,y,foe:i>3,max,hp:max}))
    const caster={id,name:id,x:0,y:s.home,foe:false,hp:hp[id],max:hp[id]}
    if(!s.undo)units.push(caster)
    return {units,caster,hits:[],saved:[],steps:[]}
  }
  const next=phase==='next'
  const source=records[id+'-'+(id==='odin'&&!next?'mark':s.trial)]
  const units=source.units.map(u=>{
    const [x,y]=atCell(u.k)
    return {...u,x,y,name:u.id.replace(/^r-/,''),foe:u.id.startsWith('r-'),start:u.hp,
      hp:t<305?u.hp:u.protected}
  })
  const byId=key=>units.find(u=>u.id===key)
  const caster=byId(id)
  const hits=source.events.map(e=>{
    const unit=byId(e.target)
    const at=e.phase==='odin'?timing.delayed:next?465:timing[id]
    if(t>=at)unit.hp=e.hp
    return {...e,unit,at,from:byId(e.id)}
  })
  const saved=source.saved.map(byId)
  if(t>=timing.save)for(const u of saved)u.hp=u.final
  const steps=source.steps.map(m=>({...m,unit:byId(m.id)}))
  return {caster,units,hits,saved,steps,chain:source.path.map(byId),lane:records['odin-mark'].marks[0].lane}
}
