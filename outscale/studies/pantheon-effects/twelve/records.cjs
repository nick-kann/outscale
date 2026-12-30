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
  const first=key.split('-')[0],o=v.orders[first]||{}
  const units=Object.values(v.opening).map(({id,k,hp})=>({
    id,k,hp,max:c.cards[id][2],armor:v.protectedBoard[id].aegis,
    final:v.after[id]?.hp??0,shield:v.shields[id]||0
  }))
  if(new Set(units.map(u=>u.k)).size!==10)throw Error('bad placement: '+key)
  const events=v.events.filter(e=>e.target&&e.loss!=null)
  records[key]={units,events,steps:v.steps,victim:o.victim,other:o.other,group:o.targets,
    landing:o.landing,line:o.line,heals:v.heals,fired:v.fired.includes(first)}
  console.log(key,v.fired.includes(first)?'+':'–',events.map(e=>e.target+' -'+e.loss).join(' '),
    v.steps.map(m=>m.id+(m.clash?' ×':'→')+c.label(m.to)).join(' '),v.heals,o.targets||'')
}
const skill=(id,target)=>[id,'skill',target]
const hit=(id,target)=>['r-'+id,'basic',target]
const walk=(id,cell)=>['r-'+id,'walk',cell]
const team=' mulan:B1 robin:B7 leonidas:B5 nightingale:C2'
const duo=' mulan:G1 robin:G6'
for(const mode of ['over','shield','finish']){
  const s=scene('david:B4'+team,'leonidas:C4 hercules:E4'+(mode==='finish'?':3':'')+' athena:E3'+duo)
  resolve('david-'+mode,s,skill('david','r-hercules'),...(mode==='shield'?[skill('r-athena','r-hercules')]:[]))
}
for(const mode of ['line','gap','down']){
  const trio=mode==='down'?'david:C5 hercules:C6 leonidas:C7':mode==='gap'?'david:C4 hercules:D5 leonidas:E4':'david:C4 hercules:D4 leonidas:E4'
  const s=scene('blackbeard:'+(mode==='down'?'C4':'B4')+team,trio+duo)
  resolve('blackbeard-'+mode,s,['blackbeard',o=>o.skill&&o.line.includes(s.board['r-david'].k)])
}
for(const mode of ['volley','near','spent']){
  const s=scene('tin:C4'+team,'hercules:D4 blackbeard:C6 david:F3'+duo)
  if(mode==='spent')s.board.tin.ready=false
  resolve('tin-'+mode,s,...(mode==='near'?[hit('hercules','tin')]:mode==='spent'?[hit('blackbeard','tin')]:[hit('blackbeard','tin'),hit('hercules','tin')]))
}
for(const mode of ['drag','step','block']){
  const s=scene('ahab:B4'+team,'hercules:F4 blackbeard:E3 david:G2'+duo)
  resolve('ahab-'+mode,s,skill('ahab','r-hercules'),...(mode==='step'?[walk('hercules','G4')]:mode==='block'?[walk('blackbeard','E4')]:[]))
}
for(const mode of ['feed','full','fallen']){
  const s=scene('werewolf:C4:'+(mode==='full'?5:2)+team,'david:D4:2 blackbeard:C6 hercules:F4'+duo)
  resolve('werewolf-'+mode,s,['werewolf','basic','r-david'],...(mode==='fallen'?[hit('blackbeard','werewolf')]:[]))
}
for(const mode of ['line','rear','safe']){
  const s=scene('joan:C4 leonidas:D4:4 mulan:B4:3 robin:C2:2 nightingale:C5',
    'blackbeard:F4 david:B6 hercules:F2'+duo)
  const plays=mode==='safe'?[]:mode==='rear'?[hit('david','mulan')]:[hit('blackbeard','leonidas'),hit('david','mulan')]
  resolve('joan-'+mode,s,skill('joan','joan'),...plays)
}
for(const mode of ['rush','near','run']){
  const s=scene('minotaur:C4'+team,'hercules:'+(mode==='rush'?'E4':mode==='near'?'D4':'F4')+' david:E2 blackbeard:F6'+duo)
  resolve('minotaur-'+mode,s,mode==='run'?['minotaur',o=>o.skill&&o.to!=null&&c.label(o.to)==='E4']:skill('minotaur','r-hercules'))
}
for(const mode of ['lift','other','block']){
  const s=scene('pegasus:C4 mulan:E4:2 robin:B7 leonidas:B5 nightingale:B1',
    'hercules:'+(mode==='block'?'D3':'F2')+' david:G3 blackbeard:F4'+duo)
  resolve('pegasus-'+mode,s,['pegasus',o=>o.skill&&o.victim==='mulan'&&c.label(o.landing)===(mode==='other'?'C5':'C3')],
    ...(mode==='block'?[walk('hercules','C3')]:[]))
}
for(const mode of ['smash','wall','finish']){
  const s=scene('hercules:C4'+team.replace('C2','B2'),'leonidas:D4'+(mode==='finish'?':4':'')+' athena:E3 blackbeard:E5'+duo)
  resolve('hercules-'+mode,s,skill('hercules','r-leonidas'),...(mode==='wall'?[skill('r-leonidas','r-leonidas')]:[]))
}
for(const mode of ['long','short','shield']){
  const s=scene('apollo:B6 mulan:B1 robin:B7 leonidas:C2 nightingale:D6',
    'hercules:'+(mode==='short'?'D4':'F2')+' athena:F3 blackbeard:E6'+duo)
  resolve('apollo-'+mode,s,skill('apollo','r-hercules'),...(mode==='shield'?[skill('r-athena','r-hercules')]:[]))
}
for(const mode of ['surround','pair','one']){
  const s=scene('ares:D4'+team,'hercules:E4 leonidas:'+(mode==='one'?'F3':'D3')+' blackbeard:'+(mode==='surround'?'D5':'F5')+' david:'+(mode==='surround'?'C4':'G2')+' mulan:G7')
  resolve('ares-'+mode,s,skill('ares','ares'))
}
for(const mode of ['swap','move','split']){
  const s=scene('loki:B4'+team,'hercules:E4 david:E5 blackbeard:G3'+duo)
  const orders=mode==='swap'?[]:mode==='move'?[walk('hercules','F4'),walk('david','F5')]:[walk('david','E6')]
  resolve('loki-'+mode,s,['loki',o=>o.skill&&[o.victim,o.other].sort().join()==='r-david,r-hercules'],...orders)
}
fs.writeFileSync('records.js','// Viewer-safe samples from '+c.rulesVersion+' via records.cjs\nexport const records='+JSON.stringify(records,null,1)+'\n')
