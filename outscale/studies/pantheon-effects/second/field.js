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
export function lighting(c,day){
  // Cache two lighting passes from the actual skyline, water and tile luminance.
  const original=c.getImageData(0,0,W,H)
  const plates=['warm','storm'].map(mode=>{
    const ctx=layer(W,H)
    const data=ctx.createImageData(W,H),p=data.data
    p.set(original.data)
    const colors=mode==='warm'?['241733','482339','733441','994538','b65331','d17636','eca83e','ffd571','ffedaa','fff9cc']:['14132b','1e1e39','302e53','373e68','415887','6282a4','829eb4','bedfe5','dde4ef','e3f2ff']
    const pal=colors.map(k=>[0,2,4].map(j=>parseInt(k.slice(j,j+2),16)))
    for(let i=0;i<p.length;i+=4){
      const k=pal[min(9,F((p[i]*2+p[i+1]*3+p[i+2])/134))]
      p[i]=k[0];p[i+1]=k[1];p[i+2]=k[2]
      if(mode==='storm'){
        // Dappled, terraced penumbra on the home bank, wider over the water.
        const x=i/4%W,y=F(i/4/W),shoreline=y<151?1:0
        const edge=33+shoreline*21+sin(F(y/5)*.22)*6+cos(F(y/8)*.37)*4
        p[i+3]=32*R(8*(1-smooth(x,edge,edge+106)))
      }
    }
    ctx.putImageData(data,0,0)
    return ctx.canvas
  })
  const water=day?134:120
  return function light(ctx,amount,mode,source,radius){
    if(amount<=0)return
    const warm=mode==='warm',r=random(44)
    alpha(ctx,amount,()=>{
      ctx.drawImage(plates[warm?0:1],0,0)
      for(let i=0;i<93;i++){
        const x=r(411),y=water+r(21),w=r(24)
        if(Math.abs(x-source)<radius)rect(ctx,i%2?'#fff2c2a8':warm?'#ffc02f99':'#7bdeffc7',x,y,w)
      }
      for(let j=0;j<7;j++)for(let i=0;i<7;i++){
        const [x,y]=vertex(day,i+.05,j),[u]=vertex(day,i+.93,j)
        if(Math.abs(x-source)>radius)continue
        rect(ctx,warm?'#ffbb579a':'#93eaffb7',x,y+1,u-x)
        rect(ctx,'#fffcc3ab',x+3+r(12),y+2,5+r(14))
      }
    })
  }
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
  return {base,light:lighting(c,day)}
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
// Reuse existing cels with their original anchor. Thor's detachable hammer is
// suppressed on the renderer's local copy only, never on the supplied sheet.
export function pose(id,action='idle',time=0,tint=''){
  const {frame}=sample(atlas.fighters[id][action],max(0,time))
  const key=id+'-'+frame+'-'+tint
  if(cache.has(key))return cache.get(key)
  const c=layer(112,96)
  draw(c,table.get(id),atlas,frame,56,96)
  if(tint==='empty'){
    const cut={17:[91,18,21,43],18:[87,19,25,46],19:[86,24,26,20],20:[81,22,25,17]}[frame]
    c.clearRect(...(cut||[69,21,24,16]))
  }
  if(['rock','copy','electric','jade','fire','frost'].includes(tint)){
    const a=c.getImageData(0,0,112,96),p=a.data
    const palette={
      rock:['292737','3b3c48','565867','777c86','9a9c9a','bec2b8','e4e1c5'],
      copy:['491a29','98352c','c15127','e57728','f6ae42','ffdc70','ffffbb'],
      electric:['391951','5b2f83','8645b7','ac5bf1','db8cff','eec6ff','fff4ff'],
      jade:['17402e','216849','349357','61d264','99ee7b','cbff97','ecffcc'],
      fire:['773546','ab3949','db5c3e','f88632','ffb521','ffdd70','ffffbb'],
      frost:['1d2c54','323e7c','476db0','76a2e6','89d5ff','c0fbff','ffffff']
    }[tint].map(h=>parseInt(h,16))
    for(let i=0;i<p.length;i+=4){
      if(!p[i+3])continue
      const v=F((p[i]*3+p[i+1]*4+p[i+2]*2)/307)
      const k=palette[min(6,v)]
      p[i]=k>>16;p[i+1]=(k>>8)&255;p[i+2]=k&255
      if(tint==='rock'&&p[i-448+3]===0&&v>0){p[i]=220;p[i+1]=219;p[i+2]=185}
    }
    c.putImageData(a,0,0)
    if(tint==='rock'){
      c.globalCompositeOperation='source-atop'
      path(c,'#363545',[57,29,62,34,59,36,64,44,61,46,63,52])
      path(c,'#363545',[36,76,46,72,49,76,52,74,56,81,55,85,61,94])
      path(c,'#d1d1b5',[49,77,52,75,55,81])
    }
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
