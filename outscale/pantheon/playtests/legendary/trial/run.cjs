const {engine,six,myth,original}=require('./rules.cjs')
const {game,ids,profiles,decks,draw}=require('./match.cjs')
const fs=require('node:fs')
const [mode,shard='0',count='4',size='18',method='fast',names='']=process.argv.slice(2)
const c=engine('',mode==='stress'),N=+size
const table={},moments={},rivals={},S=new Set(six)
let games=0
// Mix consecutive seeds before feeding the board generator.
function seed(x){
 x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b)
 return (x^(x>>>16))>>>0
}
function add(key,g,i=0,watch=[]){
 const t=table[key]??={n:0,w:0,d:0,r:0,field:0,used:0}
 const score=i?1-g.score:g.score
 t.n++;t.w+=+(score===1);t.d+=+(score===.5);t.r+=g.round
 t.field+=+watch.every(id=>g.field[i].has(id))
 t.used+=+watch.every(id=>g.used[i].has(id))
}
function track(g){
 for(const map of g.feats)for(const [id,m] of Object.entries(map)){
  const t=moments[id]??={}
  for(const k in m)t[k]=(t[k]||0)+m[k]
  for(const k of ['loss','hits','ko']){const field=k+'_'+(m[k]||0);t[field]=(t[field]||0)+1}
 }
}
function stats(key,x){
 const t=table[key]
 t.sum=(t.sum||0)+x;t.sq=(t.sq||0)+x*x;t.deals=(t.deals||0)+1
}
function deal(d,pair,slot=0,mirror=true){
 const r=original.randomStream(d^0x9734feac)
 const own=draw(r,slot%2?[...pair].reverse():pair)
 let enemy
 do enemy=draw(r);while(!mirror&&enemy.includes(pair[0]))
 return [own,enemy]
}
const play=(...args)=>{games++;return game(...args)}
function policy(i){return [profiles[i%3],profiles[Math.floor(i/3)%3]]}
if(mode==='screen'||mode==='extra'){
 let i=-1
 for(const [a,x] of ids.entries())for(const y of ids.slice(a+1)){
  if(++i%count!==+shard||mode==='extra'&&!S.has(x)&&!S.has(y))continue
  const pair=[x,y]
  for(let r=0;r<N;r++){
   const d=seed((mode==='screen'?10000000:20000000)+i*1000+r)
   const ds=deal(d,pair,r),ps=policy(r+i*5)
   for(const s of [0,1]){
    const g=play(c,d,ds,ps,s,method,[],pair)
    add('all',g);add(pair.join('+'),g,0,pair);add(ps.join('/'),g)
    if(mode==='screen'){
     track(g)
     for(const j of [0,1]){
      for(const id of ds[j])add(id,g,j,[id])
      add('captain/'+ds[j][0],g,j,[ds[j][0]])
     }
    }
   }
  }
 }
}else if(mode==='compare'){
 for(const [i,id] of six.entries()){
  const old=engine(id)
  for(let r=+shard;r<N;r+=+count){
   const d=seed(40000000+i*100000+r),ds=deal(d,[id],0,false),ps=policy(r)
   let gap=0
   for(const s of [0,1]){
    const g=play(c,d,ds,ps,s,method),b=play(old,d,ds,ps,s,method)
    add(id,g,0,[id]);add(id+'/old',b,0,[id]);gap+=(g.score-b.score)/2
    add(id+'/'+ps[0],g,0,[id]);add(id+'/'+ps[0]+'/old',b,0,[id])
   }
   stats(id,gap)
  }
 }
}else if(['confirm','hard','stress','follow'].includes(mode)){
 for(const [i,key] of names.split(',').entries()){
  const pair=key.split('+')
  for(let r=+shard;r<N;r+=+count){
   const d=seed(({confirm:50000000,hard:60000000,follow:96000000,stress:70000000})[mode]+i*100000+r)
   const ds=deal(d,pair,r),ps=policy(r)
   let gap=0
   for(const [j,off] of (mode==='confirm'?[[],[pair[1]],[pair[0]],pair]:[[]]).entries())for(const s of [0,1]){
    const g=play(c,d,ds,ps,s,method,off,pair)
    add(key+'/'+j,g,0,pair)
    gap+=(j===0||j===3?1:-1)*g.score/2
    if(!j){add(key+'/'+ps[1],g,0,pair);track(g)}
   }
   stats(key+'/0',gap)
  }
 }
}else if(mode==='relay'){
 const priority=engine('','relay')
 for(let r=+shard;r<N;r+=+count){
  const d=seed(90000000+r),ds=deal(d,['hermes'],0,false),ps=policy(r)
  const diff=[0,0,0]
  for(const s of [0,1]){
   const g=play(c,d,ds,ps,s,method)
   const off=play(c,d,ds,ps,s,method,['hermes'])
   const first=play(priority,d,ds,ps,s,method)
   for(const [i,[key,a]] of [['standard',g],['spent',off],['prioritize',first]].entries()){
    add(key,a,0,['hermes'])
    table[key].rides=(table[key].rides||0)+(a.feats[0].hermes?.transport||0)
    diff[i]+=(a.score-(i===0?off.score:g.score))/2
   }
  }
  stats('standard',diff[0]);stats('prioritize',diff[2])
 }
}else if(mode==='lineup')require('./lineup.cjs')(N,shard,count,c,seed,play,decks,add)
else throw Error(mode)
console.log(JSON.stringify({mode,method,shard,size,names,games,table,moments}))
