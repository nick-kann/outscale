// The fragment is an invitation secret. Neither the signaling address nor
// the public relay topic contains it. Authenticate packets on both paths.
async function connectDuel(r,code){
 const encoder=new TextEncoder(),decoder=new TextDecoder()
 const bytes=Uint8Array.from(code.match(/../g),b=>parseInt(b,16))
 const key=await crypto.subtle.importKey('raw',bytes,'AES-GCM',false,['encrypt','decrypt'])
 const name=await seal('pantheon-link2-'+code)
 if(room!==r)return
 const id=ticket(),side=r.side,version=rulesVersion+'-link2'
 const topic=n=>'outscale/pantheon/v2/'+name+'/'+n
 const auth=n=>encoder.encode(topic(n))
 const created=Date.now(),queue=[]
 let peer,direct,relay,subscribed=false,opening=false,other=null,lastSeen=0,lastSent=0
 let sent=0,received=0,stopped=false,inbox=Promise.resolve(),route=''
 const status=$('inviteState')
 const live=()=>!stopped&&room===r
 const badge=document.createElement('button')
 badge.className='linkStatus'
 badge.hidden=true
 preview.append(badge)
 badge.onclick=()=>{if(live()){backup();transmit()}}
 function waiting(){
  if(!live()||r.game)return
  if(side)status.textContent=other?'Starting duel…':'Joining your friend… Keep both game tabs open.'
  else{
   $('inviteActions').hidden=false
   status.textContent=other?'Friend found. Starting duel…':'Send this link to one friend. Return here after sharing it.'
  }
 }
 async function transmit(leaving=false){
  if(!live()||(!side&&!other))return
  const msg=queue[0]
  const packet={version,from:id,to:other,ack:received,seq:msg?.seq||0,data:msg?.data,leaving}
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
  if(subscribed&&(!direct?.open||route!=='direct'||lastSent-lastSeen>10000)){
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
    if(from===other)roomError(r,'Your friend left the duel.')
    return
   }
   const first=!other
   other=from;lastSeen=Date.now();route=path
   badge.hidden=true
   if(to===null){waiting();transmit();return}
   if(!r.game)newOnlineMatch(r)
   if(!Number.isSafeInteger(ack)||ack>sent||!Number.isSafeInteger(seq))throw Error('Bad sequence')
   const advanced=queue.length&&queue[0].seq===ack
   if(advanced)queue.shift()
   if(seq===received+1){
    await receiveTurn(r,data)
    received=seq
   }
   if(first||seq||advanced&&queue.length)transmit()
  }).catch(()=>roomError(r,'A turn could not be verified. Start a fresh duel.'))
 }
 r.channel={send(data){
  queue.push({seq:++sent,data})
  if(queue.length===1)transmit()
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
   relay=mqtt.connect('wss://broker.emqx.io:8084/mqtt',{
    clean:true,connectTimeout:8000,reconnectPeriod:2500,keepalive:15,
    queueQoSZero:false,resubscribe:false
   })
   relay.on('connect',()=>relay.subscribe(topic(1-side),{qos:0},(error,granted)=>{
    if(!live()||error||granted?.[0]?.qos!==0)return
    subscribed=true
    waiting();transmit()
   }))
   relay.on('message',(t,box)=>{if(t===topic(1-side)&&box.length<=24000)incoming(box.toString(),'relay')})
   relay.on('close',()=>{subscribed=false})
   relay.on('error',()=>{subscribed=false})
  }catch{if(live()&&!r.game)status.textContent='Reconnecting…'}
  finally{opening=false}
 }
 let resumed=0
 function check(){
  if(!live())return
  const now=Date.now(),age=now-created,silent=now-Math.max(lastSeen,resumed||created)
  if(document.hidden)return
  if(!r.game&&!side&&!other){
   if(age>600000){roomError(r,'This unused invite expired. Create a new link.');return}
   if(age>32000&&$('inviteActions').hidden){roomError(r,'Could not reach the invite service. Try a different network.');return}
  }else if(silent>(r.game?75000:45000)){
   roomError(r,r.game?'Your friend stopped responding. Start a new duel.':'Couldn’t reach the other player. Open a fresh invite with both game tabs in the foreground.')
   return
  }
  if(!r.game&&!other&&age>15000&&(side||!$('inviteActions').hidden)){
   const hint=side?'Still trying… Ask your friend to bring the game back on screen.':'Waiting for your friend to join. Keep this tab on screen.'
   if(status.textContent!==hint)status.textContent=hint
  }
  if(age>3500&&(!direct?.open||silent>10000))backup()
  if(r.game&&silent>13000){
   badge.textContent='Reconnecting… Tap to retry'
   badge.hidden=false
  }
  if(now-lastSent>=(queue.length||!r.game?1800:5000))transmit()
 }
 function resume(){
  if(!live()||document.hidden)return
  resumed=Date.now()
  if(!direct?.open||resumed-lastSeen>10000)backup()
  if(relay&&!relay.connected&&!relay.reconnecting)relay.reconnect()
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
