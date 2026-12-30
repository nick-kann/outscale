import {R,min,max,sin,PI,stamp,rect,path,alpha,ramp,smooth} from './pixels.js'
import {foot,shadow,tile,pose,drawCel,glint,load} from './field.js'
import {fixture,length,timing,atCell} from './events.js'
import {mix,sun,gold} from './detail.js'
import {summon} from './arrivals.js'
import {backdrop,foreground,returning,ward} from './signatures.js'
function bar(c,u,x,y){
  const w=R(32/u.max),left=x-R(w*u.max/2)
  rect(c,'#181225',left-1,y+2,w*u.max+2,6)
  for(let i=0;i<u.max;i++){
    const empty=i>=u.hp
    rect(c,empty?'#5e4851':u.foe?'#f35349':'#3cc8e4',left+i*w,y+3,w-1,4)
    if(!empty)rect(c,u.foe?'#ffbe86':'#9ffcff',left+i*w,y+3,w-1)
  }
}
const digits=[['xxx','x.x','x.x','x.x','xxx'],['.x.','xx.','.x.','.x.','xxx'],['xxx','..x','xxx','x..','xxx'],['xxx','..x','xxx','..x','xxx']]
function damage(c,x,y,n){
  rect(c,'#2d1323',x-11,y-8,23,17)
  rect(c,'#aa3631',x-10,y-7,21,15)
  rect(c,sun,x-7,y,6,2)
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
function paint(c,u,p,s,v){
  const t=s.time
  const {x,y}=p
  if(v.returned===u&&t<timing.return)return returning(c,s,u,x,y)
  const hit=v.hits.find(h=>h.unit===u&&t>=h.at&&h.loss)
  const movement=v.steps.find(m=>m.unit===u&&m.phase==='step'&&t>=m.start&&t<m.end)
  let action='idle',at=s.reduced?0:t+u.x*97,tint='',a=1
  if(!s.reduced){
    if(movement){action='walk';at=(t-movement.start)*1.65}
    const shot=v.hits.find(h=>h.from===u)
    if(shot){action='attack';at=max(0,(t-shot.at+574)*1.22)}
    if(u===v.caster&&s.phase==='cast'&&s.id!=='hades'){
      action='attack'
      at=s.id==='athena'?t*1.28:t
    }
    if(hit){
      const q=t-hit.at
      if(!hit.hp){action='defeat';at=q*1.9;a=1-smooth(q,375,595)}
      else{action='damage';at=q+75}
    }
    if(u===v.guard&&s.id==='athena'&&u.armor&&t<810&&s.phase==='cast')tint='#ffdc7045'
    if(u===v.returned&&t<1700)tint='#ffe06f60'
  }else if(!u.hp)a=0
  alpha(c,a,()=>{
    shadow(c,x,y)
    drawCel(c,pose(u.name,action,at,tint),x,y,u.foe)
  })
}
function status(c,u,p,s,v){
  const {x,y}=p,t=s.time
  if(v.returned===u&&t<timing.return)return
  if(u.hp)bar(c,u,x,y)
  if(u.armor)ward(c,x,y,u.armor)
  const hit=v.hits.find(h=>h.unit===u&&t>=h.at)
  if(!hit||!hit.loss||t>hit.at+500)return
  const q=ramp(t,hit.at,hit.at+300)
  if(!s.reduced)glint(c,x-6,y-24,12*(1-q),gold)
  damage(c,min(406,x+22),y-30-R(4*sin(q*PI)),hit.loss)
}
export async function createScene(canvas){
  const c=canvas.getContext('2d',{alpha:false})
  c.imageSmoothingEnabled=false
  const maps=await load()
  return function render(s,v=fixture(s)){
    const {phase,day,time:t}=s,entry=phase==='summon',field=maps[+day]
    const f=t/length(s)
    const points=new Map()
    for(const u of v.units){
      const p=foot(day,u.x,u.y)
      for(const m of v.steps)if(m.unit===u&&!m.clash&&t>m.start){
        const dest=foot(day,...atCell(m.to)),q=smooth(t,m.start,m.end)
        p.x=R(mix(p.x,dest.x,q));p.y=R(mix(p.y,dest.y,q))
      }
      points.set(u,p)
    }
    const at=u=>points.get(u)
    field.base(c,s.reduced?0:t)
    if(entry)placement(c,s,f)
    else backdrop(c,s,v,at)
    for(const u of [...v.units].sort((a,b)=>at(a).y-at(b).y)){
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
