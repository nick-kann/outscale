// Both clients resolve in host coordinates, including deterministic hit ties.
// Flip only at the UI boundary. Undrawn cards, rival hand and pending plans
// never need to cross the wire.
export function duelViews({eventAt,fighters,createMatch,resolveRound,sceneFor,validate,baseId,spawn,legal,boardIndex,optionKey,captainRulesVersion,deploymentLimit,publicView,label}){
 const cell=k=>k+6-2*(k%7)
 // Body IDs are distinct even when they share Wukong's card.
 const id=v=>v.startsWith('r-')?v.slice(2):'r-'+v
 const file=c=>String.fromCharCode(136-c.charCodeAt(0))
 const reflect=text=>text.replace(/\b[A-G](?=[1-7]\b)/g,file).replace(/^Column ([A-G])$/,(_,c)=>'Column '+file(c))
 const seat=s=>s===0||s===1?1-s:s
 const pair=v=>[v[1],v[0]]
 const records=(v,fn)=>Object.fromEntries(Object.entries(v).map(([key,value])=>[id(key),fn(value)]))
 function flip(v){
  const out={...v}
  for(const key of ['id','v','target','source','victim','other','link','assist','follow','spirit','donor','eyes','arms'])if(v[key])out[key]=id(v[key])
  for(const key of ['k','from','to','landing','preview','second','grave','origin','clone','real'])if(v[key]!=null)out[key]=cell(v[key])
  if(v.column!=null)out.column=6-v.column
  if(v.choice)out.choice=reflect(v.choice)
  if(v.foe!=null)out.foe=!v.foe
  if(v.hits)out.hits=v.hits.map(flip)
  if(v.order)out.order=flip(v.order)
  if(v.line)out.line=v.line.map(cell)
  if(v.targets)out.targets=v.targets.map(id)
  // Walls and Monte always use ascending cell numbers for the two-tile key.
  if((v.kind==='snowqueen'||v.kind==='monte')&&out.second<out.k)[out.k,out.second]=[out.second,out.k]
  if(v.kind==='monte'&&v.real!=null)out.choice='Also '+label(out.second)+' · Real '+label(out.real)
  return out
 }
 // Keep the engine's authoritative state separate from either planning UI.
 // In particular only the owner sees which body is the real Wukong.
 function project(s,side){
  const {board}=publicView(s,side)
  return {...s,board,teams:s.teams.map((t,i)=>({...t,hand:i===side?t.hand:[],pile:[]}))}
 }
 function position(s,side){
  if(!side)return s
  return {...s,teams:pair(s.teams),winner:seat(s.winner),board:records(s.board,flip),marks:s.marks.map(flip)}
 }
 function plan(p,side){
  return side?{...p,orders:records(p.orders||{},flip),drops:(p.drops||[]).map(flip)}:p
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
  if(s.progress)s.progress=pair(s.progress)
  s.notes=s.notes.map(reflect)
  s.winner=seat(s.winner)
  return s
 }
 function initial(deck,seed,side,map,version,captain=null){
  const s=createMatch([deck,deck],seed,map,version)
  const other=s.teams[1-side]
  if(s.version===captainRulesVersion&&!Object.hasOwn(fighters,captain))throw Error('Unknown captain')
  other.hand=[];other.pile=[];other.captain=captain
  if(s.version===captainRulesVersion)other.privateDeck=true
  return s
 }
 // Send only enough information to select legal orders. Rebuild hits,
 // links, charge costs and all other outcomes locally.
 function pack(s,side,local){
  const p=validate(s,side,plan(local,side))
  return {...(p.promote?{promote:true}:{}),drops:p.drops.map(u=>[baseId(u.id),u.k]),
   orders:Object.entries(p.orders).map(([key,o])=>[key,optionKey(o),o.passenger||null,o.assist||null,o.victim||null])}
 }
 function unpack(s,side,{drops,orders,promote},teams=s.teams){
  if(!Array.isArray(drops)||drops.some(a=>!Array.isArray(a)||typeof a[0]!=='string'||!Object.hasOwn(fighters,a[0])))throw Error('Bad recruit')
  const limit=deploymentLimit(s.version)
  // A split captain can have two additional bodies with their own orders.
  if(!Array.isArray(orders)||drops.length>limit||orders.length>limit+(s.version===captainRulesVersion?2:0))throw Error('Bad plan size')
  if(promote!==undefined&&(promote!==true||s.version!==captainRulesVersion))throw Error('Bad promotion')
  if(!drops.every(a=>Array.isArray(a)&&a.length===2&&Number.isInteger(a[1]))||
     !orders.every(a=>Array.isArray(a)&&a.length===5&&a.every(v=>v===null||typeof v==='string')))throw Error('Bad fields')
  const claimed=[...drops.map(a=>a[0]),...orders.map(a=>a[2]).filter(Boolean)]
  const team=teams[side]
  if(team.captain===null||team.privateDeck){
   if(team.played.length+claimed.length>10||claimed.some(k=>typeof k!=='string'||!Object.hasOwn(fighters,k)||team.played.includes(k)))throw Error('Bad recruit')
   if(team.captain&&team.played.length+claimed.length===10&&![...team.played,...claimed].includes(team.captain))throw Error('Missing captain')
   team.hand=claimed
  }
  const idx=boardIndex(s.board,s.marks,teams,eventAt(s.map,s.round),s.version)
  const out={orders:{},drops:drops.map(([key,k])=>spawn(key,k,!!side)),...(promote?{promote:true}:{})}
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
  const result=resolveRound({...s,teams},plans)
  for(const side of [0,1])if(teams[side].privateDeck)result.next.teams[side].privateDeck=true
  return result
 }
 return {project,position,plan,playback,mirror,flip,initial,pack,unpack,resolve}
}
