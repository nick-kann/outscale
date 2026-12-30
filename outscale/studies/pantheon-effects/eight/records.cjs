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
  const first=key.split('-')[0]
  const units=Object.values(v.opening).map(({id,k,hp})=>({
    id,k,hp,max:c.cards[id][2],protected:v.protectedBoard[id].hp,armor:v.protectedBoard[id].aegis,
    final:v.after[id]?.hp??0,shield:v.shields[id]??0
  }))
  if(new Set(units.map(u=>u.k)).size!==10)throw Error('bad placement: '+key)
  const events=v.events.filter(e=>e.target&&e.loss!=null)
  const order=v.orders[first]
  const victim=order.victim
  const fooled=first==='cheshire'?plays.find(([id,c])=>id.startsWith('r-')&&c==='basic'&&!events.some(e=>e.id===id))?.[0]:undefined
  records[key]={units,events,steps:v.steps,victim,fooled,score:v.score[0],energy:[s.teams[0].energy,v.energy[0]]}
  console.log(key,events.map(e=>e.id+'→'+e.target+' -'+e.loss).join(' '),v.steps.map(m=>m.id+(m.clash?' ×':'→')+c.label(m.to)),v.score[0],v.energy[0],fooled||'')
  return next
}
const skill=(id,target)=>[id,'skill',target]
const hit=(id,target)=>['r-'+id,'basic',target]
const to=(id,cell)=>[id,o=>o.skill&&o.to!=null&&c.label(o.to)===cell]
const walk=(id,cell)=>['r-'+id,'walk',cell]
const flank=' david:B1 robin:B7 nightingale:B5 blackbeard:C2'
const back=' mulan:B1 blackbeard:C6 nightingale:B5 david:C2'
const dusk=' mulan:G1 robin:G6'
for(const trial of ['strike','hold','breach']){
  const guard=scene('leonidas:C4 mulan:C3 robin:C5 david:B4 nightingale:B7',
    'hercules:D4 blackbeard:E3 robin:F5 david:G7 mulan:G1')
  const enemy=trial==='breach'?skill('r-hercules','leonidas'):hit('hercules','leonidas')
  resolve('leonidas-'+trial,guard,skill('leonidas',trial==='hold'?'leonidas':'r-hercules'),enemy,hit('blackbeard','mulan'),hit('robin','robin'))
}
for(const trial of ['slip','clash','score']){
  const end=trial==='score'
  const s=scene('mulan:'+(end?'F4':'C4')+flank,'hercules:'+(end?'G4':'D4')+' robin:F6 david:G1 blackbeard:E2 leonidas:D6')
  resolve('mulan-'+trial,s,to('mulan',end?'G5':'D3'),...(trial==='clash'?[walk('hercules','D3')]:[]))
}
for(const trial of ['guard','shield','heal']){
  const s=scene('robin:B4'+back,'leonidas:C4 hercules:E4:4 athena:E3 nightingale:F4 mulan:G1')
  const support=trial==='shield'?'athena':'nightingale'
  resolve('robin-'+trial,s,skill('robin','r-hercules'),...(trial==='guard'?[]:[skill('r-'+support,'r-hercules')]))
}
for(const trial of ['rescue','cap','cover']){
  const s=scene('nightingale:B4 leonidas:D4:'+(trial==='cap'?5:1)+' mulan:C4 robin:B7 david:C1',
    'blackbeard:F4 hercules:D5 david:G2'+dusk)
  resolve('nightingale-'+trial,s,skill('nightingale','leonidas'),...(trial==='rescue'?[hit('blackbeard','leonidas')]:[]))
}
for(const trial of ['pack','leave','empty']){
  const s=scene('cerberus:C4'+flank,'hercules:D4 blackbeard:E3 david:E5'+dusk)
  const plays=trial==='empty'?[]:[walk('blackbeard','D3'),walk('david','D5')]
  if(trial!=='pack')plays.push(walk('hercules','E4'))
  resolve('cerberus-'+trial,s,['cerberus',o=>o.skill],...plays)
}
for(const trial of ['over','side','shield']){
  const side=trial==='side'
  const s=scene('cyclops:C4'+flank,'hercules:'+(side?'C6':'E4')+' blackbeard:'+(side?'C5':'D4')+' athena:F4'+dusk)
  resolve('cyclops-'+trial,s,skill('cyclops','r-hercules'),...(trial==='shield'?[skill('r-athena','r-hercules')]:[]))
}
for(const trial of ['gold','cap','skill']){
  const s=scene('midas:C4'+flank.replace('C2','E1'),'hercules:D4 blackbeard:F4 david:G2'+dusk)
  s.teams[0].energy=trial==='cap'?8:4
  resolve('midas-'+trial,s,skill('midas','r-hercules'),trial==='skill'?skill('r-hercules','midas'):hit('hercules','midas'))
}
for(const trial of ['grin','two','clash','area']){
  const s=scene('cheshire:C4'+flank,'blackbeard:E4 david:C6 hercules:D3'+dusk)
  const plays=[trial==='area'?['r-blackbeard',o=>o.skill&&o.line.includes(s.board.cheshire.k)]:hit('blackbeard','cheshire')]
  if(trial==='two')plays.push(hit('david','cheshire'))
  if(trial==='clash')plays.push(walk('hercules','C3'))
  resolve('cheshire-'+trial,s,to('cheshire','C3'),...plays)
}
fs.writeFileSync('records.js','// Generated public samples from '+c.rulesVersion+' via records.cjs\nexport const records='+JSON.stringify(records,null,1)+'\n')
