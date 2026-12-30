import {R,F,min,max,sin,cos,PI,stamp,rect,line,path,poly,oval,alpha,ramp,smooth,layer} from './pixels.js'
import {vertex,foot,shadow,tile,pose,drawCel,fragments,glint,arc,load} from './field.js'
import {fixture,length} from './events.js'
import {entrance,hammer} from './entrances.js'
import {monkeyGround,monkeyArmy,swingStart} from './monkey.js'

const ice='#7cdeff',violet='#d177ff',lime='#b0ff66',ivory='#fff6ba',gold='#ffc153'
const tween=(a,b,t)=>a+(b-a)*t
const durationOfMove=560,release=658
const scratch=layer(112,96)
function statue(c,u,f){
  const body=pose(u.name),marble=pose(u.name,'idle',0,'rock')
  if(f===0||f===1){drawCel(c,f?marble:body,u.x,u.y,u.foe);return}
  scratch.clearRect(0,0,112,96)
  scratch.drawImage(body,0,0)
  for(let x=14;x<=98;x+=2){
    const edge=R(14+94*f+sin(x*.56)*4+cos(x*1.7)*2)
    scratch.drawImage(marble,x,0,2,edge,x,0,2,edge)
    scratch.globalCompositeOperation='source-atop'
    rect(scratch,'#f0ffb4',x,edge-2,2,3)
    rect(scratch,'#7ede6f',x,edge+1,2,2)
    scratch.globalCompositeOperation='source-over'
  }
  drawCel(c,scratch.canvas,u.x,u.y,u.foe)
}
function cover(c,day,cell){
  const {x,y}=foot(day,...cell)
  shadow(c,x,y)
  poly(c,'#272138',[x-16,y,x-16,y-33,x-8,y-40,x+7,y-35,x+13,y-36,x+16,y-29,x+16,y])
  rect(c,'#686074',x-13,y-30,25,28)
  poly(c,'#b9997d',[x-14,y-31,x-8,y-38,x+10,y-33,x+14,y-28,x-7,y-28])
  rect(c,'#373146',x+6,y-29,7,27)
  for(let i=0;i<4;i++)rect(c,'#a99c92',x-13+i*5,y-25,2,20)
  path(c,'#463454',[x-6,y-36,x-1,y-31,x-3,y-29,x,y-23],2)
}
function gaze(c,s,view,at){
  const t=s.time
  if(s.phase!=='cast'||s.reduced||t<219||t>890)return
  const a=at(view.caster),b=view.cover?foot(s.day,...view.cover):at(view.statues[0])
  const x=a.x+6,y=a.y-38,X=b.x-(view.cover?14:5),Y=b.y-(view.cover?27:38)
  const power=sin(PI*ramp(t,266,854)),stop=smooth(t,403,600)
  alpha(c,power,()=>{
    const u=tween(x,X,stop),v=tween(y,Y,stop)
    poly(c,'#b9ff563f',[x,y-2,u,v-8,u,v+8,x,y+2])
    for(let i of [-2,2])line(c,'#86e576',x,y+i*.6,u,v+i,2)
    line(c,'#ffffae',x,y,u,v)
    glint(c,x,y,7,lime)
    glint(c,u,v,10,lime)
    if(s.trial==='mirror')glint(c,X,Y,9,lime)
    rect(c,'#8ed75b8a',x,a.y-1,u-x,2)
  })
}
function traceHammer(c,s,view,at){
  const t=s.time,next=s.phase==='next'
  const p=foot(s.day,...view.hammer),start=foot(s.day,view.caster.x,view.caster.y)
  const finish=at(view.caster)
  if(view.dispel){
    const q=smooth(t,0,570)
    alpha(c,1-q,()=>hammer(c,p.x-18,p.y-6,PI))
    fragments(c,p.x-18,p.y,ramp(t,0,600),ice)
    return
  }
  const a=next?{x:p.x-18,y:p.y-6}:{x:start.x+34,y:start.y-31}
  const b=next?{x:finish.x+16,y:finish.y-47}:{x:p.x-18,y:p.y-6}
  const f=next?ramp(t,600,1210):ramp(t,release,1090)
  const point=q=>[tween(a.x,b.x,q),tween(a.y,b.y,q)-(next?4:8)*sin(q*PI)]
  if((!next&&f<=0)||(next&&f>=1))return
  if((f===0&&next)||(f===1&&!next)){
    oval(c,'#1a132a',p.x-18,p.y,12,3)
    tile(c,s.day,...view.hammer,ice)
    hammer(c,p.x-18,p.y-6,PI)
    glint(c,p.x-22,p.y-10,4,ice)
    if(!next&&!s.reduced)fragments(c,p.x-18,p.y,ramp(t,1070,1550),ice)
    return
  }
  const [x,y]=point(f)
  for(let j=6;j>=1;j--){
    const prev=point(max(0,f-j*.038)),u=point(max(0,f-(j-1)*.038))
    alpha(c,1-j*.14,()=>line(c,j>2?'#4fa3df':'#befbff',...prev,...u,6-j*.7))
  }
  const last=point(max(0,f-.27))
  arc(c,...last,x,y,F(t/57),ice,2)
  oval(c,'#1e1a3499',x,tween(next?p.y:start.y,next?finish.y:p.y,f),9,2)
  hammer(c,x,y,PI*(next?1+5*f:.5+4.5*f),.82+.18*sin(PI*f))
}
function coils(c,s,view){
  const {x,y}=foot(s.day,...view.trap)
  const t=s.time,next=s.phase==='next'
  const power=next?1:smooth(t,425,785)
  const exit=next?1-smooth(t,s.trial==='enter'?690:1070,s.trial==='enter'?935:1380):1
  if(!power||!exit)return
  alpha(c,power*exit,()=>{
    // Copper mounting studs leave the trap footprint legible on both banks.
    const [col,row]=view.trap
    for(const dx of [.12,.88])for(const dy of [.13,.9]){
      const [a,b]=vertex(s.day,col+dx,row+dy)
      rect(c,'#341d3c',a-3,b-2,7,5)
      rect(c,'#bc7755',a-2,b-2,5,3)
      rect(c,'#ffdd8c',a-2,b-2,3)
      rect(c,'#f7bbff',a,b,2,2)
    }
    for(const sign of [-1,1]){
      const u=x+sign*17,v=y-6
      oval(c,'#26162f',u,v,6,3)
      rect(c,'#543653',u-3,v-14,7,14)
      for(let i=0;i<4;i++){
        rect(c,'#bf7655',u-4,v-i*3-2,9)
        rect(c,'#ffcd75',u-3,v-i*3-2,4)
      }
      oval(c,'#d683ff',u,v-14,5,2)
      rect(c,'#fffadf',u-3,v-15,6)
    }
    const q=F(t/95)
    arc(c,x-16,y-20,x+16,y-20,q,violet,2)
    arc(c,x+4,y-20,x+10+R(5*sin(q)),y-26,q+19,'#9851bd',1)
    path(c,'#ffe2a7',[x+1,y-15,x-4,y-8,x+2,y-8,x-1,y-3],2)
    if(!next&&t<835){
      const start=foot(s.day,view.caster.x,view.caster.y)
      arc(c,start.x+20,start.y-32,x+(x>start.x?-17:17),y-20,q+78,violet)
    }
  })
}
function discharge(c,s,view){
  if(!view.hits.length||s.reduced)return
  const t=ramp(s.time,670,1250)
  if(t===0||t===1)return
  const {x,y}=foot(s.day,...view.trap),tick=F(t*10)
  alpha(c,1-smooth(t,.38,1),()=>{
    for(let i=0;i<4;i++){
      const u=x+(i%2?17:-17)
      arc(c,u,y-5,x+sin(13*i+tick)*16,y-48-7*sin(4*i),tick+i*13,violet,3)
    }
    glint(c,x,y-20,15*(1-t),violet)
    fragments(c,x,y,t,'#fae8ff',10,19)
  })
}
function bar(c,u,x,y){
  const w=R(32/u.hp)
  const left=x-R(w*u.hp/2)
  rect(c,'#181225',left-1,y+2,w*u.hp+2,6)
  for(let i=0;i<u.hp;i++){
    const empty=i>=u.hp-u.loss
    rect(c,empty?'#5e4851':u.foe?'#f35349':'#3cc8e4',left+i*w,y+3,w-1,4)
    if(!empty)rect(c,u.foe?'#ffbe86':'#9ffcff',left+i*w,y+3,w-1)
  }
}
function damage(c,x,y,n){
  rect(c,'#2d1323',x-11,y-8,23,17)
  rect(c,'#aa3631',x-10,y-7,21,15)
  rect(c,ivory,x-7,y,6,2)
  stamp(c,{x:ivory},n===2?['xxx','..x','xxx','x..','xxx']:['xxx','..x','xxx','..x','xxx'],x+1,y-5,2)
}
function getPose(s,view,u,i){
  const {phase,id,time:t}=s
  if(s.reduced&&phase==='summon')return pose(u.name)
  const hit=view.hits.find(h=>h.unit===u&&t>=h.at)
  if(hit&&!s.reduced)return pose(u.name,'damage',t-hit.at+75)
  if(u===view.move?.unit&&t<durationOfMove)return pose(u.name,'walk',t*1.48,u.name==='thor'?'empty':'')
  if(u===view.caster&&phase!=='summon'){
    if(id==='thor'){
      if(phase==='cast'&&!s.reduced)return pose(id,'attack',t,t<release?'':'empty')
      return pose(id,'idle',0,phase==='next'&&t>=1210?'':'empty')
    }
    if(phase==='cast'&&!s.reduced){
      if(id==='wukong'){
        const staff=view.hits.some(hit=>hit.kind==='staff')
        return pose(id,'attack',staff?max(0,t-swingStart):max(0,min(285,t-428,1200-t)))
      }
      if(id==='medusa'&&s.trial==='cover')return pose(id,'attack',min(402,t,max(0,890-t)))
      return pose(id,'attack',t)
    }
  }
  return pose(u.name,'idle',s.reduced?0:t+i*131)
}
export async function createScene(canvas){
  const c=canvas.getContext('2d',{alpha:false})
  c.imageSmoothingEnabled=false
  const maps=await load()
  return function render(s,view=fixture(s)){
    const {id,phase,day,time:t}=s,entry=phase==='summon',field=maps[+day]
    const f=t/length(s)
    const points=new Map()
    for(const u of view.units){
      const p=foot(day,u.x,u.y)
      if(u===view.move?.unit){
        const dest=foot(day,...view.move.to),v=smooth(t,50,durationOfMove)
        p.x=R(tween(p.x,dest.x,v));p.y=R(tween(p.y,dest.y,v))
      }
      if(view.blocked?.includes(u)){
        const dest=foot(day,...view.trap),v=.26*sin(PI*ramp(t,80,615))
        p.x=R(tween(p.x,dest.x,v));p.y=R(tween(p.y,dest.y,v))
      }
      points.set(u,p)
    }
    const at=u=>points.get(u)
    field.base(c,s.reduced?0:t)
    const monkey=id==='wukong'&&phase==='cast'&&!s.reduced&&view.hits.length>0
    if(monkey)monkeyGround(c,s,view,at,field)
    let foreground
    if(entry&&(s.undo||f>=.86)){
      // Six quiet targets, plus a brighter rim under the selected home.
      for(let j=0;j<7;j++){
        if(!s.undo&&j===s.home)continue
        tile(c,day,0,j,'#6fe1f1a8','#1b92c329')
        const {x,y}=foot(day,0,j)
        path(c,'#0b3447',[x-17,y-21,x-13,y-17,x-17,y-13],3)
        path(c,'#8de7f5',[x-17,y-21,x-13,y-17,x-17,y-13],2)
      }
    }
    if(entry&&!s.undo){
      const {x,y}=at(view.caster)
      tile(c,day,0,s.home,gold,'#ffc94222')
      foreground=entrance(c,s,x,y,f,field)
    }else{
      if(view.cover)cover(c,day,view.cover)
      if(view.trap)coils(c,s,view)
    }
    function paintArmy(){
      const order=[...view.units].sort((a,b)=>at(a).y-at(b).y)
      for(const [i,u] of order.entries()){
        if(u===view.caster&&entry)continue
        const {x,y}=at(u)
        shadow(c,x,y)
        if(view.statues.includes(u)){
          const stone=phase==='thaw'?1-smooth(t,0,570):smooth(t,586,1080)
          statue(c,{...u,x,y},stone)
          if(!s.reduced)fragments(c,x,y,phase==='thaw'?f:ramp(t,603,1330),'#c9cfba',9,15)
        }else drawCel(c,getPose(s,view,u,i),x,y,u.foe)
      }
    }
    paintArmy()
    foreground?.()
    if(!entry){
      if(id==='medusa')gaze(c,s,view,at)
      if(id==='thor')traceHammer(c,s,view,at)
      if(id==='tesla')discharge(c,s,view)
      if(monkey)monkeyArmy(c,s,view,at)
    }
    for(const u of view.units){
      if(entry&&u===view.caster&&f<.82)continue
      const {x,y}=at(u)
      bar(c,u,x,y)
    }
    for(const h of view.hits){
      if(t<h.at)continue
      const {x,y}=at(h.unit)
      const q=ramp(t,h.at,h.at+295)
      if(!s.reduced&&!monkey)glint(c,x-6,y-24,16*(1-q),id==='thor'?ice:id==='tesla'?violet:gold)
      damage(c,x+(id==='thor'?20:30),y-30-R(5*sin(q*PI)),h.amount)
    }
    return view
  }
}
