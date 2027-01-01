// The fragment is an invitation secret. Neither the signaling address nor
// the public relay topic contains it. Authenticate packets on both paths.
async function connectDuel(r,code){
 const encoder=new TextEncoder(),decoder=new TextDecoder()
 const bytes=Uint8Array.from(code.match(/../g),b=>parseInt(b,16))
 const key=await crypto.subtle.importKey('raw',bytes,'AES-GCM',false,['encrypt','decrypt'])
 const name=await seal('pantheon-link2-'+code)
 if(room!==r)return
 const id=ticket(),side=r.side,version=rulesVersion+(r.hall?'-lobby2':'-link2')
 const topic=n=>'outscale/pantheon/v2/'+name+'/'+n
 const auth=n=>encoder.encode(topic(n))
 const created=Date.now(),queue=[]
 let peer,direct,relay,subscribed=false,opening=false,other=null,lastSeen=0,lastSent=0
 let reactionSent=0,reactionSeen=0
 let sent=0,received=0,stopped=false,inbox=Promise.resolve(),route=''
 let lastRelayStart=0,relayUntil=0
 const status=$('inviteState')
 const live=()=>!stopped&&room===r
 const badge=document.createElement('button')
 badge.className='linkStatus'
 badge.hidden=true
 preview.append(badge)
 badge.onclick=()=>{
  if(!live())return
  badge.textContent='Reconnecting…'
  recover()
 }
 function waiting(){
  if(!live()||r.game)return
  if(r.hall){if(!side||other)r.connected(!!other);return}
  if(side)status.textContent=other?'Starting duel…':'Joining opponent… Keep both game tabs open.'
  else{
   $('inviteActions').hidden=false
   status.textContent=other?'Opponent found. Starting duel…':'Send this link to your opponent. Return here after sharing it.'
  }
 }
 async function transmit(leaving=false,reaction){
  if(!live()||(!side&&!other))return
  const msg=queue[0]
  // An RTC channel can stay open in just one direction after an app
  // switch. Ask the peer still hearing us to also send via the relay.
  const retry=!!r.game&&Date.now()-lastSeen>10000
  const packet={version,battleChat:true,unlock:true,supports:captainRulesVersion,rules:side?undefined:r.version,
   from:id,to:other,ack:received,seq:msg?.seq||0,data:msg?.data,leaving,retry,reaction,reactId:reaction?++reactionSent:undefined}
  const iv=crypto.getRandomValues(new Uint8Array(12))
  const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:auth(side)},key,encoder.encode(JSON.stringify(packet)))
  if(!leaving&&!live())return
  const box=btoa(String.fromCharCode(...iv,...new Uint8Array(encrypted)))
  lastSent=Date.now()
  if(direct?.open){
   try{direct.send(box)}catch{direct=null;backup()}
  }
  // Use one transport once the other seat has acknowledged it. Duplicate
  // packets during handover are harmless, including a retransmitted reveal.
  if(subscribed&&(!direct?.open||route!=='direct'||retry||lastSent<relayUntil)){
   relay.publish(topic(side),box,{qos:0,retain:false})
  }
 }
 function incoming(box,path){
  if(!live()||typeof box!=='string'||box.length>24000)return
  inbox=inbox.then(async()=>{
   if(!live())return
   let packet
   try{
    const raw=Uint8Array.from(atob(box),s=>s.charCodeAt(0))
    const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:raw.slice(0,12),additionalData:auth(1-side)},key,raw.slice(12))
    packet=JSON.parse(decoder.decode(plain))
   }catch{return} // Ignore unrelated or unauthenticated public traffic.
   if(!live())return
   const {from,to,seq,ack,data}=packet
   if(packet.version!==version||!/^([a-f0-9]{32})$/.test(from))return
   if((other&&from!==other)||(to!==id&&(side||to!==null)))return
   if(packet.leaving){
    if(from===other)roomError(r,'Your opponent left the duel.')
    return
   }
   // Older peers treat unknown turn messages as fatal.
   if(packet.battleChat===true)r.peerChat=true
   if(packet.unlock===true)r.peerUnlock=true
   const first=!other
   if(first&&r.hall){
    const rules=side?(packet.rules||rulesVersion):r.version
    if(rules!==rulesVersion&&(rules!==captainRulesVersion||packet.supports!==captainRulesVersion)){
     roomError(r,'Both players need the latest Pantheon to play Ascension.')
     return
    }
    if(side)useDuelRules(r,rules)
   }
   other=from;lastSeen=Date.now();route=path
   if(packet.retry){
    relayUntil=lastSeen+15000
    if(path==='direct'&&lastSeen-lastRelayStart>30000)recover()
    else backup()
   }
   badge.hidden=true
   if(to===null){waiting();transmit();return}
   if(!r.game&&r.hall){if(first)waiting()}
   else if(!r.game)newOnlineMatch(r)
   if(!Number.isSafeInteger(ack)||ack>sent||!Number.isSafeInteger(seq))throw Error('Bad sequence')
   // One tap can arrive on both routes during handover. Only a new tap restarts it.
   if(packet.reaction&&Number.isSafeInteger(packet.reactId)&&packet.reactId>reactionSeen){
    reactionSeen=packet.reactId
    reactions.receive(r,packet.reaction)
   }
   const advanced=queue.length&&queue[0].seq===ack
   if(advanced)queue.shift()
   if(seq===received+1){
    if(data?.type==='lobby'&&r.lobbyEvent)r.lobbyEvent(data)
    else if(data?.type==='captain'&&r.hall&&r.receiveCaptain)r.receiveCaptain(data.id)
    else if(data?.type==='chat'){
     if(typeof data.text==='string'&&data.text.length<=240&&data.text.trim())
      r.chat?.add({side:1-side,text:data.text.trim()})
    }else await receiveTurn(r,data)
    received=seq
   }
   if(first||seq||advanced&&queue.length)transmit()
  }).catch(()=>roomError(r,'A turn could not be verified. Start a fresh duel.'))
 }
 // A reaction rides one packet and never enters the reliable turn queue.
 r.react=message=>transmit(false,message)
 r.channel={send(data){
  if(data.type==='chat'&&queue.length>=4)return false
  queue.push({seq:++sent,data})
  if(queue.length===1)transmit()
  return true
 }}
 function attach(c){
  if(!live()||!c||direct?.open){c?.close();return}
  direct=c
  c.on('open',()=>{if(live()&&direct===c){waiting();transmit()}})
  c.on('data',box=>{if(direct===c)incoming(box,'direct')})
  const lost=()=>{
   if(live()&&direct===c){direct=null;backup();transmit()}
  }
  c.on('error',lost);c.on('close',lost)
 }
 async function primary(){
  if(!window.RTCPeerConnection){backup();return}
  try{
   await import('./peerjs-1.5.5.min.js')
   if(!live())return
   const address='outscale-'+name.slice(0,32)
   peer=new window.Peer(side?'guest-'+id:address)
   peer.on('error',()=>{if(!direct?.open)backup()})
   peer.on('disconnected',()=>{if(!direct?.open)backup()})
   peer.on('connection',c=>side?c.close():attach(c))
   peer.on('open',()=>{
    if(!live())return
    if(side)attach(peer.connect(address,{serialization:'json',reliable:true}))
    else waiting()
   })
  }catch{backup()}
 }
 async function backup(){
  if(!live()||opening||relay)return
  opening=true
  try{
   const {default:mqtt}=await import('./mqtt-5.14.1.js')
   if(!live())return
   lastRelayStart=Date.now()
   const client=relay=mqtt.connect('wss://broker.emqx.io:8084/mqtt',{
    clean:true,connectTimeout:8000,reconnectPeriod:2500,keepalive:15,
    queueQoSZero:false,resubscribe:false
   })
   // Ignore late events from a socket replaced on resume.
   const current=()=>live()&&client===relay
   client.on('connect',()=>{
    if(!current())return
    client.subscribe(topic(1-side),{qos:0},(error,granted)=>{
     if(!current()||error||granted?.[0]?.qos!==0)return
     subscribed=true
     waiting();transmit()
    })
   })
   client.on('message',(t,box)=>{if(current()&&t===topic(1-side)&&box.length<=24000)incoming(box.toString(),'relay')})
   client.on('close',()=>{if(current())subscribed=false})
   client.on('error',()=>{if(current())subscribed=false})
  }catch{if(live()&&!r.game)status.textContent='Reconnecting…'}
  finally{opening=false}
 }
 // Keep the seat, pending orders and acknowledgement counters intact.
 // A suspended WebSocket can report connected long after it stopped working.
 function recover(){
  const now=Date.now()
  relayUntil=now+15000
  if(relay&&now-lastRelayStart>3000){
   const stale=relay
   relay=null;subscribed=false
   stale.end(true)
  }
  backup()
  transmit()
 }
 let resumed=0
 function check(){
  if(!live())return
  const now=Date.now(),age=now-created,silent=now-Math.max(lastSeen,resumed||created)
  if(document.hidden)return
  if(!r.game&&!side&&!other){
   if(age>600000){roomError(r,'This unused invite expired. Create a new link.');return}
   if(age>32000&&$('inviteActions').hidden){roomError(r,'Could not reach the invite service. Try a different network.');return}
  }else if(!r.game&&silent>45000){
   roomError(r,'Couldn’t reach the other player. Open a fresh invite with both game tabs in the foreground.')
   return
  }
  if(!r.game&&!other&&age>15000&&(side||!$('inviteActions').hidden)){
   const hint=side?'Still trying… Ask your opponent to bring the game back on screen.':'Waiting for opponent to join. Keep this tab on screen.'
   if(status.textContent!==hint)status.textContent=hint
  }
  if(age>3500&&(!direct?.open||silent>10000))backup()
  if(r.game&&silent>13000){
   // A phone can pause JS for minutes. Silence never forfeits a live game.
   const hint=silent>30000?'Waiting for opponent · Tap to retry':'Reconnecting… Tap to retry'
   if(badge.textContent!==hint)badge.textContent=hint
   badge.hidden=false
   if(silent>20000&&now-lastRelayStart>30000)recover()
  }
  if(now-lastSent>=(queue.length||!r.game?1800:5000))transmit()
 }
 function resume(){
  if(!live()||document.hidden)return
  resumed=Date.now()
  if(r.game&&resumed-lastSeen>10000){recover();return}
  if(!direct?.open)backup()
  transmit()
 }
 const timer=setInterval(check,1000)
 document.addEventListener('visibilitychange',resume)
 window.addEventListener('online',resume)
 window.addEventListener('pageshow',resume)
 r.disconnect=()=>{
  const sentLeave=other?transmit(true):Promise.resolve()
  stopped=true
  clearInterval(timer);badge.remove()
  document.removeEventListener('visibilitychange',resume)
  window.removeEventListener('online',resume)
  window.removeEventListener('pageshow',resume)
  sentLeave.catch(()=>{}).finally(()=>setTimeout(()=>{peer?.destroy();relay?.end(true)},150))
 }
 primary()
}
