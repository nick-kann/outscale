// Use a disposable private duel to verify the actual Worker and SQLite binding.
import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import core from '../core.cjs'
const origin=process.argv[2]
const id=()=>randomBytes(16).toString('hex')
const url=origin+'/v3/'+id()
const host=id(),guest=id(),invite=id()
async function send(token,type,extra={},status=200){
 const res=await fetch(url,{method:'POST',headers:{Origin:'https://playoutscale.com','Content-Type':'application/json'},
  body:JSON.stringify({type,token,version:core.rulesVersion,...extra}),signal:AbortSignal.timeout(12000)})
 assert.equal(res.status,status,type+' returned '+res.status)
 return res.json()
}
await send(host,'create',{invite,lobby:true})
await send(id(),'join',{invite:id(),deck:core.starter},403)
const joined=await send(guest,'join',{invite,lobby:true})
assert.equal(joined.side,1)
await send(id(),'join',{invite,lobby:true},409)
await send(id(),'sync',{},403)
assert.equal(joined.game,0)
assert.equal((await send(host,'ready',{game:0,ready:true,timed:false,deck:core.starter})).game,0)
assert.equal((await send(guest,'ready',{game:0,ready:true,timed:false,deck:core.starter})).game,1)
const command={game:1,round:1,packet:{orders:[],drops:[['mulan',21]]}}
const [a,b]=await Promise.all([send(host,'lock',command),send(host,'lock',command)])
assert.equal(a.revision,b.revision)
assert.ok((await send(host,'sync')).locked)
const other=await send(guest,'sync')
assert.deepEqual(other.position.teams[0].hand,[])
assert.equal(other.locks,undefined)
await send(guest,'lock',{...command,packet:{orders:[],drops:[]}})
const result=await send(host,'lock',command)
assert.equal(result.next.round,2)
assert.equal(result.scene.final.mulan.k,21)
await send(host,'leave',{game:1})
await send(guest,'sync',{},410)
console.log('Two seats, privacy, durable lock, duplicate requests, resolution and cleanup passed.')
