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
      choice==='walk'?opt.kind===choice&&c.label(opt.to)===dest:
      !!opt.skill===(choice==='skill')&&opt.victim===dest)
    if(!o)throw Error(key+' '+id+' '+dest)
    plans[+u.foe].orders[id]=o
  }
  const {scene:result,next}=c.resolveRound(s,plans)
  const v=c.sceneFor(result,0)
  if(new Set(Object.values(v.opening).map(u=>u.k)).size!==10)throw Error('positions '+key)
  const units=Object.values(v.opening).map(({id,k,hp})=>({
    id,k,hp,max:c.cards[id][2],protected:v.protectedBoard[id].hp,
    shield:v.protectedBoard[id].aegis,final:v.final[id]?.hp??0
  }))
  const events=v.events.filter(e=>e.target&&e.loss!=null)
  const path=v.orders.zeus?.hits.map(h=>h.victim)??[]
  records[key]={units,events,path,saved:v.saved,steps:v.steps,marks:v.marks,heals:v.heals}
  console.log(key,events.map(e=>e.id+'→'+e.target+' -'+e.loss).join(' '),'saved',v.saved,'moved',v.steps.map(m=>m.id))
  return next
}
const team=' mulan:B1 leonidas:C6 robin:B7 david:B3'
for(const variant of ['chain','pair','single','shield']){
  const second=variant==='single'?'G2':'F3'
  const third=variant==='single'||variant==='pair'?'G6':'G4'
  const s=scene('zeus:C4'+team,'hercules:E4 athena:'+second+' blackbeard:'+third+' mulan:E1 robin:E7')
  resolve('zeus-'+variant,s,['zeus','skill','r-hercules'],...(variant==='shield'?[['r-athena','skill','r-hercules']]:[]))
}
const odin=scene('odin:C4:1'+team,'athena:E4 robin:B4 david:C5 blackbeard:F5 mulan:G2')
const warning=resolve('odin-mark',odin,['odin','skill','r-athena'])
resolve('odin-hold',warning)
resolve('odin-dodge',warning,['r-athena','walk','E3'],['r-robin','walk','B5'])
resolve('odin-cross',warning,['r-robin','walk','A4'],['r-blackbeard','walk','F4'])
resolve('odin-fallen',warning,['r-david','basic','odin'])
for(const variant of ['pierce','plate','heal']){
  const target=variant==='plate'?'tin':'leonidas'
  const s=scene('reaper:C4'+team,target+':F4:3 athena:F3 hercules:D4 nightingale:F5 robin:G1')
  resolve('reaper-'+variant,s,['reaper','skill','r-'+target],
    [variant==='heal'?'r-nightingale':'r-athena','skill','r-'+target])
}
for(const variant of ['rise','two','range','fallen']){
  const s=scene('ra:'+(variant==='range'?'A4':'C4')+(variant==='fallen'?':1':'')+
    ' mulan:B1 robin:C2:2 leonidas:D4:2 hercules:B6','blackbeard:F4 robin:E2 david:C5 athena:F6 mulan:G1')
  const plays=[['r-blackbeard','basic','leonidas'],['leonidas','walk','E4']]
  if(variant==='two')plays.push(['r-robin','basic','robin'])
  if(variant==='fallen')plays.push(['r-david','basic','ra'])
  resolve('ra-'+variant,s,...plays)
}
fs.writeFileSync('records.js','// Viewer-safe samples from '+c.rulesVersion+' via records.cjs\nexport const records='+JSON.stringify(records,null,1)+'\n')
