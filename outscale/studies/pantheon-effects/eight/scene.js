import {R,min,max,sin,PI,stamp,rect,path,alpha,ramp,smooth} from './pixels.js'
import {foot,shadow,tile,pose,drawCel,glint,load} from './field.js'
import {fixture,length,impact,aid,atCell} from './events.js'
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
const digits=[['xxx','x.x','x.x','x.x','xxx'],['.x.','xx.','.x.','.x.','xxx'],['xxx','..x','xxx','x..','xxx'],['xxx','..x','xxx','..x','xxx'],[],['xxx','x..','xxx','..x','xxx']]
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
const contact={leonidas:458,robin:574,nightingale:401,cerberus:443,cyclops:831,midas:662}
function paint(c,u,{x,y},s,v){
  const {time:t,id,reduced}=s
  const caster=u===v.caster
  const hit=v.hits.find(e=>e.unit===u&&e.loss&&t>=e.at)
  const shot=v.hits.find(e=>e.from===u)
  const step=v.steps.find(m=>m.unit===u&&t>=m.start&&t<m.end)
  let action='idle',clock=reduced?0:t+u.x*106,tint='',a=1,split=false
  if(!reduced&&s.phase==='cast'){
    if(caster&&contact[id]){
      action='attack'
      clock={leonidas:shot?max(0,t-375):min(t,351)*(1-smooth(t,1010,1300)),robin:t,
        nightingale:t,cerberus:max(0,t-640),cyclops:t,midas:t}[id]
      // Cel 17 has an empty 4-pixel seam separating the boulder and hands.
      if(id==='cyclops'&&t>=828&&t<1485){clock=850;split=true}
    }
    if(!caster&&(shot||v.fooled===u)){
      action='attack'
      clock=max(0,t-(impact[id]-(contact[u.name]||501)))
    }
    if(v.target===u&&id==='midas'&&!v.hits.length&&t>636&&t<1302)tint=t<756?'#ffec75d3':'#f6bc3998'
    if(caster&&id==='cheshire'&&t<1110)a=1-.84*smooth(t,230,491)*(1-smooth(t,788,1020))
    if(step){action='walk';clock=(t-step.start)*1.66}
    if(hit){
      const d=t-hit.at
      if(!hit.hp){action='defeat';clock=d*1.7;a=1-smooth(d,516,779)}
      else if(!step){action='damage';clock=d+75}
    }
  }else if(!u.hp)a=0
  alpha(c,a,()=>{
    shadow(c,x,y)
    if(split){
      c.save()
      c.beginPath();c.rect(x-40,y-47,80,48);c.clip()
    }
    drawCel(c,pose(u.name,action,clock,tint),x,y,u.foe)
    if(split)c.restore()
  })
}
function status(c,u,p,s,v){
  const {x,y}=p,t=s.time
  if(u.hp)bar(c,u,x,y)
  const hit=v.hits.find(e=>e.unit===u&&t>=e.at)
  const heal=u.protected-u.start
  if(hit&&hit.loss&&(s.reduced||t<hit.at+552)){
    const q=s.reduced?1:ramp(t,hit.at,hit.at+255)
    glint(c,x-5,y-19,9*(1-q))
    damage(c,min(406,x+21),y-31-R(3*sin(q*PI)),hit.loss)
  }else if(heal>0&&t>=aid[s.id]&&!hit&&(s.reduced||t<aid[s.id]+486)){
    damage(c,x+20,y-34,heal,true)
  }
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
      for(const m of v.steps)if(m.unit===u&&t>m.start){
        const goal=foot(day,...atCell(m.to)),a=ramp(t,m.start,m.end)
        const q=m.clash?.3*sin(PI*a):smooth(a,0,1)
        p.x=R(mix(p.x,goal.x,q));p.y=R(mix(p.y,goal.y,q))
      }
      points.set(u,p)
    }
    const at=u=>points.get(u)
    maps[+day].base(c,s.reduced?0:t)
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
