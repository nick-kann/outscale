import {R,F,sin,cos,PI,min,max,rect,stamp,path,line,oval,poly,alpha,random,smooth,ramp} from './pixels.js'
import {pose,drawCel,shadow,glint,fragments} from './field.js'
import {mix,light,dust,vapor,feather,lily,sunDisk,snake,ink,sun,gold,red,brass,mint,ice,steel} from './detail.js'
import {classic} from './classic.js'

function actor(c,id,x,y,t,dy=0,tint='',dx=0){
  shadow(c,x,y,t)
  alpha(c,t,()=>drawCel(c,pose(id,'idle',0,tint),x+dx,y+dy))
}
function tin(c,x,y,t){
  const click=smooth(t,.03,.32),p=sin(PI*ramp(t,.32,.53))
  actor(c,'tin',x,y,click,6*(1-click)-2*p)
  if(!p&&t<.32)return
  vapor(c,x-10,y-37,ramp(t,.26,.87),'#9ca3b9',4)
  glint(c,x+3,y-22,6*sin(PI*ramp(t,.27,.64)),ice)
  for(let j=0;j<3;j++){
    const f=ramp(t,.2+.09*j,.65+.09*j)
    if(!f||f===1)continue
    const u=x+13+10*f,b=y-17+17*f-10*sin(f*PI)
    oval(c,ink,u,b,2,2);rect(c,ice,u-1,b-1,3,2)
  }
}
function sea(c,x,y,t){
  const q=smooth(t,.04,.44),s=ramp(t,.2,.93)
  alpha(c,sin(t*PI),()=>{
    // A whale fluke breaks the surface behind the captain.
    const a=x+18+17*s,b=y-24-29*sin(PI*s)
    stamp(c,{k:ink,h:ice,w:sun,b:'#427ca5',d:'#193e60'},[
      'kk..................kk','khhkk.............kkhk','.kwhhkkk.......kkkhhk',
      '.kbhhhhhkk...kkhhhhbk','..kdbbbbhhk.khhbbbddk','...kkddbbbhkhbbbddkk',
      '.....kkkdbbhbbdkkk','........kdbbbdk','.........kbddk','.........khbdk',
      '........khbbdk','........khbbbdk','.......khhhbbbdk'
    ],a-22,b,2)
    oval(c,'#163952c2',x,y,29,5)
    for(let i=0;i<7;i++)rect(c,i%2?ice:'#589cbc',x+sin(12*i+t)*17,y+sin(i*3)*3,7)
  })
  actor(c,'ahab',x,y,q,-6*(1-q))
  alpha(c,sin(s*PI),()=>{
    for(const d of [-1,1]){
      const a=x+d*(9+17*s),b=y-(d>0?19:9)*sin(PI*s)
      stamp(c,{b:'#245578',w:sun,f:ice,h:'#518fc2'},[
        '.......ww','....ffw','...fhb..f','..whb','..fhb..w','.fhbhhf','..bhhfb','bbhhb'
      ],a-4,b)
      for(let j=0;j<7;j++){
        const u=mix(x+d*6,a,j/7),v=mix(y,b+4,(j/7)**2)
        rect(c,'#2a6385',u,v,5,4);rect(c,ice,u,v,3)
      }
      if(d>0)for(let i=0;i<5;i++)rect(c,ice,a+sin(i*3)*9,b-3-i%3*4,2,2)
    }
  })
  glint(c,x+17,y-41,4*sin(PI*ramp(t,.34,.74)),ice)
}
function moon(c,x,y,t){
  const q=smooth(t,.02,.36)*(1-smooth(t,.54,.95)),b=y-24-27*q
  alpha(c,q,()=>{
    for(let i=0;i<24;i++){
      const a=x-36+((i*17+31*t)%56),v=b+17*sin(i*8)
      rect(c,'#7589b5a3',a,v,3+i%9,2)
      if(i%3)rect(c,'#d4e5ffba',a+2,v-1,4)
    }
    oval(c,'#6677ab',x-6,b,16,16);oval(c,'#a6bbdf',x-6,b-1,15,15)
    oval(c,'#fdf3cf',x-7,b-2,14,14)
    for(const [i,j,w] of [[-15,-7,4],[-9,-10,2],[-14,3,2],[-1,5,3],[2,0,1]])
      oval(c,'#c5babe',x+i,b+j,w,w*.7)
    for(let j=0;j<6;j++)rect(c,'#52607ab0',x-24+sin(j*7+t*4)*12,b+6+j*2,22+j*3,2)
    // The silhouette howls into the moon before the wolf lands.
    stamp(c,{k:'#151930',h:'#637998',b:'#324461',w:red},[
      '...........kk','.........kkhk','.....k.kkhhk','....khkkwkk','...khbkkk.kk',
      '...kbbkkkkk','..khbbkkk','..khbkkkk','.khbbkkkkk','khbk.kkk.kk','k....kk'
    ],x-19,b-12,2)
    light(c,x,y,25,'#aeccff75',.34)
  })
  const f=smooth(t,.21,.57)
  actor(c,'werewolf',x,y,f,-7*sin(PI*f),t<.42?'#111127ef':'')
  for(const d of [-1,1])vapor(c,x+d*(10+t*10),y+3,ramp(t,.29,.99),'#6679a0',5)
  alpha(c,sin(PI*ramp(t,.41,.89)),()=>{
    for(let i=0;i<3;i++){
      const a=x+12+i*6,b=y-33+i*5,u=smooth(t,.41,.62)
      path(c,'#581e39',[a,b,a+7*u,b-17*u,a+19*u,b-29*u],4)
      path(c,'#ff664b',[a,b,a+7*u,b-17*u,a+19*u,b-29*u],2)
    }
  })
  glint(c,x+9,y-40,4*sin(PI*ramp(t,.43,.81)),red)
}
function banner(c,x,y,t){
  const q=smooth(t,0,.4)*(1-smooth(t,.55,.96))
  const b=y-36-13*q
  alpha(c,q,()=>{
    light(c,x,y-3,32,'#ffde8382',.4)
    for(const d of [-1,1]){
      const a=x+21*d
      for(let i=0;i<9;i++){
        const z=a-d*i,v=b+sin(i*.45+t*11)*3
        rect(c,i%3?'#344484':'#27335b',z,v,2,23-i)
        rect(c,gold,z,v,2,2);rect(c,gold,z,v+21-i,2,2)
      }
      line(c,ink,a,y-2,a,b-6,3);line(c,gold,a,y-2,a,b-6)
      lily(c,a-4*d,b+9)
      glint(c,a,b-5,4)
    }
  })
  actor(c,'joan',x,y,smooth(t,.11,.45),0,t<.36?'#ffe0a478':'')
  glint(c,x,y-24,6*sin(PI*ramp(t,.27,.78)))
}
function maze(c,x,y,t){
  const q=smooth(t,.04,.45)
  alpha(c,1-smooth(t,.54,.97),()=>{
    for(const run of [[-31,2,-29,-14,-13,-14,-14,-8,-22,-8],[-24,4,-8,4,-6,-10,6,-10],[3,3,22,3,26,-6,15,-6,14,-2],[10,-13,32,-13,31,-9]]){
      const z=run.slice(0,2+2*F(q*(run.length/2-1))).map((n,i)=>n+(i%2?y:x))
      path(c,ink,z,4);path(c,'#97563b',z,2)
      for(let i=2;i<z.length;i+=2)rect(c,'#efb55b',z[i],z[i+1],4)
    }
  })
  const f=smooth(t,.13,.54)
  actor(c,'minotaur',x,y,f,-13*(1-f*f))
  dust(c,x,y,ramp(t,.47,.99),'#b38772')
  fragments(c,x,y,ramp(t,.48,.92),'#e3833b',10,17)
}
function wings(c,x,y,t){
  const f=smooth(t,.04,.55),p=ramp(t,.13,.95)
  light(c,x,y,28,'#d9bfff5c',.33)
  actor(c,'pegasus',x,y,f,-28*(1-f),t<.3?'#eefcff97':'')
  alpha(c,sin(PI*p),()=>{
    for(let i=0;i<6;i++){
      const d=i%2?1:-1,b=F(i/2)
      feather(c,x+d*(11+b*3+p*9),y-29+p*32-7*b+sin(i+5*p)*5,.75,d)
    }
  })
  dust(c,x,y,ramp(t,.45,.96),'#b7acc0',16)
}
function lyre(c,x,y,t){
  const q=smooth(t,.04,.48),a=q*(1-smooth(t,.57,.97))
  const b=y-29-28*q
  alpha(c,a,()=>{
    light(c,x,b,42,'#ffd45187')
    light(c,x,y-4,38,'#ffde696d',.45)
    sunDisk(c,x,b,15,t*.54)
    for(const d of [-1,1]){
      const p=[x+6*d,y-5,x+16*d,y-10,x+26*d,y-25,x+26*d,y-38,x+20*d,y-44,x+17*d,y-39]
      path(c,ink,p,5);path(c,brass,p,4);path(c,gold,p,3);path(c,sun,p)
      for(let j=0;j<3;j++){
        const z=x+(10+4*j)*d
        path(c,j%2?gold:sun,[z,y-12,z+sin(t*38+j)*2,y-22,z,y-34])
      }
      path(c,brass,[x,y-35,x+d*25,y-35],4);path(c,gold,[x,y-35,x+d*25,y-35],2)
    }
  })
  actor(c,'apollo',x,y,smooth(t,.24,.55),0,t<.47?'#ffc844be':'')
  glint(c,x+18,y-29,7*sin(PI*ramp(t,.47,.82)))
}
function war(c,x,y,t){
  const a=smooth(t,.035,.35)*(1-smooth(t,.67,.96))
  alpha(c,a,()=>{
    light(c,x,y-2,38,'#ea3b3291',.47)
    for(const d of [-1,1])for(let j=0;j<2;j++){
      const q=smooth(t,.04+.09*j,.32+.09*j)
      const z=x+d*(22-j*10),b=y-52-13*j-33*(1-q)
      const base=y-5-33*(1-q)
      line(c,ink,z,base,z,b,4);line(c,brass,z,base,z,b,3);line(c,gold,z,base,z,b)
      poly(c,ink,[z-4,b,z+1,b-11,z+6,b,z+1,b+5])
      poly(c,sun,[z-2,b,z+1,b-9,z+1,b+3])
      poly(c,gold,[z+1,b-9,z+4,b,z+1,b+3])
      for(let i=0;i<12;i++){
        const h=b+5+sin(t*17+i*.42)*2
        rect(c,i%5===0?'#80233b':'#cd2527',z+i*d,h,1,18-i)
        rect(c,'#ff9453',z+i*d,h,1,1)
      }
    }
  })
  actor(c,'ares',x,y,smooth(t,.25,.55),-10*(1-smooth(t,.23,.52)),t<.46?'#fa6d4a8b':'')
  dust(c,x,y,ramp(t,.45,.88),'#bb6b45',24)
  fragments(c,x,y-1,ramp(t,.46,.97),gold,10,20)
}
function trick(c,x,y,t){
  const q=smooth(t,.02,.5),f=q*(1-smooth(t,.6,.96))
  alpha(c,f,()=>{
    light(c,x,y,36,'#67ffc08a',.47)
    for(const d of [-1,1]){
      const p=[]
      for(let i=0;i<=30;i++){
        const u=i/30*q
        p.push(x+d*(4+sin(PI*u)*21+sin(u*10+t*9)*3),y-3-u*51)
      }
      snake(c,p,-d)
    }
  })
  const h=smooth(t,.18,.62)
  for(const d of [-1,1])actor(c,'loki',x,y,h*(.5+.5*h),0,h<.94?'#4dce9694':'',d*(1-h)*15)
  glint(c,x+16,y-27,7*sin(PI*ramp(t,.43,.83)),mint)
}
const custom={hercules:pillars,ahab:sea,tin,werewolf:moon,joan:banner,minotaur:maze,pegasus:wings,apollo:lyre,ares:war,loki:trick}
export function summon(c,s,x,y,t){
  if(s.reduced||t>=1)return actor(c,s.id,x,y,1)
  if(custom[s.id])return custom[s.id](c,x,y,t)
  const dy=s.id==='blackbeard'?-2*sin(PI*ramp(t,.17,.38)):0
  actor(c,s.id,x,y,smooth(t,0,.23),dy)
  classic(c,s.id,x,y,t,s.id==='david'?43:48)
}

