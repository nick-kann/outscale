"""Sample actual summon and signature beats from both seats. No bot simulations."""
import json
from pathlib import Path
from subprocess import check_output
from playwright.sync_api import sync_playwright
from preview import base, launch

cases = json.loads(check_output(["node", "--input-type=module", "-e", """
 import c from './core.cjs'
 import {chargeCase} from './tests/charges.mjs'
 console.log(JSON.stringify(Object.keys(c.fighters).map(id=>chargeCase(id))))
"""], cwd=Path(__file__).resolve().parents[1]))

sweep = """async ([cases,side])=>{
 const check=(ok,id)=>{if(!ok)throw Error(id)}
 const ids=Object.keys(fighters)
 check(ids.length===90 && cases.length===90,'incomplete roster')
 // Switching arenas remounts the lobby actors and evicts unused sheets.
 // Wait for the sheets on the selected map before comparing native pixels.
 arena(!!side)
 await Promise.all(ids.map(id=>fighterMotion.cel(id,'idle',0).image.decode()))
 // Canvas silently ignores nonfinite coordinates. Check the first storm
 // before its lighting plates are cached, then the sparks on each home tile.
 const ctx=CanvasRenderingContext2D.prototype,fill=ctx.fillRect
 const checked=(id,draw)=>{
  ctx.fillRect=function(x,y,w,h){
   if(!Number.isFinite(x+y+w+h))throw Error('Invalid pixel for '+id+' '+[x,y,w,h])
   return fill.call(this,x,y,w,h)
  }
  try{draw()}finally{ctx.fillRect=fill}
 }
 checked('Zeus',()=>{
  for(let row=0;row<7;row++){
   const k=row*7+(side?6:0),[left,top]=foot(k)
   for(const t of [.22,.48,.54,.68]){
    battleArt.arrive(uid('zeus',side),k,t,{style:{left,top}})
    battleArt.clear()
   }
  }
 })
 // The beam must reach the lotus on every home row and clear on replay.
 checked('Buddha',()=>{
  for(let row=0;row<7;row++){
   const k=row*7+(side?6:0),[left,top]=foot(k)
   battleArt.arrive(uid('buddha',side),k,.48,{style:{left,top}})
   const shaft=weather.getImageData(Math.round(left),0,1,Math.floor(top-60)).data
   let lit=0
   for(let i=0;i<shaft.length;i+=4){
    if(shaft[i]>220&&shaft[i+1]>175&&shaft[i+3]>170)lit++
   }
   check(lit>shaft.length/4*.85,'missing descending beam '+k)
   battleArt.clear()
   check(!weather.getImageData(Math.round(left),1,1,1).data[3],'beam residue '+k)
  }
 })
 // All six Mythics finish on the native, unscaled idle pixels. The
 // public play build mirrors the canvas itself for the other seat.
 for(const id of ['buddha','odin','ra','reaper','wukong','zeus']){
  const k=side?27:21,[left,top]=foot(k),pose=$('arrivalPose')
  battleArt.arrive(uid(id,side),k,.97,{style:{left,top}})
  const pixels=c=>c.getContext('2d').getImageData(0,0,112,96).data
  const source=pixels(battleArt.art.field.pose(id))
  check(!pose.hidden&&source.some(v=>v)&&pixels(pose).every((v,i)=>v===source[i]),'altered arrival '+id)
  check(Math.abs(parseFloat(pose.style.top)-top)<1&&Math.abs(parseFloat(pose.style.left)-left)<1,'foot anchor '+id)
  battleArt.clear()
  check(pose.hidden,'leftover pose '+id)
 }
 // A solid source pixel must never blend with the next row during projection.
 for(const first of [false,true]){
  air.clearRect(0,0,W,H)
  battleArt.layer(air,side,c=>{
   for(let row=0;row<90;row+=2)c.fillRect(0,row,20,1)
  },first)
  const stripe=air.getImageData(side?W-8:7,0,1,60).data
  const coverage=stripe.filter((v,i)=>i%4===3)
  check(coverage.includes(255)&&coverage.includes(0)&&coverage.every(a=>!a||a===255),'blurred effect')
 }
 air.clearRect(0,0,W,H)
 const sample=(i,t)=>checked(film[i].effects[0]?.key||film[i].data[0]?.id,()=>{
  beat=i;elapsed=0;paintBeat()
  for(const f of t){elapsed=f*film[i].duration;animateBeat(stamp)}
 })
 const show=(s,plans)=>{
  const result=resolveRound(s,plans)
  state=seats.position(s,side);start=state.board;orders={};summons=[];mode='film';paused=true
  scene=seats.playback(result.scene,side);nextState=seats.position(result.next,side)
  film=buildFilm(scene)
 }
 for(const {s,id,args} of cases){
  const key=uid(id,side),plans=[{orders:{}},{orders:{}}]
  for(const [k,o] of Object.entries(Object.assign({},...args)))plans[+s.board[k].foe].orders[k]=o
  show(s,plans)
  const snapshot=JSON.stringify(scene)
  const i=film.findIndex(b=>b.effects.some(e=>e.key===key))
  check(i>=0,'missing cue '+key)
  sample(i,[.17,.37,.56,.76,.94,1])
  check(snapshot===JSON.stringify(scene),'changed view '+key)
  if(side&&['invisible','nemo'].includes(id)){
   check(!$('u-'+key)&&!scene.steps.some(m=>m.id===key),'hidden path')
   check(!('to' in scene.orders[key]),'hidden landing')
  }
  if(id==='odysseus'){
   check(!('passenger' in scene.orders[key])&&scene.horses.every(h=>!h.id),'horse passenger')
  }
  if(['thor','pigs','tesla','snowqueen','frost','odin','odysseus'].includes(id)){
   const marks=scene.marks.filter(m=>m.id===key)
   check(id==='odysseus'?scene.horses.length===1:marks.length&&marks.every(m=>film.at(-1).props.includes(m)),'placement '+key)
   // The two ice sections keep their silhouettes when the cast hands
   // off to the ground layer, including in the mirrored guest view.
   const icePixels=(ctx,m)=>{
    const [x,y]=foot(m.k).map(round)
    return ctx.getImageData(x-20,y-31,40,30).data
   }
   const castIce=id==='snowqueen'&&marks.map(m=>icePixels(weather,m))
   sample(film.length-1,[.5])
   if(castIce)marks.forEach((m,j)=>{
    const data=icePixels(ground,m)
    let solid=0,same=0
    for(let p=0;p<data.length;p+=4)if(data[p+3]===255){
     solid++
     if(data[p]===castIce[j][p]&&data[p+1]===castIce[j][p+1]&&data[p+2]===castIce[j][p+2])same++
    }
    check(solid>300&&same>solid*.9,'ice shifted after cast '+key+' '+j+' '+same+'/'+solid)
   })
   for(const m of [...marks,...scene.horses]){
    const [x,y]=mid(m.k??at(3,m.lane)).map(round)
    const data=ground.getImageData(x-23,y-18,46,36).data
    check(data.filter((v,i)=>i%4===3&&v===255).length>50,'missing artwork '+key)
   }
   if(id==='thor'||id==='odin'){
    let next=resolveRound(s,plans).next
    const wait=[{orders:{}},{orders:{}}]
    if(id==='thor'){
     show(next,wait)
     check(film.every(b=>b.props.some(m=>m.id===key)),'missing response round hammer')
     next=resolveRound(next,wait).next
    }
    show(next,wait)
    const returning=film.findIndex(b=>b.effects.some(e=>e.key===key&&e.phase==='next'))
    check(returning>=0&&film.slice(returning).every(b=>!b.props.some(m=>m.id===key)),'stale return '+key)
    sample(returning,[.2,.8])
   }
  }
  if(['achilles','sandman','jekyll'].includes(id)){
   endRound()
   const name={achilles:'Duel',sandman:'Drowsy',jekyll:'Attack +2'}[id]
   check(document.querySelector('.conditions[aria-label="'+name+'"]'),'missing status '+key)
  }
  if(id==='odysseus'||id==='invisible'){
   beat=film.length;endRound()
   if(id==='odysseus'){enterRound(nextState);cancelLab()}
   check(document.querySelector('.uncovering'),'public reveal '+key)
   clean()
   check(!document.querySelector('.uncovering'),'interruption '+key)
  }
  const match=createMatch([starter,starter],13)
  for(const team of match.teams){team.hand=[id];team.energy=9}
  const drops=[false,true].map(foe=>({orders:{},drops:[spawn(id,foe?27:21,foe)]}))
  show(match,drops)
  const drop=film.findIndex(b=>b.type==='drop')
  const b=film[drop]
  check(b.data.length===2,'missing double arrival '+id)
  for(const u of b.data)sample(drop,[.21,.43,.65,.84,1].map(t=>(u.offset+u.duration*t)/b.duration))
 }
 // Additional v6 casts outside the single example per fighter.
 for(const [id,target,choice] of [['poseidon',25,'Pull · Vertical'],['poseidon',25,'Push · Across'],
   ['perseus',25],['mulan',24],['achilles',24],['minotaur',25]]){
  const s=createMatch([starter,starter],43)
  const a=spawn(id,22),v=spawn('robin',target,true)
  s.board={[id]:a,[v.id]:v}
  const skill=legal(s.board,a,1).find(o=>o.skill&&(choice?o.k===target&&o.choice===choice:id==='perseus'||o.to!=null&&o.hits))
  const shot=legal(s.board,v,1).find(o=>!o.skill&&o.victim===id)
  check(skill&&shot,'missing v6 orders '+id)
  show(s,[{orders:{[id]:skill}},{orders:{[v.id]:shot}}])
  const i=film.findIndex(b=>b.effects.some(e=>e.key===uid(id,side)))
  check(i>=0,'missing v6 cue '+id)
  sample(i,[.18,.33,.5,.71,.95])
 }
 const match=createMatch([starter,starter],69)
 const add=(id,k,hp)=>{match.board[id]=spawn(id,k,id.startsWith('r-'),hp)}
 const order=(id,pick)=>legal(match.board,match.board[id],match.round).find(pick)
 add('buddha',23,1);add('ra',22);add('r-robin',24)
 match.marks=[{kind:'palm',id:'buddha',foe:false,due:false}]
 match.board.buddha.ready=false
 show(match,[{},{orders:{'r-robin':order('r-robin',o=>o.victim==='buddha'&&!o.skill)}}])
 check(scene.saved.length===1&&!film.some(b=>b.type==='delayed'),'revival must cancel palm')
 check(film.some(b=>b.cancelPalm),'missing cancellation')
 match.marks[0].due=true
 add('r-buddha',25)
 match.marks.push({kind:'palm',id:'r-buddha',foe:true})
 show(match,[{},{}])
 const i=film.findIndex(b=>b.type==='delayed')
 check(film[i].stage===0&&film[i].effects.length===1&&film[i].due.length===2,'double Palm')
 sample(i,[.25,.54])
 check(film[i].beforeContact&&!$('damage').childElementCount,'early damage')
 elapsed=1320;animateBeat(stamp)
 check(!film[i].beforeContact&&$('damage').childElementCount,'missing impact')
 endRound();replay();pauseFilm();changeBeat(0);endRound()
 check(!entrance&&mode==='end','skip')
 returnLobby()
 return ids.length
}"""

with sync_playwright() as pw:
    browser=launch(pw)
    errors=[]
    for side,(width,height) in enumerate([(390,844),(1280,900)]):
        page=browser.new_page(viewport=dict(width=width,height=height),has_touch=True,is_mobile=not side)
        page.on("pageerror",lambda e:errors.append(e.stack))
        page.goto(base+"play/")
        page.wait_for_function("document.querySelectorAll('.animated').length===6")
        print(width,page.evaluate(sweep,[cases,side]),"signatures and mirrored summons")
        assert not errors,errors
        page.close()
    browser.close()
