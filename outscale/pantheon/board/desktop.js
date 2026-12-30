// Continue the scenery out past both goals. These banks share the field's
// pixel grid and horizon, but never enter the board or the effect layers.
function paintPanorama(h){
 const vista=$('vista'),left=184,right=460
 vista.width=left+W+right;vista.height=h
 vista.style.left=-left+'px'
 const c=vista.getContext('2d')
 c.imageSmoothingEnabled=false
 c.translate(left,0)
 const water=round(topY*(valley?175/208:125/147))
 for(const dir of [-1,1]){
  c.save()
  c.translate(dir<0?0:W,0)
  c.scale(dir,1)
  const w=dir<0?left:right,pen=brush(c,2861+dir)
  if(valley)woodland(pen,w,h,water)
  else ramparts(pen,w,h,water)
  if(dir>0){
   // The command fighter stands on a rise above the water. Keep the stone
   // lip in line with the feet as the portrait scales with the viewport.
   overlook(pen,round(h*.27))
   const shadow=c.createLinearGradient(0,0,0,h)
   shadow.addColorStop(0,'#09091028')
   shadow.addColorStop(.23,'#09091045')
   shadow.addColorStop(.27,'#09091000')
   shadow.addColorStop(.32,'#09091080')
   shadow.addColorStop(.53,'#090910ac')
   shadow.addColorStop(1,'#0909108c')
   c.fillStyle=shadow;c.fillRect(0,0,w,h)
  }
  const shade=c.createLinearGradient(0,0,w,0)
  shade.addColorStop(0,'#09091100')
  shade.addColorStop(.68,'#09091118')
  shade.addColorStop(1,valley?'#070c13':'#09080d')
  c.fillStyle=shade;c.fillRect(0,0,w,h)
  c.restore()
 }
 c.drawImage(canvas,0,0)
 // Branches and broken masonry break up the seam along the shore.
 for(const side of [0,W]){
  const {r,n,pick,crown,vine}=brush(c,600+side)
  if(valley){
   for(let y=0;y<h;y+=6+n(7)){
    const w=y<topY?14:round(12-9*(y-topY)/rows)
    crown(side,y,w,8,n(3)?willow:fern)
    if(y<topY&&!n(3))vine(side+n(w),y,12+n(18),willow)
   }
  }else{
   for(let y=0;y<h;y+=2){
    const w=y<water?8:max(1,round(7-6*(y-water)/rows))
    r(side-n(w),y,2+n(w),2,pick(y<water?['#16101d','#191320']:['#110d19','#191321','#261722','#361e24']))
   }
  }
 }
}

// A second stretch of lake between the ruined battlements, lit from the west.
function ramparts({n,pick,r,poly},w,h,water){
 const sky=['#130e19','#211424','#392134','#562d3b','#824044','#ac5546','#d87553']
 r(0,0,w,h,'#0f0c17')
 for(let y=0;y<water;y++){
  const k=min(6,floor(8*y/water))
  r(0,y,w,1,sky[k])
  for(let j=0;j<6;j++)r(n(w),y,6+n(35),1,sky[min(6,max(0,k+n(3)-1))])
 }
 // Distant roofs, then the nearer towers with bright slit windows.
 for(let tier=0;tier<2;tier++){
  const wall=tier?'#40202c':'#893d40',roof=tier?'#311c2a':'#70323a'
  for(let x=0;x<w;x+=6+n(10)){
   const y=water-4-n(tier?18:30),span=4+n(8),peak=y-4-n(12)
   r(x,y,span,water-y,wall)
   poly([x-1,y,x+span*.5,peak,x+span+1,y],roof)
   if(n(2))r(x+floor(span/2),peak-4,1,5,roof)
   for(let j=y+2;j<water;j+=4)if(!n(3))r(x+1,j,1,2,'#f58c52')
  }
 }
 for(let x=28;x<w;x+=57+n(48)){
  const y=water-21-n(31)
  r(x,y,14,water-y,'#271725');r(x-2,y,18,5,'#21131e')
  for(let i=-2;i<15;i+=5)r(x+i,y-4,3,5,'#21131e')
  for(let j=y+9;j<water-4;j+=9){
   r(x,j,1,6,'#824036')
   if(n(3))r(x+4,j,2,4,'#c36438')
  }
 }
 for(let y=water;y<water+43;y++){
  r(0,y,w,1,y<water+10?'#612e34':'#351c28')
  for(let j=0;j<20;j++)r(n(w),y,1+n(17),1,pick(['#241626','#43202d','#98483d','#e08a553d']))
 }
 // Rough stones recede into shadow behind the orders.
 for(let y=water+28;y<h;y+=4){
  const lit=y<water+58
  for(let x=-4;x<w;x+=6+n(12)){
   const z=y+n(5),size=5+n(12)
   r(x,z,size,4,pick(['#14101e','#191321','#201624','#261924']))
   if(n(2))r(x,z,1+n(size),1,lit?'#71382e':'#321d26')
  }
 }
 for(const x of [-32,301]){
  const top=water-70
  // Sloping breach in the silhouetted arch.
  poly([x,0,x+119,0,x+105,13,x+82,17,x+57,31,x+46,55,x+46,water+38,x,water+38],'#17101d')
  for(let i=0;i<9;i++)r(x+44+i*6,43-i*4,7,4,'#17101d')
  if(x>0){
   poly([x-75,0,x,0,x,58,x-9,36,x-29,18,x-58,12],'#17101d')
   for(let j=0;j<9;j++)r(x-6-j*5,39-j*4,7,5,'#17101d')
  }
  for(let y=top;y<water+36;y+=7){
   const lip=x+46+n(4)
   r(x,y,lip-x,6,pick(['#19121e','#211521','#1d1421']))
   r(lip-1,y,1,5,'#553033')
   if(x>0){
    const edge=x-1-n(4)
    r(edge,y,7,6,'#211521')
    r(edge,y,1,4,'#533038')
   }
  }
 }
 for(let j=0;j<105;j++){
  const x=n(w),y=water+n(h-water)
  if(x<65||x>228||y<water+60)r(x,y,1,1+n(2),pick(['#f5af62','#bb5c37','#653137']))
 }
}

