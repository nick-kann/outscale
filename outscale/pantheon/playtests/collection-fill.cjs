const assert=require('node:assert/strict')
const c=require('../board/core.cjs')
const {Common}=require('../board/rarities.json')
function fill(base,gaps,seed){
 const random=c.randomStream(seed)
 const deck=base.slice()
 const price=id=>c.cards[id][1]
 for(const i of gaps){
  const diff=id=>Math.abs(price(id)-price(base[i]))
  const pool=Common.filter(k=>!base.includes(k)&&!deck.includes(k)).sort((a,b)=>diff(a)-diff(b))
  const closest=pool.filter(k=>diff(k)===diff(pool[0]))
  deck[i]=closest[Math.floor(random()*closest.length)]
 }
 assert.equal(new Set(deck).size,10)
 return deck
}
module.exports=fill
