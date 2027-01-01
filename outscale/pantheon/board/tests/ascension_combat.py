"""Sample Ascension's live signatures, linked shots and passive recipients."""
from pathlib import Path
import json
from subprocess import check_output
from playwright.sync_api import sync_playwright
from preview import base, launch

# Reuse the v12 sweep's positions. Generate fresh Ascension orders using the
# promoted stats, so every scene, including the assists, goes through validate.
cases = json.loads(check_output(["node", "--input-type=module", "-e", """
 import c from './core.cjs'
 import {chargeCase} from './tests/charges.mjs'
 console.log(JSON.stringify(Object.keys(c.fighters).map(id=>chargeCase(id))))
"""], cwd=Path(__file__).resolve().parents[1]))

sweep = """async ([cases,side])=>{
 clearMenu()
 arena(!!side)
 const ids=Object.keys(fighters)
 const check=(ok,message)=>{if(!ok)throw Error(message)}
 await Promise.all(ids.map(id=>fighterMotion.cel(id,'idle',0).image.decode()))
 let hero
 const ctx=CanvasRenderingContext2D.prototype,fill=ctx.fillRect
 ctx.fillRect=function(x,y,w,h){
  check(Number.isFinite(x+y+w+h),'invalid pixel '+hero+' '+[x,y,w,h])
  return fill.call(this,x,y,w,h)
 }
 const show=(s,plans)=>{
  const result=resolveRound(s,plans)
  state=seats.position(s,side);start=state.board;orders={};summons=[];mode='film';paused=true
  scene=seats.playback(result.scene,side);nextState=seats.position(result.next,side)
  const snapshot=JSON.stringify(scene)
  film=buildFilm(scene)
  for(const [i,b] of film.entries()){
   if(b.type==='idle'&&!b.aid)continue
   beat=i;elapsed=0;paintBeat()
   if(hero==='mermaid'&&b.grants?.[uid('tin',side)]?.heal){
    const id=uid('tin',side),hp=()=>$('u-'+id).querySelector('i').getAttribute('aria-label').split(' ')[0]
    check(+hp()===(abridge.matches?b.board:b.prior)[id].hp,'early healing')
    elapsed=b.contact;animateBeat(stamp)
    check(+hp()===b.board[id].hp,'late healing')
    elapsed=0;paintBeat()
   }
   for(const q of abridge.matches?[.65]:[.21,.43,.56,.68,.87]){
    elapsed=q*b.duration;animateBeat(stamp)
   }
   if(b.impacts)for(const h of b.impacts)check(h.at>0&&h.at<b.duration,'bad contact '+hero)
  }
  check(JSON.stringify(scene)===snapshot,'changed projected scene '+hero)
  return result.next
 }
 const skill=o=>o.skill
 function match(id,rows){
  const s=createMatch([starter,starter],123,'strand',captainRulesVersion)
  for(const [who,k,hp] of rows)s.board[who]=spawn(who,k,who.startsWith('r-'),hp)
  return promoted(s,id)
 }
 function promoted(s,id){
  hero=id;s.version=captainRulesVersion
  const u=s.board[id]
  u.rank=4;u.hp=maxHearts(u)
  Object.assign(s.teams[0],{captain:id,rank:4,xp:3})
  Object.assign(s.teams[1],{captain:'hercules',rank:1,xp:0})
  if(id==='reaper')u.souls=3
  if(id==='leonardo'){delete s.board.tin;s.board.robin=spawn('robin',23);s.board['r-david'].k=24}
  return s
 }
 const options=(s,id)=>legal(s.board,s.board[id],s.round,boardIndex(s.board,s.marks,s.teams,null,s.version))
 for(const {s,id,args} of cases){
  if(abridge.matches&&!fighterKits[id].base)continue
  promoted(s,id)
  const plans=[{orders:{}},{orders:{}}]
  if(id==='achilles')plans[1].orders['r-hercules']=options(s,'r-hercules').find(o=>isBasic(o)&&o.victim===id)
  else if(passive(id))for(const [k,o] of Object.entries(Object.assign({},...args)))plans[+s.board[k].foe].orders[k]=o
  else{
   plans[0].orders[id]=options(s,id).filter(skill).at(-1)
   check(plans[0].orders[id],'missing legal order '+id)
  }
  try{show(s,plans)}catch(e){throw Error(id+' '+e.stack)}
  if(id==='einstein')check(film.some(b=>b.type==='attack'&&b.data.some(h=>h.bent)),'missing Bent Light')
  if(id==='leonardo'){
   const linked=film.flatMap(b=>b.type==='attack'?b.data:[]).find(h=>scene.orders[h.id]?.assist)
   check(linked&&linked.origin===scene.opening[linked.id].k,'Pulley shot origin')
  }
  if(id==='witch'||id==='wolf')check(film.some(b=>b.impacts?.length>=2),'missing area hit '+id)
  if(id==='tesla')check(scene.marks.filter(m=>m.kind==='trap').length>1,'only one trap')
  if(side&&['nemo','invisible'].includes(id))check(!scene.steps.some(m=>m.id==='r-'+id),'hidden travel')
 }
 const s=match('apollo',[['apollo',24],['r-tin',16],['r-mulan',18],['r-leonidas',30],['r-ares',32]])
 show(s,[{orders:{apollo:options(s,'apollo').find(skill)}},{}])
 check(film.some(b=>b.impacts?.length===4&&b.effects[0]?.v.hits.length===4),'Sunshaft diagonals')
 const care=match('nightingale',[['nightingale',24],['tin',23,1],['mulan',17,1],['r-ares',26]])
 show(care,[{},{}])
 check(film.some(b=>Object.values(b.grants||{}).filter(g=>g.heal&&g.shield).length===2),'passive care')
 const music=match('mermaid',[['mermaid',22],['tin',23,1],['r-ares',24]])
 show(music,[{orders:{mermaid:options(music,'mermaid').find(skill),tin:options(music,'tin').find(isBasic)}},{}])
 check(film.some(b=>b.type==='cast'&&b.grants[uid('tin',side)]?.heal===2),'opening heal')
 check(film.some(b=>b.type==='outcome'&&b.grants[uid('tin',side)]?.heal===1),'late heal')
 ctx.fillRect=fill
 endRound();returnLobby()
}"""

with sync_playwright() as pw:
    browser = launch(pw)
    page = browser.new_page(viewport={'width': 390, 'height': 844})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(base + 'play/')
    page.wait_for_function("document.querySelectorAll('#hit button').length===49")
    for side in [0, 1]:
        page.evaluate(sweep, [cases, side])
        assert not errors, errors
        print('Ascension combat passed for seat', side, flush=True)
    page.emulate_media(reduced_motion='reduce')
    page.evaluate(sweep, [cases, 0])
    assert not errors, errors
    print('Ascension combat passed with reduced motion')
    browser.close()