// The Pillars of Hercules. Weight comes from the resistance of the two
// bronze columns as their bases scrape apart. Keep the silhouette in front.
function pillars(c,x,y,t){
  const emerge=smooth(t,.015,.24),push=smooth(t,.225,.58)
  const sink=smooth(t,.65,.96),f=emerge*(1-sink)
  const z=y-3,h=R(58*f)
  if(h>0){
    const dark='#35202b',patina='#37736f',edge='#8eb59a',copper='#ce8446'
    for(const d of [-1,1]){
      const X=R(x+d*(7+17*push)),Y=z-h
      const scratch=ramp(t,.28,.91)
      alpha(c,f,()=>{
        poly(c,'#140d254c',[X-6,z-2,X+6,z-2,X-5,z+6,X-17,z+4])
        oval(c,'#23192acc',X,z,9,2)
        if(push>0){
          line(c,'#382637',x+d*7,z+2,X,z+2,2)
          line(c,'#dcaa71',x+d*7,z+2,X,z+2)
        }
        // Flutes and capital are uncovered by the same ground plane.
        c.save()
        c.beginPath()
        c.rect(X-10,Y-1,21,h+2)
        c.clip()
        rect(c,dark,X-6,Y+2,13,58)
        rect(c,patina,X-5,Y+6,11,46)
        for(let i=-4;i<=4;i+=4){
          rect(c,'#1d464d',X+i,Y+8,2,43)
          rect(c,edge,X+i-1,Y+8,1,42)
        }
        for(const [off,w,n] of [[0,9,5],[4,7,3],[48,7,4],[52,9,6]]){
          rect(c,dark,X-w,Y+off,2*w+1,n+1)
          rect(c,'#885032',X-w+1,Y+off+1,2*w-1,n-1)
          rect(c,copper,X-w+1,Y+off+1,w+3,n-2)
          rect(c,'#ffdf8d',X-w+1,Y+off+1,w+2,1)
        }
        for(const b of [12,42]){
          rect(c,dark,X-5,Y+b,11,3)
          rect(c,copper,X-4,Y+b+1,9)
        }
        path(c,dark,[X,Y+19,X+5,Y+26,X,Y+33,X-5,Y+26,X,Y+19],2)
        path(c,gold,[X,Y+19,X+5,Y+26,X,Y+33,X-5,Y+26,X,Y+19])
        c.restore()
        if(scratch>0&&scratch<1)for(let i=0;i<3;i++){
          const u=scratch*(1+i*.18)
          if(u>1)continue
          const a=X+d*(6+u*(4+i)),b=z+1+i-5*sin(PI*u)
          rect(c,'#302435',a,b,3,2)
          rect(c,'#e7bb78',a,b,2)
        }
      })
    }
  }
  const step=smooth(t,.3,.71)
  if(step>0){
    shadow(c,x,y,step)
    const gait=t<.7?'walk':'idle'
    alpha(c,smooth(t,.28,.47),()=>drawCel(c,pose('hercules',gait,(t-.3)*1400,t<.41?'#281935ba':''),x-6*(1-step),y-5*(1-step)))
  }
}
