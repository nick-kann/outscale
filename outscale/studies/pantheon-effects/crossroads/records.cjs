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
  const hints=first==='gingerbread'?c.legal(s.board,s.board[first],s.round,c.boardIndex(s.board,s.marks,s.teams)).filter(o=>o.skill).map(o=>o.to):[]
  const reply=v.orders[o.victim]
  records[key]={units,events,steps:v.steps,victim:o.victim,other:o.other,group:o.targets,hints,choice:o.choice,reply:reply?.skill?"signature":reply?.kind||"hold",
    landing:o.landing,line:o.line,heals:v.heals,fired:v.fired.includes(first)}
  console.log(key,v.fired.includes(first)?'+':'–',events.map(e=>e.target+' -'+e.loss).join(' '),
    v.steps.map(m=>m.id+(m.clash?' ×':'→')+c.label(m.to)).join(' '),v.heals,o.targets||'')
}
const skill=(id,target)=>[id,'skill',target]
const hit=(id,target)=>['r-'+id,'basic',target]
const walk=(id,cell)=>['r-'+id,'walk',cell]
const team=' mulan:B1 robin:B7 leonidas:B5 nightingale:B3'
const pair=' mulan:G2 robin:G6'
const go=(id,t)=>[id,o=>o.skill&&o.to!=null&&c.label(o.to)===t]
const single=(id,target)=>[id,'basic',target]
for(const key of ['guard','friend','clash']){
  const s=scene('aladdin:C4'+(key==='friend'?team.replace('B5','D4'):team),
    'hercules:'+(key==='friend'?'F4':'D4')+' blackbeard:E5 david:F1'+pair)
  resolve('aladdin-'+key,s,go('aladdin','E4'),...(key==='clash'?[walk('blackbeard','E4')]:[]))
}
for(const key of ['far','near','clash']){
  const s=scene('gingerbread:C1'+team.replace('B1','A2'),'hercules:D3 david:F1 blackbeard:F5'+pair)
  resolve('gingerbread-'+key,s,go('gingerbread',key==='near'?'C2':'C3'),...(key==='clash'?[walk('hercules','C3')]:[]))
}
for(const key of ['quick','duel','wait']){
  const s=scene('billy:C4'+team,'blackbeard:E4'+(key==='quick'?':2':'')+' hercules:F6 david:F1'+pair)
  resolve('billy-'+key,s,skill('billy','r-blackbeard'),...(key==='wait'?[]:[hit('blackbeard','billy')]))
}
for(const key of ['break','basic','quiet']){
  const s=scene('zorro:C4'+team,'hercules:D4 blackbeard:F5 david:F1'+pair)
  resolve('zorro-'+key,s,skill('zorro','r-hercules'),...(key==='quiet'?[]:[key==='break'?skill('r-hercules','zorro'):hit('hercules','zorro')]))
}
for(const key of ['flee','hold','clash']){
  const s=scene('horseman:B4'+team.replace('B5','B6').replace('B3','C2').replace('B7','F5'),
    'hercules:E4:5 blackbeard:F2 david:F7'+pair)
  resolve('horseman-'+key,s,skill('horseman','r-hercules'),...(key==='hold'?[]:[walk('hercules','F4')]),
    ...(key==='clash'?[['robin','walk','F4']]:[]))
}
for(const key of ['parry','special','hold']){
  const s=scene('musashi:C4'+team,'hercules:D4 blackbeard:F5 david:F1'+pair)
  resolve('musashi-'+key,s,skill('musashi','r-hercules'),...(key==='hold'?[]:[key==='special'?skill('r-hercules','musashi'):hit('hercules','musashi')]))
}
for(const key of ['pair','diagonal','split']){
  const s=scene('suntzu:B4'+team.replace('B5','C6').replace('B3','C2'),
    'hercules:E4 david:E5 blackbeard:F1'+pair)
  resolve('suntzu-'+key,s,['suntzu',o=>o.skill&&[o.victim,o.other].sort().join()==='r-david,r-hercules'],
    ...(key==='pair'?[]:[walk('david',key==='diagonal'?'F5':'E6')]))
}
for(const key of ['flank','alone','guard']){
  const s=scene('genghis:C4'+(key==='alone'?team:team.replace('B5','E4')),
    'hercules:D4 athena:D2 blackbeard:F1'+pair)
  resolve('genghis-'+key,s,skill('genghis','r-hercules'),...(key==='guard'?[skill('r-athena','r-hercules')]:[]))
}
for(const key of ['life','power','free','clash']){
  const s=scene('genie:B4 leonidas:D4:2 mulan:A1 robin:B7 nightingale:B2',
    'hercules:E4 blackbeard:'+(key==='clash'?'E3':'F2')+' david:F1'+pair)
  const mode={life:'Life',power:'Power',free:'Freedom',clash:'Freedom'}[key]
  resolve('genie-'+key,s,['genie',o=>o.victim==='leonidas'&&o.choice===mode&&(mode!=='Freedom'||c.label(o.landing)==='D3')],
    ...(key==='power'?[single('leonidas','r-hercules')]:key==='life'?[hit('hercules','leonidas')]:key==='free'?[['leonidas','walk','C4']]:[walk('blackbeard','D3')]))
}
for(const key of ['dash','short','clash']){
  const s=scene('hermes:C6 mulan:B3 robin:B5 nightingale:A1 leonidas:A7',
    'hercules:D3 blackbeard:E5 david:F1'+pair)
  resolve('hermes-'+key,s,go('hermes',key==='short'?'C5':'C3'),...(key==='clash'?[walk('hercules','C3')]:[]))
}
for(const key of ['guard','heavy','safe']){
  const s=scene('michael:D4 mulan:E4 robin:B7 leonidas:B5 nightingale:B1',
    'hercules:F4 david:D3 blackbeard:C4'+pair)
  resolve('michael-'+key,s,skill('michael','mulan'),...(key==='safe'?[]:[key==='heavy'?hit('hercules','mulan'):hit('david','mulan')]))
}
for(const key of ['three','two','one']){
  const s=scene('santa:B4 mulan:D2:2 robin:E6:1 leonidas:D4:3 nightingale:B7',
    'hercules:F4 blackbeard:F1 david:F7'+pair)
  resolve('santa-'+key,s,['santa',o=>o.skill&&o.targets.length==={three:3,two:2,one:1}[key]&&o.targets.includes('mulan')])
}
fs.writeFileSync('records.js','// Public samples from '+c.rulesVersion+' via records.cjs\nexport const records='+JSON.stringify(records,null,1)+'\n')
