// The browser playback sweep and the collection rules tests share legal inputs.
import assert from 'node:assert/strict'
import c from '../core.cjs'

const pos=str=>c.at(str.charCodeAt(0)-65,+str[1]-1)
const opts=(s,id)=>c.legal(s.board,s.board[id],s.round,c.boardIndex(s.board,s.marks,s.teams))
export function chargeCase(type,side=false){
  const s=c.createMatch([c.starter,c.starter],123),key=(id,enemy=false)=>(side!==enemy?'r-':'')+id
  function add(id,k,enemy=false,hp){
   const u=c.spawn(id,side?48-pos(k):pos(k),side!==enemy,hp)
   s.board[u.id]=u
   return u
  }
  const id=key(type)
  const basic=(who,v)=>({[who]:opts(s,who).find(o=>o.kind==='hit'&&!o.skill&&(!v||o.victim===v.id))})
  s.teams[+side].dead=['zeus']
  s.teams[+side].hand=['david']
  s.teams[+side].energy=9
  add(type,type==='heimdall'?'A2':'C2')
  const ally=add(type==='robin'?'apollo':'robin','C3',false,2)
  ally.lost=true
  add(type==='tin'?'athena':'tin','C4',false,3)
  const target=add('hercules','D2',true,5)
  add('zeus','E2',true,4)
  add('david','D3',true,2)
  let args=[]
  if(type==='werewolf'){
   target.hp=1;args=[basic(id,target)]
  }else if(type==='tin'){delete s.board[target.id];args=[basic(key('zeus',true))]}
  else if(type==='ra'){
   ally.hp=1
   args=[basic(key('david',true),ally)]
  }else{
   if(type==='shere'||type==='gilgamesh')delete s.board[key('david',true)]
   if(['aladdin','hannibal','shere'].includes(type))delete s.board[key('zeus',true)]
   if(type==='witch')add('mulan','F3',true)
   if(type==='bigfoot'){delete s.board[ally.id];add('mulan','C1',false,2)}
   if(type==='arthur')add('mulan','C1')
   if(type==='alexander'||type==='hook')delete s.board[target.id]
   if(type==='apollo')delete s.board[key('david',true)]
   if(type==='apollo')add('mulan','E4',true)
   if(type==='reaper')target.hp=2
   if(type==='hades')s.marks.push({kind:'grave',id:key('zeus'),foe:side,k:side?48-pos('D1'):pos('D1')})
   if(type==='ares')add('mulan','B2',true)
   if(type==='einstein')delete s.board[key('david',true)]
   if(type==='shere')target.hp=3
   if(type==='leonardo')delete s.board[ally.id]
   if(type==='mermaid'){delete s.board[ally.id];add('robin','E4')}
   const options=opts(s,id).filter(o=>o.skill)
   assert.ok(options.length,type+' needs a legal trigger')
   assert.deepEqual(new Set(options.map(c.optionKey)).size,options.length,type)
   args=[{[id]:options[0]}]
  }
  return {s,id,args}
}
