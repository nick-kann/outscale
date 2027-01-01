"""Exercise the rank-aware ability reader without any live orders or private plans."""
from playwright.sync_api import sync_playwright
from preview import base, launch

sweep = """async()=>{
 const check=(test,message)=>{if(!test)throw Error(message)}
 const ids=Object.keys(fighters),canvas=makeCanvas(288,164)
 const sample=(id,rank=0)=>abilityExample(id,fighters,false,true,true,true,rank)
 const events=(id,rank)=>sample(id,rank).events
 const hits=(id,rank)=>events(id,rank).filter(e=>e.hp<0).map(e=>-e.hp).join()
 check(hits('reaper',4)==='4,4','split Death Sentence')
 check(hits('reaper')==='2','ordinary defeat for Soul Harvest')
 check(hits('zeus')==='4,3,2'&&hits('zeus',4)==='4,3,2,1','relay charge')
 check(hits('odin')==='3,2,2'&&hits('odin',4)==='3,2,2,2','single intersection')
 check(hits('wukong')==='6'&&hits('wukong',4)==='7','real attack')
 check(hits('hades')==='2,2'&&hits('hades',4)==='3,3','two graves')
 check(hits('buddha')==='1,1,3','hold protects adjacent enemy')
 check(events('mermaid').filter(e=>e.hp===2).length===2,'Siren Song')
 check(events('ra',4).filter(e=>e.hp===3).length===2,'Second Dawn')
 check(hits('poseidon')==='2'&&hits('poseidon',4)==='2,4','blocked wave')
 check(hits('apollo')==='4'&&hits('apollo',4)==='3,3,3,3','diagonal beams')
 check(hits('wolf')==='1,1'&&hits('wolf',4)==='3,3','gust')
 check(abilityExample('reaper',fighters).events.some(e=>e.hp===-3),'Beta signature')
 check(abilityExample('wukong',fighters).actors.filter(u=>u.clone).length===2,'Beta clones')
 for(let i=0;i<ids.length;i+=8)await Promise.all(ids.slice(i,i+8).map(id=>fighterMotion.cel(id,'idle',0).image.decode()))
 await document.fonts.ready
 const ctx=CanvasRenderingContext2D.prototype,fill=ctx.fillRect
 ctx.fillRect=function(x,y,w,h){
  check(Number.isFinite(x+y+w+h),'invalid pixel '+[x,y,w,h])
  return fill.call(this,x,y,w,h)
 }
 const before=JSON.stringify(state)
 for(const id of ids){
  for(const rank of [0,1,2,3,4]){
   const {actors,events,columns,grid}=sample(id,rank)
   for(const u of actors){
    const max=fighters[u.type][2]+(u.type===id?(rank===4?4:rank>=2?2:0):0)
    let hp=u.hp
    check(u.x>=0&&u.x<columns&&(u.row||0)<(grid?.rows||1),id+' start')
    check((u.move?.to??u.x)<columns&&(u.move?.toRow||0)<(grid?.rows||1),id+' destination')
    for(const e of events.filter(e=>e.unit===u&&e.hp).sort((a,b)=>a.at-b.at)){
     hp+=e.hp
     check(0<=hp&&hp<=max,id+' invalid HP '+hp)
    }
   }
   for(const t of rank===0||rank===4?[.05,.72,1.21,1.52,1.96,2.43,2.65,3.22]:[1.41,2.58])
    abilityDemo.frame(canvas,id,rank,t,rank===3)
  }
  const first=canvas.toDataURL()
  abilityDemo.frame(canvas,id,4,.04)
  check(canvas.toDataURL()!==first,id+' static')
 }
 check(before===JSON.stringify(state),'changed match')
 ctx.fillRect=fill
}"""

with sync_playwright() as pw:
    browser = launch(pw)
    page = browser.new_page(viewport={'width': 390, 'height': 844})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(base + 'play/')
    page.evaluate(sweep)
    page.emulate_media(reduced_motion='reduce')
    page.evaluate("""async()=>{
      const c=makeCanvas(288,164)
      document.body.prepend(c)
      const stop=abilityDemo.preview(c,'reaper',4)
      const still=c.toDataURL()
      await new Promise(r=>setTimeout(r,210))
      if(still!==c.toDataURL())throw Error('reduced motion changed')
      stop()
      c.remove()
    }""")
    assert not errors, errors
    print('Ability previews passed for all 90 fighters and five ranks')
    browser.close()
