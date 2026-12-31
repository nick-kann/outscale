const fs=require('node:fs'),assert=require('node:assert/strict')
const {publicView,chooseLevel,styles,starter,resolveRound,createMatch,randomStream,units,fighters,mine}=require('../core.cjs')
const [left,right,count='144',start='288']=process.argv.slice(2)
const pair=[left,right]
const supported=['easy','tactics','lookahead','84','168','336','672']
if (!pair.every(method=>supported.includes(method)) ||
    !Number.isSafeInteger(+count) || +count<1 || !Number.isSafeInteger(+start) || +start<0 ||
    !Number.isSafeInteger(+start + +count)) {
 throw Error('Expected two planners ('+supported.join(', ')+'), a positive deal count and a starting deal')
}
const asBot=(k)=>/^\d+$/.test(k)?'mcts':k
const types=Object.keys(styles),decks=[starter,...Object.values(styles).map(p=>p.deck)]
function shuffle(g){
 const r=randomStream(g),arr=Object.keys(fighters)
 for(let i=arr.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}
 return arr.slice(0,10)
}
const out={pair,count:+count,start:+start,deals:[]}
const dist=require('node:path').join(__dirname,'..','dist')
fs.mkdirSync(dist,{recursive:true})
const latest=require('node:path').join(dist,left+'-vs-'+right+'-'+start+'.json')
for(let g=+start;g<+start+(+count);g++){
 const block=Math.floor(g/(types.length*decks.length)),d=Math.floor(g/types.length)%decks.length,pi=g%types.length
 const lists=block%4<2?[decks[d],decks[d]]:block%4===2?[decks[d],decks[(d+1+pi)%decks.length]]:[shuffle(9661+g*2049),shuffle(18639+g*811)]
 const stylesInPlay=[types[pi],types[(pi+(block%4===1?0:block%2+1))%types.length]]
 const deal={g,kind:block%4<2?'same deck':block%4===2?'mixed deck':'shuffled deck',styles:stylesInPlay,lists,games:[]}
 const gameSeed=(1155423+g*277357)>>>0
 for(let swap=0;swap<2;swap++){
  const seats=swap?pair.slice().reverse():pair
  let s=createMatch(lists,gameSeed)
  let depth=[[0,0,0],[0,0,0]],ext=0,orders=0,treeNodes=0,crowd=0
  while(s.winner===null){
   const plans=seats.map((method,seat)=>{
    const seed=(0x658101+g*11113+seat*524291+s.round*19373)>>>0
    const view=publicView(s,seat),stats={}
    const plan=chooseLevel(asBot(method),view,stylesInPlay[seat],seed,lists[seat],stats,Number(method)||84)
    assert.equal(Object.keys(plan.orders).length,mine(s.board,seat).length)
    if(stats.depth)stats.depth.forEach((v,i)=>depth[seat^swap][i]+=v)
    ext+=stats.extensions||0;treeNodes+=stats.unique||0;orders++
    return plan
   })
   const r=resolveRound(s,plans)
   crowd=Math.max(crowd,units(r.scene.opening).length)
   s=r.next
   assert(s.round<=20)
   assert.equal(new Set(units(s.board).map(u=>u.k)).size,units(s.board).length)
   for(let seat=0;seat<2;seat++){
    assert(mine(s.board,seat).length<=5)
    assert(s.teams[seat].energy>=0&&s.teams[seat].energy<=9)
   }
  }
  deal.games.push({swap,points:s.winner===-1?.5:s.winner===swap?1:0,rounds:s.round,orders,crowd,ext,depth,treeNodes})
 }
 out.deals.push(deal)
 if(out.deals.length%12===0||out.deals.length===+count){
  fs.writeFileSync(latest,JSON.stringify(out))
  console.log(pair.join('/'),out.deals.length,'of',count,Math.round(process.uptime())+'s')
 }
}
