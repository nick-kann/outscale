// Viewer-driven Legendary cues. The floor pass precedes the actor layer.
// The final pass never draws over status bars or damage readouts.
import {R,F,min,max,sin,cos,PI,smooth,ramp,alpha,rect,line,path,poly,oval,stamp} from './pixels.js'
import {foot,tile,glint,pose,drawCel} from './field.js'
import {base} from './events.js'
import {span,pulse,mix,grit,wing,spill,light,shield,blade,sun,ink,gold,sky,mint,brass,red} from './props.js'
export const cell=(s,k)=>foot(s.day,k%7,Math.floor(k/7))
const mark=(c,s,k,col)=>tile(c,s.day,k%7,Math.floor(k/7),col,col+'21')
const colors=['#d9445f','#ff9842','#ffda53','#6dd6a0','#5bb7df','#9781ff']
export function ward(c,x,y,n){
  poly(c,ink,[x-10,y-10,x+11,y-10,x+10,y+4,x,y+13,x-10,y+5])
  poly(c,'#15567b',[x-8,y-8,x+9,y-8,x+8,y+3,x,y+10,x-8,y+4])
  path(c,sky,[x-8,y-8,x+8,y-8,x+7,y+3,x,y+9,x-8,y+3,x-8,y-8],2)
  for(let i=0;i<n;i++)rect(c,sun,x+4*i-2*n+1,y-4,2,8)
}
function cross(c,x,y,w){
  for(const d of [-1,1]){
    line(c,ink,x-w,y-w*d,x+w,y+w*d,5)
    line(c,red,x-w,y-w*d,x+w,y+w*d,3)
    line(c,sun,x-w,y-w*d,x+w,y+w*d)
  }
}
function grave(c,x,y){
  oval(c,'#17112d9c',x,y-3,19,5)
  for(let i=0;i<3;i++){
    const r=9-i*2
    oval(c,'#201a32',x+i%2*2,y-4-i*5,r+2,4)
    oval(c,'#686287',x+i%2*2,y-5-i*5,r,3)
    rect(c,'#b7b3be',x-4+i,y-8-i*5,r,2)
  }
}
// Tilted shards follow the direction of the punch. The compressed slab
// under the rear fighter appears only when a second hit was recorded.
function rupture(c,s,a,h,t){
  if(!h.length)return
  const b=cell(s,h[0].k),z=cell(s,h.at(-1).k)
  const d=Math.sign(b.x-a.x)||1,f=span(t,361,685,855,1321)
  alpha(c,f,()=>{
    const n=smooth(t,530,805)
    const length=(Math.abs(z.x-b.x)+51)*n
    for(let j=-2;j<=2;j++){
      const y=b.y+j*5,J=b.x-d*22
      const pts=[J,y,J+length*d*.29,y+4,J+length*d*.43,y-3,J+length*d*.81,y+j*3,J+length*d,y-1+j*4]
      path(c,ink,pts,4)
      path(c,'#b65b36',pts,2)
      if(j%2===0)path(c,gold,pts)
    }
    for(let j=0;j<6;j++){
      const x=b.x-16+j*length/6,y=b.y+(j%2?7:-6),H=pulse(t,596+j*24,1067)*((j%3)*6+7)
      poly(c,ink,[x-7,y,x-5,y-H,x+4,y-H-4,x+10,y])
      poly(c,'#9c7365',[x-6,y-3,x-4,y-H,x+3,y-H-2,x+6,y-4])
      line(c,'#ffcc84',x-5,y-H,x+3,y-H-3,2)
    }
  })
}
function earth(c,s,e,at){
  const t=s.time,a=at[e.cast.id],h=e.hits.filter(o=>o.id===e.cast.id)
  if(!h.length)return
  const b=cell(s,h[0].k)
  const q=ramp(t,465,733)
  if(q&&q<1){
    for(let j=0;j<4;j++){
      const p=[]
      for(let i=0;i<13;i++){
        const u=max(0,q-i*.047),v=u*PI*.82
        p.push(mix(a.x-16,b.x-4,u),a.y-24-(48-j*5)*sin(v))
      }
      path(c,['#663344','#cf592c','#ffaf38',sun][j],p,5-j)
    }
  }
  for(const [i,hit] of h.entries()){
    const anchor=cell(s,hit.k),u=ramp(t,hit.time,hit.time+310)
    const second=hit.target===e.collision?.blocker
    const x=second?mix(anchor.x,b.x,.18):anchor.x,y=second?mix(anchor.y,b.y,.18):anchor.y
    if(!u||u>=1)continue
    if(second){
      const k=span(t,hit.time,hit.time+24,hit.time+65,hit.time+158)
      glint(c,x,y-26,13*k,sun)
    }
    const r=(second?23:31)*u+4
    alpha(c,1-u,()=>{
      for(let j=0;j<6;j++){
        const a=j*PI/3
        poly(c,j%2?sun:gold,[x,y-22,x+r*cos(a),y-22+r*sin(a),x+r*.5*cos(a+.37),y-22+r*.5*sin(a+.37)])
      }
    })
    grit(c,x,y,u,i?21:39)
  }
  if(e.collision){
    const {land}=e.collision
    grit(c,b.x,b.y,ramp(t,land-40,land+220),21)
  }
}
function formation(c,s,e,at){
  const t=s.time,a=at[e.cast.id],b=at[e.cast.target]
  const q=smooth(t,145,487),end=e.hits.find(h=>h.target===e.cast.target)?.time||1110
  const g=q*(1-smooth(t,end,end+262))
  alpha(c,g,()=>{
    const X=mix(a.x+10,b.x+14,q),Y=mix(a.y,b.y,q)
    for(const i of [-1,0,1]){
      const y=Y-21+i*17,x=X+(i?0:6)
      line(c,ink,x-3,y,x+7,y-36,4);line(c,gold,x-3,y,x+7,y-36,2)
      poly(c,sun,[x+5,y-33,x+11,y-45,x+10,y-34,x+7,y-30])
      shield(c,x,y,13,'#1c6586')
    }
    if(t<end)ward(c,b.x-18,b.y-26,3)
  })
  const caught=e.hits.find(h=>h.target===e.cast.target&&h.loss<h.amount)
  if(caught)glint(c,b.x+19,b.y-26,pulse(t,caught.time-40,caught.time+203)*13,sky)
  if(!e.relay)return
  const z=cell(s,e.relay.k)
  // The second shield is issued only at relay time. A prediction alone
  // cannot produce a connecting trail or carried protection.
  alpha(c,span(t,1348,1421,1610,1840),()=>{
    for(let i=0;i<2;i++){
      const u=smooth(t,1348+45*i,1551+39*i)
      const x=mix(b.x-18,z.x-20,u)-15*sin(PI*u),y=mix(b.y-19,z.y-18,u)
      path(c,'#256899',[b.x-19,b.y-22,x-8,y-10,x,y],4)
      path(c,sky,[b.x-19,b.y-22,x-8,y-10,x,y],2)
      shield(c,x,y,10,'#186081')
    }
  })
  glint(c,z.x-21,z.y-18,9*pulse(t,1530,1791),sky)
}
function gust(c,s,e,at){
  const t=s.time,steps=e.steps.filter(m=>m.source===e.cast.id)
  if(!steps.length)return
  const f=span(t,148,437,985,1230)
  alpha(c,f,()=>{
    for(const [i,m] of steps.entries()){
      const a=at[m.id],d=i?1:-1,b=a.y-a.lift
      wing(c,a.x+d*9,b-11,d,37,20+15*sin(t*.019))
      const p=cell(s,m.from)
      for(let j=0;j<3;j++){
        const v=d*(j*6+6),w=sin(t*.02+j)
        const arr=[mix(p.x,a.x,.24)+v,p.y*.76+b*.24-5,mix(p.x,a.x,.55)+v+d*7+w*3,mix(p.y,b,.58),a.x+v,b-4]
        path(c,'#8f502e9a',arr,4);path(c,j===0?sun:gold,arr,2)
      }
    }
    const a=at[steps[0].id],b=at[steps[1].id]
    path(c,brass,[a.x,a.y-a.lift-4,b.x,b.y-b.lift-4],4)
    path(c,sun,[a.x,a.y-a.lift-4,b.x,b.y-b.lift-4],2)
  })
  for(const m of steps)if(!m.clash){
    const z=cell(s,m.to)
    grit(c,z.x,z.y,ramp(t,1112,1492),21)
  }
}
// Draw a segmented bridge in perspective. The guarded end remains broken
// in the contested recording. Only the landing lights, never a second pawn.
function bifrost(c,s,e,t){
  const m=e.steps.find(m=>m.id===e.cast.id)
  if(!m)return
  const a=cell(s,m.from),b=cell(s,m.to)
  const q=span(t,103,397,1005,1375)
  alpha(c,q,()=>{
    for(let j=0;j<18;j++){
      const u=j/18,v=(j+.91)/18
      const f=span(t,175+j*24,249+j*24,860+j*8,1190+j*7)
      if(!f||(m.clash&&j>=14))continue
      const pt=(n,w)=>[mix(a.x,b.x,n)+w*.54,mix(a.y,b.y,n)-42*sin(PI*n)-w*.93]
      alpha(c,f,()=>{
        for(let i=0;i<6;i++){
          const w=i*4-12
          poly(c,colors[i],[...pt(u,w),...pt(v,w),...pt(v,w+4),...pt(u,w+4)])
        }
        for(const w of [-12,12])line(c,sun,...pt(u,w),...pt(v,w))
        line(c,'#38324c62',mix(a.x,b.x,u)-4,mix(a.y,b.y,u)+2,mix(a.x,b.x,v),mix(a.y,b.y,v)+2,6)
      })
    }
    for(const [i,end] of [a,b].entries()){
      for(let j=0;j<6;j++){
        const h=(65+17*cos(t*.014+j))*smooth(t,104+i*220,390+i*220)
        rect(c,colors[j]+'77',end.x-20+j*7,end.y-h,6,h)
      }
      for(const d of [-1,1]){
        const x=end.x+d*23,y=end.y
        path(c,ink,[x,y,x,y-53,end.x,y-78],6)
        path(c,'#4f77a6',[x,y,x,y-53,end.x,y-78],4)
        path(c,gold,[x,y,x,y-53,end.x,y-78])
        for(let j=0;j<4;j++)rect(c,sky,x+1,y-j*12-8,3,5)
      }
      glint(c,end.x,end.y-77,6,sky)
    }
  })
}
function helm(c,x,y,q){
  alpha(c,q,()=>{
    stamp(c,{o:ink,y:gold,r:'#f14335',d:'#8e202a',w:sun},[
      '...oooooo....','..orrrrddo...','.orrddddddo..','orooooyyoooo.','oo.oywwwyo...','..oyyyyyyyo..','..owoyyyoyo..','..oyooyooyo..','..oyooyooyo..','..oyooyooyo..','..oo..o..oo..'
    ],x-12,y-11,2)
  })
}
function war(c,s,e,at){
  const t=s.time,a=at[e.cast.id]
  for(const [index,id] of (e.cast.targets||[]).entries()){
    const b=at[id],hit=e.hits.find(h=>h.war&&h.target===id)
    const q=smooth(t,88,372),g=q*(1-smooth(t,hit?948:891,hit?1079:1298))
    helm(c,mix(a.x,b.x+23,q),mix(a.y-36,b.y-43,q)-14*sin(PI*q),g)
    if(!hit)continue
    const f=smooth(t,982,hit.time)
    alpha(c,span(t,870,1046,hit.time,1470),()=>{
      const d=index?1:-1,x=b.x+d*(48-45*f),y=b.y-62+f*42
      const point=(l,w)=>[x+d*(l+w),y-l+w]
      for(let i=0;i<hit.amount;i++){
        const u=i*6-6
        line(c,'#d52d209e',...point(48,u),...point(4,u),4)
      }
      poly(c,ink,[...point(-3,0),...point(9,-6),...point(33,-4),...point(34,4),...point(8,6)])
      poly(c,red,[...point(0,0),...point(9,-4),...point(33,-3),...point(33,3),...point(8,4)])
      poly(c,sun,[...point(0,0),...point(9,-4),...point(33,-3),...point(33,0)])
      for(const [A,B] of [[[33,-9],[33,9]],[[34,0],[46,0]]]){
        line(c,ink,...point(...A),...point(...B),5)
        line(c,gold,...point(...A),...point(...B),3)
      }
      for(let i=0;i<3;i++){
        const X=b.x-9+i*10
        path(c,'#f34326',[X-7,b.y+1,X+3,b.y-5,X+15,b.y-4],3)
      }
    })
    glint(c,b.x+4,b.y-21,14*pulse(t,1248,1508),red)
    grit(c,b.x,b.y,ramp(t,1274,1668),21)
  }
}
function shades(c,s,e){
  const t=s.time
  for(const h of e.hits){
    if(!h.spirit||h.origin==null)continue
    const a=cell(s,h.origin),z=cell(s,h.k),dir=z.x>=a.x?1:-1
    const f=span(t,269,634,h.time,h.time+288)
    alpha(c,f,()=>{
      const X=a.x+dir*10*pulse(t,641,h.time+110),Y=a.y+42*(1-f)
      c.save()
      c.beginPath();c.rect(a.x-41,a.y-74,85,75);c.clip()
      const clock=max(0,t-h.time+(base(h.spirit)==='robin'?648:612))
      const art=pose(base(h.spirit),'attack',clock,'#63e2c19e')
      drawCel(c,art,X,Y,dir<0)
      for(let i=0;i<4;i++){
        const y=a.y-i*4-(t*.023)%4
        rect(c,'#9affd992',X-13+i*2,y,23-i*3,1)
      }
      c.restore()
    })
  }
}
function projectile(c,s,h){
  const t=s.time,id=base(h.spirit||h.id)
  if(!['robin','blackbeard'].includes(id))return
  const a=h.origin!=null?cell(s,h.origin):null
  return (from,to)=>{
    const p=a||from,dir=Math.sign(to.x-p.x)||1
    const u=ramp(t,h.time-(h.spirit?158:223),h.time)
    if(!u||u===1)return
    const x=mix(p.x+16*dir,to.x-7*dir,u),y=mix(p.y-27,to.y-21,u)
    line(c,ink,x-dir*19,y,x,y,3)
    line(c,h.spirit?mint:gold,x-dir*19,y,x,y,2)
    if(id==='robin'){
      poly(c,ink,[x-6*dir,y-4,x+3*dir,y,x-6*dir,y+5])
      line(c,sun,x-5*dir,y-2,x+dir,y)
      line(c,'#d15435',x-dir*19,y-3,x-dir*15,y,2)
    }else oval(c,ink,x,y,4,4)
  }
}
export function below(c,s,e,at){
  const t=s.time,k=e.cast,a=k&&at[k.id]
  for(const m of e.steps){
    if(m.clash||s.reduced||t>213)mark(c,s,m.to,m.clash?'#ff8766':gold)
  }
  for(const h of e.hits)if(s.reduced||t>=h.time-140&&t<h.time+369)mark(c,s,h.k,h.loss?'#fd8b53':sky)
  for(const g of e.marks)if(g.kind==='grave'){
    const a=cell(s,g.k),hit=e.hits.find(h=>h.target===g.id&&h.hp===0)
    if(s.reduced||!hit||t>=hit.time+354)grave(c,a.x,a.y)
  }
  if(s.reduced&&k){
    if(s.id==='athena'||s.id==='hermes')mark(c,s,at[k.target].square,sky)
    if(s.id==='ares')for(const id of k.targets)mark(c,s,at[id].square,'#ff8254')
  }
  if(!k||s.reduced)return
  if(s.id==='hercules')rupture(c,s,a,e.hits.filter(h=>h.id===k.id),t)
  if(s.id==='athena'){
    const b=at[k.target]
    alpha(c,span(t,153,370,736,1100),()=>spill(c,a.x,a.y,b.x-a.x+30,'#174e7588','#abdffd99'))
  }
  if(s.id==='hermes')gust(c,s,e,at)
  if(s.id==='heimdall')bifrost(c,s,e,t)
  if(s.id==='hades'){
    for(const h of e.hits)if(h.origin!=null&&h.spirit){
      const b=cell(s,h.origin)
      alpha(c,span(t,105,434,970,1331),()=>{
        const u=smooth(t,106,532),x=mix(a.x,b.x,u),y=mix(a.y,b.y,u)
        const ray=[]
        for(let i=0;i<=12;i++){
          const q=i/12
          ray.push(mix(a.x,x,q),mix(a.y-14,y,q)-sin(q*PI)*(14+5*sin(t*.012+i)))
        }
        alpha(c,1-smooth(t,532,820),()=>{
          path(c,'#13203c',ray,5);path(c,'#347673',ray,3);path(c,mint,ray)
        })
        for(const d of [-1,1]){
          const X=b.x+d*21
          const v=sin(t*.013+d)*4
          poly(c,'#216558',[X-6,b.y,X-3,b.y-19,X+v,b.y-40,X+v+2,b.y-23,X+6,b.y-29,X+5,b.y])
          path(c,mint,[X,b.y-4,X+2,b.y-13,X+v,b.y-25],2)
        }
        light(c,b.x,b.y-16,29,'#34d8a5bd')
        for(let j=-2;j<=2;j++)rect(c,'#98f6bd88',b.x+6*j,b.y-37+7*sin(j+t*.021),2,27)
      })
    }
    shades(c,s,e)
  }
}
export function above(c,s,e,at){
  const t=s.time
  if(!s.reduced){
    if(e.cast){
      if(s.id==='hercules')earth(c,s,e,at)
      if(s.id==='athena')formation(c,s,e,at)
      if(s.id==='ares')war(c,s,e,at)
    }
    for(const h of e.hits){
      projectile(c,s,h)?.(at[h.id],cell(s,h.k))
      const q=pulse(t,h.time-42,h.time+174)
      if(q>0&&h.loss>0){
        const {x,y}=cell(s,h.k)
        if(h.target===e.collision?.blocker)continue
        glint(c,x-6,y-23,10*q,h.spirit?mint:gold)
      }
    }
  }
  for(const m of e.steps)if(m.clash){
    const b=cell(s,m.to)
    const f=s.reduced?1:span(t,497,734,1045,1334)
    alpha(c,f,()=>cross(c,b.x,b.y-19,8))
  }
}
