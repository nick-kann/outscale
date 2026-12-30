// Monkey Army. The skyline forms during anticipation. Its light moves down
// onto the actual hit lanes as the three strokes connect.
import {R,F,min,max,sin,cos,PI,alpha,rect,line,path,poly,oval,ramp,smooth,layer,random} from './pixels.js'
import {pose,drawCel,glint,vertex} from './field.js'

const dusk='#28152c',brick='#8e3028',vermilion='#df4820',saffron='#ff982e',
      gold='#ffd358',light='#fff8be'
// Frame 18 is the first level staff. Start it 50 ms before contact.
export const swingStart=883-353-50
const mix=(a,b,f)=>a+(b-a)*f
const arcPulse=(t,a,b,c,d)=>smooth(t,a,b)*(1-smooth(t,c,d))

// Half of the Monkey King's brow, painted at two-screen-pixel resolution.
// The ends of the face follow the torn outlines of the clouds.
function brow(c,lit){
  const p=(ink,...xy)=>poly(c,ink,xy)
  p('#35142b',0,4,14,3,23,7,50,6,39,10,71,7,54,14,83,14,58,19,70,20,51,24,55,26,45,31,74,31,39,36,47,37,34,41,44,41,26,44,20,49,6,47,0,44)
  p('#712234',0,1,12,6,20,5,32,0,29,6,52,3,34,10,59,8,46,13,72,12,49,16,33,19,0,15)
  p('#b73520',0,0,7,1,15,8,13,4,25,7,35,2,29,9,51,6,40,12,54,11,36,14,22,12,0,16)
  // Outer cheek feathers and the pale heart-shaped mask.
  p('#ac3022',0,24,12,13,21,13,33,17,48,16,36,21,59,20,41,24,46,26,37,33,57,33,34,37,40,37,27,42,34,43,17,46,13,42,0,41)
  p('#eb6c2a',0,28,13,15,18,15,27,18,42,18,33,21,51,21,34,25,20,29,0,36)
  p('#dc6028',0,39,9,34,32,31,27,34,43,32,25,37,29,37,17,42,7,40,0,43)
  p('#f9ae45',0,29,15,16,23,18,18,18,6,30,0,33)
  p('#f49c37',1,37,19,33,31,32,22,35,25,35,11,38,5,38,0,41)
  p('#732130',0,27,12,18,9,23,2,30,0,34)
  // Heavy red brows and a narrow line of light under the lids.
  p('#441626',0,35,7,30,14,24,24,22,36,23,45,21,38,25,32,27,22,33,7,35,0,37)
  p('#8a2226',0,34,15,20,24,21,39,20,30,24,17,25,5,33)
  p('#f04720',8,29,15,21,12,26,25,22,33,22,19,24)
  p(lit?'#ffffdb':'#ffb137',8,33,17,27,24,26,31,26,23,31,15,33)
  p(lit?'#fffff7':'#ffec9f',11,32,18,28,27,27,22,30)
  if(!lit){
    p('#802222',15,28,19,26,23,26,22,30,19,32,16,31)
    rect(c,dusk,17,27,4,4)
    rect(c,light,19,27,2,1)
  }else{
    p('#fff8a3',20,30,31,27,49,26,32,28,26,30)
    rect(c,'#ffffcf',29,28,13)
  }
  p('#f9892b',0,32,3,34,8,39,4,38,0,36)
  // Gilded circlet with the two inward scrolls of the tightening band.
  p('#56172a',0,11,10,8,25,10,49,13,60,16,37,16,14,13,9,19,2,18,0,15)
  p('#f08421',0,10,11,8,30,11,55,14,35,14,14,12,9,15,0,17)
  p(gold,6,9,13,8,33,11,49,13,31,12,11,10)
  p('#fff1a3',8,9,19,9,33,11,24,11)
  const curve=[1,15,1,10,4,7,10,7,13,10,13,14,10,17,6,17,4,15,4,13,6,11,9,11,10,13,8,14]
  path(c,'#60222a',curve.map(n=>n-2),4)
  path(c,saffron,curve.map(n=>n-1),3)
  path(c,gold,curve.map(n=>n-1),2)
  path(c,light,[1,10,4,7,10,7,13,10])
  rect(c,light,6,16,4)
}
const faces=[]
function apparition(c,t,power,lit){
  const key=+lit
  if(!faces[key]){
    const art=layer(180,53)
    for(const sign of [1,-1]){
      art.save()
      art.translate(90,0)
      art.scale(sign,1)
      brow(art,lit)
      art.restore()
    }
    faces[key]=art.canvas
  }
  const r=random(603)
  // Reveal in broken strata carried by the wind, leaving the skyline visible.
  alpha(c,.9*power,()=>{
    const height=R(12-8*power)
    for(let j=0;j<52;j+=2){
      const width=min(90,R((53+r(34))*(.42+.58*power)))
      const dx=R((1-power)*(r(19)-9))
      if(width>0)c.drawImage(faces[key],90-width,j,2*width,2,210-2*width+dx,height+j*2,4*width,4)
    }
    for(let i=0;i<18;i++){
      const dir=i%2?1:-1,y=R(19+r(73))
      const x=210+dir*R(76+r(76)+.054*(t-560))
      const w=8+r(35)
      rect(c,i%4===0?'#ffca55ab':'#dc5b284f',x,y,w*dir,1+r(2))
    }
  })
}
export function monkeyGround(c,s,view,at,field){
  const t=s.time,contact=view.hits[0].at
  const spirit=arcPulse(t,132,542,contact+3,contact+277)
  const pulse=arcPulse(t,contact-95,contact+26,contact+68,contact+545)
  const charge=arcPulse(t,150,635,contact-40,contact+281)
  if(charge>0)rect(c,'rgba(25,8,39,'+(.34*charge)+')',0,0,420,468)
  if(pulse>0)field.light(c,.53*pulse,'warm',at(view.caster).x+44,116)
  if(spirit>0){
    apparition(c,t,spirit*(1-pulse*.25),t>=contact-142)
    const rng=random(731)
    const water=s.day?134:120
    for(let i=0;i<24;i++){
      const x=210+(i%2===0?1:-1)*(24+rng(24))+R(sin(t*.014+i)*3)
      alpha(c,spirit*.72,()=>rect(c,i%3?'#ffbd4f':'#fffda7',x,water+rng(20),4+rng(14)))
    }
  }
  for(const hit of view.hits){
    const target=at(hit.unit)
    const x=hit.kind==='clone'?target.x-51:at(view.caster).x
    const y=target.y
    // The reflected edge follows each staff down the lane, broken at the seams.
    alpha(c,.32*charge+.66*pulse,()=>{
      const span=R((target.x-x+13)*smooth(t,contact-270,contact))
      const warm=R(x+span)
      if(span>0){
        poly(c,'#fa642255',[x-8,y,x+3,y-15,warm,y-9,warm+6,y-4,warm,y,x+10,y+1])
        const rng=random(182+hit.unit.y*29)
        const seams=[hit.unit.x-1,hit.unit.x].map(i=>vertex(s.day,i,hit.unit.y+.88)[0])
        for(let i=0;i<12;i++){
          const u=x-4+rng(span+5),v=y-9+rng(11)
          if(seams.some(edge=>Math.abs(u-edge)<3))continue
          let end=min(warm,u+3+rng(12))
          for(const edge of seams)if(u<edge)end=min(end,edge-2)
          if(end>u)rect(c,i%4===0?'#fff09f':'#ffad36',u,v,end-u,i%3?1:2)
        }
      }
    })
  }
}

