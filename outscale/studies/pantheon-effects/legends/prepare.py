"""Refresh the local art subset from the OUTSCALE main checkout."""
import sys,json,shutil
from pathlib import Path
src=Path(sys.argv[1])/'outscale'
board=src/'pantheon/board'
motion=src/'pantheon/motion/preview'
ids='poseidon hades anubis athena leonidas mulan robin blackbeard hercules david'.split()
shutil.copy(board/'assets/shore.png','assets')
for name in ['scene-poseidon','scene-hades','scene-anubis','scene-athena']:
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
# Reuse Athena's olive leaves, branch timing and shield glint. The light
# adapter renders the falloff in stepped pixels, matching the other spells.
art=(board/'arrivals.js').read_text()
def part(a,b):
    return art[art.index(a):art.index(b)]
Path('wreath.js').write_text("""// Adapted from the shipped olive wreath by prepare.py.
import {R as round,PI,max,sat,sin,cos,abs,ramp as phaseAt,rect,line as stroke} from './pixels.js'
import {mix,light} from './detail.js'
const pix=(c,x,y,k,w,h)=>rect(c,k,x,y,w,h)
const line=(c,x,y,a,b,k)=>stroke(c,k,x,y,a,b)
function dust(c,x,y,k){
 pix(c,x-2,y,k,5);pix(c,x,y-2,k,1,5);pix(c,x,y,'#fff6cb')
}
export function wreath(air,x,y,t,h){
"""+part('const pulseAt','function slingEntry').split('function rock(')[0]+part('function oliveLeaf','function lionEntry')+"""
aegisEntry(x,y,t,h)
}
""")
