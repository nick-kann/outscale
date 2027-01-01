// Read the concatenated JSONL files in one directory. A missing seat,
// team or deal must fail before it can turn into a reported zero.
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {decks,sets}=require('./field-decks.cjs')
const rarity=Object.fromEntries(Object.entries(require('../board/rarities.json')).flatMap(([tier,ids])=>ids.map(id=>[id,tier])))
const read=name=>readFileSync(join(process.argv[2],name+'.jsonl'),'utf8').trim().split('\n').map(line=>JSON.parse(line))
const by=(rows,key,fn)=>Object.fromEntries(Object.entries(Object.groupBy(rows,key)).sort(([a],[b])=>a.localeCompare(b)).map(([name,list])=>[name,fn(list)]))
const sum=(rows,f)=>rows.reduce((s,r)=>s+f(r),0)
const count=(rows,f)=>rows.filter(f).length
const pct=(n,d)=>d?Math.round(1000*n/d)/10:null
const avg=(rows,f)=>Math.round(100*sum(rows,f)/rows.length)/100
function median(values){
 const a=values.filter(Boolean).sort((x,y)=>x-y),n=a.length
 return n?(a[(n-1)>>1]+a[n>>1])/2:null
}
function changes(pairs){
 const delta=pairs.map(([a,b])=>b.score-a.score)
 return {better:count(delta,n=>n>0),same:count(delta,n=>!n),worse:count(delta,n=>n<0)}
}
function buffs(fresh=false){
 const key=p=>[p.name,p.team,p.rival,p.map,p.seed,p.seat].join('/')
 const prior=read(fresh?'boltOld':'old'),after=read(fresh?'boltNew':'new')
 const samples=fresh?64:192
 const old=new Map(prior.map(p=>[key(p),p]))
 for(const rows of [prior,after]){
  assert.equal(rows.length,samples)
  assert.equal(new Set(rows.map(key)).size,samples)
 }
 function totals(rows){
  const out={games:rows.length,score:pct(sum(rows,p=>p.score),rows.length)}
  const stats={wukong:['spent','later','shielded','split3','split4'],bunyan:['basic','cleave','multiple','splash'],helsing:['cast','boltIV','repeat']}
  for(const k of ['III','IV',...stats[rows[0].name]])out[k]=sum(rows,p=>p[k]||0)
  if(fresh){
   out.noBasic=count(rows,p=>p.repeat&&p.compare==null)
   out.more=count(rows,p=>p.compare===1)
   out.same=count(rows,p=>p.compare===0)
   out.less=count(rows,p=>p.compare===-1)
  }
  return out
 }
 const compare=rows=>{
  const pairs=rows.map(p=>[old.get(key(p)),p])
  return {before:totals(pairs.map(pair=>pair[0])),after:totals(rows),...changes(pairs)}
 }
 return by(after,p=>p.name,rows=>{
  assert.equal(rows.length,64)
  return {...compare(rows),lineups:by(rows,p=>p.team,compare)}
 })
}
function profile(rows){
 const n=rows.length
 return {starts:n,score:pct(sum(rows,p=>p.score),n),fielded:count(rows,p=>p.entry),
  II:count(rows,p=>p.up[0]),III:count(rows,p=>p.up[1]),IV:count(rows,p=>p.up[2]),
  multiXP:count(rows,p=>p.burst),anotherTurn:count(rows,p=>p.afterIV),
  captainScored:count(rows,p=>p.cross===p.id),repeatHealing:count(rows,p=>p.healRounds>=2)}
}
function field(rows){
 const players=rows.flatMap(g=>g.p.map((p,i)=>({...p,score:g.winner===-1?.5:Number(g.winner===i)})))
 const n=rows.length
 return {
  games:n,draws:count(rows,g=>g.winner===-1),round20:count(rows,g=>g.rounds===20),
  median:median(rows.map(g=>g.rounds)),seat0:pct(sum(rows,g=>g.winner<0?.5:Number(g.winner===g.flip)),n),
  arenas:by(rows,g=>g.map,a=>({games:a.length,draws:count(a,g=>g.winner===-1),median:median(a.map(g=>g.rounds))})),
  overall:profile(players),roles:by(players,p=>p.role,profile),rarities:by(players,p=>rarity[p.id],profile),
  typicalPromotion:[0,1,2].map(i=>median(players.map(p=>p.up[i]))),
  full:count(players,p=>p.full),everShort:count(players,p=>p.short),meanPlayed:avg(players,p=>p.recruited),
  meanOverflow:avg(players,p=>p.overflow),opened:count(players,p=>p.first===1),
  meanAllyHealing:avg(players,p=>p.heal),meanBlocked:avg(players,p=>p.blocked),
  teams:by(players,p=>p.team,profile)
 }
}
function validate(rows,mode,expected){
 assert.equal(rows.length,expected)
 const unique=new Map(rows.map(g=>[[g.seed,g.variant,g.flip].join('/'),g]))
 assert.equal(unique.size,expected)
 for(const g of rows){
  assert.equal(g.mode,mode)
  assert([-1,0,1].includes(g.winner)&&g.rounds>0&&g.rounds<=20)
  const reverse=unique.get([g.seed,g.variant,1-g.flip].join('/'))
  assert.equal(reverse.map,g.map)
  assert.deepEqual(g.p.map(p=>p.team),reverse.p.map(p=>p.team))
 }
}
function roster(){
 const rows=read('roster')
 validate(rows,'roster',1620)
 const originals=rows.filter(g=>g.variant===-1)
 const reports=field(originals)
 assert.equal(Object.keys(reports.teams).length,Object.keys(decks).length)
 const pairs=[]
 for(const group of Object.values(Object.groupBy(rows,g=>[g.seed,g.flip].join('/')))){
  const [a,b,d]=group.sort((x,y)=>x.variant-y.variant)
  assert.deepEqual([a.variant,b.variant,d.variant],[-1,0,1])
  for(const [i,other] of [b,d].entries()){
   const make=g=>({...g.p[i],score:g.winner===-1?.5:Number(g.winner===i)})
   assert.deepEqual(a.p.map(p=>p.id),other.p.map(p=>p.id))
   assert.equal(a.map,other.map)
   pairs.push([make(a),make(other)])
  }
 }
 const swapped=pairs.map(pair=>pair[1])
 const replacement=by(swapped,p=>p.id,profile)
 for(const id of Object.keys(decks)){
  assert.equal(reports.teams[id].starts,12)
  assert.equal(replacement[id].starts,12)
 }
 return {...reports,substitutions:{...changes(pairs),overall:profile(swapped),roles:by(swapped,p=>p.role,profile),
   rarity:by(swapped,p=>rarity[p.id],profile),teams:replacement}}
}
function xp(){
 const rows=read('xp')
 validate(rows,'xp',360)
 const original=new Map(read('roster').filter(g=>g.variant===-1).map(g=>[[g.seed,g.flip].join('/'),g]))
 const pairs=rows.map(g=>{
  const base=original.get([g.seed,g.flip].join('/')),i=g.variant
  assert.equal(base.map,g.map)
  assert.deepEqual(base.p.map(p=>p.id),g.p.map(p=>p.id))
  const own=game=>({...game.p[i],score:game.winner<0?.5:Number(game.winner===i),map:game.map,seat:i^game.flip})
  if(g.p[i].role==='Commander')assert.equal(g.p[i].burst,0)
  return [own(base),own(g)]
 })
 for(const id of Object.keys(decks)){
  const starts=pairs.filter(([a])=>a.id===id)
  assert.equal(new Set(starts.map(([a])=>a.map+a.seat)).size,4)
 }
 return by(pairs,([a])=>a.role,group=>({
  ...changes(group),current:profile(group.map(pair=>pair[0])),alternative:profile(group.map(pair=>pair[1]))
 }))
}
function leaders(mode='leaders'){
 const rows=read(mode),swap=mode==='mulan'
 if(swap){
  for(const k of ['Guard','Relief'])validate(rows.filter(g=>g.p[0].team===k),mode,64)
  assert.equal(rows.length,128)
 }else validate(rows,mode,320)
 const pairs=[]
 for(const group of Object.values(Object.groupBy(rows,g=>[g.p[0].team,g.seed,g.flip].join('/')))){
  const [a,b]=group.sort((x,y)=>x.variant-y.variant)
  assert.deepEqual([a.variant,b.variant],[0,1])
  assert.equal(a.map,b.map)
  assert.deepEqual(a.p.map(p=>p.team),b.p.map(p=>p.team))
  assert.equal(swap?'mulan':a.p[0].team,a.p[0].id)
  assert.notEqual(a.p[0].id,b.p[0].id)
  assert.equal(rarity[b.p[0].id],'Common')
  pairs.push([a,b].map(g=>({...g.p[0],score:g.winner<0?.5:Number(g.winner===0)})))
 }
 const compare=list=>({...changes(list),original:profile(list.map(pair=>pair[0])),common:profile(list.map(pair=>pair[1]))})
 if(swap){
  const details=list=>({...compare(list),mulanCrossings:[0,1].map(i=>count(list,pair=>pair[i].cross==='mulan'))})
  return {overall:details(pairs),lineups:by(pairs,([a])=>a.team,details)}
 }
 const mythics=pairs.filter(([a])=>rarity[a.id]==='Mythic')
 assert.equal(mythics.length,96)
 return {mythics:compare(mythics),lineups:by(pairs,([a])=>a.id,list=>{
  assert.equal(list.length,16)
  return {alternate:list[0][1].id,...compare(list)}
 })}
}
function presets(){
 const rows=read('presets')
 validate(rows,'presets',336)
 const report=field(rows)
 for(const k of Object.keys(sets))assert.equal(report.teams[k].starts,16)
 return report
}
function stress(){
 const rows=read('stress')
 validate(rows,'stress',128)
 return by(rows,g=>g.p.map(p=>p.team).join(' vs '),a=>{
  assert.equal(a.length,16)
  return {draws:count(a,g=>g.winner===-1),median:median(a.map(g=>g.rounds)),
   left:profile(a.map(g=>({...g.p[0],score:g.winner<0?.5:Number(g.winner===0)}))),
   heel:count(a,g=>g.p[0].heel),horse:count(a,g=>g.p[0].passenger)}
 })
}
const blocks={buffs,freshBolt:()=>buffs(true),roster,xp,leaders,presets,stress,mulan:()=>leaders('mulan')}
const selected=process.argv.length>3?process.argv.slice(3):Object.keys(blocks)
console.log(JSON.stringify(Object.fromEntries(selected.map(k=>[k,blocks[k]()])),null,2))
