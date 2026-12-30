import {R,F,sin,cos,PI,min,max,abs,random,layer,rect,line,path,poly,oval,alpha,sat,smooth,ramp} from './pixels.js'
import {vertex,W,H} from './field.js'
export const mix=(a,b,f)=>a+(b-a)*f
export const pulse=(t,a,b,c,d)=>smooth(t,a,b)*(1-smooth(t,c,d))
export const gold='#ffc04e',sun='#fff4be',ice='#acf8fa',indigo='#1c1934',jade='#53d4b1'
const tones={
  zeus:['100e22','1a1933','282544','333269','464f88','6879b1','8cabe0','a8d7ff','e3ebff','fffbd7'],
  odin:['0a1326','11203a','162e4a','18475a','225e6a','237779','37918b','6dbca3','9ddbc2','d9f3cd'],
  reaper:['080d1b','101526','192031','1c303b','203b44','245356','296561','467971','76a393','aec2a1'],
  ra:['24182b','51212b','772b2a','993b24','cb5727','e9852e','ffbb54','ffdb7b','ffeca7','fff8d4']
}
const plates=new WeakMap()
function surface(source,day,id){
  if(!plates.has(source))plates.set(source,{})
  const cache=plates.get(source)
  if(cache[id])return cache[id]
  const c=layer(W,H)
  c.drawImage(source,0,0)
  const image=c.getImageData(0,0,W,H),p=image.data
  const palette=tones[id].map(x=>parseInt(x,16))
  const horizon=day?160:143
  for(let i=0;i<p.length;i+=4){
    const x=i/4%W,y=F(i/4/W)
    const l=(p[i]*2+p[i+1]*3+p[i+2])/6
    let index=F(l/(y<horizon?25:day?28:19))
    if(id==='zeus'&&day)index=max(0,index-2)
    // Pick out worn patches of the original stone instead of casting stripes.
    if(id!=='zeus'&&y>=horizon&&index>=3&&l%17>9&&
       ((x>>4)*31+(y>>3)*23)%19<6)index++
    const tone=palette[min(9,index)]
    p[i]=(tone>>16)*.9+p[i]*.1
    p[i+1]=((tone>>8)&255)*.9+p[i+1]*.1
    p[i+2]=(tone&255)*.9+p[i+2]*.1
  }
  c.putImageData(image,0,0)
  cache[id]=c.canvas
  return cache[id]
}
// Palette light and short specular marks on the actual stone bevels and water.
export function sky(c,field,s,power,spill,focus=210){
  const {id,day,time}=s
  const k={odin:ice,ra:sun,reaper:'#86e1c4',zeus:'#c2ccff'}[id]
  const water=day?134:120
  alpha(c,power,()=>c.drawImage(surface(field.source,day,id),0,0))
  if(spill<=0)return
  const r=random(585)
  alpha(c,spill,()=>{
    for(let j=0;j<7;j++)for(let i=0;i<7;i++){
      const [x,y]=vertex(day,i+.04,j),[u]=vertex(day,i+.96,j)
      const w=u-x,a=r(10),b=r(8)
      if(abs(x+w/2-focus)>48+r(id==='zeus'?128:220))continue
      const offset=r(26)
      rect(c,k+'89',x+a+offset,y+1,2+b)
      rect(c,k+'63',x+offset,y+3+r(6),2+r(5),1+r(2))
    }
    for(let j=0;j<84;j++){
      const center=j%3?focus:210+(j%2?130:-130)
      const x=center+r(68)-r(68)+sin(j+time*.007)*3
      const y=water+r(day?24:20)
      rect(c,k+(j%4?'ad':'fe'),x,y,3+r(14),1+j%2)
    }
  })
}
export function litStone(c,x,y,power,k,radius=27){
  alpha(c,power,()=>{
    const r=random(748)
    for(let i=0;i<3;i++){
      const w=radius-i*6
      if(w<=0)break
      oval(c,k+'42',x,y-3,w,w*.25)
    }
    for(let i=0;i<14;i++)rect(c,k+'aa',x+r(radius*2)-radius,y-r(10),3+r(6))
  })
}
// Horizontal vapor painted in broken ridges. No blur or interpolated outline.
export function haze(c,t,y,amount,k){
  const r=random(183)
  alpha(c,amount,()=>{
    for(let j=0;j<34;j++){
      const x=(r(530)+t*(j%2?64:-37)+530)%530-55,v=y+r(21)-9
      const w=9+r(34)
      rect(c,k+'61',x,v,w,2)
      rect(c,k+'9b',x+3,v-1,w*.42)
      rect(c,k+'51',x+11,v+2,w+12)
    }
  })
}
// Two banks of vertical aurora curtains, reflected on the water.
export function northern(c,t,day,f){
  const r=random(140)
  alpha(c,f,()=>{
    for(let j=0;j<2;j++)for(let i=0;i<105;i++){
      const x=i*4
      const y=R(48+j*21+sin(i*.064+t*2+j)*22+sin(i*.18+t*.8)*6)
      const h=15+r(21)+13*sin(i*.23+j+t)
      const k=j?'#5ce4bf':'#7a9eea'
      rect(c,k+'44',x,y-h,4,h)
      rect(c,k+'55',x,y-h*.61,4,h*.61)
      rect(c,k+'88',x,y-6,4,7)
      if(r(4))rect(c,j?'#afffdc':'#b1ceff',x,y,4,1+r(2))
      if(i%3===0)rect(c,k+'aa',x,day?136+r(16):121+r(17),4+r(8))
    }
    for(let i=0;i<39;i++)rect(c,'#d6f3e3',r(W),r(82))
  })
}
// Jointed wing silhouettes. Each banked flight alternates the long primaries.
export function raven(c,x,y,dir,scale,beat){
  const a=sin(beat*PI*2)
  c.save();c.translate(R(x),R(y));c.scale(dir,1)
  const q=p=>p.map(n=>R(n*scale))
  for(const side of [-1,1]){
    const h=side*(13+9*a)+a*4
    const base=[-4,0,-6,h*.43,-14,h*.7,-22,h*.8,-19,h*.93,-27,h,-19,h+side*2,-15,h*.95+side*3,-8,h*.8+side*3,2,h*.4+side*2,4,0]
    poly(c,side<0?'#152138':'#090f21',q(base))
    path(c,'#486390',q([-21,h,-9,h*.82,1,h*.36,3,0]))
    path(c,'#7485a1',q([-14,h*.75,-9,h*.7,-6,h*.65]))
    for(let j=0;j<4;j++){
      const v=h*(.64+j*.105),u=-16-j
      poly(c,'#0c1426',q([u,v+side*3,u-8-j,v-2*side,u+5,v-side*2]))
      path(c,'#273a59',q([u-6,v-side,u+2,v]))
    }
  }
  poly(c,'#070c1a',q([-23,3,-13,-1,-19,-3,-9,-2,0,-4,4,-7,9,-7,12,-5,18,-3,11,-2,7,2,1,4,-8,3,-18,7,-16,4]))
  path(c,'#42526b',q([-9,-2,0,-4,5,-6,10,-6,14,-4]))
  rect(c,gold,8*scale,-5*scale,max(1,R(scale*2)),max(1,R(scale)))
  c.restore()
}
// Inlaid, individually outlined primaries around a lapis and gold wing joint.
export function wing(c,x,y,size,spread,dir){
  c.save();c.translate(R(x),R(y));c.scale(dir,1)
  const q=p=>p.map((v,i)=>R(v*size*(i%2?1:spread)))
  const p=(k,...points)=>poly(c,k,q(points))
  for(let i=0;i<10;i++){
    const u=157-i*11,v=-31+i*8,w=24-i*1.3
    const a=20+i*2,b=-6+i*1.6
    p('#4e2023',a,b,u-w,v+1,u+4,v-10,u-3,v+1,u-w+4,v+10,a,b+11)
    p(i%2?'#b64a27':'#d87521',a,b,u-w,v+2,u,v-6,u-7,v+2,u-w,v+8,a,b+7)
    p('#ffca5d',a,b,u-w,v+2,u,v-6,u-9,v+2,u-w,v+5,a,b+3)
    p('#fff3a1',u-w,v+2,u,v-6,u-10,v,u-w,v+4)
    p('#12606c',a,b-1,u*.76,v*.73,u*.70,v*.8+6,a,b+9)
    p('#248e8e',a+2,b,u*.76,v*.73,u*.65,v*.75+3,a,b+3)
  }
  p('#422336',12,-4,44,-20,94,-22,150,-42,116,-27,57,-8,32,18,12,10)
  p(gold,12,-6,43,-19,88,-21,150,-42,119,-30,53,-9,30,16,17,6)
  p('#bf4e1c',14,2,44,-13,91,-19,50,-7,31,12)
  path(c,sun,q([18,-5,45,-18,86,-20,136,-37]),max(1,R(2*size)))
  c.restore()
}
export function disk(c,x,y,size){
  const layers=[['#4c1723',34],['#fa8e1e',32],[sun,30],['#90241b',28],['#cf3020',26],['#f5531d',21],['#ff8e20',14],['#ffce4c',7]]
  for(const [k,w] of layers)oval(c,k,x,y,R(w*size),R(w*size))
  for(const dir of [-1,1])for(let j=0;j<4;j++){
    const a=PI*.23+j*.16
    rect(c,j%2?gold:sun,x+dir*cos(a)*size*30,y-sin(a)*size*30,3,2)
  }
}

