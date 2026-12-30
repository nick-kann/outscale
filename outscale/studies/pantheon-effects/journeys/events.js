import {records} from './records.js'
const clocks={Common:620,Rare:830,Legendary:1160}
const hero=(tier,name,title,cast,trials)=>({name,tier,title,cast,trials,summon:clocks[tier]})
export const actors={
 alice:hero('Common','Alice','Drink Me',1530,[
  ['miss','Ranged','Alice shrinks for one exchange. Blackbeard’s shot sails over her.'],
  ['near','Close','Leonidas stands next to Alice. His spear still hits her for 2.'],
  ['both','Both','The distant shot misses. Only the adjacent spear costs Alice 2 hearts.']]),
 hook:hero('Common','Captain Hook','Crooked Hook',1640,[
  ['grab','Pull','Hook pulls a diagonal enemy from D3 onto D4, directly in front of him.'],
  ['run','Retreat','Hercules steps to E3 first. The hook brings him back to D4.'],
  ['block','Blocked','David steps onto D4. The occupied landing prevents the pull.']]),
 houdini:hero('Common','Harry Houdini','Escape Act',1540,[
  ['stage','Escape','Houdini escapes to A4 before the shot reaches his old square.'],
  ['left','High','Houdini chooses a different legal home square. The shot misses at D4.'],
  ['shot','Crossfire','Houdini escapes before both attacks. Neither shooter can retarget him.']]),
 einstein:hero('Common','Albert Einstein','Bent Light',1630,[
  ['bend','Bend','Einstein gives Robin +1 range. His arrow bends over Leonidas and hits Hercules four squares away for 2.'],
  ['reach','Range','Robin normally reaches three squares. Einstein extends that to four. Both spend their orders.'],
  ['aegis','Aegis','The arrow clears Leonidas. Aegis still absorbs the hit.']]),
 bunyan:hero('Common','Paul Bunyan','Clear Cut',1480,[
  ['split','Aegis','Three shield raise the swing from 2 to 5. The shield absorbs 3.'],
  ['plain','Bare','Without protection, Hercules takes the base hit of 2.'],
  ['wall','Stacked','Five shield meet the damage cap of 5. Hercules loses no hearts.']]),
 shere:hero('Common','Shere Khan','Ambush',1430,[
  ['leap','Pounce','Hercules has no ally touching his square. Shere Khan pounces for 3 from two away.'],
  ['close','Close','An isolated enemy right beside Shere Khan also takes 3.'],
  ['finish','Finish','The isolated target has 3 hearts left. The ambush takes him down.']]),
 spartacus:hero('Common','Spartacus','Break the Line',1740,[
  ['break','Advance','The hit for 2 drops Hercules. Spartacus enters the opening after movement.'],
  ['stays','Survives','Hercules takes 2 and survives. Spartacus stays on C4.'],
  ['guard','Guard','Aegis absorbs the hit. The defender keeps his square.']]),
 helsing:hero('Common','Van Helsing','Silver Bolt',1580,[
  ['fresh','Healed','Florence heals Hercules for 3 before the bolt hits. The fresh healing raises damage to 4.'],
  ['last','Previous','Hercules healed last round. The bolt still deals 4.'],
  ['normal','Normal','No recent healing. The same clear shot deals 2.']]),
 mermaid:hero('Common','The Little Mermaid','Undertow',1810,[
  ['tide','Two','Leonidas hits for 2. The current then carries him two empty squares back.'],
  ['short','One','Leonidas attacks and rides the shorter current to D4.'],
  ['hold','Hold','Leonidas holds. Without a basic attack, Undertow leaves him on E4.']]),
 bigfoot:hero('Common','Bigfoot','Safe Passage',1560,[
  ['both','Above','Bigfoot brings wounded Mulan one square back with him. She keeps her 2 hearts.'],
  ['below','Below','Mulan starts below Bigfoot. Both retreat one square together.'],
  ['clash','Clash','Hercules contests Mulan’s landing. Neither half of the rescue moves.']]),
 monster:hero('Common','Frankenstein’s Monster','Take the Blow',1560,[
  ['take','Protect','The Monster takes the adjacent ally’s incoming hit for 3. Mulan stays safe.'],
  ['two','Volley','Only the largest direct hit transfers. The Monster takes 3 and Mulan takes 2.'],
  ['heavy','Heavy','The Monster takes Lion’s Blow for Mulan. He has 1 heart left.']]),
 tortoise:hero('Common','The Tortoise','Shell',1580,[
  ['hard','Brace','Shell limits Lion’s Blow to 1 damage. The cracked plate shows the spent charge.'],
  ['pair','Volley','Two direct hits share one limit. The Tortoise loses just 1 heart.'],
  ['quiet','Quiet','No hit comes. The spent shell marker still appears.']]),
 alexander:hero('Rare','Alexander the Great','Companion Charge',1840,[
  ['together','Pair','Mulan starts beside Alexander and steps forward too. She blocks 2 before moving.'],
  ['alone','Solo','Mulan holds. She takes 2 and only Alexander advances.'],
  ['clash','Clash','Mulan blocks 2. Hercules contests her destination, so only Alexander advances.']]),
 beowulf:hero('Rare','Beowulf','Grapple',1490,[
  ['lock','Catch','Both fighters are locked in place. Hercules tried to move and takes 2.'],
  ['fight','Attack','Hercules attacks in place for 3. The grapple deals no damage.'],
  ['wait','Hold','Hercules holds. Both remain locked and neither loses hearts.']]),
 napoleon:hero('Rare','Napoleon Bonaparte','Covering Fire',1770,[
  ['fire','Retreat','Mulan retreats. Both enemies beside her starting square take 2 after movement.'],
  ['one','One','Blackbeard moves clear. Only Hercules is beside the vacated square.'],
  ['side','Sideways','A sideways step is not a retreat. The guns stay silent.']]),
 holmes:hero('Rare','Sherlock Holmes','Deduction',1640,[
  ['right','Attack','Holmes predicts Attack. The nearest ally, Mulan, gets 3 shield and blocks the hit.'],
  ['move','Move','Holmes correctly predicts Move. Mulan receives 3 shield before Hercules moves.'],
  ['wrong','Miss','Holmes predicts Attack. Hercules moves instead and no shield appears.']]),
 nemo:hero('Rare','Captain Nemo','Dive',1870,[
  ['deep','South','Nemo dives under the shot. His reserved square is revealed at round end.'],
  ['up','North','The shot misses the same empty square. Nemo resurfaces two spaces north.'],
  ['area','Broadside','Dive avoids area damage too. The broadside crosses the empty square.']]),
 jekyll:hero('Rare','Dr. Jekyll & Mr. Hyde','Transformation',2110,[
  ['test','Next hit','Jekyll pays 2 hearts. Next round his basic hits for 3 instead of 1.'],
  ['change','Change','The transformation costs 2 hearts and adds 2 basic damage for the rest of this life.'],
  ['edge','Last heart','He starts with 3 hearts. He can pay 2 because he survives the change.']]),
 frost:hero('Rare','Jack Frost','Ice Trail',2180,[
  ['enter','Enemy','Jack steps back. Next round Hercules enters the ice and cannot move the following round.'],
  ['ice','Mark','Jack leaves ice on D4. It waits for the first enemy to enter.'],
  ['ally','Ally','Mulan crosses onto D4 in the next round. The ice stays armed for an enemy.']]),
 perseus:hero('Rare','Perseus','Mirror Shield',1650,[
  ['sleep','Sleep','Perseus reflects Sleep Dust. Sandman risks losing his own next basic attack.'],
  ['bind','Bind','The Mummy’s movement lock turns back on its source.'],
  ['hit','Basic','An ordinary hit is neither a lock nor a cancellation. Perseus loses 3.']]),
 heimdall:hero('Legendary','Heimdall','Bifröst',1670,[
  ['stop','Contest','Heimdall races along his home edge. A shared claim on A3 stops the crossing.'],
  ['near','One','The bridge carries Heimdall one square sideways to A4.'],
  ['open','Two','With no challenger, Heimdall reaches A3 along his home edge.']]),
 merlin:hero('Legendary','Merlin','Foresight',1760,[
  ['blink','Rescue','A basic targets Mulan. Merlin blinks her to D3 before the club lands.'],
  ['special','Signature','Lion’s Blow is a signature. The blink stays dormant and Mulan falls.'],
  ['hold','Hold','Nobody targets Mulan. The vision fades and she keeps her position.']])
}
export const length=s=>actors[s.id][s.phase]
export const square=([x,y])=>'ABCDEFG'[x]+(y+1)
export const homeSquare=s=>[0,s.home]
export const atCell=k=>[k%7,Math.floor(k/7)]
export const impact={alice:834,houdini:957,einstein:1020,bunyan:838,shere:758,spartacus:694,helsing:1015,mermaid:678,monster:883,tortoise:898,alexander:721,beowulf:816,napoleon:1197,holmes:1001,nemo:931,jekyll:1588,perseus:898,merlin:1101}
export const travel={hook:[306,696],bigfoot:[401,1120],alexander:[922,1482],napoleon:[302,787],holmes:[882,1320],nemo:[285,1402],frost:[208,721],heimdall:[416,1198]}
const crowd=[['mulan',2,0,4],['nightingale',2,2,3],['leonidas',2,4,6],['robin',1,6,3],
  ['leonidas',5,1,6],['hercules',4,3,7],['blackbeard',6,5,5],['mulan',4,6,4],['robin',6,3,3]]
