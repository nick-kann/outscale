// Terrain routines from the main board. See prepare.py. The review clock owns time.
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
// Laurel Falls. The landscape is painted at 420 × 208, the terrace uses
// the same perspective transform as movement and hit testing.
let horizon,topY,btm,rows
const W=420,{round,floor,max,min,abs,sqrt,sin,cos,PI}=Math
function pt(x,y){
 const v=y/7
 return [210+(x-3.5)*(48+10*v),topY+rows*(.865*v+.135*v*v)]
}
function laurelSeed(seed){
 return amount=>floor(amount*((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296))
}
// Integer scanlines keep small branches, capitals and rock faces on a single grid.
function brush(c,seed){
 const n=laurelSeed(seed),pick=a=>a[n(a.length)]
 function r(x,y,w,h,color){
  if(w<.5||h<.5)return
  c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h))
 }
 function stroke(path,color,width=1){
  for(let i=2;i<path.length;i+=2){
   const x=path[i-2],y=path[i-1],dx=path[i]-x,dy=path[i+1]-y,num=max(1,abs(dx),abs(dy))
   for(let j=0;j<=num;j++)r(x+j*dx/num,y+j*dy/num,width,width,color)
  }
 }
 function oval(x,y,w,h,color){
  for(let j=-h;j<=h;j++){
   const dx=round(w*sqrt(1-j*j/((h+.25)*(h+.25))))
   r(x-dx,y+j,dx*2+1,1,color)
  }
 }
 function poly(path,color){
  let lo=999,hi=-999
  for(let i=1;i<path.length;i+=2){lo=min(lo,path[i]);hi=max(hi,path[i])}
  for(let y=round(lo);y<hi;y++){
   let hits=[]
   for(let i=0,j=path.length-2;i<path.length;j=i,i+=2){
    const a=path[j+1],b=path[i+1]
    if((a>y)!==(b>y))hits.push(round(path[j]+(path[i]-path[j])*(y-a)/(b-a)))
   }
   hits.sort((a,b)=>a-b)
   for(let i=0;i<hits.length;i+=2)r(hits[i],y,hits[i+1]-hits[i]+1,1,color)
  }
 }
 // Leaf masses with shaded undersides and sun on the outer growth.
 function crown(x,y,w,h,p){
  oval(x,y,w-1,h,p[0])
  for(let i=0;i<w*2;i++){
   const dx=n(2*w)-w,hh=round(h*sqrt(1-dx*dx/(w*w)))
   const v=y-hh+n(1+hh*2)
   oval(x+dx,v,1+n(4),1+n(3),p[v<y-1?1:0])
  }
  for(let i=0;i<w*3;i++){
   const dx=n(w*2)-w,hh=round(h*sqrt(1-dx*dx/(w*w)))
   const xx=x+dx,yy=y-hh-1+n(3+round(hh*.85))
   const band=yy<y-h*.66?2:1
   r(xx,yy,1+n(5),2,p[band]);r(xx-1,yy+1,2,1,p[band])
   if(!n(3)){
    r(xx+1,yy-1,1+n(3),1,p[band+1])
    if(!n(3))r(xx+4,yy-2,1,1,p[band+1])
   }
  }
 }
 function vine(x,y,h,p){
  let u=x
  for(let j=0;j<h;j++){
   r(u,y+j,1,1,p[0])
   if(!n(5))u+=n(3)-1
   if(!n(3)){
    let b=n(2)?-1:1
    r(u+b,y+j,2,2,p[1]);r(u+b*2,y+j,2,1,p[2]);r(u+b*2,y+j+1,1,2,p[1])
   }
  }
 }
 function flower(x,y,bright){
  r(x,y,1,3,'#396842')
  r(x-1,y-1,3,2,bright?'#fff5bc':'#d95248')
  r(x,y-2,1,3,bright?'#fffbe1':'#ff9774')
  r(x,y-1,1,1,'#ffbf36')
 }
 return {n,pick,r,stroke,oval,poly,crown,vine,flower}
}
const linden=['#204938','#4e7939','#92b53d','#d2de5f']
const hazel=['#163e36','#305a32','#648f32','#b0c947']
const fern=['#0d2c30','#164335','#327143','#73a13a']
const willow=['#0b222c','#0f3532','#1d5238','#41843d']
const farWood=['#307473','#509468','#81b85d','#bcce64']
const cataracts=[
 // x, cap, plunge, width, drift
 [248,107,175,6,-2],[262,99,175,12,-2],[277,100,175,5,-2],
 [298,96,175,32,0],[331,96,175,10,1],[347,99,175,5,3],
 [367,112,175,12,5],[91,128,174,11,-2],[107,128,174,5,-1]
]
function paintVale(){
 const sc=makeCanvas(W,208),c=sc.getContext('2d')
 const {n,pick,r,stroke,oval,poly,crown,vine,flower}=brush(c,8865)
 // The gap in the mountains brings morning light from the upper left.
 const sky=['#479bba','#58b1c9','#72c5d3','#90d5d7','#a9dfd6','#c6ead4','#e6efc9','#fff3bd','#fff8d2']
 for(let y=0;y<176;y++){
  const band=min(8,floor(y/14))
  r(0,y,W,1,sky[band])
  for(let i=0;i<7;i++)r(n(W),y,3+n(31),1,sky[min(band+1,8)])
 }
 for(const [x,y,w,h] of [[115,58,30,12],[212,67,31,8],[264,49,29,13],[163,82,55,8],[85,85,34,13]]){
  for(let i=0;i<18;i++){
   const dx=n(w*2)-w
   oval(x+dx,y-n(h),5+n(15),2+n(6),'#fff9dc')
  }
  r(x-w-15,y,2*w+42,2,'#fff7cc')
  r(x-w-4,y+3,2*w,1,'#fffbdf')
 }
 for(let i=0;i<26;i++)r(75+n(200),42+n(58),5+n(37),1,'#fffce88a')
 // A chain of distant limestone spires. Vertical faces catch different light.
 function bluff(x,y,w,base,p){
  const a=x-w,b=x+w
  poly([a-w*.6,base,a,y+19,x-w*.6,y+15,x-w*.52,y+4,x,y,x+w*.7,y+2,b,y+23,b+w*.2,base],p[0])
  poly([a-w*.6,base,a,y+19,x-w*.6,y+15,x-w*.52,y+4,x,y,x+3,y+9,x-4,base],p[1])
  for(let j=0;j<w*2;j++){
   const dx=n(w*2)-w,yy=y+floor((dx/w)**4*23)+n(6)
   const col=dx<0?pick([p[1],p[2]]):pick([p[0],p[1]])
   r(x+dx,yy,1+n(3),2+n(max(2,base-yy)),col)
   r(x+dx,yy-1,2,2,p[2])
  }
 }
 for(const [x,y,w] of [[52,60,37],[121,88,17],[143,93,8],[166,114,12],[209,77,10],[242,71,17],[280,76,36],[368,69,37]]){
  bluff(x,y,w,176,['#80b9b3','#afd5bf','#e7edbd'])
 }
 for(let j=0;j<54;j++)r(55+n(218),107+n(27),6+n(60),1+n(2),'#fffbda54')
 for(const [x,y,w] of [[46,68,47],[98,88,20],[132,122,21],[204,125,10],[227,111,18],[249,95,14]]){
  bluff(x,y,w,176,['#468f96','#74b6a1','#a6cd8d'])
 }
 for(let x=80;x<241;x+=4){
  let y=160-abs(x-170)*.32+n(7)
  const h=n(8)+4
  r(x,y,5,44,'#79b18c')
  for(let j=0;j<h;j++)r(x-j*.23,y-h+j,1+j*.44,1,'#79b18c')
 }
 // Distant aqueduct crosses the gorge above a gap in the tree line.
 for(let x=113;x<=225;x++){
  let u=(x-113)%18-9,h=12-round(sqrt(max(0,7*7-u*u)))
  r(x,131,1,h,'#81aa93')
  if(abs(u)>7)r(x,142,1,18,'#81aa93')
  r(x,130,1,1,'#f8efc5')
 }
 for(let i=0;i<23;i++)r(90+n(170),140+n(20),12+n(51),2,'#fffcda46')
 for(let a=0;a<3;a++)for(let x=24;x<380;x+=4+n(7)){
  const y=153+a*9-abs(x-171)*.143+n(9)
  crown(x,y,10+n(7),6+n(6),[farWood,['#1b6965','#337d58','#659c46','#abc457'],['#185752','#29674c','#568c38','#9fbd44']][a])
 }

 // Broken sanctuary. Warm fluted limestone on a blue-grey, ivy-covered rock shelf.
 function pillar(x,y,w,h){
  const a=y-h
  r(x,a,w,h,'#465f54');r(x,a,w*.68,h,'#c19865');r(x,a,2,h,'#f7db90')
  for(let d=3;d<w-2;d+=3)r(x+d,a+1,1,h-3,d<w*.62?'#98794e':'#3d554f')
  for(let j=0;j<h;j+=10){
   r(x,a+j,w,1,'#524f417a');r(x,a+j+1,w*.45,1,'#f8da8d')
  }
  for(const v of [a-2,y-3]){
   r(x-2,v,w+4,4,'#4f5e48');r(x-2,v,w*.75,3,'#b6945c')
   r(x-2,v,w*.91,1,'#ffed9e');r(x-1,v+2,w*.74,1,'#f3c67c')
  }
 }
 // Pale sanctuary visible across the river on the opposite bank.
 for(const [x,h] of [[57,36],[74,33],[87,16],[101,23],[118,11]])pillar(x,123,7,h)
 r(50,84,36,4,'#876b4e');r(49,82,38,2,'#edcf80')
 for(const x of [50,72,90,115])crown(x,121,14,8,linden)
 for(let x=202;x<390;x+=7){
  crown(x,102+n(23),10,12,farWood)
 }
 // A stepped, partially collapsed arch.
 function gate(x,ground){
  const a=ground-11
  for(let j=0;j<2;j++){
   const v=x+(j?18:-28)
   pillar(v,ground,11,11)
   pillar(v+11,ground,5,9)
  }
  for(let i=-30;i<=30;i++){
   const top=round(sqrt(max(0,900-i*i))),b=round(sqrt(max(0,324-i*i)))
   if(i>18&&i<22)continue
   r(x+i,a-top,1,top-b+1,'#514e40')
   r(x+i,a-top-2,1,top-b,i<-5?'#bd935f':'#886e4e')
   r(x+i,a-top-2,1,3,'#f6d084')
   r(x+i,a-b-3,1,2,'#d1ae6b')
  }
  for(let i=0;i<=14;i++){
   const a0=i*PI/14
   stroke([x+cos(a0)*19,a-3-sin(a0)*18,x+cos(a0)*30,a-3-sin(a0)*30],'#69523d')
  }
  poly([x-4,a-35,x+4,a-35,x+2,a-20,x-2,a-20],'#e6b768')
  r(x-4,a-35,9,2,'#fff09c')
  stroke([x,a-31,x+2,a-28,x,a-25,x-2,a-28,x,a-31],'#865836')
  for(const j of [-28,-21,8,16,26]){
   const y=a-round(sqrt(900-j*j))-3
   crown(x+j,y,6,3,linden);vine(x+j-1,y,7+n(23),hazel)
  }
 }
 for(let i=0;i<3;i++){
  r(228-i*5,88+i*4,157+i*10,6,'#776b44');r(228-i*5,88+i*4,157+i*10,2,'#e6c982')
 }
 pillar(229,89,9,18);pillar(247,89,10,28)
 pillar(264,89,8,24)
 gate(311,88);pillar(360,88,10,48);pillar(381,88,11,44)
 r(356,34,44,6,'#676144');r(354,33,47,2,'#e4c57d')
 for(const [x,y] of [[245,48],[269,64],[229,73],[372,35],[391,33]]){
  crown(x,y,9,4,hazel);vine(x,y+1,16,linden)
 }
 for(let x=217;x<389;x+=8)crown(x,90+n(7),9,4+n(4),linden)
 function ledge(a,b,top){
  for(let x=a;x<b;){
   const w=4+n(13),y=top+round(max(0,(a+24-x)*.62))+n(7)
   r(x,y,w,183-y,'#123939')
   r(x,y,w-2,45+n(31),pick(['#2a5251','#224553','#346156']))
   r(x,y,2+n(3),9+n(56),'#58806a')
   for(let j=0;j<8;j++){
    let t=y+n(48)
    r(x+n(w),t,1+n(3),3+n(9),'#122f3b86')
   }
   x+=w
  }
  for(let x=a;x<b;x+=5+n(9)){
   const y=top+max(0,(a+24-x)*.62)+n(5)
   crown(x,y,7+n(7),4+n(5),pick([linden,hazel]))
   vine(x+1,y,6+n(23),hazel)
   if(n(2))crown(x-2,y+14+n(33),6+n(7),4+n(4),hazel)
  }
 }
 ledge(-25,135,122);ledge(225,435,98)
 for(let x=0;x<W;x++){
  const y=171+round(4*cos(x/11))+n(3)
  r(x,y,1,10,'#346d5d')
 }
 for(let x=0;x<W;x+=8){
  if(x>151&&x<195)continue
  crown(x,171+n(5),9+n(5),6+n(7),x>125&&x<225?farWood:fern)
 }
 // Pool and reflections. The same bright line continues onto the wet stones.
 for(let j=0;j<33;j++){
  const y=175+j
  r(0,y,W,1,['#319898','#258e93','#187887','#17606d'][floor(j*.115)])
  c.globalAlpha=.33
  c.drawImage(sc,n(5),172-j,415,1,n(9),y,415,1)
  c.globalAlpha=1
  for(let l=0;l<22;l++)r(n(418),y,2+n(13),1,pick(['#70dcd077','#184d70ae','#4ab9b888']))
  for(let l=0;l<7;l++)r(156+n(42)-n(30),y,3+n(18),1,pick(['#fff8afcc','#d1eb86bb','#b7f1ca']))
 }
 for(const [x,cap,base,w,drift] of cataracts){
  for(let j=0;j<base-cap;j++){
   const dx=x+round(drift*j/(base-cap))
   r(dx-1,cap+j,w+2,1,'#408f96');r(dx,cap+j,w*.87,1,'#76d0cc')
   if(w>7)r(dx+2,cap+j,w*.37,1,'#d5fff0')
   r(dx,cap+j,1,1,'#fffde4')
   if(w>15){
    r(dx+4,cap+j,4,1,'#f3ffe9');r(dx+14,cap+j,5,1,'#53b4be')
    r(dx+21,cap+j,2,1,'#c3ffff')
   }
  }
  for(let j=0;j<w;j++){
   const u=x+n(w),v=n(14)
   r(u,cap,1,3+v,'#e1ffee')
   r(u+drift,base-4-n(15),1,5+n(8),'#bff6e052')
   r(x+n(w*2)-w*.5,base+1+n(8),2+n(8),1,'#9debd6')
  }
  r(x-1,cap-1,w+2,2,'#eeffe9')
  for(let j=0;j<w+6;j++){
   const dx=n(w+7)-4
   oval(x+dx+drift,base-n(4),3+n(4),1+n(4),pick(['#85dcd6','#c7f9e9','#f3ffec']))
  }
 }
 for(const [x,y] of [[50,166],[73,174],[124,151],[141,163],[216,153],[226,172],[237,167],[287,157],[361,143],[382,168]]){
  crown(x,y,10,7,fern);crown(x,y-2,9,4,hazel)
 }
 for(const [x,y,w] of [[254,97,6],[287,96,9],[342,96,6],[362,102,8],[376,107,8],[82,123,13],[115,124,9]]){
  crown(x,y,w,5,linden);vine(x,y,10+n(14),linden)
 }
 // Golden haze in the valley, shafts breaking through the boughs.
 const skyData=c.getImageData(0,0,W,208),buf=skyData.data
 for(let y=0,i=0;y<208;y++)for(let x=0;x<W;x++,i+=4){
  const center=(x-155)/88,dy=(y-103)/94,ray=x-(y-79)*.46
  const light=max(0,1-center*center-dy*dy)
  let v=(ray>67&&ray<85||ray>91&&ray<96||ray>111&&ray<144||ray>181&&ray<194||ray>278&&ray<297)?1:0
  const q=.30*light*light+.095*v
  buf[i]+=q*170
  buf[i+1]+=q*96
  buf[i+2]+=q*28
 }
 c.putImageData(skyData,0,0)

 // A leaning laurel frames the left edge. Exposed bark on its sunward side.
 poly([0,0,61,0,32,66,19,127,24,147,48,178,12,188,0,166],'#132732')
 poly([7,166,6,109,18,93,38,55,43,61,30,107,52,83,101,69,114,46,120,45,112,71,91,83,59,91,41,114,26,124,28,149,48,175,24,171],'#372f2c')
 stroke([44,177,23,146,21,126,31,111,51,89,64,85,83,81,92,77,111,69],'#765337',3)
 stroke([31,154,26,140,27,124,41,108,57,90,95,80,110,70],'#bea04b',2)
 stroke([70,84,83,81,96,69,100,56],'#443e2c',3)
 stroke([54,83,51,70,60,52,80,32,104,22],'#22342e',5)
 stroke([39,103,72,88,112,82,128,65,154,65],'#56462d',2)
 for(let j=0;j<15;j++){
  const x=6+n(18)
  stroke([x,167,x-5,150,x-6,126,x+5,104,x+11,99],pick(['#142e2c','#282829','#5d4934']))
 }
 for(const [x,y,s] of [[15,51,1],[35,59,1],[67,52,1],[84,39,1],[104,31,1],[140,20,1],[121,44,1],[82,69,1],[110,65,1],[127,62,1],[381,60,-1],[408,90,-1],[391,22,-1],[365,23,-1],[341,14,-1]]){
  const color=x>85&&x<345?linden:hazel
  for(let j=0;j<7;j++)crown(x+n(36)-18,y-n(18),11+n(14),7+n(9),j<4?fern:color)
  vine(x,y,9+n(23),hazel)
 }
 for(let j=0;j<50;j++){
  const x=n(162),y=49-x*.45-n(37)
  crown(x,y,10+n(22),10+n(12),pick([fern,willow]))
  if(j%2)crown(420-x*.7,y,13+n(19),10+n(14),willow)
 }
 for(let i=0;i<12;i++){
  const x=37+n(101),y=x>93?66:78
  vine(x,y-6,n(38),hazel)
  crown(x,y-9,9+n(11),5+n(4),n(3)?hazel:linden)
 }
 for(let j=0;j<5;j++)crown(15+j*6,117-j*6,9,6,linden)
 for(const [x,y] of [[42,166],[39,142],[15,155],[27,170],[60,180],[404,131],[392,172],[411,112],[377,180],[6,184]]){
  crown(x,y,20,12,fern);crown(x,y-4,14,6,hazel)
  for(let j=0;j<5;j++)flower(x+n(18)-9,y-n(7)-4,n(3)===1)
 }
 return sc
}