// Lay down fixed forks, then reveal them along their length. The bright
// core breaks up at the tip, leaving small violet and blue afterimages.
export function bolt(c,x,y,u,v,f,seed,size=4){
  if(f<=0)return
  const rand=random(seed),length=max(1,Math.hypot(u-x,v-y))
  const dx=(u-x)/length,dy=(v-y)/length
  const n=max(3,R(length/8)),spread=min(8,length*.13)
  const point=(d,h)=>[R(x+dx*d-dy*h),R(y+dy*d+dx*h)]
  const trace=[]
  for(let i=0;i<=n;i++){
    const h=i&&i<n?(rand(17)-8)*spread/8:0
    const d=length*i/n
    trace.push(point(d,h))
    if(i&&i<n&&abs(h)>spread*.58)trace.push(point(d-2,h*.36))
  }
  const reach=f*(trace.length-1)
  for(let i=1;i<trace.length-1;i+=4){
    const [a,b]=trace[i],side=rand(2)?1:-1,w=min(9+rand(11),length*.31)
    if(i>reach)break
    const branch=[a,b]
    for(const [along,out] of [[.25,.4],[.12,.5],[.64,.68],[.91,1]]){
      branch.push(a+w*(dx*along-dy*out*side),b+w*(dy*along+dx*out*side))
    }
    path(c,'#6861a1',branch,2)
    path(c,'#c0ecff',branch)
  }
  // Each run has its own shoulder and notch. Keep the dark edge behind
  // all the hot pixels, even at a tight switchback.
  const runs=[],notch=random(seed+79)
  for(let i=0;i<reach;i++){
    const [a,b]=trace[i],[endX,endY]=trace[i+1],q=min(1,reach-i)
    const w=max(1,R(size*(1-.58*i/trace.length))-notch(3))
    runs.push([a,b,mix(a,endX,q),mix(b,endY,q),w])
  }
  for(const [color,pad] of [['#352752',2],['#8075ce',1],['#c3edff',0],['#fffbd6',-2]]){
    for(const [a,b,endX,endY,w] of runs){
      const width=w+pad,off=F(width/2)
      if(width>0)line(c,color,a-off,b-off,endX-off,endY-off,width)
    }
  }
}

