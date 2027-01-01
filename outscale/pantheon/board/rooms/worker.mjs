import {DurableObject} from 'cloudflare:workers'
import * as core from '../dist/room-core.mjs'
import {isRoomCode} from '../duel-identity.mjs'
import {gameService,Rejected} from './game.mjs'

const service=gameService(core)
const versions=[core.previousRulesVersion,core.lastRulesVersion,core.eventRulesVersion,core.balanceRulesVersion,core.allyRulesVersion,core.stageRulesVersion,core.aimRulesVersion,core.returnRulesVersion,core.travelRulesVersion,core.rulesVersion,core.captainRulesVersion]
const ticket=s=>typeof s==='string'&&/^[0-9a-f]{32}$/.test(s)
async function digest(token){
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))
 return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')
}
function json(data,status=200){
 return Response.json(data,{status,headers:{'Cache-Control':'no-store'}})
}
const fail=(error,status=400)=>json({error},status)

// Best-effort burst limits per Worker isolate. Bound memory and discard IPs
// after each window. Workers Free supplies the account-wide ceiling.
const bursts=new Map()
let windowEnds=0
function allow(key,max){
 if(Date.now()>=windowEnds){bursts.clear();windowEnds=Date.now()+60000}
 if(bursts.size>=4096&&!bursts.has(key))return false
 const n=(bursts.get(key)||0)+1
 bursts.set(key,n)
 return n<=max
}

export default {
 async fetch(req,env){
  const url=new URL(req.url)
  if(url.pathname==='/health')return json({version:core.rulesVersion,rooms:!!env.ROOMS,release:env.PANTHEON_RELEASE})
  const origin=req.headers.get('Origin')
  if(origin!=='https://playoutscale.com'&&!(env.LOCAL==='yes'&&/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)))return fail('origin',403)
  const cors={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST, OPTIONS',
   'Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'86400',Vary:'Origin'}
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors})
  const room=url.pathname.slice(4)
  if(!url.pathname.startsWith('/v3/')||(!ticket(room)&&!isRoomCode(room)))return fail('path',404)
  const socket=req.headers.get('Upgrade')?.toLowerCase()==='websocket'
  const ip=req.headers.get('CF-Connecting-IP')||'local'
  const run=async()=>{
   if(!allow(ip,180))return fail('busy',429)
   const stub=env.ROOMS.get(env.ROOMS.idFromName(room))
   if(socket)return stub.fetch(req)
   if(req.method!=='POST'||!req.headers.get('Content-Type')?.startsWith('application/json'))return fail('request')
   if(!(Number(req.headers.get('Content-Length'))>0&&Number(req.headers.get('Content-Length'))<=16384))return fail('size',413)
   const cmd=await req.json().catch(()=>null)
   if(!ticket(cmd?.token)||!versions.includes(cmd.version)||
      cmd.type==='create'&&![core.rulesVersion,core.captainRulesVersion].includes(cmd.version))return fail('version')
   if(cmd.type==='create'||cmd.type==='join'){
    cmd.approval=isRoomCode(room)
    if(cmd.approval){
     if(cmd.lobby!==true)return fail('invite')
     delete cmd.invite
    }else{
     if(!ticket(cmd.invite)||cmd.invite===cmd.token)return fail('invite')
     cmd.invite=await digest(cmd.invite)
    }
    if(cmd.type==='create'&&!allow('create/'+ip,12))return fail('busy',429)
   }
   cmd.token=await digest(cmd.token)
   return stub.fetch('https://room/action',{method:'POST',body:JSON.stringify(cmd)})
  }
  const result=await run()
  if(socket)return result
  return new Response(result.body,{status:result.status,headers:{...Object.fromEntries(result.headers),...cors}})
 }
}

