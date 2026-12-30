let valeScene,fallsFrame,fallsTimer,fallsArt
const breeze=$('breeze').getContext('2d')
function startFalls(){
 const c=canvas.getContext('2d')
 c.imageSmoothingEnabled=false
 // The logical width is fixed. Cache just the last height, including its
 // hand-painted moss, terrace and moving shade stencils. Keep the original
 // world canvas as the storm's source of reflected colours.
 if(!fallsArt||fallsArt.world.height!==H){
  const world=makeCanvas(W,H),paint=world.getContext('2d')
  paint.imageSmoothingEnabled=false
  if(!valeScene)valeScene=paintVale()
  paint.drawImage(valeScene,0,0,W,topY)
  terrace(paint)
  fallsArt={world,paint:prepareFalls()}
 }
 c.drawImage(fallsArt.world,0,0)
 // Drifting motes can reach six pixels beyond the lip of the last row.
 breeze.canvas.width=W;breeze.canvas.height=btm+8
 breeze.imageSmoothingEnabled=false
 animateFalls()
}
function stopFalls(){
 clearTimeout(fallsTimer)
 cancelAnimationFrame(fallsFrame)
 breeze.clearRect(0,0,W,H)
}

function prepareFalls(){
 const c=breeze,skyFrame=makeCanvas(420,208),g=skyFrame.getContext('2d')
 const {r,oval,stroke}=brush(g,72)
 const shade=[shadeLayer(27,false),shadeLayer(52,true)]
 const paving=new Path2D()
 for(let j=0;j<=7;j++)paving.lineTo(...pt(0,j))
 for(let j=7;j>=0;j--)paving.lineTo(...pt(7,j))
 paving.closePath()
 const n=laurelSeed(18095)
 const runs=[],ripples=[],kisses=[],glints=[]
 for(const [x,y,end,w,d] of cataracts){
  for(let j=0;j<w*1.38;j++){
   runs.push([x+n(w),y,end-y-3,d,n(110)*.01,n(36)+62,n(2)+1,3+n(14),n(6)])
  }
  for(let j=0;j<w*.31;j++)ripples.push([x+n(w+9)-4+d,end-2,n(13)*.72,1+n(3)])
 }
 for(let i=0;i<158;i++){
  const j=176+n(32),x=56+n(306)
  glints.push([x,j,3+n(12),.43+n(8)*.09,n(230)*.13])
 }
 // Project a few highlights from the water onto the near lips of the paving.
 for(let j=0;j<155;j++){
  const row=n(4),u=n(7)
  const [x,y]=pt(u+n(100)*.01,row)
  const strength=1-row*.22
  kisses.push([x,y+1+n(3),3+n(10),n(20)*.56,strength])
 }
 const warm=['#ffffcd','#fffff2','#ffe588']
 const drops=['#37a9b786','#80d9d8ab','#eaffe387','#fbffe9b2','#b7fff287','#fbfffcde']
 function cascade(t){
  g.clearRect(0,0,W,208)
  for(const [x,y,len,dx,offset,speed,w,h,i] of runs){
   const p=(offset+t*speed/len*.57)%1
   const v=(len+h)*(.36*p+.64*p*p)
   const start=max(0,v-h),size=min(len,v)-start
   r(x+dx*p,y+start,w,size,drops[i])
   if(size>3&&w===2)r(x+dx*p,y+start,1,2,'#ffffefaf')
  }
  for(const [x,y,offset,radius] of ripples){
   const u=t*4.3+offset
   oval(x+cos(u)*2,y+sin(u)*1.85,radius+1,radius,'#e7fff6ce')
   const p=(u*.35)%1
   r(x+sin(offset)*p*8,y-2-7*4*p*(1-p),1,1,'#e3fff6de')
   const b=(u*.21)%1
   r(x-5*b,y+2+b*6,2+11*b,1,'#affff0a0')
  }
  for(const [x,y,len,rate,offset] of glints){
   const wave=rate*t+offset,hot=abs(x-161)<25+6*sin(wave)
   const l=round(len*(.52+.46*cos(3*wave)))
   r(x+3*sin(wave),y,l,1,hot?'#fffacbaa':sin(wave)>0?'#a9f7de99':'#2e657599')
  }
  // Small swifts pass between the tree and the arch once in a while.
  for(let i=0;i<3;i++){
   const u=(t+3.7+i*.5)%18
   if(u>4.1)continue
   const x=119+u*29,y=112+sin(u*1.6)*8-i*7
   const v=round(1.5*sin(u*13)+.5)
   g.globalAlpha=min(1,u,4.1-u)
   stroke([x-3,y-v,x-1,y,x,y+1,x+2,y-v,x+3,y-v],'#33515a')
  }
  g.globalAlpha=1
  c.drawImage(skyFrame,0,0,W,topY)
 }
 function dapple(t){
  c.save()
  c.clip(paving)
  for(let i=0;i<2;i++){
   const phase=t*.83+i*3
   c.globalAlpha=.15+.036*sin(phase*1.8)
   c.drawImage(shade[i],round(-15+5*sin(phase)+2*sin(phase*2.7)),round(topY-14+2*cos(phase*1.3)))
  }
  for(const [x,y,len,offset,gain] of kisses){
   const a=t*2.4+offset+x*.035
   const f=max(0,sin(a)*.84+sin(x*.073+t*3.5)*.34)
   if(f<.1)continue
   c.globalAlpha=f*gain*.65
   pix(c,x+2*cos(a),y,'#fffad9',max(1,round(len*f)),1)
  }
  // Passing ripples rake across the sunlit edge in little broken arcs.
  for(let j=0;j<7;j++){
   const cycle=(t*.26+j*.36)%1
   const cx=153+17*sin(1.44*j)+6*sin(t*.63)+17*cycle
   const y=topY+cycle*49
   c.globalAlpha=(1-cycle)*(.43+.16*sin(5*t+j))
   for(let a=0;a<8;a++){
    const dx=6*a-22
    const yy=y-dx*dx*.012+1.35*sin(t*2+a*.7+j)
    if(cos(a+t+j)>-.62)pix(c,cx+dx,yy,'#fffcc3',3+round(2*sin(t+a)))
   }
  }
  for(let j=0;j<36;j++){
   const angle=t*1.45+j*67
   const x=157+sin(angle)*6+sin(67*j)*(13+j*.65),y=topY+2+j*3.4
   c.globalAlpha=(1-j/36)*.59*max(0,cos(angle*1.67))
   pix(c,x+.45*(y-topY),y,'#fffec1',round(6+sin(j*19)*4),1)
   if(j%3===0)pix(c,x+3+.45*(y-topY),y-1,'#fffbd4',3)
  }
  c.restore()
 }
 function gust(t){
  // Fallen leaves and their shadows meet at the stone before skittering away.
  c.save()
  for(let i=0;i<5;i++){
   const u=((t+4.28*i)%21.4)/9.6
   if(u>=1)continue
   const angle=i*13+t*2.2
   const x=[28,221,111,38,263][i]+u*127+sin(angle)*11
   const land=topY+[.69,.36,.85,.27,.59][i]*rows
   const floorY=land-52*(1-u),z=(land-topY+31)*max(0,1-u*1.32)+abs(sin(u*10*PI))*2
   const y=floorY-z+5*sin(u*5*PI)*max(0,1-u*1.32)
   const w=round(2.2+abs(cos(angle*1.5))*2.5)
   c.globalAlpha=max(0,min(1,u*7,(1-u)*7))
   if(z<80){
    pix(c,x+z*.42,floorY,'#1c312e58',w+1,1)
    pix(c,x+z*.42+1,floorY+1,'#142e2e5a',w-1)
   }
   pix(c,x,y,'#9b521f',w,2)
   pix(c,x+1,y-1,i%2?'#ffe272':'#f1a738',w-1,2)
   pix(c,x+1+round(sin(angle)),y-1,'#fff3ac',2)
  }
  for(let i=0;i<23;i++){
   const x=(i*67+t*4+5*cos(t+i))%419,y=topY-34+(i*41+t*2+6*sin(t+i*21))%(rows+40)
   c.globalAlpha=.65*max(0,sin(i*23+t*1.7))
   pix(c,x,y,warm[i%3],1+i%2,1)
  }
  c.restore()
 }
 return t=>{cascade(t);dapple(t);gust(t)}
}
function animateFalls(){
 // The painting is sampled every 78ms on a display refresh. Sleep through
 // the early refreshes, then use the original clock and eligibility test.
 let previous=-100
 function wake(){fallsFrame=requestAnimationFrame(tick)}
 function tick(now){
  if(!valley)return
  if(now-previous>=78){
   const t=abridge.matches?0:now/1000
   breeze.clearRect(0,0,W,btm+8)
   fallsArt.paint(t)
   previous=now
  }
  if(abridge.matches)return
  const delay=previous+60-performance.now()
  if(delay>0)fallsTimer=setTimeout(wake,delay)
  else wake()
 }
 tick(performance.now())
}
abridge.addEventListener('change',()=>{
 if(valley&&fallsArt){stopFalls();animateFalls()}
})
