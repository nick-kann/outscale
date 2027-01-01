// Each kit layers onto its printed signature. Only the trial rules call these
// hooks. Use the original participants even after arrivals join the board.
function commonNearby(c,u,enemy=false,radius2=1){
 return c.original.map(t=>c.work[t.id]).filter(v=>v.hp&&v.id!==u.id&&(v.foe!==u.foe)===enemy&&distance(v.k,u.k)<=radius2)
}
const songRangeSquared=u=>u.rank>=3?9:4
const commonAwake=(c,u)=>u.rank>=3&&u.hp&&c.active(u.id)
const commonMoved=(c,u)=>u.k!==c.board[u.id].k
const commonForward=(c,u)=>c.orders[u.id]?.to===u.k+forward(u)
const commonBasicHit=(c,u)=>c.damageLog.some(a=>a.id===u.id&&a.basic&&a.loss)
const commonAscends=(c,u)=>u.rank===4&&c.promoted.has(u.id)
function commonShot(c,u){
 return c.volley.find(a=>a.id===u.id&&!a.special)
}
function commonPower(c,u,n){
 c.power[u.id]=(c.power[u.id]||0)+n
}
function commonShield(c,u){
 return u.aegis+(c.shields[u.id]||0)
}
// Automatic support selects by starting HP. Prefer the most advanced
// fighter on ties, then the upper row. Never depend on order entry.
function commonPatient(c,u,radius2,wounded,recent=false){
 return c.original.filter(v=>v.foe===u.foe&&v.id!==u.id&&distance(v.k,u.k)<=radius2&&(!wounded||hurt(v))&&(!recent||v.lost))
  .sort((a,b)=>a.hp-b.hp||progressOf(b)-progressOf(a)||Y(a.k)-Y(b.k))[0]
}
function repositionedAllies(c,u){
 return c.original.filter(v=>v.foe===u.foe&&v.id!==u.id&&c.work[v.id].k!==v.k&&progressOf(c.work[v.id])<=progressOf(v))
}
// Only an ordinary step onto existing ice can start a slide. All riders
// check the same blockers before moving, including other riders' first steps.
function highwayRoute(u,to,marks,blocked){
 const route=[],dir=to-u.k
 if(distance(u.k,to)!==1||goalFor(u,to))return route
 while(marks.some(m=>m.kind==='highway'&&m.k===to)){
  const next=offset(to,dir)
  if(next==null||goalFor(u,next)||blocked(next))break
  route.push(next)
  to=next
 }
 return route
}
function highwayLanding(u,to,marks,blocked){
 const route=highwayRoute(u,to,marks,blocked)
 return route.length?route[route.length-1]:to
}
const armPower=id=>Math.min(4,Math.max(3,cards[id][3]))
function monsterParts(u,k,marks,board){
 const parts=[]
 for(const g of marks){
  if(g.kind!=='grave'||distance(g.k,k)>4||g.id===u.arms||g.id===u.eyes)continue
  if(board&&units(board).some(v=>v.hp&&v.foe!==u.foe&&v.k===g.k))continue
  const donor=cards[g.id],name=(g.foe===u.foe?'':'Enemy ')+short(g.id)
  const range=Math.min(3,donor[4])
  if(!u.arms&&(range===1||donor[3]>2))parts.push({donor:g.id,distance:distance(g.k,k),part:'arms',choice:armPower(g.id)+' ATK · '+name})
  if(!u.eyes&&range>1)parts.push({donor:g.id,distance:distance(g.k,k),part:'eyes',choice:range+' range · '+name})
 }
 return parts.sort((a,b)=>a.distance-b.distance).map(({distance,...p})=>p)
}
// Both Monsters choose from the same graves. A contested donor stays put.
function settleParts(c){
 for(const pick of c.grafts){
  const {u,donor,part}=pick
  if(c.grafts.some(p=>p!==pick&&p.donor===donor)){
   c.event('contested',u.id,{donor})
   continue
  }
  u[part]=donor
  if(part==='arms')u.bonus=(u.bonus||0)+armPower(donor)-cards[u.id][3]
  else u.reach=Math.min(3,cards[donor][4])
  c.marks.splice(c.marks.findIndex(g=>g.kind==='grave'&&g.id===donor),1)
  c.event('graft',u.id,{part,donor,k:u.k})
 }
}
const commonKits={
 ahab:{
  class:'Warrior',
  base:'Pull the first enemy in a line of four one tile closer if clear. Deal 1. Enemies moved by your team before ability hits also take 1.',
  awaken:'Your basics deal +1 to enemies in your row.',
  ascend:'Ready Harpoon now and whenever your basic draws blood.',
  plan:'Chain pulls with Hook or Piper to keep a target in your sights.',
  counter:'Break the line or block the landing to dodge the extra hit.',
  volley(c,u){
   if(!u.hp||!c.active(u.id))return
   if(c.stage===0)for(const e of c.entered){
    if(c.work[e.id].foe!==u.foe&&c.board[e.source].foe===u.foe)c.queue(u.id,e.id,1)
   }
   const a=commonShot(c,u)
   if(u.rank>=3&&a&&Y(c.work[a.v].k)===Y(u.k))a.n++
  },
  end(c,u){if(commonAscends(c,u)||u.rank===4&&commonBasicHit(c,u))u.ready=true}
 },
 aladdin:{
  class:'Conqueror',
  awaken:'Start with 2 shield when a fighter stands directly ahead.',
  ascend:'Ready Magic Carpet on ascension and after a successful leap over an ally.',
  plan:'Jump over a line of allies. Mulan can set up the next leap.',
  counter:'Contest the landing or keep his allies out of line.',
  protect(c,u){
   if(commonAwake(c,u)&&c.original.some(t=>t.k===u.k+forward(u)))c.shield(u.id,2)
  },
  end(c,u){
   if(u.rank!==4)return
   if(commonAscends(c,u)||c.skill(u.id)&&commonMoved(c,u)&&c.original.some(t=>t.foe===u.foe&&t.k===(u.k+c.board[u.id].k)/2))u.ready=true
  }
 },
 alexander:{
  class:'Conqueror',
  base:'Order a step forward to give every teammate within 2 tiles 1 shield. Companion Charge gives them 2 instead.',
  awaken:'Gain 2 shield yourself when marching with a companion.',
  ascend:'Those teammates also bank 2 shield for next round.',
  plan:'Advance past a firing line while Robin shoots from behind.',
  counter:'Block the forward tile or pressure the other flank.',
  protect(c,u){
   if(!c.active(u.id)||!commonForward(c,u))return
   const line=commonNearby(c,u,false,4)
   for(const t of line)c.shield(t.id,c.skill(u.id)?2:1)
   if(line.length&&u.rank>=3)c.shield(u.id,2)
   if(u.rank===4)for(const v of line)c.carry(v.id,2)
  }
 },
 alice:{
  class:'Conqueror',
  awaken:'Gain 1 shield when you choose a step.',
  ascend:'Drink Me also protects adjacent allies against distant volleys. Ready it on ascension.',
  plan:'Escort fragile runners like David past a firing line.',
  counter:'Close to melee or spread attacks across rounds.',
  protect(c,u){if(commonAwake(c,u)&&c.orders[u.id]?.to!=null)c.shield(u.id,1)},
  defend(c,u){
   if(u.rank===4&&c.skill(u.id)){
    const small=commonNearby(c,u)
    for(let i=c.volley.length-1;i>=0;i--){
     const a=c.volley[i],v=c.work[a.v]
     if(small.includes(v)&&distance(a.origin,v.k)>1)c.volley.splice(i,1)
    }
   }
  },
  end(c,u){if(commonAscends(c,u))u.ready=true}
 },
 beowulf:{
  class:'Warrior',
  awaken:'Take 1 shield for each adjacent enemy at reveal.',
  ascend:'Each adjacent enemy trying to move takes 2 during Abilities.',
  plan:'Pin runners in a scrum while Robin picks them off.',
  counter:'Use long shots or displace him before melee.',
  protect(c,u){if(commonAwake(c,u))c.shield(u.id,commonNearby(c,u,true).length)},
  volley(c,u){
   if(u.rank===4&&c.stage===0&&commonAwake(c,u))for(const v of c.original){
    if(v.foe!==u.foe&&distance(c.board[u.id].k,v.k)===1&&c.orders[v.id]?.to!=null&&!commonMoved(c,c.work[v.id]))c.queue(u.id,v.id,2)
   }
  }
 },
 bigfoot:{
  class:'Commander',
  base:'Step back with an adjacent wounded ally. Both spend orders and need clear landings. Heal them for 2 before retreating. Each round, heal adjacent teammates for 1 at the end.',
  awaken:'Shield adjacent wounded allies for 1 at reveal.',
  ascend:'Ready Safe Passage. Your end-of-round healing increases to 2 per neighbor.',
  plan:'Cycle wounded frontliners through the shelter of the woods.',
  counter:'Pull patients away or finish them before healing.',
  protect(c,u){
   if(c.skill(u.id))c.heal(c.orders[u.id].victim,2)
   if(commonAwake(c,u))for(const v of commonNearby(c,u))if(hurt(c.board[v.id]))c.shield(v.id,1)
  },
  end(c,u){
   if(commonAscends(c,u))u.ready=true
   if(u.hp&&c.active(u.id))for(const v of commonNearby(c,u))c.heal(v.id,u.rank===4?2:1)
  }
 },
 billy:{
  class:'Warrior',
  awaken:'Your basic deals +1 against enemies using a basic.',
  ascend:'A successful Quick Draw reloads it. Ready it once on ascension.',
  plan:'Force a shootout with a second gun like Blackbeard.',
  counter:'Feint with Hold or a signature to empty his chamber.',
  volley(c,u){
   const a=commonShot(c,u)
   if(u.rank>=3&&a&&c.basic(a.v))a.n++
  },
  end(c,u){
   if(commonAscends(c,u)||u.rank===4&&c.damageLog.some(a=>a.id===u.id&&a.phase==='quick'))u.ready=true
  }
 },
 blackbeard:{
  class:'Warrior',
  awaken:'Your basic splashes 1 damage onto enemies adjacent to its target.',
  ascend:'Reload Broadside now and after damaging two foes in one round.',
  plan:'Have Hook drag stragglers into a cluster.',
  counter:'Leave a spare square between your fighters.',
  volley(c,u){
   const a=commonShot(c,u)
   if(u.rank>=3&&a)for(const v of commonNearby(c,c.work[a.v]))c.queue(u.id,v.id,1,true,false,true)
  },
  end(c,u){
   if(commonAscends(c,u)||u.rank===4&&new Set(c.damageLog.filter(a=>a.id===u.id).map(a=>a.target)).size>=2)u.ready=true
  }
 },
 bunyan:{
  class:'Warrior',
  awaken:'Basics chop through shields.',
  ascend:'Your basic also deals 2 to enemies in the three tiles behind the target. Shields can block the splash.',
  plan:'Split a shield wall with Ahab lining up the second log.',
  counter:'Leave a row of space behind the target or fire from range.',
  volley(c,u){
   const a=commonShot(c,u)
   if(!(u.rank>=3&&a))return
   a.pierce=true
   if(u.rank!==4)return
   // The three neighbors on the far side of the target. A heel strike
   // can be diagonal, and no swing should wrap around the edge.
   const t=c.work[a.v],dx=X(t.k)-X(u.k),dy=Y(t.k)-Y(u.k)
   for(const v of commonNearby(c,t,false,2)){
    if(dx*(X(v.k)-X(t.k))+dy*(Y(v.k)-Y(t.k))>0)c.queue(u.id,v.id,2,true,false,true)
   }
  }
 },
 david:{
  class:'Warrior',
  base:'Sling a stone for 3 at a foe costing 5 or more within 3 tiles, even through cover. Basics deal +1 to those giants.',
  awaken:'Allies beside David at reveal also deal +1 basic damage to giants.',
  ascend:'Ready Giant Slayer now and whenever your team wounds a giant.',
  plan:'Bring Billy and Robin to take down expensive frontliners.',
  counter:'Send cheap runners, then shield your giant.',
  volley(c,u){
   if(!u.hp||!c.active(u.id))return
   for(const a of c.volley)if(!a.special&&cards[a.v][1]>=5&&
     (a.id===u.id||u.rank>=3&&c.board[a.id].foe===u.foe&&distance(c.board[a.id].k,c.board[u.id].k)===1))a.n++
  },
  end(c,u){
   if(commonAscends(c,u)||u.rank===4&&commonAwake(c,u)&&c.damageLog.some(a=>cards[a.target][1]>=5&&c.work[a.target].foe!==u.foe))u.ready=true
  }
 },
 earhart:{
  class:'Commander',
  base:'Spot a foe within 4 tiles. Teammates can shoot the target through fighters and cover. Their basics against it deal +1 this round.',
  awaken:'Your basics deal +1 to enemies across midfield in your half.',
  ascend:'Ready Reconnaissance now and whenever your team downs an enemy.',
  plan:'Focus several archers on a single sighting.',
  counter:'Jump out of the shot with a skill or turn the shooter to stone. Cover alone won’t stop a spotted shot.',
  volley(c,u){
   const a=commonShot(c,u)
   if(u.rank>=3&&a&&progressOf(c.work[a.v])>3)a.n++
   if(c.skill(u.id))for(const hit of c.volley)if(!hit.special&&hit.v===c.orders[u.id].victim&&c.work[hit.id].foe===u.foe)hit.n++
  },
  end(c,u){if(commonAscends(c,u)||u.rank===4&&commonAwake(c,u)&&[...c.ko].some(id=>c.work[id].foe!==u.foe))u.ready=true}
 },
 einstein:{
  class:'Commander',
  base:'A ranged teammate within 2 fires a basic with +1 range through fighters and cover. Both spend their orders.',
  awaken:'You and ranged teammates within 2 gain 1 shield when firing a basic.',
  ascend:'Ready Bent Light now and when a teammate draws blood with a ranged basic.',
  plan:'Set up Robin behind cover to shoot across the board.',
  counter:'Split the pair or use an ability move before shots land.',
  protect(c,u){
   if(commonAwake(c,u))for(const v of [u,...commonNearby(c,u,false,4)])if(basicRange(v)>1&&c.basic(v.id))c.shield(v.id,1)
  },
  end(c,u){
   if(commonAscends(c,u)||u.rank===4&&commonAwake(c,u)&&c.damageLog.some(a=>a.basic&&a.id!==u.id&&c.board[a.id]?.foe===u.foe&&basicRange(c.board[a.id])>1))u.ready=true
  }
 },
 frost:{
  class:'Commander',title:'Ice Highway',
  base:'Steps leave permanent ice. Both teams slide to dry ground, stopping before blockers or goal. Lay ice or slide on friendly ice for 2 shield through next round. Once, retreat and leave a trap that freezes the first enemy for a round.',
  awaken:'Ordinary retreats also leave a freezing trap.',
  ascend:'When your basic deals HP damage, freeze the target next round.',
  plan:'Walk down a lane, then step aside to launch a teammate.',
  counter:'Block the exit or ride his shortcut back toward his home.',
  move(c,u){
   const k=c.board[u.id].k,o=c.orders[u.id]
   if(o?.kind!=='walk'||o.skill||!c.entered.some(e=>e.id===u.id&&e.source===u.id&&e.stage===2))return
   if(!c.marks.some(m=>m.kind==='highway'&&m.k===k)){
    c.mark(u.id,'highway',{k})
    if(u.hp)c.skate(u.id,u)
   }
   if(commonAwake(c,u)&&o.to===k-forward(u))c.mark(u.id,'ice',{k})
  },
  end(c,u){
   if(u.rank===4&&c.basic(u.id))for(const hit of c.damageLog)if(hit.id===u.id)c.work[hit.target].frozen=true
  }
 },
 gingerbread:{
  class:'Conqueror',
  awaken:'Gain 2 shield when you choose to change rows.',
  ascend:'Ready Catch Me on ascension and after each successful forward step.',
  plan:'Dodge around a defender while Aladdin threatens a second lane.',
  counter:'Trap him on the edge or guess his next forward step.',
  protect(c,u){
   const to=c.orders[u.id]?.to
   if(commonAwake(c,u)&&to!=null&&Y(to)!==Y(u.k))c.shield(u.id,2)
  },
  end(c,u){
   if(commonAscends(c,u)||u.rank===4&&c.entered.some(e=>e.id===u.id&&e.source===u.id&&e.to===c.board[u.id].k+forward(u)))u.ready=true
  }
 },
 hannibal:{
  class:'Conqueror',
  awaken:'In rows 1, 2, 6 and 7, gain 1 shield at reveal.',
  ascend:'Ready Over the Alps every round. Leap over empty ground too.',
  plan:'Send a runner down each edge and jump over the defense.',
  counter:'Occupy the landing tile or drag him to the middle rows.',
  protect(c,u){if(commonAwake(c,u)&&Math.abs(Y(u.k)-3)>=2)c.shield(u.id,1)},
  orders(options,u,board,round,index){
   if(u.rank!==4||!u.ready||u.frozen||Math.abs(Y(u.k)-3)<2)return
   const k=u.k+2*forward(u)
   if(progressOf(u)>=4||index.tiles[k]||index.walls.has(k)||index.walls.has(k-forward(u))||options.some(o=>o.to===k))return
   options.push({kind:'walk',skill:true,victim:u.id,k,to:k})
  },
  end(c,u){if(u.rank===4)u.ready=true}
 },
 helsing:{
  class:'Warrior',
  awaken:'Basics deal +1 to wounded enemies.',
  ascend:'Ready Silver Bolt on Ascension. Basics deal +2 more if the target healed this round or last.',
  plan:'Send David to wound a giant, then punish the healer.',
  counter:'Retreat out of sight before healing.',
  end(c,u){if(commonAscends(c,u))u.ready=true},
  volley(c,u){
   const a=commonShot(c,u)
   if(u.rank>=3&&a){
    if(hurt(c.work[a.v]))a.n++
    if(u.rank===4&&(c.board[a.v].healed||c.work[a.v].healed))a.n+=2
   }
  }
 },
 hook:{
  class:'Commander',
  awaken:'Deal 2 when your team drags an enemy beside you before ability hits.',
  ascend:'Ready Crooked Hook on ascension and whenever your basic draws blood.',
  plan:'Pull a shooter into melee range for Ahab or Musashi.',
  counter:'Block the tile ahead of Hook or flank him from behind.',
  volley(c,u){
   if(c.stage===0&&commonAwake(c,u))for(const e of c.entered){
    if(c.work[e.id].foe!==u.foe&&c.board[e.source].foe===u.foe&&distance(u.k,e.to)===1)c.queue(u.id,e.id,2)
   }
  },
  end(c,u){if(commonAscends(c,u)||u.rank===4&&commonBasicHit(c,u))u.ready=true}
 },
 horseman:{
  class:'Warrior',
  awaken:'Your basic deals +1 to wounded foes.',
  ascend:'A wounded enemy that moves next to you takes 2 before shots.',
  plan:'Have Robin wound runners before the Horseman cuts them off.',
  counter:'Stand and fight, or cross a lane away.',
  volley(c,u){
   const a=commonShot(c,u)
   if(u.rank>=3&&a&&hurt(c.work[a.v]))a.n++
  },
  move(c,u){
   if(u.rank===4&&commonAwake(c,u))for(const v of commonNearby(c,u,true))if(hurt(v)&&commonMoved(c,v))c.late(u.id,v.id,2,'pursuit')
  }
 },
 houdini:{
  class:'Conqueror',
  awaken:'While in your own half, gain 2 shield at reveal.',
  ascend:'Whenever you end in enemy territory, ready Escape Act and bank 2 shield for next round.',
  plan:'Draw the defense deep, then escape to guard home.',
  counter:'Trap the midfield square or pressure two lanes at once.',
  protect(c,u){if(commonAwake(c,u)&&progressOf(u)<3)c.shield(u.id,2)},
  end(c,u){
   if(u.rank===4&&commonAwake(c,u)&&progressOf(u)>3){u.ready=true;c.carry(u.id,2)}
  }
 },
 invisible:{
  class:'Conqueror',
  awaken:'After moving unseen or unhurt, bank 2 shield for next round.',
  ascend:'Vanish again after any round spent visible.',
  plan:'Slip past blockers under the cover of an allied charge.',
  counter:'Occupy the finish on his visible turn or hit an area.',
  end(c,u){
   if(u.rank>=3&&commonMoved(c,u)&&(c.used.has(u.id)||!u.lost))c.carry(u.id,2)
   if(u.rank===4&&!c.used.has(u.id))u.ready=true
  }
 },
 leonardo:{
  class:'Commander',
  base:'Each round, give teammates in your row 1 shield. Pulley gives an ally 2 shield and slides them 1 or 2 clear tiles toward your row. They may fire a basic from their original position before melee.',
  awaken:'Your row grants 2 shield. Ready Pulley once on awakening.',
  ascend:'Ready Pulley every round. Its passenger deals +1 damage with the linked basic and gets 2 shield next round.',
  plan:'Slide a shooter out of danger while they fire. Keep them in your row to shield them next round.',
  counter:'Block the slide or move the target out of the shot. Force Leonardo to leave his row.',
  protect(c,u){
   if(!c.active(u.id))return
   if(c.skill(u.id)){
    const id=c.orders[u.id].victim
    c.shield(id,2)
    if(u.rank===4){
     c.carry(id,2)
     if(c.basic(id)&&c.orders[id].assist===u.id)commonPower(c,c.work[id],1)
    }
   }
   for(const v of c.original)if(v.id!==u.id&&v.foe===u.foe&&Y(v.k)===Y(u.k))c.shield(v.id,u.rank>=3?2:1)
  },
  end(c,u){if(u.rank===4||u.rank===3&&c.promoted.has(u.id))u.ready=true}
 },
 leonidas:{
  class:'Commander',
  base:'Shield Wall grants 4 shield within 2 tiles and can hit an adjacent foe for 2. Each round, teammates directly above and below gain 1 shield.',
  awaken:'The recurring shield now covers every teammate within 2 tiles.',
  ascend:'Ready Shield Wall. Once, give an adjacent ally 4 shield against a lethal volley. Piercing still gets through.',
  plan:'Escort two runners with Shield Wall, then stay beside the wounded one.',
  counter:'Split them, pierce the line, or follow up after the rescue.',
  protect(c,u){
   if(!c.active(u.id))return
   for(const v of commonNearby(c,u,false,u.rank>=3?4:1))if(u.rank>=3||X(v.k)===X(u.k))c.shield(v.id,1)
  },
  end(c,u){if(commonAscends(c,u))u.ready=true},
  save(c,u){
   if(u.rank!==4||u.lastStand||!commonAwake(c,u))return
   // Read incoming pressure before armor, redirects or Ra. Give priority to
   // the ally nearest the goal, then the upper row, regardless of tap order.
   const allies=commonNearby(c,u).sort((a,b)=>progressOf(b)-progressOf(a)||Y(a.k)-Y(b.k))
   for(const v of allies){
    const incoming=c.volley.reduce((n,a)=>n+(a.v===v.id&&!a.pierce?a.n:0),0)
    if(incoming>=v.hp+commonShield(c,v)){
     c.shield(v.id,4)
     u.lastStand=true
     break
    }
   }
  }
 },
 lupin:{
  class:'Commander',
  base:'Steal up to 3 shield from an enemy within 2 tiles, then hit them for 1.',
  awaken:'Basics ignore shields.',
  ascend:'When your basic draws blood, give yourself and adjacent allies 2 shield next round.',
  plan:'Target shielded runners, then share the loot with a flanker.',
  counter:'Break contact before melee or separate him from his crew.',
  volley(c,u){
   if(c.stage===0&&c.skill(u.id)){
    const v=c.orders[u.id].victim
    if(!commonMoved(c,c.work[v]))c.queue(u.id,v,1)
   }
   const a=commonShot(c,u)
   if(u.rank>=3&&a)a.pierce=true
  },
  end(c,u){
   if(u.rank===4&&commonBasicHit(c,u)&&u.hp)for(const v of [u,...commonNearby(c,u)])c.carry(v.id,2)
  }
 },
 mermaid:{
  class:'Commander',title:'Siren Song',
  base:'Gain 1 shield each round with a teammate within 2. If a teammate in range is wounded, sing to heal teammates in range for 2 before combat. Teammates who deal HP damage with a basic heal 1 if they finish in range.',
  awaken:'Song range grows to 3 for both heals and your shield. Ready Siren Song once.',
  ascend:'Encore · Ready Siren Song now and whenever your basic deals HP damage.',
  plan:'Stay in earshot of your attackers for protection. Sing before a dangerous trade. Awakening readies another song.',
  counter:'Separate the singer from her team, block their basics or finish a patient before the round ends.',
  protect(c,u){
   if(!c.active(u.id))return
   const listeners=commonNearby(c,u,false,songRangeSquared(u))
   if(listeners.length){
    c.shield(u.id,1)
    c.event('support',u.id,{target:u.id,shield:1})
   }
   if(c.skill(u.id))for(const v of listeners)c.heal(v.id,2)
  },
  end(c,u){
   if(!u.hp||!c.active(u.id))return
   for(const v of commonNearby(c,u,false,songRangeSquared(u)))if(commonBasicHit(c,v))c.heal(v.id,1)
   if((u.rank>=3&&c.promoted.has(u.id))||(u.rank===4&&commonBasicHit(c,u)))u.ready=true
  }
 },
 monster:{
  class:'Commander',title:'Spare Parts',
  base:'End within 2 of either team’s grave to take one part. Melee gives at least 3 ATK, ranged gives its range. Each stat fills once. Once, take the first direct hit for an adjacent ally.',
  awaken:'At reveal, gain 1 shield per adjacent ally.',
  ascend:'When you survive losing hearts, heal 2 and ready the redirect.',
  plan:'Take a shooter’s eyes and a bruiser’s arms. A 3+ ATK shooter can give either part.',
  counter:'Stand on the grave to block collection, or pull him out of reach.',
  orders(options,u,board,round,index){
   if(u.arms&&u.eyes)return
   for(const o of options.slice())if(o.kind==='walk'&&!o.skill||o.kind==='hold'){
    const k=o.kind==='hold'?u.k:highwayLanding(u,o.to,index.marks,t=>index.tiles[t]||index.walls.has(t))
    const parts=monsterParts(u,k,index.marks,board)
    if(parts.length>1){
     Object.assign(o,parts[0])
     for(const p of parts.slice(1))options.push({...o,...p})
    }
   }
  },
  graft(c,u){
   if(!u.hp||!c.active(u.id)||u.arms&&u.eyes)return
   const parts=monsterParts(u,u.k,c.marks,c.work),o=c.orders[u.id]
   const pick=o?.part?parts.find(p=>p.donor===o.donor&&p.part===o.part):parts[0]
   if(pick)c.grafts.push({u,...pick})
  },
  protect(c,u){
   if(commonAwake(c,u))c.shield(u.id,commonNearby(c,u).length)
  },
  end(c,u){
   if(u.rank===4&&commonAwake(c,u)&&u.lost){c.heal(u.id,2);u.ready=true}
  }
 },
 mowgli:{
  class:'Conqueror',
  base:'Guard a flank. Shield an ally there for 2 and deal 2 to an enemy entering. Your basics deal +1 beside an ally.',
  awaken:'Adjacent allies at reveal deal +1 basic damage.',
  ascend:'If an ally is beside you when your basic fires, the pack bites the target for 2 more.',
  plan:'Bring Alexander and Mulan for a tight pack push.',
  counter:'Pull him away from the pack or punish the cluster with Broadside.',
  protect(c,u){
   if(!c.active(u.id))return
   const pack=commonNearby(c,u)
   if(pack.length)commonPower(c,u,1)
   if(u.rank>=3)for(const v of pack)commonPower(c,v,1)
  },
  volley(c,u){
   const a=commonShot(c,u)
   if(u.rank===4&&a&&commonNearby(c,u).length)c.queue(u.id,a.v,2)
  }
 },
 mulan:{
  class:'Conqueror',
  awaken:'At reveal, gain 2 shield if your forward tile is occupied.',
  ascend:'Deal HP damage with a basic attack to ready Flank for next round.',
  plan:'Hit a blocker as you ascend, then Flank around them next round.',
  counter:'Shield her target to deny the recharge. Cover the diagonal if Flank is ready.',
  protect(c,u){
   if(commonAwake(c,u)&&c.original.some(v=>v.k===u.k+forward(u)))c.shield(u.id,2)
  },
  end(c,u){if(u.rank===4&&commonBasicHit(c,u))u.ready=true}
 },
 mummy:{
  class:'Commander',
  awaken:'Adjacent enemies at reveal deal 1 less basic damage.',
  ascend:'When you Hold, enemies who end beside you cannot move next round.',
  plan:'Drag a runner next to the Mummy with Hook and keep them wrapped.',
  counter:'Use a ranged signature or pull the Mummy away.',
  protect(c,u){
   if(commonAwake(c,u))for(const v of commonNearby(c,u,true))commonPower(c,v,-1)
  },
  end(c,u){
   if(u.rank===4&&c.holding(u.id)&&commonAwake(c,u))for(const v of commonNearby(c,u,true))v.frozen=true
  }
 },
 musashi:{
  class:'Warrior',
  awaken:'When exactly one enemy starts beside you, gain 2 shield.',
  ascend:'In that duel, your basic strikes twice. The second cut deals 2.',
  plan:'Use Piper to feed him one opponent at a time.',
  counter:'Crowd him with two fighters or shoot from outside his reach.',
  protect(c,u){
   if(commonAwake(c,u)&&commonNearby(c,u,true).length===1)c.shield(u.id,2)
  },
  volley(c,u){
   const a=commonShot(c,u)
   if(u.rank===4&&a&&c.original.filter(v=>v.foe!==u.foe&&distance(v.k,c.board[u.id].k)===1).length===1)c.queue(u.id,a.v,2)
  }
 },
 napoleon:{
  class:'Commander',
  base:'Shield teammates ordered sideways or back for 1. Mark one ally. If they shift sideways or back, hit enemies beside their old tile for 2.',
  awaken:'Your basic gets +1 per teammate who shifted sideways or back, up to +2.',
  ascend:'Ready Covering Fire now and whenever a teammate shifts sideways or back.',
  plan:'Sidestep with Robin and fire into the lane he leaves open.',
  counter:'Keep your distance from marked positions or block the exit.',
  protect(c,u){
   if(!c.active(u.id))return
   for(const v of c.original)if(v.id!==u.id&&v.foe===u.foe){
    const to=c.orders[v.id]?.to
    if(to!=null&&(X(to)-X(v.k))*forward(v)<=0)c.shield(v.id,1)
   }
  },
  volley(c,u){
   const a=commonShot(c,u)
   if(a&&u.rank>=3)a.n+=Math.min(2,repositionedAllies(c,u).length)
  },
  end(c,u){if(commonAscends(c,u)||u.rank===4&&commonAwake(c,u)&&repositionedAllies(c,u).length)u.ready=true}
 },
 nemo:{
  class:'Conqueror',
  awaken:'After changing rows, bank 2 shield for the next round.',
  ascend:'Ready Dive now and after a basic draws blood. Start with banked shield for +2 basic damage.',
  plan:'Change lanes underwater and fire before the next dive.',
  counter:'Trap the surfacing column or block his shot with cover.',
  protect(c,u){if(u.rank===4&&u.aegis)commonPower(c,u,2)},
  end(c,u){
   if(u.rank>=3&&Y(u.k)!==Y(c.board[u.id].k))c.carry(u.id,2)
   if(commonAscends(c,u)||u.rank===4&&commonBasicHit(c,u))u.ready=true
  }
 },
 nightingale:{
  class:'Commander',
  base:'Field Dressing heals 3 within 2. On a step or basic, heal the lowest-HP wounded teammate within 2 for 1. Hold heals all adjacent teammates for 1. Gain 1 shield with a teammate ahead within 2.',
  awaken:'Give each patient 1 shield too, including full-health neighbors on Hold.',
  ascend:'Ready Field Dressing every round. Hold also heals Florence for 2.',
  plan:'March with Tin, then Hold between two wounded teammates.',
  counter:'Separate the patients or focus one before the next dressing.',
  protect(c,u){
   if(!c.active(u.id))return
   if(commonNearby(c,u,false,4).some(v=>progressOf(v)>progressOf(u)))c.shield(u.id,1)
   if(c.skill(u.id)){
    if(u.rank>=3)c.shield(c.orders[u.id].victim,1)
    return
   }
   const held=c.holding(u.id)
   const patients=held?commonNearby(c,u):[commonPatient(c,u,4,true)]
   for(const v of patients)if(v){
    c.heal(v.id,1)
    if(u.rank>=3)c.shield(v.id,1)
   }
   if(held&&u.rank===4)c.heal(u.id,2)
  },
  end(c,u){if(u.rank===4)u.ready=true}
 },
 pigs:{
  class:'Conqueror',
  awaken:'At reveal, gain 2 shield beside cover.',
  ascend:'Leave cover for one round on every tile you vacate.',
  plan:'Screen a second runner behind a moving brick wall.',
  counter:'Use the Wolf to clear the bricks or step through them.',
  protect(c,u){
   if(commonAwake(c,u)&&c.state.marks.some(m=>m.kind==='cover'&&distance(m.k,u.k)===1))c.shield(u.id,2)
  },
  end(c,u){
   if(u.rank===4&&commonAwake(c,u)&&commonMoved(c,u))c.mark(u.id,'cover',{k:c.board[u.id].k,life:1})
  }
 },
 piper:{
  class:'Commander',
  awaken:'Ready Follow Me on awakening. A lure onto your exact mark deals 2.',
  ascend:'Ready Follow Me on ascension and after each perfect lure.',
  plan:'Set a lure beside a brawler or over an ice trap.',
  counter:'Block the path or stay too far away for a perfect lure.',
  volley(c,u){
   if(u.rank>=3&&c.stage===0&&c.skill(u.id))for(const e of c.entered)if(e.source===u.id&&e.to===c.orders[u.id].k)c.queue(u.id,e.id,2)
  },
  end(c,u){
   if(u.rank>=3&&c.promoted.has(u.id)||u.rank===4&&c.entered.some(e=>e.source===u.id&&e.to===c.orders[u.id]?.k&&e.id!==u.id))u.ready=true
  }
 },
 puss:{
  class:'Warrior',
  awaken:'Gain 2 shield when beside a more expensive enemy at reveal.',
  ascend:'Heal 2 at round end when your basic wounds a bigger foe.',
  plan:'Send Puss with David to hunt costly giants.',
  counter:'Lead with a cheap guard or shield the melee hit.',
  protect(c,u){
   if(commonAwake(c,u)&&commonNearby(c,u,true).some(v=>cards[v.id][1]>2))c.shield(u.id,2)
  },
  end(c,u){
   if(u.rank===4&&u.hp&&c.basic(u.id)&&c.damageLog.some(a=>a.id===u.id&&cards[a.target][1]>2))c.heal(u.id,2)
  }
 },
 robin:{
  class:'Warrior',
  awaken:'Your basic shots pierce shields on wounded enemies.',
  ascend:'Ready Thread the Needle now and after a basic knockout.',
  plan:'Let David or Mowgli wound a target before Robin fires.',
  counter:'Heal before shots, sidestep his aim, or keep behind cover.',
  volley(c,u){
   const a=commonShot(c,u)
   if(u.rank>=3&&a&&hurt(c.work[a.v]))a.pierce=true
  },
  end(c,u){
   if(commonAscends(c,u)||u.rank===4&&c.damageLog.some(a=>a.basic&&a.id===u.id&&c.ko.has(a.target)))u.ready=true
  }
 },
 sandman:{
  class:'Commander',
  awaken:'Your basic deals +1 against a foe who chose Hold.',
  ascend:'When your basic deals HP damage, put the target to sleep at round end.',
  plan:'Protect a runner by making an opposing shooter sleep through the crossing.',
  counter:'Move or use a signature while asleep. Shield against his basic at IV to prevent sleep.',
  volley(c,u){
   const a=commonShot(c,u)
   if(u.rank>=3&&a&&c.holding(a.v))a.n++
  },
  end(c,u){
   if(u.rank===4&&c.basic(u.id))for(const a of c.damageLog)if(a.id===u.id)c.work[a.target].sleep=true
  }
 },
 shere:{
  class:'Warrior',
  awaken:'Your basic deals +1 to enemies with no touching ally, even diagonally.',
  ascend:'Bite isolated basic targets again for 2. Basic knockouts ready Ambush.',
  plan:'Have Hook or Piper drag prey out of formation.',
  counter:'Keep a buddy beside the target or block the pull.',
  volley(c,u){
   const a=commonShot(c,u)
   if(u.rank>=3&&a&&!commonNearby(c,c.work[a.v],false,2).length){
    a.n++
    if(u.rank===4)c.queue(u.id,a.v,2)
   }
  },
  end(c,u){
   if(u.rank===4&&c.basic(u.id)&&c.damageLog.some(a=>a.id===u.id&&c.ko.has(a.target)))u.ready=true
  }
 },
 spartacus:{
  class:'Warrior',
  awaken:'Gain 2 shield at reveal if you lost hearts last round.',
  ascend:'Each enemy defeat readies Break the Line and heals you and adjacent allies for 1.',
  plan:'Lead a wounded band into battle with Bigfoot keeping a retreat open.',
  counter:'Disengage low-health fighters and burst him down before a rally.',
  protect(c,u){if(commonAwake(c,u)&&c.board[u.id].lost)c.shield(u.id,2)},
  end(c,u){
   if(u.rank!==4||!commonAwake(c,u))return
   const count=[...c.ko].filter(id=>c.work[id].foe!==u.foe).length
   if(count){
    u.ready=true
    for(const v of [u,...commonNearby(c,u)])c.heal(v.id,count)
   }
  }
 },
 tin:{
  class:'Conqueror',
  base:'Give the lowest-HP adjacent teammate 1 shield each round. The first round you take a distant hit, reduce direct damage by 2.',
  awaken:'Give that teammate 2 shield instead.',
  ascend:'Shield every adjacent teammate for 2. Riveted Plate repairs itself each round.',
  plan:'Escort a fragile shooter beside you, then gather allies around your armor.',
  counter:'Separate Tin from his escort or strike him at close range.',
  protect(c,u){
   if(!c.active(u.id))return
   const allies=u.rank===4?commonNearby(c,u):[commonPatient(c,u,1,false)]
   for(const v of allies)if(v)c.shield(v.id,u.rank>=3?2:1)
  },
  end(c,u){if(u.rank===4)u.ready=true}
 },
 tinker:{
  class:'Conqueror',
  base:'Dust an ally with 1 shield. If a collision stops their step, give them 3 shield next round too.',
  awaken:'Give teammates ordered forward 1 shield.',
  ascend:'Ready Pixie Dust now and after allied collisions. Teammates stopped by a collision bank 2 shield for next round.',
  plan:'Send a cheap runner into a contested lane and follow up with Mulan.',
  counter:'Yield the lane and punish the runner from afar.',
  protect(c,u){
   if(c.skill(u.id))c.shield(c.orders[u.id].victim,1)
   if(commonAwake(c,u))for(const v of c.original)if(v.id!==u.id&&v.foe===u.foe&&commonForward(c,v))c.shield(v.id,1)
  },
  end(c,u){
   if(commonAscends(c,u))u.ready=true
   if(u.rank===4&&commonAwake(c,u))for(const v of c.original)if(v.foe===u.foe&&c.clashes.has(v.id)){
    if(v.id!==u.id)c.carry(v.id,2)
    u.ready=true
   }
  }
 },
 toothfairy:{
  class:'Commander',
  base:'Heal the lowest-HP teammate hurt last round for 1 anywhere. Instead, use Lost Tooth on one such teammate who Holds for 2 HP and 2 shield.',
  awaken:'Allies who lost hearts last round gain 1 shield at reveal.',
  ascend:'Heal each surviving ally who lost hearts this round for 1 and ready Lost Tooth if any did.',
  plan:'Keep a line of cheap fighters alive through repeated chip shots.',
  counter:'Focus a single target or use displacement to open a lane.',
  protect(c,u){
   if(!c.active(u.id))return
   if(c.skill(u.id)){
    if(c.holding(c.orders[u.id].victim))c.shield(c.orders[u.id].victim,2)
   }else{
    const v=commonPatient(c,u,Infinity,true,true)
    if(v)c.heal(v.id,1)
   }
   if(commonAwake(c,u))for(const v of c.original)if(v.foe===u.foe&&v.id!==u.id&&v.lost)c.shield(v.id,1)
  },
  end(c,u){
   if(u.rank===4&&commonAwake(c,u))for(const a of c.original){
    const v=c.work[a.id]
    if(v.id!==u.id&&v.foe===u.foe&&v.hp&&v.lost){c.heal(v.id,1);u.ready=true}
   }
  }
 },
 tortoise:{
  class:'Conqueror',
  awaken:'Gain 1 shield when ordered to step forward.',
  ascend:'Whenever you Hold, heal 2 and ready Shell again.',
  plan:'Advance behind Tin and tuck in before a burst.',
  counter:'Block the lane while the Tortoise stops to recover.',
  protect(c,u){
   if(commonAwake(c,u)&&commonForward(c,u))c.shield(u.id,1)
   if(u.rank===4&&c.active(u.id)&&c.holding(u.id))c.heal(u.id,2)
  },
  end(c,u){if(u.rank===4&&c.holding(u.id)&&c.active(u.id))u.ready=true}
 },
 wolf:{
  class:'Warrior',
  base:'Blow away cover and shields in the next 3 tiles straight ahead. Hit enemies there for 1 after ability moves.',
  awaken:'Basics deal +1 against enemies directly ahead.',
  ascend:'Ready Huff and Puff on ascension. The gust now deals 3.',
  plan:'Pull enemies into one row and blow down their defenses.',
  counter:'Step out of line with an ability before the gust hits.',
  volley(c,u){
   if(c.stage===0&&c.skill(u.id)){
    const origin=c.board[u.id]
    for(const v of c.original)if(v.foe!==u.foe){
     const k=c.work[v.id].k,delta=(k-origin.k)*forward(u)
     if(Y(k)===Y(origin.k)&&delta>0&&delta<=3)c.queue(u.id,v.id,u.rank===4?3:1,true,false,true)
    }
   }
   const a=commonShot(c,u)
   if(u.rank>=3&&a&&c.work[a.v].k===u.k+forward(u))a.n++
  },
  end(c,u){if(commonAscends(c,u))u.ready=true}
 },
 zorro:{
  class:'Warrior',
  awaken:'Your basic deals +1 to an enemy using a signature.',
  ascend:'Each basic strike also weakens its target’s damaging signature by 2 at reveal.',
  plan:'Duel signature users while Mulan races past.',
  counter:'Use an ordinary attack, or cast from a safe distance.',
  protect(c,u){
   if(u.rank===4&&c.active(u.id)&&c.basic(u.id)){
    const v=c.orders[u.id].victim
    if(v&&c.active(v))c.weak[v]=2
   }
  },
  volley(c,u){
   const a=commonShot(c,u)
   if(u.rank>=3&&a&&c.skill(a.v))a.n++
  }
 }
}
