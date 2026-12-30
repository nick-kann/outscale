import {R,F,min,max,abs,sin,cos,PI,sat,ramp,smooth,rect,line,oval,poly,path,alpha,stamp,random} from './pixels.js'
import {pose,drawCel,shadow,glint} from './field.js'
import {wing,spill,shield,grit,book,gift,part,breaker,wet,chain,pillars,light,span,mix,pulse,ink,brass,gold,sun,mint,red,sky} from './props.js'
function hero(c,id,x,y,a,lift=0,act='idle',time=0,tint=''){
  if(a<=0)return
  shadow(c,x,y,a)
  alpha(c,a,()=>drawCel(c,pose(id,act,time,tint),x,y-lift))
}
function emerge(c,id,x,y,q){
  if(!q)return
  c.save()
  c.beginPath();c.rect(x-40,y-80,80,81);c.clip()
  hero(c,id,x,y,1,-49*(1-q))
  c.restore()
}
// Two false arrivals are reflected in staggered panes, never in the HP layer.
function trick(c,x,y,t){
  const g=span(t,0,.21,.62,.82),snap=smooth(t,.43,.68)
  alpha(c,g,()=>{
    for(const d of [-1,1]){
      const X=x+26+(27+d*11)*(1-snap),Y=y+d*37*(1-snap)-10
      const k=d>0?'#108770':'#25616a'
      poly(c,'#0e1d31b0',[x-10,y-2,X-30,Y+2,X+24,Y+5,x+18,y+2])
      path(c,'#65c784',[x,y,X-8,Y+6,X+26,Y+3],2)
      const w=(d<0?16:24)*(1-snap),tip=Y-(64+d*5)*(1-snap)
      const rim=[X-w,Y-4,X-w+6*d,tip+16,X+7*d,tip,X+w,tip+12,X+w-3*d,Y-9,X,Y]
      poly(c,k,rim);path(c,'#102032',rim,3)
      if(snap<.89){
        alpha(c,1-snap,()=>drawCel(c,pose('loki','walk',t*821,'#53d79a88'),X,Y-4,d<0))
        path(c,mint,rim.slice(2,8),2)
        path(c,'#beffdc',[X+7*d,tip,X-3*d,tip+13,X+4*d,tip+17,X+d,tip+25])
        path(c,'#67bfbf',[X-3*d,tip+13,X+8*d,tip+11,X+12*d,tip+16])
        rect(c,mint,X-w,Y-13,2,7)
      }
    }
  })
  const u=ramp(t,.44,.96)
  if(u&&u<1)for(let i=0;i<11;i++){
    const z=x+16+(14+(i*37)%69)*u,Y=y-46+((i*31)%55-30)*(1-u)+u*u*42
    const w=(3+i%6)*(1-u),d=i%2?1:-1
    poly(c,'#102539',[z-w,Y,z+w,Y-8*d*(1-u),z+3,Y+9*d*(1-u)])
    poly(c,i%2?mint:'#3ba47a',[z-w+1,Y,z+w-1,Y-6*d*(1-u),z+2,Y+6*d*(1-u)])
  }
  const f=smooth(t,.37,.65)
  alpha(c,pulse(t,.24,.94),()=>spill(c,x,y,72,'#0a392e77','#77ffc088'))
  hero(c,'loki',x,y,f,4*(1-f),'idle',0,t<.55?'#a1ffcc7a':'')
  glint(c,x+12,y-32,7*pulse(t,.55,.81),mint)
}
function phalanx(c,x,y,t){
  const g=span(t,.01,.22,.68,.95),q=smooth(t,.36,.69)
  alpha(c,g,()=>{
    spill(c,x,y,103,'#4217319a','#ff78465c',.14)
    for(const i of [-1,0,1]){
      const u=smooth(t,.03+.033*(i+1),.26+.033*(i+1))
      const X=x+10+i*27+(i?i*20:0)*q,Y=y-4+(i?0:7)-24*u
      const h=53*u+(i?2:21)
      const a=X+5,b=Y-h
      line(c,ink,a,Y+12,a,b,4);line(c,gold,a+1,Y+12,a+1,b,1)
      poly(c,ink,[a-4,b,a+1,b-17,a+6,b,a+1,b+6])
      poly(c,sun,[a-2,b,a+1,b-13,a+1,b+3])
      poly(c,gold,[a+1,b-11,a+4,b,a+1,b+3])
      if(i!==-1)for(let j=0;j<32;j++){
        const l=sin(t*24-j*.21),v=b+4+j*.16+l*2
        rect(c,l<0?'#921934':'#da2933',a+3+j,v,1,14-(j>20?j%6:0))
        rect(c,'#ff8a42',a+3+j,v)
      }
      alpha(c,i?1:1-q,()=>shield(c,X,Y+(i?0:20*q),21,'#a32229'))
    }
  })
  const plunge=smooth(t,.135,.45)
  alpha(c,span(t,.105,.26,.47,.63),()=>{
    const a=x+9+12*(1-plunge),b=y-115*(1-plunge)
    line(c,ink,a+10,b-76,a,b-6,6)
    line(c,brass,a+11,b-76,a+1,b-6,4)
    line(c,gold,a+12,b-76,a+2,b-6,2)
    poly(c,ink,[a,b+1,a-5,b-19,a+4,b-31,a+11,b-18])
    poly(c,'#e19734',[a,b-1,a-3,b-19,a+4,b-29,a+9,b-18])
    poly(c,sun,[a,b-1,a-3,b-19,a+4,b-29])
    for(let j=0;j<4;j++)rect(c,gold,a+1+j,b-32-j*4,9,2)
  })
  const p=smooth(t,.31,.58)
  hero(c,'ares',x,y,p,19*(1-p))
  const v=pulse(t,.38,.73)
  alpha(c,v,()=>{
    for(const d of [-1,1])poly(c,'#ffae37',[x,y-3,x+d*46,y-8,x+d*31,y-2,x+d*61,y+3,x+d*8,y+1])
    glint(c,x+8,y-8,11*v)
  })
  grit(c,x,y,ramp(t,.46,.93),59)
}
function messenger(c,x,y,t){
  const q=smooth(t,.045,.61),brake=pulse(t,.53,.79)
  const X=x+124*(1-q)**1.6-7*brake,Y=y-84*(1-q),h=14+15*sin(q*PI)
  const lift=h*(1-smooth(t,.45,.64))
  const k=span(t,.04,.21,.55,.775)
  alpha(c,k,()=>{
    for(let j=0;j<3;j++){
      const p=[]
      for(let i=0;i<18;i++){
        const u=max(0,q-i*.026)
        p.push(x+124*(1-u)**1.6+j*5,y-84*(1-u)-lift-8-j*6+5*sin(u*11+j))
      }
      path(c,'#64313399',p,5-j);path(c,j?'#fbb544':sun,p,3-j)
      if(!j)path(c,sun,p)
    }
    oval(c,'#20122a9c',X-15,Y+6,33,5)
    spill(c,X,Y,60,'#8c4c2b77','#ffe59699',-.42)
    wing(c,X+8,Y-lift-16,1,41,25+12*sin(t*23))
    wing(c,X-8,Y-lift-6,1,30,10+6*sin(t*23))
  })
  hero(c,'hermes',X,Y,smooth(t,.06,.23),lift,t<.74?'walk':'idle',t*1310)
  alpha(c,span(t,.47,.64,.76,.98),()=>{
    for(let i=0;i<4;i++){
      const a=x+8+i*5,b=y-i*2
      line(c,'#573037',a-13,b,a+28,b-7,2)
      line(c,'#fed679',a-13,b,a+28,b-7)
    }
  })
  grit(c,x+2,y,ramp(t,.54,.98),45)
}
// A fixed mosaic of broken reflections. Light travels across the stone,
// the texture stays put. The cool side of each flake remains in shadow.
function dapple(c,x,y,t,olive){
  const r=random(olive?6119:2581)
  for(let j=0;j<83;j++){
    const u=r(113)-26,w=3+r(13),v=r(35)-23
    const X=x+u,Y=y+v
    const d=abs(u-9)*.011+abs(v+4)*.042
    const delay=olive?.37+abs(u)*.002:.13+abs(u)*.003
    const g=span(t,delay,delay+.14,delay+.24,delay+.43)*sat((1.32-d)*1.8)
    if(g<.06)continue
    alpha(c,g,()=>{
      rect(c,olive?'#44382176':'#c55a364e',X-2,Y,w+5,3)
      rect(c,olive?'#a699468b':'#ffa5428e',X,Y,w,2)
      if(j%3){
        rect(c,olive?'#f3d179':'#ffde80',X+1,Y,w*.6)
        if(!(j%4))rect(c,sun,X-1,Y-1,4)
      }
    })
  }
}
function fallenLeaves(c,x,y,t){
  for(let j=0;j<6;j++){
    const u=ramp(t,.37+.041*j,.81+.038*j)
    if(!u||u===1)continue
    const X=x+19+6*j+u*(12+(j%3)*23)+7*sin(j+u*8),B=y+((j*13)%19)-13
    const Y=B-(1-u)**1.2*(64-j*6),a=sin(u*10+j)
    alpha(c,span(u,0,.17,.72,1),()=>{
      rect(c,'#1d182884',X-3,B,10,2)
      const k=j%2?'#e1aa47':'#91ad48'
      rect(c,'#2a3523',X-3,Y,7,3)
      rect(c,k,X-3,Y,6,2)
      rect(c,k,X-5,Y+2*a,4,2)
      rect(c,'#ffea9b',X,Y-a,4,1)
      rect(c,k,X+3,Y-a*2,2,1)
    })
  }
}
// Broad barred flight feathers, two strokes around the same shoulder.
const owlInk={x:ink,d:'#58353a',b:'#995836',t:'#d49255',f:'#ffe290',w:sun,g:gold}
const owlLift=[
 'xxx','xftxx','.xwttxx','..xbttbxx','xx.xdbbttxxx','xftxxdbttttbxx',
 '.xwtbbxbtffttbxxx','..xxdbbdxbtfffttbxx','xx..xxbbbdxbtfffttbxx',
 'xttxxdddxxddbbtfttttbx','.xftttbbddbbddbbttbbdbx',
 '..xxxdbbttddddbddbbdxxx','...xtxxdbbttbdddxxxdx',
 '....xfttdddbbbxx..xx','.....xxdbbbddxx','.......xxxxxx']
