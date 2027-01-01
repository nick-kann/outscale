// Room codes are public addresses. Only the host can admit a guest, and
// both players still need independent private seat tokens to play.
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const isRoomCode=value=>typeof value==='string'&&/^[A-HJ-NP-Z2-9]{8}$/.test(value)
export function newRoomCode(){
 return Array.from(crypto.getRandomValues(new Uint8Array(8)),n=>alphabet[n&31]).join('')
}

// Without a room server the link itself carries the 16-byte peer key.
// Keep all of it, using unpadded base64url in place of hexadecimal.
export function peerFragment(invite){
 const bytes=invite.match(/../g).map(pair=>parseInt(pair,16))
 return '#p='+btoa(String.fromCharCode(...bytes)).slice(0,22).replaceAll('+','-').replaceAll('/','_')
}

export function duelInvite(hash){
 const code=hash.slice(1).toUpperCase()
 if(hash.startsWith('#')&&isRoomCode(code))return {id:code,lobby:true}
 const short=/^#p=([A-Za-z0-9_-]{21}[AQgw])$/.exec(hash)
 if(short){
  const bytes=atob(short[1].replaceAll('-','+').replaceAll('_','/')+'==')
  const invite=Array.from(bytes,c=>c.charCodeAt(0).toString(16).padStart(2,'0')).join('')
  return {peer:true,invite,lobby:true}
 }
 const peer=/^#duel=v2-([a-f0-9]{32})(-lobby)?$/.exec(hash)
 if(peer)return {peer:true,invite:peer[1],lobby:!!peer[2]}
 const saved=/^#duel=v3-([a-f0-9]{32})-([a-f0-9]{32})(-timed|-lobby)?$/.exec(hash)
 if(saved)return {id:saved[1],invite:saved[2],timed:saved[3]==='-timed',lobby:saved[3]==='-lobby'}
}

// Names are optional, scoped to this duel and always displayed as text.
export const duelNameLimit=24
export function duelName(value){
 if(typeof value!=='string'||value.length>duelNameLimit)return null
 return value.normalize('NFC').replace(/[\p{Cc}\p{Cf}\p{Cs}]/gu,'').trim().replace(/\s+/gu,' ')
}
