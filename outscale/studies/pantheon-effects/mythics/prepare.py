"""Refresh the local art subset from the OUTSCALE main checkout."""
import sys,json,shutil
from pathlib import Path
src=Path(sys.argv[1])/'outscale'
board=src/'pantheon/board'
motion=src/'pantheon/motion/preview'
ids='zeus odin reaper ra leonidas mulan robin athena blackbeard hercules david tin nightingale'.split()
shutil.copy(board/'assets/shore.png','assets')
for name in ['scene-zeus','scene-odin','scene-reaper','scene-ra']:
    shutil.copy(src/f'art/sizes/384/{name}.webp','assets')
for id in ids:
    shutil.copy(motion/f'art/{id}.png','assets')
shutil.copy(motion/'player.js','player.js')
data=json.loads((motion/'art/motion.json').read_text())
atlas={k:data[k] for k in ['width','height','columns','anchor']}
atlas['fighters']={id:data['fighters'][id] for id in ids}
Path('clips.js').write_text('export const atlas='+json.dumps(atlas,separators=(',',':'))+'\n')
falls=(board/'falls.js').read_text()
falls=falls[falls.index('function prepareFalls'):falls.index('function animateFalls')]
Path('landscape.js').write_text("""// Terrain routines from the main board. See prepare.py. The review clock owns time.
const H=468
const cells=Array.from({length:49},(_,i)=>i),X=k=>k%7,Y=k=>Math.floor(k/7)
function makeCanvas(w,h){
 const el=document.createElement('canvas')
 el.width=w;el.height=h
 return el
}
function pix(c,x,y,k,w=1,h=1){
 c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),w,h)
}
"""+(board/'valley.js').read_text()+"""
btm=450;topY=round(btm*.355);rows=btm-topY;horizon=round(topY*175/208)
const breeze=makeCanvas(W,H).getContext('2d')
breeze.imageSmoothingEnabled=false
"""+falls+"""
export function buildFalls(){
 const c=makeCanvas(W,H).getContext('2d')
 c.imageSmoothingEnabled=false
 c.drawImage(paintVale(),0,0,W,topY)
 terrace(c)
 const paint=prepareFalls()
 return (ctx,seconds)=>{
   ctx.drawImage(c.canvas,0,0)
   breeze.clearRect(0,0,W,H)
   paint(seconds)
   ctx.drawImage(breeze.canvas,0,0)
 }
}
export {pt}
""")
# Keep the original Zeus weather, bolt profiles and timing. Bind only the
# projection, pixel helpers and review canvas instead of live browser layers.
storm=(board/'storm.js').read_text()
storm=storm[storm.index("function stormRandom"):].replace("c.clearRect(0,0,W,H)","").replace("weatherActive=true","")
Path('storm.js').write_text("""// Adapted from board/storm.js by prepare.py. No other review uses this storm.
import {layer,line as stroke,rect as pix,ramp as phaseAt,sat} from './pixels.js'
import {vertex,foot as project} from './field.js'
export function createStorm(valley,canvas){
const {round,floor,max,min,sin,cos,sqrt,abs,PI}=Math
const W=420,H=468,btm=450,topY=valley?160:143,horizon=134
const cells=Array.from({length:49},(_,k)=>k),X=k=>k%7,Y=k=>floor(k/7)
const view=(x,y)=>vertex(valley,x,y)
const foot=k=>{const p=project(valley,X(k),Y(k));return [p.x,p.y]}
const mix=(a,b,t)=>a+(b-a)*t,makeCanvas=(w,h)=>layer(w,h).canvas
const line=(c,x,y,u,v,k,w=1)=>stroke(c,k,x,y,u,v,w)
let air,weather,stormArt
function ringArc(x,y,rx,ry,a,b,col){
 const n=max(1,Math.ceil(abs(b-a)*rx*1.5))
 for(let i=0;i<=n;i++){const t=mix(a,b,i/n);pix(air,x+cos(t)*rx,y+sin(t)*ry,col)}
}
"""+storm+"""
return (ctx,x,y,t,k)=>{weather=air=ctx;stormEntry(x,y,t,0,null,k)}
}
""")
