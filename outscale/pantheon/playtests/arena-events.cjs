// Paired Forward Volley and mixed-deck trials with Raider in both seats.
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const c=require('../board/core.cjs')
const menu=readFileSync(join(__dirname,'../board/menu.js'),'utf8').split('let menuStep')[0]
const presets=Function('starter','styles',menu+';return presets')(c.starter,c.styles)
const [arena='none',level='hard',pairs='10',group='melee']=process.argv.slice(2)
const method={hard:'lookahead',expert:'mcts'}[level]
if(!method||!['none','strand','valley'].includes(arena)||!Number.isInteger(+pairs)||+pairs<1)throw Error('Expected map, difficulty and number of deals')
const shooters=['robin','apollo','odin','zeus','blackbeard','napoleon']
const rivals={
 solo:shooters.map(id=>[id]),
 melee:[presets[7],presets[10],presets[11],
  ['Werewolf',null,'werewolf tin tortoise invisible hannibal beowulf bigfoot hercules buddha musashi'.split(' ')],
  ['Minotaur',null,'minotaur thor beowulf hannibal mulan leonidas invisible achilles bigfoot hercules'.split(' ')],
  ['Arthur',null,'arthur athena monster joan michael leonidas medusa ra nightingale cerberus'.split(' ')]],
 floodgate:[presets[9]],riveted:[presets[5]]
}
function hash(n){
 let x=Math.imul(n^n>>>16,0x7feb352d)
 x=Math.imul(x^x>>>15,0x846ca68b)
 return (x^x>>>16)>>>0
}
// Match the same supporting nine and opponent across all six captains.
// Both draw from the rest of the roster, which still includes range-two cards.
function captainDecks(id,deal){
 const rand=c.randomStream(hash(6500000+deal+71444))
 const bag=Object.keys(c.fighters).filter(key=>!shooters.includes(key))
 const draw=n=>Array.from({length:n},()=>bag.splice(Math.floor(rand()*bag.length),1)[0])
 return [draw(10),[id,...draw(9)]]
}
for(const [name,,deck] of rivals[group]){
 let wins=0,draws=0,losses=0
 for(let deal=0;deal<+pairs;deal++){
  const decks=group==='solo'?captainDecks(name,deal):[deck,presets[6][2]]
  const seed=hash((group==='solo'?6500000:9400000)+deal)
  for(const swap of [0,1]){
   let s=c.createMatch(decks,seed,arena==='none'?undefined:arena)
   if(swap)s.teams.reverse()
   while(s.winner===null){
    const plans=decks.map((list,i)=>c.chooseLevel(method,c.publicView(s,i^swap),'rush',
     (seed+s.round*371+i*23875)>>>0,list,null,672))
    if(swap)plans.reverse()
    s=c.resolveRound(s,plans).next
   }
   if(s.winner===-1)draws++
   else if(s.winner===swap)losses++
   else wins++
  }
 }
 console.log(JSON.stringify({level,arena,name,wins,draws,losses,...(group==='solo'?{group}:{})}))
}