function woodland({n,pick,r,crown,vine,flower,poly},w,h,water){
 const deep=['#091820','#0b2329','#123432','#20503c']
 r(0,0,w,h,'#081520')
 r(0,0,w,water,'#4c9696')
 for(let x=0;x<w;x+=8)crown(x,water-34-n(24),19,24,farWood)
 for(let x=0;x<w;x+=9){
  const y=water-20-n(17)
  r(x,y,13,water-y,'#1a4546')
  crown(x,y,13,9,hazel)
 }
 for(let y=water;y<water+55;y++){
  r(0,y,w,1,y<water+24?'#174948':'#113436')
  for(let j=0;j<19;j++)r(n(w),y,2+n(17),1,pick(['#217278','#4d9983','#164039']))
 }
 for(let x=0;x<w;x+=17+n(28)){
  const y=water-27-n(16)
  for(let j=0;j<10;j++){
   const u=x+n(10)
   r(u,y,1,water-y,pick(['#67bcb2','#469995','#a6ded1']))
   r(u-3,water+n(7),3+n(9),1,'#96d6bb')
  }
  crown(x,y-3,16,6,fern)
 }
 for(let x=0;x<w;x+=5){
  crown(x,water+38+n(14),15,8,n(2)?fern:willow)
  if(!n(3))flower(x,water+33+n(7),!n(2))
 }
 // The near trunks frame a clearing behind the active fighter.
 for(const x of [0,51,259,344]){
  poly([x-5,0,x+39,0,x+21,water*.55,x+28,water+16,x+57,water+66,x-13,water+62,x+7,water*.65],'#0b2026')
  for(let i=0;i<12;i++)r(x+n(18),water*.55+n(32),1+n(3),n(47),'#132a2a')
  for(let j=0;j<10;j++)crown(x+n(33),water+45+n(34),15,11,willow)
 }
 for(let x=0;x<w;x+=7){
  const y=11+n(32)+28*cos(x*.019)
  crown(x,y,23,25,pick([willow,fern]))
  if(!n(3))vine(x,y+17,14+n(40),fern)
  crown(x,2,24,21,deep)
 }
 for(let y=water+55;y<h+15;y+=11){
  for(let x=0;x<w;x+=11+n(10)){
   const edge=x<18+15*sin(y*.035)||x>256+23*sin(y*.04)||y>=h-17+10*cos(x*.056)
   if(edge||n(4)===0)crown(x,y+n(9),16,9,edge?willow:deep)
   if(edge&&!n(4))flower(x,y,n(2))
  }
 }
}

// Ragged outcrop with a lit upper edge, a shaded face and tufts of grass.
// The command column is centred 141 field pixels past the last file.
function overlook({n,r,pick,crown,vine,flower},y){
 const face=valley?['#14242a','#192d30','#1b3837','#345041']:['#21131b','#2b1922','#3c2126','#4b2728']
 const rim=valley?['#5f803b','#95aa42','#ccca65']:['#8c4430','#b46740','#f3a354']
 for(let x=0;x<280;x+=4+n(7)){
  const d=abs(x-141),fall=max(0,d-44),lip=y+round(fall*(.66+.1*sin(x*.097)))+n(3)-4
  const w=8+n(10),h=15+n(37)
  r(x,lip,w,h,face[1]);r(x,lip,3,h,face[2])
  r(x,lip,w,5,face[3]);r(x,lip,w,1,rim[0])
  for(let j=0;j<6;j++)r(x+n(w),lip+6+n(h-6),1+n(5),1+n(6),pick(face))
  for(let j=0;j<4;j++){
   const u=x+n(w)
   r(u,lip-1,1+n(4),1,pick(rim))
   r(u,lip-n(5),1,3,rim[0])
  }
  if(valley&&d>38){
   crown(x,lip+1,7,4,n(2)?fern:hazel)
   if(!n(3))flower(x,lip-3,n(2))
   vine(x+2,lip,7+n(21),fern)
  }
 }
}