const owlSweep=[
 '................xxxxx','............xxxxfttbbxx','........xxxxfttfftttbdx',
 '....xxxxfttffttttbbbddx','xxxxfftttttbbbbddddbxx','xttbbbbbdddxxxtbbxxx',
 '.xxxxxxdttttbbdxxddx','..xffttttbbxddbbxxx','...xxxdbbbddxtbx',
 '....xttddxxxtbdx','...xtffxxxtbbdx','....xxx..xxxx']
function owl(c,x,y,t){
  const q=span(t,.01,.37,.58,.96),z=y-48-35*q
  alpha(c,q,()=>{
    dapple(c,x,y,t,true)
    for(const d of [-1,1]){
      const p=[]
      for(let i=0;i<=15;i++){
        const u=i*q/15,a=x+d*(9+sin(u*2.7)*24),b=y-u*67
        p.push(a,b)
        if(i%2){
          const n=d*((i%4===1)?1:-1)
          poly(c,'#183d36',[a,b,a+n*3,b-9,a+n*13,b-13,a+n*10,b-3])
          poly(c,'#75a04b',[a,b-1,a+n*4,b-8,a+n*11,b-11,a+n*7,b-4])
          line(c,gold,a,b,a+n*9,b-9)
        }
      }
      path(c,'#684323',p,3);path(c,gold,p)
    }
    // The owl passes over the crown. Lead with its shadow.
    const X=x+10+64*(1-smooth(t,.04,.36))+74*smooth(t,.55,.92)
    const Y=z-15*sin(PI*ramp(t,.48,.91))
    oval(c,'#17142780',X,y-4,17,3)
    for(const d of [-1,1]){
      const wing=cos(t*14+d*.76)>0?owlLift:owlSweep
      c.save();c.translate(R(X),R(Y+d*3));c.scale(-d,1)
      stamp(c,owlInk,wing,-50,wing===owlLift?-22:-4,2)
      c.restore()
    }
    stamp(c,owlInk,[
      'x...........x','xbxx.....xxbx','xdttxxxxxttdx',
      'xbtffftffftbx','xdwxxfdfxxwdx','xbxgfxbxfgxbx','xdwxxfgfxxwdx',
      '.xdfffgfffdx.','.xbddfffddbx.','.xttffwffttx.',
      '.xdwbtwtbwdx.','..xbfwfwfbx..','..xdwbtbwdx..','...xtfwftx...',
      '...xdtttdx...','..xggxdxggx..','..x.xxxx.xx..'
    ],X-12,Y-14,2)
  })
  fallenLeaves(c,x,y,t)
  hero(c,'athena',x,y,smooth(t,.27,.61))
  const h=pulse(t,.42,.86)
  alpha(c,h,()=>{
    // Follow the curved upper lip of the shield.
    const a=ramp(t,.42,.83),X=x+4+a*16,Y=y-18-sin(a*PI)*8
    rect(c,'#ffd763',X-2,Y,5,3)
    glint(c,X,Y,5*h,sun)
  })
}
function lyre(c,x,y,t){
  const f=span(t,.01,.26,.62,.95),b=y-68
  dapple(c,x,y,t,false)
  alpha(c,f,()=>{
    for(let j=-3;j<=3;j++){
      const q=span(t,.09+.046*(j+3),.22+.046*(j+3),.63,.89)
      const X=x+j*6,v=sin(t*60+j*3)*q*2
      path(c,q>.4?gold:brass,[X,b+9,X+v,y-31,x+j*3,y-11],j%2?1:2)
      const u=ramp(t,.08+.046*(j+3),.44+.046*(j+3))
      if(u>0&&u<1){
        const a=X+v-3*j*u*u,z=b+11+45*u
        rect(c,'#fff9df',a,z-6,2,10)
        rect(c,'#fff9df',a-1,z,4,2)
      }
    }
    for(const d of [-1,1]){
      const p=[x,y-3,x+d*19,y-7,x+d*32,y-21,x+d*35,y-51,x+d*29,y-65,x+d*23,y-60,x+d*27,y-55]
      path(c,ink,p,7);path(c,brass,p,5);path(c,gold,p,3);path(c,sun,p)
    }
    line(c,brass,x-32,b+8,x+33,b+8,5,5)
    line(c,gold,x-32,b+8,x+33,b+8,2)
    // A little dawn opens behind the lyre. Ochre cloud banks break
    // the solar edge and catch the light at different heights.
    const rise=smooth(t,.08,.54),Y=b-6-18*rise
    oval(c,'#c84f2e',x,Y,17,17);oval(c,'#f58c31',x,Y-1,16,15)
    oval(c,'#ffce50',x,Y-3,15,13);oval(c,'#fff6ac',x,Y-5,13,11)
    for(const [dx,dy,dir,w] of [[-27,-8,-1,19],[2,2,1,25],[-24,7,-1,28],[9,12,1,19]]){
      const a=x+dx+dir*(12*rise+5*t),b=Y+dy
      rect(c,'#9e4828',a,b,w,4)
      rect(c,'#e67932',a-4,b,w+11,2)
      rect(c,'#ffb54c',a+3,b-3,w-9,4)
      rect(c,'#ffd972',a+6,b-5,8,4)
      rect(c,sun,a+7,b-5,6)
      rect(c,'#ffda77',a-2,b-1,9)
      rect(c,'#ffe796',a+w-6,b,14)
    }
    for(let j=0;j<6;j++){
      const u=ramp(t,.17+.05*j,.64+.048*j)
      if(u<=0||u>=1)continue
      const a=x+30+u*(20+7*j),b=y-7-(13+5*(j%3))*sin(u*PI)-u*j
      const k=pulse(u,0,1)
      alpha(c,k,()=>{
        rect(c,'#e18937',a-2,b+1,5,2)
        rect(c,sun,a,b,3,2)
        rect(c,gold,a-4,b-1,3)
        if(j===1||j===5)glint(c,a,b,k*4,sun)
      })
    }
  })
  hero(c,'apollo',x,y,smooth(t,.29,.6),0,'idle',0,t<.48?'#ffe990ba':'')
  glint(c,x+19,y-29,8*pulse(t,.51,.81))
}
function tide(c,x,y,t){
  const f=span(t,.01,.32,.59,.91),u=smooth(t,.15,.59)
  alpha(c,span(t,0,.18,.74,.99),()=>{
    wet(c,x+19,y,57,t*18)
    const advance=smooth(t,.19,.66)*(1-.67*smooth(t,.67,.97))
    for(let i=0;i<7;i++){
      const r=(104+12*sin(i*13+t*11))*advance,Y=y-13+i*4
      const X=x+r-13-abs(i-3)*6-13*(i%3)
      path(c,'#0e526b',[x,Y,X,Y-6,X+7,Y],5)
      path(c,i%2?'#34bcae':'#107d92',[x,Y,X,Y-5,X+7,Y],3)
      oval(c,'#44c8cf',X,Y-1,9,3)
      path(c,mint,[X-8,Y-1,X-2,Y-4,X+7,Y-3],2)
    }
  })
  alpha(c,f,()=>{
    breaker(c,x+32,y-10,-1,f*1.64,t)
    breaker(c,x-12,y-5,1,f*1.09,t)
  })
  emerge(c,'poseidon',x,y,u)
  alpha(c,pulse(t,.23,.93),()=>{
    for(let i=-6;i<=9;i++){
      const X=x+i*6,Y=y-4+3*sin(i+14*t)
      oval(c,'#12607a',X,Y,7,4);oval(c,'#29bdc1',X,Y-2,6,3)
      rect(c,sun,X-4,Y-5,6,2)
    }
    const a=x+17
    for(let i=0;i<8;i++)rect(c,i%2?sun:gold,a+4*sin(22*t+i),y+i*2,2+i%4,1)
  })
  glint(c,x+17,y-46,7*pulse(t,.48,.76),mint)
}
function gates(c,x,y,t){
  const g=span(t,.02,.27,.71,.96),split=smooth(t,.27,.55)
  const h=R(91*g)
  alpha(c,g,()=>{
    spill(c,x,y,65+64*split,'#581333a8','#ff643dad',.12)
    poly(c,'#561a34',[x-30,y,x-27,y-h+19,x,y-h,x+28,y-h+19,x+32,y])
    for(let i=-4;i<=4;i++){
      const a=x+i*6,H=(.38+.24*sin(i*4+t*20)+.22*split)*h
      poly(c,'#d7313c',[a-6,y,a-5,y-H*.65,a+3,y-H,a+2,y-H*.6,a+6,y-H*.73,a+7,y])
      poly(c,'#ff8a3f',[a-4,y,a+1,y-H*.56,a+4,y])
    }
    for(const d of [-1,1]){
      const X=x+d*(23*split)
      part(c,X,y-2,d,1,(fill,edge)=>{
        const w=29-15*split
        fill('#170f24',[0,0,0,-h*.95,w,-h*.76,w,0])
        for(let j=0;j<3;j++){
          const a=w*(.13+j*.31),b=-h*(.9-j*.068)
          edge('#453045',[a,0,a,b],3);edge('#ac4c49',[a,0,a,b])
        }
        edge('#0d1024',[0,0,0,-h*.99,w+2,-h*.78,w+2,1],4)
        edge('#f7593d',[0,0,0,-h*.97,w,-h*.78],2)
        edge('#ffdb82',[0,-h*.44,0,-h*.95,w,-h*.76])
        for(const k of [.18,.55]){
          edge(ink,[0,-k*h,w,-k*h],5)
          edge('#a75146',[1,-k*h,w,-k*h],2)
        }
      })
      chain(c,X,y-h*.45,X+d*21*split,y-h*(.47-.33*split),4+10*split,'#a5524b')
    }
    if(split>.05){
      poly(c,'#241328ca',[x-8,y-3,x+12,y-5,x+74,y+8,x+102,y+6,x+96,y+17,x+64,y+16,x+47,y+11,x+28,y+13])
      path(c,'#180e28',[x,y,x+23,y-2,x+44,y+2,x+62,y-2,x+87,y+2],4)
      path(c,'#ff754b',[x,y,x+23,y-2,x+44,y+2,x+62,y-2,x+87,y+2])
    }
  })
  const q=smooth(t,.34,.61)
  hero(c,'hades',x+6*(1-q),y,q,6*(1-q),'walk',t*680)
  grit(c,x+15,y,ramp(t,.35,.9),47,'#b52940','#ff9a4b')
}
function tomb(c,x,y,t){
  const g=span(t,.01,.31,.69,.96),rise=smooth(t,.23,.63),r=random(832)
  alpha(c,g,()=>{
    const b=y-30-49*smooth(t,.09,.52)
    for(let j=0;j<33;j++){
      const a=x+r(89)-38,v=y+sin(a*.09+t*9)*4+r(9)-5
      rect(c,'#9c4c2e',a,v,4+r(13),3)
      rect(c,j%3?'#e69946':'#ffe595',a,v-1,1+r(8))
    }
    for(const d of [-1,1]){
      const X=x+d*29,h=R(73*g)
      for(let j=0;j<7;j++)rect(c,'#42203394',X-4+j*2,y-1+r(4),r(12)+4,2)
      part(c,X,y-2,d,1,(fill,edge)=>{
        fill(ink,[-9,0,-6,-h*.86,0,-h,6,-h*.86,9,0])
        fill('#17665d',[-7,-1,-5,-h*.83,1,-h*.83,2,-1])
        fill('#b85a22',[-6,-h*.84,0,-h,6,-h*.84])
        fill(sun,[-6,-h*.84,0,-h,2,-h*.84])
        edge(gold,[-6,-1,-5,-h*.83,4,-h*.83])
        edge(gold,[-8,-6,8,-6],2)
      })
      if(h>48)stamp(c,{a:gold,b:sun},['.bbb.','b...a','b...a','.aaa.','..a..','bbaaa','..a..','..a..','..a..','.....','a.a.a','.aaa.','..a..','..a..','.....','aaaaa','.a.a.','..a..'],X-2,y-h*.75,1)
      wing(c,x+10*d,b+2,d,39,13+6*sin(t*12),['#291830','#185358','#21968e',gold])
    }
    oval(c,ink,x,b,18,18);oval(c,brass,x,b,16,16);oval(c,gold,x,b-2,15,14);oval(c,sun,x,b-3,10,10)
    oval(c,ink,x,b+10,7,9);oval(c,'#1a988f',x,b+11,5,6)
    line(c,gold,x,b+5,x,b+17)
    glint(c,x-6,b-11,5)
  })
  emerge(c,'anubis',x,y,rise)
  alpha(c,g,()=>{
    for(let i=0;i<18;i++){
      const a=x+sin(i+t*7)*r(47),z=y-2-r(15)+4*sin(t*13+i)
      rect(c,'#ae5a28',a,z,4+r(6),2)
      rect(c,'#ffdf89',a+1,z-1,1+r(4))
    }
  })
}
function windowLight(c,x,y,t){
  const g=span(t,.01,.29,.62,.92),drop=smooth(t,.28,.68),w=pulse(t,.21,.82)
  alpha(c,g,()=>{
    const b=y-105,L=['#3872c3','#70cef0','#ffda72','#d85159','#754da4']
    const frame=[x-32,y,x-32,b+37,x-26,b+21,x-13,b+9,x,b,x+13,b+9,x+26,b+21,x+32,b+37,x+32,y]
    poly(c,'#241e43',frame)
    for(let j=-3;j<=3;j++){
      const a=x+j*8,k=L[(j+5)%5],v=b+19+Math.abs(j)*8
      for(let i=0;v+12*i<y-9;i++){
        const Y=v+12*i
        poly(c,L[(j+i+5)%5],[a,Y-4,a+4,Y+1,a,Y+7,a-4,Y+2])
        rect(c,'#fff2caaa',a-1,Y,2,2)
      }
      const u=x+77+j*9,z=y+14-j*2
      poly(c,k+'58',[a-3,v,a+3,v,u+7,z,u-6,z])
      for(let i=0;i<3;i++){
        const X=u-i*21,Y=z-i*6
        poly(c,L[(i+5+j)%5]+'b8',[X-11,Y,X-2,Y-4,X+12,Y,X+1,Y+4])
      }
    }
    path(c,ink,frame,5);path(c,gold,frame,3);path(c,sun,frame)
    for(const d of [-1,1])path(c,gold,[x+d*17,y,x+d*17,b+41,x,b+18],2)
    glint(c,x,b+17,8)
    alpha(c,w,()=>{
      poly(c,'#23193988',[x,y,x+77,y-12,x+67,y,x+83,y+6,x+48,y+6,x+71,y+21,x+28,y+10])
      for(const d of [-1,1])wing(c,x+11*d,y-30-34*(1-drop),d,55*w,20+15*w,['#37274e','#6874b1','#c8cdec',sun])
    })
  })
  hero(c,'michael',x,y,smooth(t,.19,.48),47*(1-drop),'idle',0,t<.44?'#fff8d9aa':'')
  glint(c,x+10,y-6,9*pulse(t,.59,.86))
}
function codex(c,x,y,t){
  const f=span(t,.005,.25,.7,.96),q=smooth(t,.14,.58),fold=smooth(t,.6,.89)
  alpha(c,f,()=>{
    spill(c,x,y,85,'#292450aa','#9589f397',.1)
    // The spine unwinds from the book. Keep a solid silhouette behind
    // the stars so the muzzle stays legible over the lit parts of the sky.
    const neck=[]
    for(let j=0;j<=21;j++){
      const u=j*q/21
      const a=x+10+22*sin(7*u)+23*u,b=y-7-89*u+4*sin(u*8+t*9)
      neck.push(mix(a,x+14,fold),mix(b,y-39,fold))
    }
    const X=neck.at(-2),Y=neck.at(-1)
    alpha(c,1-fold,()=>{
      for(let j=2;j<neck.length;j+=2){
        const a=neck[j],b=neck[j+1],w=3+F(j*.19)
        oval(c,ink,a,b,w+2,w+2)
        oval(c,'#4b4293',a,b,w,w)
        rect(c,sky,a+1,b,w*.7,2)
        if(j%6===0)poly(c,'#a696f7',[a-w,b+4,a-w-5,b-6,a-3,b-3])
      }
      for(let i=3;i<20;i+=5)glint(c,neck[2*i],neck[2*i+1],3,sky)
      alpha(c,smooth(q,.27,.68),()=>{
        stamp(c,{k:ink,b:'#374188',p:'#8267cb',h:'#b4bcff',w:sun,g:gold},[
          'k............kk','khkk.......kkhk','kphhkk...kkhhk','.kbpphkkkhhpk',
          'kkkbpppppppbkk','.khpphphhphpppkk','..kbpppppppppppbkk',
          'kkkhpppkkkppppppbhkkkk','.kpppbkgwgkbbpphhhppphkk',
          '..kbbbbbkkbbbbpppbppkkpk','..kbpbbppppphhhhhhhhhhhk',
          '.kkpbbbbkkwkkwkkkkkwkkk','.kpbppbbk.k..k.....k',
          '.kbhppbbbk...kkkkkk','kbhpppbbbhkkkppphhk','kppppbbbbbppphhhkk',
          'kbpbbkbbbbkkkkkk','kbbbk.kkkk'
        ],X-18,Y-24,2)
        glint(c,X-1,Y-8,4,gold)
      })
    })
    for(const d of [-1,1]){
      const v=x+d*(17+13*q),z=y-16-31*q+sin(t*14+d)*7
      poly(c,ink,[v-9,z-9,v+3,z-14,v+10,z-9,v+5,z+9,v-8,z+12,v-5,z])
      poly(c,'#f8ca88',[v-7,z-8,v+2,z-12,v+8,z-8,v+4,z+7,v-6,z+10,v-3,z])
      poly(c,sun,[v+2,z-12,v+8,z-8,v+1,z-6])
      for(let j=0;j<3;j++)line(c,'#904444',v-2,z-3+j*3,v+4-j,z-5+j*3)
    }
  })
  hero(c,'merlin',x,y,smooth(t,.28,.68),10*(1-q))
  alpha(c,f,()=>book(c,x,y-4+7*t,26,t))
  glint(c,x+16,y-39,10*pulse(t,.72,.96),sky)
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
function winter(c,x,y,t){
  const f=span(t,.01,.24,.71,.97),q=smooth(t,.24,.65)
  alpha(c,f,()=>{
    const Y=y-85
    oval(c,'#31375a',x+15,Y,31,31);oval(c,'#b4d8fc',x+15,Y-1,29,29)
    oval(c,'#fffbd8',x+17,Y-2,26,26)
    const haze=random(381)
    for(let i=0;i<21;i++){
      const a=x+haze(107)-51*t,b=Y+7+haze(22)
      rect(c,'#58628b96',a,b,8+haze(19),3)
      rect(c,'#dfefff',a+2,b-1,2+haze(9))
    }
    const X=x-52+211*t,b=Y+7+5*sin(t*11)
    oval(c,'#10132770',X+11,y-14,33,6)
    sleigh(c,X,b,t)
    path(c,sky,[X-18,b+5,X+9,b+5,X+14,b],2)
    path(c,sun,[X+18,b-6,X+29,b-8,X+35,b-15,X+41,b-15])
    glint(c,X+43,b-12,3,'#ff3639')
    const r=random(151)
    for(let j=0;j<18;j++)rect(c,j%3?sun:sky,x-34+r(128),y-((r(90)+100-t*94)%91),2,2)
    for(const [dx,w,h] of [[-22,15,5],[-6,13,8],[9,15,4],[31,20,5],[51,9,9],[63,13,7]]){
      const a=x+dx+q*dx*.19,b=y+2+r(4)
      oval(c,'#586994',a,b,w+2,h)
      oval(c,'#b1dbf2',a,b-1,w,h-1)
      oval(c,'#fffcef',a-2,b-3,w-2,h-2)
      rect(c,'#feffeb',a+w-1,b-3,r(9)+3,2)
    }
    const X1=x+10+70*smooth(t,.38,.84),y1=y-55+52*smooth(t,.37,.69)-6*pulse(t,.67,.81)
    oval(c,'#25215099',X1,y+3,10,3)
    gift(c,X1,y1)
  })
  hero(c,'santa',x,y,smooth(t,.22,.43),67*(1-q*q),'walk',t*800)
  grit(c,x+18,y,ramp(t,.62,.96),31,'#a9d5f2',sun)
}
const sequences={loki:trick,ares:phalanx,hermes:messenger,athena:owl,apollo:lyre,poseidon:tide,hades:gates,anubis:tomb,michael:windowLight,merlin:codex,santa:winter,hercules:pillars}
export function entrance(c,s,x,y){
  const t=s.time/1160
  if(s.reduced||t>=1)return hero(c,s.id,x,y,1)
  sequences[s.id](c,x,y,t)
}
