// One illustrative outcome per signature. Coordinates are local to the little
// stage. No match, targets, hidden information or random numbers are needed.
export function abilityExample(id,roster,legacy=false,pull=true,timed=!legacy,movesFirst=timed){
 const actors=[],events=[]
 function actor(type,x,foe,hp=roster[type][2]){
  const unit={type,x,foe,hp}
  actors.push(unit)
  return unit
 }
 const hero=actor(id,0,false)
 const ally=(x,hp,type='mulan')=>actor(type,x,false,hp)
 const enemy=(x,hp,type='hercules')=>actor(type,x,true,hp)
 const note=(unit,label,at=1.35,end=Infinity)=>events.push({unit,label,at,end})
 const move=(unit,to,kind='step',at=.85)=>{unit.move={to,kind,at}}
 const ray=(from,unit,kind,at=1.55)=>events.push({unit,from,kind,at})
 const change=(unit,hp,at=1.55)=>events.push({unit,hp,at})
 const hit=(unit,n,kind='slash',at=1.55,from=hero)=>{
  ray(from,unit,kind,at)
  change(unit,-n,at)
 }
 const heal=(unit,n,at=1.55)=>change(unit,n,at)
 const guard=(unit,n,at=1.25,end=Infinity)=>events.push({unit,shield:n,at,end})
 const trio=()=>[enemy(1),enemy(2,6,'leonidas'),enemy(3,4,'mulan')]
 // Multi-row examples use board coordinates. A move may change either axis.
 let grid
 const field=(columns,rows,marked=[])=>{grid={columns,rows,marked}}
 const row=(unit,y)=>{unit.row=y;return unit}
 const vertical=(unit,y,kind='step',at)=>{
  move(unit,unit.x,kind,at)
  unit.move.toRow=y
 }
 let a,b
 switch(id){
 // Projectiles, damage conditions and follow-up hits.
 case 'robin':hit(enemy(3,4),3,'arrow');break
 case 'apollo':hero.row=1;a=enemy(3);a.row=-1;hit(a,3,'sun');break
 case 'david':a=enemy(3);note(a,'5 ◆',0,1.5);hit(a,3,'rock');break
 case 'cyclops':ally(1);hit(enemy(2),3,'rock');break
 case 'reaper':a=enemy(3,3);guard(a,2,0,1.5);hit(a,3,'shade');break
 case 'helsing':a=enemy(3,4);heal(a,2,.35);hit(a,4,'arrow',1.85);break
 case 'billy':a=enemy(2,2,'apollo');note(a,'Aim',0,1.25);hit(a,2,'shot',1.25);break
 case 'witch':enemy(1,6,'leonidas');hit(enemy(3),2,'shade');break
 case 'shere':hit(enemy(2),3,'slash');break
 case 'genghis':a=enemy(1);ally(2).reverse=true;hit(a,4);break
 case 'gilgamesh':guard(hero,legacy?1:3);hit(enemy(2),3,'sun');if(!legacy)hit(enemy(3,5,'athena'),2,'sun',1.8);break
 case 'bunyan':a=enemy(1);guard(a,2,0,1.5);ray(hero,a,'slash');change(a,-2);note(hero,'4 hit');break
 case 'zorro':a=enemy(1);hit(a,1);note(a,'−2 skill',2.2);break
 case 'zeus':
  a=hero
  trio().forEach((u,i)=>{hit(u,(legacy?3:4)-i,'bolt',1.2+i*.48,a);a=u})
  break
 case 'blackbeard':trio().forEach((u,i)=>hit(u,2,'shot',1.25+i*.28));break
 case 'odin':
  a=enemy(2);hit(a,legacy?2:3,'arrow',1.3);note(hero,'Next',1.85)
  hit(a,timed?2:3,'sky',2.55);break
 case 'thor':
  field(3,2,[[1,1],[2,1]])
  row(hero,1);a=row(enemy(2),1)
  hit(a,legacy?2:3,'hammer',1.4)
  if(!legacy)hit(enemy(2,5,'mulan'),1,'splash',1.4,a)
  note(hero,timed?'+2 R':'Next',1.8)
  ray(a,hero,'hammer',2.7);change(a,-2,2.15);break
 case 'buddha':
  note(hero,timed?'+2 R':'Next',.45);trio().forEach((u,i)=>{
   if(i===1)note(u,'Hold',0,2)
   hit(u,i===1?1:3,'sky',2.05)
  });break
 case 'wukong':
  field(3,3)
  row(hero,1)
  hit(row(enemy(2),1),3,'staff',1.65)
  for(const y of [0,2]){
   const clone=row(ally(0,undefined,id),y)
   clone.clone=true
   hit(row(enemy(2,undefined,y?'mulan':'leonidas'),y),2,'staff',1.65,clone)
  }
  break
 case 'hades':
  a=ally(1,3,'robin');a.shade=true;a.appear=.75
  hit(enemy(3),2,'arrow',1.85,a);break
 case 'ares':
  a=enemy(1,5,'mulan');b=ally(2,7,'leonidas')
  note(a,'Mark',.3,2.15)
  hit(b,2,'slash',1.35,a)
  hit(a,2,'sun',2.35);break
 case 'suntzu':
  for(const u of [enemy(1),enemy(2,6,'leonidas')]){
   note(u,'Mark',.45,1.5)
   hit(u,2,'sky',2.2)
  }
  break
 case 'dracula':hero.hp-=2;hit(enemy(1),2);heal(hero,2,1.95);break
 case 'jekyll':change(hero,-2,1);note(hero,'+2 ATK',1.95);break
 case 'werewolf':hero.hp-=2;hit(enemy(1,2),2);heal(hero,2,2.1);break
 // Shields, defense and recovery.
 case 'leonidas':hero.x=1;guard(ally(0),legacy?2:4);guard(hero,legacy?3:4);hit(enemy(2),2);break
 case 'athena':guard(ally(1),legacy?3:4,1,2);a=ally(2,6,'leonidas');if(!legacy)guard(a,3,1,2);guard(a,2,2);note(hero,'Next',2);break
 case 'joan':hero.x=1;guard(ally(0,2),legacy?1:2);guard(ally(2,3,'leonidas'),legacy?2:4);break
 case 'arthur':hero.x=1;guard(ally(0),legacy?1:3);guard(ally(2,6,'leonidas'),legacy?1:3);break
 case 'michael':
  field(2,2)
  row(hero,1);a=ally(0);b=row(enemy(1,4,'apollo'),1)
  guard(a,legacy?2:4,.45,1.5)
  if(!legacy)guard(a,2,1.5)
  ray(b,a,'arrow',1.5);hit(b,1,'sun',2.25);break
 case 'lupin':a=enemy(2);guard(a,3,0,1.35);ray(a,hero,'magic');guard(hero,3,1.55);break
 case 'puss':a=enemy(1);guard(a,2,0,1.35);note(a,'−1 ATK');break
 case 'holmes':a=enemy(2);note(a,'Move',.2);move(a,3);guard(ally(1),3,1.8);break
 case 'tinker':a=ally(1);a.bump=1;enemy(3).bump=-1;note(hero,'Next',1.85);guard(a,3,2);break
 case 'mowgli':
  field(2,2,[[0,0]])
  row(hero,1);a=enemy(1);move(a,0);hit(a,2,'slash',1.85);break
 case 'achilles':case 'musashi':
  if(id==='achilles'&&!legacy){a=enemy(2);move(hero,1);hit(a,4);note(a,'Duel',1.95);break}
  a=enemy(1);if(id==='achilles')note(a,'Duel',0,1.2)
  ray(a,hero,'slash',1.2);note(hero,'Block',1.2);hit(a,id==='achilles'?5:3,'slash',2);break
 case 'midas':ray(enemy(1),hero,'slash');note(hero,'+2 ◆',1.55);break
 case 'monster':
  a=ally(1);b=enemy(3,4,'apollo')
  note(a,'Target',.2,1.45);ray(b,a,'intercept',1.45)
  note(a,'Safe',1.45);note(hero,'Guard',.8,2)
  hit(hero,2,'redirect',2,a);break
 case 'tortoise':hit(hero,1,'slash',1.55,enemy(1));note(hero,'Max 1',0,1.55);break
 case 'tin':hit(hero,1,'bolt',1.55,enemy(3,5,'zeus'));guard(hero,2,.55,1.55);break
 case 'perseus':
  if(!legacy){a=enemy(3,3,'robin');ray(a,hero,'arrow',1.25);note(hero,'Reflect',1.25);hit(a,2,'arrow',2);break}
  a=enemy(2,4,'sandman');ray(a,hero,'shade',1.25);ray(hero,a,'shade',1.95);note(a,'Zzz',1.95);break
 case 'genie':case 'nightingale':case 'toothfairy':
  a=ally(2,2,'leonidas');if(id==='toothfairy')note(a,'Hold',0,1.55)
  ray(hero,a,'magic');heal(a,{genie:4,nightingale:3,toothfairy:2}[id]);break
 case 'santa':{
  field(2,3);row(hero,1)
  const wounded=[ally(1,2),ally(1,4,'leonidas'),ally(1,3,'apollo')]
  wounded.forEach((u,i)=>heal(row(u,i),1,1.1+i*.38))
  break
 }
 case 'ra':case 'anubis':
  a=ally(1,0);a.appear=1.35;heal(a,3,1.35);if(id==='anubis')note(hero,'Home',.35);break
 // Steps, carries, displacements and traps.
 case 'hercules':
  if(!legacy){hit(enemy(1,7,'leonidas'),4);hit(enemy(2,5,'mulan'),3,'slash',1.8);break}
  a=enemy(1,6,'leonidas');hit(a,3);move(a,2,'slide',1.62);break
 case 'ahab':a=enemy(3);move(a,2,'slide',movesFirst ? .85:1.75);hit(a,1,'hook');break
 case 'hook':case 'piper':
  a=enemy(legacy?2:3);if(legacy&&id==='hook')a.row=-1
  if(!legacy)note(a,'Cancel',1.6)
  ray(hero,a,id==='hook'?'hook':'magic',1.25);move(a,1,'slide',1.35);break
 case 'poseidon':{
  const inward=!legacy&&pull,x=inward?2:1
  field(3,3,[[x,0],[x,1],[x,2]])
  row(hero,2)
  a=enemy(x);b=row(enemy(x,5,'mulan'),2)
  if(!legacy)note(hero,pull?'Pull':'Push',.4)
  ray(hero,a,'wave',1.3);ray(hero,b,'wave',1.3)
  if(inward)vertical(a,1,'slide',1.35)
  else move(a,2,'slide',1.35)
  move(b,inward?1:2,'slide',1.35);break
 }
 case 'aladdin':case 'hannibal':enemy(1);move(hero,2,'jump');break
 case 'peter':hero.x=1;move(ally(0),2,'jump');break
 case 'bigfoot':hero.x=1;hero.row=-1;a=ally(1,2);a.row=1;move(hero,0);move(a,0);break
 case 'alexander':hero.row=-1;a=ally(0);a.row=1;move(hero,1);move(a,1);guard(a,2,1.7);break
 case 'minotaur':move(hero,legacy?1:2);hit(enemy(legacy?2:3),legacy?3:4,'slash',1.8);break
 case 'mulan':
  if(!legacy){move(hero,1);hit(enemy(2),3,'slash',1.8);break}
  hero.row=1;move(hero,1,'diagonal');break
 case 'horseman':a=enemy(2,5);move(a,3);hit(a,3,'shade',2.1);break
 case 'spartacus':hit(enemy(1,2),2);move(hero,1,'step',2);break
 case 'baba':a=ally(1);move(a,0,'slide');move(hero,1,'jump');guard(a,1,1.7);break
 case 'loki':move(enemy(1),2,'jump');move(enemy(2,6,'leonidas'),1,'slide');break
 case 'hermes':
  field(2,3)
  vertical(hero,2,'jump');vertical(ally(1),2,'jump');break
 case 'leonardo':
  field(2,3)
  hero.x=1;row(hero,2);a=ally(0);note(a,'Hold',.1,1.2);vertical(a,2,'slide',1.2);break
 case 'pegasus':
  field(2,2,[[0,0]])
  row(hero,1);a=row(ally(1,2),1)
  move(a,0,'jump');a.move.toRow=0;break
 case 'mermaid':a=ally(2,undefined,movesFirst?'robin':'mulan');move(a,1,'slide',movesFirst ? .85:1.55);hit(enemy(3),2,movesFirst?'arrow':'slash',movesFirst?1.8:1.15,a);break
 case 'gingerbread':case 'nemo':
  field(1,3);vertical(hero,2,id==='nemo'?'blink':'step');break
 case 'invisible':move(hero,1,'vanish');break
 case 'heimdall':case 'houdini':
  hero.x=2;move(hero,0,'blink');note(hero,'Home',1.7)
  if(id==='houdini')ray(enemy(3,4,'apollo'),{x:2},'arrow',1.85)
  break
 case 'alice':hero.shrink=true;ray(enemy(3,4,'apollo'),hero,'arrow');note(hero,'Miss',1.55);break
 case 'cheshire':
  field(3,2)
  vertical(hero,1,'decoy')
  ray(enemy(2,4,'apollo'),{x:0},'arrow',1.85);note(hero,'Miss',1.85);break
 case 'merlin':
  a=ally(1);move(a,2,'blink')
  ray(enemy(3,4,'apollo'),{x:a.x},'arrow',1.85);note(a,'Miss',1.85);break
 case 'cerberus':{
  const depth=legacy?1:2
  field(depth+1,3,[1,2].slice(0,depth).flatMap(x=>[[x,0],[x,1],[x,2]]))
  row(hero,1)
  hit(enemy(1),2,'slash',1.6)
  hit(row(enemy(depth,5,'mulan'),2),2,'slash',1.6);break
 }
 case 'tesla':case 'frost':
  if(id==='frost'){hero.x=1;move(hero,0,'step',.4)}
  a=enemy(2);move(a,1,'step',1.25)
  if(id==='frost')note(a,'Frozen',2.1)
  else hit(a,2,'bolt',2.1)
  break
 case 'napoleon':a=ally(2);move(a,1);hit(enemy(3),2,'shot',2.1);break
 case 'beowulf':case 'mummy':
  a=enemy(1);note(a,'Bound',.8);a.bump=1
  if(id==='beowulf')hit(a,2,'slash',1.9)
  break
 case 'medusa':a=enemy(2);ray(hero,a,'magic');a.stone=true;note(a,'Stone',1.55);break
 case 'sandman':a=enemy(3);ray(hero,a,'shade');note(a,'Zzz',1.55);break
 case 'earhart':
  a=ally(1,3,'robin');enemy(2,6,'leonidas');b=enemy(3)
  note(b,'Spot',.35,1.8);hit(b,2,'arrow',1.85,a);break
 case 'einstein':
  field(4,2,[[1,1],[2,1],[3,1]])
  a=row(ally(0,5,'nemo'),1);b=row(enemy(3),1)
  note(a,'+1 RNG',.35,1.35);hit(b,2,'shot',1.85,a);break
 case 'odysseus':a=ally(1);a.appear=1.75;note(hero,'Next',1.4);break
 case 'wolf':a=enemy(2);guard(a,2,0,1.55);ray(hero,a,'wave');break
 case 'pigs':case 'snowqueen':break // The built obstacles are the entire effect.
 default:throw Error('Missing ability example for '+id)
 }
 const columns=grid?.columns??1+Math.max(1,...actors.map(u=>Math.max(u.x,u.move?.to??0)),id==='snowqueen'?2:0)
 return {id,hero,actors,events,columns,grid,legacy,pull}
}
