import {R,F,sin,cos,PI,min,max,rect,stamp,path,line,oval,poly,alpha,random,smooth,ramp} from './pixels.js'
import {pose,drawCel,shadow,glint,fragments} from './field.js'
import {light,leaf,dust,coin,lamp,links,ink,sun,gold,red,brass,mint} from './detail.js'

// These are placement cues. Keep the original proportions and foot pivot.
function actor(c,id,x,y,f,action='idle',time=0,dy=0,dx=0,tint=''){
  shadow(c,x,y,f)
  alpha(c,f,()=>drawCel(c,pose(id,action,time,tint),x+dx,y+dy))
}
function sparta(c,x,y,t){
  // Spear butt strikes the ground, a short bronze glint runs up the rim.
  const stamp=smooth(t,.01,.38)
  actor(c,'leonidas',x,y,stamp,'idle',0,-10*(1-stamp))
  const r=ramp(t,.32,.82)
  dust(c,x-4,y,r,'#b77f5e',13)
  if(r>0&&r<1){
    light(c,x+10,y-5,19,'#ffb13f86',.43)
    fragments(c,x-9,y,r,'#ffc373',6,14)
    glint(c,x+14+sin(PI*r)*4,y-10-r*20,5*sin(r*PI))
  }
}
function plum(c,x,y,t){
  // A single scabbard draw catching a few plum blossoms.
  const f=smooth(t,.01,.27),u=ramp(t,.17,.83)
  actor(c,'mulan',x,y,f,'attack',t*914,0,-8*(1-f))
  const p=[]
  if(t>.32&&t<.78){
    const a=ramp(t,.32,.78)
    for(let j=0;j<15;j++){
      const q=a*2.55-j*.077-1.45
      p.push(x+6+21*cos(q),y-24+17*sin(q))
    }
    alpha(c,sin(a*PI),()=>{
      path(c,'#53a7e0',p,3);path(c,sun,p,1)
      glint(c,p[0],p[1],5)
    })
  }
  alpha(c,1-smooth(t,.74,1),()=>{
    for(let i=0;i<5;i++){
      const a=i*3.81+u*2,X=x+10+cos(a)*(11+u*15),b=y-20+sin(a)*12+u*14
      rect(c,'#cc2845',X,b,4,2);rect(c,'#ffb7ad',X+1,b-1,2,2)
    }
  })
}
function forest(c,x,y,t){
  const f=smooth(t,.08,.51)
  // A split oak sprig parts in front of his bow.
  alpha(c,1-smooth(t,.46,.94),()=>{
    for(const d of [-1,1]){
      const p=[x+d*20,y]
      for(let i=1;i<=7;i++){
        const a=i/7,X=x+d*(22-a*a*(25-34*f)),Y=y-i*(6-f*3)
        p.push(X,Y)
        leaf(c,X,Y,1,i%2?d:-d)
        leaf(c,X-d*2,Y+2,.8,-d)
      }
      path(c,'#50332b',p,2);path(c,'#bba65a',p)
    }
  })
  actor(c,'robin',x,y,f,'idle',0,3*(1-f))
  const q=ramp(t,.29,1)
  alpha(c,1-smooth(q,.72,1),()=>{
    for(let j=0;j<6;j++){
      const X=x-4+cos(j*4+q)*q*27,Y=y-34+q*q*31+sin(j+q*3)*8
      leaf(c,X,Y,1,j%2?1:-1)
    }
    glint(c,x+20,y-30,4*sin(q*PI),'#b2e582')
  })
}
function lantern(c,x,y,t){
  const q=smooth(t,.02,.48)
  alpha(c,sin(PI*t),()=>{
    light(c,x+4,y-3,28,'#ffba4abc',.34)
    for(let i=0;i<4;i++)rect(c,'#ffe9a57c',x-4+i*3,y+1+i*2,17-i*3,1)
  })
  actor(c,'nightingale',x,y,q,'idle',0,0,-5*(1-q))
  alpha(c,1-smooth(t,.62,.98),()=>{
    lamp(c,x+4,y-17,q)
    for(let j=0;j<2;j++){
      const a=t*6+j*PI,X=x+4+cos(a)*(7+10*t),Y=y-18+sin(a)*6-t*16
      const w=1+Math.abs(sin(t*26))*2
      rect(c,sun,X-w,Y,w,2);rect(c,gold,X+1,Y-1,w,2)
      rect(c,ink,X,Y,1,3)
    }
  })
}
function release(c,x,y,t){
  const q=smooth(t,.1,.54),snap=smooth(t,.4,.78)
  const flame=sin(PI*t)
  alpha(c,flame,()=>{
    light(c,x,y,32,'#f9502bbd',.43)
    for(let j=-1;j<=1;j++){
      const X=x+j*14,b=y-7+Math.abs(j)*6
      oval(c,'#571e2a',X,b,6,3)
      for(let h=-1;h<=1;h++){
        const a=X+h*4,B=b-3+Math.abs(h)*2
        const l=flame*(11+4*sin(h*7+j*4+t*18))
        poly(c,'#d83928',[a-2,B,a-2,B-l*.5,a+1,B-l,a+2,B])
        line(c,gold,a,B,a+1,B-l*.55,2)
      }
    }
  })
  actor(c,'cerberus',x,y,q,'idle',0,-sin(PI*q)*6,-9*(1-q),t<.32?'#f4402580':'')
  alpha(c,1-smooth(t,.63,.93),()=>{
    for(const d of [-1,1]){
      links(c,x+d*25,y,x+d*(5+22*snap),y-17-11*flame+29*snap,5-3*snap)
      glint(c,x+d*6,y-27,5*sin(PI*ramp(t,.33,.59)),red)
    }
  })
  if(t>.43)fragments(c,x,y-5,ramp(t,.43,1),gold,7,18)
}
function quarry(c,x,y,t){
  const q=smooth(t,.14,.51),settle=sin(PI*ramp(t,.44,.73))
  const a=smooth(t,.02,.31)*(1-smooth(t,.38,.85))
  if(a>0)for(let j=-2;j<=2;j++){
    const X=x+j*11,Y=y-Math.abs(j),h=a*(9+(j%2?6:1))
    poly(c,'#1f233a',[X-6,Y,X-6,Y-h+3,X,Y-h-2,X+5,Y-h,X+5,Y])
    rect(c,'#626583',X-4,Y-h+3,8,h-2)
    path(c,'#bcb6b7',[X-5,Y-h+3,X,Y-h,X+4,Y-h+1],2)
  }
  actor(c,'cyclops',x,y,q,'idle',0,-17*(1-q)-3*settle)
  dust(c,x,y,ramp(t,.43,.99),'#a58d7f',24)
  fragments(c,x,y-5,ramp(t,.39,.98),'#cbd1ca',13,20)
}
function treasury(c,x,y,t){
  const q=smooth(t,.05,.44)
  const bright=sin(PI*t)
  alpha(c,bright,()=>{
    light(c,x,y,33,'#ffbf27be',.42)
    for(let i=-2;i<=2;i++){
      const X=x+i*10,b=y+5-Math.abs(i),h=R((2+Math.abs(i)*3)*bright)
      for(let j=0;j<h;j+=3){
        rect(c,brass,X-5,b-j,10,3)
        rect(c,gold,X-5,b-j,9,1)
        rect(c,sun,X-3,b-j,2,2)
      }
      oval(c,gold,X,b-h,5,2)
      rect(c,sun,X-3,b-h-1,6)
    }
  })
  actor(c,'midas',x,y,q,'idle',0,-5*bright,0,t<.36?'#ffe76aaf':'')
  for(let j=0;j<4;j++){
    const f=ramp(t,.04+j*.046,.72+j*.046)
    if(f>0&&f<1)coin(c,x+(j%2?1:-1)*(13+F(j/2)*8+sin(f*PI)*5),y-5-(27+(j%3)*11)*sin(PI*f),f*3,4)
  }
  glint(c,x+12,y-40,6*sin(PI*ramp(t,.4,.84)))
}
function stripes(c,x,y,t){
  const art=pose('cheshire')
  shadow(c,x,y,smooth(t,.2,.8))
  // A coiling striped tail unwinds to reveal the original cat from underneath.
  const q=smooth(t,.12,.74)
  const h=R(q*48)
  c.save();c.beginPath();c.rect(x-33,y-h,66,h+1);c.clip()
  drawCel(c,art,x,y);c.restore()
  const curl=smooth(t,.01,.38)*(1-smooth(t,.46,.85))
  if(curl>.12){
    const r=22*curl
    for(const border of [true,false])for(let j=0;j<77;j++){
      const a=j*.085-1.7+t*5
      const b=1-j/88
      const X=x-2+cos(a)*r*b,Y=y-8-q*31+sin(a)*r*b*.78
      const w=(2+2.5*b)*curl
      if(border){oval(c,ink,X,Y,w+1,w+1);continue}
      oval(c,F((j+t*42)/9)%2?'#f08221':'#372035',X,Y,w,w)
      if(F((j+t*42)/9)%2)rect(c,'#ffcb68',X-1,Y-w,3)
    }
  }
  const shine=ramp(t,.36,.95)
  alpha(c,sin(PI*shine),()=>{
    for(let i=0;i<7;i++){
      const a=shine*2+i*2.68,X=x+cos(a)*23,Y=y-22+sin(a)*13
      stamp(c,{v:'#9e598e',s:'#ffd184'},['.v.','vsv','.v.'],X,Y)
    }
  })
}
const entries={leonidas:sparta,mulan:plum,robin:forest,nightingale:lantern,cerberus:release,cyclops:quarry,midas:treasury,cheshire:stripes}
export function summon(c,s,x,y,f){
  if(s.reduced||f>=1)actor(c,s.id,x,y,1)
  else entries[s.id](c,x,y,f)
}
