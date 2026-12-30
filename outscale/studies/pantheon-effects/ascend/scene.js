import {R,min,max,sin,PI,stamp,rect,path,alpha,ramp,smooth} from './pixels.js'
import {foot,shadow,tile,pose,drawCel,glint,load} from './field.js'
import {record,setup,timeline,base,maxHP,skills} from './events.js'
import {mix,sun,gold,pulse} from './props.js'
import {entrance} from './arrivals.js'
import {below,above,ward,cell} from './spells.js'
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
const lead={hercules:107,athena:8,hermes:55,heimdall:17,ares:0,hades:19}
// Each motion is derived from the viewer event. A clash can anticipate
// the destination but cannot place a body on it, even for a single cel.
function ricochet(s,v,p,u,contact){
  const {first,blocker,punch,impact,land}=contact,t=s.time
  if(t<punch||t>land||!(u.id===first||u.id===blocker))return
  const a=cell(s,v.opening[first].k),b=cell(s,v.opening[blocker].k)
  const dx=b.x-a.x,dy=b.y-a.y
  const q=ramp(t,punch,impact),r=ramp(t,impact+36,land)
  // Lead with the shoulder, contact for one cel, then a lower rebound arc.
  // Anchors, occupancy and the event positions stay unchanged.
  const travel=u.id===first
    ?.65*(q*(1.6-.6*q))*(1-r)**2-.05*pulse(t,land-95,land)
    :.13*pulse(t,impact,impact+190)
  p.x+=R(dx*travel);p.y+=R(dy*travel)
  p.lift=u.id===first?R(8*sin(PI*q)+5*sin(PI*r)):0
  if(u.id===first){
    p.noticeSide=-1
    p.barOffset=R((b.x-a.x)*.31*smooth(travel,.25,.64))
  }
}
export function frame(s,v){
  const t=s.time,entry=s.phase==='summon',reduced=s.reduced
  const cue=entry?null:timeline(s.id,v)
  const units=setup(s,v)
  const at={}
  for(const u of units){
    u.name=base(u.id);u.max=maxHP[u.name]
    const p=cell(s,u.k)
    Object.assign(p,{square:u.k,lift:0,a:1,action:'idle',clock:reduced?0:t+u.k*80})
    at[u.id]=p
    if(entry)continue
    const caster=u.id===cue.cast?.id,m=cue.steps.find(m=>m.id===u.id)
    const hits=cue.hits.filter(h=>h.target===u.id&&(reduced||h.time<=t))
    const hit=hits.at(-1)
    u.recent=hits.filter(h=>h.loss>0&&(reduced||t<h.time+479))
    if(hit)u.hp=hit.hp
    if(reduced){
      if(!u.spectator){
        const final=cue.final[u.id]
        if(final){Object.assign(p,cell(s,final.k));p.square=final.k;u.hp=final.hp;u.aegis=final.aegis}
        else p.a=u.hp=0
      }
      continue
    }
    if(caster){p.action='attack';p.clock=max(0,t-lead[s.id])}
    const shot=cue.hits.find(h=>h.id===u.id&&!h.spirit&&!h.war)
    if(shot&&!caster){
      p.action='attack'
      p.clock=max(0,t-shot.time+({robin:726,blackbeard:664,werewolf:355,ares:477}[u.name]||450))
    }
    if(s.id==='hercules'&&caster&&shot){
      p.x+=R(13*pulse(t,468,938)*(u.foe?-1:1))
    }
    if(m){
      const end=cell(s,m.to),kind=base(m.source)
      const [a,b]=kind==='hercules'?[811,1201]:kind==='tin'&&s.id==='athena'?[886,1345]:[398,1150]
      const q=ramp(t,a,b),arc=sin(PI*q),ease=m.clash?.25*arc:smooth(q,0,1)
      if(kind==='heimdall'){
        if(!m.clash){
          if(q>.5)Object.assign(p,end)
          p.a=1-smooth(q,.06,.38)+smooth(q,.62,.93)
          p.tint=q>0&&q<1?'#92faffaa':''
        }
      }else{
        p.x=R(mix(p.x,end.x,ease));p.y=R(mix(p.y,end.y,ease))
        if(kind==='hermes')p.lift=R((m.clash?13:41)*arc)
        else if(m.phase==='step'&&q>0&&q<1){p.action='walk';p.clock=q*850}
        if(kind==='hercules')p.lift=R(8*arc)
      }
      if(!m.clash&&q===1)p.square=m.to
    }
    if(cue.collision)ricochet(s,v,p,u,cue.collision)
    if(hit&&hit.loss){
      const dt=t-hit.time
      if(!hit.hp){p.action='defeat';p.clock=dt*2;p.a=1-smooth(dt,346,530)}
      else if(dt<422){p.action='damage';p.clock=dt+68}
    }
    u.aegis=cue.relay?.target===u.id&&t>=1590?cue.relay.amount:u.aegis
  }
  return {units,at,entry,cue}
}
export async function createScene(canvas){
  const c=canvas.getContext('2d',{alpha:false})
  c.imageSmoothingEnabled=false
  const maps=await load()
  return function render(s,view=s.phase==='summon'?null:record(s.id,s.trial)){
    const {time:t,reduced}=s,{units,at,entry,cue}=frame(s,view)
    maps[+s.day].base(c,reduced?0:t)
    if(entry){
      placement(c,s,t/1160)
      if(!s.undo)entrance(c,s,at[s.id].x,at[s.id].y)
    }else below(c,s,cue,at)
    for(const u of [...units].sort((a,b)=>at[a.id].lift-at[b.id].lift||at[a.id].y-at[b.id].y)){
      if(entry&&u.id===s.id)continue
      const p=at[u.id]
      alpha(c,p.a,()=>{
        shadow(c,p.x,p.y,1-p.lift/80)
        drawCel(c,pose(u.name,p.action,p.clock,p.tint),p.x,p.y-p.lift,u.foe)
      })
    }
    if(!entry)above(c,s,cue,at)
    for(const u of units){
      const p=at[u.id],x=p.x,y=p.y-p.lift
      if(entry&&u.id===s.id&&!reduced&&t<948)continue
      if(p.a>.6&&u.hp>0){
        bar(c,u,x-(p.barOffset||0),y)
        if(u.aegis)ward(c,x-22,y-18,u.aegis)
      }
      if(u.recent?.length){
        const n=u.recent.reduce((v,h)=>v+h.loss,0)
        const age=t-u.recent.at(-1).time
        damage(c,max(14,min(405,x+21*(p.noticeSide||1))),y-25-(reduced?0:R(5*sin(PI*ramp(age,0,290)))),n)
      }
    }
    return {units,at,cue}
  }
}
