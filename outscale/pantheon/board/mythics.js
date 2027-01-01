// The six Mythics in the captain experiment. New orders are generated from
// the public board. Validation reconstructs hits, amounts and routes by key.
function readyAscension(c,u){
 if(c.promoted.has(u.id)&&u.rank===4&&u.hp)u.ready=true
}

// A route has at most four victims and one conductor. Offer the strongest
// direct and relayed options, so a phone never needs a branching path picker.
function lightningOrders(options,u,board,round,index){
 const byTile=(a,b)=>a.k-b.k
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

function cloneOrders(options,u,board,round,index){
 for(let i=options.length-1;i>=0;i--)if(options[i].skill)options.splice(i,1)
 if(!u.ready)return
 const free=cells.filter(k=>X(k)!==0&&X(k)!==6&&distance(u.k,k)<=4&&!index.tiles[k]&&!index.walls.has(k))
 const canJump=u.rank===4&&!u.frozen
 const hits=new Map()
 for(const k of free)hits.set(k,index.sides[+!u.foe].filter(t=>distance(t.k,k)===1).map(v=>({victim:v.id,amount:2})))
 for(const k of free){
  const clone={skill:true,kind:'clones',k,hits:hits.get(k),choice:'Clone'}
  options.push(clone)
  if(canJump)options.push({...clone,to:k,choice:'Jump'})
  for(const second of free)if(second!==k){
   const pair={...clone,second,hits:clone.hits.concat(hits.get(second))}
   if(k<second)options.push({...pair,choice:'Clones + '+label(second)})
   if(canJump)options.push({...pair,to:k,choice:'Jump + '+label(second)})
  }
 }
}

function strikeClones(id,o,work,original,marks,clashes,queue){
 for(const k of [o.k,o.second]){
  if(k==null||marks.some(m=>m.kind==='wall'&&m.k===k))continue
  if(o.to===k){
   if(clashes.has(id)||work[id].k!==k)continue
  }else if(units(work).some(v=>v.k===k&&v.hp))continue
  for(const a of original)if(a.foe!==work[id].foe&&distance(work[a.id].k,k)===1)
   queue(id,a.id,2,true,false,true,{clone:k})
 }
}

function sunriseTargets(work,original,marks,ra,fallen){
 const actors=original.map(t=>work[t.id])
 const blocked=k=>actors.some(v=>v.hp&&v.k===k)||marks.some(m=>m.kind==='cover'&&m.k===k)
 const eligible=actors.filter(v=>v.foe===ra.foe&&!v.hp&&!fallen.includes(v.id)&&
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
   const count=c.original.filter(t=>t.id!==u.id&&!c.work[t.id].hp&&!t.revived).length
   if(!count)return
   const gained=Math.min(count,3-(u.souls||0))
   u.souls=(u.souls||0)+gained
   u.bonus=(u.bonus||0)+gained
   if(u.rank>=3)c.heal(u.id,count)
  }
 },
 zeus:{
  class:'Commander',title:'Chain Lightning',
  base:'Hit a clear target within 3, then touching enemies for 4/3/2. One ally may bridge a gap. A broken link stops the bolt.',
  awaken:'Static · A basic that removes HP arcs for 1 to the weakest enemy touching the victim.',
  ascend:'King of Olympus · Ready Chain Lightning. It can hit a fourth enemy for 1.',
  plan:'Move Mulan between two separated enemies to connect the bolt.',
  counter:'Spread out or escape with an ability before a locked link lands.',
  orders:lightningOrders,end:readyAscension
 },
 odin:{
  class:'Commander',title:'Gungnir',
  base:'Hit a clear target within 3 for 3. Mark its row or column. Next Abilities, deal 2 through shields and armor on that line.',
  awaken:'Two Ravens · Pick a backup tile for an empty-tile shot. Only the first legal hit fires.',
  ascend:'Ragnarök · Ready Gungnir. Mark both lines, hitting the intersection once.',
  plan:'Use Hook to drag enemies onto the return line.',
  counter:'Step off the line or use Mulan to escape a cross diagonally.',
  orders:gungnirOrders,end:readyAscension
 },
 wukong:{
  class:'Conqueror',title:'Monkey Army',
  base:'Place up to two clones on empty interior tiles within 2. After ability movement each strikes adjacent enemies for 2, then vanishes.',
  awaken:'Shed a Hair · After a successful step, hit enemies still adjacent to your starting tile for 1.',
  ascend:'Great Sage · Ready Monkey Army. Optionally jump onto the first clone. A failed jump cancels that clone.',
  plan:'Pin enemies with Medusa and place a clone on each flank.',
  counter:'Occupy a clone tile or use an ability to slip away.',
  orders:cloneOrders,end:readyAscension,
  move(c,u){
   if(!(u.rank>=3)||!c.entered.some(e=>e.id===u.id&&e.source===u.id&&e.stage===2))return
   for(const t of c.original)if(t.foe!==u.foe&&distance(c.work[t.id].k,c.board[u.id].k)===1)c.late(u.id,t.id,1,'afterimage')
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
