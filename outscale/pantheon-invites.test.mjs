import assert from 'node:assert/strict'
import test from 'node:test'
import {duelInvite,isRoomCode,newRoomCode,peerFragment} from './pantheon/board/duel-identity.mjs'

test('a room code has eight unambiguous characters and accepts lowercase input',()=>{
 for(let i=0;i<100;i++){
  const code=newRoomCode()
  assert.match(code,/^[A-HJ-NP-Z2-9]{8}$/)
  assert.ok(isRoomCode(code))
  assert.deepEqual(duelInvite('#'+code.toLowerCase()),{id:code,lobby:true})
 }
 for(const hash of ['#A234567','#A23456789','#ABCDE01I','#resume=ABCDEFGH','#p=short','#p='+'a'.repeat(22)]){
  assert.equal(duelInvite(hash),undefined)
 }
})
test('short peer fragments preserve every key byte and older invitations keep their handshake',()=>{
 const invite='fbff000102030405060708090a0b0cff',id='1'.repeat(32)
 assert.equal(peerFragment(invite),'#p=-_8AAQIDBAUGBwgJCgsM_w')
 const peer={peer:true,invite,lobby:true}
 assert.deepEqual(duelInvite(peerFragment(invite)),peer)
 assert.deepEqual(duelInvite('#duel=v2-'+invite+'-lobby'),peer)
 assert.deepEqual(duelInvite('#duel=v2-'+invite),{...peer,lobby:false})
 for(const suffix of ['','-timed','-lobby']){
  assert.deepEqual(duelInvite('#duel=v3-'+id+'-'+invite+suffix),
   {id,invite,timed:suffix==='-timed',lobby:suffix==='-lobby'})
 }
})
