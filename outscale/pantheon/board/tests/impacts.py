"""Verify the actual playback DOM at contact, during the drain and on seek."""
from playwright.sync_api import sync_playwright
from preview import base, launch


sweep = """async side=>{
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 const key=id=>side?(id.startsWith('r-')?baseId(id):'r-'+id):id
 const pawn=id=>$('u-'+key(id))
 const hp=id=>pawn(id).querySelectorAll('i b:not(.lost)').length
 const draining=id=>pawn(id).querySelectorAll('.draining').length
 const text=()=>$('damage').textContent
 const sample=ms=>{elapsed=ms;animateBeat(stamp)}
 const target='r-hercules'
 const make=(rows,shots,marks=[],version=rulesVersion)=>{
  const s=createMatch([starter,starter],8),plans=[{orders:{}},{orders:{}}]
  s.version=version
  s.marks=marks
  for(const [id,k,health] of rows)s.board[id]=spawn(id,k,id.startsWith('r-'),health)
  for(const [id,victim,skill=false] of shots){
   const o=legal(s.board,s.board[id],1,boardIndex(s.board,marks,s.teams,null,version))
    .find(o=>typeof victim==='number'?o.k===victim&&(skill?o.skill:o.kind==='walk'&&!o.skill):o.victim===victim&&!!o.skill===skill)
   check(o,'no order '+id)
   plans[+s.board[id].foe].orders[id]=o
  }
  const result=resolveRound(s,plans)
  state=seats.position(s,side);start=state.board;nextState=seats.position(result.next,side)
  scene=seats.playback(result.scene,side);mode='film';paused=true
  film=buildFilm(scene)
  beat=film.findIndex(b=>b.type==='attack'||b.type==='delayed');elapsed=0;paintBeat()
  return film[beat]
 }
 clearMenu()
 await Promise.all(['robin','hercules','tin','zeus','leonidas','david','ra'].map(id=>fighterMotion.cel(id,'idle',0).image.decode()))
 let b=make([['robin',22],[target,25]],[['robin',target]])
 if(abridge.matches){
  check(hp(target)===5&&!draining(target)&&text()==='−2','reduced motion')
  b=make([['r-thor',24],['aladdin',23]],[['r-thor',23,true]])
  check(b.placed.some(m=>m.kind==='hammer'),'reduced throw')
  const [x,y]=foot(23).map(round)
  check(ground.getImageData(x+5,y-42,20,40).data.filter((v,i)=>i%4===3&&v===255).length>60,'missing resting hammer')
  endRound();returnLobby();return
 }
 const snapshot=JSON.stringify(scene),at=b.impacts[0].at
 check(film.map(b=>b.stage).join('')==='0123'&&film.at(-1).type==='attack','four stages without a duplicate hit')
 check(film.every(b=>b.hold===340),'pause after each stage, including empty stages')
 sample(at-1)
 check(hp(target)===7&&!text(),'early arrow')
 sample(at)
 check(hp(target)===5&&draining(target)===2&&text()==='−2','arrow contact')
 check(pawn(target).querySelector('.poseSheet').dataset.pose==='damage','late recoil')
 sample(at+155)
 check(draining(target)===1,'trail halfway')
 paintBeat()
 check(draining(target)===1&&text()==='−2','paused repaint')
 sample(at+250)
 check(!draining(target)&&hp(target)===5,'trail not finished')
 changeBeat(0)
 check(hp(target)===7&&!text()&&JSON.stringify(scene)===snapshot,'seek mutated replay')

 b=make([['robin',22],[target,25]],[['robin',target],[target,18]])
 sample(b.duration*.7)
 check(b.stage===3&&b.impacts.length===0&&text()==='Dodged'&&hp(target)===7,'sidestep')
 check($('stageRail').querySelector('[aria-current]').textContent==='Ranged','active shot stage')
 changeBeat(-1)
 check(film[beat].type==='move'&&film[beat].hold>0&&!text(),'rewind to movement')
 b=make([['robin',22],[target,25]],[['robin',target],[target,18]],[],allyRulesVersion)
 sample(b.duration*.7)
 check($('stageRail').hidden&&hp(target)===5&&film[beat+1].type==='move','v7 attacks before movement')

 b=make([['minotaur',3],['r-buddha',5],['r-mulan',11]],[['minotaur','r-buddha',true],['r-mulan',4]])
 const charge=film.findIndex(b=>b.type==='move'&&b.stage===0)
 check(charge>=0&&charge<beat&&film[charge].data.moves[0].phase==='ability','charge before ability damage')
 changeBeat(charge-beat)
 sample(film[beat].duration*.6)
 check($('stageRail').querySelector('[aria-current]').textContent==='Abilities','charge stage')
 check(film.find(b=>b.stage===2).data.moves[0].clash,'ordinary step blocked')
 b=make([['minotaur',3,5],['r-buddha',5],['r-tesla',11]],[['minotaur','r-buddha',true]],[{kind:'trap',id:'r-tesla',foe:true,k:4}])
 const trap=film.findIndex(b=>b.type==='delayed')
 check(trap>film.findIndex(b=>b.type==='move')&&film[trap].stage===0,'ability entry trap')
 changeBeat(trap-beat)
 sample(film[beat].contact)
 check(hp('minotaur')===3,'charge trap damage')
 b=make([['aladdin',23],['r-thor',24]],[['aladdin',25,true],['r-thor',23,true]])
 check(film.slice(0,beat).some(b=>b.type==='move')&&b.stage===0&&b.effects.some(e=>e.id==='thor'),'jump before hammer')
 check(b.board[key('aladdin')].k===(side?23:25)&&!b.impacts.length,'hammer misses landing')
 sample(b.duration*.8)
 check(hp('aladdin')===3&&text()==='Miss','carpet avoids hammer')
 b=make([['aladdin',23],['r-thor',24]],[['aladdin',25,true],['r-thor',23,true]],[],travelRulesVersion)
 check(b.impacts.length===1&&!film.some(b=>b.type==='move'),'v11 hammer before jump')
 b=make([['robin',22],['r-tin',25]],[['robin','r-tin']])
 pauseFilm()
 check(!$('events').textContent.includes('Blocked'),'early guard highlight')
 elapsed=b.impacts[0].at-52;animateBeat(stamp+52)
 check($('events').textContent.includes('Blocked the hit'),'missing guard highlight')
 pauseFilm()
 sample(b.impacts[0].at)
 check(text()==='Guard'&&!draining('r-tin')&&!pawn('r-tin').classList.contains('struck'),'blocked hit')
 b=make([['robin',22],['david',11],[target,25,2]],[['robin',target],['david',target]])
 sample(b.impacts[0].at)
 check(b.impacts.length===1&&text()==='−2'&&hp(target)===0,'combined overkill')
 changeBeat(1)
 check(film[beat].type==='damage'&&!text()&&hp(target)===0,'knockout repeats loss')
 b=make([['robin',22],[target,25,1],['r-ra',26]],[['robin',target]])
 sample(b.impacts[0].at)
 check(text()==='−1'&&hp(target)===0,'pre-revival damage')
 changeBeat(1)
 check(text()==='Revived'&&hp(target)===3,'rescue')
 b=make([['billy',23],['robin',10],[target,24]],[['billy',target,true],['robin',target],[target,'billy']])
 check(b.name==='Quick Draw','expected quick draw')
 sample(b.impacts[0].at)
 check(hp(target)===5,'quick hit')
 const quickBeat=beat
 changeBeat(1)
 check(hp(target)===5,'quick damage lost between beats')
 for(const stage of ['Melee','Move','Ranged']){
  check($('stageRail').querySelector('.current').textContent===stage,'stage '+stage)
  if(stage!=='Ranged')changeBeat(film.findIndex(b=>b.stage===film[beat].stage+1)-beat)
 }
 sample(film[beat].duration)
 check(hp(target)===3,'second volley')
 changeBeat(quickBeat-beat)
 check(hp(target)===7,'rewind volley')
 b=make([['odin',22],[target,25],['r-david',18]],[],[{kind:'odin',id:'odin',lane:3,foe:false}])
 check(b.type==='delayed'&&b.stage===0&&pawn(target).classList.contains('stacked'),'stacked delayed target')
 sample(b.contact-1)
 check(!text()&&hp(target)===7,'early spear')
 sample(b.contact)
 check(text()==='−2'&&hp(target)===5&&draining(target)===2,'spear timing')
 sample(b.contact+250)
 check(!draining(target),'spear drain')
 b=make([['zeus',22],[target,24],['r-leonidas',25],['r-david',26]],[['zeus',target,true]])
 check(b.impacts.length===3,'chain length')
 for(const [i,h] of b.impacts.entries()){
  const id=['r-hercules','r-leonidas','r-david'][i]
  check(h.id===key(id)&&Math.abs(h.at-(567+493*(i+1)/3))<.01,'bolt order')
  sample(h.at-1)
  check(hp(id)===h.before,'early bolt')
  sample(h.at)
  check(hp(id)===h.before-4+i&&draining(id)===4-i,'bolt timing')
 }
 endRound()
 check(!$('damage').childElementCount&&!document.querySelector('.draining'),'skip')
 returnLobby()
}"""

with sync_playwright() as pw:
    browser=launch(pw)
    page=browser.new_page(viewport={'width':390,'height':844})
    errors=[]
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(base+'play/')
    page.wait_for_function("document.querySelectorAll('#hit button').length===49")
    for side in [0,1]:
        page.evaluate(sweep,side)
        assert not errors, errors
        print('Impact timing passed for seat',side,flush=True)
    page.emulate_media(reduced_motion='reduce')
    page.evaluate(sweep,0)
    assert not errors, errors
    print('Reduced motion passed')
    browser.close()