// Broken shafts of sunlight with a few flecks of gold travelling down them.
export function sunlight(c,x,y,u,v,t){
  const rng=random(315)
  for(let j=0;j<13;j++){
    const offset=rng(53)-26
    const color=j%3?'#ffc34d72':'#fff5bfa3'
    const X=f=>mix(x,u,f)+offset*(1-.48*f)
    for(let i=0;i<9;i++){
      const p=(i+rng(10)*.05)/9,q=min(1,p+.035+rng(9)*.01)
      if(rng(5))line(c,color,X(p),mix(y,v,p),X(q),mix(y,v,q),1+rng(4),2)
    }
    const p=(t*1.6+j*.23)%1,a=X(p),b=mix(y,v,p)
    rect(c,gold,a-1,b,4,3)
    rect(c,sun,a,b-2,2,4)
  }
}

// Rays emerge through gaps in the cloud bank. The bright edges separate
// into short strokes and disappear before they reach the skyline.
export function corona(c,x,y,t){
  const r=random(471)
  for(let j=0;j<35;j++){
    const a=r(628)*.01+t*.13,dx=cos(a),dy=sin(a)
    const start=30+r(28),span=16+r(82)
    for(let i=0;i<4;i++){
      const z=start+span*i/4,len=3+r(14),w=1+r(5-i)
      const X=x+dx*z,Y=y+dy*z
      line(c,i?'#ffbc4587':'#ffed94ba',X,Y,X+dx*len,Y+dy*len,w,2)
      if(w>2)rect(c,'#fff5b6b8',X+1,Y,2+r(4))
    }
  }
}