export class DuelRoom extends DurableObject {
 async fetch(req){
  const socket=req.method==='GET'
  let cmd
  if(socket){
   // Revisions and live reactions share this connection. The credential
   // is never included in URLs, attachments or notifications.
   const [protocol,token]=req.headers.get('Sec-WebSocket-Protocol')?.split(/,\s*/)||[]
   if(protocol!=='pantheon'||!ticket(token))return fail('seat',403)
   cmd={type:'watch',token:await digest(token)}
  }else cmd=await req.json()
  try{
   return await this.ctx.blockConcurrencyWhile(async()=>{
    try{return await this.handle(cmd)}
    catch(e){
     if(e instanceof Rejected)return fail(e.message,409)
     throw e
    }
   })
  }catch{return fail('retry',503)}
 }
 async handle(cmd){
  const store=this.ctx.storage,now=Date.now()
  let r=await store.get('duel'),changed=false
  if(r&&r.expires<=now){await this.remove();return fail('expired',410)}
  if(!r){
   if(cmd.type!=='create')return fail('expired',410)
   r=service.create(cmd.token,cmd.invite,cmd,now)
   changed=true
  }
  // Updated clients may finish old rooms. An old client cannot enter a new room.
  // Guests know only the code. A current Beta client can advertise support
  // for Ascension, then use the host's version for every subsequent command.
  const supports=cmd.version===core.rulesVersion&&cmd.supports===core.captainRulesVersion?cmd.supports:cmd.version
  if(!versions.includes(r.version)||cmd.type!=='watch'&&versions.indexOf(supports)<versions.indexOf(r.version))return fail('version',409)
  let side=r.tokens.indexOf(cmd.token)
  if(side===-1){
   if(cmd.type==='create')return fail('taken',409)
   // A request is not a seat. Never send the room view or open a socket
   // until the host admits this exact request.
   if(r.approval&&r.tokens.length===1&&cmd.type!=='watch'){
    const revision=r.revision
    const result=service.request(r,cmd)
    if(revision!==r.revision)await this.save(r)
    return json({...result,now})
   }
   if(cmd.type!=='join')return fail('seat',403)
   if(r.tokens.length===2)return fail('full',409)
   if(r.invite!==cmd.invite)return fail('invite',403)
   side=1
   changed=service.update(r,side,cmd,now)
  }else if(cmd.type==='leave'){
   if(cmd.game!==r.game)return fail('stale',409)
   await this.remove()
   return json({left:true})
  }else{
   // Commit an elapsed deadline even when the triggering action is stale.
   if(service.tick(r,now))await this.save(r)
   if(!['sync','watch','create','join'].includes(cmd.type))changed=service.update(r,side,cmd,now)
  }
  // The sender already receives the updated chat in the POST response.
  // Avoid a second fetch for every message during a burst.
  if(changed)await this.save(r,cmd.type==='chat'&&r.game?1-side:undefined)
  if(cmd.type==='watch'){
   const [client,server]=Object.values(new WebSocketPair())
   for(const ws of this.ctx.getWebSockets(String(side)))ws.close(1000,'Replaced')
   this.ctx.acceptWebSocket(server,[String(side)])
   server.send(String(r.revision))
   return new Response(null,{status:101,webSocket:client,headers:{'Sec-WebSocket-Protocol':'pantheon'}})
  }
  return json({...service.view(r,side),now})
 }
 async save(r,notifySide){
  await this.ctx.storage.transaction(async txn=>{
   await txn.put('duel',r)
   await txn.setAlarm(r.deadline||r.expires)
  })
  const sockets=notifySide===undefined?this.ctx.getWebSockets():this.ctx.getWebSockets(String(notifySide))
  for(const ws of sockets){
   try{ws.send(String(r.revision))}catch{/* A disconnected seat can fetch its snapshot. */}
  }
 }
 async remove(){
  await this.ctx.storage.deleteAlarm()
  await this.ctx.storage.deleteAll()
  for(const ws of this.ctx.getWebSockets()){
   try{ws.send('closed');ws.close(1000,'Closed')}catch{}
  }
 }
 async alarm(){
  await this.ctx.blockConcurrencyWhile(async()=>{
   const r=await this.ctx.storage.get('duel')
   if(!r)return
   const now=Date.now()
   if(now>=r.expires){await this.remove();return}
   if(service.tick(r,now))await this.save(r)
   else await this.ctx.storage.setAlarm(r.deadline||r.expires)
  })
 }
 webSocketMessage(socket,message){
  // This side channel never changes a revision, extends a deadline or writes a turn.
  if(typeof message!=='string'||!/^react:[1-9][0-9]{0,8}:(mad|cry|laugh|shock)$/.test(message)){
   socket.close(1008,'Invalid reaction')
   return
  }
  const now=Date.now()
  // Allow rapid taps, bounding automated floods without a per-tap cooldown.
  let burst=socket.deserializeAttachment()
  if(!burst||now>=burst.until)burst={until:now+1000,count:0}
  if(burst.count>=30)return
  burst.count++
  socket.serializeAttachment(burst)
  const [side]=this.ctx.getTags(socket)
  for(const ws of this.ctx.getWebSockets(side==='0'?'1':'0')){
   try{ws.send(message)}catch{/* Reactions expire immediately if the other seat is offline. */}
  }
 }
 webSocketError(socket){socket.close(1011,'Reconnect')}
}