// Reuse a bank of small noise fields for the limestone, moss and shifting shade.
function field(seed){
 const n=laurelSeed(seed),values=Float32Array.from({length:65536},()=>n(65536)/32768-1)
 return (x,y)=>{
  const a=floor(x),b=floor(y),i=(a+b*229)&65535,s=x-a,t=y-b
  const u=s*s*(3-2*s),v=t*t*(3-2*t)
  return (values[i]*(1-u)+values[(i+1)&65535]*u)*(1-v)+(values[(i+229)&65535]*(1-u)+values[(i+230)&65535]*u)*v
 }
}
function terrace(c){
 const {n,r,pick,stroke,crown,oval,flower,vine}=brush(c,7574)
 const water=['#134353','#125764','#217278','#2e8580','#318e80','#60b6a3']
 r(0,topY,W,H-topY,'#07151c')
 for(let i=topY;i<btm+17;i++){
  const p=i-topY
  r(0,i,W,1,water[max(0,3-floor(p/25))])
  for(let dir of [-1,1]){
   const bx=dir<0?0:W-62
   for(let j=0;j<6;j++)r(bx+n(61),i,1+n(10),1,water[min(5,n(4)+max(0,2-floor(p/36)))])
  }
 }
 // The deck projects over the pool. A row of deep supporting blocks shows below it.
 for(let j=0;j<7;j++){
  const [x,y]=pt(j,7)
  r(x,btm,58,19,'#1d2a28')
  r(x+1,btm+1,56,12,'#405349')
  r(x+1,btm+1,56,4,'#77825f')
  r(x+1,btm+5,57,2,'#20362c')
  r(x+1,btm+8,4,6,'#667654')
  for(let i=0;i<32;i++)r(x+n(53),btm+2+n(10),1+n(6),n(2)+1,pick(['#1a292d57','#abaf7a47']))
 }
 const values=field(2632)
 const stone=['#244847','#32564d','#3e675d','#507770','#63867a','#799380','#899d80','#99a580','#acb07d','#bcb880','#cbc385','#dace8e','#e5d897','#f0dfa0','#faeaa8','#fff1b6']
 const grass=['#102e32','#173a34','#1e4936','#295b36','#356b35','#427633','#538832','#6a962f','#81a434','#9ab638','#a8c33f','#b6cc49','#c8d958','#d7df71','#e7eb83','#fff39f']
 const colors=[stone,grass].map(p=>p.map(hex=>[1,3,5].map(j=>parseInt(hex.slice(j,j+2),16))))
 const wear=Float32Array.from({length:49},()=>n(16)/11-.68)
 const img=c.getImageData(0,topY,W,rows),a=img.data
 const mossMap=new Uint8Array(W*rows),litMap=new Uint8Array(W*rows)
 for(let j=0;j<7;j++){
  const y0=round(pt(0,j)[1]),y1=round(pt(0,j+1)[1])
  for(let y=y0;y<y1;y++){
   const v=y-topY,f=j+(y-y0)/(y1-y0)
   for(let i=0;i<7;i++){
    const x0=round(pt(i,f)[0]),x1=round(pt(i+1,f)[0])
    const tile=i+j*7
    for(let x=x0;x<x1;x++){
     const u=x-x0,b=x1-x-1,d=y-y0,e=y1-y-1,edge=min(min(u,b),min(d,e))
     const index=v*W+x,k=4*index
     const grain=values(x/6,v/2.4)*.6+values(x/2,v)*.28+values(x/19,v/12)*.82
     const broad=values(x/41,v/36)
     const vein=values(x/11,v/8)
     const t=x-.45*v
     // Light from the left-hand opening in the trees moves down the terrace.
     const penumbra=1.35*values(t/37,v/27)+.61*values(x/15,v/8)+.41*values(x/6,v/3)
     const branch=t+vein*2.1+grain*1.3
     const beam=(branch>47&&branch<61||branch>95&&branch<179||branch>193&&branch<203||branch>238&&branch<273)?.95:0
     const open=max(0,1-abs(t-151)/177)+beam+(1-v/rows)*.52
     const shade=penumbra+open-abs(x-201)/203
     const light=shade>1.14?4.8:shade>.58?3.6:shade>.26?2.6:shade>-.12?1.1:shade>-.57?0:-1.2
     const border=min(x-pt(0,f)[0],pt(7,f)[0]-x,v*.85,(rows-v)*.8)
     const creep=2.3*broad+vein+grain*.8+max(0,1-edge/10)*1.64+max(0,1-border/58)*2.65
     const moss=creep>3.01||border<2
     let level=5.22+wear[tile]+light+grain*.85+vein*.53+(1-v/rows)*1.1
     if(shade>1.55)level+=1
     if(moss){
      level+=broad*2+grain*2-.5
      if(creep<3.5)level-=1
      mossMap[index]=1
     }
     // Keep a narrow occlusion seam at every edge, even where the moss grows.
     if(!e||!u||d+u<3||e+b<2)level=0
     else if(!b||e===1)level-=3.5
     else if(!d)level+=3.8
     else if(d===1||u===1)level+=1.85
     else if(edge<4&&grain<-.45)level-=1.35
     const tone=max(0,min(15,round(level)))
     const rgb=colors[Number(moss)][tone]
     litMap[index]=tone
     a[k]=rgb[0];a[k+1]=rgb[1];a[k+2]=rgb[2];a[k+3]=255
    }
   }
  }
 }
 c.putImageData(img,0,topY)
 for(let k of cells){
  const [x,y]=pt(X(k),Y(k)),[x1,y1]=pt(X(k)+1,Y(k)+1)
  const w=round(x1-x)-4,h=round(y1-y)
  // Flakes at the corners, thin broken strata and worn fissures.
  for(let i=0;i<13;i++){
   const px=x+3+n(w-7),py=y+3+n(h-6)
   const len=1+n(6)
   r(px,py,len,1,pick(['#fdf7c439','#29343330','#2b33332a']))
   if(!n(3))r(px-1,py+1,len-1,1,'#fbf5b433')
  }
  for(let i=0;i<3;i++){
   const px=x+n(w-8)+4,l=3+n(7)
   r(px,y+1,l,1,'#ffefab84')
   r(x+n(w-6)+2,y1-2,2+n(4),2,'#1a302f61')
  }
  if(n(3))continue
  let xx=x+6+n(w-12),yy=y+1,dir=n(2)?1:-1
  for(let j=0;j<h*.4;j++){
   const l=n(6)?1:3
   r(xx,yy,l,1,'#1c332f85');r(xx+l,yy,1,1,'#f2f3ae85')
   xx+=n(3)-1+(l-1)*dir;yy++
   if(j===6)dir*=-1
  }
 }
 for(let j=0;j<8500;j++){
  let x=n(W),z=n(rows),idx=z*W+x
  if(!mossMap[idx])continue
  const base=litMap[idx],y=topY+z
  if(!base)continue
  const height=n(4)+1
  r(x-1,y,2+n(4),1,grass[max(0,base-3)])
  if(j%4){
   r(x,y-height,1,height,grass[min(15,base+1)])
   r(x+1,y-height,1,1,grass[min(15,base+3)])
   if(n(3))r(x+2,y-height+1,1,height-1,grass[min(15,base+2)])
  }
  if(!n(26)&&base>6&&(z<21||z>rows-21||x<49||x>380))flower(x,y,n(3))
 }
 // Low grass and wildflowers frame the playable area without covering any square.
 for(const sign of [1,-1]){
  for(let t=0;t<3;t++){
   for(let j=-25;j<rows+10;j+=3+n(11)){
    const edge=pt(0,min(7,max(0,j/rows*7)))[0]
    const x=sign===1?0:419
    const w=6+n(9)
    let offset=edge-14-t*7-n(8)
    if(j>12&&j<112&&t===0)offset-=9
    const xx=x+sign*offset,y=topY+j
    crown(xx,y,w,4+n(7),[hazel,fern,willow][t])
    if(!n(3)&&t<2)for(let f=0;f<6;f++)flower(xx+n(13)-6,y-3-n(5),n(2))
   }
  }
 }
 for(let j=0;j<4;j++){
  for(let x=-8;x<W+15;x+=4+n(16)){
   const y=btm+round(14+9*j+5*sin(x*.053)+9*sin(x*.012))-n(5)
   const col=[fern,willow,['#0a1a23','#0f2928','#163831','#2a4930'],['#07151c','#0a1e23','#0d2825','#17372a']][j]
   crown(x,y,8+n(13),4+n(7),col)
   if(!j){
    if(n(3))vine(x+3,y-7,6+n(16),fern)
    if(n(3)===0)for(let u=0;u<6;u++)flower(x+n(20)-9,y-6-n(5),n(2))
   }
  }
 }
 for(let j=0;j<60;j++)r(0,btm+12+j,W,1,'rgba(7,15,23,'+j/64+')')
}

