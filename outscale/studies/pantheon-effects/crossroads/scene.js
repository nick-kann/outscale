import {R,min,max,sin,PI,stamp,rect,path,alpha,ramp,smooth} from './pixels.js'
import {foot,shadow,tile,pose,drawCel,glint,load} from './field.js'
import {fixture,length,atCell} from './events.js'
import {mix,sun,gold} from './detail.js'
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
// Attacks reference the shipped clips. A hold never plays a phantom shot.
const startTime={billy:0,zorro:170,horseman:282,musashi:509,suntzu:0,genghis:130,genie:51,michael:666,santa:0}
function paint(c,u,p,s,v){
  const {time:t,id,reduced}=s
  const caster=u===v.caster,hit=v.hits.find(e=>e.unit===u&&e.loss&&t>=e.at)
  const shot=v.hits.find(e=>e.from===u)
  const step=v.steps.find(m=>m.unit===u&&t>=m.start&&t<m.end)
  let action='idle',clock=reduced?0:t+u.x*106,tint='',a=1
  if(!reduced&&s.phase==='cast'){
    if(caster&&startTime[id]!=null&&!(id==='billy'&&!shot)){
      action='attack'
      clock=max(0,t-startTime[id])
      if(id==='musashi'){
        // Resting blade is angled up. Keep it there until the club bounces.
        clock=shot?max(0,(t-622)*1.42):0
      }
      if(id==='zorro'){
        // Three fast extensions separated by actual withdrawals.
        const j=t<413?0:t<639?1:2,dt=t-[180,413,639][j]
        clock=dt<0?0:dt<72?170:dt<126?302:dt<180?[343,445,357][j]:dt<214?591:0
      }
      if(id==='santa'&&t>=515&&t<698)clock=705
      if(id==='michael'&&!shot)clock=t<1220?min(275,clock):0
    }
    const parry=id==='musashi'&&u===v.target&&v.reply==='hit'
    if(!caster&&(shot||parry)){
      action='attack'
      clock=max(0,t-(parry?553:shot.at)+({hercules:663,blackbeard:719,david:633,leonidas:541}[u.name]||430))
    }
    if(step&&step.phase==='step'&&(!caster||id!=='aladdin')){
      action='walk';clock=(t-step.start)*(id==='gingerbread'?2:1.48)
    }
    if(step&&step.phase==='displace'){
      const f=(t-step.start)/(step.end-step.start)
      a=1-smooth(f,.1,.36)+smooth(f,.64,.9)
      tint='#baffddbf'
    }
    if(v.gains.some(e=>e.unit===u&&t>=e.at&&t<e.at+122))tint='#adffce77'
    if(hit&&!(shot&&shot.at>hit.at&&t<shot.at)){
      const d=t-hit.at
      if(!hit.hp){action='defeat';clock=d*1.9;a=1-smooth(d,387,525)}
      else{action='damage';clock=d+75}
    }
  }else if(!u.hp)a=0
  alpha(c,a,()=>{
    shadow(c,p.x,p.y)
    drawCel(c,pose(u.name,action,clock,tint),p.x,p.y-p.lift,u.foe)
  })
}
function status(c,u,p,s,v){
  const {x}=p,y=p.y-p.lift,t=s.time
  const gap=s.phase==='cast'&&((s.id==='michael'&&u.id==='r-david')||(s.id==='suntzu'&&u.id==='r-hercules'))?10:0
  if(u.hp&&!(p.blink&&!s.reduced))bar(c,u,x+gap,y+(s.id==='aladdin'&&s.phase==='cast'&&v.caster===u&&!s.reduced?R(9*smooth(t,22,353)*(1-smooth(t,1051,1368))):0))
  const hit=v.hits.find(h=>h.unit===u&&h.loss&&t>=h.at)
  const gain=v.gains.find(g=>g.unit===u&&t>=g.at)
  if(hit&&(s.reduced||t<hit.at+552)){
    const q=s.reduced?1:ramp(t,hit.at,hit.at+220)
    glint(c,x-5,y-19,8*(1-q))
    damage(c,min(405,x+20),y-30-R(3*sin(q*PI)),hit.loss)
  }
  if(gain&&(s.reduced||t<gain.at+529))damage(c,x-19,y-32,gain.n,true)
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
        if(m.phase==='displace'){
          p.blink=f>.25&&f<.75
          if(f>.5)Object.assign(p,goal)
        }else{
          p.x=R(mix(p.x,goal.x,q));p.y=R(mix(p.y,goal.y,q))
          if(u===v.caster){
            if(s.id==='aladdin')p.lift=R(47*arc+5*sin(PI*q))
            if(s.id==='gingerbread')p.x+=R(9*arc)
            if(s.id==='hermes'){p.lift=R(16*arc);p.x+=R(22*arc)}
          }
        }
      }
      if(!entry&&!s.reduced){
        if(s.id==='zorro'&&u===v.caster){
          for(const when of [180,413,639])p.x+=R(14*smooth(t,when+37,when+136)*(1-smooth(t,when+168,when+238)))
        }
        if(s.id==='musashi'&&v.reply==='hit'){
          if(u===v.caster)p.x+=R(5*smooth(t,260,491)-7*smooth(t,515,629)+18*smooth(t,722,907)-16*smooth(t,978,1304))
          if(u===v.target)p.x+=R(-5*smooth(t,280,534)+11*smooth(t,543,699)-6*smooth(t,710,888))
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
