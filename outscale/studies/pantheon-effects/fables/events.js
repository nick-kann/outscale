// Only playback clocks and labels. The board supplies the results in records.js.
import {catalog,hp,records} from './records.js'
const reviews={
  earhart:[1550,'Spotted|Robin fires over Leonidas. The spotted Hercules loses 2.','Guarded|A shield absorbs 1 of Robin’s 2 damage.','Interrupted|Medusa petrifies Earhart. Robin loses the shot through Leonidas.'],
  hannibal:[1320,'Over rival|Hannibal clears Tin and lands on D2.','Over ally|Mulan gives Hannibal a running start. Both keep their health.','Contested|Hercules also claims D2. Neither fighter lands there.'],
  leonardo:[1650,'Two rows|Mulan holds. The pulley draws her from D2 to D4.','One row|A shorter pull brings Mulan to D3.','Occupied|Hercules steps onto D4 first. The rope goes slack.'],
  lupin:[1540,'Steal 3|Lupin steals 3 shield and spends it all blocking the club.','Steal 1|Only 1 shield is available. Lupin takes 2.','No shield|There is nothing to steal. The full hit defeats Lupin.'],
  mowgli:[1640,'Protect|The pack guards Mulan on C3 and absorbs both points.','Ambush|Leonidas enters the guarded square and takes 2 after moving.','Other side|Mowgli guards C5. Leonidas steps onto C3 safely.'],
  mummy:[1480,'Retreat|Hercules tries to leave. The wraps pull taut and he stays on D4.','Sidestep|The step to D3 would break adjacency. The binding holds.','Fight|Hercules can still swing his club. The Mummy loses 3.'],
  pigs:[1360,'Build|C4 blocks shots in both directions for two rounds.','Break in|Hercules enters C4. The bricks crumble under his feet.','Expire|The shelter reaches the end of its second round and collapses.'],
  piper:[1770,'Pull|The tune draws Hercules from E3 to E4, one step toward D4.','After step|Hercules steps to E4. The tune now pulls him left to D4.','Blocked|Tin blocks E4. The Piper keeps his original target and nobody moves.'],
  puss:[1480,'Disarm|Hercules loses 2 shield. His basic hits for 2 instead of 3.','No shield|The pleading eyes still cut 1 from the basic attack.','Hold|Hercules loses all 3 shield. He has no basic attack to weaken.'],
  sandman:[1590,'Cancel hit|Blackbeard’s basic fizzles and uses up the sleep.','Linger|Blackbeard holds. Sleep remains until damage or his next basic.','Wake|Robin’s arrow costs Blackbeard 2 hearts and wakes him.'],
  tinker:[1570,'Collision|Both steps fail. Mulan carries 3 shield into next round.','Clear step|Mulan reaches D4. No collision means no shield.','Hold|Mulan holds position. The dust settles without granting shield.'],
  toothfairy:[1470,'Heal 2|Mulan lost hearts last round. Holding restores 2.','Near full|Mulan only needs 1 heart to reach full health.','Hit again|Mulan heals 2 before Leonidas lands a hit for 2.'],
  wolf:[1420,'Clear lane|The gust breaks cover and strips two shields. F4 is out of reach.','Shields|The gust strips D4 and E4. The shield at F4 stays.','Cover|The gust blows apart the brick shelter at C4.'],
  achilles:[1650,'Mark|Achilles challenges Hercules. The mark lasts through planning.','Trade hits|Next round both choose basics. Achilles blocks the club and hits for 5.','One way|Only Achilles attacks next round. His basic deals the usual 3.'],
  arthur:[1630,'Four allies|Each ally beside Arthur gains 3 shield. Mulan blocks both points.','Three|Each ally gains 2 shield, enough to protect Mulan.','Two|Two allies touch Arthur. Each gains 1 shield and Mulan loses 1 heart.'],
  baba:[1880,'Swap|The walking hut trades Baba Yaga’s square with Mulan’s. Mulan gains 1 shield.','Across|The hut steps sideways to C3 as Mulan takes C4.','Under fire|Mulan blocks 1, loses 1 and swaps with Baba Yaga after the hit.'],
  dracula:[1660,'Drain 2|The bite takes 2 hearts from Hercules and restores 2 to Dracula.','Guarded|A shield stops half the bite. Only 1 heart returns.','Blocked|The shield absorbs both points. Dracula heals nothing.'],
  gilgamesh:[1540,'Nearest|Alone in his lane, Gilgamesh gains 1 shield and hits Hercules for 3. Tin is safe.','Adjacent|Hercules is one square away. The strike stops at him.','Blocked|The enemy shield absorbs 3. Gilgamesh still gains 1 shield.'],
  odysseus:[1590,'Conceal|The wooden horse occupies D4 and the fifth slot. Its passenger stays hidden.','Next round|At the next planning phase, the passenger emerges ready to act.','Contested|Both horses claim D4. Neither deploys and both players keep their cards and energy.'],
  peter:[1680,'Fly over|Mulan leaps over Tin to E4, carried by a happy thought.','Sideways|Mulan vaults over Tin toward C2.','Blocked|Hercules reaches E4 first. Mulan cannot land and stays on C4.'],
  snowqueen:[1710,'Across|Ice seals D3 and D4 against movement for the next round.','Along lane|A pair of ice pillars blocks D3 and E3.','Thaw|Next round ends. The two icy squares melt and reopen.'],
  witch:[1600,'Fly past|The monkeys pass Leonidas and strike Hercules in the rear for 2.','High lane|The flight turns toward the back fighter on F3.','Shielded|The monkeys reach Hercules. His shield absorbs all 2 damage.']
}
export const actors=Object.fromEntries(Object.entries(reviews).map(([id,[cast,...cases]])=>{
  const a=catalog[id]
  return [id,{...a,cast,summon:{Common:620,Rare:830}[a.tier],trials:cases.map((v,i)=>[String(i),...v.split('|')])}]
}))
export const length=s=>actors[s.id][s.phase]
export const atCell=k=>[k%7,Math.floor(k/7)]
export const square=([x,y])=>'ABCDEFG'[x]+(1+y)
export const homeSquare=s=>[0,s.home]
export const base=id=>id.replace(/^r-/,'')
const crowd=['mulan','robin','leonidas','nightingale','r-david','r-tin','r-hercules','r-mulan','r-blackbeard']
const stage=[2,37,16,43,5,19,26,40,47]
export const raw=s=>records[s.id+(s.trial||'0')]
export const impact={earhart:975,lupin:934,mowgli:844,arthur:1048,baba:713,dracula:702,achilles:903,witch:996,gilgamesh:863,sandman:1080,toothfairy:995,puss:996}
export function fixture(s,view=raw(s)){
  const {id,phase,home}=s
  const time=s.reduced?length(s):s.time
  const entry=phase==='summon'
  const list=entry?crowd.map((id,i)=>({id,k:stage[i],hp:hp[base(id)]})):view.opening.slice()
  if(entry&&!s.undo)list.push({id,k:7*home,hp:hp[id]})
  const units=list.map(u=>({...u,name:base(u.id),foe:u.id.startsWith('r-'),max:hp[base(u.id)],initial:u.hp}))
  const by=Object.fromEntries(units.map(u=>[u.id,u]))
  const caster=by[id],v={units,by,caster,hits:[],steps:[],gains:[],time}
  if(entry)return v
  const order=view.orders[id]||{},cast=view.events.find(e=>e.phase==='cast'&&e.id===id)
  const end=Object.fromEntries(view.final.map(u=>[u.id,u]))
  Object.assign(v,{view,revealSquare:view.revealSquare,order,cast,end,target:by[order.victim],finalTime:length(s)})
  for(const [who,n] of Object.entries(view.heals)){
    const at=id==='dracula'?1230:610,unit=by[who]
    v.gains.push({at,unit,n})
    if(time>=at)unit.hp+=n
  }
  for(const h of view.events)if(h.loss!=null){
    const at=h.phase==='mowgli'?1150:impact[id]||858,unit=by[h.target]
    if(time>=at)unit.hp=h.hp
    v.hits.push({...h,at,unit,from:by[h.id]})
  }
  for(const m of view.steps){
    const [start,stop]=m.phase==='displace'?
      (id==='baba'?[875,1470]:id==='piper'?[1010,1450]:[694,1240]):
      ({hannibal:[274,935],mowgli:[493,947],pigs:[217,859],tinker:[473,1032]}[id]||[310,821])
    v.steps.push({...m,unit:by[m.id],start,stop})
  }
  return v
}
