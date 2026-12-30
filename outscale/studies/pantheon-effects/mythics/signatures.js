import {R,F,min,max,sin,cos,PI,abs,stamp,rect,line,path,poly,oval,alpha,ramp,smooth,layer,random} from './pixels.js'
import {foot,vertex,tile,glint,fragments} from './field.js'
import {mix,pulse,sky,haze,northern,raven,wing,disk,litStone,sun,gold,jade,ice,indigo} from './sky.js'
import {timing} from './events.js'

const portrait=new Image()
export async function preload(){
  portrait.src='assets/scene-zeus.webp'
  await portrait.decode()
}
// Lightning unwinds along the public path. Bright splits stay in place when
// the player pauses or rewinds, even while their leading tips advance.
function bolt(c,x,y,u,v,f,seed,size=4){
  if(f<=0)return
  const r=random(seed),n=max(5,R(Math.hypot(u-x,v-y)/7))
  const a=Math.atan2(v-y,u-x),dx=-sin(a),dy=cos(a)
  const points=[x,y]
  const forks=[]
  for(let i=1;i<=n;i++){
    const b=min(f,i/n),j=b===1?0:r(13)-6
    const X=R(mix(x,u,b)+j*dx),Y=R(mix(y,v,b)+j*dy)
    points.push(X,Y)
    if(i%4===2&&b<1){
      const side=r(2)?1:-1
      forks.push([X,Y,X+dx*side*9,Y+dy*side*9,X+dx*side*7-dy*6,Y+dy*side*7+dx*6,X+dx*side*19-dy*11,Y+dy*side*19+dx*11])
    }
    if(b===f)break
  }
  for(const twig of forks){
    path(c,'#6b67cf',twig,2)
    path(c,'#d9eaff',twig)
  }
  for(const [k,w] of [['#321f59',size+3],['#7d7bfc',size+1],['#acf5ff',size-1],['#fffbe0',1]]){
    path(c,k,points.map(p=>p-F(w/2)),w)
  }
}
let stripe
function thunderhead(c,t,power){
  if(!stripe){
    const art=layer(206,60)
    art.drawImage(portrait,0,29,portrait.width,portrait.width*.4,0,0,206,60)
    const data=art.getImageData(0,0,206,60),p=data.data
    const palette=[0x17152d,0x20204e,0x343397,0x3b53cb,0x6c80ed,0xa2b8fc,0xd3e9ff,0xffffe9]
    for(let i=0;i<p.length;i+=4){
      const index=F((p[i]*3+p[i+1]*4+p[i+2])/256)
      const col=p[i]>p[i+2]+32?[0x2b1b36,0x663638,0x94422a,0xc7622c,0xeb9c40,0xffc65d,0xffde97,0xffedcc][index]:palette[index]
      p[i]=col>>16;p[i+1]=(col>>8)&255;p[i+2]=col&255
    }
    art.putImageData(data,0,0)
    stripe=art.canvas
  }
  const width=R(smooth(t,52,291)*206)
  if(!width)return
  alpha(c,power,()=>{
    const r=random(125)
    const drift=R((1-power)*7)
    for(let i=0;i<206;i+=2){
      const a=i*2+4
      if(i>width)break
      const notch=R(sin(i*.2)*1.5)+r(5)
      const y=R(24-i*.063)+notch
      const h=R(79-abs(i-103)*.27)+r(5)
      rect(c,'#1e1c54',a,y-4,4,h+8)
      rect(c,'#afcfff',a,y-2,4,2)
      rect(c,i%6?'#ffe1a2':'#ada3e2',a,y+h,4,2)
      c.drawImage(stripe,i,F((60-h/2)*.5)+drift,2,F(h/2),a,y,4,h)
    }
    bolt(c,0,76,121,22,ramp(t,127,329),928,3)
    bolt(c,420,14,305,59,ramp(t,205,414),18,3)
  })
}
function chainGround(c,s,v,at,field){
  const t=s.time
  const focus=pulse(t,0,264,1080,1580)
  sky(c,field,s,focus*.93,pulse(t,526,873,1060,1460)*.68,304)
  thunderhead(c,t,pulse(t,44,235,551,875))
  for(const [i,u] of v.chain.entries()){
    const p=at(u),g=pulse(t,560+i*147,746+i*147,1080,1480)
    litStone(c,p.x,p.y,g,ice)
    if(g>0)alpha(c,g,()=>tile(c,s.day,u.x,u.y,ice+'91','#9bcaf52c'))
  }
}
function chain(c,s,v,at){
  const t=s.time,a=at(v.caster)
  glint(c,a.x-6,a.y-45,12*pulse(t,241,463,488,617),gold)
  const hits=v.chain
  const start=567,span=(timing.zeus-start)/hits.length
  for(let i=0;i<hits.length;i++){
    const src=i?at(hits[i-1]):a,dest=at(hits[i])
    const q=ramp(t,start+i*span,start+(i+1)*span)
    if(!q||t>1410)continue
    const x=src.x+(i?0:22),y=src.y-(i?29:32)
    alpha(c,1-smooth(t,1118,1410),()=>{
      bolt(c,x,y,dest.x,dest.y-29,q,781+i*63,6-i)
      glint(c,mix(x,dest.x,q),mix(y,dest.y-29,q),q<1?6:9-i,ice)
    })
    const j=ramp(t,1060,1390)
    if(j>0&&j<1)alpha(c,1-j,()=>{
      const r=random(12)
      for(let side of [-1,1]){
        const b=dest.x+side*(14+r(10))
        bolt(c,dest.x,dest.y-22,b,dest.y,1,455+i*48+side,3)
      }
    })
  }
}
// Etched head and bindings, drawn on the direction of travel.
function spear(c,x,y,factor,reach){
  c.save();c.translate(R(x),R(y))
  const pts=v=>v.map(a=>R(a*factor)),p=(k,...v)=>poly(c,k,pts(v))
  const tip=R(33*factor),end=min(reach,tip-2),h=R(3*factor)
  if(reach>tip){
    rect(c,'#261633',-reach,-h,reach-end,h*2+1)
    rect(c,'#844022',-reach,1-h,reach-end,2*h-1)
    rect(c,'#d5903c',-reach,1-h,reach-end,max(1,h*.6))
    rect(c,'#fff6b4',-reach,1-h,reach-end)
    for(let i=0;i<4;i++){
      const u=-R((38+i*4)*factor)
      rect(c,indigo,u,-h-1,R(3*factor),2*h+3)
      rect(c,gold,u,-h,R(2*factor),2*h)
      rect(c,sun,u,1-h,R(2*factor),1)
    }
  }
  p('#2f1b30',1,0,-18,-9,-32,-11,-28,-6,-42,-9,-36,0,-42,9,-28,6,-32,11,-18,9)
  p('#c26923',-1,0,-22,-9,-30,-9,-24,-4,-39,-7,-34,0,-39,7,-24,4,-30,9,-19,7)
  p(gold,-2,0,-23,-8,-31,-9,-25,-4,-37,-6,-34,0,-20,4)
  p(sun,-2,0,-25,-6,-28,-8,-21,-7)
  p('#74361d',-4,0,-30,-3,-34,0,-28,4)
  p('#3f81ac',-5,0,-28,-2,-32,0,-28,2)
  p(ice,-5,0,-28,-2,-32,0)
  path(c,sun,pts([-32,0,-28,-3,-23,0,-28,3,-32,0]))
  c.restore()
}
function rune(c,x,y,f){
  const p=[x-7,y+5,x,y-6,x+7,y+5,x,y+1,x-7,y+5]
  alpha(c,f,()=>{
    path(c,'#804226',p,3);path(c,sun,p)
    line(c,'#ffce65',x,y-6,x,y+8,2)
  })
}
function warning(c,s,v,amount){
  alpha(c,amount,()=>{
    for(let i=0;i<7;i++){
      const {x,y}=foot(s.day,i,v.lane)
      const [l,b]=vertex(s.day,i+.025,v.lane+.04),[r]=vertex(s.day,i+.975,v.lane+.04)
      const [u,w]=vertex(s.day,i+.025,v.lane+.94),[z]=vertex(s.day,i+.975,v.lane+.94)
      poly(c,'#11295090',[l,b,r,b,z,w,u,w])
      for(const [a,d,h] of [[l,r,b],[u,z,w-2]]){
        rect(c,'#694019',a,h-1,d-a,4)
        rect(c,'#fbb448',a,h,d-a,2)
        rect(c,'#fff3be',a+2,h,d-a-4)
        rect(c,'#aaecff',a+3,h+3,5)
        rect(c,'#aaecff',d-7,h+3,5)
      }
      rune(c,x,y-17,.97)
    }
  })
}
function gungnir(c,s,v,at,field){
  const t=s.time,next=s.phase==='next'
  const f=next?pulse(t,390,830,1390,1930):pulse(t,113,463,900,1519)
  if(!s.reduced){
    sky(c,field,s,f*.87,f*.66)
    northern(c,t/2200,s.day,f*.7)
    for(let side of [-1,1]){
      const q=next?ramp(t,100,1260):ramp(t,112,1300)
      const x=210+side*(135-240*q)
      alpha(c,f,()=>raven(c,x,69+side*18+sin(q*PI)*13,-side,1.15,q*1.9+.06*side))
    }
  }
  warning(c,s,v,next?1-smooth(t,1350,1750):smooth(t,848,1156))
}
function lance(c,s,v,at){
  const t=s.time
  if(s.phase==='cast'){
    const p=at(v.caster),target=at(v.hits[0].unit),q=ramp(t,636,866)
    glint(c,p.x+14,p.y-44,9*pulse(t,209,492,550,640),gold)
    if(q>0&&t<1050)alpha(c,1-smooth(t,900,1050),()=>{
      const x=mix(p.x+31,target.x,q),y=p.y-27
      for(let j of [-7,7])rect(c,ice+'d3',p.x+29,y+j,x-p.x-33,1)
      spear(c,x,y,.9,x-p.x-11)
    })
    fragments(c,target.x,target.y,ramp(t,864,1344),gold,12,18)
  }else{
    const p=foot(s.day,3,v.lane),q=smooth(t,806,1529)
    if(t>806&&t<1730)alpha(c,1-smooth(t,1468,1730),()=>{
      const x=mix(-12,610,q),y=p.y-22
      for(let i=0;i<8;i++){
        const l=(i+1)*29
        rect(c,i%2?'#88dffeb7':'#ffc44fb7',x-l-80,y-15+4*i,l,2)
      }
      spear(c,x,y,1.89,376)
    })
    for(let i=0;i<7;i++){
      const {x,y}=foot(s.day,i,v.lane)
      const k=ramp(t,919+i*52,1524+i*52)
      if(k>0&&k<1)alpha(c,1-k,()=>{
        path(c,'#34202f',[x-18,y-7,x-7,y-11,x-11,y-16,x+8,y-24,x+12,y-20,x+22,y-24],3)
        path(c,gold,[x-18,y-7,x-7,y-11,x-11,y-16,x+8,y-24,x+12,y-20,x+22,y-24])
      })
      fragments(c,x,y,k,ice,6,18)
    }
  }
}
// The Last Hour glass drains into the blade cue. The two chains shorten
// and draw the empty glass back up when the attack is over.
function glass(c,t){
  const q=smooth(t,60,412)*(1-smooth(t,1070,1520))
  if(q<=0)return
  const h=R(68-115*(1-q)),f=ramp(t,392,957)
  c.save();c.translate(210,h)
  for(const side of [-1,1]){
    for(let j=0;j<10;j++){
      const x=side*(20+j*13),y=-39-j*6
      line(c,'#141523',x,y,x+side*13,y-6,5)
      line(c,'#b87744',x,y,x+side*13,y-6,2)
      rect(c,'#ffd079',x,y,4,2)
    }
    rect(c,'#101821',side*24-3,-37,6,74)
    rect(c,'#98583a',side*24-2,-37,3,74)
    rect(c,'#ce8643',side*24-2,-37,1,74)
    for(let j of [-26,24])rect(c,gold,side*24-4,j,8,3)
  }
  for(let side of [-1,1]){
    c.save();c.scale(1,side)
    poly(c,'#112332',[-21,36,-19,21,-14,12,-3,0,3,0,14,12,19,21,21,36])
    path(c,'#519e9c',[-20,36,-17,21,-12,13,-2,0,2,0,13,13,17,21,20,36],2)
    path(c,'#b5f0da',[10,13,14,19,16,26,16,32],2)
    path(c,'#6fae91',[-16,30,-14,20,-11,17])
    rect(c,'#120f20',-32,34,64,11)
    rect(c,'#a45b33',-30,35,60,8)
    rect(c,'#fcbc62',-30,35,60,2)
    rect(c,'#583024',-30,40,60,2)
    rect(c,'#ffd67e',-24,43,48,1)
    poly(c,'#301f2b',[-7,38,0,31,7,38,0,46])
    poly(c,'#fa8d36',[-4,38,0,33,4,38,0,43])
    rect(c,sun,-1,35,2,5)
    c.restore()
  }
  // Width follows the inner contour of each bulb.
  for(let j=1;j<=33;j++){
    const w=min(15,max(1,F(j*.7)))
    if(j<34*(1-f)){
      rect(c,j<34*(1-f)-3?'#d27637':'#ffdf7f',-w,-j,w*2)
      if(j%3)rect(c,'#ffb448',-w+2,-j,2)
    }
    if(f<1&&f>0)rect(c,'#ffdd7e',F(t/80+j)%2-1,j,2)
    if(j>33-23*f){
      const a=min(w,F((j-33+23*f)*1.4)+1)
      rect(c,'#c55d2a',-a,j,a*2)
      rect(c,'#ffc966',-a,j,3)
    }
  }
  c.restore()
}
function lastHour(c,s,v,at,field){
  const t=s.time,p=at(v.hits[0].unit),f=pulse(t,0,379,1120,1717)
  sky(c,field,s,.96*f,.47*f)
  haze(c,t/1700,112,f,'#3e958c')
  glass(c,t)
  litStone(c,p.x,p.y,pulse(t,514,845,988,1390),'#72e9bd')
}
function blade(c,x,y,f,power){
  c.save();c.translate(R(x),R(y))
  // Draw the curved steel in rotated integer points, preserving every pixel.
  const a=mix(-.93,.86,f)
  const pair=(u,v)=>[R(u*cos(a)-v*sin(a)),R(u*sin(a)+v*cos(a))]
  const pt=p=>p.flatMap(([u,v])=>pair(u,v))
  const p=(k,...v)=>poly(c,k,pt(v))
  const ridge=[[-11,-23],[0,-27],[17,-25],[29,-18],[36,-8],[38,5],[32,20],[21,30],[7,36],[-8,37]]
  const belly=[[6,27],[15,17],[19,6],[17,-3],[9,-11],[-5,-12]]
  alpha(c,power,()=>{
    line(c,'#141826',...pair(-50,34),...pair(-6,-23),7)
    line(c,'#ad582f',...pair(-49,34),...pair(-6,-23),4)
    line(c,'#ffc26a',...pair(-48,33),...pair(-5,-23),1)
    p('#0c1523',...ridge,...belly)
    p('#537b89',[-7,-22],[2,-25],[18,-22],[29,-16],[35,-6],[35,6],[28,20],[17,29],[0,35],...belly)
    p('#9fe9d8',[-5,-15],[9,-15],[19,-8],[23,2],[21,14],[13,24],[2,32],...belly)
    path(c,'#edffe6',pt([[-4,-13],[9,-12],[18,-4],[20,6],[16,18],[8,27],[-7,36]]),2)
    path(c,'#ffb24b',pt([[-3,-24],[13,-23],[25,-18],[31,-11]]),2)
    for(let j=0;j<3;j++)line(c,gold,...pair(-17-j*3,-18+j*4),...pair(-10-j*3,-12+j*4),2)
  })
  c.restore()
}
function reap(c,s,v,at){
  const t=s.time,hit=v.hits[0],a=at(v.caster),b=at(hit.unit)
  const q=smooth(t,583,1112),f=pulse(t,563,726,952,1166)
  if(f>0){
    const x=mix(a.x+25,b.x-12,smooth(t,610,957)),y=a.y-32-27*sin(q*PI)+10*q
    alpha(c,f,()=>{
      const ang=mix(-.93,.86,q),u=x-46*cos(ang)-29*sin(ang),w=y-46*sin(ang)+29*cos(ang)
      poly(c,'#52ccaa60',[a.x+14,a.y-24,u,w-9,x,y-5,u,w+7])
      path(c,'#90e5c6',[a.x+15,a.y-22,u,w],2)
      for(let j=0;j<3;j++){
        const d=j*9
        path(c,'#489984',[u+d,w-4,u+d+7,w-8,u+d+13,w-5])
      }
    })
    blade(c,x,y,q,f)
  }
  const impact=pulse(t,912,981,1056,1314)
  alpha(c,impact,()=>{
    poly(c,'#0e1324',[b.x-31,b.y+2,b.x-7,b.y-31,b.x+23,b.y-57,b.x+6,b.y-24])
    line(c,'#ff7829',b.x-25,b.y-5,b.x+19,b.y-54,3)
    line(c,'#fff6a9',b.x-25,b.y-6,b.x+19,b.y-55)
    if(hit.unit.shield&&hit.hp===0)for(const side of [-1,1]){
      const u=b.x+side*(13+ramp(t,930,1250)*21)
      poly(c,'#83ccef',[u,b.y-31,u+side*7,b.y-29,u+side*9,b.y-13,u+side*2,b.y-23])
    }
  })
  if(hit.unit.name==='tin'&&t>=timing.reaper){
    fragments(c,b.x-6,b.y-12,ramp(t,957,1488),ice,8,14)
  }
  if(hit.hp===0){
    const rise=ramp(t,1050,1620)
    if(rise>0&&rise<1){
      const trails=[]
      for(let i=0;i<17;i++){
        const k=max(0,rise-i*.024)
        trails.push(b.x+sin(k*9)*10,b.y-23-78*k)
      }
      alpha(c,sin(PI*rise),()=>{
        path(c,'#1d4f51',trails,7);path(c,jade,trails,4);path(c,'#faffcf',trails,2)
        glint(c,trails[0],trails[1],7,jade)
      })
    }
  }
}
// A gold ankh with a lapis inset, raised from the downed ally's exact foot point.
function ankh(c,x,y,scale){
  c.save();c.translate(R(x),R(y))
  const p=(k,points)=>poly(c,k,points.map(n=>R(n*scale)))
  for(const [k,d] of [[indigo,3],['#ac451e',2],[gold,0]]){
    p(k,[-4-d,-3,-14-d,-16,-14-d,-26,-10-d,-35,0,-40-d,10+d,-35,14+d,-26,14+d,-16,4+d,-3,20+d,-6,20+d,5,d+5,3,7+d,33+d,-7-d,33+d,-5-d,3,-20-d,5,-20-d,-6])
  }
  p('#713321',[-9,-22,-5,-31,0,-34,6,-31,10,-21,6,-12,0,-5,-6,-13])
  p('#165772',[-7,-22,-5,-29,0,-32,5,-29,8,-21,5,-13,0,-7,-5,-13])
  p('#24a29c',[-7,-22,-5,-29,0,-32,5,-29,0,-9,-5,-13])
  p(sun,[-13,-21,-11,-31,-6,-36,0,-39,8,-35,1,-36,-7,-31])
  p(sun,[-19,-5,0,-2,19,-5,19,-2,-19,-1])
  p(sun,[-3,3,-2,3,-1,31,-6,31])
  p('#9a401d',[3,3,5,3,6,32,-1,32])
  p('#77331f',[-5,0,0,-5,6,0,0,7])
  p('#3ed9b5',[-3,0,0,-4,4,0,0,4])
  c.restore()
}
function rescue(c,s,v,at,field){
  if(!v.saved.length)return
  const t=s.time,target=at(v.saved[0])
  const f=pulse(t,615,936,1460,2120),open=smooth(t,850,1420)
  const q=pulse(t,800,1250,1460,1870)
  sky(c,field,s,f*.66,q,210)
  alpha(c,f,()=>{
    const y=R(116-58*open)
    c.save();c.beginPath();c.rect(0,0,420,s.day?135:121);c.clip()
    const dust=random(555)
    // The sun breaks over the river behind a row of stepped pylons.
    for(let side of [-1,1]){
      const x=210+side*101
      poly(c,'#804021',[x-54,141,x-41,69,x+41,69,x+54,141])
      rect(c,'#fec461',x-45,64,90,6)
      rect(c,'#59242a',x-40,70,80,4)
      rect(c,'#713224',x-47,62,94,3)
      rect(c,'#ffefa8',x-46,63,93)
      rect(c,'#b04c25',x-42,68,84,2)
      for(let i=-40;i<42;i+=5){
        rect(c,'#ffc56b',x+i,67,3,2)
        rect(c,'#0d433e',x+i,70,3,2)
      }
      for(let j=0;j<54;j++)rect(c,j%2?'#572029':'#a75124',x-39+dust(77),77+dust(42),1+dust(6),2)
      for(let j=-2;j<=2;j++){
        const u=x+j*16
        rect(c,'#60232c',u,81,8,55)
        rect(c,'#d58224',u,81,2,55)
        rect(c,'#ffdd73',u-2,78,11,3)
        rect(c,'#c06228',u+2,83,4,43)
        rect(c,'#ffaf3b',u+1,87,6,1)
        rect(c,'#184f49',u,82,8,3)
        rect(c,'#be6330',u-2,76,11,2)
        for(let i=0;i<4;i++)rect(c,'#883421',u+2,89+i*6,5,2)
        rect(c,'#e79842',u-2,116,12,2)
      }
    }
    for(let j=0;j<15;j++){
      const a=j*.43+t*.00013
      poly(c,'#fff19b64',[210,y,210+cos(a)*219,y+sin(a)*219,210+cos(a+.17)*219,y+sin(a+.17)*219])
    }
    oval(c,'#fa752b',210,y,49,49)
    oval(c,'#ffbc34',210,y,45,45)
    oval(c,'#ffec98',210,y,40,40)
    for(let i=0;i<18;i++){
      const u=dust(76)+172
      rect(c,'#ffaa407e',u,y+23+dust(19),7+dust(34))
    }
    for(let j=0;j<7;j++){
      const u=143+dust(68),b=104+dust(19)
      rect(c,'#fff8b6a1',u,b,21+dust(53),2)
      rect(c,'#ffdc67',u+6,b+2,16+dust(18))
    }
    c.restore()
    haze(c,t*.001,119,.95,'#ffd685')
  })
  alpha(c,q,()=>{
    const {x,y}=target
    for(const w of [28,16,7]){
      const b=R(108-12*open)
      poly(c,w>20?'#fda93457':w>10?'#ffe77566':'#fff1b38f',[210,b-12,210+w,b+11,x+w*.71,y,x-w*.71,y,210-w,b+11])
    }
    ankh(c,x,y-77+R((1-open)*52),.78)
  })
  litStone(c,target.x,target.y,q,gold)
}
function returnLife(c,s,v,at){
  if(!v.saved.length)return
  const t=s.time,p=at(v.saved[0]),a=at(v.caster)
  const f=pulse(t,911,1194,1491,1833)
  alpha(c,f,()=>{
    const pts=[]
    for(let i=0;i<18;i++){
      const q=i/17*smooth(t,950,1294)
      pts.push(mix(a.x+17,p.x,q),mix(a.y-38,p.y-12,q)-16*sin(q*PI))
    }
    path(c,'#b7491c',pts,4);path(c,gold,pts,3);path(c,sun,pts,1)
    glint(c,a.x+17,a.y-38,8,gold)
  })
  if(t>1100&&t<1890)for(let i=0;i<8;i++){
    const q=ramp(t,1100+i*39,1540+i*49)
    const u=p.x+cos(i*3)*17,h=p.y-q*43
    alpha(c,sin(PI*q),()=>{
      poly(c,gold,[u,h,u-4,h-7,u+1,h-12,u+3,h-5])
      rect(c,sun,u-1,h-8,2,6)
    })
  }
  glint(c,p.x,p.y-25,17*pulse(t,1380,1460,1505,1680),gold)
}
function incoming(c,s,v,at){
  for(const h of v.hits){
    if(h.phase!=='hit')continue
    const p=at(h.from),a=at(h.unit)
    const q=ramp(s.time,h.at-168,h.at)
    if(q<=0||q>=1)continue
    const x=mix(p.x-12,a.x,q),y=mix(p.y-28,a.y-24,q)-4*sin(PI*q)
    line(c,'#cd7341',x,y,x+11,y-2,2)
    line(c,'#ffdf7c',x,y,x+9,y-1)
    oval(c,'#241e33',x,y,4,4);rect(c,'#e2b481',x-2,y-2,3)
  }
}
export function backdrop(c,s,v,at,field){
  if(s.reduced){
    if(s.id==='odin'&&s.phase==='cast')warning(c,s,v,1)
    for(const h of v.hits){
      const k=h.k
      tile(c,s.day,k%7,F(k/7),h.loss?'#efac73':'#86ddff','#ffe17e3c')
    }
    return
  }
  if(s.id==='zeus')chainGround(c,s,v,at,field)
  if(s.id==='odin')gungnir(c,s,v,at,field)
  if(s.id==='reaper')lastHour(c,s,v,at,field)
  if(s.id==='ra')rescue(c,s,v,at,field)
}
export function foreground(c,s,v,at){
  if(s.id==='zeus')chain(c,s,v,at)
  if(s.id==='odin'){
    if(s.phase==='next')incoming(c,s,v,at)
    lance(c,s,v,at)
  }
  if(s.id==='reaper')reap(c,s,v,at)
  if(s.id==='ra'){
    incoming(c,s,v,at)
    returnLife(c,s,v,at)
  }
}
