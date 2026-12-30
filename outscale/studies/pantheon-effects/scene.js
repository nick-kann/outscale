import {R,F,sin,PI,rect,path,stamp,smooth,ramp} from './pixels.js'
import {tile,arena} from './arena.js'
import {cel,ground,entrance,lotus,dawn,lightField,unweave,duration} from './effects.js'
import {lineup,sample} from './events.js'
import {glint,warning,stoneHand,cracks,debris} from './palm.js'

const digits={1:['.x.','xx.','.x.','.x.','xxx'],2:['xxx','..x','xxx','x..','xxx'],3:['xxx','..x','xxx','..x','xxx']}
function tag(c,x,y,value,hit){
  const color=hit?'#ff9275':'#ffdb64'
  rect(c,'#1b101f',x-16,y-10,32,20)
  rect(c,color,x-15,y-9,30,18)
  rect(c,hit?'#731c2e':'#432139',x-13,y-7,26,14)
  rect(c,'#fff4ce',x-9,y-1,7,3)
  stamp(c,{x:'#fff4ce'},digits[value],x+2,y-5,2)
}
function hpBar(c,u){
  const {x,y,enemy,hp,loss}=u,w=hp>6?6:hp>4?8:10
  const X=R(x-hp*w/2)
  rect(c,'#120e22',X-2,y+2,w*hp+3,8)
  for(let i=0;i<hp;i++){
    const empty=i>=hp-loss
    rect(c,empty?'#5f3647':enemy?'#e74447':'#1aaec2',X+i*w,y+4,w-1,4)
    rect(c,empty?'#814556':enemy?'#ff9480':'#80ffff',X+i*w,y+4,w-1,2)
  }
}
function focus(c,x,y,k){
  for(const i of [-1,1])for(const j of [-1,1]){
    const X=x+i*33,Y=y-17+j*24
    path(c,k,[X-i*11,Y,X,Y,X,Y-j*9],2)
  }
}
function miss(c,x,y,t){
  const p=smooth(t,810,1220)
  if(p>0&&p<1){
    const u=x+183-220*p
    rect(c,'#ff9a3677',u,y-29,33,3)
    rect(c,'#fff1a9',u,y-30,13,3)
    rect(c,'#fff',u,y-29,6,3)
  }
  if(t>=1160&&t<1650){
    rect(c,'#170f24',x-27,y-51,54,23)
    const font=[['x...x','xx.xx','x.x.x','x...x','x...x'],['xxx','.x.','.x.','.x.','xxx'],['xxx','x..','xxx','..x','xxx']]
    ;[0,1,2,2].forEach((n,i)=>stamp(c,{x:'#fff3bf'},font[n],x+[-24,-6,6,18][i],y-47,3))
  }
}
export function skyState(clip,t,interrupted){
  if(clip==='cancel'&&interrupted)return {...interrupted,breakup:t/duration.cancel}
  return {
    cast:clip==='cast'?t/duration.cast:1,
    down:clip==='resolve'?ramp(t,295,1320)*.5+.5*ramp(t,295,1320)**4:0,
    breakup:clip==='cancel'?t/duration.cancel:0,
    after:clip==='resolve'?ramp(t,1320,2380):0
  }
}
export async function loadFrames(){
  const frames={}
  await Promise.all(lineup.map(async ([id])=>{
    const image=new Image()
    image.src='assets/'+id+'.png'
    await image.decode()
    frames[id]={image}
  }))
  return id=>frames[id]
}
export function createScene(canvas,frameFor){
  const ctx=canvas.getContext('2d',{alpha:false})
  ctx.imageSmoothingEnabled=false
  const maps=[arena(false),arena(true)]
  return function render(state,view=sample(state)){
    const {clip,time:t,day,reduced,trial}=state
    const {event,contact}=view
    const sky=skyState(clip,t,state.interrupted)
    const p=t/duration[clip]
    const c=ctx
    const shake=(!reduced&&contact)?([5,-4,2,-2,1][F((t-1320)/43)]||0):0
    c.save()
    c.translate(0,shake)
    rect(c,'#0f0a1b',0,-8,576,592)
    c.drawImage(maps[+day],0,0)
    if(shake)c.drawImage(maps[+day],0,shake>0?0:575,576,1,0,shake>0?-shake:576,576,Math.abs(shake))
    const units=view.units.map(u=>{
      const {x,y}=tile(u.col,u.row)
      const step=u.moving&&!reduced&&t<450?-R(72*smooth(t,30,450)):0
      return {...u,x:x+step,y,frame:frameFor(u.id,t),facing:u.enemy?-1:1}
    }).sort((a,b)=>a.y-b.y)
    const subject=units.find(u=>u.summon)
    if(subject&&clip==='lotus'&&!reduced){
      lightField(c,smooth(p,.06,.4)*(1-smooth(p,.59,.98)),subject.x,p*1060)
      dawn(c,subject,p)
    }
    const armed=['cast','cancel','resolve'].includes(clip)
    if(armed)warning(c,sky,day)
    if(clip==='cast'&&p<.38&&!reduced){
      const {x,y}=units.find(u=>u.id==='buddha')
      glint(c,x+17,y-43,13*sin(PI*ramp(p,0,.38)))
    }
    if(subject)focus(c,subject.x,subject.y,'#ffdc75')
    if(contact&&!reduced)cracks(c,sky.after,day)
    if(event?.phase==='attacks'||event?.phase==='movement'){
      const {x,y}=tile(3,3)
      if(trial==='shot')miss(c,x,y,t)
      if(trial==='area'&&t<1430){
        rect(c,'#ff866834',x-34,y-42,68,51)
        focus(c,x,y,'#ff8668')
        tag(c,x,y-29,2,true)
      }
    }
    for(const u of units){
      const {frame,x,y,facing,id}=u
      if(u.summon&&!reduced){
        if(id==='buddha')lotus(c,u,p)
        else entrance(c,u,p,day)
      }else if(event&&id==='invisible'&&!reduced){
        unweave(c,u,event.phase==='reveal'?1-ramp(t,80,805):ramp(t,1830,2520))
      }else{
        ground(c,x,y,1,x<288?-1:1)
        cel(c,frame,x,y,facing)
      }
    }
    for(const u of units){
      if(u.summon&&p<.77&&!reduced)continue
      if(event&&u.id==='invisible'&&t>=80&&t<2300&&!reduced)continue
      hpBar(c,u)
    }
    if(armed&&!reduced){
      stoneHand(c,sky,day)
      if(contact)debris(c,sky.after,day)
    }
    for(const u of units){
      if(u.expected)tag(c,u.x,u.y-83,u.expected,false)
      else if(u.loss){
        const rise=contact&&!reduced?R(9*sin(PI*ramp(t,1320,1690))):0
        tag(c,u.x,u.y-83-rise,u.loss,true)
      }
    }
    c.restore()
    return view
  }
}
