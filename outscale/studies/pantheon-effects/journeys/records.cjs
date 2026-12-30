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
  const stateOf=id=>v.final[id]||v.after[id]||{}
  const steps=v.steps.map(({id,from,to,phase,clash,source})=>({id,from,to,phase,clash,source}))
  const orders=Object.fromEntries(Object.entries(v.orders).map(([id,x])=>[id,{kind:x.kind,victim:x.victim,skill:!!x.skill,to:x.to}]))
  const changes=units.map(u=>[u.id,stateOf(u.id)]).filter(([,u])=>u.sleep||u.bonus||u.frozen)
    .map(([id,u])=>({id,sleep:!!u.sleep,bonus:u.bonus||0,frozen:!!u.frozen}))
  const record={units,events,steps,orders,victim:o.victim,group:o.targets,choice:o.choice,landing:o.landing,link:o.link,
    heals:v.heals,fired:v.fired.includes(first),marks:v.marks,changes,score:v.score}
  records[key]=record
  console.log(key,events.map(e=>e.target+' -'+e.loss).join(' '),steps.map(m=>m.id+(m.clash?' ×':'→')+c.label(m.to)).join(' '),
    units.filter(u=>u.shield).map(u=>u.id+'+'+u.shield).join(' '),JSON.stringify(v.heals))
  return next
}
const skill=(id,target=id)=>[id,'skill',target]
const hit=(id,target)=>['r-'+id,'basic',target]
const walk=(id,cell)=>['r-'+id,'walk',cell]
const team=' mulan:B1 robin:B7 leonidas:B5 nightingale:B3'
const pair=' mulan:G2 robin:G6'
const go=(id,t)=>[id,o=>o.skill&&o.to!=null&&c.label(o.to)===t]
const land=(id,v,t)=>[id,o=>o.skill&&o.victim===v&&o.landing!=null&&c.label(o.landing)===t]
const aid=skill('r-athena','r-hercules')
for(const k of ['miss','near','both']){
 const s=scene('alice:C4'+team,'leonidas:D4 blackbeard:C6 david:F1'+pair)
 resolve('alice-'+k,s,skill('alice'),...(k==='near'?[]:[hit('blackbeard','alice')]),...(k==='miss'?[]:[hit('leonidas','alice')]))
}
for(const k of ['grab','run','block']){
 const s=scene('hook:C4'+team,'hercules:D3 david:E4 blackbeard:F1'+pair)
 resolve('hook-'+k,s,skill('hook','r-hercules'),...(k==='run'?[walk('hercules','E3')]:k==='block'?[walk('david','D4')]:[]))
}
for(const k of ['stage','left','shot']){
 const s=scene('houdini:D4'+team,'blackbeard:F4 david:D6 hercules:F1'+pair)
 resolve('houdini-'+k,s,go('houdini',k==='left'?'A2':'A4'),hit('blackbeard','houdini'),...(k==='shot'?[hit('david','houdini')]:[]))
}
for(const k of ['bend','reach','aegis']){
 const s=scene('einstein:B5 mulan:B1 robin:B4 leonidas:'+(k==='reach'?'C6':'D4')+' nightingale:B7',
 'hercules:F4 athena:F2 blackbeard:E7'+pair)
 resolve('einstein-'+k,s,['einstein',o=>o.link==='robin'&&o.victim==='r-hercules'],...(k==='aegis'?[aid]:[]))
}
for(const k of ['split','plain','wall']){
 const s=scene('bunyan:C4'+team,'hercules:D4 athena:D2 leonidas:D5'+pair)
 resolve('bunyan-'+k,s,skill('bunyan','r-hercules'),...(k==='plain'?[]:[aid]),...(k==='wall'?[skill('r-leonidas')]:[]))
}
for(const k of ['leap','close','finish']){
 const s=scene('shere:C4'+team,'hercules:'+(k==='close'?'D4':'E4')+(k==='finish'?':3':'')+' david:F1 blackbeard:E7'+pair)
 resolve('shere-'+k,s,skill('shere','r-hercules'))
}
for(const k of ['break','stays','guard']){
 const s=scene('spartacus:C4'+team,'hercules:D4:'+(k==='stays'?7:2)+' athena:D2 blackbeard:F1'+pair)
 resolve('spartacus-'+k,s,skill('spartacus','r-hercules'),...(k==='guard'?[aid]:[]))
}
for(const k of ['fresh','last','normal']){
 const s=scene('helsing:C4'+team,'hercules:F4:4 nightingale:E3 blackbeard:E7'+pair)
 if(k==='last')s.board['r-hercules'].healed=true
 resolve('helsing-'+k,s,skill('helsing','r-hercules'),...(k==='fresh'?[skill('r-nightingale','r-hercules')]:[]))
}
for(const k of ['tide','short','hold']){
 const s=scene('mermaid:B4 mulan:B1 robin:B7 leonidas:E4 nightingale:B2','hercules:F4 david:F1 blackbeard:E7'+pair)
 resolve('mermaid-'+k,s,land('mermaid','leonidas',k==='short'?'D4':'C4'),...(k==='hold'?[]:[['leonidas','basic','r-hercules']]))
}
for(const k of ['both','below','clash']){
 const s=scene('bigfoot:D4 mulan:'+(k==='below'?'D5':'D3')+':2 robin:B7 leonidas:B5 nightingale:B1','hercules:'+(k==='clash'?'C2':'E2')+' david:F1 blackbeard:F6'+pair)
 resolve('bigfoot-'+k,s,['bigfoot',o=>o.skill&&o.victim==='mulan'],...(k==='clash'?[walk('hercules','C3')]:[]))
}
for(const k of ['take','two','heavy']){
 const s=scene('monster:C4 mulan:D4 robin:B7 leonidas:B5 nightingale:B1','hercules:E4 blackbeard:D6 david:F1'+pair)
 resolve('monster-'+k,s,skill('monster','mulan'),k==='heavy'?skill('r-hercules','mulan'):hit('hercules','mulan'),...(k==='two'?[hit('blackbeard','mulan')]:[]))
}
for(const k of ['hard','pair','quiet']){
 const s=scene('tortoise:C4'+team,'hercules:D4 blackbeard:C6 david:F1'+pair)
 resolve('tortoise-'+k,s,skill('tortoise'),...(k==='hard'?[skill('r-hercules','tortoise')]:k==='pair'?[hit('hercules','tortoise'),hit('blackbeard','tortoise')]:[]))
}
for(const k of ['together','alone','clash']){
 const s=scene('alexander:C4 mulan:C3 robin:B7 leonidas:B6 nightingale:B1','blackbeard:C1 hercules:E3 david:F7'+pair)
 resolve('alexander-'+k,s,go('alexander','D4'),...(k==='alone'?[]:[['mulan','walk','D3']]),hit('blackbeard','mulan'),...(k==='clash'?[walk('hercules','D3')]:[]))
}
for(const k of ['lock','fight','wait']){
 const s=scene('beowulf:C4'+team,'hercules:D4 blackbeard:F6 david:F1'+pair)
 resolve('beowulf-'+k,s,skill('beowulf','r-hercules'),...(k==='lock'?[walk('hercules','E4')]:k==='fight'?[hit('hercules','beowulf')]:[]))
}
for(const k of ['fire','one','side']){
 const s=scene('napoleon:B4 mulan:D4 robin:B7 leonidas:B6 nightingale:B1','hercules:E4 blackbeard:D3 david:F1'+pair)
 resolve('napoleon-'+k,s,skill('napoleon','mulan'),['mulan','walk',k==='side'?'D5':'C4'],...(k==='one'?[walk('blackbeard','E3')]:[]))
}
for(const k of ['right','move','wrong']){
 const s=scene('holmes:B4 mulan:D4 robin:B7 leonidas:B5 nightingale:B1','hercules:E4 blackbeard:F6 david:F1'+pair)
 resolve('holmes-'+k,s,['holmes',o=>o.victim==='r-hercules'&&o.choice===(k==='move'?'Move':'Attack')],k==='right'?hit('hercules','mulan'):walk('hercules','E3'))
}
for(const k of ['deep','up','area']){
 const s=scene('nemo:C4'+team,'hercules:E2 blackbeard:F4 david:F1'+pair)
 resolve('nemo-'+k,s,go('nemo',k==='up'?'C2':'C6'),k==='area'?['r-blackbeard',o=>o.skill&&o.line.includes(s.board.nemo.k)]:hit('blackbeard','nemo'))
}
for(const k of ['change','edge','test']){
 const s=scene('jekyll:C4:'+(k==='edge'?3:4)+team,'hercules:E4 blackbeard:F6 david:F1'+pair)
 const next=resolve('jekyll-'+k,s,skill('jekyll'))
 if(k==='test')resolve('jekyll-follow',next,['jekyll','basic','r-hercules'])
}
for(const k of ['ice','enter','ally']){
 const s=scene('frost:D4 mulan:D3 robin:B7 leonidas:B5 nightingale:B1','hercules:E4 blackbeard:F6 david:F1'+pair)
 const next=resolve('frost-'+k,s,go('frost','C4'))
 if(k!=='ice')resolve('frost-'+k+'Next',next,k==='enter'?walk('hercules','D4'):['mulan','walk','D4'])
}
for(const k of ['sleep','bind','hit']){
 const s=scene('perseus:C4'+team.replace('B3','A2').replace('B5','A6'),'sandman:C2 mummy:C5 hercules:D4'+pair)
 resolve('perseus-'+k,s,skill('perseus'),k==='hit'?hit('hercules','perseus'):skill(k==='sleep'?'r-sandman':'r-mummy','perseus'))
}
for(const k of ['stop','near','open']){
 const s=scene('heimdall:A5 mulan:D1 robin:E7 leonidas:D5 nightingale:D3','hercules:B3 blackbeard:F6 david:F1'+pair)
 resolve('heimdall-'+k,s,go('heimdall',k==='near'?'A4':'A3'),...(k==='stop'?[walk('hercules','A3')]:[]))
}
for(const k of ['blink','special','hold']){
 const s=scene('merlin:B4 mulan:D4 robin:B7 leonidas:B6 nightingale:B1','hercules:E4 blackbeard:F6 david:F1'+pair)
 resolve('merlin-'+k,s,land('merlin','mulan','D3'),...(k==='hold'?[]:[k==='special'?skill('r-hercules','mulan'):hit('hercules','mulan')]))
}
for(const [id,k,next] of [['jekyll','test','follow'],['frost','enter','enterNext'],['frost','ally','allyNext']]){
 const a=records[id+'-'+k],b=records[id+'-'+next]
 a.next=b
 delete records[id+'-'+next]
}
fs.writeFileSync('records.js','// Samples from '+c.rulesVersion+' via records.cjs\nexport const records='+JSON.stringify(records)+'\n')