// Prepared once per layout. The two branch silhouettes sway independently.
function shadeLayer(seed,mirror){
 const layer=makeCanvas(W+30,rows+28),c=layer.getContext('2d')
 const {n,r,poly,stroke}=brush(c,seed)
 const ink='#122f37'
 function castLeaf(x,y,size,d){
  poly([x,y,x+d*size*.3,y-2,x+d*size,y-3,x+d*size*.7,y,x+d*size*.37,y+2],ink)
 }
 for(let j=0;j<13;j++){
  const end=n(100)+42,base=n(rows+38)-36
  const mapX=x=>mirror?W+18-x:x+2
  let tx=mapX(-12),ty=base
  for(let k=0;k<7;k++){
   const x=mapX(k*end/6),y=base+k*7+n(11)
   stroke([tx,ty,x,y],ink,max(1,4-floor(k*.6)))
   tx=x;ty=y
   for(let a=0;a<7;a++){
    const u=x+n(39)-19,v=y+n(19)-10
    const d=n(2)?-1:1
    for(let b=0;b<4;b++)castLeaf(u+n(19)-9,v+n(8)-4,4+n(11),d)
   }
  }
 }
 return layer
}

btm=450;topY=round(btm*.355);rows=btm-topY;horizon=round(topY*175/208)
function prepareFalls(breeze){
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

export function buildFalls(){
 const c=makeCanvas(W,H).getContext('2d')
 c.imageSmoothingEnabled=false
 c.drawImage(paintVale(),0,0,W,topY)
 terrace(c)
 const breeze=makeCanvas(W,H).getContext('2d')
 breeze.imageSmoothingEnabled=false
 const paint=prepareFalls(breeze)
 return (ctx,seconds)=>{
   ctx.drawImage(c.canvas,0,0)
   breeze.clearRect(0,0,W,H)
   paint(seconds)
   ctx.drawImage(breeze.canvas,0,0)
 }
}
export {pt}
