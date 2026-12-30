// Regenerate public playback samples from a separate main checkout.
// Nothing from the engine or either private plan runs in the preview.
const fs=require('node:fs'),path=require('node:path')
const c=require(path.resolve(process.argv[2],'outscale/pantheon/board/core.cjs'))
const records={}
function scene(allies,enemies){
  const s=c.createMatch([c.starter,c.starter],88)
  s.round=7
  for(const [army,team] of [[allies,0],[enemies,1]])for(const token of army.split(' ')){
    const [type,cell,hp]=token.split(':')
    const u=c.spawn(type,c.cells.find(k=>c.label(k)===cell),team,hp?Number(hp):undefined)
    s.board[u.id]=u
  }
  return s
}
function resolve(key,s,...plays){
  const plans=[{orders:{}},{orders:{}}]
  for(const [id,choice,dest] of plays){
    const u=s.board[id]
    const o=c.legal(s.board,u,s.round,c.boardIndex(s.board,s.marks,s.teams)).find(opt=>
      typeof choice==='function'?choice(opt):choice==='walk'?opt.kind===choice&&c.label(opt.to)===dest:
      !!opt.skill===(choice==='skill')&&opt.victim===dest)
    if(!o)throw Error(key+' '+id+' '+dest)
    plans[+u.foe].orders[id]=o
  }
  const {scene:result,next}=c.resolveRound(s,plans)
  const v=c.sceneFor(result,0)
  const actors={...v.opening}
  for(const u of v.drops)actors[u.id]=u
  const units=Object.values(actors).map(({id,k,hp})=>({
    id,k,hp,max:c.cards[id][2],start:v.opening[id]?.aegis??0,
    shield:v.protectedBoard[id].aegis,remaining:v.hits[id]?.aegis??0,
    end:v.final[id]?.aegis??0,final:v.final[id]?.hp??0
  }))
  const events=v.events.filter(e=>e.target&&e.loss!=null)
  const strip=v.orders.poseidon
  const d=strip?.choice==='Across'?1:7
  records[key]={units,events,steps:v.steps,marks:v.marks,
    strip:strip?[strip.k-d,strip.k,strip.k+d]:[],
    drop:v.drops.map(({id,k,ready})=>({id,k,ready}))}
  console.log(key,events.map(e=>e.id+'→'+e.target+' -'+e.loss).join(' '),v.steps.map(m=>m.id+'→'+c.label(m.to)),v.marks)
  return next
}
const assert=require('node:assert/strict')
const cast=(o)=>o.skill
const legal=(s,id)=>c.legal(s.board,s.board[id],s.round,c.boardIndex(s.board,s.marks,s.teams))
const team=' mulan:B1 leonidas:C6 robin:B7 david:B3'
for(const trial of ['crest','block','across','evade']){
  const middle=trial==='across'?'D3':'E4'
  const s=scene('poseidon:C4'+team,trial==='across'?'mulan:C3 hercules:D3 blackbeard:E3 robin:F6 david:G1':
    'mulan:E3 hercules:E4 blackbeard:E5 robin:'+(trial==='block'?'F4':'G6')+' david:F1')
  resolve('poseidon-'+trial,s,['poseidon',o=>o.skill&&c.label(o.k)===middle&&o.choice===(trial==='across'?'Across':'Vertical')],
    ...(trial==='evade'?[['r-mulan','walk','E2'],['r-blackbeard','walk','E6']]:[]))
}
const shade=scene('hades:B4 mulan:B1 robin:C4 leonidas:D4:2 david:C6','blackbeard:F4 hercules:E4 mulan:F2 robin:F7 david:G5')
const death=resolve('hades-fall',shade,['r-hercules','basic','leonidas'])
const wall=death.marks.find(m=>m.kind==='shade').k
for(const id of ['robin','r-hercules']){
  assert(!legal(death,id).some(o=>o.to===wall))
  assert(legal({...death,marks:[]},id).some(o=>o.to===wall))
}
resolve('hades-wait',death)
resolve('hades-ally',death,['robin','walk','C3'])
resolve('hades-foe',death,['r-hercules','walk','E5'])
for(const [target,cell] of [['leonidas','A4'],['robin','A2'],['hercules','A6']]){
  const s=scene('anubis:C4 mulan:E1 david:B7 blackbeard:D6','david:G1 hercules:F3 robin:E7 mulan:F5 blackbeard:G4')
  s.teams[0].dead=[target]
  s.round=12
  assert(!legal({...s,round:13},'anubis').some(cast))
  const full=c.spawn('athena',1,false)
  assert(!legal({...s,board:{...s.board,athena:full}},'anubis').some(cast))
  const next=resolve('anubis-'+target,s,['anubis',o=>o.revive===target&&c.label(o.k)===cell])
  assert.equal(next.board[target].hp,3)
  assert.equal(next.board[target].ready,false)
}
const guard=scene('athena:B4 david:B2 mulan:B6 leonidas:D4 robin:C7','blackbeard:F4 hercules:E5 david:E3 mulan:E1 robin:G6')
const carry=resolve('athena-give',guard,['athena','skill','leonidas'],['r-blackbeard','basic','leonidas'],['leonidas','walk','E4'])
assert.equal(carry.board.leonidas.aegis,1)
resolve('athena-break',carry,['r-hercules','basic','leonidas'])
resolve('athena-wait',carry)
resolve('athena-absorb',carry,['r-david','basic','leonidas'])
fs.writeFileSync('records.js','// Viewer-safe samples from '+c.rulesVersion+' via records.cjs\nexport const records='+JSON.stringify(records,null,1)+'\n')
