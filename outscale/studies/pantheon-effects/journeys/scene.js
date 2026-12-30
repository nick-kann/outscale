import {R,min,max,sin,PI,stamp,rect,path,alpha,ramp,smooth} from './pixels.js'
import {foot,shadow,tile,pose,drawCel,glint,load} from './field.js'
import {fixture,length,atCell,impact} from './events.js'
import {mix,sun,gold} from './detail.js'
import {summon} from './arrivals.js'
import {backdrop,foreground,bowRelease} from './signatures.js'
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
// The same pose clock drives the actor and the effect. Offsets are
// compositing anchors, never writes to authoritative cell positions.
const windup={hook:7,einstein:-135,bunyan:146,shere:316,spartacus:271,helsing:147,mermaid:410,bigfoot:20,beowulf:70,napoleon:416,holmes:18,jekyll:0,frost:0,heimdall:0,merlin:0}
function paint(c,u,p,s,v){
  const {time:t,id,reduced}=s
  const caster=u===v.caster,hit=v.hits.find(e=>e.unit===u&&e.loss&&t>=e.at)
  const shot=v.hits.find(e=>e.from===u)
  const step=v.steps.find(m=>m.unit===u&&t>=m.start&&t<m.end)
  let action='idle',clock=reduced?0:t+u.x*101,tint='',a=1,scale=1
  if(!reduced&&s.phase==='cast'){
    if(caster&&windup[id]!=null){
      action='attack'
      clock=max(0,t-windup[id])
      if(id==='jekyll'&&v.again&&t>1080)clock=t-1080
    }
    if(!caster){
      const order=v.orders[u.id]
      if(shot||order?.kind==='hit'){
        action='attack'
        // Robin's release starts at 490 ms in the stock clip. During Bent
        // Light the longer flight must begin as the bowstring snaps back.
        if(id==='einstein'&&u===v.link)clock=max(0,t-bowRelease+490)
        else clock=max(0,t-(shot?.at??impact[id])+({hercules:662,blackbeard:721,david:670,robin:823,leonidas:544}[u.name]||460))
      }
    }
    if(step&&step.phase==='step'&&id!=='nemo'){action='walk';clock=(t-step.start)*1.52}
    if(v.gains.some(e=>e.unit===u&&t>=e.at&&t<e.at+122))tint='#adffce77'
    if(hit){
      const d=t-hit.at
      if(!hit.hp){action='defeat';clock=d*1.82;a=1-smooth(d,378,514)}
      else{action='damage';clock=d+75}
    }
    if(caster&&id==='alice')scale=1-.56*smooth(t,292,576)*(1-smooth(t,1004,1356))
    if(caster&&id==='nemo')a=1-smooth(t,120,377)+smooth(t,1420,1675)
    if(step?.phase==='escape'){
      const q=ramp(t,step.start,step.end)
      a=1-smooth(q,0,.36)+smooth(q,.64,1)
      tint=id==='merlin'?'#56b2ebad':'#f4d4b09c'
    }
    if(id==='jekyll'&&caster&&t>659)tint='#6fea3929'
  }else if(!u.hp)a=0
  alpha(c,a,()=>{
    shadow(c,p.x,p.y,scale)
    drawCel(c,pose(u.name,action,clock,tint),p.x,p.y-p.lift,u.foe,scale)
  })
}
function status(c,u,p,s,v){
  const {x}=p,y=p.y-p.lift,t=s.time
  if(u.hp&&!p.hidden){
    const stagger=s.phase==='cast'&&((s.id==='alexander'&&u.name==='mulan'&&!u.foe)||(s.id==='perseus'&&u===v.caster)||(s.id==='frost'&&u.name==='mulan'&&!u.foe)||(s.id==='bunyan'&&u.name==='hercules'))
    bar(c,u,x+(stagger?-16:0),y)
  }
  const hit=v.hits.find(h=>h.unit===u&&h.loss&&t>=h.at)
  const gain=v.gains.find(g=>g.unit===u&&t>=g.at)
  if(hit&&(s.reduced||t<hit.at+562)){
    const q=s.reduced?1:ramp(t,hit.at,hit.at+220)
    glint(c,x-5,y-19,8*(1-q))
    damage(c,min(405,x+20),y-30-R(3*sin(q*PI)),hit.loss)
  }
  if(gain&&(s.reduced||t<gain.at+480))damage(c,x-19,y-32,gain.n,true)
  if(s.phase==='cast'&&s.id==='jekyll'&&u===v.caster&&t>=659&&t<1262)damage(c,x+21,y-29,2)
}
export async function createScene(canvas){
  const c=canvas.getContext('2d',{alpha:false})
  c.imageSmoothingEnabled=false
  const maps=await load()
  return function render(s,v=fixture(s)){
    const {phase,day,time:t}=s,entry=phase==='summon'
    const f=t/length(s),points=new Map()
    for(const u of v.units){
      const p=foot(day,u.x,u.y)
      p.lift=0
      for(const m of v.steps)if(m.unit===u&&t>m.start){
        const goal=foot(day,...atCell(m.to)),f=ramp(t,m.start,m.end)
        const q=m.clash?.49*sin(PI*f):smooth(f,0,1),arc=sin(PI*f)
        if(s.id==='nemo'){
          if(t>=m.end)Object.assign(p,goal)
        }else if(m.phase==='escape'){
          p.hidden=f>.23&&f<.77
          if(f>.5)Object.assign(p,goal)
        }else{
          p.x=R(mix(p.x,goal.x,q));p.y=R(mix(p.y,goal.y,q))
          if(s.id==='bigfoot'&&u.name==='mulan')p.lift=R(12*arc)
          if(s.id==='heimdall'&&u===v.caster){p.lift=R(14*arc);p.x+=R(8*arc)}
          if(s.id==='mermaid')p.lift=R(6*arc)
        }
      }
      if(!entry&&!s.reduced){
        if(s.id==='nemo'&&u===v.caster)p.hidden=t>180&&t<1630
        if(s.id==='shere'&&u===v.caster){
          const f=smooth(t,348,746)*(1-smooth(t,813,1229))
          p.x+=R((foot(day,v.target.x,v.target.y).x-p.x-34)*f)
          p.lift=R(14*sin(PI*f))
        }
        if(s.id==='beowulf'){
          const f=smooth(t,306,639)*(1-smooth(t,928,1280))
          if(u===v.caster)p.x+=R(17*f)
          if(u===v.target)p.x-=R(3*f)
        }
        if(s.id==='monster'&&(u===v.caster||u===v.target)){
          const f=smooth(t,220,739)*(1-smooth(t,924,1305))
          // The Monster physically steps between Mulan and the club.
          if(u===v.caster){p.x+=R(60*f);p.lift=R(4*sin(PI*f))}
          else{p.x-=R(47*f);p.lift=R(14*sin(PI*f))}
        }
      }
      points.set(u,p)
    }
    const at=u=>points.get(u)
    maps[+day].base(c,s.reduced?0:t)
    if(entry)placement(c,s,f)
    else backdrop(c,s,v,at)
    for(const u of [...v.units].sort((a,b)=>at(a).lift-at(b).lift||at(a).y-at(b).y)){
      if(u===v.caster&&entry)summon(c,s,at(u).x,at(u).y,f)
      else paint(c,u,at(u),s,v)
    }
    if(!entry)foreground(c,s,v,at)
    for(const u of v.units){
      if(entry&&u===v.caster&&f<.82)continue
      status(c,u,at(u),s,v)
    }
    return v
  }
}
