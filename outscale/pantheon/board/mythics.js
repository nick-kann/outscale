// The six Mythics in the captain experiment. New orders are generated from
// the public board. Validation reconstructs hits, amounts and routes by key.
function readyAscension(c,u){
 if(c.promoted.has(u.id)&&u.rank===4&&u.hp)u.ready=true
}

// A route has at most four victims and one conductor. Offer the strongest
// direct and relayed options, so a phone never needs a branching path picker.
function lightningOrders(options,u,board,round,index){
 // Tied routes must give a guest the same relay in both orientations.
 const byTile=(a,b)=>Y(a.k)-Y(b.k)||(u.foe?b.k-a.k:a.k-b.k)
 const friends=index.sides[+u.foe].filter(a=>a.id!==u.id).sort(byTile)
 const foes=index.sides[+!u.foe].slice().sort(byTile)
 for(const o of options.slice())if(o.skill){
  const best=[null,null],limit=u.rank===4?4:3
  function visit(t,hits,score,relay,via){
   const next=hits.concat({victim:t.id,amount:4-hits.length})
   const value=score+10+Number(t.hp<=4-hits.length)
   const slot=Number(!!relay)
   if(!best[slot]||best[slot].value<value)best[slot]={hits:next,value,relay,via}
   if(next.length===limit)return
   for(const v of foes)if(!next.some(h=>h.victim===v.id)){
    if(distance(t.k,v.k)<=2)visit(v,next,value,relay,via)
    else if(!relay){
     const bridge=friends.find(a=>distance(a.k,t.k)<=2&&distance(a.k,v.k)<=2)
     if(bridge)visit(v,next,value,bridge,next.length)
    }
   }
  }
  visit(board[o.victim],[],0)
  o.hits=best[0].hits
  o.choice='Direct'
  if(best[1]){
   const {hits,relay,via}=best[1]
   options.push({...o,hits,other:relay.id,via,choice:'Via '+label(relay.k)})
  }
 }
}

// An ordinary Zeus hit must remove HP first. Read ties and touching enemies
// before any hit in the volley, even when the basic itself gets redirected.
function staticTargets(work,original,volley,ignored){
 const byVictim={}
 for(const a of volley)if(!a.special&&baseId(a.id)==='zeus'&&work[a.id].rank>=3){
  const foes=original.filter(t=>t.foe!==work[a.id].foe).map(t=>work[t.id])
   .filter(t=>t.hp&&!ignored(t.id,true)).sort((p,q)=>p.hp-q.hp||p.k-q.k)
  for(const t of foes)byVictim[t.id]=foes.find(v=>v!==t&&distance(v.k,t.k)<=2)?.id
 }
 return byVictim
}

function gungnirOrders(options,u,board,round,index){
 for(const o of options.slice()){
  if(o.skill){
   if(u.rank===4){
    o.column=X(o.k)
    o.choice='Cross'
   }else{
    o.choice='Row '+(Y(o.k)+1)
    options.push({...o,mark:undefined,column:X(o.k),choice:'Column '+label(o.k)[0]})
   }
  }
  if(!o.tileShot||!(u.rank>=3))continue
  // Only expand primary predictions that legal() was asked to consider.
  // The backup must be a legal prediction even when validating one tile.
  const {tiles}=index
  for(const k of cells)if(k!==o.k&&!tiles[k]&&distance(u.k,k)<=9&&eventAllows(tiles.event,u.k,k)&&!basicBlocker(board,u.k,k,tiles,u.foe))
   options.push({...o,choice:'Backup '+label(k),second:k,backup:basicPower(u,k)})
 }
}

function monteOrders(options,u,board,round,index){
 for(let i=options.length-1;i>=0;i--)if(options[i].skill)options.splice(i,1)
 if(!u.ready||u.monte||u.frozen||round>=20)return
 const free=cells.filter(k=>X(k)!==0&&X(k)!==6&&distance(u.k,k)<=2&&!index.tiles[k]&&!index.walls.has(k))
 for(const k of free)for(const second of free)if(k<second)
  for(const real of [u.k,k,second])options.push({
   kind:'monte',skill:true,k,second,real,choice:'Also '+label(second)+' · Real '+label(real)
  })
}

