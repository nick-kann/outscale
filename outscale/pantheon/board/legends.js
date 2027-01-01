// Experimental Legendary and Rare cards. Read the original roster for targets
// and teammates so a recruit or a hidden passenger never joins a combo early.
const crownLive=(c,u)=>u.hp>0&&c.active(u.id)
const crownUp=(c,u)=>u.rank>=3&&crownLive(c,u)
const crownTeam=(c,u)=>c.original.map(a=>c.work[a.id]).filter(v=>v.foe===u.foe&&v.id!==u.id&&crownLive(c,v))
const crownEnemies=(c,u)=>c.original.map(a=>c.work[a.id]).filter(v=>v.foe!==u.foe&&v.hp)
const crownStep=(c,u)=>c.entered.some(m=>m.id===u.id&&m.source===u.id&&m.stage===2)
const crownFlight=(c,u)=>c.entered.some(m=>m.source===u.id&&m.stage===0)
const crownAdvance=(c,u)=>crownStep(c,u)&&progressOf(u)>progressOf(c.board[u.id])
const crownBonus=(c,id,n)=>{c.power[id]=(c.power[id]||0)+n}
const crownBasic=(c,u)=>c.volley.find(a=>a.id===u.id&&!a.special)
const crownFallen=(c,u)=>c.original.filter(a=>a.foe===u.foe&&!isCopy(a)&&!c.work[a.id].hp)
const crownDiagonal=(k,t)=>Math.abs(X(k)-X(t))===Math.abs(Y(k)-Y(t))
const crownRestore=(c,u,rank=4)=>{
 if(u.hp&&u.rank===rank&&c.promoted.has(u.id))u.ready=true
}
const coffinSlot=(marks,s)=>Number(marks.some(m=>m.kind==='coffin'&&+m.foe===s&&m.pending))
// Settle after deaths and rescues. A newly pending coffin gives the other
// side a whole planning round to reach it before Dracula can reappear.
function resolveCoffins(c,dead){
 for(let s=0;s<2;s++){
  const id=uid('dracula',s),v=c.work[id]
  let m=c.state.marks.find(g=>g.kind==='coffin'&&g.id===id)
  if(!m){
   if(!v||v.coffinPlaced||v.revived||c.round>=20)continue
   const first=c.entered.find(e=>e.id===id&&X(e.to)>0&&X(e.to)<6)
   const k=first?.to??v.k
   if(X(k)===0||X(k)===6)continue
   v.coffinPlaced=true
   m={kind:'coffin',id,foe:v.foe,k,returns:2,pending:false}
   c.event('coffin',id,{k,action:'placed'})
  }
  const {k,foe}=m
  const occupant=units(c.work).find(t=>t.hp&&t.k===k)
  if(occupant&&occupant.foe!==foe||c.entered.some(e=>e.to===k&&c.work[e.id].foe!==foe)){
   c.event('coffin',id,{k,action:'broken'})
   continue
  }
  if(m.pending){
   if(occupant||c.marks.some(g=>g.kind==='wall'&&g.k===k)){
    c.event('coffin',id,{k,action:'blocked'})
    continue
   }
   const team=c.state.teams[s],u=spawn('dracula',k,foe,3)
   u.ready=false
   u.revived=u.coffinPlaced=true
   if(team.rank&&team.captain==='dracula')u.rank=team.rank
   c.work[id]=u
   dead[s]=dead[s].filter(t=>t!=='dracula')
   for(let i=c.marks.length-1;i>=0;i--)if(c.marks[i].kind==='grave'&&c.marks[i].id===id)c.marks.splice(i,1)
   c.event('coffin',id,{k,action:'returned'})
   if(m.returns>1&&c.round<20)c.marks.push({...m,returns:m.returns-1,pending:false})
  }else if(c.round<20&&v){
   if(!v.hp){
    c.event('coffin',id,{k,action:'pending'})
    c.marks.push({...m,pending:true})
   }else if(progressOf(v)<6)c.marks.push(m)
  }
 }
}
const legendKits={
 anubis:{
  class:'Commander',
  awaken:'Each teammate who falls gives Anubis and every surviving teammate 1 shield next round.',
  ascend:'Your team gets +2 basic damage on or adjacent to a friendly grave.',
  plan:'Trade David or Werewolf in a useful lane. Take their place before reviving them.',
  counter:'Pull the attacker away or fight in a different lane.',
  protect(c,u){
   if(u.rank!==4||!crownLive(c,u))return
   for(const v of [u,...crownTeam(c,u)])if(c.state.marks.some(m=>m.kind==='grave'&&m.foe===u.foe&&distance(m.k,v.k)<=1))
    crownBonus(c,v.id,2)
  },
  end(c,u){
   if(!crownUp(c,u))return
   const n=crownFallen(c,u).length
   if(n)for(const v of [u,...crownTeam(c,u)])c.carry(v.id,n)
  }
 },
 apollo:{
  class:'Warrior',
  base:'Shoot up to 4 diagonal steps for 3. Fire through a teammate for 4. Enemies and cover block the shot.',
  awaken:'Diagonal basic hits deal 1 extra.',
  ascend:'Ready Sunshaft. It now fires down all four diagonals at once.',
  plan:'Line up a runner like Mulan between Apollo and his target to focus the light.',
  counter:'Stand in his row or column. An ability escape dodges the flash.',
  orders(options,u,board,round,index){
   if(!u.ready)return
   const hits=[]
   for(const v of index.sides[+!u.foe]){
    if(!crownDiagonal(u.k,v.k)||distance(u.k,v.k)>32||basicBlocker(board,u.k,v.k,index.tiles,u.foe))continue
    const relay=rays[u.k][v.k].some(k=>index.tiles[k]?.foe===u.foe)
    hits.push({victim:v.id,amount:relay?4:3})
   }
   // Replace the one-direction v12 options. Each named shot can still dodge.
   for(let i=options.length-1;i>=0;i--)if(options[i].skill)options.splice(i,1)
   for(const hit of hits)options.push({kind:'hit',skill:true,k:board[hit.victim].k,victim:hit.victim,
    hits:u.rank===4?hits:[hit]})
  },
  volley(c,u){
   const a=crownUp(c,u)&&crownBasic(c,u)
   if(a&&crownDiagonal(u.k,c.work[a.v].k))a.n++
  },
  end:crownRestore
 },
 ares:{
  class:'Warrior',
  awaken:'Gain 1 shield next round per teammate who deals HP damage, up to 2.',
  ascend:'Ready God of War. After each cast it returns three rounds later.',
  plan:'Send cheap attackers like David and Werewolf into the fight before War resolves.',
  counter:'Shield the marked fighters or wait to shoot after melee.',
  end(c,u){
   if(crownUp(c,u)){
    const sources=new Set()
    for(const a of c.damageLog)if(a.id!==u.id&&c.work[a.target].foe!==u.foe&&a.loss>0)sources.add(a.id)
    if(sources.size)c.carry(u.id,Math.min(2,sources.size))
   }
   if(!u.hp||u.rank!==4)return
   if(c.promoted.has(u.id))u.ready=true
   else if(c.used.has(u.id))u.warReady=c.round+3
   if(u.warReady<=c.round+1){u.ready=true;delete u.warReady}
  }
 },
 athena:{
  class:'Commander',
  awaken:'Start each round with 1 shield per adjacent teammate, up to 2.',
  ascend:'Ready Divine Phalanx. Both shielded fighters also get +2 basic damage this round.',
  plan:'Keep Robin and Tin beside Athena. Pick a round when both can strike.',
  counter:'Drag one partner out of formation or dodge their volley.',
  protect(c,u){
   if(!crownUp(c,u))return
   c.shield(u.id,Math.min(2,crownTeam(c,u).filter(v=>distance(u.k,v.k)===1).length))
   if(u.rank===4&&c.skill(u.id)){
    const o=c.orders[u.id]
    for(const id of [o.victim,o.other])crownBonus(c,id,2)
   }
  },
  end:crownRestore
 },
 genie:{
  class:'Commander',wordingOnly:true,
  base:'Grant a teammate within 2 tiles one wish. Life heals 4. Power adds 2 basic damage now. Freedom moves them one tile without scoring.',
  awaken:'When a teammate spends a charge, give them 2 shield next round.',
  ascend:'Ready Three Wishes. A wish grants all teammates within 2 tiles a shield of 2.',
  plan:'Pair with frontliners like Mulan and Spartacus who spend charges under fire.',
  counter:'Hit before the shield arrives or split the group.',
  protect(c,u){
   if(u.rank===4&&c.skill(u.id))for(const v of crownTeam(c,u))if(distance(u.k,v.k)<=4)c.shield(v.id,2)
  },
  end(c,u){
   crownRestore(c,u)
   if(crownUp(c,u))for(const v of crownTeam(c,u))if(c.used.has(v.id))c.carry(v.id,2)
  }
 },
 hades:{
  class:'Warrior',
  base:'Fire from up to two different empty allied graves for 2 each. Shades use their old sight and range, with at least 2 range.',
  awaken:'Each round a teammate falls, ready Army of the Underworld.',
  ascend:'Ready the Army. Its shades now hit for 3 through shields.',
  plan:'Send cheap fighters like Cheshire forward. Leave their graves empty for crossfire.',
  counter:'Occupy graves or block their lines. Drop Hades before his army grows.',
  orders(options,u,board,round,index){
   if(!u.ready)return
   const shots=[]
   for(const g of index.marks){
    if(g.kind!=='grave'||g.foe!==u.foe||index.tiles[g.k]||index.walls.has(g.k))continue
    const reach=Math.max(2,cards[g.id][4])
    for(const t of index.sides[+!u.foe])if(distance(g.k,t.k)<=reach*reach&&!blocker(board,g.k,t.k,index.tiles))
     shots.push({victim:t.id,amount:u.rank===4?3:2,grave:g.k,spirit:g.id})
   }
   for(let i=options.length-1;i>=0;i--)if(options[i].skill)options.splice(i,1)
   const fire=hits=>options.push({kind:'hades',k:board[hits[0].victim].k,skill:true,
    victim:hits[0].victim,hits,pierce:u.rank===4})
   for(const [i,a] of shots.entries()){
    fire([a])
    for(const b of shots.slice(i+1))if(a.grave!==b.grave)fire([a,b])
   }
  },
  end(c,u){
   crownRestore(c,u)
   if(crownUp(c,u)&&crownFallen(c,u).length)u.ready=true
  }
 },
 heimdall:{
  class:'Commander',
  awaken:'While in his two home columns, gain 2 shield each round.',
  ascend:'Ready Bifröst. Landing deals 3 to every enemy within 2 tiles.',
  plan:'Let Gingerbread Man race ahead. Save Heimdall to guard a threatened goal.',
  counter:'Threaten opposite ends of the home edge or contest the landing.',
  protect(c,u){if(crownUp(c,u)&&progressOf(u)<=1)c.shield(u.id,2)},
  volley(c,u){
   if(c.stage===0&&u.rank===4&&crownFlight(c,u))
    for(const v of crownEnemies(c,u))if(distance(u.k,v.k)<=4)c.queue(u.id,v.id,3,true,false,true)
  },
  end:crownRestore
 },
 hercules:{
  class:'Warrior',
  awaken:'Basics hit for 2 extra if another enemy stands directly behind the target.',
  ascend:'Ready Earthshaker. Punch through shields for 5, or 5 and 4 on a collision.',
  plan:'Use Hook to line up a double hit. Keep a second threat in the same lane.',
  counter:'Stagger your fighters and leave a free tile behind the defender.',
  volley(c,u){
   const a=crownUp(c,u)&&crownBasic(c,u)
   if(a){
    const k=c.work[a.v].k,behind=offset(k,k-u.k)
    if(crownEnemies(c,u).some(v=>v.k===behind))a.n+=2
   }
  },
  orders(options,u){
   if(u.rank===4)for(const o of options)if(o.skill){
    o.pierce=true
    o.hits.forEach((h,i)=>{h.amount=5-i})
   }
  },
  end:crownRestore
 },
 hermes:{
  class:'Conqueror',
  awaken:'After a normal sidestep, give every teammate in the new row 2 shield next round.',
  ascend:'Ready Wings. Fly to any row. Both travelers gain 2 shield on landing.',
  plan:'Fly a strong runner like Aladdin to a clear lane and race together.',
  counter:'Leave no pair of open squares or contest one landing with a jump.',
  orders(options,u,board,round,index){
   if(u.rank!==4||!u.ready||u.frozen)return
   const free=k=>k>=0&&k<49&&!index.tiles[k]&&!index.walls.has(k)
   for(const v of index.sides[+u.foe])if(!v.frozen&&distance(u.k,v.k)===1){
    for(const n of [-6,-5,-4,4,5,6]){
     const to=u.k+7*n,landing=v.k+7*n
     if(free(to)&&free(landing))options.push({kind:'walk',k:to,to,skill:true,landing,victim:v.id,
      link:v.id,order:{kind:'hold',k:v.k}})
    }
   }
  },
  volley(c,u){
   if(c.stage===0&&u.rank===4&&crownFlight(c,u)){
    c.shield(u.id,2)
    c.shield(c.orders[u.id].victim,2)
   }
  },
  end(c,u){
   crownRestore(c,u)
   if(crownUp(c,u)&&crownStep(c,u)&&Y(u.k)!==Y(c.board[u.id].k))
    for(const v of crownTeam(c,u))if(Y(u.k)===Y(v.k))c.carry(v.id,2)
  }
 },
 loki:{
  class:'Commander',
  base:'Swap two adjacent enemies before melee. A successful swap cancels their normal steps and weakens both basics by 1 this round.',
  awaken:'Loki’s basic hits deal 1 extra to enemies next to a teammate of theirs.',
  ascend:'Ready Switch Places. Swapped enemies also take 2 each.',
  plan:'Use Piper to herd two rivals together, then switch their firing lanes.',
  counter:'Stagger your attackers or use a movement ability to contest the swap.',
  volley(c,u){
   if(!c.active(u.id))return
   const a=u.rank>=3&&crownBasic(c,u)
   if(a&&crownEnemies(c,u).some(v=>distance(v.k,c.work[a.v].k)===1))a.n++
   for(const m of c.entered)if(m.source===u.id){
    for(const h of c.volley)if(!h.special&&h.id===m.id)h.n=Math.max(0,h.n-1)
    if(c.stage===0&&u.rank===4)c.queue(u.id,m.id,2,true,false,true)
   }
  },
  end:crownRestore
 },
 merlin:{
  class:'Commander',
  awaken:'Each named basic aimed at a teammate gives them 1 shield, up to 2.',
  ascend:'Ready Foresight. Every successful blink restores it again.',
  plan:'Bait focus fire on a runner like Mulan. Keep a safe landing open.',
  counter:'Aim at empty tiles or use a signature instead of focusing one target.',
  protect(c,u){
   if(!crownUp(c,u))return
   for(const v of crownTeam(c,u)){
    const shots=c.original.filter(a=>c.basic(a.id)&&c.orders[a.id].victim===v.id).length
    if(shots)c.shield(v.id,Math.min(2,shots))
   }
  },
  end(c,u){
   crownRestore(c,u)
   if(u.rank===4&&crownLive(c,u)&&crownFlight(c,u))u.ready=true
  }
 },
 michael:{
  class:'Commander',
  base:'Give wounded teammates within 2 tiles 1 shield each round. Guardian Wings shields an adjacent ally for 4. If it absorbs a hit, deal 1 to enemies beside Michael.',
  awaken:'Your protection for wounded teammates increases to 2 shield.',
  ascend:'Ready Guardian Wings. Each basic aimed at an adjacent teammate also gives its target 2 shield.',
  plan:'Escort fragile attackers like Jekyll. Keep Michael close enough to retaliate.',
  counter:'Pull Michael away, use signatures or aim at his own tile.',
  protect(c,u){
   if(!crownLive(c,u))return
   for(const v of crownTeam(c,u)){
    const d=distance(u.k,v.k)
    if(d<=4&&hurt(c.board[v.id]))c.shield(v.id,u.rank>=3?2:1)
    if(u.rank===4&&d===1)for(const a of c.original)if(c.basic(a.id)&&c.orders[a.id].victim===v.id)c.shield(v.id,2)
   }
  },
  end:crownRestore
 },
 poseidon:{
  class:'Commander',
  base:'Push enemies in a 3-tile row or column one tile home, or pull them one tile toward Poseidon, changing rows first. Blocked enemies take 2.',
  awaken:'Basic hits deal 2 extra to enemies who moved this round.',
  ascend:'Ready Breaking Wave. Swept enemies take 2 as well. Blocked enemies take 4.',
  plan:'Use Hook and Piper to feed him targets. Drive rivals into a wall of defenders.',
  counter:'Leave room to slide or use a jump out of the chosen strip.',
  volley(c,u){
   if(!crownLive(c,u))return
   const a=u.rank>=3&&crownBasic(c,u)
   if(a&&c.entered.some(m=>m.id===a.v))a.n+=2
   if(c.stage!==0||!c.skill(u.id))return
   const o=c.orders[u.id],d=waveAxis(o)
   for(const v of crownEnemies(c,u)){
    const swept=c.entered.some(m=>m.id===v.id&&m.source===u.id)
    // The wave reads the board after escapes, before ordinary ability landings.
    const arrived=c.entered.some(m=>m.id===v.id&&!['houdini','merlin'].includes(baseId(m.source)))
    const blocked=!arrived&&[o.k-d,o.k,o.k+d].includes(v.k)
    const n=(blocked?2:0)+(u.rank===4&&(blocked||swept)?2:0)
    if(n)c.queue(u.id,v.id,n,true,false,true)
   }
  },
  end:crownRestore
 },
 santa:{
  class:'Commander',
  base:'Heal up to three wounded teammates in different rows for 2. At each round end, heal teammates in Santa’s row for 1.',
  awaken:'His end-of-round heal reaches the rows above and below him too.',
  ascend:'Ready Special Delivery. Each recipient also gains 3 shield.',
  plan:'Spread a sturdy team across lanes. Bring wounded allies back to Santa.',
  counter:'Concentrate damage in one lane or finish a fighter in one volley.',
  protect(c,u){
   if(c.skill(u.id))for(const id of c.orders[u.id].targets){
    c.heal(id,1)
    if(u.rank===4)c.shield(id,3)
   }
  },
  end(c,u){
   crownRestore(c,u)
   if(crownLive(c,u))for(const v of crownTeam(c,u))
    if(Math.abs(Y(v.k)-Y(u.k))<=Number(u.rank>=3))c.heal(v.id,1)
  }
 },
 thor:{
  class:'Warrior',
  awaken:'A basic swing also hits other enemies adjacent to Thor for 1.',
  ascend:'Ready Mjölnir when it returns, or now if already home. The throw deals 2 extra on its path.',
  plan:'Use pulls to surround Thor. Move him across a lane for the return.',
  counter:'Step off the return path and finish Thor before he catches it.',
  volley(c,u){
   if(!crownUp(c,u))return
   const a=crownBasic(c,u)
   if(a)for(const v of crownEnemies(c,u))if(v.id!==a.v&&distance(v.k,u.k)===1)c.queue(u.id,v.id,1,true,false,true)
   if(c.stage===0&&u.rank===4&&c.skill(u.id)){
    const from=c.board[u.id].k,to=c.orders[u.id].k
    for(const h of c.volley)if(h.id===u.id&&(c.work[h.v].k===to||rays[from][to].includes(c.work[h.v].k)))h.n+=2
   }
  },
  end(c,u){
   if(u.rank!==4||!u.hp||c.ko.has(u.id))return
   const hammer=m=>m.id===u.id&&m.kind==='hammer'
   if(!c.skill(u.id)&&!c.marks.some(hammer)&&(c.promoted.has(u.id)||c.state.marks.some(m=>hammer(m)&&m.due)))u.ready=true
  }
 },
 // Rare captains
 achilles:{
  class:'Warrior',title:'Achilles’ Heel',
  base:'Passive. Block all damage from straight ahead in your row. A basic targeting you from any of the three tiles behind you kills through shields. Even melee can hit those diagonals.',
  awaken:'Block damage from anywhere in front, including diagonals.',
  ascend:'Only damage from behind can hurt you. The three heel tiles stay lethal.',
  plan:'Hug the edge to expose fewer tiles. Keep an ally behind you as you advance.',
  counter:'Leap over him, then attack from his heel next round. Side hits work until IV. Pulls and freezes still work.',
  // Use the impact origin for remote strikes. Only IV blocks a sourceless hazard.
  guards(u,k){
   if(k==null)return u.rank===4
   const depth=(X(k)-X(u.k))*forward(u)
   return u.rank===4?depth>=0:depth>0&&(u.rank===3||Y(k)===Y(u.k))
  }
 },
 arthur:{
  class:'Conqueror',
  awaken:'Teammates stepping forward and ending within 2 gain 2 shield next round.',
  ascend:'Ready Round Table. Teammates within 2 get +1 basic damage.',
  plan:'March beside Mulan and Robin. Cash in the formation when they can strike together.',
  counter:'Contest Arthur’s step or use a splash attack on the group.',
  protect(c,u){
   if(u.rank!==4||!crownLive(c,u))return
   const guests=crownTeam(c,u).filter(v=>distance(u.k,v.k)<=4)
   for(const v of guests)crownBonus(c,v.id,1)
  },
  end(c,u){
   crownRestore(c,u)
   if(crownUp(c,u))for(const v of crownTeam(c,u))
    if(crownAdvance(c,v)&&distance(u.k,v.k)<=4)c.carry(v.id,2)
  }
 },
 baba:{
  class:'Commander',
  base:'Swap with a teammate on Hold within 2. Give them 3 shield.',
  awaken:'Teammates on Hold within 2 heal 2 at round end.',
  ascend:'Ready Walking Hut. A successful swap readies it again and gives Baba 3 shield on landing.',
  plan:'Move a wounded runner to safety. Let them rest beside the hut.',
  counter:'Contest the swap with a pull or target Baba before she can heal anyone.',
  protect(c,u){if(c.skill(u.id))c.shield(c.orders[u.id].victim,2)},
  volley(c,u){
   if(c.stage===0&&u.rank===4&&crownFlight(c,u))c.shield(u.id,3)
  },
  end(c,u){
   crownRestore(c,u)
   if(!crownUp(c,u))return
   if(u.rank===4&&crownFlight(c,u))u.ready=true
   for(const v of crownTeam(c,u))if(c.holding(v.id)&&distance(v.k,u.k)<=4)c.heal(v.id,2)
  }
 },
 cerberus:{
  class:'Warrior',
  awaken:'On Hold, bite enemies who entered his bite zone this round for 2 after Move.',
  ascend:'Ready Three Heads. A basic also bites every other enemy in the zone for 2.',
  plan:'Guard a lane with Cerberus and pull runners into the jaws with Piper.',
  counter:'Approach from the side or shoot over the guarded zone.',
  move(c,u){
   if(!crownUp(c,u)||!c.holding(u.id))return
   for(const v of crownEnemies(c,u))if(!inBiteZone(c.board[u.id],c.board[v.id].k,false)&&inBiteZone(u,v.k,false)&&
    c.entered.some(m=>m.id===v.id))c.late(u.id,v.id,2,'cerberus')
  },
  volley(c,u){
   const a=u.rank===4&&crownLive(c,u)&&crownBasic(c,u)
   if(a)for(const v of crownEnemies(c,u))if(v.id!==a.v&&inBiteZone(u,v.k,false))c.queue(u.id,v.id,2,true,false,true)
  },
  end:crownRestore
 },
 cheshire:{
  class:'Conqueror',
  awaken:'When a normal step dodges a named basic shot, heal 2 at round end.',
  ascend:'Ready Only a Grin. Stepping out of a named shot’s path restores it again.',
  plan:'Invite a shot and change lanes. Run straight when the enemy aims wide.',
  counter:'Use a prediction shot on his landing or block the forward step.',
  end(c,u){
   crownRestore(c,u)
   if(!crownUp(c,u)||!crownStep(c,u))return
   if(c.original.some(a=>c.basic(a.id)&&c.orders[a.id].victim===u.id&&basicRange(a)>1&&!c.orders[a.id].assist&&
    c.work[a.id].hp&&c.active(a.id)&&!c.cancel.has(a.id)&&!onShotPath(c.work[a.id].k,c.board[u.id].k,u.k))){
    c.heal(u.id,2)
    if(u.rank===4)u.ready=true
   }
  }
 },
 cyclops:{
  class:'Warrior',
  awaken:'Basic shots over a teammate deal 2 extra.',
  ascend:'Ready Boulder. Its impact also hits enemies adjacent to the target for 2.',
  plan:'Keep Tin in front of Cyclops as a living rampart.',
  counter:'Sidestep the straight shot or break up the pair with a pull.',
  volley(c,u){
   if(!crownUp(c,u))return
   const a=crownBasic(c,u)
   if(a&&crownTeam(c,u).some(v=>rays[u.k][c.work[a.v].k].includes(v.k)))a.n+=2
   if(u.rank===4&&c.stage===0&&c.skill(u.id)&&c.volley.some(h=>h.id===u.id&&h.special)){
    const k=c.orders[u.id].k
    for(const v of crownEnemies(c,u))if(distance(k,v.k)===1)c.queue(u.id,v.id,2,true,false,true)
   }
  },
  end:crownRestore
 },
 dracula:{
  class:'Warrior',
  base:'Bite an adjacent enemy for 2 and heal the damage dealt. Leave a coffin on your first interior tile. After falling, return there at the end of the next round with 3 HP and Bite spent, up to twice.',
  awaken:'If a basic draws blood, heal 1 at round end.',
  ascend:'Ready Night Bite. Whenever Dracula draws blood, all adjacent teammates heal 2 at round end.',
  plan:'Guard the coffin with Leonidas. A return reserves one slot and needs the tile clear.',
  counter:'Step onto the coffin to break it permanently, even while Dracula lives.',
  end(c,u){
   crownRestore(c,u)
   if(!crownUp(c,u)||!c.damageLog.some(a=>a.id===u.id&&a.loss>0))return
   if(c.basic(u.id))c.heal(u.id,1)
   if(u.rank===4)for(const v of crownTeam(c,u))if(distance(u.k,v.k)===1)c.heal(v.id,2)
  }
 },
 genghis:{
  class:'Conqueror',
  base:'Hit an adjacent enemy for 1. Deal 3 if another teammate is adjacent to them, or 5 if directly opposite you.',
  awaken:'Basics deal 2 extra to enemies adjacent to a teammate of Genghis.',
  ascend:'Ready Encircle. All teammates get the same flanking bonus when another ally is adjacent to their target.',
  plan:'Bring mobile riders like Mulan and Aladdin to flank a defender.',
  counter:'Clear out the flanker or move one tile before the shot lands.',
  orders(options,u,board,round,index){
   for(const o of options)if(o.skill){
    if(o.hits[0].amount===4)o.hits[0].amount=5
    else if(index.sides[+u.foe].some(v=>v.id!==u.id&&distance(v.k,o.k)===1))o.hits[0].amount=3
   }
  },
  volley(c,u){
   if(!crownUp(c,u))return
   const team=[u,...crownTeam(c,u)]
   for(const a of c.volley)if(!a.special&&c.work[a.id].foe===u.foe&&(u.rank===4||a.id===u.id)&&
    team.some(v=>v.id!==a.id&&distance(v.k,c.work[a.v].k)===1))a.n+=2
  },
  end:crownRestore
 },
 gilgamesh:{
  class:'Warrior',
  awaken:'Start with 2 shield when no teammate shares his row.',
  ascend:'Ready Stand Alone. When alone in his row, his basic also hits enemies touching the target for 2.',
  plan:'Pressure two lanes at once. Send other fighters away from his row.',
  counter:'Pull an ally into his row or meet him with a lone ranged attacker.',
  protect(c,u){
   if(crownUp(c,u)&&!crownTeam(c,u).some(v=>Y(v.k)===Y(u.k)))c.shield(u.id,2)
  },
  volley(c,u){
   const a=u.rank===4&&crownLive(c,u)&&crownBasic(c,u)
   if(a&&!crownTeam(c,u).some(v=>Y(v.k)===Y(u.k)))for(const v of crownEnemies(c,u))
    if(v.id!==a.v&&distance(c.work[a.v].k,v.k)<=2)c.queue(u.id,v.id,2,true,false,true)
  },
  end:crownRestore
 },
 holmes:{
  class:'Commander',
  awaken:'Ready Deduction. Correct predictions deal 2 to the suspect and restore the charge.',
  ascend:'Ready Deduction every round. Correct predictions now hit for 3.',
  plan:'Force a predictable response with a runner one step away from scoring.',
  counter:'Change orders or Hold to deny both the hit and the shield.',
  volley(c,u){
   if(!crownUp(c,u)||c.stage!==0||!c.skill(u.id))return
   const o=c.orders[u.id]
   if(crownSolved(c,o))c.queue(u.id,o.victim,u.rank===4?3:2)
  },
  end(c,u){
   if(u.rank===4)u.ready=true
   else crownRestore(c,u,3)
   if(crownUp(c,u)&&c.skill(u.id)&&crownSolved(c,c.orders[u.id]))u.ready=true
  }
 },
 jekyll:{
  class:'Warrior',
  awaken:'While transformed, heal 2 at round end on Hold.',
  ascend:'Hyde’s basic attacks pierce shields. If still Jekyll, transform for free.',
  plan:'Let Florence keep him alive through the change. Punish shielded defenders.',
  counter:'Strike during Transformation or when he pauses to recover.',
  protect(c,u){
   if(u.rank===4&&c.promoted.has(u.id)&&!u.bonus){
    u.bonus=2
    u.ready=false
    crownBonus(c,u.id,2)
   }
  },
  volley(c,u){
   const a=u.rank===4&&u.bonus&&crownBasic(c,u)
   if(a)a.pierce=true
  },
  end(c,u){if(crownUp(c,u)&&u.bonus&&c.holding(u.id))c.heal(u.id,2)}
 },
 joan:{
  class:'Conqueror',
  awaken:'Teammates ahead of Joan gain 1 shield next round.',
  ascend:'Ready Rally. Her forward step also heals every teammate ahead for 2.',
  plan:'Send fast runners up front, keeping Joan just behind the lead.',
  counter:'Contest her advance or force her past the teammate she needs to save.',
  end(c,u){
   crownRestore(c,u)
   if(crownUp(c,u))for(const v of crownTeam(c,u))if(progressOf(v)>progressOf(u)){
    c.carry(v.id,1)
    if(u.rank===4&&crownAdvance(c,u))c.heal(v.id,2)
   }
  }
 },
 medusa:{
  class:'Commander',
  awaken:'Basic hits directly ahead deal 2 extra.',
  ascend:'Ready Petrification. Her gaze now reaches 3 tiles in any straight row or column.',
  plan:'Freeze the lead runner and cover their lane with Robin.',
  counter:'Approach diagonally or hide behind a teammate.',
  volley(c,u){
   const a=crownUp(c,u)&&crownBasic(c,u)
   if(a&&Y(u.k)===Y(c.work[a.v].k)&&(c.work[a.v].k-u.k)*forward(u)>0)a.n+=2
  },
  orders(options,u,board,round,index){
   if(!u.ready||u.rank!==4)return
   for(const v of index.sides[+!u.foe])if(straight(u.k,v.k)&&distance(u.k,v.k)<=9&&
    !blocker(board,u.k,v.k,index.tiles)&&!options.some(o=>o.skill&&o.victim===v.id))
    options.push({kind:'stone',k:v.k,victim:v.id,skill:true})
  },
  end:crownRestore
 },
 midas:{
  class:'Commander',
  awaken:'Each 3 energy banked before orders gives Midas 1 shield this round.',
  ascend:'Ready Golden Touch. Adjacent teammates share his treasury shield.',
  plan:'Bank energy for a guarded advance, then spend it on reinforcements.',
  counter:'Hit the formation after a big purchase or steal shields with Lupin.',
  protect(c,u){
   if(!crownUp(c,u))return
   const n=Math.floor(c.state.teams[+u.foe].energy/3)
   if(!n)return
   c.shield(u.id,n)
   if(u.rank===4)for(const v of crownTeam(c,u))if(distance(u.k,v.k)===1)c.shield(v.id,n)
  },
  end:crownRestore
 },
 minotaur:{
  class:'Conqueror',
  awaken:'After stepping forward, gain 2 shield next round.',
  ascend:'Ready Bull Rush. When Bull Rush moves you, hit enemies directly above and below the landing for 2.',
  plan:'Open a path with Piper, then rush past a crowded flank.',
  counter:'Contest the landing or pin him against the front line.',
  volley(c,u){
   if(u.rank===4&&c.stage===0&&crownFlight(c,u))for(const v of crownEnemies(c,u))
    if(X(u.k)===X(v.k)&&distance(u.k,v.k)===1)c.queue(u.id,v.id,2,true,false,true)
  },
  end(c,u){
   crownRestore(c,u)
   if(crownUp(c,u)&&crownAdvance(c,u))c.carry(u.id,2)
  }
 },
 odysseus:{
  class:'Conqueror',wordingOnly:true,
  base:'Through round 12, pay a recruit’s cost to hide them in a horse on an empty adjacent tile outside columns A and G. They use one of your six slots and can act next round.',
  awaken:'On Hold, give adjacent teammates +1 basic damage.',
  ascend:'Step beside a teammate for 1 shield next round, or follow into their old tile for 3. Applies to your whole team.',
  plan:'Deliver a fighter by horse, then follow the leader in a tight column.',
  counter:'Block the first walker. The whole chain loses its protection.',
  protect(c,u){
   if(crownUp(c,u)&&c.holding(u.id))for(const v of crownTeam(c,u))if(distance(v.k,u.k)===1)crownBonus(c,v.id,1)
  },
  end(c,u){
   if(u.rank!==4||!crownLive(c,u))return
   const crew=[u,...crownTeam(c,u)]
   for(const v of crew)if(crownStep(c,v)){
    if(c.orders[v.id]?.follow)c.carry(v.id,3)
    else if(crew.some(t=>distance(t.k,v.k)===1))c.carry(v.id,1)
   }
  }
 },
 pegasus:{
  class:'Conqueror',
  awaken:'When Pegasus steps into a new row, heal adjacent teammates for 1 at round end.',
  ascend:'Ready Air Lift. Carry any teammate within 3 tiles and heal them for 3 on landing.',
  plan:'Race ahead and fly a slow ally like Tin up to the front.',
  counter:'Fill both squares beside Pegasus or contest the landing.',
  orders(options,u,board,round,index){
   if(!u.ready||u.rank!==4)return
   for(const v of index.sides[+u.foe])if(u.id!==v.id&&distance(u.k,v.k)<=9)
    for(const landing of [offset(u.k,-7),offset(u.k,7)])if(landing!=null&&!index.tiles[landing]&&!index.walls.has(landing)&&
     !options.some(o=>o.skill&&o.victim===v.id&&o.landing===landing))
     options.push({kind:'pegasus',k:v.k,skill:true,victim:v.id,landing})
  },
  volley(c,u){
   if(c.stage===0&&u.rank===4&&crownFlight(c,u))c.heal(c.orders[u.id].victim,3)
  },
  end(c,u){
   crownRestore(c,u)
   if(crownUp(c,u)&&crownStep(c,u)&&Y(c.board[u.id].k)!==Y(u.k))
    for(const v of crownTeam(c,u))if(distance(u.k,v.k)===1)c.heal(v.id,1)
  }
 },
 perseus:{
  class:'Conqueror',
  awaken:'On a normal forward order, start with 2 shield.',
  ascend:'Mirror Shield is ready again after every round.',
  plan:'Advance under fire, then reflect predictable attacks while a second runner slips by.',
  counter:'Use melee strikes or move instead of firing into the mirror.',
  protect(c,u){
   const o=c.orders[u.id]
   if(crownUp(c,u)&&!o?.skill&&o?.to===u.k+forward(u))c.shield(u.id,2)
  },
  end(c,u){if(u.hp&&u.rank===4)u.ready=true}
 },
 peter:{
  class:'Conqueror',
  base:'A teammate within 2 spends their order jumping over an adjacent fighter, friend or foe, into an empty tile short of goal.',
  awaken:'After a successful jump or follow behind Peter, both gain 1 shield next round.',
  ascend:'Ready Happy Thought. A successful jump gives the jumper 3 shield on landing and restores the charge.',
  plan:'Make a line of cheap allies. Leap over the leader, then follow to regroup.',
  counter:'Occupy the landing or use an ability to contest it.',
  volley(c,u){
   if(u.rank===4&&c.stage===0&&crownFlight(c,u))c.shield(c.orders[u.id].victim,3)
  },
  end(c,u){
   crownRestore(c,u)
   if(!crownUp(c,u))return
   if(u.rank===4&&crownFlight(c,u))u.ready=true
   for(const v of crownTeam(c,u))if(c.orders[v.id]?.follow===u.id&&crownStep(c,v)||
      c.entered.some(e=>e.source===u.id&&e.id===v.id&&e.stage===0)){
    c.carry(v.id,1)
    c.carry(u.id,1)
   }
  }
 },
 snowqueen:{
  class:'Commander',
  awaken:'After a normal step, leave ice that freezes the first enemy to enter her old tile.',
  ascend:'Ready Ice Wall. Enemies ending adjacent to either new wall tile freeze next round.',
  plan:'Lead a chase into the ice. Close the escape route with a wall.',
  counter:'Take a different lane or leave a gap beside the wall.',
  end(c,u){
   crownRestore(c,u)
   if(!crownUp(c,u))return
   const k=c.board[u.id].k
   if(crownStep(c,u)&&!c.marks.some(m=>m.kind==='ice'&&m.k===k&&m.foe===u.foe))c.mark(u.id,'ice',{k})
   if(u.rank===4&&c.skill(u.id)){
    const o=c.orders[u.id]
    for(const v of crownEnemies(c,u))if(c.active(v.id)&&(distance(o.k,v.k)===1||distance(o.second,v.k)===1))v.frozen=true
   }
  }
 },
 suntzu:{
  class:'Commander',
  awaken:'Teammates hit isolated enemies with basics for 1 extra. Diagonals count as company.',
  ascend:'Ready Divide. When the pair stays together, hit every other enemy touching either of them for 2.',
  plan:'Force a choice between standing alone and risking a grouped strike.',
  counter:'Use an ability move to split the chosen pair before Divide lands.',
  volley(c,u){
   if(!crownUp(c,u))return
   for(const a of c.volley)if(!a.special&&a.id!==u.id&&c.work[a.id].foe===u.foe&&
    !crownEnemies(c,u).some(v=>v.id!==a.v&&distance(v.k,c.work[a.v].k)<=2))a.n++
   if(u.rank===4&&c.stage===0&&c.skill(u.id)){
    const {victim,other}=c.orders[u.id],x=c.work[victim],y=c.work[other]
    if(!c.active(victim)||!c.active(other)||distance(x.k,y.k)>2)return
    for(const v of crownEnemies(c,u))if(v.id!==victim&&v.id!==other&&Math.min(distance(x.k,v.k),distance(y.k,v.k))<=2)
     c.queue(u.id,v.id,2,true,false,true)
   }
  },
  end:crownRestore
 },
 tesla:{
  class:'Commander',
  awaken:'Ready Static Trap whenever an adjacent teammate spends a charge.',
  ascend:'Ready Static Trap. Electrify every empty adjacent tile at once.',
  plan:'Use a support crew of cheap casters to keep a choke point electrified.',
  counter:'Wait out the traps or pass diagonally with Flank.',
  protect(c,u){
   if(u.rank!==4||!c.skill(u.id))return
   for(const k of neighbors[u.k])if(k!==c.orders[u.id].k&&!lookup(c.board,k)&&!c.state.marks.some(m=>m.kind==='wall'&&m.k===k))
    c.mark(u.id,'trap',{k})
  },
  end(c,u){
   crownRestore(c,u)
   if(crownUp(c,u)&&c.original.some(v=>v.foe===u.foe&&distance(c.board[u.id].k,v.k)===1&&c.used.has(v.id)))u.ready=true
  }
 },
 werewolf:{
  class:'Warrior',
  awaken:'Basics deal 2 extra to enemies who lost HP last round.',
  ascend:'Ready Blood Hunt. Each enemy defeat restores the hunt and heals Werewolf for 2 at round end.',
  plan:'Use cheap shots from David to open wounds. Finish targets in melee.',
  counter:'Do not leave weakened fighters in reach. Focus the wolf before he feeds.',
  volley(c,u){
   const a=crownUp(c,u)&&crownBasic(c,u)
   if(a&&c.board[a.v].lost)a.n+=2
  },
  end(c,u){
   crownRestore(c,u)
   if(u.rank!==4||!crownLive(c,u))return
   const n=c.original.filter(v=>v.foe!==u.foe&&!isCopy(v)&&!c.work[v.id].hp).length
   if(n){u.ready=true;c.heal(u.id,n*2)}
  }
 },
 witch:{
  class:'Commander',
  base:'Strike the rearmost enemy in a row for 2, plus 1 per other enemy in that row.',
  awaken:'Basics deal 1 extra to a target with another enemy ahead in its row.',
  ascend:'Ready Winged Monkeys. Also strike the rear of every other crowded enemy row.',
  plan:'Herd the opposing team into rows with Piper. Punish defenders hiding in back.',
  counter:'Spread out across rows or jump away before the monkeys arrive.',
  orders(options,u,board,round,index){
   if(!u.ready)return
   const enemies=index.sides[+!u.foe]
   const orders=options.filter(o=>o.skill)
   for(const v of enemies)if(!enemies.some(t=>v!==t&&Y(t.k)===Y(v.k))){
    const solo={kind:'hit',skill:true,k:v.k,victim:v.id}
    orders.push(solo)
    options.push(solo)
   }
   const hits=orders.map(o=>({victim:o.victim,amount:1+enemies.filter(v=>Y(v.k)===Y(o.k)).length}))
   orders.forEach((o,i)=>{o.hits=hits.filter((h,j)=>i===j||u.rank===4&&h.amount>=3)})
  },
  volley(c,u){
   const a=crownUp(c,u)&&crownBasic(c,u)
   if(a&&crownEnemies(c,u).some(v=>Y(v.k)===Y(c.work[a.v].k)&&progressOf(v)>progressOf(c.work[a.v])))a.n++
  },
  end:crownRestore
 }
}
function crownSolved(c,o){
 const action=c.orders[o.victim]
 const guess=action?.skill?'Skill':c.basic(o.victim)?'Attack':action?.to!=null?'Move':'Hold'
 return c.active(o.victim)&&guess===o.choice
}
