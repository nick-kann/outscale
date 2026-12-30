// Small shared pixel drawings. Every contour is scan converted on the board.
import {R,F,PI,sin,cos,rect,line,poly,path,stamp,oval,alpha,random,ramp,smooth,max,min} from './pixels.js'
export const mix=(a,b,f)=>a+(b-a)*f
export const ink='#211627',sun='#fffcd7',brass='#9e4829',gold='#ffbf43',mint='#acffe0',red='#ec4440'
export function light(c,x,y,r,k,flat=1){
  for(const n of [1,.76,.51,.31])alpha(c,.22,()=>oval(c,k,x,y,n*r,n*r*flat))
}
export function dust(c,x,y,t,col='#b78b66',reach=21){
  if(t<=0||t>=1)return
  const r=random(489)
  alpha(c,1-smooth(t,.54,1),()=>{
    for(const d of [-1,1])for(let i=0;i<5;i++){
      const X=x+d*(5+(reach+r(9))*t-i*2),Y=y+r(5)-3-t*t*r(10)
      const w=(1+sin(t*PI)*3)*(1+r(4)*.24)
      oval(c,'#41303e88',X,Y+2,w+1,w*.6)
      oval(c,col,X,Y,w,w*.74)
      rect(c,'#ffe4aaae',X-2,Y-w*.6,w,1)
    }
  })
}
export const ice='#b9eeff',amethyst='#af81df',steel='#58617f'
export function star(c,x,y,s,col=gold){
  if(s<1)return
  line(c,col,x-s,y,x+s,y,2)
  line(c,col,x,y-s,x,y+s,2)
  rect(c,sun,x-1,y-1,4,4)
}
export function vapor(c,x,y,q,k='#9a9bad',n=5){
  if(q<=0||q>=1)return
  const rand=random(682)
  alpha(c,sin(PI*q)*.85,()=>{
    for(let i=0;i<n;i++){
      const u=x+(rand(27)-13)*q,b=y-q*(8+rand(18)),r=R((2+rand(5))*(.7+q*.65))
      oval(c,'#2c203a',u,b+1,r,r)
      oval(c,k,u,b-1,r,r-1)
      rect(c,'#ede7dcb7',u-r*.5,b-r,r,2)
    }
  })
}
// Short sequences of connected cells keep thin props readable at board scale.
export function pennant(c,x,y,d,f,k='#b52233',w=18){
  for(let j=0;j<w;j++){
    const v=y+R(2.2*sin(j*.38-f*15)),b=x+j*d
    const h=R((w-j)*.54)
    rect(c,ink,b,v,h?1:0,h+2);rect(c,k,b,v+1,1,h)
    rect(c,gold,b,v+1);rect(c,'#ff7950',b,v+h)
  }
}
export function flame(c,x,y,q,s=1,ghost=false){
  for(let i=0;i<5;i++){
    const a=i-2,H=(11-2*Math.abs(a)+3*sin(q*28+i*8))*s,B=x+a*3*s
    const p=[B-3*s,y,B-2*s,y-H*.72,B+(sin(q*13+i)*3-1)*s,y-H,B+2*s,y-H*.55,B+4*s,y]
    poly(c,ghost?'#73208d':'#be2730',p)
    line(c,ghost?'#ae4df9':'#ff8a16',B,y,B+s,y-H*.66,2*s)
    line(c,ghost?'#ffacff':'#fff9ac',B,y,B,y-H*.3,s)
  }
}
export function rivet(c,x,y,r,k=gold){
  oval(c,ink,x,y,r+1,r+1);oval(c,k,x,y,r,r);rect(c,sun,x-1,y-1,2,1)
}
export function leaf(c,x,y,d,l,k='#64aa55'){
  poly(c,'#173731',[x,y,x+d*l*.42,y-l*.79,x+d*l,y-l,x+d*l*.75,y-l*.2])
  line(c,k,x,y-1,x+d*l*.83,y-l*.79,2)
  rect(c,'#b4d574',x+d*l*.59,y-l*.61,2,1)
}
export function bottle(c,x,y,k=mint){
  stamp(c,{o:ink,b:'#c68b45',g:k,l:'#f6fff4',a:'#379d92',d:'#215284'},[
    '..obbo..','..oooo..','..ollo..','..olao..','.olllao.','olaggggo','olgggggo','oaggggao','.odddao.','..oooo..'
  ],x-4,y-6)
}
export function linked(c,x,y,X,Y,k=ice){
  const n=max(1,R(Math.hypot(X-x,Y-y)/5))
  for(let i=0;i<=n;i++){
    const u=i/n,a=mix(x,X,u),b=mix(y,Y,u),h=i%2?1:2
    if(i%2){
      rect(c,ink,a-3,b-1,7,3);rect(c,k,a-2,b-1,5)
      continue
    }
    oval(c,ink,a,b,4,h+1);oval(c,'#73748a',a,b,3,h)
    rect(c,k,a-2,b-h,4,1);rect(c,ink,a-1,b,3)
  }
}
export function bat(c,x,y,t,d=1){
  const w=R(sin(t*17)*4)
  for(const s of [-1,1])poly(c,'#251932',[x,y-1,x+4*s,y-3,x+10*s,y-w,x+7*s,y+2-w*.24,x+4*s,y+1,x+2*s,y+3,x,y+2])
  rect(c,'#321e3b',x-1,y-2,3,6);rect(c,red,x+d,y-1)
}
export function splash(c,x,y,q,r=21,col=ice){
  if(q<=0||q>=1)return
  alpha(c,sin(PI*q),()=>{
    for(const d of [-1,1]){
      const a=x+d*(8+q*r),b=y-(d<0?8:19)*sin(PI*q)
      for(let j=0;j<8;j++){
        const u=j/8,X=mix(x,a,u),Y=mix(y,b,u*u)+sin(j*4)*2
        rect(c,'#285886',X,Y,5,4)
        rect(c,'#65ceef',X,Y-1,4,2)
        if(j%3)rect(c,col,X+1,Y-1,2)
      }
      for(let j=0;j<(d<0?3:8);j++){
        const X=a+sin(14*j)*10,Y=b-4-cos(j*6)*8*q
        rect(c,j%2?sun:col,X,Y,2,j%3+1)
      }
    }
  })
}
export function pool(c,x,y,w,f){
  oval(c,'#142945b5',x,y,w,w*.28)
  oval(c,'#236789',x,y-1,w*.92,w*.23)
  for(let j=0;j<7;j++){
    const a=j*5+f*6
    rect(c,j%2?ice:'#47a7ae',x+cos(a)*w*.72-3,y+sin(a)*w*.19-1,7,1)
  }
}
export function frostStar(c,x,y,r){
  for(let j=0;j<6;j++){
    const a=j*PI/3
    line(c,ice,x,y,x+sin(a)*r,y+cos(a)*r,2)
    for(const d of [-1,1])line(c,sun,x+sin(a)*r*.53,y+cos(a)*r*.53,x+sin(a+d*.32)*r*.82,y+cos(a+d*.32)*r*.82)
  }
}
export const colors=['#e5565d','#ffc162','#fef5a4','#60d4a1','#63c6f8','#9078df']
export function arcway(c,p,q,width=2){
  for(let j=0;j<6;j++){
    const points=[]
    for(let i=0;i<=24;i++){
      const [x,y]=p(q*i/24,j*width)
      points.push(x,y)
    }
    path(c,colors[j],points,width)
  }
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
