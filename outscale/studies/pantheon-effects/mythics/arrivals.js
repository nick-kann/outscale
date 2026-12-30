import {R,F,min,max,sin,cos,abs,PI,stamp,rect,line,path,poly,oval,alpha,ramp,smooth,layer,random} from './pixels.js'
import {shadow,pose,drawCel,fragments,glint} from './field.js'
import {mix,pulse,sky,haze,northern,raven,wing,disk,litStone,sun,gold,jade,ice} from './sky.js'
import {createStorm} from './storm.js'

const storms=new WeakMap()
function thunder(c,s,field,x,y,t){
  if(!storms.has(field))storms.set(field,createStorm(s.day,field.source))
  storms.get(field)(c,x,y,t,s.home*7)
  shadow(c,x,y,smooth(t,.18,.51))
  const h=y-5*(1-ramp(t,.38,.67))
  alpha(c,smooth(t,0,.14)*(.7-.35*ramp(t,.05,.36)+.65*ramp(t,.39,.51)),()=>{
    if(t>=.39&&t<.52){
      drawCel(c,pose('zeus','idle',0,'#ffbd5f'),x-1,h)
      drawCel(c,pose('zeus','idle',0,'#fff6be'),x+1,h)
    }
    drawCel(c,pose('zeus','idle',0,t>=.39&&t<.48?'#fff2a159':''),x,h)
  })
}
const mask=layer(112,96)
// Separate the native cel into strips for the raven cloak, funeral shroud and sunlight.
function weave(c,id,x,y,f,k){
  if(f<=0)return
  if(f>=1)return drawCel(c,pose(id),x,y)
  mask.clearRect(0,0,112,96)
  const src=pose(id),edge=pose(id,'idle',0,k)
  const r=random(493)
  for(let j=4;j<108;j+=2){
    let v=R(126-f*151-r(17)-16*sin(j*.38+1))
    if(id==='ra')v=R(140-f*176-abs(56-j)*.82-r(10))
    if(id==='reaper')v=R(112-f*151+abs(56-j)*.54-r(19))
    v=max(-1,v)
    if(v>=96)continue
    if(v>0)mask.drawImage(edge,j,v-5,2,6,j,v-5,2,6)
    mask.drawImage(src,j,v,2,96-v,j,v,2,96-v)
  }
  drawCel(c,mask.canvas,x,y)
}
function allfather(c,s,field,x,y,t){
  const f=pulse(t,0,.26,.64,.99),flash=pulse(t,.33,.55,.62,.91)
  sky(c,field,s,f,.67*f,160)
  northern(c,t,s.day,f)
  haze(c,t,106,f,'#56c5bc')
  // Huginn and Muninn fold toward one another and dissolve into the cloak.
  for(const side of [-1,1]){
    const travel=ramp(t,.02,.68)
    const turn=smooth(travel,.41,1)
    const u=mix(side<0?-38:480,x,smooth(travel,0,1))+sin(PI*travel)*(side<0?184:-30)
    const v=mix(side<0?93:61,y-29,turn)-sin(PI*travel)*21+side*sin(travel*PI*3)*10
    alpha(c,pulse(t,0,.08,.54,.68),()=>{
      const scale=(side<0?1.18:1.52)+.55*sin(PI*travel)
      raven(c,u,v,side<0&&travel<.47?1:-1,scale,travel*2.25+.12*side)
      if(travel>.4)oval(c,'#0c1d3d81',u,y+2,scale*15,4)
    })
  }
  const r=random(638)
  for(let i=0;i<15;i++){
    const d=ramp(t,.36+r(16)*.01,.75+r(20)*.01)
    if(!d||d>=1)continue
    const a=r(60)*.1+d*3,w=(1-d)*r(43)+13
    const u=x+cos(a)*w,v=y-9-(1-d)*r(81)+sin(a)*9
    alpha(c,1-d*d,()=>{
      poly(c,'#0c172c',[u-4,v+6,u-3,v,u+4,v-4,u+2,v+1])
      line(c,'#719ca9',u-4,v+5,u+2,v-2)
    })
  }
  litStone(c,x,y,flash,jade,34)
  shadow(c,x,y,smooth(t,.4,.69))
  weave(c,'odin',x,y,smooth(t,.39,.74),ice)
  glint(c,x+17,y-46,10*pulse(t,.61,.68,.7,.85),gold)
}
// A skull is caught in the folds of a cowl. All contours are stepped
// source pixels. The lower jaw dissolves into the river mist.
function cowl(c,x,y,t){
  c.save();c.translate(x,y)
  for(const side of [1,-1]){
    c.save();c.scale(side,1)
    const p=(k,...v)=>poly(c,k,v)
    p('#0a1020',0,0,18,3,38,13,51,33,61,69,89,84,110,90,93,91,129,100,70,96,88,104,30,97,0,94)
    p('#15323c',0,2,13,2,34,10,51,32,58,64,76,78,95,86,57,76,65,89,39,70,29,29,0,17)
    p('#28605e',0,3,24,8,40,21,51,41,53,59,36,29,20,24,35,24,17,13,0,11)
    p('#508979',0,3,17,5,39,18,48,33,30,16,15,10)
    p('#112633',0,12,19,16,39,33,44,57,63,84,33,69,21,39,0,30)
    p('#060a17',0,20,20,24,31,40,40,67,33,85,19,94,0,101)
    p('#4b756e',0,29,17,31,25,39,29,56,25,67,17,69,14,80,0,83)
    p('#91b096',0,30,13,31,23,37,25,47,22,55,16,62,21,62,14,66,8,74,0,76)
    p('#ebd6a6',0,31,17,33,25,42,18,39,8,40,19,44,8,44,0,48)
    p('#10212c',3,51,24,43,23,55,17,60,7,59)
    p('#061322',2,50,22,45,17,56,7,57)
    p('#11212a',1,57,6,66,3,68,0,66)
    p('#c5bd87',5,52,23,43,23,46,10,51)
    for(let j=0;j<4;j++){
      rect(c,j<2?'#d0c89a':'#8f9e82',1+j*3,70-j,2,6)
      rect(c,'#0b1b22',j*3,74-j,1,6)
    }
    path(c,'#376363',[35,25,46,43,49,63,59,78],2)
    path(c,'#26716a',[57,72,73,79,99,84],2)
    path(c,'#182237',[39,71,47,81,51,92],3)
    const g=pulse(t,.18,.35,.56,.76)
    alpha(c,g,()=>{
      p('#d14721',5,52,21,47,15,55,8,55)
      p('#ffab36',7,52,17,49,13,54,9,54)
      rect(c,sun,9,51,5,2)
      rect(c,'#ef612655',13,52,29,1)
    })
    c.restore()
  }
  c.restore()
}
function ferryman(c,s,field,x,y,t){
  const f=pulse(t,0,.25,.68,.99),face=pulse(t,.065,.31,.58,.86)
  sky(c,field,s,f,.57*face)
  alpha(c,face,()=>cowl(c,210,R((s.day?14:7)+23*(1-face)),t))
  for(const side of [-1,1]){
    const q=pulse(t,.06,.32,.67,.91)
    alpha(c,q,()=>{
      for(let i=0;i<6;i++){
        const u=210+side*(90+17*i+R(11*t)),v=90+R(sin(i*4+t*4)*14)
        path(c,'#09232b',[u-6,v-2,u-2,v-1,u,v+2,u+3,v-2,u+7,v-3],2)
      }
    })
  }
  haze(c,t,103,f,'#479285');haze(c,t,120,f,'#80c1a3')
  const r=random(432)
  for(let i=0;i<13;i++){
    const q=ramp(t,.1+r(30)*.01,.59+r(24)*.01),w=sin(PI*q)
    const u=mix(r(397)+10,x,q)+sin(q*9+i)*9*w,v=mix(104+r(47),y-7,q)-sin(PI*q)*r(68)
    alpha(c,w,()=>{
      poly(c,'#4fb59d',[u-3,v,u-3,v-5,u+3,v-12,u+1,v-6,u+4,v-3,u+2,v+1])
      rect(c,'#c7ffe1',u-1,v-4,2,4)
    })
  }
  const h=pulse(t,.31,.54,.64,.88)
  alpha(c,h,()=>{
    oval(c,'#080e1e',x,y,30,6)
    for(let i=0;i<12;i++){
      const u=x-23+i*4,v=y-(8+r(38))*h
      poly(c,i%2?'#112731':'#0a1625',[u-3,y+1,u-4,v+7,u+3,v-8,u+1,v+4,u+5,y])
      rect(c,'#529480',u,v,2,7)
    }
  })
  shadow(c,x,y,smooth(t,.47,.83))
  weave(c,'reaper',x,y,smooth(t,.4,.77),jade)
  glint(c,x+5,y-37,6*pulse(t,.66,.75,.77,.9),'#f45324')
}
function horizon(c,s,field,x,y,t){
  const f=pulse(t,0,.32,.64,.99),spread=smooth(t,.12,.51)
  const dawn=smooth(t,.04,.44)
  const yy=R(119-63*dawn),center=210
  sky(c,field,s,f,.88*f)
  alpha(c,f,()=>{
    c.save();c.beginPath();c.rect(0,0,420,s.day?134:120);c.clip()
    for(let i=0;i<19;i++){
      const a=PI*2*i/19+.16*t
      poly(c,i%2?'#fff07844':'#ffb53563',[center,yy,center+cos(a)*290,yy+sin(a)*290,center+cos(a+.13)*290,yy+sin(a+.13)*290])
    }
    for(const dir of [-1,1])wing(c,center,yy,1,.18+.82*spread,dir)
    disk(c,center,yy,1)
    c.restore()
    haze(c,t,113,.92,'#ffde8c')
  })
  const shine=pulse(t,.29,.53,.6,.85)
  alpha(c,shine,()=>{
    for(const w of [34,19,5]){
      const u=210-w,h=yy+14
      poly(c,w>20?'#ff9e2548':w>6?'#ffcd558a':'#fffaca',[u,h,210+w,h,x+w*.58,y,x-w*.58,y])
    }
    for(let i=0;i<9;i++){
      const q=(t*2+i*.11)%1
      rect(c,sun,mix(210,x,q)+sin(i*5)*13,mix(yy+10,y,q),3,6)
    }
  })
  litStone(c,x,y,shine,gold,38)
  shadow(c,x,y,smooth(t,.42,.78))
  weave(c,'ra',x,y,smooth(t,.33,.78),sun)
  glint(c,x,y-46,11*pulse(t,.58,.67,.71,.9),gold)
  fragments(c,x,y,ramp(t,.54,.91),sun,8,28)
}
const effects={zeus:thunder,odin:allfather,ra:horizon,reaper:ferryman}
export function summon(c,s,field,x,y,t){
  if(t>=1||s.reduced){
    shadow(c,x,y)
    drawCel(c,pose(s.id),x,y)
  }else effects[s.id](c,s,field,x,y,t)
}