export function fixture(s){
  const {id,phase,time:t}=s
  const a=records[id+'-'+(s.trial||actors[id].trials[0][0])]
  if(phase==='summon'){
    const units=crowd.map(([name,x,y,max],i)=>({id:(i>3?'r-':'')+name,name,x,y,foe:i>3,max,hp:max}))
    const hp=a.units.find(u=>u.id===id).max
    const caster={id,name:id,x:0,y:s.home,foe:false,hp,max:hp}
    if(!s.undo)units.push(caster)
    return {units,caster,hits:[],steps:[],gains:[]}
  }
  const b=a.next||a
  const units=a.units.map(u=>{
    const [x,y]=atCell(u.k)
    return {...u,x,y,name:u.id.replace(/^r-/,''),foe:u.id.startsWith('r-'),start:u.hp,final:b.units.find(w=>w.id===u.id).final}
  })
  const find=key=>units.find(u=>u.id===key),caster=find(id)
  const gains=Object.entries(a.heals).map(([key,n])=>{
    const unit=find(key),at=344
    if(t>=at)unit.hp+=n
    return {unit,n,at}
  })
  const hits=b.events.map(e=>{
    const unit=find(e.target),at=impact[id]
    if(t>=at)unit.hp=e.hp
    return {...e,from:find(e.id),unit,at}
  })
  if(id==='jekyll'&&t>=659)caster.hp=a.units.find(u=>u.id===id).final
  const steps=[...a.steps,...(a.next?.steps||[])].map(m=>{
    const [start,end]=m.phase==='escape'?[205,748]:m.phase==='displace'?
      ({hook:[798,1323],spartacus:[1099,1454],mermaid:[928,1499]})[id]:
      id==='frost'&&m.id!==id?[1194,1652]:travel[id]
    return {...m,start,end,unit:find(m.id)}
  })
  return {caster,units,hits,steps,target:find(a.victim),gains,find,orders:a.orders,link:find(a.link),choice:a.choice,
    landing:a.landing,marks:b.marks,changes:b.changes,again:!!a.next,fired:a.fired}
}
