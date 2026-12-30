// All arrivals are anchored at an unchanged foot pivot. The only looping
// poses are the published actor cels. All secondary motion is local here.
import {R,F,sin,cos,PI,min,max,rect,stamp,path,line,oval,poly,alpha,smooth,ramp} from './pixels.js'
import {pose,drawCel,shadow,glint} from './field.js'
import {light,dust,vapor,rose,wing,gift,flame,hoof,crumb,pennant,ink,sun,gold,red,brass,mint,ice} from './detail.js'
function actor(c,id,x,y,f,dx=0,dy=0,action='idle',time=0,tint=''){
  shadow(c,x+dx,y,f)
  alpha(c,f,()=>drawCel(c,pose(id,action,time,tint),x+dx,y+dy))
}
// Common. One practical prop or gesture, no field lighting.
function aladdin(c,x,y,t){
  // The lamp pulls one flame out of its reflection in the paving.
  const q=smooth(t,.03,.74),u=sin(PI*q)
  const i=x+17*q+9*sin(PI*2*q),j=y-3-q*28
  light(c,i,y-1,17*u,'#ffbd4ed1',.36)
  actor(c,'aladdin',x,y,smooth(t,.09,.49),-5*(1-q))
  if(u>0){
    for(let k=12;k>=0;k--){
      const b=q-k*.017
      if(b>0)rect(c,k<4?sun:k<8?gold:'#b94a2b',x+17*b+9*sin(PI*2*b),y-4-28*b,1+3*u,1+2*u)
    }
    flame(c,i,j,q,u*.58)
  }
  glint(c,x+16,y-31,5*sin(PI*ramp(t,.54,.96)))
}
function gingerbread(c,x,y,t){
  const f=smooth(t,.02,.62),hop=sin(PI*f)
  const a=ramp(t,.48,.96)
  actor(c,'gingerbread',x,y,f,-17*(1-f),-11*hop,'walk',t*714)
  if(a>0&&a<1)for(let i=0;i<5;i++)crumb(c,x+i*3-6,y-1,a**(1+i*.2),i%2?1:-1)
  alpha(c,sin(PI*ramp(t,.4,.9)),()=>{
    for(let j=0;j<9;j++)rect(c,sun,x-6-j*2,y-(j*17%8)-2,2,1)
  })
}
function billy(c,x,y,t){
  // Split saloon doors fold away on their hinges. No gunshot on entry.
  const q=smooth(t,.025,.24),open=smooth(t,.19,.56),gone=smooth(t,.61,.95)
  const w=R(18-15*open+3*sin(PI*ramp(t,.57,.93)))
  for(const d of [-1,1])alpha(c,q*(1-gone),()=>{
    const a=x+d*19
    rect(c,ink,a-2,y-37,5,37);rect(c,'#87412d',a-1,y-36,3,36)
    rect(c,'#feaf51',a,y-34,1,31);rect(c,gold,a-1,y-38,3,2)
    for(let i=0;i<w;i++){
      const X=a-i*d,Y=y-30+4*(i/w)**2-3*open
      rect(c,ink,X,Y,1,21)
      rect(c,i%4?'#a6552e':'#693027',X,Y+1,1,19)
      for(let j=0;j<3;j++)rect(c,j?'#ef9952':'#fed084',X,Y+1+j*8,1,2)
    }
  })
  actor(c,'billy',x,y,smooth(t,.22,.48),-4*(1-open),-3*(1-open),'walk',t*653)
}
function zorro(c,x,y,t){
  const f=smooth(t,.05,.51),u=ramp(t,.17,.99)
  const a=x-14+14*f
  alpha(c,sin(PI*ramp(t,0,.85)),()=>{
    poly(c,'#181329',[a+6,y-32,a-14,y-35,a-29,y-22,a-19,y-19,a-26,y-9,a-14,y-13,a,y-6])
    path(c,'#92334a',[a+3,y-29,a-15,y-30,a-23,y-23],2)
  })
  actor(c,'zorro',x,y,f,a-x)
  if(u>0)alpha(c,1-smooth(u,.81,1),()=>{
    const X=x+13+7*sin(u*PI),Y=y-32+30*u*u
    oval(c,'#21132980',X,y,5,2);rose(c,X,Y)
    rect(c,red,X-5*sin(u*6)-7,Y+5,3,2)
  })
}
// Rare. Each portrait has a distinct midground silhouette.
function horseman(c,x,y,t){
  const g=sin(PI*ramp(t,.01,.96)),f=smooth(t,.08,.6)
  alpha(c,g,()=>{
    for(let i=-3;i<=3;i++){
      const X=x+i*8,Y=y-R((i%2?36:44)*g)
      line(c,ink,X,y,X,Y,3);line(c,'#9567c6',X,Y,X,y)
      poly(c,'#251833',[X-3,Y+1,X+1,Y-8,X+5,Y+1])
      rect(c,'#d294ff',X,Y-4,1,5)
    }
    for(const b of [11,26])line(c,ink,x-24,y-b*g,x+26,y-b*g,2)
    light(c,x+7,y-3,29,'#b457f57b',.41)
    for(const i of [-1,1])hoof(c,x+i*14,y+1,i,1)
  })
  actor(c,'horseman',x,y,smooth(t,.12,.51),-14*(1-f),-6*sin(PI*f),'walk',t*729,t<.31?'#201333cc':'')
  const a=sin(PI*ramp(t,.28,.94))
  if(a>0)flame(c,x+16,y-40,t,a*.96)
  vapor(c,x-12,y-3,ramp(t,.43,.98),'#74529b',4)
}
function musashi(c,x,y,t){
  const f=smooth(t,.05,.46),g=1-smooth(t,.57,.95)
  const v=y-22-19*f
  alpha(c,g*smooth(t,0,.16),()=>{
    oval(c,'#752138',x,v,21,21);oval(c,'#dc3d32',x,v-1,20,20)
    for(let j=0;j<4;j++)rect(c,'#ff905b',x-15+j*3,v-11+j*4,20,1)
    for(let d of [-1,1]){
      const a=x+d*20,b=y-34-23*f
      for(let j=0;j<3;j++){
        const X=a+d*3*j,U=b+11*j
        path(c,'#25202b',[X,y,X-d*j,U+15,X+d*2,U],2)
        for(let k=0;k<3;k++){
          const z=U+k*10
          poly(c,'#242237',[X,z,X-d*(j%2?11:-8),z-6,X,z+3])
        }
      }
    }
    light(c,x,y-1,27,'#d839416b',.26)
  })
  actor(c,'musashi',x,y,smooth(t,.21,.54),0,0,'idle',0,t<.44?'#171426ed':'')
  const r=ramp(t,.38,.91)
  glint(c,x+8+10*r,y-14-12*r,sin(PI*r)*5,ice)
}
function suntzu(c,x,y,t){
  // Unroll the bamboo manuscript from the center outwards.
  const u=smooth(t,0,.43)*(1-smooth(t,.62,.97))
  const w=R(u*9),b=y-51
  alpha(c,min(1,u*3),()=>{
    for(let i=-w;i<=w;i++){
      const X=x+i*3,Y=b+R(2*sin(i*.61+t*8))
      rect(c,'#492c26',X-1,Y,3,36);rect(c,i%2?'#cb9647':'#eed181',X-1,Y+1,2,34)
      rect(c,'#fff0ac',X-1,Y+1,1,3)
      for(let j=0;j<6;j++)rect(c,'#624429',X-1,Y+7+j*4,1+(i+j&1),2)
      for(let j of [4,29])rect(c,'#922431',X-1,Y+j,3,2)
    }
    for(const d of [-1,1]){
      const X=x+w*3*d
      rect(c,ink,X-2,b-3,5,41);rect(c,'#a65229',X-1,b-2,3,39);rect(c,gold,X,b-1,1,37)
    }
  })
  actor(c,'suntzu',x,y,smooth(t,.17,.49))
  glint(c,x+8,y-20,sin(PI*ramp(t,.56,.89))*5)
}
function genghis(c,x,y,t){
  const f=smooth(t,0,.41),g=f*(1-smooth(t,.56,.98))
  for(const d of [-1,1])alpha(c,g,()=>{
    const b=y-52*g,a=x+d*16
    line(c,ink,a,b-5,a,y,3);line(c,'#db9c51',a+1,b-5,a+1,y)
    poly(c,gold,[a-2,b-3,a+1,b-11,a+5,b-3])
    pennant(c,a,b,d,t,'#a32238',13)
    for(let j=0;j<6;j++){
      const h=19+j%3*4
      path(c,j%2?'#e3c7a0':'#795341',[a-3+j,b+2,a+j-3,b+13,a+j-3+d*4*sin(t*9+j*.3),b+h],2)
    }
    rect(c,gold,a-4,b,11,4)
  })
  actor(c,'genghis',x,y,smooth(t,.12,.48),-7*(1-f),0,'walk',t*611)
  dust(c,x-5,y,ramp(t,.42,.92),'#b28d6c',18)
}
// Legendary. Several linked beats with light falling on the active square.
// A palace mirage opens behind the lamp. The oversized image is the
// upper portion of the shipped cel, never a second lamp or a second unit.
function genie(c,x,y,t){
  const o=pose('genie','idle',0)
  const f=smooth(t,.065,.43),g=f*(1-smooth(t,.65,.94))
  const settle=smooth(t,.55,.87),rise=smooth(t,.13,.43)
  shadow(c,x,y,smooth(t,.01,.13))
  light(c,x,y,46*g,'#44edc7cd',.32)
  alpha(c,g,()=>{
    for(const d of [-1,1]){
      const a=x+d*27
      for(let i=0;i<2;i++){
        const X=a+(i?9:-2)*d,Y=y-7-(i?47:70)*f,w=i?4:8
        rect(c,'#1a2744',X-w,Y,2*w+1,y-Y-6)
        for(let k=-1;k<=1;k++){
          const b=X+R(w*.6*k)
          rect(c,'#0e6572',b-1,Y+4,3,y-Y-12)
          for(let l=0;l<3;l++)rect(c,l%2?'#ffcd60':'#f89449',b-1,Y+7+l*11,2,4)
        }
        line(c,gold,X,Y-4,X,Y-17)
        oval(c,'#ac592b',X,Y-5,w+2,7)
        poly(c,gold,[X-w-1,Y-3,X-w,Y-9,X,Y-15,X+w,Y-8,X+w,Y-2])
        rect(c,sun,X-2,Y-11,2,7)
        rect(c,'#562341',X-w-2,Y-1,2*w+5,4)
        rect(c,gold,X-w-2,Y,2*w+5,2)
        for(let h=0;h<3;h++)rect(c,'#fdd78586',X-4+h,y-4+h*3,8-h)
      }
    }
    for(let i=0;i<8;i++){
      const a=i*2.32+t*4
      glint(c,x+33*cos(a),y-39+sin(a)*41,2+sin(a*4),mint)
    }
  })
  // Vapor curls turn outward then pull back into the lamp.
  const jet=smooth(t,.04,.27)*(1-smooth(t,.69,.92))
  alpha(c,jet,()=>{
    for(let j=0;j<20;j++){
      const u=j/19,Y=y-9-u*rise*56
      const X=x-13*(1-u)+sin(u*9-t*11)*jet*(7+6*u)
      const r=(3+7*u+2*sin(j*1.83+t*11))*jet
      oval(c,'#094957',X,Y,r+3,r+1)
      oval(c,'#148575',X,Y-1,r+2,r)
      oval(c,'#38b58d',X+1,Y-2,r*.83,r*.78)
      rect(c,'#92f0ae',X-r*.6,Y-3,r,2)
    }
    for(const d of [-1,1]){
      const curl=jet*(d>0?1:1-smooth(t,.25,.64))
      if(!curl)continue
      for(let j=0;j<18;j++){
        const q=j/17,a=q*(d>0?5.8:3.7)-t*2,r=(21-17*q)*curl
        const X=x+d*(20-r*cos(a)),Y=y-19-r*sin(a)-(d>0?29:8)*f
        const w=(6-4*q+sin(j*2))*curl
        oval(c,'#156c67',X,Y,w+1,w)
        oval(c,'#3ec498',X,Y-1,w,w*.7)
        if(j%3)rect(c,mint,X-2,Y-w,3)
      }
    }
  })
  // Clip at the lamp neck. Preserve the source aspect ratio as he settles.
  const size=1+1.18*rise*(1-settle),base=y+12*(size-1)
  c.save()
  c.beginPath();c.rect(x-56,y-12-109*rise,112,109*rise+1);c.clip()
  alpha(c,smooth(t,.16,.35),()=>drawCel(c,o,x+6*(size-1),base,false,size))
  c.restore()
  c.save();c.beginPath();c.rect(x-26,y-11,52,14);c.clip()
  alpha(c,smooth(t,0,.1),()=>drawCel(c,o,x,y))
  c.restore()
  glint(c,x-12,y-9,7*sin(PI*ramp(t,.025,.31)))
  glint(c,x+4,y-8,5*sin(PI*ramp(t,.74,.96)))
}
function hermes(c,x,y,t){
  const f=smooth(t,.02,.4),g=f*(1-smooth(t,.58,.92)),b=y-37-22*f
  alpha(c,g,()=>{
    light(c,x,y-4,32,'#ffc14e92',.41)
    light(c,x,b,31,'#fff3ab74')
    line(c,ink,x-1,y-5,x-1,b-4,4);line(c,gold,x,y-5,x,b-4,2)
    for(const d of [-1,1]){
      wing(c,x,b+5,d,26,sin(PI*ramp(t,.03,.84))*.76)
      const p=[]
      for(let j=0;j<=24;j++)p.push(x+d*9*sin(j*.31),y-10-(y-b-20)*j/24)
      path(c,'#6b3528',p,4);path(c,'#ffbf43',p,3);path(c,sun,p)
      oval(c,ink,x+d*9,b+10,4,3);oval(c,gold,x+d*9,b+9,3,2)
      rect(c,ink,x+d*10,b+8)
    }
    oval(c,brass,x,b-2,4,4);oval(c,'#fff0ad',x,b-3,3,3)
  })
  const q=smooth(t,.34,.69)
  actor(c,'hermes',x,y,smooth(t,.35,.6),-22*(1-q),-19*(1-q),'walk',t*657)
  glint(c,x-13,y-6,sin(PI*ramp(t,.56,.94))*5)
}
function michael(c,x,y,t){
  const f=smooth(t,.03,.4),g=f*(1-smooth(t,.56,.97))
  const b=y-69,Y=y-6
  alpha(c,g,()=>{
    const pts=[x-22,Y,x-22,b+22,x-18,b+13,x-9,b+5,x,b,x+9,b+5,x+18,b+13,x+22,b+22,x+22,Y]
    poly(c,'#2b3766',pts)
    for(let i=-2;i<=2;i++){
      const a=x+8*i,h=b+9+Math.abs(i)*8
      for(let j=0;j<5;j++){
        const q=h+j*12
        if(q>Y-7)break
        poly(c,['#4372bb','#6ba9e4','#c7dbff','#83335b'][(j+i+4)%4],[a,q-4,a+4,q+2,a,q+8,a-3,q+2])
        rect(c,sun,a,q,1,2)
      }
    }
    path(c,ink,pts,4);path(c,'#db9c36',pts,3);path(c,sun,pts)
    for(let d of [-1,1])path(c,gold,[x+d*12,Y,x+d*12,b+20,x,b+2],2)
    for(let j=-2;j<3;j++){
      const X=x+j*8
      poly(c,j%2?'#ffe89977':'#fffcb688',[X,b+20,X+4,b+24,X+11,y+1,X-8,y+1])
      oval(c,j%2?'#6b80f198':'#fff09c99',X,y-3,9,3)
    }
    glint(c,x,b+13,8)
  })
  const q=smooth(t,.22,.71)
  actor(c,'michael',x,y,smooth(t,.22,.48),0,-27*(1-q),'idle',0,t<.48?'#ffeaa871':'')
  light(c,x,y-2,sin(PI*ramp(t,.49,.95))*33,'#ffcc58ac',.36)
}
function sleigh(c,x,y,q){
  // One galloping reindeer and a curved runner, silhouetted above the arena.
  const k='#281835'
  path(c,k,[x+2,y-1,x+19,y-1,x+26,y-5],2)
  path(c,k,[x-13,y-10,x-8,y-2,x+6,y-2,x+10,y-8],4)
  path(c,'#b42b36',[x-11,y-10,x-8,y-4,x+5,y-4,x+8,y-7],3)
  path(c,gold,[x-12,y+3,x+8,y+3,x+12,y,x+11,y-2],2)
  gift(c,x-4,y-10)
  const u=x+26,h=y-4
  oval(c,k,u,h,8,4);line(c,k,u+4,h,u+9,h-9,4)
  rect(c,k,u+9,h-10,8,5);rect(c,red,u+16,h-9,3,3)
  path(c,k,[u+10,h-9,u+5,h-15,u+5,h-19],2)
  path(c,k,[u+8,h-12,u+12,h-14,u+12,h-18],2)
  line(c,k,u+5,h-15,u+1,h-16,2)
  for(const d of [-1,1])for(let j=0;j<2;j++){
    const a=u+d*5,b=R(5*sin(q*28+PI*j))
    path(c,k,[a,h+2,a+d*3+b,h+5,a+d*3+b*1.4,h+9-j*2],2)
  }
  rect(c,gold,u+6,h-4,4,2)
}
function santa(c,x,y,t){
  const q=ramp(t,0,.82),b=y-64
  const j=smooth(t,.12,.27)*(1-smooth(t,.7,.98))
  alpha(c,j,()=>{
    oval(c,'#20405777',x,y,25,5)
    for(let i=-4;i<=4;i++){
      const a=x+i*5
      oval(c,'#92abc7',a,y-1,6,3)
      oval(c,'#effffa',a,y-3,5,2)
    }
    for(let i=0;i<12;i++){
      const X=x+((i*37)%59)-29,Y=b+((i*19+t*47)%57)
      rect(c,'#ecfaff',X,Y,2,2)
      if(i%3===0)rect(c,ice,X-1,Y+1,4)
    }
  })
  const a=smooth(t,.29,.66)
  alpha(c,sin(PI*q)**.6,()=>sleigh(c,x-73+153*q,b-7*sin(PI*q),q))
  light(c,x,y-4,28*j,'#aeeeff81',.42)
  actor(c,'santa',x,y,smooth(t,.31,.51),-8*(1-a),-47*(1-a*a),'walk',t*864)
  for(const d of [-1,1]){
    const r=ramp(t,.35+(d+1)*.049,.78+(d+1)*.049)
    alpha(c,sin(PI*r)**.55,()=>gift(c,x+d*(12+r*11),y-50+45*r*r))
  }
}
const drawings={aladdin,gingerbread,billy,zorro,horseman,musashi,suntzu,genghis,genie,hermes,michael,santa}
export function summon(c,s,x,y,t){
  if(s.reduced||t>=1)return actor(c,s.id,x,y,1)
  drawings[s.id](c,x,y,t)
}
