// Simulated public playback events. Side zero marches along A → G.
// Times locate review cels only. The host referee owns real hit events.
export const actors={
  medusa:{name:'Medusa',tier:'Rare',title:'Petrification',summon:830,cast:1580},
  thor:{name:'Thor',tier:'Legendary',title:'Returning Hammer',summon:1160,cast:1590,next:1510},
  tesla:{name:'Nikola Tesla',tier:'Rare',title:'Static Trap',summon:830,cast:1280,next:1550},
  wukong:{name:'Sun Wukong',tier:'Mythic',title:'Monkey Army',summon:1660,cast:1810},
}
const hp={medusa:4,thor:6,tesla:3,wukong:6,athena:5,blackbeard:5,leonidas:6,robin:3,zeus:5,mulan:4,hercules:7}
export const length=s=>s.phase==='thaw'?780:actors[s.id][s.phase]
export const square=([x,y])=>'ABCDEFG'[x]+(y+1)
export const homeSquare=s=>[0,s.home]
export function fixture(s){
  const {id,phase,trial,time:t}=s
  const summon=phase==='summon',next=phase==='next'
  const units=[],hits=[],statues=[]
  const add=(name,x,y,foe=false)=>{
    const unit={name,x,y,foe,hp:hp[name],loss:0}
    units.push(unit)
    return unit
  }
  const caster=add(id,...(summon?homeSquare(s):[id==='wukong'?3:2,3]))
  add('mulan',1,0)
  add('leonidas',2,1)
  add('robin',1,6)
  const ally=add('zeus',id==='tesla'&&!summon?3:1,4)
  const foe=(name,x,y)=>add(name,x,y,true)
  const hit=(unit,amount,at,kind)=>{
    hits.push({unit,amount,at,kind})
    if(t>=at)unit.loss+=amount
  }
  const view={caster,units,hits,statues}
  if(summon){
    foe('hercules',4,3);foe('athena',5,1);foe('blackbeard',6,5)
    foe('mulan',4,6);foe('robin',6,3)
    if(s.undo)units.splice(0,1)
  }else if(id==='medusa'){
    const far=foe(trial==='mirror'?'medusa':'athena',4,3)
    const guard=foe('hercules',trial==='guard'?3:5,trial==='guard'?3:1)
    foe('robin',6,0);foe('blackbeard',5,5);foe('leonidas',6,3)
    if(trial==='cover')view.cover=[3,3]
    else statues.push(trial==='guard'?guard:far)
    if(trial==='mirror')statues.push(caster)
  }else if(id==='thor'){
    const near=foe('hercules',4,3),end=foe('athena',5,3)
    const upper=foe('blackbeard',3,2)
    foe('mulan',5,1);foe('robin',5,6)
    view.hammer=[5,3]
    if(!next){
      hit(near,2,862,'out');hit(end,2,1030,'out')
    }else{
      near.loss=end.loss=2
      if(trial==='fallen'){
        units.splice(0,1)
        view.dispel=true
      }else{
        // On F4 → C3 the E4/D3 corner is crossed exactly. D4 and E3
        // are merely touched, while the starting square F4 is included.
        if(trial==='move'){
          view.move={unit:caster,to:[2,2]}
          hit(upper,2,1040,'back')
        }
        hit(end,2,635,'back');hit(near,2,820,'back')
      }
    }
  }else if(id==='tesla'){
    const runner=foe('hercules',4,3)
    foe('athena',5,1);foe('blackbeard',6,4);foe('mulan',4,6);foe('robin',6,2)
    view.trap=[3,3]
    if(next&&trial==='enter'){
      view.move={unit:runner,to:view.trap}
      hit(runner,2,680,'trap')
    }
    if(next&&trial==='ally')view.move={unit:ally,to:view.trap}
    if(next&&trial==='blocked')view.blocked=[runner,ally]
  }else{
    const top=foe('athena',5,2)
    const mid=foe('hercules',5,3)
    const bottom=foe('blackbeard',5,trial==='flank'?5:4)
    foe('mulan',3,2)
    foe('robin',6,0)
    hit(top,2,883,'clone')
    if(trial!=='flank')hit(bottom,2,883,'clone')
    if(trial==='cover')view.cover=[4,3]
    if(trial!=='cover'&&trial!=='clones')hit(mid,3,883,'staff')
  }
  return view
}
