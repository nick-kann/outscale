"""Captain replay fixtures use legal orders and the same projection as the live game."""
from playwright.sync_api import sync_playwright
from preview import base, launch

sweep = """async side=>{
 const check=(ok,message)=>{if(!ok)throw Error(message)}
 clearMenu()
 arena(!!side)
 const ctx=CanvasRenderingContext2D.prototype,fill=ctx.fillRect
 ctx.fillRect=function(x,y,w,h){
  check(Number.isFinite(x+y+w+h),'invalid pixel '+[x,y,w,h])
  return fill.call(this,x,y,w,h)
 }
 function make(rows,marks=[]){
  const s=createMatch([starter,starter],21,'strand',captainRulesVersion)
  s.round=5
  s.marks=marks
  for(const [id,k,rank,hp] of rows){
   const u=s.board[id]=spawn(id,k,id.startsWith('r-'),hp)
   if(rank){
    u.rank=rank
    u.hp=hp??maxHearts(u)
    Object.assign(s.teams[+u.foe],{captain:baseId(id),rank,xp:3,energy:9})
   }
  }
  return s
 }
 function review(s,picks={},promote=false){
  const plans=[{orders:{},promote},{orders:{}}]
  const index=boardIndex(s.board,s.marks,s.teams,null,s.version)
  for(const [id,pick] of Object.entries(picks)){
   const u=s.board[id],o=legal(s.board,u,s.round,index).find(pick)
   check(o,'missing '+id+' order')
   plans[+u.foe].orders[id]=o
  }
  const result=resolveRound(s,plans)
  state=seats.position(s,side);start=state.board;mode='film';paused=true
  scene=seats.playback(result.scene,side);nextState=seats.position(result.next,side)
  const source=JSON.stringify(scene)
  film=buildFilm(scene)
  for(let i=0;i<film.length;i++){
   if(film[i].type==='idle')continue
   beat=i;elapsed=0;paintBeat()
   for(const q of [.11,.38,.53,.7,.91]){
    elapsed=q*film[i].duration;animateBeat(stamp)
   }
  }
  check(JSON.stringify(scene)===source,'mutated projected scene')
  return result.next
 }
 const ids=Object.keys(fighters)
 await Promise.all(ids.map(id=>fighterMotion.cel(id,'idle',0).image.decode()))
 const hero=id=>$('u-'+uid(id,side))
 for(const id of abridge.matches?['mulan']:ids){
  const s=make([[id,22,3],['r-leonidas',25]])
  review(s,{},true)
  check(hero(id).dataset.rank==='4','missing rank for '+id)
  check(hero(id).querySelector('.captainAura'),'missing aura')
  beat=0;elapsed=0;paintBeat()
  check(hero(id).dataset.rank===(abridge.matches?'4':'3'),'replay rank on rewind')
 }
 for(const rank of [1,2]){
  review(make([['robin',22,rank],['r-tin',25]]),{},true)
  check(!!hero('robin').querySelector('.captainAura')===(rank===2),'aura before awakening')
 }
 const skill=o=>o.skill,attack=o=>!o.skill&&o.kind==='hit',walk=k=>o=>o.kind==='walk'&&o.to===k&&!o.skill
 const bolt=make([['zeus',22,4],['mulan',25],['r-hercules',24],['r-tin',26]])
 review(bolt,{zeus:o=>o.skill&&o.other})
 check(film.some(b=>b.effects.some(e=>e.v.chain.length===3)&&b.impacts.length===2),'relay hit friendly')
 review(make([['zeus',22,4],['r-hercules',24],['r-tin',25]]),{zeus:attack})
 const staticBeat=film.find(b=>b.type==='attack'&&b.data.some(e=>e.staticArc))
 check(staticBeat?.impacts[0].at===basicContact*staticBeat.duration,'static changed first contact')
 check(staticBeat.impacts[1].at-staticBeat.impacts[0].at===137,'missing static')
 const sunrise=make([['ra',22,4],['tin',23,0,1],['mulan',15,0,1],['r-hercules',24],['r-leonidas',16]])
 review(sunrise,{'r-hercules':attack,'r-leonidas':o=>attack(o)&&o.victim==='mulan'})
 check(film.some(b=>b.effects.some(e=>e.id==='ra'&&e.v.saved.length===2)),'second dawn')

 for(const rank of [1,4]){
  const s=review(make([['odin',22,rank],['r-hercules',25],['r-tin',18]]),{odin:o=>o.skill&&o.column!=null})
  review(s)
  check(film.some(b=>b.type==='delayed'&&b.impacts.length===2),'missing column')
 }
 const s=make([['reaper',22,4],['r-hercules',25],['r-tin',18]])
 s.board.reaper.souls=2
 review(review(s,{reaper:skill}))
 check(film.some(b=>b.name==='Death Sentence'&&b.impacts.length===2),'sentence share')
 let monkeys=review(make([['wukong',22,3],['r-robin',25]]),{wukong:o=>o.kind==='monte'&&o.real===o.second&&o.k===16&&o.second===23})
 check(film.some(b=>b.type==='outcome'&&units(b.board).filter(u=>u.monte).length===3),'missing copies')
 if(side)check(!JSON.stringify(film).includes('Real ')&&!JSON.stringify(film).includes('"king"'),'leaked identity')
 monkeys=review(monkeys,{'r-robin':o=>attack(o)&&o.victim==='monkey1'},true)
 review(monkeys)
 review(make([['mermaid',22],['tin',23,0,1],['r-tin',25]]),{mermaid:skill})
 review(make([['mulan',22],['r-tin',26]],[23,24].map(k=>({id:'frost',kind:'highway',k,foe:false}))),{mulan:walk(23)})
 check(film.some(b=>b.name==='Ice Highway'&&b.data.moves.length===2),'missing slide')
 review(make([['dracula',21],['r-tin',26]]),{dracula:walk(22)})
 review(make([['monster',22],['r-tin',26]],[{id:'robin',kind:'grave',k:23,foe:false}]))
 review(make([['robin',22],['r-achilles',24]]),{robin:attack})
 review(make([['robin',24],['r-achilles',23]]),{robin:attack})
 endRound();returnLobby()
 ctx.fillRect=fill
}"""

with sync_playwright() as pw:
    browser = launch(pw)
    page = browser.new_page(viewport={'width': 390, 'height': 844})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(base + 'play/')
    page.wait_for_function("document.querySelectorAll('#hit button').length===49")
    for side in [0, 1]:
        page.evaluate(sweep, side)
        assert not errors, errors
        print('Captain effects passed for seat', side, flush=True)
    page.emulate_media(reduced_motion='reduce')
    page.evaluate(sweep, 0)
    assert not errors, errors
    print('Reduced motion passed')
    browser.close()
