import {pose,shadow,drawCel} from './field.js'
// Shared pixel vocabulary. All distances are in logical board pixels.
import {stamp,ramp,smooth,sin,cos,PI,abs,R,F,rect,line,poly,path,oval,alpha,random,max,min} from './pixels.js'
export const mix=(a,b,t)=>a+(b-a)*t
export const gold='#ffca51',sun='#fffbcd',brass='#ad542c',ink='#241829',mint='#99fff1'
export function light(c,x,y,r,k,flat=1){
  // Deliberate lighting bands, snapped to scan lines.
  for(const n of [1,.76,.51,.31])alpha(c,.24,()=>oval(c,k,x,y,n*r,n*r*flat))
}
export function part(c,x,y,dir,scale,fn){
  c.save()
  c.translate(R(x),R(y))
  const pts=p=>p.map((a,i)=>a*scale*(i%2?1:dir))
  fn((k,p)=>poly(c,k,pts(p)),(k,p,w=1)=>path(c,k,pts(p),w))
  c.restore()
}
// A curling breaker with a dark hollow and a forked, torn lip.
// Rise, pitch and run-out are separate so the profile can also fit a small inlet.
export function breaker(c,x,y,dir,size,t){
  const roll=sin(t*PI),lean=12*t
  if(size<.05)return
  part(c,x,y,dir,size,(fill,edge)=>{
    const lip=lean+6,tip=lip+12
    fill('#102944',[-27,0,-23,-5,-15,-23,-12,-35,-7,-42,lip-2,-46,tip,-41,tip+4,-30,tip-4,-35,lip,-31,lip-4,-25,lip-5,-17,lip+1,-9,tip+6,-2,tip+8,2,0,6])
    fill('#10517a',[-25,-1,-17,-17,-10,-36,lip-2,-43,tip,-40,tip+1,-36,lip,-34,lip-7,-25,lip-8,-17,lip-3,-9,tip+3,0,0,4])
    fill('#0c93a5',[-26,-2,-20,-9,-14,-25,-7,-38,lip-2,-44,tip,-40,lip-2,-34,lip-10,-22,lip-13,-8,lip-10,-4,-5,3])
    fill('#28cebf',[-22,-6,-16,-18,-12,-34,-9,-36,-10,-31,-3,-39,lip,-43,tip,-40,lip,-37,lip-9,-28,-9,-13,-4,-26,-7,-10,-14,-3])
    fill('#a3f4e5',[-16,-22,-14,-35,-10,-34,-10,-40,-6,-39,-6,-44,1,-42,lip-2,-47,lip+6,-46,tip,-42,tip+5,-34,tip+4,-28+roll*6,tip+1,-32,tip,-37,lip+6,-37,lip+7,-33,lip,-36,lip-6,-32,lip-6,-36,-5,-31,-5,-36,-11,-29])
    edge('#fffde0',[-15,-33,-11,-39,-6,-38,-5,-42,1,-41,lip-2,-46,lip+4,-46,tip,-41,tip+4,-34],2)
    edge('#e4ffed',[lip+4,-40,tip-3,-41,tip-4,-36,tip,-37,tip,-33],2)
    edge('#55dacc',[-21,-2,-17,-6,-12,-17,-14,-10,-9,-15],2)
    edge('#44bace',[lip-5,-32,lip-8,-27,lip-9,-20,lip-6,-11,lip+4,-4],2)
    edge('#caffec',[lip-12,-17,lip-9,-9,lip-2,-5])
    edge('#30aaba',[-13,2,-5,-1,3,0,7,-2,13,1,tip+3,0],3)
    edge('#caffee',[-20,0,-11,-1,-5,2,4,0,9,2,16,0,19,-3,tip+6,-1],2)
    for(let j=0;j<7;j++){
      const z=(j*.323+t)%1,a=lip-7+j*3+z*10
      const b=-40+z*z*18-sin(z*PI)*((j%3)*4+6)
      edge(j%2?mint:'#fffce0',[a,b,a+2,b+z*3],j%2?2:1)
    }
  })
}
export function wet(c,x,y,r,t){
  const rand=random(370)
  oval(c,'#1433589b',x,y,r,r*.26)
  oval(c,'#0899b66f',x,y-1,r*.92,r*.2)
  for(let i=0;i<17;i++){
    const a=rand(100)+t*(i%2?.18:-.12),f=r*(.4+rand(58)*.01)
    rect(c,i%4?'#45cdc7':'#fffee1',x+cos(a)*f-3,y+sin(a)*f*.25,3+rand(6),i%5?1:2)
  }
}
export function chain(c,x,y,X,Y,sag,k=brass){
  const n=max(1,R(Math.hypot(x-X,y-Y)/4))
  for(let i=0;i<=n;i++){
    const f=i/n,a=mix(x,X,f),b=mix(y,Y,f)+4*sag*f*(1-f)
    const w=i%2?5:4,h=i%2?4:5
    rect(c,ink,a-2,b-2,w+1,h+1)
    rect(c,k,a-1,b-1,w-1,h-1)
    rect(c,i%2?sun:'#ffd57e',a-1,b-1,2)
    if(i%2)rect(c,ink,a,b,2)
  }
}
export function gift(c,x,y,d=1){
  stamp(c,{o:ink,g:'#266056',b:'#c21934',r:'#ed3740',f:'#ff9173',s:sun,y:gold},[
    '...oy.oy...','..oysyyyo..','.ooooyoooo.','offrsyyrrro','orrrsyybbbo','.oggsyyggo.','.orrsyybro.','.orrsyybro.','.obbsyybbo.','.ooooooooo.'
  ],x-5*d,y-5*d,d)
}
export function book(c,x,y,r,f){
 for(const d of [-1,1]){
   for(let i=0;i<=r;i++){
     const u=i/r,b=y-R(5*sin(PI*u)+3*u+5*sin(f*10)*u),a=x+i*d
     rect(c,'#3d1c27',a,b-4,1,15);rect(c,'#a94933',a,b+6,1,4)
     rect(c,'#c68847',a,b-3,1,11);rect(c,'#ffe190',a,b-3,1,9)
     rect(c,sun,a,b-3,1,2)
     if(i%4&&i>2&&i<r-1)for(const k of [0,3])rect(c,'#8b502d',a,b+k)
   }
 }
}
export const red='#e63d36',sky='#a6e8ff'
export const pulse=(t,a,b)=>sin(PI*ramp(t,a,b))
export const span=(t,a,b,d,e)=>smooth(t,a,b)*(1-smooth(t,d,e))
// A band of light travels out from a contact point along the paving.
// Break up the distant edge and reserve the pale centers for reflections.
export function spill(c,x,y,reach,k,col,slant=0){
  const rand=random(471)
  for(let i=0;i<18;i++){
    const row=i-9,u=1-Math.abs(row)/10
    const w=R(reach*u*(.75+rand(25)/100)),v=R(y+row*1.6)
    if(w<2)continue
    const off=rand(9)-4
    line(c,k,x-11+off,v,x+w,v+slant*w,1,2)
    if(i%3&&w>13)line(c,col,x+off,v,x+w*(.26+u*.29),v+slant*w*.45,1,1)
  }
}
export function grit(c,x,y,t,reach,k='#cb8651',dust='#f6c988'){
  if(t<=0||t>=1)return
  const rand=random(9264)
  for(let j=0;j<12;j++){
    const d=j%4?1:-1,u=1-(1-t)**2
    const X=x+d*(6+u*(9+rand(reach))),Y=y+rand(11)-5,h=rand(24)+3
    const r=(1+rand(3))*(1-t*t)
    const v=Y-h*(t<.65?sin(PI*t/.65):.2*sin(PI*(t-.65)/.35))
    oval(c,'#23172c77',X,Y,r+1,1)
    rect(c,ink,X-r,v-r,r*2+1,r*2)
    rect(c,k,X-r,v-r,2*r,r+1)
    rect(c,dust,X-r,v-r,r+1,1)
  }
}
// Folded vanes, with overlapping tips cut into the lower edge.
export function wing(c,x,y,d,w,h,colors=['#2c2041','#856368','#f2b355','#fff6d7']){
  const [dark,low,mid,hi]=colors
  part(c,x,y,d,1,(fill,edge)=>{
    for(let i=0;i<=6;i++){
      const q=i/7,a=w*(1-q*.61),b=-h+(h*.84+20)*q
      const p=[0,0,a*.42,b*.6-3,a,b-6,a-3,b+2,a*.74,b+9,a*.37,b*.47+8,5,7]
      fill(dark,p)
      fill(low,[2,0,a*.45,b*.6-2,a-2,b-3,a*.74,b+7,a*.4,b*.46+6,6,5])
      fill(mid,[2,-1,a*.46,b*.59-2,a-3,b-2,a*.69,b+5,5,3])
      edge(hi,[5,-1,a*.49,b*.6,a-3,b-2],2)
    }
    edge(mid,[1,1,w*.19,-7,w*.4,-h*.49],5)
    edge(hi,[2,1,w*.19,-7,w*.4,-h*.49],2)
  })
}
export function shield(c,x,y,r,hue='#8b2030',stud=0){
  for(const [i,k] of [[0,ink],[2,brass],[3,gold],[5,'#652437'],[6,hue]])oval(c,k,x,y,r-i,r-i)
  path(c,sun,[x-r+3,y-3,x-r*.72,y-r*.56,x-r*.34,y-r+4,x+1,y-r+3],2)
  const s=r*.46
  path(c,ink,[x-s,y+s,x,y-s,x+s,y+s],4)
  path(c,gold,[x-s,y+s,x,y-s,x+s,y+s],2)
  line(c,sun,x-s,y+s,x,y-s)
  oval(c,brass,x,y,4,4);oval(c,gold,x,y-1,3,3);rect(c,sun,x-2,y-3,3,2)
  for(let j=0;j<stud;j++)rect(c,sun,x-j*6+(stud-1)*3-1,y+r-6,3,3)
}
export function blade(c,x,y,d,scale){
  part(c,x,y,d,scale,(fill,edge)=>{
    fill(ink,[-4,3,-6,-37,-4,-43,0,-59,5,-41,5,2])
    fill('#9aa5c8',[-3,0,-4,-39,0,-54,3,-40,3,0])
    fill(sun,[-3,0,-4,-39,0,-54,0,0])
    edge(brass,[-11,2,0,-1,10,2],4)
    edge(gold,[-11,1,0,-2,10,1],2)
    edge(ink,[-1,4,-1,18],4);edge(gold,[0,4,0,18],2)
  })
}

