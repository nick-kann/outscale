// One illustrative outcome per signature. Coordinates are local to the little
// stage. No match, targets, hidden information or random numbers are needed.
export function abilityExample(id,roster,legacy=false,pull=true,timed=!legacy){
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
 case 'bunyan':a=enemy(1);guard(a,2,0,1.5);ray(hero,a,'slash');change(a,-2);note(hero,'5 hit');break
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
  a=enemy(3);hit(a,legacy?2:3,'hammer',1.4);note(hero,timed?'+2 R':'Next',1.8)
  ray(a,hero,'hammer',2.7);change(a,-2,2.3);break
 case 'buddha':
  note(hero,timed?'+2 R':'Next',.45);trio().forEach((u,i)=>{
   if(i===1)note(u,'Hold',0,2)
   hit(u,i===1?1:3,'sky',2.05)
  });break
 case 'wukong':
  a=enemy(2);hit(a,3,'slash');b=enemy(3,4,'mulan');b.row=-1
  ally(1,5,id).shade=true;hit(b,2,'sun',1.8,actors.at(-1));break
 case 'hades':
  a=ally(1,3,'robin');a.shade=true;a.appear=.75
  hit(enemy(3),2,'arrow',1.85,a);break
 case 'suntzu':case 'ares':
  for(const u of [enemy(1),enemy(2,6,'leonidas')]){
   note(u,'Mark',.45,1.5)
   if(id==='ares')change(u,-1,1.5)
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
  a=ally(1);b=enemy(2,4,'mulan');guard(a,legacy?2:4,.75,1.7)
  ray(b,a,'slash',1.5);hit(b,1,'sun',2.1,a);break
 case 'lupin':a=enemy(2);guard(a,3,0,1.35);ray(a,hero,'magic');guard(hero,3,1.55);break
 case 'puss':a=enemy(1);guard(a,2,0,1.35);note(a,'−1 ATK');break
 case 'holmes':a=enemy(2);note(a,'Move',.2);move(a,3);guard(ally(1),3,1.8);break
 case 'tinker':a=ally(1);a.bump=1;enemy(3).bump=-1;note(hero,'Next',1.85);guard(a,3,2);break
 case 'mowgli':a=enemy(2);move(a,1);hit(a,2,'slash',1.8);break
 case 'achilles':case 'musashi':
  if(id==='achilles'&&!legacy){a=enemy(2);move(hero,1);hit(a,4);note(a,'Duel',1.95);break}
  a=enemy(1);if(id==='achilles')note(a,'Duel',0,1.2)
  ray(a,hero,'slash',1.2);note(hero,'Block',1.2);hit(a,id==='achilles'?5:3,'slash',2);break
 case 'midas':ray(enemy(1),hero,'slash');note(hero,'+2 ◆',1.55);break
 case 'monster':ally(1);hit(hero,2,'arrow',1.55,enemy(3,4,'apollo'));break
 case 'tortoise':hit(hero,1,'slash',1.55,enemy(1));note(hero,'Max 1',0,1.55);break
 case 'tin':hit(hero,1,'bolt',1.55,enemy(3,5,'zeus'));guard(hero,2,.55,1.55);break
 case 'perseus':
  if(!legacy){a=enemy(3,3,'robin');ray(a,hero,'arrow',1.25);note(hero,'Reflect',1.25);hit(a,2,'arrow',2);break}
  a=enemy(2,4,'sandman');ray(a,hero,'shade',1.25);ray(hero,a,'shade',1.95);note(a,'Zzz',1.95);break
 case 'genie':case 'nightingale':case 'toothfairy':
  a=ally(2,2,'leonidas');if(id==='toothfairy')note(a,'Hold',0,1.55)
  ray(hero,a,'magic');heal(a,{genie:4,nightingale:3,toothfairy:2}[id]);break
 case 'santa':[ally(1,2),ally(2,4,'leonidas'),ally(3,3,'apollo')].forEach((u,i)=>heal(u,1,1.1+i*.38));break
 case 'ra':case 'anubis':
  a=ally(1,0);a.appear=1.35;heal(a,3,1.35);if(id==='anubis')note(hero,'Home',.35);break
 // Steps, carries, displacements and traps.
 case 'hercules':
  if(!legacy){hit(enemy(1,7,'leonidas'),4);hit(enemy(2,5,'mulan'),3,'slash',1.8);break}
  a=enemy(1,6,'leonidas');hit(a,3);move(a,2,'slide',1.62);break
 case 'ahab':a=enemy(3);hit(a,1,'hook');move(a,2,'slide',1.75);break
 case 'hook':case 'piper':
  a=enemy(legacy?2:3);if(legacy&&id==='hook')a.row=-1
  if(!legacy)note(a,'Cancel',1.6)
  ray(hero,a,id==='hook'?'hook':'magic',1.25);move(a,1,'slide',1.35);break
 case 'poseidon':
  a=enemy(!legacy&&pull?2:1)
  if(!legacy)note(hero,pull?'Pull':'Push',.4)
  ray(hero,a,'wave',1.3);move(a,3-a.x,'slide',1.35);break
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
 case 'hermes':a=ally(1);for(const u of [hero,a]){move(u,u.x,'jump');u.move.toRow=2}break
 case 'leonardo':a=ally(3);note(a,'Hold',0,1);move(a,1,'slide');break
 case 'pegasus':a=ally(2,2);move(a,1,'jump');break
 case 'mermaid':a=ally(2);hit(enemy(3),2,'slash',1.15,a);move(a,1,'slide',1.55);break
 case 'gingerbread':move(hero,hero.x);hero.move.toRow=2;break
 case 'nemo':move(hero,hero.x,'blink');hero.move.toRow=2;break
 case 'invisible':move(hero,1,'vanish');break
 case 'heimdall':case 'houdini':
  hero.x=2;move(hero,0,'blink');note(hero,'Home',1.7)
  if(id==='houdini')ray(enemy(3,4,'apollo'),{x:2},'arrow',1.85)
  break
 case 'alice':hero.shrink=true;ray(enemy(3,4,'apollo'),hero,'arrow');note(hero,'Miss',1.55);break
 case 'cheshire':case 'merlin':
  a=id==='merlin'?ally(1):hero;move(a,2,id==='merlin'?'blink':'decoy')
  ray(enemy(3,4,'apollo'),{x:a.x},'arrow',1.85);note(a,'Miss',1.85);break
 case 'cerberus':case 'tesla':case 'frost':
  if(id==='cerberus'&&!legacy){hit(enemy(1),2);hit(enemy(2,5,'mulan'),2,'slash',1.75);break}
  if(id==='frost'){hero.x=1;move(hero,0,'step',.4)}
  a=enemy(2);move(a,1,'step',1.25)
  if(id==='frost')note(a,'Frozen',2.1)
  else hit(a,2,id==='tesla'?'bolt':'slash',2.1)
  break
 case 'napoleon':a=ally(2);move(a,1);hit(enemy(3),2,'shot',2.1);break
 case 'beowulf':case 'mummy':
  a=enemy(1);note(a,'Bound',.8);a.bump=1
  if(id==='beowulf')hit(a,2,'slash',1.9)
  break
 case 'medusa':a=enemy(2);ray(hero,a,'magic');a.stone=true;note(a,'Stone',1.55);break
 case 'sandman':a=enemy(3);ray(hero,a,'shade');note(a,'Zzz',1.55);break
 case 'earhart':case 'einstein':
  a=ally(1,3,'robin');ally(2,6,'leonidas');b=enemy(3)
  if(id==='earhart')note(b,'Spot',.35,1.8)
  else note(a,'+1 RNG',.35)
  hit(b,2,'arrow',1.85,a);break
 case 'odysseus':a=ally(1);a.appear=1.75;note(hero,'Next',1.4);break
 case 'wolf':a=enemy(2);guard(a,2,0,1.55);ray(hero,a,'wave');break
 case 'pigs':case 'snowqueen':break // The built obstacles are the entire effect.
 default:throw Error('Missing ability example for '+id)
 }
 const columns=1+Math.max(1,...actors.map(u=>Math.max(u.x,u.move?.to??0)),id==='snowqueen'?2:0)
 return {id,hero,actors,events,columns,legacy,pull}
}
