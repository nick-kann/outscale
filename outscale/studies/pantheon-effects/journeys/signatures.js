// All target references originate in sceneFor. No sprite can select a target.
import {R,F,sin,cos,PI,min,max,abs,rect,stamp,path,line,oval,poly,alpha,smooth,ramp} from './pixels.js'
import {foot,tile,glint,fragments,pose,drawCel} from './field.js'
import {mix,ink,sun,gold,ice,mint,steel,red,brass,light,dust,vapor,bottle,bat,rivet,leaf,linked,pool,splash,frostStar,arcway,book,pennant} from './detail.js'
import {impact,atCell} from './events.js'
const pulse=(t,a,b)=>sin(PI*ramp(t,a,b))
const point=(s,k)=>foot(s.day,...atCell(k))
const stroke=(c,p,k=gold,l=sun,w=3)=>{path(c,ink,p,w+1);path(c,k,p,w);path(c,l,p)}
const loc=(v,u,t)=>v.steps.filter(m=>m.unit===u&&!m.clash&&t>=m.end).at(-1)?.to??u.k
function panel(c,x,y,n,f=1){
  alpha(c,f,()=>{
    poly(c,ink,[x-11,y-10,x+12,y-10,x+10,y+6,x,y+13,x-9,y+6])
    poly(c,'#3d829b',[x-9,y-8,x+10,y-8,x+8,y+5,x,y+11,x-7,y+5])
    path(c,ice,[x-7,y-7,x+8,y-7,x+6,y+4,x,y+9,x-6,y+4,x-7,y-7])
    for(let i=0;i<n;i++)rect(c,sun,x-2*n+i*4+1,y-3,2,7)
  })
}
function flash(c,p,t,start,col=gold){
  const q=ramp(t,start,start+314)
  if(!q||q===1)return
  const x=p.x-6,y=p.y-22
  glint(c,x,y,12*(1-q),col)
  for(let j=0;j<6;j++){
    const a=j*2.4,r=q*19+4,s=3*(1-q)
    rect(c,j%2?sun:col,x+cos(a)*r,y+sin(a)*r+q*q*9,s,s+1)
  }
}
function shot(c,a,b,q,k=gold,h=0){
  if(q<=0||q>=1)return
  const at=u=>[mix(a.x,b.x,u),mix(a.y,b.y,u)-h*sin(PI*u)]
  const [x,y]=at(q)
  stroke(c,[...at(max(q-.13,0)),x,y],k,sun,2)
  oval(c,ink,x,y,4,4);oval(c,k,x,y-1,3,3);rect(c,sun,x-2,y-2,3,1)
}
function incoming(c,s,v,at){
  for(const [id,o] of Object.entries(v.orders)){
    const from=v.find(id),target=v.find(o.victim)
    if(!from.foe||o.kind!=='hit'||!target)continue
    const a=at(from),b=point(s,target.k),t=s.time,k=impact[s.id]
    if(from.name==='blackbeard'||from.name==='david'){
      const f=ramp(t,k-348,k),miss=s.id==='alice'||s.id==='nemo'||s.id==='houdini'
      const dest={x:b.x,y:b.y-29}
      if(s.id==='alice')dest.y-=6
      if(s.id==='monster')Object.assign(dest,{x:at(target).x,y:at(target).y-23})
      const start={x:a.x-14,y:a.y-24}
      if(o.skill&&s.id==='nemo')for(const dy of [-6,6])shot(c,{...start,y:start.y+dy},{...dest,y:dest.y+dy},f,red)
      shot(c,start,dest,f,'#df9852',from.name==='david'?12:0)
      if(miss&&t>=k){
        const d=ramp(t,k,k+132)
        shot(c,dest,{x:dest.x+(dest.x-a.x)*.34,y:dest.y+(b.y-a.y)*.33},d,'#d49241')
      }
    }
  }
}
export function backdrop(c,s,v,at){
  const {id,time:t,reduced}=s,A=at(v.caster)
  const mark=(k,col=gold)=>tile(c,s.day,...atCell(k),col,col+'20')
  const time=impact[id]
  for(const h of v.hits)if(t>time-244)mark(h.k,h.unit.foe?gold:'#ef977b')
  for(const m of v.steps){
    if(id==='nemo'&&t<1402)continue
    if(t>=m.start-121)mark(m.to,m.clash&&t>=m.start?'#ef7469':m.unit.foe?'#efab72':mint)
  }
  if(id==='hook')mark(v.landing,v.steps.some(m=>m.phase==='displace')?mint:'#ec755a')
  if(id==='merlin'||id==='monster'||id==='bigfoot')mark(v.target.k,ice)
  if(id==='napoleon')mark(v.target.k,'#ffb775')
  if(id==='einstein')mark(v.link.k,gold)
  if(id==='frost')iceField(c,s,v,at)
  if(reduced)return
  if(id==='einstein')arrowShadow(c,s,v,at)
  if(id==='nemo'){
    const b=point(s,v.caster.k),f=pulse(t,0,876)
    if(f>0)alpha(c,f,()=>pool(c,b.x,b.y,26*f,t*.001))
    if(t>=1402)alpha(c,pulse(t,1402,1868),()=>pool(c,A.x,A.y,24,t*.001))
  }
  if(id==='heimdall')bridge(c,s,v,at)
  if(id==='mermaid')tide(c,s,v,at)
  if(id==='shere')brush(c,s,v,at)
  if(id==='alexander')formation(c,s,v,at)
  if(id==='merlin')windows(c,s,v,at)
}
export function foreground(c,s,v,at){
  const {id,time:t,reduced}=s
  if(!reduced){
    incoming(c,s,v,at)
    effects[id](c,s,v,at)
    for(const h of v.hits){
      const p=at(h.unit)
      if(h.loss)flash(c,p,t,h.at)
      else if(['bunyan','spartacus','einstein'].includes(id))flash(c,p,t,h.at,ice)
    }
    const m=v.steps.find(m=>m.clash)
    if(m){
      const a=point(s,m.to),f=pulse(t,m.start,m.end)
      alpha(c,f,()=>{for(const d of [-1,1])stroke(c,[a.x-7,a.y-18-d*7,a.x+7,a.y-18+d*7],red,sun,3)})
    }
  }else{
    for(const h of v.hits)if(h.loss===0&&h.unit.hp)panel(c,at(h.unit).x-16,at(h.unit).y-20,0)
    if(id==='holmes'&&s.trial==='move'){const p=at(v.find('mulan'));panel(c,p.x-15,p.y-24,3)}
  }
  if(id==="frost"&&t>=1652&&v.changes.some(u=>u.frozen)){const b=at(v.find("r-hercules"));frostStar(c,b.x+16,b.y-41,7)}
  if(id==='tortoise'&&t>621)spent(c,at(v.caster))
  if(id==='jekyll'&&t>=659)bonus(c,at(v.caster))
  if(id==='perseus'&&t>=1142&&v.changes.some(x=>x.sleep))sleep(c,at(v.find('r-sandman')))
}
// A single-use potion and the reduced actor share the original foot pivot.
function shrink(c,s,v,at){
  const a=at(v.caster),t=s.time
  const q=ramp(t,27,429)
  alpha(c,pulse(t,6,465),()=>{
    bottle(c,a.x+15-10*q,a.y-20-q*15,'#ff74ad')
    rect(c,'#ffb4be',a.x+4,a.y-30+q*4,2,2)
  })
  for(let d of [-1,1]){
    const f=pulse(t,242,732)
    alpha(c,f,()=>{
      const X=a.x+d*16,b=a.y-14
      oval(c,ink,X,b+7,4,9);rect(c,'#ffe5ba',X-2,b,5,12)
      oval(c,ink,X,b,10,6);oval(c,'#d94054',X,b-1,9,5)
      rect(c,sun,X-5,b-3,3,2);rect(c,sun,X+1,b-5,3,3)
    })
  }
  vapor(c,a.x,a.y-3,ramp(t,1020,1390),'#d3a3ba',4)
}
function crooked(c,s,v,at){
  const a=at(v.caster),b=at(v.target),t=s.time
  const cast=ramp(t,422,771),back=smooth(t,1244,1535)
  if(t<422||t>1535)return
  const x=a.x+16,y=a.y-24,X=mix(x,b.x-5,cast*(1-back)),Y=mix(y,b.y-17,cast*(1-back))
  const pts=[]
  for(let j=0;j<=18;j++){
    const u=j/18
    pts.push(mix(x,X,u),mix(y,Y,u)+sin(u*PI)*(5-17*sin(cast*PI)))
  }
  stroke(c,pts,'#83412d','#f8be66',2)
  stroke(c,[X-4,Y-4,X+1,Y+6,X+6,Y+10,X+12,Y+9,X+15,Y+4,X+14,Y-1],'#678597',ice,3)
  poly(c,sun,[X+11,Y+1,X+11,Y-6,X+16,Y+1])
  rivet(c,X-4,Y-4,2,brass)
  glint(c,X+12,Y-4,4*pulse(t,637,895))
  if(!v.steps.some(m=>m.phase==='displace'))flash(c,{x:X+8,y:Y+21},t,1050,red)
  else dust(c,b.x,b.y,ramp(t,1267,1540),'#b89268')
}
function escapeAct(c,s,v,at){
  const m=v.steps[0],t=s.time
  for(const [i,k] of [m.from,m.to].entries()){
    const a=point(s,k),q=ramp(t,84+i*372,690+i*383)
    if(!q||q===1)continue
    const w=R(21*sin(q*PI))
    alpha(c,sin(q*PI)**.45,()=>{
      for(let j=-w;j<=w;j++){
        const x=a.x+j,Y=a.y-42+R(sin(j*.52+q*9)*2)
        rect(c,j%6?'#6f193e':'#33122d',x,Y,1,37)
        if((j+24)%6<3)rect(c,'#ae2245',x,Y+1,1,33)
        rect(c,gold,x,Y+33,1,2);rect(c,'#ffd67a',x,Y,1,2)
      }
    })
    vapor(c,a.x,a.y-5,q,'#c7b3c2',6)
  }
  const a=point(s,m.from)
  if(t>=751)for(let d of [-1,1]){
    const q=ramp(t,751,1292)
    alpha(c,1-q,()=>linked(c,a.x+7*d,a.y-6*q,a.x+18*d,a.y-8*q))
  }
}
// One projectile follows the resolved link. The path and its moving
// shadow share a clock so no detached spell survives a seek or cancel.
export const bowRelease=537
function rayPoint(b,z,u){
  const bow=b.y-29,hit=z.y-23
  const bend=smooth(u,.035,.45)*(1-smooth(u,.45,.97))
  return [mix(b.x+18,z.x-8,u),mix(bow,hit,u)-39*bend]
}
function arrowShadow(c,s,v,at){
  const t=s.time,q=ramp(t,bowRelease,impact.einstein)
  if(q<=0||q>=1)return
  const b=at(v.link),z=at(v.target)
  const [x]=rayPoint(b,z,q),y=mix(b.y,z.y,q)-1
  const lift=sin(PI*q)
  alpha(c,.68-.32*lift,()=>{
    oval(c,'#211527',x-14,y,13,2)
    oval(c,'#211527',x-5,y,4,3)
  })
}
// Use the local tangent to keep the head, shaft and feathers rigid while
// the light curves over a blocker. One unit here is one field pixel.
function lightArrow(c,b,z,q){
  const [x,y]=rayPoint(b,z,q),[X,Y]=rayPoint(b,z,q-.075)
  const len=Math.hypot(x-X,y-Y),dx=(x-X)/len,dy=(y-Y)/len
  const at=(u,h)=>[R(x+dx*u-dy*h),R(y+dy*u+dx*h)]
  const shape=(k,...p)=>poly(c,k,p.flatMap(([u,h])=>at(u,h)))
  const shaft=(k,u,v,h=0,w=1)=>line(c,k,...at(u,h),...at(v,h),w)
  shaft(ink,-29,-5,-1,3)
  shaft('#a76229',-28,-5,1)
  shaft('#ffda72',-27,-5)
  for(const d of [-1,1]){
    shape(ink,[-22,0],[-29,0],[-33,5*d],[-26,5*d],[-20,0])
    shape('#a43c27',[-23,0],[-28,0],[-31,4*d],[-26,4*d],[-22,0])
    shaft(sun,-29,-26,3*d)
    shaft(gold,-27,-23,d)
  }
  shape(ink,[2,0],[-11,6],[-9,0],[-11,-6])
  shape('#cf792b',[0,0],[-9,4],[-7,0],[-9,-4])
  shape(sun,[0,0],[-7,1],[-9,-4])
  rect(c,sun,x-1,y-1,2,2)
}
function bend(c,s,v,at){
  const t=s.time,a=at(v.caster),b=at(v.link),z=at(v.target)
  const x=b.x+18,y=b.y-29
  // A spark climbs from the pointing hand and catches the drawn bow.
  if(t>309&&t<632){
    const q=smooth(t,341,521),f=pulse(t,309,632)
    const tip=u=>[mix(a.x+30,x,u)+6*sin(PI*u),mix(a.y-23,y,u)]
    const tail=[]
    for(let j=0;j<=9;j++)tail.push(...tip(max(0,q-j*.055)))
    alpha(c,f,()=>stroke(c,tail,brass,sun,2))
    glint(c,...tip(q),5*f,gold)
    const hit=pulse(t,423,632)
    alpha(c,hit,()=>{
      path(c,gold,[x-4,y-9,x,y-4,x,y+3,x-5,y+10],2)
      line(c,sun,x-17,y,x+1,y,2)
      glint(c,x+1,y,6*hit)
    })
  }
  const q=(t-bowRelease)/(impact.einstein-bowRelease)
  if(q>0&&q<1.34){
    // A fine broken spectrum lingers only behind the physical arrow.
    const end=q<1?q-.115:1,begin=max(0,q-.54)
    for(let i=0;i<25;i++){
      const u=begin+i*(end-begin)/25,w=begin+(i+1)*(end-begin)/25
      if(w<=u||u<0)continue
      const [X,Y]=rayPoint(b,z,u),[U,V]=rayPoint(b,z,w)
      alpha(c,(i/25)*(1-smooth(q,.97,1.34)),()=>{
        line(c,'#80375a',X,Y+1,U,V+1,2)
        if(i>8)line(c,'#96f4e5',X,Y-1,U,V-1)
        line(c,i<13?gold:sun,X,Y,U,V,2,1)
      })
    }
    if(q<1)lightArrow(c,b,z,q)
  }
  if(v.target.armor)panel(c,z.x-15,z.y-20,3,pulse(t,326,1473))
}
function clearCut(c,s,v,at){
  const a=at(v.caster),b=at(v.target),t=s.time
  const n=v.hits[0].amount-v.hits[0].loss
  const f=smooth(t,89,414)*(1-smooth(t,838,1142))
  if(n)alpha(c,f,()=>{
    for(let i=0;i<n;i++){
      const x=b.x-15-i*2,y=b.y-6-i*6
      rect(c,ink,x-3,y-6,13,8);rect(c,'#4482b4',x-2,y-5,11,6);rect(c,ice,x-2,y-5,11,2)
    }
  })
  const q=ramp(t,694,923)
  if(q>0&&q<1){
    const pts=[]
    for(let j=0;j<11;j++){
      const u=max(0,q-.041*j),r=u*1.96-1.46
      pts.push(a.x+4+35*cos(r),a.y-25+29*sin(r))
    }
    path(c,'#cb7637',pts,3);path(c,sun,pts)
  }
  fragments(c,b.x-12,b.y-8,ramp(t,833,1275),n?ice:'#db9956',n?10:5,18)
}
function brush(c,s,v,at){
  const q=ramp(s.time,271,1160),a=at(v.caster)
  if(!q||q===1)return
  for(let i=0;i<6;i++){
    const x=a.x-19-i*4
    alpha(c,sin(PI*q),()=>leaf(c,x,a.y-2-i%3*3,-1,7+i%2*6))
  }
}
function ambush(c,s,v,at){
  const a=at(v.caster),b=at(v.target),t=s.time,q=ramp(t,645,992)
  glint(c,a.x+15,a.y-17,pulse(t,112,453)*4,red)
  if(q>0&&q<1)for(let i=-1;i<=1;i++){
    const X=b.x-12+i*6,Y=b.y-14,r=min(1,q*2)
    alpha(c,sin(q*PI),()=>{
      poly(c,'#8e2328',[X,Y,X+13*r,Y-20*r,X+4,Y+3]);line(c,'#ffe5a6',X,Y,X+13*r,Y-20*r)
    })
  }
  dust(c,a.x,a.y,ramp(t,1077,1414),'#ba8b5a',14)
}
function advance(c,s,v,at){
  const a=at(v.caster),b=at(v.target),t=s.time,q=ramp(t,542,835)
  if(v.target.armor)panel(c,b.x-15,b.y-19,3,pulse(t,170,1150))
  if(q>0&&q<1)alpha(c,sin(q*PI),()=>{
    const x=a.x+17,y=a.y-25
    poly(c,'#e0963a',[x,y-4,x+25,y+15*q-8,x,y+2])
    line(c,sun,x,y,x+25,y+15*q-8)
  })
  if(!v.steps.length||t<776)return
  for(const d of [-1,1]){
    const u=ramp(t,776,1275)
    alpha(c,1-u,()=>linked(c,b.x+d*6,b.y-20+16*u,b.x+d*(10+14*u),b.y-23+16*u*u))
  }
  dust(c,a.x,a.y,ramp(t,1299,1708),'#af8667')
}
function bolt(c,s,v,at){
  const a=at(v.caster),b=at(v.target),t=s.time,f=ramp(t,604,1015)
  const powered=v.hits[0].amount===4
  alpha(c,pulse(t,246,766),()=>{
    // The arms of the crossbow flex, then the string springs forward.
    const X=a.x+19,Y=a.y-35
    stamp(c,{k:ink,b:brass,g:gold,h:ice,s:steel},[
      '.....kk','......ksk','.......khk','........kgk','........kgk',
      '...kkkkkkgkkk','kkgbbhhhhhhhhkk','kbgbgbbbgggbkk','kkkbbkkkkgkk',
      '..kk....kgk','.......khk','......ksk','.....kk'
    ],X-14,Y-12,2)
    const pull=14*(1-smooth(t,591,655))
    path(c,ice,[X-3,Y-11,X-pull,Y,X-3,Y+11])
  })
  if(powered)for(const d of [-1,1])alpha(c,pulse(t,171,904),()=>bat(c,b.x+19*d,b.y-39-10*sin(t*.009),t*.001,d))
  if(f>0&&f<1){
    const x=mix(a.x+16,b.x-6,f),y=mix(a.y-35,b.y-21,f)
    if(powered)light(c,x,mix(a.y,b.y,f),24,'#c7dcff9a',.37)
    stamp(c,{o:ink,b:'#ad6733',s:steel,w:sun,f:ice},[
      'ff..................so','offf................wso',
      '..offfoo...........owwss','..obbbbbbbbbbbbbbboowwwwws',
      '.offfooooooooooooooowsss','off.................sso','....................so'
    ],x-39,y-7,2)
    for(let i=1;i<=5;i++){
      const u=max(0,f-.053*i)
      rect(c,i%2?ice:sun,mix(a.x+8,b.x-12,u),mix(a.y-35,b.y-21,u)+sin(i*7+t*.016)*6,5,2)
    }
    if(powered)glint(c,x-1,y,6,ice)
  }
}
function tide(c,s,v,at){
  const t=s.time,m=v.steps[0],p=at(v.target),a=at(v.caster)
  if(!m)return
  const q=pulse(t,611,1697)
  alpha(c,q,()=>{
    const src=point(s,m.from),b=point(s,m.to)
    const span=src.x-b.x+34
    for(let i=0;i<=span;i++){
      const u=i/span,x=src.x+17-i,y=mix(src.y,b.y,u)
      const w=R((6+2.7*sin(u*16-t*.017)+1.6*cos(u*29-t*.013))*sin(PI*u)**.65)
      if(w<1)continue
      rect(c,'#16426a',x,y-w,1,w*2+2)
      rect(c,'#2f9fba',x,y-w,1,w*1.4)
      rect(c,'#a4e7e2',x,y-w,1,2)
      if(sin(u*42-t*.028)>.6)rect(c,sun,x,y+2*sin(u*14),1,2)
    }
    pool(c,p.x,p.y,23,t*.001)
    light(c,a.x+16,a.y,29,'#65cedb89',.3)
  })
}
function pull(c,s,v,at){
  const t=s.time,a=at(v.caster),b=at(v.target)
  if(!v.steps.length){splash(c,a.x,a.y,ramp(t,308,855),12);return}
  const u=ramp(t,832,1567)
  if(u>0&&u<1){
    const X=b.x+15,Y=b.y-3,Q=sin(PI*u)
    for(let j=0;j<3;j++){
      const p=[],w=Q*(23-j*4)
      for(let i=0;i<19;i++){
        const a=i*.203-1.63
        p.push(X+cos(a)*w*.63+3*j,Y-(sin(a)+1)*w*.73)
      }
      path(c,['#1b4776','#4ebcc4',ice][j],p,5-j)
      rect(c,sun,p.at(-2),p.at(-1),6,2)
    }
  }
  splash(c,b.x,b.y,ramp(t,1386,1777),19)
}
function carry(c,s,v,at){
  const a=at(v.caster),b=at(v.target),t=s.time
  const f=pulse(t,186,1316)
  alpha(c,f,()=>{
    const d=b.y<a.y?-1:1,X=b.x,Y=b.y-b.lift
    const pts=[a.x-10,a.y-25,a.x-17,a.y-23+21*d,X-18,Y-4,X,Y+1,X+16,Y-5]
    path(c,ink,pts,6);path(c,'#733f30',pts,4);path(c,'#da8e48',pts,2)
    for(let i=0;i<4;i++)leaf(c,X-13+7*i,Y-1,i%2?1:-1,6)
  })
  dust(c,a.x,a.y,ramp(t,989,1458),'#88664b',17)
}
function intercept(c,s,v,at){
  const a=at(v.caster),b=at(v.target),t=s.time
  // Two bolt heads flare as the redirected strike meets his shoulder.
  const f=pulse(t,251,1058)
  alpha(c,f,()=>{
    for(let i=0;i<2;i++){
      const x=a.x+9+i*5,y=a.y-32+i*4
      path(c,'#153548',[x-7,y-8,x+1,y-2,x-4,y+1,x+3,y+7],3)
      path(c,ice,[x-7,y-8,x+1,y-2,x-4,y+1,x+3,y+7])
    }
    light(c,a.x+6,a.y,24,'#7cfcdd86',.34)
  })
  if(t>882)fragments(c,a.x+9,a.y-17,ramp(t,882,1250),ice,6,14)
}
function shell(c,s,v,at){
  const a=at(v.caster),x=a.x,y=a.y-6,t=s.time
  const q=smooth(t,74,456)*(1-smooth(t,1018,1361))
  if(!q)return
  alpha(c,q,()=>{
    oval(c,ink,x,y,24,6)
    for(let i=-23;i<=23;i++){
      const h=R(Math.sqrt(1-i*i/540)*25*q)
      rect(c,ink,x+i,y-h,1,h+2)
      rect(c,'#a0a737',x+i,y-h+2,1,h-2)
      rect(c,'#46652a',x+i,y-h+4,1,max(0,h-6))
      rect(c,'#f2c651',x+i,y-1,1,2)
    }
    if(q>.75)for(let i=-1;i<=1;i++){
      const X=x+13*i,Y=y-13+i*i*3
      const p=[X-7,Y-2,X,Y-7,X+7,Y-2,X+6,Y+5,X,Y+8,X-6,Y+4,X-7,Y-2]
      poly(c,'#617c24',p);path(c,'#202931',p,2);path(c,'#deb84a',p)
    }
  })
}
function spent(c,a){
  stamp(c,{o:ink,g:'#abb736',y:gold},['...ooooo...','..oggoog...','.ogggogggo.','.oggoggggo.','ogggooogggo','oggggoggggo','oyyyoyyyyyo','.ooooooooo.'],a.x+14,a.y-19)
}
function formation(c,s,v,at){
  const a=at(v.caster),b=at(v.find('mulan')),t=s.time
  if(v.steps.length===1)return
  alpha(c,pulse(t,121,1523),()=>{
    path(c,'#5a2146',[a.x,a.y-6,b.x,b.y-5],5)
    path(c,'#ffc753',[a.x,a.y-6,b.x,b.y-5],2)
    for(const p of [a,b])for(let j=0;j<2;j++){
      const x=p.x-18-8*j
      path(c,'#ffb83b',[x,p.y-11,x+7,p.y-6,x,p.y-1],2)
    }
  })
}
function charge(c,s,v,at){
  const b=at(v.find('mulan')),a=at(v.caster),t=s.time
  if(v.steps.length>1){
    panel(c,b.x+17,b.y-30,2,smooth(t,89,392)*(1-smooth(t,811,980)))
    if(t>923)dust(c,b.x-6,b.y,ramp(t,950,1643),'#be915b',14)
  }
  dust(c,a.x,a.y,ramp(t,916,1709),'#bc8959')
}
function grapple(c,s,v,at){
  const p=at(v.caster),b=at(v.target),t=s.time,g=smooth(t,160,624)*(1-smooth(t,896,1343))
  const X=p.x+15,Y=p.y-21
  if(g>0)alpha(c,g,()=>{
    // Short wraps close at the hands and compress at the struggle.
    const w=R(5+4*(1-g))
    for(let i=0;i<3;i++){
      const y=Y+i*4-5
      line(c,ink,X-w,y,X+w,y-3,4)
      line(c,'#925021',X-w,y+1,X+w,y-2,3)
      line(c,'#f3c681',X-w,y,X+w,y-3)
    }
    rivet(c,X-2,Y,2)
    if(v.orders[v.target.id]?.to!=null){
      dust(c,b.x+6,b.y,ramp(t,406,984),'#c29062',13)
      glint(c,X+2,Y,5*pulse(t,702,983))
    }
  })
}
function artillery(c,s,v,at){
  const t=s.time,p=point(s,v.target.k),a=at(v.caster)
  const f=pulse(t,0,1280)
  alpha(c,f,()=>{
    const x=p.x-17,y=p.y-32
    line(c,ink,x,y,x,p.y-3,3);line(c,gold,x,y,x,p.y-4)
    pennant(c,x,y,1,t*.001,'#b02039',20)
  })
  if(!v.hits.length)return
  vapor(c,a.x+20,a.y-27,ramp(t,791,1356),'#868291',5)
  for(const h of v.hits){
    const b=at(h.unit),q=ramp(t,784,1197)
    shot(c,{x:a.x+23,y:a.y-27},{x:b.x,y:b.y-12},q,'#6a677c',61)
    const v0=ramp(t,1184,1631)
    light(c,b.x,b.y,28*sin(v0*PI),'#ff8336b4',.48)
    fragments(c,b.x,b.y,v0,'#c68454',9,18)
    dust(c,b.x,b.y,v0,'#aa7762')
  }
}
function deduction(c,s,v,at){
  const a=at(v.caster),b=at(v.target),u=at(v.find('mulan')),t=s.time
  const ok=v.hits[0]?.loss===0||v.find('mulan').shield>0
  const f=smooth(t,151,616),X=mix(a.x+15,b.x-9,f),Y=mix(a.y-31,b.y-36,f)-21*sin(PI*f)
  alpha(c,pulse(t,108,1041),()=>{
    stroke(c,[X-8,Y+8,X-19,Y+20],brass,gold,4)
    for(let j=0;j<3;j++)oval(c,[ink,gold,'#315275'][j],X,Y,14-j*2,14-j*2)
    path(c,ice,[X-8,Y,X-6,Y-5,X-2,Y-7],2)
    if(t>560){
      if(ok)path(c,mint,[X-5,Y,X-1,Y+4,X+5,Y-4],3)
      else for(const d of [-1,1])line(c,'#ff7344',X-5,Y-5*d,X+5,Y+5*d,2)
    }
  })
  if(ok)panel(c,u.x+14,u.y-19,3,smooth(t,634,844)*(1-smooth(t,1177,1485)))
}
// Dive has no destination-dependent pixels until the public return.
function dive(c,s,v,at){
  const p=point(s,v.caster.k),b=at(v.caster),t=s.time
  splash(c,p.x,p.y,1-ramp(t,71,632),16)
  if(t>1402)splash(c,b.x,b.y,ramp(t,1402,1841),27)
  alpha(c,pulse(t,172,1042),()=>{
    for(let j=0;j<7;j++){
      const r=ramp(t,121+j*44,768+j*42)
      const x=p.x+sin(j*9+t*.01)*13,y=p.y-33*r
      oval(c,'#397796',x,y,3,3);oval(c,ice,x-1,y-1,2,2);rect(c,sun,x,y-2,2,1)
    }
  })
}
function bonus(c,p){
  // Persist the two additional basic pips beside the health bar.
  for(let j=0;j<2;j++){
    const x=p.x+20+j*5,y=p.y+3
    rect(c,ink,x-1,y-2,6,8);rect(c,'#72e994',x,y-1,4,6);rect(c,sun,x,y,2,2)
  }
}
function transform(c,s,v,at){
  const a=at(v.caster),t=s.time
  alpha(c,pulse(t,43,783),()=>{
    const f=smooth(t,82,526)
    bottle(c,a.x+13-8*f,a.y-24-11*f,'#77fe5b')
  })
  const f=pulse(t,315,1174)
  if(f>0){
    light(c,a.x,a.y,41*f,'#6cdd54b8',.35)
    for(let j=0;j<25;j++){
      const q=(t*.0015+j*.137)%1,w=R((1-q)*(3+j%5))
      const x=a.x+sin(q*7+j*.3)*13+cos(j)*6,y=a.y-4-q*57
      alpha(c,sin(PI*q)*f,()=>{
        oval(c,'#325548',x,y,w+2,w+1)
        oval(c,j%2?'#6cb65b':'#548739',x,y-2,w+1,w)
        rect(c,'#caf683',x-2,y-w,2+j%4)
      })
    }
    alpha(c,f*.35,()=>drawCel(c,pose('jekyll','idle',0,'#97ff7e91'),a.x,a.y,false,1+.37*f))
  }
  if(v.again){
    const b=at(v.hits[0].unit),q=ramp(t,1502,1588)
    shot(c,{x:a.x+16,y:a.y-22},{x:b.x-7,y:b.y-22},q,'#8fd468',8)
  }
}
function iceField(c,s,v,at){
  const t=s.time,a=point(s,v.caster.k)
  if(t<268)return
  const f=smooth(t,268,794)
  alpha(c,f,()=>{
    for(let j=0;j<7;j++){
      const x=a.x+(j-3)*6,y=a.y-7+(j%2)*4
      const h=(8+j%3*3)*f
      poly(c,'#467899',[x-6,y,x+2,y-h,x+6,y,x,y+3])
      poly(c,ice,[x-5,y,x+2,y-h,x+1,y+1])
    }
    for(let i=0;i<3;i++)rect(c,sun,a.x+i*10-17,a.y-3+i%2,9)
  })
  if(t>1652&&v.changes.some(u=>u.frozen)){
    tile(c,s.day,...atCell(v.caster.k),ice,'#a5d2fa40')
    if(!s.reduced)fragments(c,a.x,a.y-4,ramp(t,1649,2023),ice,6,15)
  }
}
function iceTrail(c,s,v,at){
  const t=s.time,a=at(v.caster),b=point(s,v.caster.k),q=ramp(t,188,933)
  if(q&&q<1){
    const x=mix(a.x+12,b.x,q),y=b.y-21-6*sin(q*PI)
    frostStar(c,x,y,10*sin(q*PI))
    light(c,x,b.y,22,ice+'88',.3)
  }
}
function sleep(c,b){
  for(let j=0;j<2;j++){
    const x=b.x+13+j*7,y=b.y-35-j*11
    stroke(c,[x,y,x+6,y,x,y+7,x+6,y+7],'#834bd6',sun,2)
  }
}
function mirror(c,s,v,at){
  const a=at(v.caster),t=s.time
  if(v.hits.length)return
  const sleepDust=v.changes.some(u=>u.sleep)
  const b=at(v.find(sleepDust?'r-sandman':'r-mummy'))
  const r=smooth(t,47,574)-smooth(t,681,1113)
  if(t<1142){
    const x=mix(b.x+6,a.x+12,r),y=mix(b.y-22,a.y-24,r)
    if(sleepDust)vapor(c,x,y,ramp(t,168,1174),'#c799e4',5)
    else for(let j=0;j<3;j++)stroke(c,[x-10,y-6+j*5,x+9,y+j*5],'#a57b52','#fff0af',2)
  }
  if(!sleepDust&&t>1100)linked(c,b.x-14,b.y-12,b.x+12,b.y-12)
  glint(c,a.x+13,a.y-24,11*pulse(t,432,861),ice)
}
function bridge(c,s,v,at){
  const t=s.time,a=point(s,v.caster.k),b=point(s,v.steps[0].to)
  const f=smooth(t,60,447)*(1-smooth(t,1196,1556))
  if(!f)return
  alpha(c,f,()=>{
    // Each band lands on its own pair of notches in the paving.
    arcway(c,(q,j)=>[a.x+j-5+8*sin(q*PI),mix(a.y,b.y,q)-15*sin(q*PI)],smooth(t,48,471))
    for(let j=0;j<=10;j++){
      const q=j/10,y=mix(a.y,b.y,q)-15*sin(q*PI),x=a.x+8*sin(q*PI)
      line(c,'#ffe3967f',x-6,y,x+7,y)
      for(const d of [-1,1]){
        rect(c,'#723837',x+d*9,y,3,3)
        rect(c,sun,x+d*9,y-1,3)
      }
    }
    light(c,b.x,b.y,31,'#a4c9ff99',.41)
    for(const d of [-1,1]){
      const X=b.x+d*22
      rect(c,ink,X-4,b.y-59,9,58);rect(c,'#37588e',X-3,b.y-58,7,57)
      line(c,gold,X-3,b.y-58,X-3,b.y-2,2)
      path(c,gold,[X-5,b.y-54,X,b.y-69,X+5,b.y-54],2)
      for(let j=0;j<5;j++)rect(c,ice,X,b.y-50+j*11,2,6)
    }
  })
}
function rainbow(c,s,v,at){
  const p=at(v.caster),t=s.time,f=pulse(t,228,937)
  if(f>0){
    const x=p.x+15,y=p.y-p.lift-39
    for(let j=0;j<3;j++){
      const q=ramp(t,301+j*82,694+j*82),a=x+7+22*q
      alpha(c,sin(PI*q),()=>path(c,j===1?gold:sun,[a-5,y-8,a,y-2,a,y+4,a-6,y+9],2))
    }
  }
  const b=point(s,v.steps[0].to)
  if(t>1189)for(const d of [-1,1])glint(c,b.x+19*d,b.y-25,6*pulse(t,1190,1517))
}
function windows(c,s,v,at){
  const t=s.time,b=point(s,v.target.k),a=point(s,v.landing)
  const active=!!v.steps.length
  for(const [i,p] of [b,a].entries()){
    const f=smooth(t,i*106,338+i*106)*(1-smooth(t,active?751:531,active?1241:945))
    const x=p.x,y=p.y
    alpha(c,f*(active?1:.6),()=>{
      const h=56*f
      // Visions surface in violet smoke, with a gap for the walking pose.
      for(let j=0;j<13;j++){
        const u=j/12,w=6+sin(j*3+t*.009)*3
        const X=x+21*cos(PI*u),Y=y-4-h*sin(PI*u)
        oval(c,'#403479',X,Y,w+3,w+4)
        oval(c,'#7866b3',X,Y-2,w+1,w+1)
        rect(c,'#b49afa',X-3,Y-w,5,2)
      }
      const u=x+sin(t*.008+i)*4
      alpha(c,f*.62,()=>drawCel(c,pose(v.target.name,'walk',t,'#8989ff88'),u,y,v.target.foe,.75))
      for(let j=0;j<9;j++)rect(c,j%2?ice:'#cfabff',x+sin(j*13)*14,y-h*((j*.31+t*.001)%1),1+j%3,2)
      for(let j of [-1,1])glint(c,x+j*14,y-h*.81,4,ice)
      light(c,x,y,25,'#8698ffb5',.4)
    })
  }
}
function foresight(c,s,v,at){
  const p=at(v.caster),t=s.time,b=point(s,v.target.k)
  const q=pulse(t,40,824)
  if(q>0)alpha(c,q,()=>{
    book(c,p.x+17,p.y-20,13,t*.001)
    const x=b.x,y=b.y-65
    stamp(c,{k:ink,h:ice,s:'#8762c8',g:gold,b:'#483e87',w:sun},[
      '.........g','.....g...g...g','..g...gbbbbbg...g','...gbbssssssbbg',
      '..kbshhhhwhhhsbk','.kbwwhbbwwbhwwsbk','kbwwhsbkkbshwwwsbk',
      '.kbwwhbkkbhwwwhbk','..kbswhbbhwwhsbk','....kbsshhssbk',
      '......kbbbbk','........gg'
    ],x-27,y-18,3)
    glint(c,x+3,y-3,4,ice)
  })
  if(v.steps.length){
    const a=point(s,v.landing),f=ramp(t,289,748)
    if(f>0&&f<1){
      for(let j=0;j<7;j++){
        const u=max(0,f-j*.043),x=mix(b.x,a.x,u)+sin(PI*u)*23,y=mix(b.y,a.y,u)-22
        glint(c,x,y,6-j*.7,j%2?ice:'#ba94ff')
      }
    }
    vapor(c,b.x,b.y-3,ramp(t,948,1448),'#706294',5)
  }
}
const effects={alice:shrink,hook:crooked,houdini:escapeAct,einstein:bend,bunyan:clearCut,shere:ambush,spartacus:advance,helsing:bolt,mermaid:pull,bigfoot:carry,monster:intercept,tortoise:shell,alexander:charge,beowulf:grapple,napoleon:artillery,holmes:deduction,nemo:dive,jekyll:transform,frost:iceTrail,perseus:mirror,heimdall:rainbow,merlin:foresight}