// IDs track visible bodies, never identity. Even if the starting body is
// popped, the others retain their IDs until the trick ends. The real fighter
// then resumes his deck ID and keeps only effects attached to his own body.
const isCopy=u=>u.monte&&!u.king
function resolveMonte(c,notes){
 const {work,marks,casts,round}=c
 for(const side of [0,1]){
  const bodies=mine(work,side).filter(v=>v.monte)
  if(!bodies.length)continue
  const king=bodies.find(v=>v.king)
  const reveal=king.monte===1||!king.hp||king.lost||c.basic(king.id)||progressOf(king)===6||
   !bodies.some(v=>!v.king&&v.hp&&progressOf(v)!==6)
  for(const v of bodies){
   if(!v.king&&(reveal||!v.hp||progressOf(v)===6))delete work[v.id]
   else v.monte--
  }
  const id=uid('wukong',side)
  // A pending sentence on a fake vanishes with it. Rebind the real
  // target before the original ID can be reused.
  for(let i=marks.length-1;i>=0;i--){
   const m=marks[i]
   if(!bodies.some(v=>m.target===v.id))continue
   if(!work[m.target])marks.splice(i,1)
   else if(reveal)m.target=id
  }
  if(reveal){
   notes.push('Wukong revealed · '+label(king.k))
   delete work[king.id]
   delete king.king
   delete king.monte
   king.id=id
   work[id]=king
  }
 }
 // Place both copies together after movement. Occupation or a rival
 // claim cancels the entire split so the selected body cannot leak.
 const splits=casts.filter(a=>a.o.kind==='monte')
 for(const {id,o,u} of splits){
  const actor=work[id]
  if(!actor.hp||actor.k!==u.k||round>=20||[o.k,o.second].some(k=>
   units(work).some(v=>v.hp&&v.k===k)||marks.some(m=>m.kind==='wall'&&m.k===k)||
   splits.some(a=>a.id!==id&&(a.o.k===k||a.o.second===k)))){
   notes.push('Wukong · split interrupted')
   continue
  }
  const template={...actor,monte:2}
  // A split on Awakening already inherits Golden Fur from the original.
  if(actor.rank===4)template.aegis+=2
  else if(actor.rank===3&&!c.promoted.has(id))template.aegis++
  for(const [i,k] of [actor.k,o.k,o.second].entries()){
   const body=i?uid('monkey'+i,u.foe):id
   work[body]={...template,id:body,k,king:k===o.real}
  }
 }
}

function sunriseTargets(work,original,marks,ra,fallen){
 const actors=original.map(t=>work[t.id])
 const blocked=k=>actors.some(v=>v.hp&&v.k===k)||marks.some(m=>m.kind==='cover'&&m.k===k)
 const eligible=actors.filter(v=>v.foe===ra.foe&&!v.hp&&!isCopy(v)&&!fallen.includes(v.id)&&
  !actors.some(t=>t.hp&&t.k===v.k)&&
  (distance(ra.k,v.k)<=4||Y(ra.k)===Y(v.k)&&!rays[ra.k][v.k].some(blocked)))
 if(ra.rank===4)return eligible
 return eligible.sort((a,b)=>progressOf(b)-progressOf(a)||Y(a.k)-Y(b.k)).slice(0,1)
}

// A killer can enter a victim's tile and die to a trap before Sunrise.
// Cancel both claims there. Only spend a charge if another rescue survives.
function uncontestedRescues(rescues){
 const claims=rescues.flatMap(r=>r.allies)
 if(claims.length<2)return rescues
 return rescues.map(({id,allies})=>({
  id,allies:allies.filter(a=>!claims.some(b=>a!==b&&a.k===b.k))
 })).filter(r=>r.allies.length)
}

