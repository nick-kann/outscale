// Shared pixel vocabulary. All distances are in logical board pixels.
import {sin,cos,PI,abs,R,F,rect,line,poly,path,oval,alpha,random,max,min} from './pixels.js'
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
