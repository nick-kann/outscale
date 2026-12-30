// Pantheon board playtest. This module contains no rendering or player input.
// Coordinates rotate the paper rules sideways. A is home for seat 0, G for seat 1.
const fighters={
 david:['David',1,3,1,2,'Giant Slayer','Reach 3. Deal 3 to a fighter costing 5 or more.'],
 nightingale:['Florence',1,3,1,1,'Field Dressing','Reach 2. Heal another wounded ally for 3 before hits.'],
 mulan:['Mulan',2,4,2,1,'Flank','Step one square diagonally forward. This can score.'],
 medusa:['Medusa',2,4,1,2,'Stone Gaze','Line 2. Deal 1 and cancel a basic attack.'],
 werewolf:['Werewolf',2,5,2,1,'Blood Hunt','Passive. Survive a kill with a basic attack to heal 2.'],
 robin:['Robin Hood',3,3,2,3,'Thread the Needle','Reach 3. Deal 3 to a wounded enemy through cover.'],
 leonidas:['Leonidas',3,6,2,1,'Shield Wall','Shield self for 3 and adjacent allies for 2. Tap an adjacent enemy to also hit for 2.'],
 athena:['Athena',3,5,2,1,'Aegis','Reach 2. Shield another ally for 3. Unused shield lasts through next round.'],
 blackbeard:['Blackbeard',4,5,2,3,'Broadside','Deal 2 to each enemy along one straight direction up to 3 tiles, through cover.'],
 tin:['Tin Woodman',4,7,2,1,'Riveted Plate','Passive. First hit from beyond one tile reduces total damage by 2 this round.'],
 ra:['Ra',4,5,2,2,'Sunrise','Passive. Survive to revive a fallen ally within 2 at 3 HP. They lose their move.'],
 hercules:['Hercules',5,7,3,1,'Lion’s Blow','Deal 5 to an enemy sharing an edge.'],
 reaper:['Grim Reaper',5,5,3,2,'Last Hour','Reach 3. Deal 3 through shields to an enemy at 3 HP or less.'],
 wukong:['Sun Wukong',6,6,3,2,'Monkey Army','Clones hit the back enemy in each neighboring lane within 2 files for 2. Staff hits in your lane for 3.'],
 odin:['Odin',6,6,2,3,'Gungnir','Line 3. Hit for 2. After movement next round, deal 3 to enemies in the marked lane.'],
 zeus:['Zeus',7,5,3,3,'Chain Lightning','Line 3. Deal 3, then 2 and 1 to touching enemies, including diagonals.'],
 buddha:['Buddha',7,8,3,1,'Five Elements Mountain','Reach 2. Seal an enemy for one turn. They cannot move, deal or take damage.']
}
const baseId=id=>id.startsWith('r-')?id.slice(2):id
const uid=(type,seat)=>seat?'r-'+type:type
const cards={...fighters,...Object.fromEntries(Object.entries(fighters).map(([key,val])=>['r-'+key,val]))}
const heroName=id=>cards[id][0],short=id=>({robin:'Robin',reaper:'Reaper',tin:'Tin',wukong:'Wukong'}[baseId(id)]||heroName(id))
const passive=id=>['ra','werewolf','tin'].includes(baseId(id))
const at=(x,y)=>7*y+x,X=k=>k%7,Y=k=>Math.floor(k/7)
const label=k=>String.fromCharCode(65+X(k))+(1+Y(k))
const cells=Array.from({length:49},(_,i)=>i)
const distance=(a,b)=>(X(a)-X(b))**2+(Y(a)-Y(b))**2
const progressOf=u=>u.foe?6-X(u.k):X(u.k)
const units=Object.values,lookup=(b,k)=>units(b).find(u=>u.k===k)
const mine=(board,s)=>units(board).filter(u=>Number(u.foe)===s)
const spawn=(id,k,foe=false,hp=cards[id][2])=>({id:uid(baseId(id),foe),k,foe:!!foe,hp,ready:true,aegis:0})
function copyBoard(b){
 const result={}
 for(const id of Object.keys(b))result[id]={...b[id]}
 return result
}
// Only index immutable positions. Moving fighters invalidates this lookup.
function boardIndex(board){
 const sides=[[],[]],tiles=new Array(49)
 for(const u of units(board)){
  sides[Number(u.foe)].push(u)
  tiles[u.k]=u
 }
 return {sides,tiles}
}
const neighbors=cells.map(k=>cells.filter(i=>distance(k,i)===1))
function randomStream(seed){
 let s=seed>>>0
 return ()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296}
}
// Walk the center ray across grid boundaries. At an exact corner both axes
// advance together, so neither of the squares merely touched can block it.
function ray(a,b){
 const dx=X(b)-X(a),dy=Y(b)-Y(a),ax=Math.abs(dx),ay=Math.abs(dy)
 let x=X(a),y=Y(a),ix=0,iy=0
 const path=[]
 while(ix<ax||iy<ay){
  const compare=(2*ix+1)*ay-(2*iy+1)*ax
  if(compare<=0){x+=Math.sign(dx);ix++}
  if(compare>=0){y+=Math.sign(dy);iy++}
  if(at(x,y)!==b)path.push(at(x,y))
 }
 return path
}
const rays=cells.map(a=>cells.map(b=>ray(a,b)))
function blocker(board,a,b,tiles){
 for(const k of rays[a][b]){const u=tiles?tiles[k]:lookup(board,k);if(u)return u}
 return null
}
function createMatch(decks,seed){
 const rand=randomStream(seed)
 const teams=decks.map(deck=>{
  if(deck.length!==10||new Set(deck).size!==10||deck.some(id=>!Object.hasOwn(fighters,id)))throw Error('Choose ten distinct fighters')
  const pile=deck.slice(1)
  for(let i=pile.length-1;i>0;i--){let j=Math.floor(rand()*(i+1));[pile[i],pile[j]]=[pile[j],pile[i]]}
  return {captain:deck[0],pile,played:[],hand:[deck[0],...pile.splice(0,3)],energy:3}
 })
 return {teams,board:{},round:1,marks:[],winner:null}
}
function freeHomes(board,seat,index=boardIndex(board)){
 const homes=[]
 for(let k=seat?6:0;k<49;k+=7){
  const front=index.tiles[k+(seat?-1:1)]
  if(!index.tiles[k]&&(!front||Number(front.foe)===seat))homes.push(k)
 }
 return homes
}
function legal(board,u,round,index=boardIndex(board)){
 const {id,k,foe}=u,type=baseId(id),[,cost,hp,atk,rng]=cards[id]
 const {tiles,sides}=index,foes=sides[Number(!foe)],friends=sides[Number(foe)]
 const options=[{kind:'hold',k}]
 for(const to of neighbors[k])if(!tiles[to])options.push({kind:'walk',k:to,to})
 function hit(v,power){return {victim:v.id,amount:power}}
 function attack(v,power,skill=false,extra={}){
  options.push({kind:'hit',k:v.k,victim:v.id,skill,hits:[hit(v,power)],...extra})
 }
 for(const v of foes)if(distance(k,v.k)<=rng*rng&&!blocker(board,k,v.k,tiles))attack(v,atk)
 if(!u.ready||passive(id))return options
 const special=(kind,target,extra={})=>options.push({skill:true,kind,k:target.k,victim:target.id,...extra})
 switch(type){
 case 'mulan':
  for(const to of cells)if(X(to)-X(k)===(foe?-1:1)&&Math.abs(Y(to)-Y(k))===1&&!tiles[to])
   options.push({kind:'walk',k:to,to,skill:true})
  break
 case 'leonidas':
  special('wall',u)
  for(const v of foes)if(distance(k,v.k)===1)attack(v,2,true)
  break
 case 'nightingale':case 'athena':
  for(const v of friends)if(v.id!==id&&distance(k,v.k)<=4&&(type==='athena'||v.hp<cards[v.id][2]))
   special(type==='athena'?'shield':'heal',v)
  break
 case 'blackbeard':
  for(const dir of [-1,1,-7,7]){
   const line=cells.filter(t=>dir===1||dir===-1?Y(t)===Y(k)&&(t-k)*dir>0&&distance(t,k)<=9:X(t)===X(k)&&(t-k)*dir>0&&distance(t,k)<=9)
   const targets=foes.filter(v=>line.includes(v.k)).sort((a,b)=>distance(k,a.k)-distance(k,b.k))
   if(targets.length)special('hit',targets[0],{hits:targets.map(v=>hit(v,2)),line})
  }
  break
 case 'wukong':{
  const hits=[]
  for(const row of [Y(k)-1,Y(k)+1]){
   const v=foes.filter(t=>Y(t.k)===row&&Math.abs(X(t.k)-X(k))<=2).sort((a,b)=>progressOf(a)-progressOf(b))[0]
   if(v)hits.push(hit(v,2))
  }
  const staff=foes.filter(v=>Y(v.k)===Y(k)&&distance(v.k,k)<=4&&!blocker(board,k,v.k,tiles))
  for(const v of staff)special('hit',v,{hits:[hit(v,3),...hits]})
  if(hits.length)special('clones',u,{hits})
  break
 }
 default:
  for(const v of foes){
   const d=distance(k,v.k)
   if(type==='david'&&d<=9&&cards[v.id][1]>=5)attack(v,3,true)
   if(type==='robin'&&d<=9&&v.hp<cards[v.id][2])attack(v,3,true)
   if(type==='reaper'&&d<=9&&v.hp<=3)attack(v,3,true,{pierce:true})
   if(type==='buddha'&&d<=4)special('seal',v)
   if(type==='hercules'&&d===1)attack(v,5,true)
   if(d>9||blocker(board,k,v.k,tiles))continue
   if(type==='odin'&&round<20)attack(v,2,true,{mark:Y(v.k)})
   if(type==='medusa'&&d<=4)attack(v,1,true,{cancel:true})
   if(type==='zeus'){
    // Choose the longest chain for this first target. Ties prefer lethal jumps.
    let best=[hit(v,3)],score=0
    for(const second of foes)if(second!==v&&distance(v.k,second.k)<=2){
     const third=foes.filter(t=>t!==v&&t!==second&&distance(t.k,second.k)<=2).sort((a,b)=>a.hp-b.hp)[0]
     const value=(third?10:1)+(second.hp<=2?2:0)+(third?.hp===1?1:0)
     if(value>score){score=value;best=[hit(v,3),hit(second,2)];if(third)best.push(hit(third,1))}
    }
    attack(v,3,true,{hits:best})
   }
  }
 }
 return options
}
// Rebuild orders from legal choices. UI previews and computer plans may not
// add damage, cast extra spells or use a fighter that is still in the hand.
function validate(state,s,plan){
 if(state.winner!==null)throw Error('Match finished')
 const team=state.teams[s],free=freeHomes(state.board,s),taken=new Set(),types=new Set()
 const drops=plan.drops||[],orders={}
 if(drops.length&&(state.round>12||mine(state.board,s).length+drops.length>5))throw Error('No open deployment slot')
 let left=team.energy
 for(const {id,k} of drops){
  const type=baseId(id)
  if(!team.hand.includes(type)||types.has(type)||!free.includes(k)||taken.has(k))throw Error('Illegal summon')
  left-=cards[type][1]
  if(left<0)throw Error('Insufficient energy')
  taken.add(k);types.add(type)
 }
 for(const [id,o] of Object.entries(plan.orders||{})){
  const u=state.board[id]
  if(!u||Number(u.foe)!==s)throw Error('Illegal fighter')
  const found=legal(state.board,u,state.round).find(p=>p.kind===o.kind&&p.k===o.k&&!!p.skill===!!o.skill)
  if(!found)throw Error('Illegal order for '+id)
  if(found.kind==='walk'){
   if(taken.has(found.to))throw Error('Destination reserved')
   taken.add(found.to)
  }
  orders[id]=found
 }
 return {orders,drops:drops.map(u=>spawn(u.id,u.k,!!s))}
}


