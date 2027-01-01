// One illustrative outcome per signature. Coordinates are local to the little
// stage. No match, targets, hidden information or random numbers are needed.
export function abilityExample(id,roster,legacy=false,pull=true,timed=!legacy,movesFirst=timed,rank=null){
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
 // Rank zero is an ordinary recruit under the captain rules. Omitting rank
 // keeps all Beta and historical examples, including old timings, intact.
 const awake=rank>=3,high=rank===4
 const refresh=()=>note(hero,'Ready',2.75)
 const burst=(units,n,kind,at)=>units.forEach(u=>hit(u,n,kind,at))
 function ascension(){
  hero.hp+=high?4:rank>=2?2:0
  switch(id){
  case 'reaper':
   if(high){
    // Three stored souls. A teammate steps in on the following round.
    a=enemy(1);b=enemy(3,7,'leonidas')
    note(hero,'3 souls',0,.85);ray(hero,a,'sentence',1.12)
    note(a,'8',1.12,2.48);note(hero,'Next',1.45,2.48)
    move(b,2,'step',1.55);burst([a,b],4,'reap',2.48)
   }else{
    hero.hp--;a=enemy(2,2);b=ally(1)
    hit(a,2,'slash',.82,b);ray(a,hero,'soul',1.8)
    if(awake)heal(hero,1,1.8)
    note(hero,'+1 ATK',awake?2.65:1.8)
   }
   break
  case 'wukong':{
   // The real body was chosen on the right. Only it attacks.
   hero.x=1
   const left=ally(0,hero.hp,id),real=ally(2,hero.hp,id)
   for(const u of [left,real])u.split=.8
   for(const u of [hero,left,real])if(awake)guard(u,high?2:1,.9)
   a=enemy(3)
   note(real,'Real',1.45);note(hero,'Next',1.35,2.1)
   // An adjacent ranged basic loses 1, then adds +2 per surviving fake.
   hit(a,awake?7:6,'staff',2.25,real)
   hero.pop=left.pop=2.26
   break
  }
  case 'zeus':{
   field(4,2);row(hero,1)
   const chain=[row(enemy(1),1),row(ally(2),1),row(enemy(3,7,'leonidas'),1),enemy(3,5,'athena')]
   if(high)chain.push(enemy(2,4,'apollo'))
   let from=hero,n=4
   chain.forEach((u,i)=>{
    const at=1+i*.4
    ray(from,u,'bolt',at)
    if(u.foe)change(u,-n--,at)
    else note(u,'Via',at-.48,at+.54)
    from=u
   })
   break
  }
  case 'odin':
   field(3,2,[[0,1],[1,1],[2,1],...(high?[[1,0]]:[])])
   row(hero,1);a=row(enemy(1),1);b=row(enemy(2,6,'leonidas'),1)
   hit(a,3,'spear',1.18);guard(b,2,.72);note(hero,'Next',1.65)
   burst(high?[a,b,enemy(1,5,'mulan')]:[a,b],2,'rune',2.45)
   break
  case 'ra':
   for(const u of [ally(1,0),...(high?[ally(2,0,'leonidas')]:[])]){
    u.appear=1.6;ray(hero,u,'sunrise',1.6);heal(u,3,1.6)
   }
   break
  case 'buddha':
   field(4,2);row(hero,1);note(hero,'+2 R',.45)
   a=row(enemy(2),1);b=row(enemy(3,6,'leonidas'),1)
   note(a,'Hold',.35,2.14)
   burst([a,b],1,'palm',2.14);hit(enemy(1,5,'mulan'),3,'palm',2.14)
   break
  case 'ahab':
   a=enemy(3);ray(hero,a,'hook',1.05);move(a,2,'slide',1.05)
   change(a,-1,1.87);hit(a,1,'slash',2.42);break
  case 'alexander':case 'bigfoot':{
   const back=id==='bigfoot',x=+back
   field(2,2);hero.x=x;a=row(ally(x,back?2:7,'leonidas'),1)
   move(hero,1-x,'step',1.1);move(a,1-x,'step',1.1)
   if(back){
    if(awake)guard(a,1,.35)
    heal(a,2,.78);heal(a,high?2:1,2.36)
   }else{
    guard(a,2,.55);if(awake)guard(hero,2,.55)
    if(high)note(hero,'Next',2.45)
   }
   break
  }
  case 'david':case 'robin':
   a=enemy(3,id==='david'?7:4)
   if(id==='david'){note(a,'5 ◆',0,1.5);if(high)refresh()}
   hit(a,3,id==='david'?'rock':'arrow');break
  case 'earhart':
   a=ally(1,3,'robin');enemy(2,6,'leonidas');b=enemy(3,3)
   note(b,'Spot',.35,1.8);hit(b,3,'arrow',1.85,a);if(high)refresh();break
  case 'einstein':
   field(4,2,[[1,1],[2,1],[3,1]])
   a=row(ally(0,5,'nemo'),1);row(enemy(2,6,'leonidas'),1);b=row(enemy(3),1)
   note(a,'+1 RNG',.3,1.36);hit(b,2,'shot',1.87,a)
   if(awake)guard(a,1,.45)
   if(high)refresh()
   break
  case 'frost':
   // Ordinary step leaves the highway. On the next turn a teammate rides it.
   field(high?4:3,2);hero.x=1;row(hero,1);vertical(hero,0,'step',.45)
   a=row(ally(0),1);move(a,2,'skate',1.63)
   guard(hero,2,1.24);note(hero,'Next',1.55,2.3);guard(a,2,2.34)
   if(high){b=enemy(3);hit(b,3,'ice',2.52);note(b,'Frozen',3.18)}
   break
  case 'leonardo':
   field(3,2);row(hero,1);a=ally(0,3,'robin');b=enemy(2)
   guard(a,2,.5);hit(b,high?3:2,'arrow',1.45,a);vertical(a,1,'slide',1.53)
   hero.x=1
   if(high)refresh()
   break
  case 'leonidas':
   field(2,2);row(hero,1);a=ally(0);guard(a,5,1);guard(hero,4,1)
   hit(row(enemy(1),1),2);break
  case 'lupin':
   a=enemy(2);guard(a,3,0,.78);ray(a,hero,'steal',1.42)
   guard(hero,3,1.42);hit(a,1,'slash',1.96);break
  case 'mermaid':
   a=ally(1,2,'leonidas');b=ally(awake?3:2,1)
   guard(hero,1,.3)
   for(const u of [a,b]){ray(hero,u,'song',1.4);heal(u,2,1.4)}
   break
  case 'monster':
   hero.x=1;a=ally(2);b=enemy(3,5,'ares')
   if(awake)guard(hero,1,.2,1.31)
   ray(b,a,'intercept',.95);note(a,'Safe',.95)
   hit(hero,awake?2:3,'redirect',1.4,a)
   ray({x:0},hero,'graft',2.35);note(hero,'4 ATK',high?2.8:2.35)
   if(high)heal(hero,2,2.06)
   break
  case 'mowgli':
   field(3,2,[[0,0]]);row(hero,1);a=ally(0);guard(a,2,.65)
   note(a,'Guard',.65,1.56);b=row(enemy(2),1);hit(b,awake?3:2,'arrow',2.15)
   if(high)hit(b,2,'bite',2.65)
   note(hero,'Next',1.43)
   break
  case 'napoleon':
   a=ally(2);guard(a,1,.55);move(a,1);hit(enemy(3),2,'shot',2.13)
   if(high)refresh()
   break
  case 'nightingale':
   a=ally(1,2,'leonidas');guard(hero,1,.55);heal(a,3,1.45)
   if(awake)guard(a,1,1.45)
   if(high)refresh()
   break
  case 'tin':
   hero.x=1;a=ally(0,2);guard(a,awake?2:1,.5)
   hit(hero,1,'bolt',1.6,enemy(3,5,'zeus'));note(hero,'−2 hit',.5,1.6);break
  case 'tinker':
   a=ally(1);a.bump=1;enemy(3).bump=-1
   guard(a,awake?2:1,.42,2);note(hero,'Next',1.96)
   guard(a,high?5:3,2);break
  case 'toothfairy':
   a=ally(2,2,'leonidas');note(a,'Hold',0,1.55)
   ray(hero,a,'magic');heal(a,2);guard(a,awake?3:2,1.55);break
  case 'wolf':
   for(const u of [enemy(2),enemy(3,5,'mulan')]){
    guard(u,2,0,1.3);hit(u,high?3:1,'wind',1.65)
   }
   break
  case 'apollo':
   field(3,3)
   if(high){
    hero.x=1;row(hero,1)
    burst([enemy(0),enemy(2,5,'mulan'),row(enemy(0,7,'leonidas'),2),row(enemy(2,5,'athena'),2)],3,'sun',1.6)
   }else{
    row(hero,2);row(ally(1),1);hit(enemy(2),4,'sun')
   }
   break
  case 'genie':
   a=ally(2,2,'leonidas');ray(hero,a,'magic');heal(a,4);if(high)guard(a,2,.75);break
  case 'hades':
   field(3,2);row(hero,1)
   for(const y of [0,1]){
    a=row(ally(1,3,y?'robin':'david'),y);a.shade=true;a.appear=.85
    b=row(enemy(2,6,y?'hercules':'leonidas'),y)
    if(high)guard(b,2,.3)
    hit(b,high?3:2,'shade',1.8,a)
   }
   break
  case 'loki':
   for(const u of [enemy(1),enemy(2,6,'leonidas')]){
    move(u,3-u.x,u.x===1?'jump':'slide')
    note(u,'−1 ATK',1.65,high?2.38:Infinity)
    if(high)hit(u,2,'shade',2.38)
   }
   break
  case 'michael':{
   field(2,2);row(hero,1);a=ally(0,3);b=row(enemy(1,4,'apollo'),1)
   const total=high?8:awake?6:5
   guard(a,total,.55,1.52);guard(a,total-2,1.52)
   ray(b,a,'arrow',1.52);hit(b,1,'sun',2.1)
   break
  }
  case 'poseidon':
   field(3,3,[[1,0],[1,1],[1,2]]);row(hero,2)
   a=enemy(1);b=row(enemy(1,5,'mulan'),2)
   note(hero,pull?'Pull':'Push',.4)
   if(pull)vertical(a,1,'slide',1.22)
   else{move(a,2,'slide',1.22);row(ally(2),2)}
   ray(hero,a,'wave',1.2);ray(hero,b,'wave',1.2)
   if(high)change(a,-2,2.04)
   change(b,high?-4:-2,2.04);break
  case 'santa':
   field(2,3);row(hero,1)
   for(const [y,u] of [ally(1,2),ally(1,4,'leonidas'),ally(1,1,'apollo')].entries()){
    row(u,y);const at=1.14+y*.28
    ray(hero,u,'gift',at);heal(u,2,at);if(high)guard(u,3,at)
    if(awake||y===1)heal(u,1,2.5)
   }
   break
  case 'achilles':
   hero.x=1;a=enemy(2,6,'leonidas');b=enemy(0,5,'mulan');b.reverse=true
   ray(a,hero,'slash',1.04);note(hero,'Block',1.04,2.26)
   note(b,'Heel',1.53);hit(hero,hero.hp,'heel',2.26,b);break
  case 'baba':
   a=ally(1,2);note(a,'Hold',0,.8);guard(a,3,.8)
   move(a,0,'slide');move(hero,1,'jump')
   if(awake)heal(a,2,2.2)
   if(high)guard(hero,3,1.65)
   break
  case 'dracula':
   hero.hp=2;a=enemy(1);hit(a,2,'bite',.85);heal(hero,2,1.12)
   hit(hero,hero.hp+2,'slash',1.77,a);note(a,'Next',2.1);heal(hero,3,2.9);break
  case 'genghis':
   a=enemy(1);ally(2).reverse=true;hit(a,5);break
  case 'odysseus':
   a=ally(1);a.appear=1.76;note(hero,'−2 ◆',.35,1.4);note(hero,'Next',1.4);break
  case 'peter':
   field(3,2);row(hero,1);a=ally(0);enemy(1);move(a,2,'jump')
   if(high)guard(a,3,1.64)
   if(awake){guard(hero,1,2.56);guard(a,1,2.56);note(hero,'Next',2.56)}
   break
  case 'witch':
   if(high){field(3,2);row(hero,1)}
   for(const y of high?[0,1]:[0]){
    row(enemy(1,6,y?'hercules':'leonidas'),y)
    hit(row(enemy(2,5,y?'athena':'mulan'),y),3,'monkey')
   }
   break
  // Higher ranks also change outcomes of several otherwise familiar casts.
  case 'hercules':
   a=enemy(1,7,'leonidas');b=enemy(2,5,'mulan')
   if(high)guard(a,2,0)
   hit(a,high?5:4);hit(b,high?4:3,'slash',1.8);break
  case 'thor':
   field(3,2,[[1,1],[2,1]]);row(hero,1);a=row(enemy(2),1)
   hit(a,high?5:3,'hammer',1.3);hit(enemy(2,5,'mulan'),1,'splash',1.3,a)
   note(hero,'+2 R',1.75);ray(a,hero,'hammer',2.68);change(a,-2,2.28)
   break
  case 'hook':case 'piper':
   a=enemy(3);note(a,'Cancel',1.1,2.05)
   ray(hero,a,id==='hook'?'hook':'song',1.1);move(a,1,'slide',1.16)
   if(awake)change(a,-2,2.05)
   if(high&&id==='piper')refresh()
   break
  case 'holmes':
   a=enemy(2);note(a,'Move',.2);move(a,3);guard(ally(1),3,1.78)
   if(awake)hit(a,high?3:2,'magic',1.87)
   break
  case 'aladdin':case 'hannibal':
   if(awake)guard(hero,id==='aladdin'?2:1,.35)
   if(high){if(id==='aladdin')ally(1);refresh()}else enemy(1)
   move(hero,2,'jump');break
  case 'gilgamesh':
   guard(hero,awake?5:3);hit(enemy(2),3,'sun');hit(enemy(3,5,'athena'),2,'sun',1.8);break
  case 'pegasus':
   field(2,2,[[0,0]]);row(hero,1);a=row(ally(1,2),1)
   move(a,0,'jump');a.move.toRow=0;if(high)heal(a,3,1.68);break
  case 'hermes':
   field(2,3);a=ally(1);vertical(hero,2,'jump');vertical(a,2,'jump')
   if(high){guard(a,2,1.68);guard(hero,2,1.68)}
   break
  case 'beowulf':
   a=enemy(1);note(a,'Bound',.8);a.bump=1
   if(awake)guard(hero,1,.32)
   if(high)hit(a,2,'slash',1.26)
   hit(a,2,'slash',1.9);break
  case 'medusa':
   a=enemy(high?3:2);ray(hero,a,'magic');a.stone=true;note(a,'Stone',1.55);break
  case 'cyclops':
   ally(1);hit(enemy(2),3,'rock');if(high)hit(enemy(3,5,'mulan'),2,'splash',1.7);break
  case 'suntzu':
   for(const u of [enemy(1),enemy(2,6,'leonidas')]){
    note(u,'Mark',.45,1.54);hit(u,2,'sky',1.96)
   }
   if(high)hit(enemy(3,5,'mulan'),2,'sky',2.17)
   break
  case 'tesla':
   if(!high)return false
   field(4,3,[[1,0],[0,1],[2,1],[1,2]])
   hero.x=1;row(hero,1);a=row(enemy(3),1);move(a,2,'step',1.25)
   hit(a,2,'bolt',2.1);break
  case 'snowqueen':
   field(high?4:3,1,[[1,0],[2,0]])
   if(high)note(enemy(3),'Frozen',2)
   break
  case 'minotaur':
   if(!high)return false
   field(4,2);row(hero,1);move(hero,2)
   hit(enemy(2,5,'mulan'),2,'slash',1.78);hit(row(enemy(3),1),4,'slash',1.86);break
  case 'heimdall':
   hero.x=2;move(hero,0,'blink');note(hero,'Home',1.7)
   if(high)hit(enemy(1),3,'sky',1.74)
   break
  case 'gingerbread':case 'nemo':
   field(1,3);vertical(hero,2,id==='nemo'?'blink':'step')
   if(awake)guard(hero,2,id==='nemo'?2.1:.55)
   break
  case 'invisible':
   move(hero,1,'vanish');if(awake)guard(hero,2,2.15);break
  case 'jekyll':
   if(!high)change(hero,-2,1)
   note(hero,'+2 ATK',1.72);break
  case 'puss':
   a=enemy(1);guard(a,2,0,1.35);note(a,'−1 ATK')
   if(awake)guard(hero,2,.4)
   break
  case 'musashi':
   a=enemy(1);if(awake)guard(hero,2,.45)
   ray(a,hero,'slash',1.2);note(hero,'Block',1.2);hit(a,3,'slash',2);break
  case 'alice':
   hero.shrink=true;a=enemy(3,4,'apollo')
   if(high){b=ally(1);ray(a,b,'arrow');note(b,'Miss',1.55)}
   else{ray(a,hero,'arrow');note(hero,'Miss',1.55)}
   break
  case 'athena':
   guard(ally(1),4,1,2);a=ally(2,6,'leonidas');guard(a,3,1,2);guard(a,2,2);note(hero,'Next',2)
   if(awake)guard(hero,1,.5,2)
   break
  case 'merlin':
   a=ally(1);move(a,2,'blink');ray(enemy(3,4,'apollo'),{x:1},'arrow',1.85);note(a,'Miss',1.85)
   if(awake)guard(a,1,.45)
   if(high)refresh()
   break
  default:return false
  }
  return true
 }
 if(rank===null||!ascension())switch(id){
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
 return {id,hero,actors,events,columns,grid,legacy,pull,rank}
}
