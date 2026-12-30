// Working presentation tiers, independent of card cost and stats.
const tiers={
 Common:{time:620,radius:19,flash:.48,halo:2},
 Rare:{time:830,radius:22,flash:.74,halo:3},
 Legendary:{time:1160,radius:26,flash:1.35,halo:5},
 Mythic:{time:1660,radius:28,flash:0,halo:0}
}
const entrances={
 david:['Common','Sling stone',slingEntry],
 blackbeard:['Common','Gunpowder',powderEntry],
 athena:['Legendary','Olive wreath',aegisEntry],
 hercules:['Legendary','Earthshaker',lionEntry],
 zeus:['Mythic','Thunderbolt',stormEntry]
}
function entranceInfo(id){
 const [tier,title,draw]=entrances[baseId(id)]||['Common',cards[id][5],(x,y,t,h,info,k)=>summonFX(k,t,id.startsWith('r-')?amber:gold)]
 return {tier,title,draw,...tiers[tier],duration:tiers[tier].time}
}
const phaseAt=(t,start,end)=>sat((t-start)/(end-start))
const pulseAt=(t,start,end)=>sin(PI*phaseAt(t,start,end))
function ringArc(x,y,rx,ry,a,b,col){
 const steps=max(1,Math.ceil(abs(a-b)*rx*1.5))
 for(let i=0;i<=steps;i++){
  const p=mix(a,b,i/steps)
  pix(air,x+cos(p)*rx,y+sin(p)*ry,col)
 }
}
function rock(x,y,r,shade,lit){
 for(let j=-r;j<=r;j++){
  const w=max(0,round(sqrt(r*r-j*j)*1.05))
  pix(air,x-w,y+j,shade,w*2+1,1)
  if(j<=0)pix(air,x-w,y+j,lit,max(1,w+1),1)
 }
}
function slingEntry(x,y,t,h,p){
 // A single stone circles the sling and skims across the ground.
 const arc=u=>[x-2+17*cos(u*PI*1.55+PI*.56),y-h*.84+6*sin(u*PI*1.55+PI*.56)]
 const f=phaseAt(t,0,.6)
 const [a,b]=arc(f)
 air.save()
 air.globalAlpha=sat((.8-t)*5)
 for(let i=0;i<18;i++){
  const u=f-i*.018
  if(u<=0)break
  const [ax,ay]=arc(u),[bx,by]=arc(max(0,u-.018))
  line(air,ax,ay,bx,by,i<5?'#fff7c5':i<11?'#f3bd5c':'#da92548c')
 }
 rock(a,b,2,'#58433b','#ffdf9b')
 pix(air,a,b-1,'#fff9eb')
 air.restore()
 const dustTime=phaseAt(t,.24,.96)
 air.save()
 air.globalAlpha=sin(dustTime*PI)
 ringArc(x,y,10+9*dustTime,4,.04,PI-.04,'#e9b36e')
 for(let j=0;j<7;j++){
  const sign=j%2?1:-1
  let px=x+sign*(7+(9+j)*sqrt(dustTime)),py=y-(3+j%4)*sin(dustTime*PI)
  pix(air,px,py,j%3?'#ffde96':'#ac7649',2,1)
 }
 air.restore()
}
function powderEntry(x,y,t,h,p){
 // A short plume of pistol smoke, lit from within by the fuse.
 const z=x+h*.43,v=y-h*.78
 const flare=pulseAt(t,.16,.5)
 if(flare>.01){
  light(air,z,v,22*flare+2,'#ff8a2bcd')
  for(let i=-2;i<=2;i++){
   let dx=(14-abs(i)*3)*flare,dy=i*3*flare
   line(air,z,v,z+dx,v+dy-3,'#fca147',2)
   line(air,z,v,z+dx*.67,v+dy-2,'#fff6b3')
  }
 }
 const burn=phaseAt(t,.28,.99)
 air.save()
 air.globalAlpha=sin(PI*burn)*.88
 for(let j=0;j<5;j++){
  const u=burn*(7+j*1.6),px=z+u+sin(j*39)*4,py=v-1.1*u+j*.8
  const r=round((1.4+j*.55)+1.7*burn)
  rock(px,py,r,'#786364','#c8aba1')
  pix(air,px-1,py-r,'#fce0bf',2,1)
 }
 for(let j=0;j<7;j++){
  const fall=burn*burn*13,px=z+(5+j*2.8)*burn,py=v-2+sin(j*5)*burn*12+fall
  pix(air,px,py,j%2?'#ffb454':'#ffe1a9',2,1)
 }
 air.restore()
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
function lionEntry(x,y,t,h,p){
 // The landing throws stone chips along short ballistic arcs.
 const fall=phaseAt(t,.02,.32),r=phaseAt(t,.32,.98)
 if(fall<1){
  air.save();air.globalAlpha=sin(fall*PI)
  for(let i=-3;i<=3;i++){
   const px=x+i*6,py=y-42+fall*24-abs(i)*2
   const height=8+round(10*abs(sin(i*7)))
   pix(air,px,py-height,'#ee8234',2,height)
   pix(air,px,py-height*.64,'#fff5a6',1,round(height*.7))
  }
  air.restore()
  return
 }
 air.save()
 const energy=1-r
 air.globalAlpha=sat(energy*2)
 light(air,x,y-5,34,'#ff9026a8')
 for(let i=0;i<9;i++){
  const angle=i*PI*2/9,dist=(22+9*abs(sin(i*21)))*sat(r*5)
  let ax=x+cos(angle)*7,ay=y+sin(angle)*2
  for(let j=1;j<=4;j++){
   const b=angle+sin(j*3+i)*.33
   let bx=x+cos(b)*dist*j/4,by=y+sin(b)*dist*.32*j/4
   line(air,ax,ay+1,bx,by+1,'#502026',2)
   line(air,ax,ay,bx,by,j<3?'#ffe597':'#f48635')
   ax=bx;ay=by
  }
 }
 const front=phaseAt(r,0,.77)
 air.globalAlpha=1-front
 for(let i=0;i<2;i++)ringArc(x,y,12+front*29-i*4,4+front*8-i*2,0,PI*2,i?'#f37b2b':'#fff2bc')
 for(let j=0;j<18;j++){
  const dir=j%2?1:-1,s=sat(r*(1+j%4*.16))
  const ax=x+dir*(6+s*(16+abs(sin(j*22))*17)),ay=y-(11+abs(sin(j*43))*16)*4*s*(1-s)+cos(j*19)*3
  if(s>=1)continue
  air.globalAlpha=sat((1-s)*3)
  if(j%3===0)rock(ax,ay,2+(j%2),'#442134','#cc8049')
  else pix(air,ax,ay,j%2?'#ffbe58':'#fff4ab',2,2)
 }
 air.restore()
}
function drawEntrance(id,k,t,el,playback=false){
 const sprite=el.querySelector('.sprite')
 if(playEdition)el.classList.toggle('entering',t<1)
 const p=entranceInfo(id),[x,y]=foot(k),h=Number.parseInt(el.style.height)
 id=baseId(id)
 const mythic=p.tier==='Mythic',heavy=id==='hercules'
 if(t>=1||abridge.matches){
  if(mythic)clearWeather()
  el.style.opacity='';sprite.style.filter='';sprite.style.bottom='';sprite.style.opacity=''
  el.querySelector('i').style.opacity=''
  return
 }
 const flash=pulseAt(t,mythic?.37:heavy?.26:.13,mythic?.82:.64)
 el.style.opacity=playback?sat(t*4.1):.74+.26*sat(t*3)
 if(!mythic)sprite.style.filter='brightness('+(1+p.flash*flash)+') drop-shadow(0 0 '+round(flash*p.halo)+'px '+(id==='athena'?'#c1ffde':'#fff3c3')+')'
 let rise=0
 if(heavy)rise=17*(1-phaseAt(t,.02,.32)**2)-2*pulseAt(t,.32,.45)
 else if(id==='athena'||mythic)rise=5*(1-phaseAt(t,mythic?.38:.22,.67))
 else if(id==='blackbeard')rise=2*pulseAt(t,.17,.38)
 sprite.style.bottom=round(rise)+'px'
 // Keep Zeus translucent until the bolt hits. The occupied tile counts from release.
 if(mythic){
  sprite.style.opacity=t<.39?.7-.35*phaseAt(t,.05,.36):.35+.65*phaseAt(t,.39,.51)
  sprite.style.filter=t>=.39&&t<.52?'brightness(1.22) drop-shadow(1px 0 #ffdd8b) drop-shadow(-1px 0 #f9cd7a)':'none'
 }
 if(heavy)el.querySelector('i').style.opacity=phaseAt(t,.32,.42)
 air.save()
 if(!mythic){
  air.globalAlpha=sat((1-t)*3)
  const r=p.radius*(.62+.38*phaseAt(t,0,.29))
  ringArc(x,y,r,r*.235,0,PI*2,t<.22?'#fff3c0':'#ffc673')
  air.globalAlpha=1
 }
 p.draw(x,y,t,h,p,k)
 air.restore()
}
let entrance=null
function finishEntrance(){
 if(!entrance)return
 const s=entrance
 entrance=null
 cancelAnimationFrame(s.frame)
 s.carry?.layer?.remove()
 if(s.id==='zeus')clearWeather()
 air.clearRect(0,0,W,H)
 $('cover').style.opacity=0
 s.el.style.opacity=''
 if(playEdition)s.el.classList.remove('entering')
 const sprite=s.el.querySelector('.sprite')
 sprite.style.filter='';sprite.style.bottom='';sprite.style.opacity=''
 s.el.querySelector('i').style.opacity=''
 if(s.id==='zeus'&&s.el.querySelector('.stormIdle'))s.el.classList.add('resting')
 delete preview.dataset.summoning
 s.carry?.finish?.()
}
function beginEntrance(id,k,carry=null){
 finishEntrance()
 const el=$('u-'+id),info=entranceInfo(id)
 const s=entrance={id,k,el,carry,frame:null}
 const startTime=performance.now()
 if(abridge.matches){finishEntrance();return}
 el.classList.remove('resting')
 function tick(now){
  if(entrance!==s)return
  const elapsed=max(0,now-startTime),t=sat(elapsed/info.duration)
  if(t>=1||abridge.matches){finishEntrance();return}
  air.clearRect(0,0,W,H)
  // The actor is already in the lineup. Collapse any leftover portrait into the tile.
  if(carry?.layer?.isConnected){
   const z=sat(elapsed/145)
   if(z>=1||carry.fraction>=1)carry.layer.remove()
   else{
    const [x,y]=foot(k)
    const bite=mix(max(.32,carry.fraction),1,z)
    crumble(carry,x,y-27,bite,.66-.33*z)
   }
  }
  preview.dataset.summoning=t<.26?'circle':id==='zeus'&&t<.64?'lightning':'arrival'
  drawEntrance(id,k,t,el)
  s.frame=requestAnimationFrame(tick)
 }
 tick(startTime)
}