function plume(c,x,y,u,v,t){
  const f=smooth(t,64,493),sign=v<y?-1:1
  if(f===0||t>658)return
  const point=a=>[mix(x,u,a)+18*sin(PI*a),mix(y,v,a)-sign*10*sin(PI*a*1.25)]
  const [px,py]=point(f)
  const curl=[]
  for(let j=0;j<=13;j++)curl.push(...point(max(0,f-j*.047)))
  alpha(c,1-smooth(t,452,658),()=>{
    path(c,brick,curl.map(n=>n-2),5)
    path(c,saffron,curl.map(n=>n-1),3)
    path(c,light,curl)
    const filament=[]
    for(let j=0;j<=12;j++){
      const [a,b]=point(max(0,f-j*.039))
      filament.push(a+sin(j*.46)*6,b+sign*5*sin(j*.5))
    }
    path(c,gold,filament)
    glint(c,px,py,7,gold)
  })
}

// Staff bands telescope out of the supplied attack pose.
function staff(c,x,y,end,t,heavy){
  const f=ramp(t,-50,0)*(1-smooth(t,75,145))
  if(f<=0)return
  const tip=R(mix(x+16,end-5,f)),h=heavy?3:2
  const start=x+13
  if(tip<=start)return
  for(const side of [-1,1]){
    const length=tip-start
    const d=side*(h+3)
    poly(c,'#fda335aa',[start,y+d,tip-length*.22,y+d*1.3,tip,y+d*.5,tip-length*.42,y+d])
    rect(c,light,tip-length*.65,y+side*(h+1),length*.56)
  }
  rect(c,'#551829',start,y-h,tip-start,2*h+1)
  rect(c,vermilion,start,y-h+1,tip-start,2*h-1)
  rect(c,'#ffe78f',start,y-h+1,tip-start,2)
  rect(c,'#9b2229',start,y+h-1,tip-start,1)
  for(const p of [tip-13,tip-8,tip-5]){
    if(p<start)continue
    const w=p===tip-5?6:2
    rect(c,brick,p,y-h-1,w,2*h+3)
    rect(c,gold,p,y-h,w,2*h)
    rect(c,light,p,y-h,w,2)
    rect(c,saffron,p,y+2,w,2)
  }
}
function strike(c,x,y,t,heavy){
  const life=ramp(t,0,340)
  if(t<0||life>=1)return
  const s=(heavy?1.2:1),burst=1-smooth(life,.22,.94)
  const r=random(774)
  alpha(c,burst,()=>{
    for(const side of [-1,1]){
      const angle=side*(11+10*life)*s
      poly(c,vermilion,[x-5,y,x-14,y+angle*.8,x-8,y+angle*.56,x-8,y+angle,x+3,y])
      poly(c,gold,[x-4,y,x-12,y+angle*.66,x-6,y+angle*.4,x-7,y+angle*.87,x+2,y])
      poly(c,light,[x-5,y,x-9,y+angle*.58,x+1,y])
    }
    for(let i=0;i<6;i++){
      const a=(i%2?1:-1)*(i%3+1)*.32
      const d=4+(8+r(17))*life
      const u=x-d*cos(a),v=y+d*sin(a)
      rect(c,i%3?gold:light,u,v,2+r(4),2)
    }
    rect(c,light,x-6,y-4,8,8)
  })
}
export function monkeyArmy(c,s,view,at){
  const t=s.time,source=at(view.caster)
  glint(c,source.x+5,source.y-39,7*sin(PI*ramp(t,30,333)),gold)
  for(const hit of view.hits){
    const target=at(hit.unit),clone=hit.kind==='clone',delta=t-hit.at
    const x=clone?target.x-51:source.x,y=clone?target.y:source.y
    if(clone){
      plume(c,source.x+5,source.y-39,x+1,y-34,t)
      const visibility=arcPulse(t,350,510,hit.at+152,hit.at+385)
      alpha(c,visibility,()=>{
        const cel=pose('wukong','attack',t-swingStart,'copy')
        oval(c,'#401e39a0',x,y,15,3)
        oval(c,'#ffb540bb',x,y-1,11,2)
        drawCel(c,cel,x,y,false,.95)
      })
      // The last flecks unwind into the two crests instead of a second hit.
      const q=ramp(delta,167,558)
      if(q>0&&q<1)alpha(c,1-q,()=>{
        for(let j=0;j<5;j++){
          const u=x+12*cos(q*5+j)+12*q,v=y-7-6*j-28*q
          rect(c,j%2?gold:saffron,u,v,5-3*q,2)
          rect(c,light,u+2,v,2)
        }
      })
    }
    staff(c,x,y-(clone?22:24),target.x,delta,!clone)
    strike(c,target.x-5,target.y-(clone?22:24),delta,!clone)
  }
}
