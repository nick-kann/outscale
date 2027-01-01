const sky=['#101723','#25314d','#407996','#70bcde','#a8edff','#fff8c5']
const mix=(a,b,t)=>a+(b-a)*t
const sat=n=>max(0,min(1,n))
function frames(ms,fn){
 const id=serial
 return new Promise(resolve=>{
  if(abridge.matches){resolve();return}
  const start=performance.now()
  function tick(now){
   if(id!==serial){resolve();return}
   let f=sat((now-start)/ms)
   fn(f)
   if(f===1)resolve()
   else requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
 })
}
function lineOfFire(a,b,t,inside=false){
 let [x,y]=mid(a),[u,v]=mid(b)
 const l=Math.hypot(x-u,y-v),s=inside?.1:min(.38,20/l)
 const p=s+t*(1-2*s)
 const side=X(a)>X(b)?1:-1
 const h=side*4*min(18,l*.12)*p*(1-p)
 return [mix(x,u,p),mix(y,v,p)-4+h]
}
function route(c,a,b,p){
 let d=Math.sqrt(distance(a,b)),n=round(5*d)
 if(d===1){
  let [x,y]=mid(a),[u,v]=mid(b),dir=X(a)>X(b)?-1:1
  if(X(a)===X(b)){glyph(c,lead,round(x),round(mix(y,v,.53)),Y(a)<Y(b)?2:0,p);return}
  const px=mix(x,u,.61),py=mix(y,v,.5)-5-dir*7
  light(c,px,py,10,p[3]+'7c')
  glyph(c,lead,round(px),round(py),dir===1?1:3,p)
  return
 }
 let [x,y]=lineOfFire(a,b,1),[u,v]=lineOfFire(a,b,.91)
 const l=Math.hypot(x-u,y-v)
 for(let j=0;j<n;j++){
  let [px,py]=lineOfFire(a,b,j/n)
  if(Math.hypot(x-px,y-py)<15)continue
  pix(c,px-2,py-2,p[0],5,4);pix(c,px-1,py-1,p[4],3,2);pix(c,px,py-1,p[5])
  if(j%6===2)dust(c,px,py,p[5])
 }
 if(d>1)arrowhead(c,x,y,(x-u)/l,(y-v)/l,p,1.02)
}
function summonFX(k,t,p){
 const [x,y]=foot(k),intensity=sin(PI*t),r=round(24+intensity*5)
 air.save()
 air.globalAlpha=min(1,2*intensity)
 light(air,x,y-21,round(29+17*intensity),p[3]+'7c')
 for(let j=0;j<42;j++){
  let q=(j*.618+t*.95)%1,d=(j*16.76)%37-18
  let h=round(q*79),px=x+d*(.86+.15*cos(q*4+j)),py=y-h
  air.globalAlpha=(1-q)*intensity
  pix(air,px,py,p[j%3+3],j%2+1,1+j%8)
  if(j%9===0)dust(air,px,py,p[5])
 }
 air.globalAlpha=intensity
 for(let j=0;j<9;j++){
  let a=j*2*PI/9+t*2
  const z=x+cos(a)*r,b=y+sin(a)*7
  pix(air,z-1,b-1,p[4],3,3)
  if(j%3===0)dust(air,z,b,p[5])
 }
 baseRing(air,x,y,r,6,p)
 baseRing(air,x,y,r-5,4,p)
 if(t>.25&&t<.72){
  const flare=sin((t-.25)*PI/.47)
  for(let i=-6;i<=6;i++){
   air.globalAlpha=flare*(1-abs(i)/7)*.65
   pix(air,x+i*3,y-86,p[5],3,86)
  }
 }
 air.restore()
}
// One short fork of light stays inside the summon column.
function shoot(a,b,t,p,skill){
 if(t<=0||t>=1)return
 const [x,y]=lineOfFire(a,b,t,true),[u,v]=lineOfFire(a,b,t-.04,true)
 const length=Math.hypot(x-u,y-v),dx=(x-u)/length,dy=(y-v)/length
 if(X(a)>X(b)){
  light(air,x,y,17,'#adff8bcc')
  for(let j=14;j>=0;j--){
   let [r,s]=lineOfFire(a,b,max(0,t-j*.024),true)
   pix(air,r,s+sin(j*.4+t*9)*3,j>6?'#579852':'#b1ff86',2,2)
   pix(air,r,s+cos(j*.4+t*9)*3,j>6?'#45854b':'#ccff9c',2,2)
  }
  dust(air,x,y,'#f2ffe1')
  return
 }
 const tail=min(27,8+t*30)
 light(air,x,y,skill?24:12,p[3]+'bc')
 for(let i=0;i<tail;i++){
  const z=x-dx*i,l=y-dy*i
  pix(air,z-1,l-1,p[0],3,4);pix(air,z,l,p[5],2,1)
  if(i>tail-9&&i<=tail-3)for(let s of [-1,1])pix(air,z-s*dy*3,l+s*dx*3,p[3],2,2)
  if(skill&&i%7===0)dust(air,z,l+sin(i*11+t*6)*6,p[4])
 }
 arrowhead(air,x,y,dx,dy,p,.75)
}
function slash(a,b,t,p){
 if(t<=0||t>=1)return
 const [x,y]=mid(b),dx=X(b)>X(a)?1:-1
 for(let i=0;i<24;i++){
  let f=t-i*.016
  if(f<0)break
  let px=x+dx*(32-60*f),py=y-30+45*f
  pix(air,px-2,py-2,p[2],5,4);pix(air,px,py-1,p[5],3,3)
 }
}
function sparks(k,f,p){
 if(f<=0||f>=1)return
 const [x,y]=mid(k)
 air.save();air.globalAlpha=1-f
 light(air,x,y,31,p[4]+'aa')
 for(let i=0;i<17;i++){
  const t=i*PI*2/17,r=(10+25*sqrt(f))*(i%2?.68:1)
  line(air,x+cos(t)*r,y+sin(t)*r*.73,x+cos(t)*(r+7),y+sin(t)*(r+7)*.73,p[3+i%3],2)
 }
 air.restore()
}
function eventLine(id,line,editable=false){
 const side=id.startsWith('r-')?'rival':''
 const content='<img src="'+assets[id]+'" alt="" class="'+side+'"><strong class="'+side+'">'+short(id)+'</strong><span>'+line+'</span>'
 return editable?'<button class="event" data-edit="'+id+'" aria-label="Edit '+heroName(id)+' · '+line+'">'+content+'</button>':'<div class="event">'+content+'</div>'
}
function story(title,events,subtitle){
 $('chapter').innerHTML=title+'<small>'+subtitle+'</small>'
 $('events').classList.toggle('brief',mode==='end'||mode==='film'&&!paused)
 $('events').innerHTML=events.join('')
 $('events').scrollTop=0
}
function flyText(k,text,t,soft=false){
 let el=document.createElement('span');el.textContent=text
 if(soft)el.className='guarded'
 let [x,y]=foot(k);position(el,x,y-52-round(t*8))
 $('damage').append(el)
 return el
}
// Short, stepped branches between consecutive Chain Lightning victims.
function chainArc(a,b,t){
 const [x,y]=mid(a),[u,v]=mid(b),dx=u-x,dy=v-y,d=Math.hypot(dx,dy)
 const count=max(7,round(d/5)),frame=floor(t*5)
 let px=x,py=y
 air.save()
 air.globalAlpha=min(1,(1.33-t)*2.7)
 for(let i=1;i<=count&&i<=Math.ceil(t*2*count);i++){
  const f=i/count,off=i===count?0:round(6*sin(i*23+a+b+frame*1.23))
  const nx=round(x+dx*f-dy*off/d),ny=round(y+dy*f+dx*off/d)
  line(air,px-1,py-1,nx-1,ny-1,'#694537',3)
  line(air,px,py,nx,ny,'#ffbe42',2)
  line(air,px,py,nx,ny,'#fffdd2')
  if(i%5===2){
   const j=nx+dx/d*4-dy/d*off,k=ny+dy/d*4+dx/d*off
   line(air,nx,ny,j,k,'#ffe687')
   line(air,j,k,j+off*1.4,k-6,'#ffe687')
  }
  if(i%4===0)dust(air,nx,ny,'#fffaaf')
  px=nx;py=ny
 }
 air.restore()
}
