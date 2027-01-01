import {duelName} from '../duel-identity.mjs'
import {duelViews} from '../duel-views.mjs'

export const inviteLife=10*60_000, matchLife=24*60*60_000, turnLife=180_000
export class Rejected extends Error {}
function requireRule(ok,reason){if(!ok)throw new Rejected(reason)}

// A single serialized command and a single durable snapshot per change.
// All positions are in host coordinates. Only the UI mirrors guest views.
export function gameService(core){
 const seats=duelViews(core)
 function valid(deck){
  return Array.isArray(deck)&&deck.length===10&&new Set(deck).size===10&&
   deck.every(id=>typeof id==='string'&&Object.hasOwn(core.fighters,id))
 }
 function start(r,now){
  r.chat??=r.lobby?.chat||[]
  delete r.lobby
  r.game++
  const map=[core.previousRulesVersion,core.lastRulesVersion].includes(r.version)?undefined:r.map
  const version=r.version===core.captainRulesVersion?r.version:core.rulesVersion
  r.match=core.createMatch(r.decks,crypto.getRandomValues(new Uint32Array(1))[0],map,version)
  r.match.version=r.version
  r.review=null
  r.locks=[null,null]
  r.lockVersions=[0,0]
  r.again=[false,false]
  r.deadline=r.timed?now+turnLife:null
 }
 function create(token,invite,cmd,now){
  const version=cmd.version??core.rulesVersion
  requireRule(version===core.rulesVersion||version===core.captainRulesVersion&&cmd.lobby===true,'version')
  // Existing v3 invitations already include a deck and use the original handshake.
  if(cmd.lobby===true)return {version,game:0,revision:1,expires:now+inviteLife,
   map:cmd.map==='valley'?'valley':'strand',
   tokens:[token],invite,approval:cmd.approval===true,decks:[null,null],timed:false,lobby:{ready:[false,false],chat:[]}}
  requireRule(valid(cmd.deck),'deck')
  return {version:core.rulesVersion,game:0,revision:1,expires:now+inviteLife,
   map:cmd.map==='valley'?'valley':'strand',tokens:[token],invite,decks:[cmd.deck],timed:cmd.timed===true}
 }
 function resolve(r,timeout){
  const before=r.match
  const plans=r.locks.map(p=>p||{orders:[],drops:[]})
  const result=core.resolveRound(before,plans)
  r.review={before,scene:result.scene,ready:[false,false],locks:r.locks,timeout}
  r.match=result.next
  r.deadline=null
  r.locks=[null,null]
  r.lockVersions=[0,0]
 }
 function tick(r,now){
  if(r.deadline&&now>=r.deadline){
   resolve(r,true)
   r.revision++
   return true
  }
  return false
 }
 function move(s,side,packet){
  try{return core.validate(s,side,seats.unpack(s,side,packet))}
  catch{throw new Rejected('plan')}
 }
 function readName(cmd){
  const name=duelName(cmd.name)
  requireRule(name!==null&&cmd.game===0,'stale')
  return name
 }
 function request(r,cmd){
  requireRule(r.approval&&r.lobby&&r.tokens.length===1,'full')
  if(cmd.type==='join'){
   requireRule(!r.request||r.request.token===cmd.token,'pending')
   if(!r.request){
    r.request={token:cmd.token,id:crypto.randomUUID()}
    r.revision++
   }
  }else{
   requireRule(cmd.type==='sync'||cmd.type==='leave'||cmd.type==='name','seat')
   requireRule(r.request?.token===cmd.token,'declined')
   if(cmd.type==='name'){
    r.request.name=readName(cmd)
    r.revision++
   }
   if(cmd.type==='leave'){
    delete r.request
    r.revision++
    return {left:true}
   }
  }
  return {version:r.version,waiting:r.request.id,name:r.request.name,side:1,game:0,revision:r.revision,expires:r.expires}
 }
 function update(r,side,cmd,now){
  if(cmd.type==='join'){
   requireRule(!r.approval&&!r.game&&r.tokens.length===1&&side===1,'full')
   if(r.lobby)requireRule(cmd.lobby===true,'version')
   else requireRule(valid(cmd.deck),'deck')
   r.tokens.push(cmd.token)
   r.invite=null
   if(!r.lobby){
    r.decks.push(cmd.deck)
    start(r,now)
   }
  }else if(cmd.type==='chat'){
   requireRule(r.tokens[side]&&cmd.game===r.game&&(r.lobby||r.game),'stale')
   requireRule(typeof cmd.text==='string'&&cmd.text.trim()&&cmd.text.length<=240&&
    typeof cmd.id==='string'&&/^[a-f0-9]{32}$/.test(cmd.id),'chat')
   // Existing rooms may predate battle chat. Keep the request ID private.
   const chat=r.lobby?r.lobby.chat:(r.chat??=[])
   if(chat.some(m=>m.side===side&&m.id===cmd.id))return false
   if(r.game)requireRule(chat.filter(m=>m.side===side&&m.at>now-4000).length<8,'slow')
   chat.push({id:cmd.id,side,text:cmd.text.trim(),at:now,seq:r.revision+1})
   if(chat.length>32)chat.shift()
  }else if(r.lobby){
   const {ready}=r.lobby
   requireRule(r.tokens[side]&&cmd.game===0,'stale')
   if(cmd.type==='admit'){
    requireRule(side===0&&r.request&&r.request.id===cmd.request&&typeof cmd.accept==='boolean','stale')
    if(cmd.accept){
     r.tokens.push(r.request.token)
     r.names??=['','']
     r.names[1]=r.request.name||''
    }
    delete r.request
   }else if(cmd.type==='name'){
    const name=readName(cmd)
    if(name===(r.names?.[side]||''))return false
    r.names??=['','']
    r.names[side]=name
   }else if(cmd.type==='map'){
    requireRule(side===0&&(cmd.map==='strand'||cmd.map==='valley'),'stale')
    if(cmd.map===r.map)return false
    r.map=cmd.map
    ready.fill(false)
    r.decks.fill(null)
   }else if(cmd.type==='ready'){
    if(cmd.ready)requireRule((cmd.map??'strand')===(r.map??'strand'),'stale')
    requireRule(typeof cmd.ready==='boolean'&&cmd.timed===r.timed,'stale')
    if(cmd.ready)requireRule(valid(cmd.deck),'deck')
    if(ready[side]===cmd.ready)return false
    r.decks[side]=cmd.ready?cmd.deck:null
    ready[side]=cmd.ready
    if(ready.every(Boolean))start(r,now)
   }else if(cmd.type==='clock'){
    requireRule(!side&&!ready.some(Boolean)&&typeof cmd.timed==='boolean','stale')
    r.timed=cmd.timed
   }else throw new Rejected('stale')
  }else{
   requireRule(r.game&&r.game===cmd.game,'stale')
   const m=r.match,review=r.review
   if(cmd.type==='again'){
    requireRule(m.winner!==null,'stale')
    if(r.again[side])return false
    r.again[side]=true
    if(r.again.every(Boolean))start(r,now)
   }else if(cmd.type==='advance'){
    requireRule(review&&review.before.round===cmd.round&&m.winner===null,'stale')
    if(review.ready[side])return false
    review.ready[side]=true
    if(r.timed&&review.ready.every(Boolean))r.deadline=now+turnLife
   }else if(cmd.type==='unlock'){
    // The second lock and the deadline resolve immediately. Never reopen a
    // revealed round or let a delayed request withdraw a replacement plan.
    requireRule(m.round===cmd.round&&m.winner===null&&(!review||review.ready[side]),'stale')
    const versions=r.lockVersions??=[0,0]
    if(!r.locks[side]&&cmd.lockVersion===versions[side]-1&&versions[side]>0)return false
    requireRule(r.locks[side]&&cmd.lockVersion===versions[side],'stale')
    r.locks[side]=null
    versions[side]++
   }else if(cmd.type==='lock'){
    // An ACK may be lost after either lock, including the resolving one.
    const prior=review?.before.round===cmd.round
    const existing=(prior?review.locks:r.locks)[side]
    requireRule(prior||m.round===cmd.round&&m.winner===null&&(!review||review.ready[side]),'stale')
    if(prior&&!existing)throw new Rejected('stale')
    // Pre-unlock clients and rooms have generation zero.
    if(!prior)requireRule((cmd.lockVersion??0)===(r.lockVersions?.[side]??0),'stale')
    const plan=move(prior?review.before:m,side,cmd.packet)
    if(existing){
     requireRule(JSON.stringify(plan)===JSON.stringify(existing),'conflict')
     return false
    }
    r.locks[side]=plan
    if(r.locks.every(Boolean))resolve(r,false)
   }else throw new Rejected('action')
  }
  r.revision++
  if(r.tokens.length===2)r.expires=now+matchLife
  return true
 }
 function view(r,side){
  const out={version:r.version,game:r.game,side,map:r.map??'strand',revision:r.revision,timed:r.timed,expires:r.expires,deadline:r.deadline}
  if(r.names)out.names=r.names.slice()
  if(r.lobby)return {...out,request:side===0?r.request?.id:undefined,requestName:side===0?r.request?.name:undefined,
   joined:r.tokens.length===2,ready:r.lobby.ready.slice(),
   chat:r.lobby.chat.map(({side,text})=>({side,text})),deck:r.decks[side]}
  if(!r.game)return out
  // Only the sender can reconcile optimistic messages by their private ticket.
  out.chat=(r.chat||[]).map(m=>m.side===side?{side,text:m.text,seq:m.seq,id:m.id}:{side:m.side,text:m.text,seq:m.seq})
  const review=r.review
  if(review&&!review.ready[side]){
   // A passenger and the next draw stay off the wire until Next round.
   out.position=seats.project(review.before,side)
   out.scene=core.sceneFor(review.scene,side)
   out.next={version:r.version,round:r.match.round,winner:r.match.winner,teams:r.match.teams.map((t,i)=>({
    energy:i===side?t.energy:null,...(r.version===core.captainRulesVersion?{captain:t.captain,xp:t.xp,rank:t.rank}:{})
   }))}
   out.again=r.again[side]
   out.timeout=review.timeout
  }else{
   out.position=seats.project(r.match,side)
   out.locked=!!r.locks[side]
   out.lockVersion=r.lockVersions?.[side]??0
  }
  return out
 }
 return {create,request,update,view,tick}
}
