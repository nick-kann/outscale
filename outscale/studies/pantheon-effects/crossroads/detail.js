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
export function rose(c,x,y,s=1){
  stamp(c,{b:'#201827',d:'#761433',g:'#32815a',r:'#dd2042',l:'#ff8780'},[
   '..bbb.bb.','.brlrbrb.','brdlrddrb','brbrlrrb.','.brdddb..','..brgbgg.','gggggg...','...g.....','..g......'
  ],x-4*s,y-4*s,s)
}
export function feather(c,x,y,X,Y,w,k='#fffade'){
  const dx=X-x,dy=Y-y,n=Math.max(1,Math.hypot(dx,dy)),a=dy/n,b=-dx/n
  // Ink the whole quill before filling it to keep an even outline
  // on the diagonal. Cut two small notches in the trailing edge.
  const point=(u,r)=>[x+u*dx+a*r*w,y+u*dy+b*r*w]
  const fan=(z)=>[...point(0,0),...point(.17,-.94*z),...point(.55,-.79*z),
    ...point(1,0),...point(.62,.57*z),...point(.58,.22*z),...point(.54,.7*z),
    ...point(.41,.83*z),...point(.36,.39*z),...point(.33,.92*z),...point(.13,.72*z)]
  poly(c,'#42305a',fan(1.3))
  poly(c,'#a3aadf',fan(.94))
  poly(c,k,[...point(0,0),...point(.17,-.9),...point(.54,-.72),...point(.94,0)])
  line(c,sun,x,y,X,Y)
}
export function wing(c,x,y,d,size,f){
  const tip=R(size*(.84+f*.16))
  for(let i=6;i>=0;i--){
    const u=i/6
    feather(c,x+d*tip*(.05+.18*(1-u)),y+tip*(.25*u-.11),x+d*tip*(1-u*.63),y+tip*(u*.93-.85*f-.21),tip*.122)
  }
  path(c,'#754432',[x,y+3,x+d*tip*.34,y-tip*.41,x+d*tip*.72,y-tip*.65*f],3)
  path(c,gold,[x,y+1,x+d*tip*.34,y-tip*.41-1,x+d*tip*.72,y-tip*.65*f-1],2)
}
export function gift(c,x,y,d=1){
  stamp(c,{o:ink,g:'#266056',b:'#c21934',r:'#ed3740',f:'#ff9173',s:sun,y:gold},[
    '...oy.oy...','..oysyyyo..','.ooooyoooo.','offrsyyrrro','orrrsyybbbo','.oggsyyggo.','.orrsyybro.','.orrsyybro.','.obbsyybbo.','.ooooooooo.'
  ],x-5*d,y-5*d,d)
}
export function heart(c,x,y,s=1){
  stamp(c,{k:'#123336',a:'#1d976c',b:'#76ffd0',c:sun},[
    '.kkk.kkk.','kbbbkbabk','kbccbbbak','kcbbbbbak','kbbbbbaak','.kbbbaak.','..kbaak..','...kak...','....k....'
  ],x-4*s,y-4*s,s)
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
export function hoof(c,x,y,d,f){
  const p=[x-4,y-2*d,x-4,y+d,x-2,y+3*d,x+2,y+3*d,x+4,y+d,x+4,y-2*d]
  alpha(c,f,()=>{path(c,ink,p,3);path(c,'#fd5a23',p,2);path(c,'#ffdd79',p)})
}
export function crumb(c,x,y,q,d){
  const b=y+2*q-7*sin(PI*q),a=x+d*8*q
  rect(c,'#21172ca0',a,y+2,3)
  rect(c,'#552e29',a,b,4,3);rect(c,'#df7837',a,b,3,2);rect(c,'#ffde8e',a,b,2)
}