// The bot runs the same exchange on hypothetical public positions.
// Keep the start board immutable so both sides see the same targets.
// Search shares the rules with playback. Only playback needs intermediate
// frames. For forecasts we own one private board and advance it in place.
function exchange(state,plans,record=true){
 const {board,round}=state
 const orders={...plans[0].orders,...plans[1].orders}
 const entries=Object.entries(orders),original=units(board)
 const drops=plans[0].drops.concat(plans[1].drops)
 const opening=copyBoard(board)
 for(const u of drops)opening[u.id]={...u}
 const shields={},canceled=new Set(),sealed=new Set(),marks=[],fired=[],notes=[]
 const attacks=[],damage={},blocked={},heals={},saved=[],delayed=[]
 const work=record?copyBoard(opening):opening
 function trigger(id){work[id].ready=false;if(record)fired.push(id)}
 for(const [id,o] of entries)if(o.skill){
  trigger(id)
  if(o.kind==='seal')sealed.add(o.victim)
  if(o.cancel)canceled.add(o.victim)
  if(o.mark!==undefined)marks.push({foe:board[id].foe,lane:o.mark})
 }
 for(const [id,o] of entries)if(o.skill){
  const target=work[o.victim]
  if(o.kind==='heal'){
   const add=Math.min(3,cards[o.victim][2]-target.hp)
   if(record)heals[o.victim]=add
   target.hp+=add
  }
  if(o.kind==='shield')target.aegis=3
  if(baseId(id)==='leonidas')for(const v of original){
   if(v.foe===board[id].foe&&distance(v.k,board[id].k)<=1)shields[v.id]=v.id===id?3:2
  }
 }
 const protectedBoard=record?copyBoard(work):null
 for(const [id,o] of entries){
  if(o.kind==='hit'&&!o.skill&&canceled.has(id)){if(record)notes.push(short(id)+' · attack canceled');continue}
  if(sealed.has(id))continue
  for(const h of o.hits||[]){
   const v=h.victim
   attacks.push({id,v,amount:h.amount,skill:!!o.skill,pierce:!!o.pierce})
   damage[v]=(damage[v]||0)+h.amount
  }
 }
 for(const u of original){
  const id=u.id,v=work[id],total=damage[id]||0
  let piercing=0
  if(total)for(const a of attacks)if(a.v===id&&a.pierce)piercing+=a.amount
  let normal=total-piercing
  if(sealed.has(id)){
   normal=piercing=0;if(record)notes.push(short(id)+' · sealed')
  }else if(baseId(id)==='tin'&&v.ready&&attacks.some(a=>a.v===id&&distance(board[a.id].k,u.k)>1)){
   trigger(id)
   normal=Math.max(0,normal-Math.max(0,2-piercing));piercing=Math.max(0,piercing-2)
  }
  const absorb=Math.min(v.aegis,normal)
  normal=Math.max(0,normal-absorb-(shields[id]||0))
  // Only a fresh Aegis may carry to the following exchange.
  v.aegis=orders[uid('athena',u.foe)]?.victim===id?v.aegis-absorb:0
  v.hp=Math.max(0,v.hp-piercing-normal)
  if(record&&total)blocked[id]=total-normal-piercing
 }
 for(const u of original)if(baseId(u.id)==='ra'&&work[u.id].ready&&work[u.id].hp){
  const ally=mine(work,Number(u.foe)).filter(v=>!v.hp&&distance(u.k,v.k)<=4)
   .sort((a,b)=>progressOf(b)-progressOf(a)||Y(a.k)-Y(b.k))[0]
  if(ally){trigger(u.id);ally.hp=3;saved.push(ally.id);if(record)notes.push(short(ally.id)+' · revived')}
 }
 for(const a of attacks)if(baseId(a.id)==='werewolf'&&!a.skill&&work[a.id].hp&&work[a.id].ready&&!work[a.v].hp){
  const w=work[a.id];trigger(a.id);w.hp=Math.min(cards[a.id][2],w.hp+2);if(record)notes.push('Blood Hunt · '+w.hp+' HP')
 }
 const fallen=units(work).filter(u=>u.hp===0).map(u=>u.id)
 const alive=record?copyBoard(work):work
 for(const id of fallen)delete alive[id]
 const moved=record?copyBoard(alive):alive,steps=[]
 for(const [id,o] of entries){
  if(o.kind==='walk'&&alive[id]&&!sealed.has(id)&&!saved.includes(id))steps.push({id,from:alive[id].k,to:o.to,skill:!!o.skill})
 }
 for(const m of steps){
  // Use starting positions even if a fighter died or has already moved.
  m.clash=original.some(u=>u.k===m.to)||drops.some(u=>u.k===m.to)||steps.some(q=>q!==m&&q.to===m.to)
  if(!m.clash)moved[m.id].k=m.to
 }
 const after=record?copyBoard(moved):moved
 for(const {lane,foe} of state.marks)for(const v of units(after)){
  if(v.foe===foe||Y(v.k)!==lane||!board[v.id]||sealed.has(v.id))continue
  v.hp=Math.max(0,v.hp-3);if(record)delayed.push(v.id)
 }
 const final=record?copyBoard(after):after
 for(const v of units(after))if(!v.hp)delete final[v.id]
 const crossings=units(final).filter(u=>progressOf(u)===6)
 const score=[0,0]
 for(const u of crossings){score[Number(u.foe)]++;delete final[u.id]}
 const winner=score[0]!==score[1]?(score[0]>score[1]?0:1):round>=20?-1:null
 if(!record)return {final,marks,winner}
 return {opening,protectedBoard,orders,drops,fired,attacks,damage,blocked,shields,heals,hits:work,fallen,saved,alive,steps,moved,after,delayed,final,marks,notes,crossings,score,winner}
}
function resolveRound(state,raw){
 const plans=[0,1].map(s=>validate(state,s,raw[s]))
 const scene=exchange(state,plans)
 const teams=state.teams.map((t,i)=>{
  let energy=t.energy
  const played=t.played.slice(),pile=t.pile.slice(),hand=t.hand.slice()
  for(const u of plans[i].drops){
   const id=baseId(u.id);energy-=cards[id][1];played.push(id);hand.splice(hand.indexOf(id),1)
  }
  return {captain:t.captain,energy,played,pile,hand}
 })
 let winner=scene.winner
 const round=state.round
 if(winner===null&&!units(scene.final).length&&(round>=12||teams.every(t=>!t.hand.length&&!t.pile.length)))winner=-1
 if(winner===null&&round<12)for(const t of teams){
  t.energy=Math.min(9,t.energy+3)
  if(t.hand.length<5&&t.pile.length)t.hand.push(t.pile.shift())
 }
 const next={teams,winner,board:scene.final,round:round+Number(winner===null),marks:scene.marks}
 return {scene,next}
}
function publicView(state,s){
 const t=state.teams[s]
 return {round:state.round,marks:state.marks.map(m=>({...m})),board:copyBoard(state.board),
  hand:t.hand.slice(),seat:s,teams:state.teams.map(t=>({energy:t.energy,played:t.played.slice(),count:t.hand.length,captain:t.captain}))}
}
