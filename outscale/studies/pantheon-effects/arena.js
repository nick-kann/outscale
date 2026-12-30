import {R,F,sin,cos,min,max,PI,abs,random,layer,rect,line,path,poly,oval,alpha} from './pixels.js'
export const tile=(col,row)=>({x:72+72*col,y:210+54*row})
const gold='#ffdc82', ivory='#fff7c6'
function temple(c,x,y,k,lit,s=1){
  c.save()
  c.translate(x,y)
  c.scale(s,s)
  for(let i=0;i<3;i++)rect(c,k,-32+i*2,-2-i*2,64-i*4,3)
  for(let i=-24;i<=24;i+=8){
    rect(c,k,i,-32,4,26)
    rect(c,lit,i+3,-29,1,21)
    rect(c,k,i-1,-9,6,3)
    rect(c,k,i-1,-31,6,3)
  }
  rect(c,k,-28,-36,60,5)
  poly(c,k,[-31,-36,2,-48,35,-36])
  path(c,lit,[-30,-36,2,-48,34,-36])
  rect(c,lit,-27,-35,58)
  c.restore()
}
function coast(c,light,r){
  const sky=light?['#4c9cba','#6bbdcc','#9ed9cb','#ffe8aa','#fff1b8']:['#1a1635','#362047','#622947','#a33645','#ed563e']
  ;[0,28,57,83,100,576].slice(0,5).forEach((y,i)=>rect(c,sky[i],0,y,576,116-y))
  const sun=light?390:142
  for(let i=4;i>0;i--)oval(c,light?'#fffab72b':'#fe573b24',sun,57,40+i*13,40+i*13)
  oval(c,light?ivory:'#ff9151',sun,57,41,41)
  if(!light){
    for(let i=0;i<5;i++)rect(c,'#ff6046',sun-39+i*4,71+i*5,77-i*8,1+i)
    for(let i=0;i<82;i++)rect(c,'#fec69899',r(576),r(53),i%8?1:2)
  }
  for(let i=0;i<37;i++){
    const x=r(625)-36,y=7+r(90),w=15+r(55),k=light?'#ffefbd':'#351935'
    for(let j=0;j<6;j++)rect(c,k+(light?'96':'7a'),x+r(w)-j*4,y+j*2,w-r(10),1+r(3))
    rect(c,light?'#fff9cf':'#ff8652b3',x-w/2,y+12,w+24)
  }
  for(let j=0;j<3;j++){
    const k=(light?['#79b6ac','#4d8d8a','#285869']:['#823247','#482242','#261933'])[j]
    const hi=(light?['#a7cba8','#78ae91','#457b6c']:['#c64c4a','#833145','#492141'])[j]
    let a=0
    for(let x=0;x<576;x++){
      if(r(4)==0)a=r(5)-2
      const u=x+52*j
      const h=R(78+j*16+10*sin(u*.047)+7*cos(u*.08)+a-abs(x-288)*.075)
      rect(c,k,x,h,1,122-h)
      if(sin(u*.047)>0 && !r(3))rect(c,hi,x,h,1,1+r(6))
      if(j===2&& !r(5))poly(c,k,[x-3,h+3,x,h-r(13)-4,x+3,h+3])
    }
  }
  if(!light){
    temple(c,452,82,'#22152e','#b64a46')
    poly(c,'#22152e',[377,115,400,88,415,80,480,78,525,103,560,120])
    path(c,'#733147',[387,104,410,85,428,83,420,93,414,94,410,107],2)
    for(let i=0;i<21;i++)rect(c,r(2)?'#b93335':'#fe813d',r(560),105+r(12),2,2)
  }else{
    temple(c,123,84,'#38636b','#f8db90')
    poly(c,'#325462',[0,31,45,45,65,74,89,79,170,80,206,98,206,132,0,130])
    poly(c,'#325462',[410,121,434,70,485,68,550,28,576,21,576,122])
    for(const [x,y,w] of [[70,78,22],[99,81,6],[141,81,13],[164,83,18],[442,70,15],[468,68,6],[485,64,49]]){
      for(let i=0;i<w;i++){
        const k=['#82c9c3','#b4ece0','#67aeaf','#d1f8df'][r(4)]
        rect(c,k,x+i,y+r(2),1,130-y)
        rect(c,'#ecffe0',x+i,y,1,3+r(6))
        rect(c,'#fcffe89e',x+i,95+r(21),1,r(12))
      }
      for(let i=0;i<w;i++)oval(c,'#ccf6de',x+r(w),122,3+r(10),2+r(6))
    }
  }
  for(const [y,k] of (light?[[123,'#74c2b9'],[136,'#40969b'],[151,'#246279']]:[[120,'#692441'],[128,'#471d3c'],[145,'#201832']]))rect(c,k,0,y,576,170-y)
  for(let i=0;i<590;i++){
    const x=r(576),y=122+r(42)
    rect(c,light?'#d0fedc65':r(2)?'#b4434759':'#120f2d6a',x,y,1+r(28),1+r(2))
  }
  for(let i=0;i<88;i++)rect(c,light?'#fffada8c':'#ff794aae',sun+r(69)-40,121+r(39),r(34),1+r(2))
  for(const side of [0,1]){
    c.save()
    if(side){c.translate(576,0);c.scale(-1,1)}
    const k=light?'#183c4b':'#110f24', mid=light?'#416861':'#331c39', edge=light?'#ddba79':'#b44545'
    for(let j=0;j<5;j++){
      let x=r(74)
      poly(c,k,[x-9,146,x-7,84,x,53+r(30),x+9,95,x+11,146])
    }
    poly(c,k,[0,95,45,122,88,131,106,154,76,185,0,185])
    for(let i=0;i<60;i++){
      const x=r(112), y=117+F(x*.32)+r(25)
      rect(c,k,x,y,18,9)
      rect(c,mid,x+2,y,16,3)
      rect(c,edge,x+11,y,7)
    }
    for(const [x,y,w] of [[56,side?51:68,13],[11,12,22]]){
      rect(c,k,x,y,w,129-y)
      for(let i=x+2;i<x+w;i+=4)rect(c,mid,i,y,2,126-y)
      rect(c,edge,x+w-2,y,2,126-y)
      for(let i=0;i<3;i++){
        rect(c,k,x-2-i*2,y-3*i,w+4+i*4,4)
        rect(c,edge,x+w+i*2,y-3*i,2,3)
        rect(c,mid,x-i*2,y-3*i,w+i*4,1)
      }
      rect(c,k,x-3,123,w+6,8)
      rect(c,mid,x-3,123,w+6,2)
    }
    // wind-torn standards
    const X=32,Y=side?34:41
    path(c,k,[X,Y-3,X+22,Y-3],2)
    poly(c,side?'#a33243':'#177486',[X,Y,X+18,Y,X+18,Y+52,X+10,Y+44,X+6,Y+49,X,Y+60])
    rect(c,'#190d3277',X+3,Y,4,45)
    path(c,'#fcb465',[X+2,Y,X+2,Y+47,X+10,Y+39,X+16,Y+45,X+16,Y])
    poly(c,gold,[X+5,Y+20,X+10,Y+11,X+14,Y+20,X+10,Y+30])
    for(let i=0;i<120;i++){
      const x=r(side?118:98),y=r(28)-F(x*.22)
      const col=(light?['#224944','#36684c','#78a74e','#afc94d']:['#100f23','#1f142d','#381931','#642136'])[min(3,F((y+x*.22)/7))]
      oval(c,col,x,y,3+r(16),r(6)+1)
      rect(c,col,x+4,y+8,4,3)
    }
    c.restore()
  }
}
function flagstone(c,day,x,y,r){
  const k=day?['#659153','#719853','#739c56','#80a65d']:['#38304a','#40354f','#443950','#47394e']
  const i=r(4)
  poly(c,k[i],[x+1,y+5,x+5,y+1,x+67,y+1,x+71,y+4,x+71,y+49,x+66,y+52,x+5,y+52,x+1,y+49])
  const hi=day?'#aac566':'#736078',lo=day?'#426747':'#2c253d'
  rect(c,hi,x+5,y+1,62,2)
  rect(c,lo,x+4,y+50,63,2)
  rect(c,hi,x+1,y+5,1,42)
  for(let j=0;j<(day?21:12);j++){
    const u=x+4+r(55),v=y+3+r(44)
    rect(c,r(2)?'#ffffad12':'#160b321a',u,v,3+r(11),1+r(3))
  }
  if(day){
    for(let j=0;j<12;j++){
      const u=x+5+r(62),v=y+6+r(46)
      rect(c,'#426f44',u-3,v,6)
      for(let i=-1;i<=1;i++)line(c,r(2)?'#9db953':'#4d8548',u,v,u+2*i,v-1-r(4))
      if(!r(10))rect(c,'#ffe48f',u-2,v-3,2,2)
    }
  }else{
    for(let j=0;j<4;j++){
      const u=x+r(55)+5,v=y+1+r(2)
      rect(c,'#4a394d',u,v,r(13),2)
      rect(c,'#977281',u-1,v,r(6))
    }
    if(!r(2)){
      const u=x+18+r(32),v=r(2)?1:51,d=v===1?1:-1
      const p=[u,y+v,u-8,y+v+d*7,u-5,y+v+d*8,u-12,y+v+d*14]
      path(c,'#72576a',p.map((n,i)=>i%2?n+1:n))
      path(c,'#261f36',p)
    }
  }
}
function brazier(c,x,y,r){
  for(let i=4;i>0;i--)oval(c,'#ff52241a',x,y-8,i*15,i*11)
  rect(c,'#171327',x-5,y,11,20)
  rect(c,'#78343a',x-3,y,6,16)
  rect(c,'#ff9c42',x-3,y,2,11)
  for(let i=0;i<3;i++){
    rect(c,'#26162c',x-12+i*3,y+3*i,25-i*6,4)
    rect(c,'#cb5e39',x-10+i*3,y+3*i,20-i*6)
  }
  for(let i=0;i<3;i++){
    const k=['#ff4920','#ffac27','#fff89e'][i],h=32-i*9
    poly(c,k,[x-8+i,y,x-11+i*2,y-h*.66,x-5+i,y-h*.45,x+2,y-h,x+4,y-h*.4,x+11-i*2,y-h*.7,x+7-i,y])
    rect(c,k,x-9+i*2,y-h-2+r(7),2,3)
  }
}
export function arena(day){
  const c=layer(),r=random(456+day)
  coast(c,day,r)
  rect(c,day?'#204b44':'#140e22',0,164,576,412)
  for(let x=0;x<576;x+=24){
    const k=day?'#567566':'#433043'
    for(const y of [158,545]){
      rect(c,k,x,y,23,22)
      rect(c,day?'#abc28a':'#957068',x,y,23,3)
      rect(c,day?'#364f48':'#21182e',x+3,y+8,3,14)
    }
  }
  for(let i=0;i<7;i++)for(let j=0;j<7;j++){
    const x=36+i*72,y=166+j*54
    flagstone(c,day,x,y,r)
    // Sparse pools of reflected light on the wet stones.
    if(!day){
      for(let n=0;n<13;n++){
        const u=x+4+r(54),v=y+r(47)+3
        const l=max(0,1-abs(u-142)/88)*max(0,1-(v-165)/179)
        alpha(c,l,()=>rect(c,'#d65a4988',u,v,r(14)+2,r(2)+1))
      }
    }
    const d=min(i,6-i,j,6-j)
    if(d<2)rect(c,day?'#132d4436':'#0e0e2b29',x,y,72,54)
    if(i===0||i===6){
      const h=i?'#ff745b':'#53ebec',t=x+(i?69:1)
      rect(c,h,t,y+3,2,48)
      rect(c,h+'30',i?x+59:x+3,y+4,10,46)
      poly(c,h,[t,y+17,t+(i?-6:8),y+26,t,y+35])
    }
  }
  for(const x of [0,543]){
    for(let j=0;j<17;j++){
      rect(c,day?'#476353':'#32233a',x,165+j*23,33,21)
      rect(c,day?'#8d9c65':'#765363',x+3,165+j*23,26,2)
      rect(c,day?'#2a4d48':'#21182e',x+8,169+j*23,17,15)
    }
    for(const y of [176,360,545])brazier(c,x+16,y,r)
  }
  for(let i=0;i<420;i++){
    const x=r(582),y=F(555+sin(x/30)*6+15-abs(x-288)*.048)+r(21)
    const k=(day?['#233e40','#396047','#668443','#a7b943']:['#120f24','#28162f','#451e33','#882c39'])[y>568?r(2):r(4)]
    oval(c,k,x,y,3+r(10),1+r(4))
    line(c,k,x,y,x+r(11)-5,y-3-r(7),2)
    if(!r(9))rect(c,day?'#ffe397':'#ff7642',x,y-7,3,2)
  }
  return c.canvas
}
