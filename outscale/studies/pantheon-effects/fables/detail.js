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
      const a=x+d*(9+q*r),b=y-17*sin(PI*q)
      poly(c,'#285886',[x+d*4,y,a-7*d,y-6,a,b,a+d*4,b+1,a-2*d,y])
      path(c,'#65ceef',[x+d*6,y-1,a-5*d,y-8,a,b,a+d*5,b+1],3)
      path(c,col,[x+d*7,y-1,a-4*d,y-8,a,b,a+d*5,b+1])
      rect(c,sun,a+5*d,b-4,2,3);rect(c,col,a-2*d,b-8,3,2)
    }
  })
}
export function pool(c,x,y,w,f){
  const r=random(813)
  for(let j=0;j<26;j++){
    const a=x+r(w)-r(w)+sin(j+f*6)*3,b=y-7+r(12)
    const span=3+r(12)
    rect(c,'#142945b5',a-2,b,span+3,3)
    rect(c,j%3?'#236789':'#47a7ae',a,b,span,2)
    if(j%2)rect(c,ice,a+1,b-1,1+r(5))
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

// Tiny props shared by the entrance and cast passes. All coordinates use the sole anchor.
export const fade=(t,a,b,d,e)=>smooth(t,a,b)*(1-smooth(t,d,e))
export const pulse=(t,a,b)=>sin(PI*ramp(t,a,b))
export function gleam(c,x,y,q,k=gold){
  const r=R(q)
  if(r<1)return
  rect(c,k,x-r,y-1,r*2+1,3)
  rect(c,k,x-1,y-r-2,3,2*r+5)
  rect(c,sun,x-r+1,y,r*2-1);rect(c,sun,x,y-r-1,1,2*r+3)
  rect(c,'#fffdee',x-1,y-1,3,3)
}
export function reflection(c,x,y,w,k,f=1){
  const r=random(631)
  alpha(c,f,()=>{
    for(let j=0;j<22;j++){
      const X=x+r(w)-r(w),Y=y+r(13)-5
      rect(c,k,X,Y,r(10)+3,1+j%2)
      if(!(j%5))rect(c,sun,X,Y,3)
    }
  })
}
export function plane(c,x,y,t,d=1,z=2){
  c.save();c.translate(R(x),R(y));c.scale(d,1)
  stamp(c,{k:ink,a:'#9d2830',r:'#ed4235',l:'#ff9551',s:'#a4d9f0',w:sun},[
   '.......kkkkk','........kllrk','.........krrak','..kk......kra..kkkkkk',
   '.klrk.....krakkswskskk...kk','.krrakkkkkkkkkssssksakkkkkak',
   'kkalllllllllllllllllrrrlllak','.kkrrrrrrrrrrrrrrrrrraaaaaak',
   '...kkkkkkkrrlrrrkkkkkkkkkkk','........krllrrkk','......krllrrkk',
   '.....kwwrrkk','....krrakk','....kkkk'
  ],-14*z,-7*z,z)
  const h=R(z*(3+4*Math.abs(sin(37*t))))
  rect(c,ink,14*z-1,-h,3,h*2)
  rect(c,'#e3e3d4',14*z,-h,1,h*2)
  rect(c,ink,14*z-2,-2,6,5);rect(c,gold,14*z,-1,3,2)
  c.restore()
}
export function pennon(c,x,y,f,k='#b13b25'){
  const h=R(63*f)
  rect(c,ink,x-2,y-h,4,h);rect(c,'#eca34c',x-1,y-h,1,h)
  for(let i=0;i<21;i++){
    const v=y-h+4+2*sin(f*9+i*.33),a=x+2+i
    rect(c,'#54202b',a,v,1,28-i%7)
    rect(c,k,a,v,1,25-i%7);rect(c,gold,a,v,1,2);rect(c,'#cf7a33',a,v+22-i%7,1,2)
  }
  rivet(c,x,y-h,2)
  stamp(c,{g:gold,w:sun},['..ggg...g','ggggggggg','gggwgwggg','ggggggg.g','gg.g.gg.g','gg...gg.g','........g'],x+5,y-h+9)
}
export function feather(c,x,y,d,k='#71b941'){
  path(c,ink,[x,y,x+6*d,y-7,x+15*d,y-8],3)
  poly(c,k,[x,y,x+4*d,y-8,x+12*d,y-10,x+17*d,y-8,x+10*d,y-3,x+5*d,y-4])
  path(c,'#ffe5a5',[x,y,x+6*d,y-6,x+14*d,y-8])
}
export function brick(c,x,y,w=14){
  rect(c,'#391e26',x,y,w,8)
  rect(c,'#b63b2e',x+1,y+1,w-2,5)
  rect(c,'#fd8553',x+1,y+1,w-2,2)
  rect(c,'#80302e',x+w-4,y+3,3,3)
  rect(c,'#ffc584',x+2,y+1,4)
}
export function brickwork(c,x,y,q,fall=0,rows=4){
  oval(c,'#160f2477',x,y,26,5)
  for(let j=0;j<rows;j++)for(let i=0;i<3;i++){
    const n=j*3+i,z=smooth(q,n*.056,.34+n*.056)
    if(!z)continue
    const a=x-22+14*i+(j%2?3:0),u=(i-1)*21+((j*11)%17)-6
    const b=y-7-j*7-17*(1-z)
    alpha(c,z*(1-smooth(fall,.56,1)),()=>{
      brick(c,a+u*fall,b+fall*(j*7+3)-sin(PI*fall)*(7+n%3*6))
    })
  }
}
export function wheel(c,x,y,r,t){
  oval(c,ink,x,y,r+1,r+1);oval(c,'#814631',x,y,r,r);oval(c,'#ffc779',x,y-1,r-1,r-1);oval(c,'#5b332e',x,y,r-2,r-2)
  for(let i=0;i<4;i++)line(c,'#dd903e',x,y,x+(r-2)*cos(t+i*PI/2),y+(r-2)*sin(t+i*PI/2),2)
  rivet(c,x,y,2)
}
export function hut(c,x,y,t,d=1){
  c.save();c.translate(R(x),R(y));c.scale(d,1)
  oval(c,'#1810268a',-3,0,25,4)
  for(const a of [-1,1]){
    const h=5*max(0,sin(t*16+a*1.57)),X=a*10+5*cos(t*16+a*1.57)
    const p=[a*11,-25,a*6,-14,X,-3-h,X+7,-2-h]
    path(c,ink,p,5);path(c,'#b47033',p,3);path(c,'#ffce71',p)
    path(c,brass,[X,-4-h,X+2,-h,X+9,-h],2)
  }
  const z=R(-21-2*Math.abs(sin(t*16)))
  rect(c,ink,-19,z-25,39,27)
  for(let j=0;j<5;j++){
    rect(c,'#7f412d',-19,z-23+j*5,38,4)
    rect(c,'#bc7340',-17,z-23+j*5,34,1)
    for(const a of [-17,16])rect(c,'#d9994b',a,z-23+j*5,3,3)
  }
  rect(c,ink,-12,z-17,11,18);rect(c,'#52233a',-11,z-15,8,14);rect(c,gold,-5,z-9,2,2)
  rect(c,ink,3,z-18,12,13);rect(c,'#ff842c',4,z-17,9,10)
  for(const a of [4,10])rect(c,'#ffec84',a,z-16,3,7)
  rect(c,ink,3,z-13,11,2)
  rect(c,ink,9,z-41,8,17);rect(c,'#ac5b43',10,z-40,4,15)
  for(let j=0;j<8;j++){
    const a=j*3,h=z-43+j*3
    rect(c,ink,-a-3,h,a*2+7,6);rect(c,'#503357',-a-2,h,a*2+4,3)
    rect(c,'#ab6c76',-a-2,h,a+3,2);rect(c,'#eeb16b',-a-2,h,4,2)
  }
  c.restore()
}
export function horse(c,x,y,q,d=1){
  c.save();c.translate(R(x),R(y));c.scale(d,1)
  oval(c,'#13122a98',1,0,24,5)
  rect(c,ink,-21,-10,42,6);rect(c,'#d29149',-21,-10,42,2)
  for(const k of [-13,13]){
    rect(c,ink,k-3,-28,8,18);rect(c,'#9f5c32',k-1,-27,4,17)
    wheel(c,k,-5,5,q*8)
  }
  path(c,ink,[-13,-33,-22,-33,-25,-21,-31,-18],5)
  path(c,'#c07a43',[-13,-33,-22,-33,-25,-21,-31,-18],2)
  poly(c,ink,[-19,-19,-21,-36,7,-39,9,-55,16,-63,21,-55,31,-49,30,-40,23,-41,17,-45,19,-19])
  for(let j=0;j<5;j++){
    const a=-18+j*7
    rect(c,j%2?'#a4562e':'#bd6d37',a,-35,6,14)
    rect(c,'#e8a251',a,-34,2,12);rect(c,ink,a+3,-25,2,2)
  }
  poly(c,'#ac5f32',[7,-36,11,-54,15,-58,20,-53,29,-48,29,-43,25,-43,15,-49,17,-34])
  path(c,gold,[9,-38,12,-52,16,-55,26,-47],2)
  for(let j=0;j<4;j++)rect(c,'#6e3330',5-j,-55+4*j,6,3)
  rect(c,ink,18,-52,4,4);rect(c,sun,19,-52,2,2)
  path(c,ink,[-18,-22,15,-34],3);path(c,'#f0b052',[-18,-23,15,-35],2)
  rect(c,ink,-20,-39,26,4);rect(c,gold,-19,-38,25,2)
  c.restore()
}
export function shard(c,x,y,w,h,k=ice,tip=2){
  if(h<2)return
  poly(c,'#1e3159',[x-w,y,x-w,y-h*.6,x+tip,y-h,x+w,y-h*.7,x+w,y])
  poly(c,'#4287b6',[x-w+2,y-1,x-w+1,y-h*.57,x+tip-1,y-h+3,x+w-1,y-h*.65,x+w-2,y-1])
  poly(c,k,[x-w+1,y-h*.55,x+tip-1,y-h+3,x+2,y-5])
  path(c,'#fffded',[x-w+1,y-h*.55,x+tip-1,y-h+3,x+w-2,y-h*.67],2)
  line(c,'#76c5e4',x+w-2,y-h*.44,x+2,y-3)
}
export function tune(c,x,y,q,k=gold){
  stamp(c,{o:ink,g:k,w:sun},['...oooo','...oggo','...ogwo','...og.o','..oog..','.oggg..','ogwgo..','oggo...','.oo....'],x-3,y-4+sin(q*19)*2)
}
export function winged(c,x,y,a,u=1,k='#795684'){
  for(const d of [-1,1]){
    const w=20*u,h=sin(a)*13*u
    poly(c,ink,[x,y,x+w*d*.54,y-6*u,x+d*w,y-h,x+d*w*.72,y+4*u-h*.5,x+d*w*.38,y+5*u,x,y+3*u])
    poly(c,k,[x+2*d,y,x+w*d*.54,y-4*u,x+d*w*.88,y-h+1,x+d*w*.64,y+2*u-h*.46,x+6*d,y+3*u])
    line(c,'#c48aad',x+3*d,y,x+w*d*.55,y-4*u)
  }
}

// Shaded linen rolls over its lower hem and frays at the loose end.
export function linen(c,points){
  path(c,'#402234',points,6)
  path(c,'#c48a55',points,5)
  path(c,'#ffe6ad',points,3)
  for(let j=2;j<points.length;j+=6)rect(c,'#ae6c48',points[j]+1,points[j+1],1,3)
  const x=points.at(-2),y=points.at(-1)
  rect(c,'#ffe6ad',x+3,y,5);rect(c,'#c48a55',x+4,y+4,3)
}
