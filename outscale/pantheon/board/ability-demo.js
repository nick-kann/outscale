// The ability and arena readers share the same stage, portraits and health bars.
let headstone
function exampleStage(c){
 function tile(x,y,w,tint){
  pix(c,x-w+2,y-5,'#161525',2*w-3,14)
  pix(c,x-w+1,y-4,'#655166',2*w-1,10)
  pix(c,x-w,y-2,'#403649',2*w+1,7)
  pix(c,x-w+2,y-4,'#504052',2*w-3,3)
  pix(c,x-w+3,y+6,'#392c3e',2*w-5,2)
  pix(c,x-w+2,y+5,tint||'#866675',2*w-3)
  if(tint){
   pix(c,x-w+1,y+3,tint,2,3);pix(c,x+w-2,y+3,tint,2,3)
   pix(c,x-w+3,y-4,tint,2*w-5)
  }
 }
 function bitmap(img,x,y,flip,size,opacity=1){
  if(!img.naturalWidth||opacity<=0)return
  c.save();c.globalAlpha=opacity
  c.translate(x,y);c.scale(flip?-1:1,1)
  c.drawImage(img,-size/2,-round(size*1.125),size,round(size*1.125))
  c.restore()
 }
 function health(x,y,full,hp,foe,barY=max(18,y-44)){
  const step=full>5?5:6,left=x-floor(step*full/2)
  pix(c,left-1,barY-1,'#100d18',step*full+1,6)
  for(let i=0;i<full;i++){
   pix(c,left+i*step,barY,i<hp?foe?'#da623a':'#368bc8':'#463646',step-1,4)
   if(i<hp)pix(c,left+i*step,barY,foe?'#ffbf75':'#9df5ff',step-1,2)
  }
  return barY
 }
 // Ra, Anubis and Hades share one carved stone. Rasterize it only on first use.
 function grave(ctx,x,y,id,remaining){
  if(!headstone){
   const stone={
    '#':'#171323',o:'#353044',s:'#605c75',m:'#918da1',v:'#c7c3c6',w:'#fff1d1',
    a:'#9d5731',g:'#e7a34a',y:'#ffe088',h:'#244340',t:'#548e69',l:'#afcc78'
   }
   const rows=[
    '..........#########..........',
    '........##wwwwvvvmm##........',
    '.......#wwvmmmmmmsmmso#......',
    '......#wvmmssssssossmso#.....',
    '.....#wvmsovvvvvvmosmmso#....',
    '.....#vmosvmmmmmmvmsosso#....',
    '....#wmsvmmmmo#ommmmmsso#....',
    '....#vmsmmms#aya#msmmsso#....',
    '....#vmsmmsso#yg#ossmsso#....',
    '....#vmsmmss#yga#sssmsso#....',
    '....#vmsmo##oygaoo#omsso#....',
    '....#vms#ayyywwygyga#sso#....',
    '....#vmsmoaagyggaaaomsso#....',
    '....#vmsmssooygaooosmsso#....',
    '....#vmsmsss#yga#sssmsso#....',
    '....#vssmsss#yga#sssmsso#....',
    '....#momsoss#gga#ssomsoo#....',
    '....#vmsmsos#gga#sosmsso#....',
    '....#vmsmsss#aga#sssmsso#....',
    '....#vmsmssso#a#osssmsso#....',
    '.l..#vmsosssssossssossso#....',
    '..t.#wvvvmmmsmmmmmmmsmsso#...',
    '..hhttmsssssosssssssssooo#...',
    '.ltthooooooooooooooooooooo#..',
    '..#hhvvlmmmmmmmmssmmmssmso#.t',
    '.#vmhttsossmssssssssoosssoht.',
    '.#mhshhossssssoooooossssohhl.',
    '..#########################..'
   ]
   headstone=makeCanvas(rows[0].length,rows.length)
   const g=headstone.getContext('2d')
   rows.forEach((row,j)=>{
    for(let i=0;i<row.length;i++)if(stone[row[i]])pix(g,i,j,stone[row[i]])
   })
  }
  pix(ctx,x-16,y-1,'#160f1fbf',33,3)
  ctx.drawImage(headstone,x-14,y-27)
  if(remaining<.42){
   const tint=id==='hades'?'#ccadff':'#ffdf89'
   const rise=1-remaining/.42
   light(ctx,x,y-16,round(5+rise*18),tint+'80')
   dust(ctx,x,y-16,tint)
   for(const d of [-1,1])dust(ctx,x+d*9,y-13-round(15*rise),tint)
  }
 }
 return {tile,bitmap,health,grave}
}

