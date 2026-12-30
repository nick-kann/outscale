// Adapted from board/storm.js by prepare.py. No other review uses this storm.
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
function stormRandom(seed){
 return range=>floor(((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)*range)
}
// Relight the painted skyline, reflected water and stone, preserving their texture.
// Compute these two palette swaps once per arena size, never once per frame.
function stormSurfaces(){
 const height=round(btm)+7,water=round(valley?horizon:topY*.839)
 const src=canvas.getContext('2d').getImageData(0,0,W,height).data
 const shades=['141222','1f192f','292039','322845','413450','514061','65506c','785a71','936974','b68178','b89a89','d4ae8d']
 const lit=['171328','2b2541','3a3356','494164','58517a','72688e','8f819d','aa99ab','c8b2b5','e6c8b4','ffdfa9','fff3bf']
 function paint(palette,bright){
  const tone=palette.map(v=>[0,2,4].map(j=>parseInt(v.slice(j,j+2),16)))
  const c=makeCanvas(W,height).getContext('2d')
  const out=c.createImageData(W,height),dst=out.data
  for(let y=0,i=0;y<height;y++){
   const floorTile=y>=topY
   for(let x=0;x<W;x++,i+=4){
    const l=(src[i]*2+src[i+1]*3+src[i+2])/6
    const v=floorTile?(l-15)/(valley?22:14.5):l/21.5
    let m=floor(v)
    if(bright&&floorTile&&v>=2){
     // Hard-edged pools of skylight pick out the worn, raised slabs.
     const lane=valley?x-(y-topY)*.45:x+(y-topY)*.51+floor((y-topY)/13)*2
     if(lane>124&&lane<202||lane>329&&lane<376||lane>469&&lane<497)m++
     if(lane>151&&lane<174||lane>331&&lane<345)m++
    }
    const color=tone[min(11,max(0,m))]
    for(let j=0;j<3;j++)dst[i+j]=round(color[j]*.82+src[i+j]*.18)
    dst[i+3]=255
   }
  }
  c.putImageData(out,0,0)
  const n=stormRandom(642)
  if(bright){
   // Edge glints break at chipped corners, leaving the dark grout visible.
   for(let k of cells){
    const [x,y]=view(X(k),Y(k)),end=view(X(k)+1,Y(k))[0]
    let u=x+3+n(7)
    while(u<end-6){
     const w=min(end-u-2,4+n(16))
     pix(c,u,y+1,n(3)?'#edd3ab99':'#fff2b89c',round(w))
     if(w>10)pix(c,u+1,y+2,'#c6adbe70',round(w*.5))
     u+=w+3+n(10)
    }
    for(let j=0;j<4;j++)pix(c,x+3+n(32),y+3+n(9),'#e4d9ce51',2+n(7))
   }
   const pools=valley?[[98,12],[161,24],[308,36]]:[[76,27],[265,34],[356,24]]
   for(const [center,w] of pools){
    for(let j=water+1;j<topY-2;j+=1+n(3)){
     const u=center+n(w)-n(w),len=2+n(12)
     pix(c,u,j,n(3)?'#f9d994ad':'#fff2c9',len)
     if(n(2))pix(c,u-6,j+1,'#d2b9d3c7',5)
    }
   }
  }
  return c.canvas
 }
 return {dark:paint(shades,false),lit:paint(lit,true),water}
}
// Each bank has a stepped undercut, broken warm edge and ragged, shaded interior.
function thunderClouds(water){
 const c=makeCanvas(W,water).getContext('2d'),n=stormRandom(2467)
 const base=round(10+water*.46)
 for(let layer=0;layer<3;layer++){
  const low=base-layer*15
  const ink=['#564462','#352b4c','#201b34'][layer]
  const mid=['#806080','#503e65','#322846'][layer]
  const edge=['#d39a86','#906982','#594063'][layer]
  const rolls=[]
  for(let x=-10;x<W+25;){
   const width=8+n(26)
   rolls.push([x,width,4+n(12),n(6)])
   x+=width-1
  }
  let d=0
  for(let x=0;x<W;x+=2){
   let r=0
   for(const [cx,w,h,v] of rolls)if(abs(x-cx)<w)r=max(r,v+h*sqrt(1-((x-cx)/w)**2))
   if(!n(4))d=n(4)-2
   const swell=sin(x*.018+layer*.7)*7+cos(x*.034)*3
   const y=round(low+swell+r+d)
   pix(c,x,0,ink,2,max(1,y))
   const bevel=round(3+sin(x*.082)*2)+n(2)
   pix(c,x,y-bevel,mid,2,bevel)
   if(n(11)>1)pix(c,x,y,edge,2,1+Number(n(6)===0))
   if(!n(6))pix(c,x,y+3,mid,3+n(9))
  }
  for(let i=0;i<59;i++){
   const x=n(W),y=low+n(12)-6
   pix(c,x,y,mid,3+n(13))
   if(!n(3))pix(c,x-3,y+1,mid,6)
  }
 }
 return c.canvas
}

// Plot forks by hand. The short steps and occasional split highlights stay
// registered through the entire strike, including on a paused replay.
function discharge(paths,height,seed){
 const c=makeCanvas(W,height).getContext('2d'),n=stormRandom(seed)
 const traces=paths.map(([weight,anchors])=>{
  const points=[]
  for(let i=1;i<anchors.length;i++){
   const [x0,y0]=anchors[i-1],[x1,y1]=anchors[i]
   const dx=x1-x0,dy=y1-y0,len=max(1,abs(dx),abs(dy))
   let x=round(x0),y=round(y0)
   for(let k=0;k<len;){
    k=min(len,k+3+n(6))
    const p=k/len,off=p<1?n(3)-1:0
    const u=round(x0+dx*p+off*dy/len),v=round(y0+dy*p-off*dx/len)
    const width=weight<2?1:max(1,weight-n(2)-Number(weight<5&&i>=anchors.length*.55)-Number(i>=anchors.length*.8))
    points.push([x,y,u,v,width])
    x=u;y=v
   }
  }
  return [weight,points]
 })
 for(let pass=0;pass<4;pass++)for(const [weight,points] of traces){
  if(weight===1&&pass!==2)continue
  for(const [x,y,u,v,w] of points){
   const off=floor(w/2)
   if(w===1&&pass!==2)continue
   if(pass===0){
    // Violet shadow pixels and irregular brass fragments, with no blurred outline.
    line(c,x-off-2,y-off-1,u-off-2,v-off-1,'#5a4065',w+3)
    if(!n(6))pix(c,x-off-2,y-2,'#96718d',w+4,2)
   }else if(pass===1){
    line(c,x-off-1,y-off,u-off-1,v-off,weight===2?'#cf9f98':'#edac58',w+2)
    if(!n(6))pix(c,u-off-2,v-1,'#e8a858',w+3,1)
   }else if(pass===2){
    line(c,x-off,y-off,u-off,v-off,weight===1?'#d2abc2':weight===2?'#ffdfa3':'#ffdf7b',w)
   }else if(weight>=3){
    line(c,x-off+1,y-off,u-off+1,v-off,'#ffffdc',max(1,w-1))
   }
  }
 }
 return c.canvas
}
function skyForks(water){
 const base=round(10+water*.46),scale=min(1.4,(water-base)/37)
 function arc(paths,seed){
  return discharge(paths.map(([w,path])=>[w,path.map(([x,y])=>[x,base+round(y*scale)])]),water,seed)
 }
 const east=arc([
  [4,[[172,14],[203,6],[198,12],[221,9],[243,-3],[239,3],[267,2],[276,-5],[294,-8],[289,-12],[325,-18],[351,-31],[370,-30],[401,-43]]],
  [3,[[267,2],[283,11],[302,13],[297,17],[322,18],[337,31],[340,27],[351,35],[362,46]]],
  [2,[[302,13],[326,11],[345,3],[341,8],[373,-3],[395,2],[426,-12]]],
  [2,[[345,3],[357,15],[371,21],[375,33],[378,31],[391,43]]],
  [2,[[239,3],[255,-9],[274,-18],[269,-18],[280,-29],[301,-38]]],
  [1,[[283,11],[258,15],[244,23],[249,24],[226,33]]],
  [1,[[357,15],[377,17],[391,18],[388,21],[417,26]]],
  [1,[[322,18],[321,31],[306,39]]],
  [1,[[373,-3],[396,-14],[414,-21]]]
 ],914)
 const west=arc([
  [3,[[151,12],[134,10],[121,2],[110,4],[98,-7],[68,-12],[73,-17],[49,-20],[30,-33],[16,-33],[-6,-46]]],
  [2,[[121,2],[96,7],[100,11],[85,13],[64,9],[46,16],[48,12],[29,15],[3,25],[-8,32]]],
  [4,[[151,12],[172,14]]],
  [2,[[172,14],[187,21],[180,22],[216,33],[223,43],[235,47]]],
  [2,[[151,12],[160,4],[153,5],[176,-13],[178,-19],[191,-22]]],
  [1,[[68,-12],[57,-6],[62,-5],[42,-2],[19,-7]]],
  [2,[[100,11],[93,24],[73,31],[76,34],[60,39],[47,55]]],
  [1,[[85,13],[74,21],[52,24],[57,27],[21,36]]],
  [1,[[181,22],[175,27],[171,30],[151,33]]]
 ],196)
 return {east,west,base,scale}
}
function earthBolt(k,base,scale){
 const [x,y]=foot(k),s=x>120?-1:1
 const startX=x>120?267:152,startY=base+round((x>120?2:12)*scale)
 const p=(a,b)=>[round(mix(startX,x,a)+b*s),round(mix(startY,y,a))]
 const path=[p(0,0),p(.078,-19),p(.066,-7),p(.17,-22),p(.165,-13),p(.242,-15),
  p(.325,-3),p(.337,-12),p(.43,-9),p(.492,-20),p(.465,2),p(.51,9),p(.645,-8),p(.625,8),
  p(.765,2),p(.741,13),p(.873,7),p(.868,12),p(1,0)]
 const main=discharge([
  [5,path],
  [3,[path[6],p(.317,9),p(.355,16),p(.347,22),p(.43,34),p(.435,49),p(.49,50),p(.529,70)]],
  [1,[p(.43,34),p(.455,58),p(.435,59),p(.45,77),p(.44,87)]],
  [2,[path[8],p(.463,-27),p(.497,-32),p(.5,-30),p(.52,-45),p(.59,-62)]],
  [2,[path[10],p(.632,-15),p(.621,-20),p(.727,-28),p(.75,-25),p(.812,-31)]],
  [1,[path[3],p(.195,-43),p(.238,-48),p(.24,-69)]],
  [1,[path[13],p(.767,24),p(.784,42),p(.82,44),p(.834,59)]],
  [2,[path[16],p(.925,-9),p(.927,-7),p(.97,-12),p(.989,-9)]]
 ],round(y)+6,441)
 return main
}
function stormSheet(k){
 const name=[H,valley].join('-')
 if(!stormArt||stormArt.name!==name){
  const surfaces=stormSurfaces()
  stormArt={...surfaces,...skyForks(surfaces.water),cloud:thunderClouds(surfaces.water),name}
 }
 if(stormArt.k!==k){
  stormArt.bolt=earthBolt(k,stormArt.base,stormArt.scale)
  stormArt.k=k
 }
 return stormArt
}


// A chipped seal and thrown fragments keep the point of contact unambiguous.
function thunderSeal(x,y,t){
 const s=phaseAt(t,.02,.33),hit=phaseAt(t,.39,.85),life=1-phaseAt(t,.69,.94)
 if(life<=0)return
 air.save()
 air.globalAlpha=life
 for(let j=0;j<8;j++){
  const a=j*PI/4-PI/2,b=min(a+PI*.219,-PI/2+s*PI*2)
  if(b<=a)break
  ringArc(x,y+1,25,7,a,b,'#572e35')
  ringArc(x,y,25,7,a,b,'#efb053')
  ringArc(x,y,24,6,a,b,'#fff1ae')
  const u=x+cos(a)*25,v=y+sin(a)*7
  pix(air,u-1,v-1,'#874631',3,3)
  pix(air,u-1,v,'#ffcd64',3,1)
  pix(air,u,v-1,'#fff7ca',1,3)
 }
 if(hit>0&&hit<1){
  const flare=1-phaseAt(hit,.04,.31)
  if(flare>0)for(let j=0;j<11;j++){
   const dir=j%2?1:-1,side=dir*round((7+(j*7)%26)*flare)
   const u=x+dir*(4+j%4),v=y-1+j%3,h=round((j*19%16)*flare)
   line(air,u,v,u+side,v-h,'#e88f3e',2)
   line(air,u,v-1,u+side,v-h-1,'#fff5b8')
  }
  air.globalAlpha=life*(1-hit)
  for(let j=0;j<4;j++){
   const a=j*PI*.5+.15
   ringArc(x,y,22+hit*20,6+hit*6,a,a+1.2,'#ffdb87')
  }
 }
 air.restore()
 const rise=phaseAt(t,.39,1)
 if(rise<=0||rise>=1)return
 air.save()
 for(let j=0;j<19;j++){
  const q=sat(rise*(1+j%5*.12)),d=j%2?-1:1
  const u=x+d*((j*31%13)+(j*29%24+7)*sqrt(q)),v=y-(12+j*47%49)*4*q*(1-q)-q*9
  air.globalAlpha=sat((1-q)*4)
  pix(air,u,v+1,'#904b39',2,2)
  pix(air,u,v,j%3?'#ffca66':'#fff7bc',2,1+j%2)
  if(!(j%4))pix(air,u-1,v+1,'#ffe888',4,1)
 }
 air.restore()
}
function stormEntry(x,y,t,h,info,k){
 const plate=stormSheet(k),c=weather


 // A single flash travels from the far bank to the chosen square.
 const overcast=phaseAt(t,0,.21)*(1-phaseAt(t,.6,.97))
 const brilliance=phaseAt(t,.3,.395)*(1-phaseAt(t,.46,.71))
 function layer(image,alpha,amount=1,fromRight=false){
  const w=round(image.width*amount),u=fromRight?image.width-w:0
  if(alpha<.01||w<1)return
  c.globalAlpha=alpha
  c.drawImage(image,u,0,w,image.height,u,0,w,image.height)
 }
 c.save()
 layer(plate.dark,overcast)
 layer(plate.lit,brilliance)
 layer(plate.cloud,overcast*(1-.26*brilliance))
 layer(plate.east,1-phaseAt(t,.43,.63),phaseAt(t,.16,.3),true)
 layer(plate.west,1-phaseAt(t,.47,.66),phaseAt(t,.25,.34),true)
 if(t>.317&&t<.675){
  const h=round(plate.base+(plate.bolt.height-plate.base)*phaseAt(t,.317,.39))
  c.globalAlpha=1-phaseAt(t,.495,.675)
  c.drawImage(plate.bolt,0,0,W,h,0,0,W,h)
 }
 c.restore()
 thunderSeal(x,y,t)
}

return (ctx,x,y,t,k)=>{weather=air=ctx;stormEntry(x,y,t,0,null,k)}
}
