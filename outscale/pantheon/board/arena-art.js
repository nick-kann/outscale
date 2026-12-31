// The board and the event reader use the same pixel art at different scales.
const arenaArt=(()=>{
 // Ash particles follow individual orbits superimposed on a shifting breeze.
 // Wrap offscreen so a flake can reverse direction without jumping at an edge.
 function ash(c,t,w,h){
  const n=laurelSeed(478),wrap=(x,span)=>((x%span)+span)%span
  const color=['#241a26','#493039','#ffbe79','#df9561','#fff1cd','#af8775','#e5c3a2']
  const fade=sat(t*1.7)
  c.save()
  for(let i=0;i<round(w*h/265);i++){
   const z=1+n(3),a=n(628)*.01,b=n(628)*.01,rate=.55+n(80)*.01
   const u=t*rate+a,drift=n(27)-11,fall=n(38)-21
   const x=wrap(n(w)+drift*t+z*(12*sin(u)+8*cos(.65*t+b)),w+12)-6
   const y=wrap(n(h)+fall*t+z*(7*cos(u)+4*sin(t+b)),h+12)-6
   const ink=n(color.length),d=z===3?2+n(2):1
   c.globalAlpha=fade*sat(min(x,w-x,y,h-y)/12)*(.62+.3*sin(b+2.1*t))
   if(ink===2&&d===2){
    pix(c,x-1,y-1,'#ff6a313d',4,4)
    pix(c,x+round(2*cos(u)),y+round(2*sin(u)),'#f9955b')
   }
   pix(c,x,y,color[ink],d,d)
   if(d===2&&ink<2)pix(c,x+round(sin(u)*2),y-1,'#61453e',2)
  }
  c.restore()
 }
 function storm(c,t){
  const bottom=round(btm)+32
  c.save()
  c.globalAlpha=sat(t*1.7)
  const shade=c.createLinearGradient(0,45,0,bottom)
  for(const [p,color] of [[0,'#170e2000'],[.16,'#24162970'],[.34,'#3d22293f'],[.9,'#1f15212f'],[1,'#160e1900']])shade.addColorStop(p,color)
  pix(c,0,45,shade,W,bottom-45)
  // Thin, torn veils of dust catch the last light over the tiles.
  const n=laurelSeed(37)
  for(let i=0;i<26;i++){
   const a=t*(.34+n(20)*.01)+i
   const x=n(W)+sin(a)*41,y=92+n(bottom-132)+17*cos(a*1.3),r=23+n(56)
   for(let j=-7;j<=7;j++){
    const width=floor(r*(1-j*j/56))+n(9)
    pix(c,x-width+j*3,y+j*2,i%3?'#e4924d0e':'#30182817',width*2,2)
   }
  }
  c.translate(0,50)
  ash(c,t,W,bottom-50)
  c.restore()
 }

 // Cache the faceted limestone and its vegetation. Only the emerging
 // silhouette and the loose fragments need redrawing during the eruption.
 const peaks=new Map()
 function peak(row,h){
  const key=row*100+h
  if(peaks.has(key))return peaks.get(key)
  const image=makeCanvas(56,h+9),ctx=image.getContext('2d')
  const {n,r,stroke,poly,vine,oval,flower}=brush(ctx,221+row*113)
  const rock=['#142f35','#28464a','#41605d','#657970','#929984','#bfb895','#e2d59f','#fff5c4']
  const bottom=h+5
  function grass(x,y,w,lit){
   const p=lit?linden:hazel
   for(let j=-w;j<=w;j++){
    const top=y+floor(2*(j/w)**2)-n(2)
    r(x+j,top,1,2+n(3),p[0])
    r(x+j,top,1,1+n(2),p[1])
    r(x+j,top-1,1,1,p[2])
    if(!n(3))r(x+j,top-2-n(2),1,2,p[3])
   }
   if(w>=4)vine(x+w-1,y+1,3+n(6),p)
  }
  function spire(x,w,height,lean){
   const tip=x+lean,y=bottom-height
   const a=x-w,b=x+w,m=y+floor(height*.4),k=bottom-floor(height*.3)
   // Stepped shoulders, a broken crown and a split through the lit face.
   poly([a-2,bottom,a+1,k-2,a+1,m+2,tip-5,m,tip-3,y+2,tip,y,
    tip+4,y+1,tip+5,m-2,b-2,m+1,b,k+2,b+2,bottom],rock[0])
   poly([a,bottom,a+2,k,tip-4,m+1,tip-2,y+2,tip,y+1,tip+4,y+3,
    tip+4,m,b-3,m+2,b+1,bottom],rock[2])
   poly([a,bottom,a+3,k,a+3,m+4,tip-4,m,tip-2,y+2,tip+1,y+1,
    tip-1,m+4,x+1,k-2,x-3,bottom],rock[5])
   poly([tip+1,y+2,tip+3,y+3,tip+3,m,x+2,k-3,x-2,bottom,x+1,k-3,tip-1,m+4],rock[3])
   poly([tip-2,y+3,tip+1,y+2,tip-3,m+4,a+3,k+1,tip-4,m],rock[6])
   poly([b-3,m+1,b-1,k,b+1,bottom,b-5,bottom,b-3,k+2,b-5,k],rock[1])
   stroke([tip,y+1,tip-2,y+3,tip-4,m,a+2,m+4,a+2,k],rock[7])
   stroke([a+3,k+1,x-2,k-2,x+1,k-2,x+3,k-5],rock[2])
   for(let j=0;j<height/2;j++){
    const yy=y+3+n(height-4),f=(yy-y)/height
    const xx=round(tip-lean*f)+n(floor(2+w*f))-floor(1+w*f/2)
    r(xx,yy,1,1+n(3),xx<tip?'#4c564944':'#12293780')
    if(j%3===0)r(xx-1,yy,2,1,'#ffefb859')
   }
   grass(tip,y+2,3+n(2),true)
   if(height>=28){
    grass(tip-3,m+1,3,true)
    vine(tip+3,y+2,round(height*.3),hazel)
   }
   grass(a+4,k,3+n(2),true)
   grass(b-4,m+2,2+n(2),false)
  }
  const drift=[-4,5,-5,3,0,5,-3][row]
  spire(28,14,h,drift)
  for(const d of [-1,1]){
   const tall=drift*d<=0
   spire(28+d*(11+n(4)),8,round(h*(tall?.5:.32))+n(6)+2,d*(1+n(3)))
  }
  for(let i=0;i<19;i++){
   const x=8+n(40),y=bottom-1-n(4)
   oval(x,y,2+n(3),2,rock[1])
   r(x-1,y-2,3,1,rock[4])
  }
  for(let j=0;j<5;j++)grass(10+j*9,bottom-3-n(3),4+n(2),j%2===0)
  if(row%2===0)flower(13+n(27),bottom-9,true)
  peaks.set(key,image)
  return image
 }
 // Fragments detach at different heights, drop under gravity, bounce and settle.
 function rubble(c,x,y,h,row,age){
  const n=laurelSeed(112+row*23)
  for(let i=0;i<16;i++){
   const dir=i%2?1:-1,start=.21+n(38)/100,span=.32+n(23)/100
   const p=(age-start)/span,drop=round(h*min((start-.14)*2.8,.25+n(54)/100)),d=2+n(4)
   const from=3+n(7),to=15+n(16),floorY=y-n(5)
   if(p<0||p>1.65)continue
   const bounce=sat((p-1)/.45)
   const px=round(x+dir*(from+(to-from)*min(1,p)+bounce*4))
   const py=round(floorY-(p<1?drop*(1-p*p)+32*p*(1-p):16*bounce*(1-bounce)))
   c.save()
   c.globalAlpha=sat((1.65-p)*4)
   c.translate(px,py)
   c.rotate(dir*floor(p*8)*PI/4)
   pix(c,-2,-2,'#162d32',d+1,d+1)
   pix(c,-1,-2,'#686d5b',d-1,d)
   pix(c,-2,-2,'#e1ca90',d-1,1)
   pix(c,-2,-1,'#b7a272',1,d-2)
   c.restore()
   if(p>1&&p<1.3)pix(c,px-dir*4,floorY-1,'#f9e9b09c',3,1)
  }
 }
 function mountain(c,x,base,h,row,age){
  if(age<0)return
  const n=laurelSeed(771+row)
  const rise=1-(1-sat((age-.14)/.64))**3
  // The cracks widen, then the new turf buries their edges.
  if(age<.88)for(const dir of [-1,1]){
   c.globalAlpha=sat((.88-age)*3)
   for(let i=0;i<min(13,age*75);i++){
    const cx=x+dir*(i+floor(i/2)*2+2*sin(i*1.8+row)),cy=base-i*2
    pix(c,cx,cy,'#213332',4,3)
    pix(c,cx,cy,age<.27?'#fff2b4':'#aa9579',2)
   }
  }
  c.globalAlpha=1
  if(!rise)return
  pix(c,x-23,base-4,'#162d2eb3',46,5)
  c.save()
  c.beginPath();c.rect(x-28,base-h-6,56,h+9);c.clip()
  c.drawImage(peak(row,h),x-28,base-h-5+round((1-rise)*(h+5)))
  c.restore()
  if(age<1.6){
   for(let i=0;i<18;i++){
    const p=sat((age-.14-n(20)/100)/.64),dx=(i%2?1:-1)*(5+p*(10+n(17)))
    const dy=p*(4+n(13))
    c.globalAlpha=(1-p)*.68
    pix(c,x+dx-3,base-dy-2,'#dbbf88',6+n(6),3+n(4))
    pix(c,x+dx-1,base-dy-3,'#fff0b3',5,2)
   }
   c.globalAlpha=1
   rubble(c,x,base,h,row,age)
  }
 }
 function ridge(c,t){
  for(let row=0;row<7;row++){
   const [x,y]=mid(at(3,row)),height=view(3,row+1)[1]-view(3,row)[1]
   const h=round(height*[1.02,.78,1.11,.86,.98,1.08,.83][row])
   mountain(c,x,round(y+height*.42),h,row,t-row*.09)
  }
 }
 return {storm,ridge,ash,mountain}
})()
