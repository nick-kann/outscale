import {R,F,PI,abs,cos,sin,min,max,rect,oval,line,path,poly,layer,random,alpha,sat,smooth,ramp} from './pixels.js'
import {glint} from './palm.js'
const white='#fff8bf',gold='#ffcf47',rose='#ff8176',ice='#d5fff3'
const fx=layer(160,128), light=layer()
export const duration={arrival:1350,lotus:2400,vanish:2640,cast:2050,resolve:2400,cancel:820}
// A frame is a source canvas or sheet rectangle plus a common registration point.
export function cel(c,{image,sx=0,sy=0,w=64,h=72,ax=32,ay=72},x,y,facing=1){
  c.save()
  c.translate(R(x),R(y))
  c.scale(facing,1)
  c.drawImage(image,sx,sy,w,h,-ax,-ay,w,h)
  c.restore()
}
export function ground(c,x,y,strength=1,dx=-1){
  alpha(c,strength,()=>{
    poly(c,'#0b092e56',[x-20,y-1,x+dx*39-11,y-13,x+dx*44,y-17,x+dx*50,y-12,x+14,y+2])
    oval(c,'#100b268c',x,y-1,27,5)
    oval(c,'#130a21bd',x,y-1,19,3)
  })
}
// Cache scalar thresholds, not fighter pixels. This also works with changing cels.
const fields=new Map()
function thresholds(kind){
  if(fields.has(kind))return fields.get(kind)
  const r=random(99),values=new Float32Array(80*64)
  for(let j=0;j<128;j+=2)for(let i=0;i<160;i+=2){
    const u=i-48,v=j-38
    let f
    if(kind==='arrival'){
      // Boots and bindings, then the sleeves and blowing tail of the coat.
      f=v>=60?.04:v<21?.25:.31+(57-v)*.008+(54-u)*.004
    }else if(kind==='lotus')f=(73-v)*.01
    else f=.38+.18*sin(.105*u+.135*v)+.13*sin(.36*v-.12*u)+.002*(80-v)
    const n=r(100)*.0017
    if(kind==='vanish' && u>=38&&u<51&&v>=11&&v<=17)f=.01+n*.16
    else f+=n
    values[j*40+i/2]=f
  }
  fields.set(kind,values)
  return values
}
const mask=layer(160,128)
const pixels=mask.createImageData(160,128)
const data=new Uint32Array(pixels.data.buffer)
function color32(k){
  const v=parseInt(k.substring(1),16)
  return new Uint32Array(new Uint8Array([v>>16,v>>8,v,255]).buffer)[0]
}
function fragments(c,frame,x,y,facing,progress,kind){
  const values=thresholds(kind)
  const edge=color32(kind==='arrival'?'#ffe9cb':kind==='lotus'?white:ice)
  const falloff=color32(kind==='vanish'?'#70bdb8':'#ffb340')
  const black=color32('#000000')
  // One threshold calculation for both the hot edge and the holes.
  for(let n=0;n<values.length;n++){
    const delta=progress-values[n],i=Math.floor(n/80)*320+(n%80)*2
    const color=delta<0?0:delta<.055?edge:delta<.1?falloff:black
    data[i]=data[i+1]=data[i+160]=data[i+161]=color
    if(delta>=0&&delta<.035)data[i+(n%2)]=0
  }
  mask.putImageData(pixels,0,0)
  fx.clearRect(0,0,160,128)
  cel(fx,frame,80,110,1)
  fx.globalCompositeOperation='destination-in'
  fx.drawImage(mask.canvas,0,0)
  // Use source-atop with a transparent interior to keep the original inks.
  for(let i=0;i<data.length;i++)if(data[i]===black)data[i]=0
  mask.putImageData(pixels,0,0)
  fx.globalCompositeOperation='source-atop'
  fx.drawImage(mask.canvas,0,0)
  fx.globalCompositeOperation='source-over'
  cel(c,{image:fx.canvas,w:160,h:128,ax:80,ay:110},x,y,facing)
}
function dust(c,x,y,t,day,n=14){
  if(t<=0||t>=1)return
  const r=random(234)
  for(let i=0;i<n;i++){
    const a=i*2.4,d=10+t*(16+r(21)),s=(1-t)*(2+r(6)),v=y+sin(a)*d*.24-19*sin(t*PI)*r(8)*.1
    const u=x+cos(a)*d
    oval(c,day?'#bd9844':'#866475',u,v,s,s*.55)
    rect(c,day?'#ecd66b':'#cf9880',u-s*.7,v-s*.48,s*1.25,1)
  }
}
function binding(c,x,y,t,front){
  // Foreshortened linen twists through two turns around the empty coat.
  const r=ramp(t,0,.82)
  if(!r||r>=1)return
  let old
  for(let i=0;i<78;i++){
    const u=i/77,a=r*PI*5-u*4.7,d=34+4*cos(a)-14*r
    const X=x+cos(a)*d,Y=y-8-63*r+17*u+sin(a)*6
    if(old && (sin(a)>0)===front){
      const w=max(1,R((1-u)*6*min(1,6*(1-r))))
      line(c,'#5a3734',...old,X,Y,2,w+2)
      line(c,front?'#e1bb90':'#9d725f',old[0],old[1]+1,X,Y+1,2,w)
      if(front)line(c,'#fff2cd',old[0],old[1]+1,X,Y+1)
    }
    old=[X,Y]
  }
}
export function entrance(c,unit,t,day){
  const {frame,x,y,facing}=unit
  if(t>=1){ground(c,x,y);cel(c,frame,x,y,facing);return}
  ground(c,x,y,smooth(t,0,.32))
  for(const [d,k] of [[-1,0],[1,.14]]){
    const p=ramp(t,k,k+.4)
    if(!p)continue
    rect(c,'#180e29',x+d*17-7,y-2,14,3)
    rect(c,'#c39a80',x+d*17-5,y,11,1)
    dust(c,x+d*17,y,p,day,8)
  }
  binding(c,x,y,t,false)
  if(t>.08)fragments(c,frame,x,y,facing,ramp(t,.08,.91),'arrival')
  binding(c,x,y,t,true)
  glint(c,x+facing*15,y-59,8*sin(PI*ramp(t,.69,.96)))
}
export function unweave(c,unit,amount){
  const {frame,x,y,facing}=unit
  if(amount<=0)return
  ground(c,x,y,smooth(amount,.12,.89))
  if(amount>=1){cel(c,frame,x,y,facing);return}
  const r=random(144)
  // The local fragments lift on the spot. Never sample or reference a travel vector.
  for(let i=0;i<49;i++){
    const u=x+r(56)-28,v=y-r(62),a=r(100)/100
    const q=1-abs(amount-a)*6
    if(q<=0)continue
    const X=u+(u-x)*.39*(1-q),Y=v-14*(1-q)
    rect(c,'#294563',X,Y,3,3)
    rect(c,i%2?ice:'#87c1bd',X,Y,2,2)
  }
  fragments(c,frame,x,y,facing,amount,'vanish')
  glint(c,x+facing*13,y-59,9*sin(PI*ramp(amount,.01,.32)))
}
const blossoms=new Map()
function flower(c,x,y,s,open,front){
  // Small background blooms share 12 keyed poses.
  if(s<=.43){
    const step=R(open*12),key=step*2+Number(front)
    if(!blossoms.has(key)){
      const bloom=layer(44,36)
      petals(bloom,22,30,.43*step/12,step/12,front)
      blossoms.set(key,bloom.canvas)
    }
    c.drawImage(blossoms.get(key),R(x)-22,R(y)-30)
  }else petals(c,x,y,s,open,front)
}
function petals(c,x,y,s,open,front){
  const petal=(a,len,w,shade)=>{
    const pt=(u,v)=>[x+s*(sin(a)*v+cos(a)*u),y+s*(-cos(a)*v+sin(a)*u*.6)]
    const shape=(k,p)=>poly(c,k,p.flatMap(([u,v])=>pt(u*w,v*len)))
    shape(shade?'#902346':'#bf344d',[[-.6,0],[-1,.43],[-.76,.72],[0,1],[.8,.68],[1,.39],[.4,0]])
    shape(shade?'#d74058':'#ff6c61',[[-.5,.09],[-.86,.45],[-.56,.74],[0,1],[.7,.6],[.67,.34],[0,.12]])
    shape(shade?'#ff8b61':'#ffb378',[[-.8,.6],[0,1],[.69,.64],[.08,.82],[-.3,.38]])
    shape(white,[[-.47,.8],[0,1],[.51,.76],[0,.91]])
    shape(gold,[[0,.18],[-.09,.6],[0,.79],[.1,.57]])
  }
  for(let i=3;i>0;i--)for(let d of [-1,1]){
    const a=d*(.09*i+open*(.38*i+(front?.24:0)))
    petal(a,(front?29:52)-i*3,front?11:13,!front)
  }
  petal(0,front?25-open*12:54,front?14:12,!front)
  if(front){
    oval(c,'#972641',x,y+2*s,24*s,4*s)
    rect(c,gold,x-16*s,y+2*s,32*s,max(1,2*s))
  }
}
function falling(c,x,y,t,dir){
  const k=dir>0?rose:gold
  const u=x+dir*(sin(t*5)*18+65*t),v=y-90*sin(t*PI)+t*5
  const w=3+3*cos(t*12)
  poly(c,k,[u-w,v-4,u+2,v-2,u+w,v+3,u,v+3,u-w,v])
  rect(c,white,u-w,v-3,3)
}
export function lotus(c,unit,t){
  const {frame,x,y,facing}=unit
  const growth=smooth(t,.04,.35),open=smooth(t,.24,.59),end=smooth(t,.73,1)
  const s=growth*(1-end)
  const v=y-8*sin(PI*open)
  ground(c,x,y,growth)
  if(s>0)petals(c,x,y,s,open,false)
  if(t>.26){
    if(t>.71)cel(c,frame,x,v,facing)
    else fragments(c,frame,x,v,facing,ramp(t,.26,.71),'lotus')
  }
  if(s>0)petals(c,x,y,s,open,true)
  for(let i=0;i<10;i++){
    const p=ramp(t,.28+i*.025,.78+i*.023)
    if(p>0&&p<1)falling(c,x,y-2,p,i%2?1:-1)
  }
  glint(c,x+facing*17,v-43,12*sin(PI*ramp(t,.45,.8)))
}
export function dawn(c,unit,t){
  const {x,y}=unit, f=smooth(t,.02,.38)*(1-smooth(t,.63,1))
  const r=random(3733)
  alpha(c,f,()=>{
    // A descending shaft opens into the lotus. Broken bands of warm
    // reflected light share the flower's footprint on the stones.
    const reach=smooth(t,.015,.34),base=R(y*reach)
    const width=18+15*smooth(t,.19,.44)-12*smooth(t,.59,.93)
    for(let j=0;j<base;j+=3){
      const depth=j/y,fall=F(t*42)
      const w=width*(.77+depth*.48)+2*sin(j*.08-fall*.6)
      // Round both ends of one span. Two independently rounded halves
      // can leave a one-pixel seam on a projected home tile.
      const band=(k,l,r=l)=>rect(c,k,R(x-l),j,R(x+r)-R(x-l),3)
      const edge=d=>w+3*sin(j*.21+d*fall)+2*cos(j*.57+d)
      band('#ff832327',edge(-1)+10,edge(1)+10)
      band('#ffac3564',edge(-1),edge(1))
      band('#ffdb597b',w*.74+sin(j*.07-fall)*3,w*.74+sin(j*.07+fall)*3)
      band('#fff1a5ac',w*.44+sin(j*.12+fall*.3)*2)
      band('#fffbe794',w*.21)
    }
    const gleams=random(65)
    for(let i=0;i<26;i++){
      const X=x+gleams(85)-42,Y=(gleams(540)+t*680)%540
      const length=9+gleams(42)
      if(Y<base)rect(c,i%3?'#fffda49a':white,X,Y,1+i%3,min(base-Y,length))
    }
    if(reach>.95)for(let i=0;i<22;i++){
      const X=x-57+gleams(94),Y=y+gleams(13)-6
      rect(c,'#ffaf32ad',X,Y,gleams(22)+7,3)
      rect(c,white,X+1,Y,gleams(13)+2)
    }
    // Pollen rises in the draft over the opening flower.
    for(let i=0;i<41;i++){
      const q=(t*1.5+r(100)/100)%1
      const a=x+(r(58)-29)*(1+q)+sin(i+q*6)*12,b=y-6-q*(64+r(114))
      alpha(c,sin(PI*q),()=>{
        rect(c,'#ec774b',a-1,b+1,3,2)
        rect(c,i%3?gold:white,a,b,2,2+r(4))
      })
    }
    for(let i=0;i<22;i++){
      const u=R((x+36*i+t*140)%550),v=sin(i*39)*49+88-33*t
      falling(c,u,v,t,.6)
    }
  })
}
// Cache a broken reflection and tile bevel mask. Sweep it with light at runtime.
const r=random(997)
for(let i=0;i<380;i++)rect(light,i%2?gold:white,r(576),122+r(39),r(28)+2,1+r(2))
for(let i=0;i<7;i++)for(let j=0;j<7;j++){
  const x=36+i*72,y=166+j*54
  rect(light,'#ffae302e',x+1,y+1,69,50)
  rect(light,gold,x+4,y+1,62,2)
  rect(light,'#fff4a8',x+9+r(14),y+1,22+r(18))
  rect(light,'#ff9634',x+(i<3?69:1),y+6,2,38)
  for(let h=0;h<10;h++)rect(light,'#ffe48780',x+r(59)+3,y+3+r(13),r(11)+1)
}
for(const x of [12,56,505,542])rect(light,gold,x,65,2,59)
const shafts=layer()
for(let i=-5;i<=5;i++){
  const x=288+84*i
  poly(shafts,'#ffab2418',[288+i*14,80,299+i*14,80,x+54,545,x-32,545])
}
export function lightField(c,power,origin,spread){
  if(power<=0)return
  alpha(c,power,()=>{
    rect(c,'#3013404a',0,0,576,576)
    for(let x=0;x<576;x+=24){
      const a=sat((spread-abs(origin-x))/110)
      alpha(c,a,()=>c.drawImage(light.canvas,x,0,24,576,x,0,24,576))
    }
    c.drawImage(shafts.canvas,0,0)
  })
}
