// Small shared pixel drawings. Every contour is scan converted on the board.
import {R,F,PI,sin,cos,rect,line,poly,path,stamp,oval,alpha,random,ramp,smooth,max,min} from './pixels.js'
export const mix=(a,b,f)=>a+(b-a)*f
export const ink='#211627',sun='#fffcd7',brass='#9e4829',gold='#ffbf43',mint='#acffe0',red='#ec4440'
export function light(c,x,y,r,k,flat=1){
  for(const n of [1,.76,.51,.31])alpha(c,.22,()=>oval(c,k,x,y,n*r,n*r*flat))
}
export function shield(c,x,y,w,n=0){
  const h=R(w*1.24)
  for(const [k,d] of [[ink,0],[brass,1],[gold,2],['#722438',4],['#ab2632',5]]){
    oval(c,k,x,y,w-d,h-d)
  }
  if(w<6)return
  path(c,'#ffdb72',[x-w*.48,y+h*.45,x,y-h*.57,x+w*.5,y+h*.45],2)
  path(c,sun,[x-w+1,y-2,x-w*.7,y-h*.66,x-w*.25,y-h*.9])
  for(let i=0;i<n;i++)rect(c,sun,x+4*i-2*n+1,y+h-5,3,2)
}
export function flecks(c,x,y,q,k,span=21,n=9){
  const r=random(170)
  for(let i=0;i<n;i++){
    const a=i*2.4,d=6+q*(span*.45+r(span)),s=1+(1-q)*2
    const X=x+cos(a)*d,Y=y+sin(a)*d*.32
    const h=(6+r(16))*4*q*(1-q)
    rect(c,'#1b163b71',X,Y,s+1)
    rect(c,k,X,Y-h,s,s);rect(c,sun,X,Y-h,s)
  }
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
export function coin(c,x,y,t,w=5){
  const a=R(1+Math.abs(cos(t*PI))*w)
  oval(c,ink,x,y,a+1,w+2)
  oval(c,brass,x,y+1,a,w)
  oval(c,gold,x,y-1,a,w)
  if(a>3){
    oval(c,'#d48522',x,y,a-2,w-2)
    rect(c,gold,x-1,y-2,2,5)
  }
  rect(c,sun,x-a*.6,y-w+1,a,1)
}
export function leaf(c,x,y,f=1,d=1,redLeaf=false){
  const k=redLeaf?'#ae2537':'#256140'
  const hi=redLeaf?'#ff8c7a':'#b7e463'
  const b=x+6*d*f
  poly(c,k,[x,y,x+d*3,y-3*f,b,y-4*f,b,y-f,x+d*3,y+f])
  line(c,hi,x,y-1,b,y-4*f)
}
export function lamp(c,x,y,q){
  for(let j=0;j<12;j++){
    const a=x+sin(j*17)*11,b=y+cos(j*8+q)*9
    rect(c,'#ffad406e',a,b,3+j%4,2)
    if(j%3)rect(c,'#ffe486a6',a,b-1,2)
  }
  rect(c,'#81392d',x-3,y-4,7,9)
  rect(c,'#f79d30',x-2,y-3,5,7)
  rect(c,sun,x-1,y-2,3,5)
  rect(c,gold,x-3,y-4,7)
  rect(c,gold,x-3,y+4,7)
}
export function links(c,x,y,X,Y,sag){
  const n=max(1,R(Math.hypot(x-X,y-Y)/5))
  for(let i=0;i<=n;i++){
    const f=i/n,a=mix(x,X,f),b=mix(y,Y,f)+4*sag*f*(1-f)
    const w=i%2?6:4,h=i%2?4:6
    rect(c,ink,a-3,b-2,w+1,h+1)
    rect(c,brass,a-2,b-1,w-1,h-1)
    rect(c,gold,a-2,b-1,w-2)
    if(i%2)rect(c,ink,a-1,b,2)
  }
}
