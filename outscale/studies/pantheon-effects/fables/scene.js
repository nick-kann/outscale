import {R,min,max,sin,PI,stamp,rect,path,alpha,ramp,smooth} from './pixels.js'
import {foot,shadow,tile,pose,drawCel,glint,load} from './field.js'
import {fixture,length,atCell,actors,impact} from './events.js'
import {mix,sun,gold,pulse,fade} from './detail.js'
import {summon} from './arrivals.js'
import {backdrop,foreground} from './signatures.js'
function bar(c,u,x,y){
  const w=R(32/u.max),left=x-R(w*u.max/2)
  rect(c,'#181225',left-1,y+2,w*u.max+2,6)
  for(let i=0;i<u.max;i++){
    const empty=i>=u.hp
    rect(c,empty?'#5e4851':u.foe?'#f35349':'#3cc8e4',left+i*w,y+3,w-1,4)
    if(!empty)rect(c,u.foe?'#ffbe86':'#9ffcff',left+i*w,y+3,w-1)
  }
}
const digits=[['xxx','x.x','x.x','x.x','xxx'],['.x.','xx.','.x.','.x.','xxx'],['xxx','..x','xxx','x..','xxx'],['xxx','..x','xxx','..x','xxx'],['x.x','x.x','xxx','..x','..x'],['xxx','x..','xxx','..x','xxx']]
function damage(c,x,y,n,heal=false){
  rect(c,'#2d1323',x-11,y-8,23,17)
  rect(c,heal?'#15705b':'#aa3631',x-10,y-7,21,15)
  rect(c,sun,x-7,y,6,2)
  if(heal)rect(c,sun,x-5,y-2,2,6)
  stamp(c,{x:sun},digits[n],x+1,y-5,2)
}
function placement(c,s,f){
  if(s.undo||f>=.86)for(let j=0;j<7;j++){
    if(!s.undo&&j===s.home)continue
    tile(c,s.day,0,j,'#6fe1f1a8','#1b92c329')
    const {x,y}=foot(s.day,0,j)
    path(c,'#0b3447',[x-17,y-21,x-13,y-17,x-17,y-13],3)
    path(c,'#8de7f5',[x-17,y-21,x-13,y-17,x-17,y-13],2)
  }
  if(!s.undo)tile(c,s.day,0,s.home,gold,'#ffc94222')
}
// Screen-space movement only. The end of every successful path comes from a public step.
const delay={earhart:0,hannibal:0,leonardo:112,lupin:24,mowgli:57,mummy:78,pigs:36,piper:0,puss:0,sandman:0,tinker:0,toothfairy:0,wolf:99,achilles:279,arthur:18,baba:45,dracula:120,gilgamesh:236,odysseus:0,peter:27,snowqueen:86,witch:62}
export function placeActor(u,s,v){
  const {time:t,caster,cast}=v
  const p={...foot(s.day,...atCell(u.k)),lift:0,alpha:1,tint:'',action:'idle',clock:s.reduced?0:t+u.k*51}
  if(s.phase==='summon')return p
  if(u===caster&&cast&&!s.reduced){p.action='attack';p.clock=max(0,t-delay[s.id])}
  const h=v.hits.find(h=>h.from===u)
  if(h&&!s.reduced&&(!cast||u!==caster)){
    p.action='attack'
    p.clock=max(0,t-h.at+({robin:804,hercules:602,leonidas:469,achilles:621}[u.name]||504))
  }
  for(const m of v.steps)if(m.unit===u&&t>=m.start){
    const q=ramp(t,m.start,m.stop),u0=smooth(q,0,1)
    const f=m.clash?.31*sin(PI*q):u0,dest=foot(s.day,...atCell(m.to))
    const arc=sin(PI*q)
    p.x=R(mix(p.x,dest.x,f));p.y=R(mix(p.y,dest.y,f))
    if(q>0&&q<1){
      if(m.phase==='step'&&m.source!=='hannibal'){p.action='walk';p.clock=q*864}
      if(m.source==='peter'||m.source==='hannibal')p.lift=R(arc*(m.clash?17:49))
      if(m.source==='baba'){
        if(u===caster){p.lift=R(23*arc);p.x+=R(14*arc)}
        else {p.y+=R(14*arc);p.x-=R(11*arc)}
      }
      if(m.source==='leonardo')p.lift=R(5*arc)
    }
  }
  if(s.reduced){
    if(s.id==='earhart'&&u===caster&&!cast)p.tint='#818098eb'
    return p
  }
  if(s.id==='mummy'&&v.target===u&&v.view.orders[u.id]?.to!=null&&!v.steps.length){
    const goal=foot(s.day,...atCell(v.view.orders[u.id].to)),q=pulse(t,616,1090)*.28
    p.x=R(mix(p.x,goal.x,q));p.y=R(mix(p.y,goal.y,q))
  }
  if(s.id==='earhart'&&u===caster&&!cast&&t>336)p.tint='#818098eb'
  if(s.id==='odysseus'&&!cast&&u.k===v.revealSquare)p.alpha=smooth(t,580,924)
  if(s.id==='dracula'&&u===caster)p.x+=R(24*fade(t,280,660,758,1080))
  if(s.id==='achilles'&&u===caster&&h)p.x+=R(17*pulse(t,638,1120))
  if(v.gains.some(g=>g.unit===u&&t>=g.at&&t<g.at+146))p.tint='#97ffad62'
  const hit=v.hits.find(h=>h.unit===u&&h.loss&&t>=h.at)
  if(hit){
    const dt=t-hit.at
    if(!u.hp){p.action='defeat';p.clock=dt*2;p.alpha=1-smooth(dt,346,525)}
    else if(dt<500){p.action='damage';p.clock=dt+64}
  }
  return p
}
function badge(c,x,y,n){
  if(!n)return
  stamp(c,{o:'#1b1730',b:'#2375ad',w:'#b1fffe'},['ooowooo','owwwwwo','owbbbwo','owbbbwo','owbbbwo','.owbwo.','..owo..'],x-7,y-7,2)
  rect(c,sun,x-1,y-2,2,4)
  if(n===2){rect(c,'#2375ad',x-1,y-2,2,4);for(const d of [-1,1])rect(c,sun,x+2*d-1,y-2,2,4)}
  if(n===3)for(const d of [-1,1])rect(c,sun,x+3*d-1,y-2,2,4)
}
function armor(u,s,v){
  const {id}=s,{time:t,view:r,end}=v
  if(t>=length(s)||s.reduced)return end[u.id]?.aegis||0
  const hit=v.hits.find(h=>h.unit===u)
  const when=id==='lupin'?681:id==='wolf'?310+(u.k-v.caster.k)*161:id==='puss'?633:id==='arthur'?624:498
  if(id==='tinker'&&t>1060)return end[u.id]?.aegis||0
  if(t<when)return u.aegis||0
  const used=(hit&&t<hit.at?r.blocked[u.id]||0:0)
  if(id==='wolf'||id==='puss'||id==='lupin'&&u.foe){
    if(u.foe&&Object.hasOwn(r.shields,u.id))return 0
    return u.aegis
  }
  return (r.shields[u.id]||0)+used+(hit?(hit.loss===0?max(0,u.aegis-hit.amount):0):u.aegis||0)
}
function status(c,u,p,s,v){
  const {x}=p,y=p.y-p.lift,t=v.time
  if(u.hp&&p.alpha>.65){
    bar(c,u,x,y)
    if(s.phase==='cast'){
      const n=armor(u,s,v)
      const temporary=s.id==='arthur'&&t>545&&t<1400||s.id==='lupin'&&t>260&&t<845||s.id==='mowgli'&&t>185&&t<1210
      if(!temporary||s.reduced)badge(c,x-18,y-14,n)
    }
  }
  for(const h of v.hits)if(h.unit===u&&t>=h.at){
    const d=t-h.at
    if(!s.reduced&&d<204)glint(c,x-6,y-22,11*(1-d/204),h.loss?gold:'#9beaf6')
    if(h.loss&&(s.reduced||d<500))damage(c,min(406,x+20),y-30-R(5*pulse(d,0,290)),h.loss)
  }
  for(const g of v.gains)if(g.unit===u&&t>=g.at&&(s.reduced||t<g.at+442))damage(c,max(12,x-18),y-28,g.n,true)
}
export async function createScene(canvas){
  const c=canvas.getContext('2d',{alpha:false})
  c.imageSmoothingEnabled=false
  const maps=await load()
  return function render(s,v=fixture(s)){
    const entry=s.phase==='summon',f=v.time/length(s)
    const points=new Map(v.units.map(u=>[u,placeActor(u,s,v)]))
    const at=u=>points.get(u)
    maps[+s.day].base(c,s.reduced?0:v.time)
    if(entry)placement(c,s,f)
    else backdrop(c,s,v,at)
    for(const u of [...v.units].sort((a,b)=>at(a).lift-at(b).lift||at(a).y-at(b).y)){
      const p=at(u)
      if(entry&&u===v.caster)summon(c,{...s,tier:actors[s.id].tier},p.x,p.y,f)
      else alpha(c,p.alpha,()=>{
        shadow(c,p.x,p.y,1-p.lift/77)
        drawCel(c,pose(u.name,p.action,p.clock,p.tint),p.x,p.y-p.lift,u.foe)
      })
    }
    if(!entry)foreground(c,s,v,at)
    for(const u of v.units)if(!entry||u!==v.caster||f>=.82)status(c,u,at(u),s,v)
    return v
  }
}