// Pocket-sized examples in the ability reader. Only the caster needs an
// animation sheet. Training partners use the same small bitmaps as the board.
const abilityDemo=(()=>{
 const c=$('abilityDemo').getContext('2d')
 const {tile,bitmap,health,grave}=exampleStage(c)
 // Compose full pixels before fitting the wall onto the smaller stage.
 const wall=makeCanvas(48,44).getContext('2d')
 c.imageSmoothingEnabled=false
 c.textAlign='center'
 c.lineJoin='round'
 const blue='#83eaff',red='#ff996e',mint='#86ffbf',cream='#ffdf89',purple='#ccadff'
 const ramp=n=>min(1,max(0,n))
 const spread=[0,0,52,44,34]
 const center=(example,x)=>round(72+(x-(example.columns-1)/2)*spread[example.columns])
 function label(s,x,y,color){
  c.font='500 '+(s.length>4?12:16)+'px Book'
  c.lineWidth=3
  c.strokeStyle='#100f19'
  x=max(21,min(123,x))
  c.save()
  if(current.rival){c.translate(144,0);c.scale(-1,1);x=144-x}
  c.strokeText(s,x,y)
  c.fillStyle=color
  c.fillText(s,x,y)
  c.restore()
 }
 // A single column can use full-size figures. Leave room between occupied
 // rows on the wider grids and put their numbers beside the sprites.
 const gridY=(grid,row)=>73-(grid.rows-1-row)*(grid.columns===1?15:grid.rows===2?34:25)
 const gridSize=grid=>grid.columns===1?31:grid.rows===2?27:20
 function stage(ex,t,still){
  const {id,hero,columns}=ex,w=spread[columns]/2-1
  if(ex.grid){
   const {rows,marked}=ex.grid
   for(let row=0;row<rows;row++)for(let col=0;col<columns;col++){
    const x=center(ex,col),y=gridY(ex.grid,row)
    const caster=hero.x===col&&(hero.row||0)===row
    const lit=marked.some(([i,j])=>i===col&&j===row)
    tile(x,y,columns===1?21:min(w,20),lit?cream:caster?(ex.rival?red:blue):null)
   }
   return
  }
  const paired=id==='alexander'||id==='bigfoot'
  for(let i=0;i<columns;i++){
   const x=center(ex,i)
   let tint=i===hero.x?(ex.rival?red:blue):ex.actors.some(a=>a.foe&&a.x===i)?(ex.rival?blue:red):null
   if(i===1&&['tesla','frost','piper','napoleon'].includes(id)&&t>.55){
    tint=id==='frost'?blue:cream
    if(t<2.1||still)for(let j=-1;j<=1;j++)dust(c,x+j*10,59-round(3*sin(8*t+j)),tint)
   }
   if(paired||id==='mulan'&&ex.legacy){
    const offset=paired?19:13
    tile(x-offset,53,19,paired?tint:i?cream:null)
    tile(x+offset,70,19,paired?tint:i?null:tint)
   }else tile(x,64+(id==='apollo'?9-i*6:0),w,tint)
   if(i>0&&id==='snowqueen'){
    wall.clearRect(0,0,48,44)
    battleArt.art['fables/signatures'].iceWall(wall,24,39,ramp((t-.75)*2),i===2)
    c.drawImage(wall.canvas,x-19,33,38,35)
   }
   if(i>0&&(id==='pigs'||id==='wolf'&&i===1&&t<1.5)){
    const h=round(5*(id==='wolf'?1:ramp((t-.75)*2)))
    for(let j=0;j<h;j++){
     pix(c,x-13,60-j*4,'#ba6950',26,4)
     pix(c,x-13,60-j*4,'#ffbd86',26)
     pix(c,x-9+(j%2)*9,60-j*4,'#683841',2,4)
    }
   }
  }
 }
 function position(ex,u,t){
  const m=u.move,p=m?ramp((t-m.at)/.78):0
  if(ex.grid){
   const row=u.row||0,dy=(m?.toRow??row)-row
   const x=center(ex,u.x+p*((m?.to??u.x)-u.x))
   const y=gridY(ex.grid,row+p*dy)-(m?.kind==='jump'?8*sin(PI*p):0)
   return {x,y:round(y),p}
  }
  let x=center(ex,u.x),y=64+9*(u.row||0)
  if(ex.id==='alexander'||ex.id==='bigfoot'||ex.id==='mulan'&&ex.legacy){
   x+=(ex.id==='mulan'?13:19)*u.row;y-=3
  }
  if(m){
   x+=p*(m.to-u.x)*spread[ex.columns]
   if(m.kind==='diagonal'){x-=26*p;y-=18*p}
   if(m.kind==='jump')y-=17*sin(PI*p)
  }
  if(u.bump)x+=u.bump*18*sin(PI*ramp((t-.85)/.88))
  return {x:round(x),y:round(y),p}
 }
 function fighter(ex,u,t,still){
  const {id,hero,events}=ex
  let {x,y,p}=position(ex,u,t)
  const full=fighters[u.type][2],m=u.move,kind=m?.kind
  let hp=u.hp,number='',color=cream,flash=0,shield=0
  for(const e of events){
   if(e.unit!==u||e.at>t||t>=e.end)continue
   if(e.label){number=e.label;color=cream}
   if(e.shield)shield=e.shield
   if(e.hp){
    hp+=e.hp
    flash=ramp(1-(t-e.at)/.35)
    color=e.hp>0?mint:red
    number=(e.hp>0?'+':'−')+abs(e.hp)
    if(e.hp<0)x+=round(4*flash)*(u.foe?1:-1)
   }
  }
  const img=battleArt.still(u.type),flip=u.foe||u.reverse
  const size=ex.grid?gridSize(ex.grid):ex.columns===4||u.row||u.shade?34:38
  if(u.clone){
   const fade=still?1:ramp((t-.55)*4)*ramp((2.55-t)*4)
   if(fade){
    light(c,x,y-10,15,'#ffc95455')
    bitmap(img,x,y,flip,size,.8*fade)
   }
   return
  }
  if(u.appear&&t<u.appear){
   if(id==='odysseus'){
    // Wooden horse, saddle and wheels.
    pix(c,x-13,y-19,'#b66e37',22,14);pix(c,x+5,y-30,'#d39a55',9,22)
    pix(c,x+10,y-28,'#efbd7e',10,8);pix(c,x+11,y-27,'#211922',2,2)
    for(const dx of [-10,5])pix(c,x+dx,y-6,'#764733',6,6)
   }else{
    grave(c,x,y,id,u.appear-t)
   }
   return
  }
  if(m&&(p>0||still)){
   const start=position(ex,u,0),end=position(ex,u,4)
   if(kind==='decoy'&&t<2.1||still){
    if(kind==='decoy')light(c,start.x,start.y-12,16,'#c395ff77')
    bitmap(img,start.x,start.y,flip,size,kind==='decoy' ? .78 : .25)
   }
   const n=still?1:p
   for(let f=0;f<n;f+=.13){
    const arc=kind==='jump'&&!ex.grid?17*sin(PI*f):0
    dust(c,start.x+(end.x-start.x)*f,start.y+(end.y-start.y)*f-arc,cream)
   }
  }
  let opacity=u.shade ? .56 : 1
  if(kind==='blink')opacity=1-ramp(3*min(p,1-p))
  if(kind==='vanish')opacity=1-p*.74
  if(hp<=0)opacity=still ? .42 : flash*.65
  const shrinking=u.shrink?ramp((t-.65)*2):0
  const w=round(size*(1-.55*shrinking))
  const main=u===hero&&playEdition&&!still
  if(opacity){
   pix(c,x-12,y-1,'#160f1fc9',24,3)
   if(shield||flash)light(c,x,y-16,28,(shield?blue:color)+'77')
   if(u.stone&&t>=1.55)c.filter='grayscale(1)'
   const hurt=flash&&color===red
   const resting=m||['tortoise','tin','monster','alice','midas'].includes(id)
   const action=hurt?'damage':p>0&&p<1?'walk':resting?'idle':'attack'
   const time=action==='damage'?(1-flash)*350:action==='walk'?p*780:max(0,(t-.48)*1000)
   const cel=main&&fighterMotion.cel(id,action,time)
   if(cel&&cel.image.naturalWidth){
    c.save();c.globalAlpha=opacity
    c.translate(x,y);c.scale(w/64,w/64);c.translate(-56,-96)
    cel.paint(c);c.restore()
   }else bitmap(img,x,y,flip,w,opacity)
   if(u.stone)c.filter='none'
   if(flash&&color===mint){
    for(const dx of [-12,12]){
     const top=y-size+round(flash*size*.45)
     pix(c,x+dx-4,top,mint,9,3);pix(c,x+dx-1,top-3,mint,3,9)
    }
   }
   if(shield){
    for(let i=0;i<4;i++)pix(c,x+14-i*2,y-28+i*7,blue,2,7)
    dust(c,x+15,y-28,'#fff4ce')
   }
  }
  if(ex.grid&&ex.columns>1){
   const side=x>=72?-1:1
   const dx=number.length>3?35:25
   if(number){
    if(u===hero&&(id==='poseidon'||id==='thor'))label(number,x,y-size-5,color)
    else label(number,x+side*dx,y-round(size/2)+4,color)
   }
   if(id==='pegasus'&&u!==hero)health(x,y,full,hp,ex.rival,y-34)
   if(shield){
    const sx=x+side*26
    for(let i=0;i<9;i++)pix(c,sx-7+(i>>2),y-19+i,blue,14-2*(i>>2),1)
    label(String(shield),sx,y-10,cream)
   }
   return
  }
  // Keep numbers clear of faces, even on the upper step of a diagonal.
  const barY=health(x,y,full,hp,u.foe!==ex.rival,ex.grid?y-39:undefined)
  if(shield){
   const sx=x-8,sy=barY-16
   for(let i=0;i<10;i++){
    const half=5-max(0,i-5)
    pix(c,sx-half,sy+i,blue,2*half+1)
    if(i&&half>1)pix(c,sx-half+1,sy+i,'#2777ae',2*half-1)
   }
   label(String(shield),x+5,barY-4,blue)
  }else if(number)label(number,x,barY-4,color)
 }
 function effect(ex,e,t,still){
  const {kind,at}=e
  const age=t-at
  if(!kind||!still&&(age<-.55||age>.36))return
  const from=position(ex,e.from,at-.55),to=position(ex,e.unit,at)
  const dir=to.x>from.x?1:-1
  const height=ex.grid?round(gridSize(ex.grid)/2):20
  const tint=kind==='shade'?purple:kind==='wave'||kind==='magic'?blue:cream
  let x=from.x+(to.x===from.x?0:dir*11),y=from.y-height-2
  const tx=to.x===from.x?to.x:to.x-dir*5,ty=to.y-height
  const p=still ? .74 : ramp(1+age/.55)
  const px=round(x+(tx-x)*p),py=round(y+(ty-y)*p-(kind==='rock'?20*sin(PI*p):0))
  if(kind==='staff'){
   // Extend the three staves together, then retract before the clones fade.
   const reach=still?1:p*ramp(1-age/.32)
   const end=round(x+(tx-x)*reach)
   line(c,x,y,end,y,'#a13b24',4)
   line(c,x,y-1,end,y-1,cream,2)
   pix(c,end-2,y-3,'#fff3ab',5,6)
  }else if(kind==='redirect'){
   line(c,x,y,px,py,blue,2)
   for(const d of [-1,1])line(c,px-dir*5,py+d*4,px,py,cream,2)
  }else if(kind==='splash'){
   line(c,x,y,px,py,cream,2)
  }else if(kind==='bolt'){
   battleArt.art['mythics/sky'].bolt(c,x,y,tx,ty,still?1:p,781+tx,3)
   if(age>=0||still){
    dust(c,tx,ty,blue)
    dust(c,tx-dir*5,ty-4,cream)
   }
   return
  }else if(kind==='sky'||kind==='sun'){
   if(kind==='sky'){x=tx-10;y=ty-17}
   const n=kind==='sun'?1:6
   for(let i=1;i<=n;i++){
    const ax=round(x+((still?tx:px)-x)/(n+1-i))
    const ay=i===n?(still?ty:py):round(y+(ty-y)/(n+1-i)+sin(i*8+floor(t*8))*6)
    line(c,x-1,y-1,ax-1,ay-1,tint+'77',3);line(c,x,y,ax,ay,'#fffcd1')
    x=ax;y=ay
   }
  }else if(kind==='slash'){
   const r=round(12*p)
   line(c,tx-11*dir,ty-11,tx+dir*(-11+r*2),ty-11+r*2,cream,2)
   line(c,tx-11*dir,ty-12,tx+dir*(-11+r*2),ty-12+r*2,'#fff9ea')
  }else if(age<0||still){
   if(kind==='arrow'||kind==='hook'||kind==='intercept'){
    line(c,kind==='hook'?x:px-dir*18,py,px,py,cream,2)
    for(const side of [-1,1]){
     line(c,px-dir*4,py+side*3,px,py,'#fff4cf',2)
     line(c,px-dir*19,py+side*2,px-dir*16,py,red,2)
    }
   }else if(kind==='hammer'){
    pix(c,px-2,py,'#ba7841',3,10);pix(c,px-6,py-6,'#afc2d9',12,8)
    pix(c,px-5,py-5,'#ffefce',10,2)
   }else if(kind==='wave'){
    for(let i=0;i<4;i++)line(c,px-8,py+i*4,px+7,py-4+i*4,i%2?blue:'#f6ffff',2)
   }else if(kind==='rock'){
    pix(c,px-4,py-4,'#705568',9,9);pix(c,px-3,py-4,'#d3b599',6,4)
   }else{
    for(let i=0;i<4;i++)dust(c,px-dir*4*i,py+round(3*sin(i+t*14)),tint)
   }
  }
  if(kind==='intercept')return
  if(age>=0||still){
   const r=still?6:round(3+age*28)
   light(c,tx,ty,18,tint+'99')
   for(let i=0;i<8;i++){
    const a=i*PI/4
    line(c,tx+cos(a)*r,ty+sin(a)*r,tx+cos(a)*(r+3),ty+sin(a)*(r+3),tint,2)
   }
   dust(c,tx,ty,'#ffffff')
  }
 }
 // Show the whole pattern before acting out one example. The caster is at
 // the center, so a forward-only shot looks different from a circular one.
 function rangeExample(pattern){
  const r=pattern.radius,step=Math.floor(78/(2*r+1))
  for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){
   const x=72+dx*step,y=41+dy*step
   const lit=withinPattern(pattern,dx,dy),w=step-2
   pix(c,x-w/2,y-w/2,lit?'#ffda85':'#554557',w,w)
   pix(c,x-w/2+1,y-w/2+1,lit?'#885227':'#292333',w-2,w-2)
   if(lit&&pattern.heal)glyph(c,healMark,x,y)
  }
  const size=step+2
  pix(c,72-size/2,41-size/2,blue,size,size)
  pix(c,73-size/2,42-size/2,'#213755',size-2,size-2)
  bitmap(battleArt.still(current.id),72,41+round(step/2),false,size)
 }
 let current,start,timer,waveChoice,reader
 function refresh(){
  if(reader)return reader.stop.refresh()
  clearTimeout(timer)
  if(!current||document.hidden||!$('sheet').hidden||$('signature').hidden)return
  const still=abridge.matches,pattern=skillPatterns[current.id]
  const intro=pattern?1.35:0
  const t=still?2.8:(performance.now()-start)/1000%(3.6+intro)-intro
  if(current.id==='poseidon'&&!current.legacy){
   const pull=waveChoice??(still||floor((performance.now()-start)/3600)%2===0)
   if(current.pull!==pull)current={...abilityExample('poseidon',fighters,false,pull),rival:current.rival}
  }
  c.clearRect(0,0,144,82)
  if(t<0){
   rangeExample(pattern)
   timer=setTimeout(refresh,-t*1000+1)
   return
  }
  stage(current,t,still)
  for(const u of current.actors)fighter(current,u,t,still)
  for(const e of current.events)effect(current,e,t,still)
  // Give the result a short, motionless hold before the next example.
  if(!still)timer=setTimeout(refresh,t<3?1000/12:(3.6-t)*1000)
 }
 function show(id,rival,choice,rank=0){
  if(inAscension()){
   if(reader?.id===id&&reader.rank===rank&&reader.rival===rival&&reader.choice===choice)return
   hide()
   reader={id,rank,rival,choice,stop:ascensionDemo.preview(c.canvas,id,rank,rival,choice,true)}
   return
  }
  if(reader)hide()
  const legacy=legacyRules(state?.version)
  if(current?.id===id&&current.rival===rival&&current.legacy===legacy&&waveChoice===choice)return
  waveChoice=choice
  current=abilityExample(id,fighters,legacy,choice,earlyReturns(state?.version),movementFirst(state?.version))
  current.rival=rival
  c.setTransform(rival?-2:2,0,0,2,rival?288:0,0)
  start=performance.now()
  for(const u of current.actors){
   const image=battleArt.still(u.type)
   if(!image.complete)image.addEventListener('load',refresh,{once:true})
  }
  refresh()
 }
 function hide(){
  if(reader){reader.stop();reader=null}
  clearTimeout(timer)
  current=null
 }
 document.addEventListener('visibilitychange',refresh)
 abridge.addEventListener('change',refresh)
 return {show,hide,refresh,...ascensionDemo}
})()
