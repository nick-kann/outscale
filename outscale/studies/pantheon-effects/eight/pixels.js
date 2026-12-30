// All drawing units are source pixels. Scan conversion keeps the cels palette clean.
export const {round:R, floor:F, sin, cos, PI, abs, min, max} = Math
export const sat = x => min(1,max(0,x))
export const ramp = (t,a,b) => sat((t-a)/(b-a))
export const ease = v => v*v*(3-2*v)
export const smooth = (...args) => ease(ramp(...args))
export function random(seed){
  return n => F(((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)*n)
}
export function layer(w=576,h=576){
  const canvas = document.createElement('canvas')
  canvas.width=w
  canvas.height=h
  const c=canvas.getContext('2d')
  c.imageSmoothingEnabled=false
  return c
}
export function rect(c,k,x,y,w=1,h=1){
  c.fillStyle=k
  c.fillRect(R(x),R(y),R(w),R(h))
}
export function line(c,k,x,y,X,Y,w=1,h=w){
  const n=max(1,abs(R(X-x)),abs(R(Y-y)))
  for(let i=0;i<=n;i++) rect(c,k,x+(X-x)*i/n,y+(Y-y)*i/n,w,h)
}
export function path(c,k,p,w=1,h=w){
  for(let i=2;i<p.length;i+=2)line(c,k,p[i-2],p[i-1],p[i],p[i+1],w,h)
}
export function poly(c,k,p){
  const ys=p.filter((_,i)=>i%2)
  c.fillStyle=k
  for(let y=F(min(...ys));y<max(...ys);y++){
    const hits=[]
    for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
      const a=p[i+1],b=p[j+1]
      if((a>y)!=(b>y))hits.push(R(p[i]+(y-a)*(p[j]-p[i])/(b-a)))
    }
    hits.sort((a,b)=>a-b)
    for(let i=0;i<hits.length;i+=2)c.fillRect(hits[i],y,hits[i+1]-hits[i],1)
  }
}
export function oval(c,k,x,y,w,h){
  if(w<=0 || h<=0)return
  for(let i=-F(h);i<=h;i++){
    const d=R(w*Math.sqrt(max(0,1-i*i/(h+.25)**2)))
    rect(c,k,x-d,y+i,2*d+1)
  }
}
export function alpha(c,a,fn){
  const old=c.globalAlpha
  if(a>0){c.globalAlpha=old*sat(a);fn();c.globalAlpha=old}
}
export function stamp(c,colors,rows,x,y,s=1){
  rows.forEach((row,j)=>[...row].forEach((p,i)=>{
    if(colors[p])rect(c,colors[p],x+i*s,y+j*s,s,s)
  }))
}
