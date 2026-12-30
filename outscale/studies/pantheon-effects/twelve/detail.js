// Small shared pixel drawings. Every contour is scan converted on the board.
import {R,F,PI,sin,cos,rect,line,poly,path,stamp,oval,alpha,random,ramp,smooth,max,min} from './pixels.js'
export const mix=(a,b,f)=>a+(b-a)*f
export const ink='#211627',sun='#fffcd7',brass='#9e4829',gold='#ffbf43',mint='#acffe0',red='#ec4440'
export function muzzle(c,z,v,flare){
  for(const [a,b,w] of [[0,-2,16],[4,1,7],[8,-5,11],[16,-3,8],[12,3,4]]){
    rect(c,'#dc5632',z+a*flare,v+b,R(w*flare),3)
    rect(c,'#ffd963',z+a*flare,v+b,R(w*.7*flare),1)
  }
}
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
export function feather(c,x,y,q,d=1){
  const X=x+10*d*q,Y=y-11*q
  for(let i=0;i<9;i++){
    const u=i/9,b=y-11*u*q,a=x+10*u*d*q
    const r=sin(u*PI)*4
    line(c,'#8974c4',a,b,a-d*r,b-r,2)
    line(c,i%4===0?'#e0bffe':'#fffbe2',a,b,a+d*r,b+r,2)
  }
  line(c,sun,x,y+2,X,Y)
}
export function lily(c,x,y,s=1){
  stamp(c,{o:'#91511e',g:'#ffd765',w:'#fff5bf'},[
    '.....g.....','....gwg....','....gwo....','gg..ggo..gg','gwg..g..gwg',
    'g.gg.g.go.g','...ggggg...','..owwwggo..','...g.g.g...','..go.g.og..','.....o.....'
  ],x-5*s,y-5*s,s)
}
export function ribbon(c,points,w=3,mid='#238370',edge=mint){
  path(c,ink,points,w+2)
  path(c,mid,points,w)
  path(c,edge,points,1)
}
export function snake(c,pts,d=1){
  ribbon(c,pts,4,'#147561','#8ddc90')
  const x=pts.at(-2),y=pts.at(-1)
  for(let i=2;i<pts.length;i+=8)rect(c,gold,pts[i]+1,pts[i+1]+1,2,3)
  c.save();c.translate(R(x),R(y));c.scale(d,1)
  stamp(c,{k:ink,g:'#278859',m:mint,y:gold,w:sun},[
    '..kkkkk','kkggmggkk','kgmmyygggkk','kggykymmmmgkk','kgggggggggggk',
    '.kmgmmkkkkkkk','..kkkkmmgk','......kkkk'
  ],-6,-4)
  c.restore()
  path(c,'#cc4248',[x+5*d,y+1,x+9*d,y+1,x+11*d,y-1])
}
export function sunDisk(c,x,y,r,t){
  for(let i=0;i<16;i++){
    const a=i*PI/8+t,r2=r*(i%2?1.23:1.51)
    const pt=(n,f)=>[x+cos(n)*f,y+sin(n)*f]
    poly(c,i%2?'#ef8d26':gold,[...pt(a-.13,r*.8),...pt(a,r2),...pt(a+.13,r*.8)])
    if(i%2===0)line(c,sun,...pt(a,r*.95),...pt(a,r2))
  }
  oval(c,'#a44629',x,y,r,r)
  oval(c,gold,x,y-1,r-1,r-1)
  oval(c,'#f89529',x,y,r-4,r-4)
  oval(c,'#ffda65',x,y-2,r-5,r-6)
  rect(c,sun,x-r*.47,y-r*.66,r*.62,2)
}
