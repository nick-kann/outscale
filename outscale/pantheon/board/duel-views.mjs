// Both clients resolve in host coordinates, including deterministic hit ties.
// Flip only at the UI boundary. Undrawn cards, rival hand and pending plans
// never need to cross the wire.
export function duelViews({eventAt,fighters,createMatch,resolveRound,sceneFor,validate,baseId,spawn,legal,boardIndex,optionKey}){
 const cell=k=>k+6-2*(k%7)
 const id=v=>v.startsWith('r-')?baseId(v):'r-'+v
 const seat=s=>s===0||s===1?1-s:s
 const pair=v=>[v[1],v[0]]
 const records=(v,fn)=>Object.fromEntries(Object.entries(v).map(([key,value])=>[id(key),fn(value)]))
 function flip(v){
  const out={...v}
  for(const key of ['id','v','target','source','victim','other','link','assist','follow','spirit'])if(v[key])out[key]=id(v[key])
  for(const key of ['k','from','to','landing','preview','second','grave','origin'])if(v[key]!=null)out[key]=cell(v[key])
  if(v.foe!=null)out.foe=!v.foe
  if(v.hits)out.hits=v.hits.map(flip)
  if(v.order)out.order=flip(v.order)
  if(v.line)out.line=v.line.map(cell)
  if(v.targets)out.targets=v.targets.map(id)
  // Ice walls always use ascending cell numbers for the two-tile key.
  if(v.kind==='snowqueen'&&out.second<out.k)[out.k,out.second]=[out.second,out.k]
  return out
 }
 function position(s,side){
  if(!side)return s
  return {...s,teams:pair(s.teams),winner:seat(s.winner),board:records(s.board,flip),marks:s.marks.map(flip)}
 }
 function plan(p,side){
  return side?{orders:records(p.orders,flip),drops:p.drops.map(flip)}:p
 }
 function playback(scene,side){
  const s=sceneFor(scene,side)
  return side?mirror(s):s
 }
 // Re-orient an already projected view without requesting private information.
 function mirror(view){
  const s={...view}
  for(const k of ['orders','opening','beforeTravel','beforeReturns','preMelee','postShots','protectedBoard','hits','alive','moved','after','final'])if(s[k])s[k]=records(s[k],flip)
  for(const k of ['damage','blocked','heals','shields'])s[k]=records(s[k],n=>n)
  for(const k of ['fired','saved','fallen','delayed'])s[k]=s[k].map(id)
  for(const k of ['drops','horses','steps','attacks','crossings','marks','events'])s[k]=s[k].map(flip)
  for(const k of ['score','energy','dead'])s[k]=pair(s[k])
  s.notes=s.notes.map(note=>note.replace(/\b[A-G](?=[1-7]\b)/g,c=>String.fromCharCode(136-c.charCodeAt(0))))
  s.winner=seat(s.winner)
  return s
 }
 function initial(deck,seed,side,map){
  const s=createMatch([deck,deck],seed,map)
  const other=s.teams[1-side]
  other.hand=[];other.pile=[];other.captain=null
  return s
 }
 // Send only enough information to select legal orders. Rebuild hits,
 // links, charge costs and all other outcomes locally.
 function pack(s,side,local){
  const p=validate(s,side,plan(local,side))
  return {drops:p.drops.map(u=>[baseId(u.id),u.k]),
   orders:Object.entries(p.orders).map(([key,o])=>[key,optionKey(o),o.passenger||null,o.assist||null,o.victim||null])}
 }
 function unpack(s,side,{drops,orders},teams=s.teams){
  if(!Array.isArray(drops)||drops.some(a=>!Array.isArray(a)||typeof a[0]!=='string'||!Object.hasOwn(fighters,a[0])))throw Error('Bad recruit')
  if(!Array.isArray(orders)||drops.length>5||orders.length>5)throw Error('Bad plan size')
  if(!drops.every(a=>Array.isArray(a)&&a.length===2&&Number.isInteger(a[1]))||
     !orders.every(a=>Array.isArray(a)&&a.length===5&&a.every(v=>v===null||typeof v==='string')))throw Error('Bad fields')
  const claimed=[...drops.map(a=>a[0]),...orders.map(a=>a[2]).filter(Boolean)]
  const team=teams[side]
  if(team.captain===null){
   if(team.played.length+claimed.length>10||claimed.some(k=>typeof k!=='string'||!Object.hasOwn(fighters,k)||team.played.includes(k)))throw Error('Bad recruit')
   team.hand=claimed
  }
  const idx=boardIndex(s.board,s.marks,teams,eventAt(s.map,s.round),s.version)
  const out={orders:{},drops:drops.map(([key,k])=>spawn(key,k,!!side))}
  const seen=new Set()
  for(const [key,signature,passenger,assist] of orders){
   const u=s.board[key]
   if(typeof key!=='string'||!Object.hasOwn(s.board,key)||Number(u.foe)!==side||seen.has(key))throw Error('Bad fighter')
   seen.add(key)
   if(assist)continue
   const o=legal(s.board,u,s.round,idx,undefined,Array.from({length:49},(_,k)=>k)).find(o=>optionKey(o)===signature)
   if(!o||(o.passenger||null)!==passenger)throw Error('Bad order')
   out.orders[key]=o
  }
  // Other linked orders are filled in by the standard validator.
  for(const [key,signature,passenger,assist,victim] of orders)if(assist){
   const source=out.orders[assist]
   if(!source||passenger)throw Error('Bad link')
   if(source.kind!=='earhart'){
    if(source.link!==key||optionKey({...source.order,assist})!==signature)throw Error('Bad link')
    continue
   }
   const v=s.board[victim]
   if(typeof victim!=='string'||!Object.hasOwn(s.board,victim)||source.victim!==victim)throw Error('Bad spot')
   const o={kind:'hit',k:v.k,victim,assist}
   if(optionKey(o)!==signature)throw Error('Bad assist')
   out.orders[key]=o
  }
  return out
 }
 function resolve(s,packets){
  const teams=s.teams.map(t=>({...t}))
  const plans=packets.map((p,side)=>unpack(s,side,p,teams))
  return resolveRound({...s,teams},plans)
 }
 return {position,plan,playback,mirror,flip,initial,pack,unpack,resolve}
}