export function pillars(c,x,y,t){
  const emerge=smooth(t,.015,.24),push=(.15*smooth(t,.21,.35)+.85*smooth(t,.35,.58))
  const sink=smooth(t,.65,.96),f=emerge*(1-sink)
  const z=y-3,h=R(81*f)
  const m=span(t,.11,.36,.71,1)
  alpha(c,m,()=>{
    spill(c,x,y,98,'#2a162957','#f9a9527e',.14)
    const r=random(243)
    for(let i=0;i<30;i++){
      const u=x-18+r(39),v=z-h+(r(79)+t*153)%79*f
      rect(c,'#9a6345',u,v,2+r(4),3)
      rect(c,'#ffdc81',u,v,2)
      rect(c,'#eaa75171',u+r(18),y-r(9),2+r(6))
    }
  })
  grit(c,x+31,y,ramp(t,.41,.95),35)
  if(h>0){
    const dark='#35202b',patina='#37736f',edge='#8eb59a',copper='#ce8446'
    for(const d of [-1,1]){
      const X=R(x+d*(8+23*push)),Y=z-h
      const scratch=ramp(t,.28,.91)
      alpha(c,f,()=>{
        poly(c,'#140d2590',[X-6,z-2,X+6,z-2,X+51,z+17,X+33,z+13])
        oval(c,'#23192acc',X,z,9,2)
        if(push>0){
          for(let i=0;i<6;i++){
            const u=X+d*(5+i*2+push*3),v=z+3-(i%3)
            oval(c,'#503237',u,v,6-i*.6,3)
            oval(c,'#bd7954',u,v-1,5-i*.6,2)
            rect(c,'#ffce7d',u-2,v-3,4)
          }
          line(c,'#382637',x+d*7,z+2,X,z+2,2)
          line(c,'#dcaa71',x+d*7,z+2,X,z+2)
        }
        // Flutes and capital are uncovered by the same ground plane.
        c.save()
        c.beginPath()
        c.rect(X-10,Y-1,21,h+2)
        c.clip()
        rect(c,dark,X-6,Y+2,13,81)
        rect(c,patina,X-5,Y+6,11,69)
        for(let i=-4;i<=4;i+=4){
          rect(c,'#1d464d',X+i,Y+8,2,66)
          rect(c,edge,X+i-1,Y+8,1,65)
        }
        for(const [off,w,n] of [[0,9,5],[4,7,3],[71,7,4],[75,9,6]]){
          rect(c,dark,X-w,Y+off,2*w+1,n+1)
          rect(c,'#885032',X-w+1,Y+off+1,2*w-1,n-1)
          rect(c,copper,X-w+1,Y+off+1,w+3,n-2)
          rect(c,'#ffdf8d',X-w+1,Y+off+1,w+2,1)
        }
        for(const b of [12,35,63]){
          rect(c,dark,X-5,Y+b,11,3)
          rect(c,copper,X-4,Y+b+1,9)
        }
        // The stone splits under the push.
        if(push>.1)path(c,dark,[X-6,Y+16,X+1,Y+22,X-3,Y+27,X+5,Y+32],2)
        c.restore()
        if(push>.12)for(let i=0;i<4;i++){
          const q=ramp(push,.12+i*.1,1)
          const a=X+d*(6+q*(11+i*4)),b=Y+23+q*48-sin(q*PI)*(21+i*3)
          stamp(c,{k:dark,b:patina,h:edge,g:copper},['.kkk','khhgk','kbbbk','.kbk','..k'],a-4,b-5,2)
        }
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
  // The Nemean lion relief rises above the broken lintel.
  alpha(c,m,()=>stamp(c,{k:ink,b:brass,g:gold,h:sun},[
    '..kk..kkkkk..kk','.kggkkgggggkkggk','.kbgghhhghhhggbk','..kbggbgggbggbk',
    '.kbggkkgggkkggbk','kbbgghhkgkhhggbbk','.kbgbgggggggbgbk','.kbgghhkkkhhggbk',
    '..kbgghhkhhggbk','..kbbgkkhkkgbbk','...kbghhhhhgbk','....kbbgggbbk','......kgbgk','.......kbk'
  ],x-25,y-67-29*push,3))
  const step=smooth(t,.3,.71)
  if(step>0){
    shadow(c,x,y,step)
    const gait=t<.7?'walk':'idle'
    alpha(c,smooth(t,.28,.47),()=>drawCel(c,pose('hercules',gait,(t-.3)*1400,t<.41?'#281935ba':''),x-4*(1-step),y-5*(1-step)))
  }
}
