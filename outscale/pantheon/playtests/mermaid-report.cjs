// Compare pass ten on the exact same deals as the pass-nine duo study.
// Pass the old duo outputs first, then --after and the new song outputs.
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const args=process.argv.slice(2)
const fresh=args[0]==='--fresh'
if(fresh)args.shift()
const cut=args.indexOf('--after')
assert(cut>0&&cut<args.length-1)
const modes=fresh?['lead']:['lead','swap']
const decks=['Chorus','Crossfire','Escort','Undercurrent']
const rivals=Object.keys(require('../board/captain-decks.json')).sort()
const key=u=>[u.method,u.name,u.other,u.mode,u.rival,u.seed,u.map,u.seat].join('/')
function load(files){
 const rows=files.flatMap(path=>readFileSync(path,'utf8').trim().split('\n').map(s=>JSON.parse(s)))
  .filter(u=>u.id==='mermaid'&&modes.includes(u.mode))
 const games=new Map(rows.map(u=>[key(u),u]))
 assert.equal(rows.length,128*modes.length)
 assert.equal(games.size,rows.length)
 for(const u of rows){
  assert([0,1].includes(u.seat)&&[0,.5,1].includes(u.score))
  assert.equal(games.get(key({...u,seat:1-u.seat})).deal,u.deal)
  assert.equal(games.get(key({...u,mode:'lead'})).deal,u.deal)
 }
 for(const name of decks)for(const mode of modes)for(const method of ['tactics','lookahead']){
  const group=rows.filter(u=>u.name===name&&u.mode===mode&&u.method===method&&!u.seat)
  assert.deepEqual(group.map(u=>u.rival).sort(),rivals)
  assert.equal(group.filter(u=>u.map==='valley').length,4)
 }
 return games
}
const before=load(args.slice(0,cut)),after=load(args.slice(cut+1))
const games=[...after.values()]
for(const u of games)assert.equal(before.get(key(u)).deal,u.deal)
const count=(xs,f)=>xs.filter(f).length
const sum=(xs,f)=>xs.reduce((a,u)=>a+f(u),0)
function summary(xs){
 const points=sum(xs,u=>u.score)
 return {points,score:+(100*points/xs.length).toFixed(1),entered:count(xs,u=>u.entry),
  fell:count(xs,u=>u.fallen),fellWithoutHealing:count(xs,u=>u.fallen&&!u.heals),
  healed:count(xs,u=>u.heals),hp:sum(xs,u=>u.heals),sang:count(xs,u=>u.cast),repeated:count(xs,u=>u.cast>1),
  III:count(xs,u=>u.awake),IV:count(xs,u=>u.ascend)}
}
function compare(xs){
 const old=xs.map(u=>before.get(key(u)))
 const delta=xs.map((u,i)=>u.score-old[i].score)
 return {games:xs.length,before:summary(old),after:summary(xs),
  better:count(delta,x=>x>0),same:count(delta,x=>x===0),worse:count(delta,x=>x<0)}
}
const result={}
for(const mode of modes){
 const xs=games.filter(u=>u.mode===mode)
 result[mode]={all:compare(xs),normal:compare(xs.filter(u=>u.method==='tactics')),
  hard:compare(xs.filter(u=>u.method==='lookahead'))}
 for(const name of decks)result[mode][name]=compare(xs.filter(u=>u.name===name))
}
console.log(JSON.stringify(result,null,2))
