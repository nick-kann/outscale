const testPositions=POSITIONS
const names=['lookahead','84','168','336','672']
function measure(key,f){
 const start=performance.now()
 const plan=chooseLevel(key==='lookahead'?key:'mcts',f.view,f.profile,f.seed,f.deck,null,Number(key)||84)
 const ms=performance.now()-start
 if(!plan||!plan.orders||!plan.drops)throw Error('Missing plan')
 return ms
}
onmessage=()=>{
 try{
  const log=Object.fromEntries(names.map(k=>[k,[]]))
  for(const f of testPositions.slice(0,6))for(const method of names)measure(method,f)
  const n=24
  for(let i=0;i<n;i++){
   for(let j=0;j<names.length;j++){
    const method=names[(i+j)%names.length]
    log[method].push(measure(method,testPositions[(i*17)%testPositions.length]))
   }
   postMessage({progress:i+1,total:n})
  }
  const scores={}
  for(const key of names){
   const times=log[key].sort((a,b)=>a-b)
   scores[key]={median:(times[n/2-1]+times[n/2])/2,p95:times[Math.ceil(.95*n)-1]}
  }
  postMessage({scores})
 }catch(e){postMessage({error:e.message})}
}
