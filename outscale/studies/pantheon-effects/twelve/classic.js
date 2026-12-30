// From board/arrivals.js at the reference revision, via prepare.py.
import {R as round,PI,max,sat,sin,cos,abs,ramp as phaseAt,rect,line as stroke} from './pixels.js'
import {mix,light} from './detail.js'
const pix=(c,x,y,k,w,h)=>rect(c,k,x,y,w,h)
const line=(c,x,y,a,b,k,w)=>stroke(c,k,x,y,a,b,w)
const sqrt=Math.sqrt
export function classic(air,id,x,y,t,h){
const pulseAt=(t,start,end)=>sin(PI*phaseAt(t,start,end))
function ringArc(x,y,rx,ry,a,b,col){
 const steps=max(1,Math.ceil(abs(a-b)*rx*1.5))
 for(let i=0;i<=steps;i++){
  const p=mix(a,b,i/steps)
  pix(air,x+cos(p)*rx,y+sin(p)*ry,col)
 }
}
function rock(x,y,r,shade,lit){
 for(let j=-r;j<=r;j++){
  const w=max(0,round(sqrt(r*r-j*j)*1.05))
  pix(air,x-w,y+j,shade,w*2+1,1)
  if(j<=0)pix(air,x-w,y+j,lit,max(1,w+1),1)
 }
}
function slingEntry(x,y,t,h,p){
 // A single stone circles the sling and skims across the ground.
 const arc=u=>[x-2+17*cos(u*PI*1.55+PI*.56),y-h*.84+6*sin(u*PI*1.55+PI*.56)]
 const f=phaseAt(t,0,.6)
 const [a,b]=arc(f)
 air.save()
 air.globalAlpha=sat((.8-t)*5)
 for(let i=0;i<18;i++){
  const u=f-i*.018
  if(u<=0)break
  const [ax,ay]=arc(u),[bx,by]=arc(max(0,u-.018))
  line(air,ax,ay,bx,by,i<5?'#fff7c5':i<11?'#f3bd5c':'#da92548c')
 }
 rock(a,b,2,'#58433b','#ffdf9b')
 pix(air,a,b-1,'#fff9eb')
 air.restore()
 const dustTime=phaseAt(t,.24,.96)
 air.save()
 air.globalAlpha=sin(dustTime*PI)
 ringArc(x,y,10+9*dustTime,4,.04,PI-.04,'#e9b36e')
 for(let j=0;j<7;j++){
  const sign=j%2?1:-1
  let px=x+sign*(7+(9+j)*sqrt(dustTime)),py=y-(3+j%4)*sin(dustTime*PI)
  pix(air,px,py,j%3?'#ffde96':'#ac7649',2,1)
 }
 air.restore()
}
function powderEntry(x,y,t,h,p){
 // A short plume of pistol smoke, lit from within by the fuse.
 const z=x+h*.43,v=y-h*.78
 const flare=pulseAt(t,.16,.5)
 if(flare>.01){
  light(air,z,v,22*flare+2,'#ff8a2bcd')
  for(let i=-2;i<=2;i++){
   let dx=(14-abs(i)*3)*flare,dy=i*3*flare
   line(air,z,v,z+dx,v+dy-3,'#fca147',2)
   line(air,z,v,z+dx*.67,v+dy-2,'#fff6b3')
  }
 }
 const burn=phaseAt(t,.28,.99)
 air.save()
 air.globalAlpha=sin(PI*burn)*.88
 for(let j=0;j<5;j++){
  const u=burn*(7+j*1.6),px=z+u+sin(j*39)*4,py=v-1.1*u+j*.8
  const r=round((1.4+j*.55)+1.7*burn)
  rock(px,py,r,'#786364','#c8aba1')
  pix(air,px-1,py-r,'#fce0bf',2,1)
 }
 for(let j=0;j<7;j++){
  const fall=burn*burn*13,px=z+(5+j*2.8)*burn,py=v-2+sin(j*5)*burn*12+fall
  pix(air,px,py,j%2?'#ffb454':'#ffe1a9',2,1)
 }
 air.restore()
}
const draw={david:slingEntry,blackbeard:powderEntry}
draw[id](x,y,t,h)
}
