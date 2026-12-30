import {R,F,min,max,sin,PI,stamp,rect,path,poly,alpha,ramp,smooth} from './pixels.js'
import {foot,shadow,tile,pose,drawCel,glint,load} from './field.js'
import {fixture,length,timing,atCell} from './events.js'
import {mix,sun,gold,jade} from './sky.js'
import {summon} from './arrivals.js'
import {backdrop,foreground,preload} from './signatures.js'

function bar(c,u,x,y){
  const w=R(32/u.max),left=x-R(w*u.max/2)
  rect(c,'#181225',left-1,y+2,w*u.max+2,6)
  for(let i=0;i<u.max;i++){
    const empty=i>=u.hp
    rect(c,empty?'#5e4851':u.foe?'#f35349':'#3cc8e4',left+i*w,y+3,w-1,4)
    if(!empty)rect(c,u.foe?'#ffbe86':'#9ffcff',left+i*w,y+3,w-1)
  }
}
function shield(c,x,y){
  poly(c,'#16273b',[x-8,y-8,x+8,y-8,x+7,y+2,x,y+9,x-7,y+2])
  poly(c,'#93e6ff',[x-6,y-6,x+6,y-6,x+5,y+1,x,y+6,x-5,y+1])
  poly(c,'#4886af',[x-4,y-4,x+4,y-4,x+3,y,x,y+3,x-3,y])
  rect(c,'#ddffff',x,y-4,1,7)
}
const digits=[['xxx','x.x','x.x','x.x','xxx'],['.x.','xx.','.x.','.x.','xxx'],['xxx','..x','xxx','x..','xxx'],['xxx','..x','xxx','..x','xxx']]
function damage(c,x,y,n,heal=false){
  rect(c,'#2d1323',x-11,y-8,23,17)
  rect(c,heal?'#127762':n===0?'#2c6da0':'#aa3631',x-10,y-7,21,15)
  if(n>0)rect(c,sun,x-7,y,6,2)
  if(heal)rect(c,sun,x-5,y-2,2,6)
  stamp(c,{x:sun},digits[n],x+(n?1:-3),y-5,2)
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
  const hit=v.hits.find(h=>h.unit===u&&t>=h.at&&h.loss)
  const saved=v.saved.includes(u)
  const moved=v.steps.find(m=>m.unit===u&&!m.clash)
  let action='idle',at=s.reduced?0:t+u.x*97,tint='',a=1
  if(!s.reduced){
    if(moved&&t<550){action='walk';at=t*1.36}
    if(s.id==='ra'&&v.hits.some(h=>h.from===u)){action='attack';at=t*1.25}
    if(s.id==='odin'&&s.phase==='next'&&v.hits.some(h=>h.from===u&&h.phase==='hit')){action='attack';at=t*1.35}
    if(u===v.caster&&s.phase==='cast'&&(s.id!=='ra'||v.saved.length)){
      action='attack'
      at=max(0,t-(s.id==='ra'?688:0))
    }
    if(hit){
      const q=t-hit.at
      if(hit.hp===0){
        action='defeat';at=q*1.83
        if(saved){
          at=min(681,at)*(1-smooth(t,1170,timing.save))
          tint=q<433?'':'#ffdd727f'
          if(t>=timing.save){action='idle';at=0;tint=t<1590?'#ffe79892':''}
        }else a=1-smooth(q,526,810)
      }else{action='damage';at=q+75}
    }
  }else if(!u.hp)a=0
  alpha(c,a,()=>{
    shadow(c,x,y)
    drawCel(c,pose(u.name,action,at,tint),x,y,u.foe)
  })
  if(!u.hp&&!saved&&a<.25){
    stamp(c,{s:'#fff2c9',k:'#341f34',r:'#ab4540'},[
      '..kkkkk..','.krrrrrk.','krsrrrsrk','krrsrsrrk','krrrsrrrk','krrsrsrrk','krsrrrsrk','.krrrrrk.','..kkkkk..'
    ],x-9,y-18,2)
  }
}
function status(c,u,p,s,v){
  const t=s.time
  const {x,y}=p
  bar(c,u,x,y)
  if(u.shield&&t>=300&&(!v.hits.some(h=>h.unit===u&&h.at<=t)||s.id==='reaper'&&u.hp>0))shield(c,x-17,y-17)
  const hit=v.hits.find(h=>h.unit===u&&t>=h.at)
  const revived=v.saved.includes(u)&&t>=timing.save
  const heal=t>=305&&u.protected>u.start&&!hit
  if(!hit&&!revived&&!heal)return
  const q=ramp(t,revived?timing.save:heal?305:hit.at,(revived?timing.save:heal?305:hit.at)+300)
  if(!s.reduced&&hit&&hit.loss&&!revived)glint(c,x-6,y-24,13*(1-q),s.id==='zeus'?'#80c7ff':s.id==='reaper'?jade:gold)
  const n=revived?u.final:heal?u.protected-u.start:hit.loss
  damage(c,min(406,x+22),y-30-R(4*sin(q*PI)),n,revived||heal)
}
export async function createScene(canvas){
  const c=canvas.getContext('2d',{alpha:false})
  c.imageSmoothingEnabled=false
  const [maps]=await Promise.all([load(),preload()])
  return function render(s,v=fixture(s)){
    const {phase,day,time:t}=s,entry=phase==='summon',field=maps[+day]
    const f=t/length(s)
    const points=new Map()
    for(const u of v.units){
      const p=foot(day,u.x,u.y),move=v.steps.find(m=>m.unit===u&&!m.clash)
      if(move){
        const dest=foot(day,...atCell(move.to)),q=smooth(t,53,550)
        p.x=R(mix(p.x,dest.x,q));p.y=R(mix(p.y,dest.y,q))
      }
      points.set(u,p)
    }
    const at=u=>points.get(u)
    field.base(c,s.reduced?0:t)
    if(entry){
      placement(c,s,f)
      if(!s.undo){
        const {x,y}=at(v.caster)
        summon(c,s,field,x,y,f)
      }
    }else backdrop(c,s,v,at,field)
    for(const u of [...v.units].sort((a,b)=>at(a).y-at(b).y)){
      if(u===v.caster&&entry)continue
      paint(c,u,at(u),s,v)
    }
    if(!entry&&!s.reduced)foreground(c,s,v,at)
    for(const u of v.units){
      if(entry&&u===v.caster&&f<.82)continue
      status(c,u,at(u),s,v)
    }
    return v
  }
}
