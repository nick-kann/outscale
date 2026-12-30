import {layer,rect,line,poly,oval,path,random,alpha,R,F,min,max,cos,sin,PI,sat,smooth,ramp} from './pixels.js'
import {pt,buildFalls} from './landscape.js'
import {atlas} from './clips.js'
import {sample,draw} from './player.js'
export const W=420,H=468
// Fixed logical viewport. The projection is identical across devices.
export function vertex(day,x,y){
  return day?pt(x,y):[210+(x-3.5)*(48+y)*420/390,(147+y*39+y*y*.85)*496/510]
}
export function foot(day,x,y){
  const [a,b]=vertex(day,x+.5,y+.88)
  return {x:R(a),y:R(b)}
}
export function tile(c,day,x,y,k,fill){
  const q=[[.04,.05],[.96,.05],[.96,.95],[.04,.95],[.04,.05]].flatMap(([u,v])=>vertex(day,x+u,y+v))
  if(fill)poly(c,fill,q)
  path(c,k,q,2)
}
export function terrain(day,shore){
  const c=layer(W,H)
  const falls=day?buildFalls():null
  if(day)falls(c,0)
  else c.drawImage(shore,0,0,420,496)
  function base(ctx,t){
    if(day)falls(ctx,t/1000)
    else{
      ctx.drawImage(c.canvas,0,0)
      const r=random(951)
      for(let i=0;i<41;i++){
        const x=R(170+r(125)),y=120+r(22)
        if(sin(i*7+t*.004)>0)rect(ctx,'#fff1ae87',x,y,2+r(12))
        else r(12)
      }
    }
    for(let y=0;y<7;y++)for(const x of [0,7]){
      const [a,b]=vertex(day,x,y+.06),[u,v]=vertex(day,x,y+.95)
      line(ctx,x?'#ff8467':'#5bdadd',a,b,u,v,2)
    }
  }
  return {base,source:c.canvas}
}
const table=new Map()
export async function load(){
  const names=['shore',...Object.keys(atlas.fighters)]
  await Promise.all(names.map(async id=>{
    const image=new Image()
    image.src='assets/'+id+'.png'
    await image.decode()
    table.set(id,image)
  }))
  return [terrain(false,table.get('shore')),terrain(true,table.get('shore'))]
}
const cache=new Map()
// Cached, unchanged motion cels. Highlight colors stay on scratch canvases.
export function pose(id,action='idle',time=0,tint=''){
  const {frame}=sample(atlas.fighters[id][action],max(0,time))
  const key=id+'-'+frame+'-'+tint
  if(cache.has(key))return cache.get(key)
  const c=layer(112,96)
  draw(c,table.get(id),atlas,frame,56,96)
  if(tint){
    c.globalCompositeOperation='source-atop'
    rect(c,tint,0,0,112,96)
    c.globalCompositeOperation='source-over'
  }
  cache.set(key,c.canvas)
  return c.canvas
}
export function drawCel(c,art,x,y,left=false,scale=1){
  c.save()
  c.translate(R(x),R(y))
  if(left)c.scale(-1,1)
  const w=R(80*scale),h=R(69*scale)
  c.drawImage(art,-R(w/2),-h,w,h)
  c.restore()
}
export function shadow(c,x,y,f=1){
  alpha(c,f,()=>{
    poly(c,'#150d2866',[x-13,y,x-27,y+8,x-20,y+11,x+14,y+1])
    oval(c,'#120c259d',x,y-1,18,4)
    oval(c,'#130e20b5',x,y-1,13,2)
  })
}
export function glint(c,x,y,s,ink='#ffbe47'){
  if(s<1)return
  poly(c,ink,[x-s,y,x-2,y-2,x,y-1.4*s,x+2,y-2,x+s,y,x+2,y+2,x,y+1.4*s,x-2,y+2])
  rect(c,'#fff9dc',x-1,y-s,2,s*2)
  rect(c,'#fff9dc',x-.7*s,y-1,1.4*s,2)
}
export function fragments(c,x,y,t,k,n=10,reach=25){
  if(t<=0||t>=1)return
  const r=random(249)
  for(let i=0;i<n;i++){
    const a=i*2.4,d=6+t*(reach*.6+r(reach)),s=(1-t)*(2+r(4))
    const u=x+cos(a)*d,v=y+sin(a)*d*.31
    const h=(8+r(21))*4*t*(1-t)
    oval(c,'#21152988',u,v,s,1)
    rect(c,'#332136',u,v-h,s,s)
    rect(c,k,u,v-h,s,1)
  }
}
export function arc(c,x,y,u,v,seed,k='#d986ff',width=3){
  const r=random(seed),n=max(4,F(Math.hypot(u-x,v-y)/5))
  const p=[x,y]
  for(let i=1;i<n;i++)p.push(x+(u-x)*i/n+r(9)-4,y+(v-y)*i/n+r(9)-4)
  p.push(u,v)
  path(c,k,p,width)
  path(c,'#fff8ff',p,1)
}