// Both teams' sentences use the same post-hazard snapshot. A kill from
// either sentence cannot change the split or prevent the opposing cast.
function resolveSentences(c,u){
 if(c.original.some(a=>baseId(a.id)==='reaper'&&a.k<c.board[u.id].k))return
 const hits=[]
 const eligible=v=>v?.hp&&!c.stone.has(v.id)&&!(c.gone.has(v.id)&&baseId(v.id)==='nemo')
 for(const m of c.state.marks)if(m.kind==='sentence'){
  const t=c.work[m.target]
  if(!c.work[m.id]?.hp||!eligible(t)||c.ko.has(m.id)||c.ko.has(m.target))continue
  const adjacent=c.original.map(a=>c.work[a.id]).filter(v=>v.foe===t.foe&&eligible(v)&&distance(t.k,v.k)===1)
  const share=Math.floor(m.amount/(1+adjacent.length))
  hits.push([m.id,t.id,m.amount-adjacent.length*share])
  if(share)for(const v of adjacent)hits.push([m.id,v.id,share])
 }
 for(const [id,v,n] of hits)c.late(id,v,n,'sentence')
}

const mythicKits={
 reaper:{
  class:'Warrior',title:'Soul Harvest',
  base:'Each other fighter’s first defeat on either side gives +1 basic damage while Reaper is active. Store up to 3 souls.',
  awaken:'Soul Devourer · Each qualifying defeat also heals 1, even at the cap.',
  ascend:'Death Sentence · Once, spend all souls to mark any enemy for 4/6/8 damage after next Move. Adjacent teammates share it. Either falling cancels it.',
  plan:'Trade David and Werewolf for souls. Protect Reaper with Tin.',
  counter:'Group around the mark to split its damage or defeat Reaper before impact.',
  orders(options,u,board,round,index){
   for(let i=options.length-1;i>=0;i--)if(options[i].skill)options.splice(i,1)
   if(u.rank!==4||!u.ready||!u.souls||round>=20)return
   const amount=2+2*u.souls
   for(const t of index.sides[+!u.foe])options.push({kind:'sentence',k:t.k,victim:t.id,skill:true,amount,choice:'Death Sentence · '+amount})
  },
  protect(c,u){
   const o=c.orders[u.id]
   if(o?.kind!=='sentence'||!c.active(u.id))return
   u.bonus=(u.bonus||0)-u.souls
   u.souls=0
   if(c.active(o.victim))c.mark(u.id,'sentence',{target:o.victim,amount:o.amount})
  },
  move:resolveSentences,
  end(c,u){
   for(let i=c.marks.length-1;i>=0;i--){
    const m=c.marks[i]
    if(m.kind==='sentence'&&m.id===u.id&&[u,c.work[m.target]].some(v=>!v.hp||c.ko.has(v.id)||progressOf(v)===6))c.marks.splice(i,1)
   }
   if(!u.hp||!c.active(u.id)||c.ko.has(u.id))return
   const count=c.original.filter(t=>t.id!==u.id&&!c.work[t.id].hp&&!isCopy(t)&&!t.revived).length
   if(!count)return
   const gained=Math.min(count,3-(u.souls||0))
   u.souls=(u.souls||0)+gained
   u.bonus=(u.bonus||0)+gained
   if(u.rank>=3)c.heal(u.id,count)
  }
 },
 zeus:{
  class:'Commander',title:'Chain Lightning',
  base:'Hit up to three enemies for 4/3/2. Start with a clear target within 3, then chain to touching enemies. One ally may bridge a gap. A broken link stops the bolt.',
  awaken:'Static · A basic that removes HP arcs for 1 to the weakest enemy touching the victim.',
  ascend:'King of Olympus · Ready Chain Lightning. It can hit a fourth enemy for 1.',
  plan:'Place Mulan between two enemies before casting. Keep her there to connect the bolt.',
  counter:'Spread out or escape with an ability before a locked link lands.',
  orders:lightningOrders,end:readyAscension
 },
 odin:{
  class:'Commander',title:'Gungnir',
  base:'Hit a clear target within 3 for 3. Mark its row or column. Next Abilities, deal 2 through shields and armor on that line.',
  awaken:'Two Ravens · Pick a backup tile for an empty-tile shot. Only the first legal hit fires.',
  ascend:'Ragnarök · Ready Gungnir. Mark both lines, hitting the intersection once.',
  plan:'Use Hook to drag enemies onto the return line.',
  counter:'Step clear on the cast turn. Once the mark appears, escape with a movement skill like Mulan’s Flank before the return hit.',
  orders:gungnirOrders,end:readyAscension
 },
 wukong:{
  class:'Conqueror',title:'Three-Card Monte',
  base:'Once, add two Monkeys on empty neighboring interior tiles, diagonals allowed. Secretly choose the real one. For two rounds all can step. Only the real one can attack or score. Damage pops a fake. Attack to reveal and hit for +2 per surviving fake. Taking damage also reveals you.',
  awaken:'Golden Fur · On Awakening, each body gains 1 shield next round, even if you’re alone. New splits start with 1 shield per body.',
  ascend:'Great Sage · Ready Monte again. Each body starts with 2 shield instead.',
  plan:'Protect the decoys for a +4 strike or send the real one across.',
  counter:'Occupy either tile to stop the split, or hit several bodies with Broadside.',
  orders:monteOrders,
  end(c,u){
   if(u.hp&&u.rank===3&&c.promoted.has(u.id))c.carry(u.id,1)
   readyAscension(c,u)
  },
  volley(c,u){
   if(!u.king||c.stage!==3)return
   const hit=commonShot(c,u)
   if(!hit)return
   const copies=mine(c.work,+u.foe).filter(v=>isCopy(v)&&v.hp&&progressOf(v)<6).length
   if(!copies)return
   hit.n+=2*copies
   c.event('bluff',u.id,{target:hit.v,amount:2*copies})
  }
 },
 ra:{
  class:'Commander',title:'Sunrise',
  base:'Once, return a fallen ally at 3 HP within 2 or along a clear row. Save the furthest advanced first.',
  awaken:'Sunlight · At round end heal allies within 2 for 1 if they spent a charge this round.',
  ascend:'Second Dawn · Ready Sunrise. It returns all eligible allies in the same rescue window.',
  plan:'Escort Aladdin. Keep his lane clear for a rescue.',
  counter:'Block the lane with a fighter or cover. Defeat Ra first.',
  protect:readyAscension,
  end(c,u){
   if(!(u.rank>=3)||!u.hp||!c.active(u.id))return
   for(const id of c.used){
    const v=c.work[id]
    if(v!==u&&v.foe===u.foe&&v.hp&&distance(v.k,u.k)<=4)c.heal(id,1)
   }
  }
 },
 buddha:{
  class:'Commander',title:'Heavenly Palm',
  base:'In two rounds, hit every enemy for 3. Those who Hold or stand adjacent to a teammate who Holds take 1 instead.',
  awaken:'Meditation · If Buddha survives, friendly fighters who Hold carry 2 shield into next round.',
  ascend:'Walking Meditation · Allies starting within 2, including Buddha, gain 2 shield this round when ordering a step.',
  plan:'Brace with Arthur and Leonidas, then march behind their shields.',
  counter:'Have a neighbor Hold to cover a runner or defeat Buddha before impact.',
  protect(c,u){
   if(u.rank!==4||!c.active(u.id))return
   for(const t of c.original){
    const o=c.orders[t.id]
    if(t.foe===u.foe&&distance(c.board[u.id].k,t.k)<=4&&o?.kind==='walk'&&!o.skill)c.shield(t.id,2)
   }
  },
  end(c,u){
   if(!(u.rank>=3)||!u.hp||!c.active(u.id)||progressOf(u)===6)return
   for(const t of c.original)if(t.foe===u.foe&&c.holding(t.id)&&c.work[t.id].hp&&c.active(t.id))c.carry(t.id,2)
  }
 }
}
