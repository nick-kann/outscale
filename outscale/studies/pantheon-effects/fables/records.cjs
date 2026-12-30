// Fixture generator only. All order validation, displacement and damage run in the shared resolver.
// Export viewer-safe playback data, with an explicit boundary between a horse and the next planning board.
const fs=require('node:fs'),path=require('node:path')
const game=path.resolve(process.argv[2]||'../../../pantheon/board')
const c=require(game+'/core.cjs'),tiers=require(game+'/rarities.json')
const K=label=>c.cells.find(k=>c.label(k)===label)
const records={},catalog={}
function build(id,allies,enemies,slots=[5,5]){
  const s=c.createMatch([c.starter,c.starter],88)
  s.round=7
  const occupied=new Set()
  for(const [i,tokens] of [allies,enemies].entries()){
    const add=token=>{
      const [type,label,hp,guard]=token.split(':')
      const k=K(label),u=c.spawn(type,k,i,hp?+hp:undefined)
      if(occupied.has(k)||s.board[u.id]||k==null)throw Error('Invalid stage '+id+' '+token)
      if(guard)u.aegis=+guard
      occupied.add(k);s.board[u.id]=u
    }
    for(const token of tokens.split(' '))add(token)
    let n=tokens.split(' ').length
    const places=i?['G2','F6','G7','F1','G5','F7']:['B1','B7','A5','A3','A7','A1']
    for(const name of ['leonidas','robin','nightingale','david','blackbeard','hercules','tin']){
      if(n>=slots[i])break
      if(s.board[(i?'r-':'')+name])continue
      const k=places.find(v=>!occupied.has(K(v)))
      add(name+':'+k);n++
    }
  }
  const [name,,max,,,title,rule]=c.fighters[id]
  const tier=Object.keys(tiers).find(k=>tiers[k].includes(id))
  catalog[id]={name,max,tier,title,rule}
  return s
}
const use=(id,cell,extra={})=>[id,o=>o.skill&&(!cell||o.k===K(cell))&&Object.keys(extra).every(k=>o[k]===extra[k])]
const walk=(id,cell)=>[id,o=>!o.skill&&o.to===K(cell)]
const hit=(id,target)=>[id,o=>!o.skill&&o.kind==='hit'&&o.victim===target]
const assist=['robin',null,{assist:'earhart',kind:'hit',victim:'r-hercules',k:K('E4')}]
function run(key,s,...plays){
  const plans=[{orders:{}},{orders:{}}]
  for(const [id,find,custom] of plays.filter(Boolean)){
    const u=s.board[id],options=c.legal(s.board,u,s.round,c.boardIndex(s.board,s.marks,s.teams))
    const order=custom||options.find(find)
    if(!order)throw Error(key+' '+id+' '+JSON.stringify(options.filter(x=>x.skill||x.kind==='walk').slice(0,7)))
    plans[+u.foe].orders[id]=order
  }
  const result=c.resolveRound(s,plans)
  if(key){
    const v=c.sceneFor(result.scene,0)
    const strip=b=>Object.values(b).map(({id,k,hp,aegis,sleep})=>({id,k,hp,aegis,sleep}))
    const {steps,horses,events,marks,heals,blocked,shields}=v
    const orders=Object.fromEntries(Object.entries(v.orders).map(([id,o])=>[id,{kind:o.kind,k:o.k,to:o.to,second:o.second,victim:o.victim,preview:o.preview,landing:o.landing,skill:o.skill}]))
    records[key]={opening:strip(v.opening),orders,steps,horses,events,marks,heals,blocked,shields,final:strip(v.final),before:s.marks}
    console.log(key,events.filter(e=>e.loss!=null).map(e=>e.target+'−'+e.loss).join(' '),steps.map(m=>m.id+(m.clash?'×':'→')+c.label(m.to)).join(' '),JSON.stringify(heals),JSON.stringify(shields),marks.map(m=>m.kind).join(' '))
  }
  return result.next
}
for(let i=0;i<3;i++){
  const save=(id,a,b,...orders)=>run(id+i,build(id,a,b),...orders)
  save('earhart','earhart:C3 robin:B4 leonidas:C4','hercules:E4:7:'+([0,1,0][i])+' medusa:E3',use('earhart','E4'),assist,i===2&&use('r-medusa','C3'))
  save('hannibal','hannibal:B2'+(i===1?' mulan:C2':''),'hercules:E2'+(i===1?'':' tin:C2'),use('hannibal','D2'),i===2&&walk('r-hercules','D2'))
  save('leonardo','leonardo:B5 mulan:D2','hercules:E4',use('leonardo','D2',{landing:K(i===1?'D3':'D4')}),i===2&&walk('r-hercules','D4'))
  save('lupin','lupin:C4','hercules:D4:7:'+([3,1,0][i]),use('lupin','D4'),hit('r-hercules','lupin'))
  save('mowgli','mowgli:C4'+(!i?' mulan:C3':''),'leonidas:D3',use('mowgli',i===2?'C5':'C3'),!i?hit('r-leonidas','mulan'):walk('r-leonidas','C3'))
  save('mummy','mummy:C4','hercules:D4',use('mummy','D4'),i===0?walk('r-hercules','E4'):i===1?walk('r-hercules','D3'):hit('r-hercules','mummy'))
  const p=build('pigs','pigs:C3 robin:B4','hercules:E4')
  const built=run(i===0?'pigs0':null,p,use('pigs','C4'))
  if(i===1)run('pigs1',run(null,built,walk('r-hercules','D4')),walk('r-hercules','C4'))
  if(i===2)run('pigs2',run(null,built))
  save('piper','piper:C4','hercules:E3'+(i===2?' tin:E4':''),use('piper','D4',{victim:'r-hercules'}),i===1&&walk('r-hercules','E4'))
  save('puss','puss:C4','hercules:D4:7:'+([2,0,3][i]),use('puss','D4'),i!==2&&hit('r-hercules','puss'))
  save('sandman','sandman:C4 robin:E6','blackbeard:E4',use('sandman','E4'),i===0?hit('r-blackbeard','sandman'):i===2&&hit('robin','r-blackbeard'))
  save('tinker','tinker:B4 mulan:C4','leonidas:E4',use('tinker','C4'),i!==2&&walk('mulan','D4'),i!==1&&walk('r-leonidas','D4'))
  const f=build('toothfairy','toothfairy:B4 mulan:D4:'+(i===1?3:1),'leonidas:E4')
  f.board.mulan.lost=true
  run('toothfairy'+i,f,use('toothfairy','D4'),i===2&&hit('r-leonidas','mulan'))
  const w=build('wolf','wolf:B4','hercules:D4:7:2 tin:E4:7:3 blackbeard:F4:5:1')
  if(i!==1)w.marks=[{kind:'cover',id:'r-pigs',k:K('C4'),foe:true,life:2}]
  if(i===2){w.board['r-hercules'].aegis=0;w.board['r-tin'].aegis=0}
  run('wolf'+i,w,use('wolf'))
  const duel=run(i===0?'achilles0':null,build('achilles','achilles:C4','hercules:D4'),use('achilles','D4'))
  if(i)run('achilles'+i,duel,hit('achilles','r-hercules'),i===1&&hit('r-hercules','achilles'))
  save('arthur','arthur:C4 mulan:D4 robin:B3'+(i<2?' tin:C5':'')+(i===0?' nightingale:B5':''),'leonidas:E4',use('arthur'),hit('r-leonidas','mulan'))
  const side=i===1?'C3':'D4'
  save('baba','baba:C4 mulan:'+side,'leonidas:E4',use('baba',side),i===2&&hit('r-leonidas','mulan'))
  save('dracula','dracula:C4:2','hercules:D4:7:'+i,use('dracula','D4'))
  save('gilgamesh','gilgamesh:C4','hercules:'+(i===1?'D4':'E4')+':7:'+(i===2?3:0)+' tin:F4',use('gilgamesh'))
  const horse=build('odysseus','odysseus:C4','odysseus:E4',[4,i===2?4:5])
  const drop=run(i===1?null:'odysseus'+i,horse,use('odysseus','D4',{passenger:'mulan'}),i===2&&use('r-odysseus','D4',{passenger:'mulan'}))
  if(i===1){
    run('odysseus1',drop)
    // The previous public horse square connects to a separate, newly open planning board.
    records.odysseus1.revealSquare=records.odysseus0.horses[0].k
  }
  const dest=i===1?'C2':'E4'
  save('peter','peter:B4 mulan:C4 tin:'+(i===1?'C3':'D4'),'hercules:F4',use('peter','C4',{landing:K(dest)}),i===2&&walk('r-hercules','E4'))
  const snow=run(i===2?null:'snowqueen'+i,build('snowqueen','snowqueen:B4','hercules:E4'),use('snowqueen','D3',{second:K(i===1?'E3':'D4')}))
  if(i===2)run('snowqueen2',snow)
  const back=i===1?'F3':'F4'
  save('witch','witch:B4','leonidas:'+(i===1?'D3':'D4')+' hercules:'+back+':7:'+(i===2?2:0),use('witch',back))
}
const hp=Object.fromEntries(Object.keys(c.fighters).map(id=>[id,c.cards[id][2]]))
fs.writeFileSync('records.js','// Generated by records.cjs. Only projected scenes reach the player.\n'+Object.entries({catalog,hp,records}).map(([k,v])=>'export const '+k+'='+JSON.stringify(v)+'\n').join(''))
