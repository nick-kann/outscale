// Adapted from the shipped olive wreath by prepare.py.
import {R as round,PI,max,sat,sin,cos,abs,ramp as phaseAt,rect,line as stroke} from './pixels.js'
import {mix,light} from './detail.js'
const pix=(c,x,y,k,w,h)=>rect(c,k,x,y,w,h)
const line=(c,x,y,a,b,k)=>stroke(c,k,x,y,a,b)
function dust(c,x,y,k){
 pix(c,x-2,y,k,5);pix(c,x,y-2,k,1,5);pix(c,x,y,'#fff6cb')
}
export function wreath(air,x,y,t,h){
const pulseAt=(t,start,end)=>sin(PI*phaseAt(t,start,end))
function ringArc(x,y,rx,ry,a,b,col){
 const steps=max(1,Math.ceil(abs(a-b)*rx*1.5))
 for(let i=0;i<=steps;i++){
  const p=mix(a,b,i/steps)
  pix(air,x+cos(p)*rx,y+sin(p)*ry,col)
 }
}
function oliveLeaf(x,y,a,l,c){
 const dx=cos(a),dy=sin(a)
 for(let z=0;z<=l;z++){
  const w=round(1.75*sin(PI*z/l))
  for(let n=-w;n<=w;n++)pix(air,x+dx*z-dy*n,y+dy*z+dx*n,c[n<0?2:n===0?1:0])
 }
}
function aegisEntry(x,y,t,h,p){
 const cy=y-h*.55
 const rise=phaseAt(t,.05,.51),wane=phaseAt(t,.64,1),glow=pulseAt(t,.07,.92)
 air.save()
 air.globalAlpha=sat(6*rise)*(1-wane)
 light(air,x,cy,42,'#7bffe151')
 // Light catches the bronze rim of the Aegis, with leaves unfurling around it.
 for(const d of [-1,1]){
  const r=23+4*rise
  function branch(n){
   const v=.06+2.68*n
   return [x+d*(r*sin(v)+3),cy+(h*.59+3)*cos(v)-wane*9*n]
  }
  for(let i=1;i<=rise*86;i++){
   const [a,b]=branch(i/86)
   pix(air,a,b,'#805429',2,2);pix(air,a,b,'#f4c275')
  }
  for(let i=0;i<9;i++){
   const u=.09+i*.105
   if(u>rise)break
   const [a,b]=branch(u),tilt=(i%2?-.66:.42)-u*2.58
   const hue=i%3===0?['#b27935','#ffdf89','#fff8cb']:['#187368','#84dbb1','#d3ffcc']
   oliveLeaf(a,b,d>0?tilt:PI-tilt,max(1,round((i%2?7:8)*sat((rise-u)*14))),hue)
  }
  const [px,py]=branch(rise)
  dust(air,px,py,'#fff4b5')
 }
 const shine=pulseAt(t,.26,.78)
 if(shine>.01){
  air.globalAlpha=shine*.82
  const z=x+h*.24,b=y-h*.31
  light(air,z,b,19,'#ffe086ce')
  ringArc(z,b,12,12,0,2*PI,'#ffe494')
  for(let j=0;j<8;j++){
   let a=j*PI*.25,r=(j%2?4:10)*shine
   line(air,z,b,z+cos(a)*r,b+sin(a)*r,'#fffbd3')
  }
 }
 air.globalAlpha=glow
 ringArc(x,y,26,6,0,2*PI*rise,'#bcffe7')
 for(let i=0;i<11;i++){
  const dx=sin(i*37)*27,q=(t+i*.197)%1
  const a=x+dx,b=y-q*(h+25)
  if(i%4===0)dust(air,a,b,'#fef3b8')
  else pix(air,a,b,'#a3ffe2',1,2)
 }
 air.restore()
}

aegisEntry(x,y,t,h)
}
