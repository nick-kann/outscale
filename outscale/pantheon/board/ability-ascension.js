// Local, scripted examples only. No replay state or private plans. Keep the
// native 64 × 72 feet anchor on the reader's existing 288 × 164 canvas.
const ascensionDemo=(()=>{
 const blue='#90ecff',red='#ff967a',green='#85ffba',white='#fffac9',sun='#ffda74',violet='#dcabff'
 const spirit=['#15212b','#194049','#247977','#42cbb3','#93ffe4','#fdffed']
 const cycle=4
 const make=(id,rank,pull)=>abilityExample(id,fighters,false,pull,true,true,rank)
 const media=new WeakMap()
 function context(canvas){
  if(!media.has(canvas)){
   const c=canvas.getContext('2d')
   media.set(canvas,{c,stage:exampleStage(c),aura:makeCanvas(68,66)})
  }
  return media.get(canvas)
 }
 function draw(canvas,ex,t,rival,still=false){
  const {c,stage,aura}=context(canvas),{id,actors,hero,columns,grid,events,rank}=ex
  const art=battleArt.art,p=art['ascend/props'],f=art['fables/detail'],j=art['journeys/detail']
  const sky=art['mythics/sky'],fx=art['mythics/signatures'],{oval}=art.pixels
  const rows=grid?.rows||1,wide=rows===1
  const step=min(126,floor((wide?282:262)/columns)),size=wide?64:rows===3||columns===4?39:50
  const w=min(wide?47:columns===4?26:34,floor(step/2)-3)
  const cx=x=>round(144+(x-(columns-1)/2)*step-(wide?0:columns===4?15:18))
  const cy=y=>wide?135:round(151-(rows-1-y)*(rows===2?76:51))
  c.save();c.setTransform((rival?-1:1)*canvas.width/288,0,0,canvas.height/164,rival?canvas.width:0,0)
  c.clearRect(0,0,288,164)
  c.imageSmoothingEnabled=false
  c.textAlign='center';c.lineJoin='round'
  function text(s,x,y,color,limit=66){
   c.save()
   c.font='500 '+(s.length>4?18:wide?28:22)+'px Book'
   const width=min(limit,c.measureText(s).width)
   x=max(width/2+3,min(285-width/2,x))
   c.translate(round(x),round(y));if(rival)c.scale(-1,1)
   c.strokeStyle='#140f21';c.lineWidth=5;c.strokeText(s,0,0,limit)
   c.fillStyle=color;c.fillText(s,0,0,limit)
   c.restore()
  }
  function at(u,clock=t){
   const m=u.move,r=u.row||0
   const q=m?sat((clock-m.at)/.78):0
   const travel=m?.kind==='skate'?q:q*q*(3-2*q)
   let x=m?mix(cx(u.x),cx(m.to),travel):cx(u.x)
   let y=m?mix(cy(r),cy(m.toRow??r),travel):cy(r)
   if(m?.kind==='jump')y-=sin(PI*q)*(wide?34:15)
   if(u.bump)x+=u.bump*min(step*.37,columns===2?28:42)*sin(PI*sat((clock-.85)/.88))
   return {x:round(x),y:round(y),q}
  }
  function ground(){
   for(let row=0;row<rows;row++)for(let i=0;i<columns;i++){
    const x=cx(i),y=cy(row),lit=grid?.marked.some(([a,b])=>i===a&&row===b)
    const u=actors.find(u=>u.x===i&&(u.row||0)===row)
    const tint=lit?sun:u?(!!u.foe!==rival?red:blue):null
    stage.tile(x,y,w,tint)
    if(tint)pix(c,x-w+6,y+7,tint+'5f',w*2-11,2)
    if(id==='frost'&&row&&i===1&&t>.63){
     for(let n=0;n<10;n++){
      const edge=(n*7)%4
      pix(c,x-w+edge,y-5+n,n%3?'#5799c6':'#7bdbea',w*2-edge*2)
      pix(c,x-w+(n*11+floor(t*16))%42,y-5+n,'#d6fffc',n+4)
     }
     j.frostStar(c,x,y-9,11)
    }
    if(id==='tesla'&&(grid?lit:i===1)&&t>.38){
     for(const d of [-1,1])sky.bolt(c,x,y-3,x+19*d,y-8,1,35+floor(t*7),1)
     f.rivet(c,x,y-6,5,blue)
    }
    if(id==='pigs'&&i===1)f.brickwork(c,x,y,sat(t-.48))
    if(id==='wolf'&&i===1&&t<1.52)f.brickwork(c,x,y,1,sat((t-.8)/.72))
    if((id==='david'||id==='robin')&&i===1)f.brickwork(c,x,y,1)
    if(id==='snowqueen'&&lit)for(let n=-2;n<=2;n++)
     f.shard(c,x+n*12,y,9,sat((t-.54-abs(n)*.12)*2)*(48-9*abs(n)),blue,n*3)
    if(id==='monster'&&i===0&&t<1.93)stage.grave(c,x,y,'hades',1.93-t)
    if(id==='dracula'&&i===0){
     if(t>=1.94&&t<2.9){
      c.save();c.translate(x,y-30);c.scale(3,3);glyph(c,captainArt.coffin,0,0,0,scarlet);c.restore()
     }else glyph(c,captainArt.coffin,x-25,y-4,0,scarlet)
    }
    if(id==='odin'&&lit&&t>1.12&&t<2.84)fx.rune(c,x,y-5,1)
   }
  }
  function passage(u,x,y,q){
   const {kind}=u.move,src=at(u,0),dest=at(u,4)
   if(kind==='decoy'&&t<2.4)stage.bitmap(battleArt.still(u.type),src.x,src.y,false,size,.6)
   if((!q||q===1)&&!still)return
   if(still)stage.bitmap(battleArt.still(u.type),src.x,src.y,!!u.foe,size,.32)
   for(let i=0;i<9;i++){
    const r=i/9
    if(!still&&r>q)break
    const a=at(u,u.move.at+.78*r)
    dust(c,a.x,a.y-2,i%2?sun:white)
   }
   if(kind==='blink'){
    for(const b of [src,dest]){
     if(id==='nemo'){j.splash(c,b.x,b.y,q,27);continue}
     for(let n=-3;n<=3;n++){
      const h=round(sin(PI*q)*(size*1.35-abs(n)*9))
      pix(c,b.x+n*6,b.y-h,id==='heimdall'?j.colors[n+3]:n%2?violet:blue,4,h)
     }
    }
   }
   if(id==='leonardo'){
    f.wheel(c,x+24,31,9,t*9);line(c,x+32,32,x+32,y-16,sun,2)
    line(c,x+32,y-16,x+14,y-6,sun,2)
   }
   if(id==='poseidon')p.breaker(c,x,y,ex.pull?-1:1,.82,q)
   if(id==='hermes'||id==='pegasus'||id==='peter')
    for(const d of [-1,1])p.wing(c,x+d*7,y-size*.35,d,23,19+11*sin(q*16))
   if(id==='loki')f.flame(c,x,y,q,1.75,true)
   if(id==='baba'&&u===hero)f.hut(c,x,y+3,q)
   if(id==='mulan')for(let i=0;i<7;i++)pix(c,x-10-i*4,y-8-(i*17)%29,red,5,2)
  }
  function fighter(u){
   let {x,y,q}=at(u)
   const maxHP=fighters[u.type][2]+(u.type===id?(rank===4?4:rank>=2?2:0):0)
   let hp=u.hp,shield=0,label='',color=sun,impact=-5
   // Passive fighters brace or wait for incoming damage. Only start an
   // attack on their own cast or projectile, never on a triggered return.
   const waiting=['reaper','achilles','tin','monster','tortoise','ra','werewolf']
   let cast=u===hero&&!waiting.includes(id) ? .42 : -5
   for(const e of events){
    if(e.from===u&&e.at-.91<t&&e.kind!=='reap')cast=e.at-.91
    if(e.unit!==u||e.at>t||t>=e.end)continue
    if(e.shield)shield=e.shield
    if(e.label){label=e.label;color=sun}
    if(e.hp){
     hp+=e.hp;impact=e.at
     color=e.hp>0?green:red
     label=(e.hp>0?'+':'−')+abs(e.hp)
    }
   }
   if(u.appear&&t<u.appear){
    if(id==='odysseus')f.horse(c,x,y,t)
    else stage.grave(c,x,y,id,u.appear-t)
    return
   }
   if(u.split&&t<u.split||u.pop&&t>u.pop+.28)return
   if(u.move)passage(u,x,y,q)
   const flash=sat(1-(t-impact)/.5),active=q>0&&q<1
   let opacity=u.shade?.68:1
   if(u.move?.kind==='blink')opacity=1-sat(3*min(q,1-q))
   if(u.move?.kind==='vanish')opacity=1-.68*q
   if(u.pop)opacity*=sat((u.pop+.28-t)/.28)
   if(u.split)opacity*=sat((t-u.split)*5)
   if(hp<=0)opacity*=still?.56:sat((impact+.7-t)*2)
   if(hp<=0&&id==='dracula'&&t>1.94)opacity=0
   const scale=u.shrink?sat((t-.52)*2):0
   const width=round(size*(1-.52*scale))
   if(opacity>0){
    oval(c,'#120f20a8',x,y,round(width*.43),4)
    if(flash||shield)p.light(c,x,y-width*.44,width*.57,(flash?color:blue)+'72')
    if(u.type===id&&rank>=3){
     if(aura.dataset.hero!==id+rank){
      aura.dataset.hero=id+rank
      delete aura.dataset.frame
     }
     captainArt.aura(aura,{id,rank},floor(t*10))
     c.drawImage(aura,x-round(width/2),y-round(width*.87),width,width)
    }
    if(id==='wukong'&&u.type===id&&t>.42&&t<2.65)
     for(const d of [-1,1])glyph(c,captainArt.cloud,x+d*11,y-3+sin(t*7+d)*3)
    const hurt=flash&&color===red
    const walking=active&&['step','jump'].includes(u.move.kind)||u.bump&&t>.85&&t<1.73
    const action=!hp?'defeat':hurt?'damage':walking?'walk':t>=cast&&t-cast<1.12?'attack':'idle'
    let ms=u.x*137+t*1000
    if(action==='attack')ms=(t-cast)*1000
    if(action==='damage'||action==='defeat')ms=120+(t-impact)*1000
    if(action==='walk')ms=u.bump?(t-.85)*1000:q*780
    const cel=playEdition&&fighterMotion.cel(u.type,action,ms)
    const flip=u.foe?!u.reverse:!!u.reverse
    c.save()
    if(u.stone&&t>=1.55)c.filter='grayscale(1)'
    if(cel?.image.naturalWidth){
     c.globalAlpha=opacity;c.translate(x,y);c.scale((flip?-1:1)*width/64,width/64)
     c.translate(-56,-96);cel.paint(c)
    }else stage.bitmap(battleArt.still(u.type),x,y,flip,width,opacity)
    c.restore()
    if(flash&&color===green)for(const d of [-1,1])
     art['crossroads/detail'].heart(c,x+d*width*.37,y-width*(1-flash*.57),wide?2:1)
    if(shield){
     const dx=u.foe?-1:1
     const sx=x+round(dx*size*.31),sy=y-round(size*.26)
     // Scalloped rim, enamel highlights and a dark tip survive phone scaling.
     for(let i=-10;i<=11;i++){
      const a=i<-7?i+16:i<4?10:11-(i-3)
      pix(c,sx-a,sy+i,'#142232',2*a+1)
      if(i>-10&&i<11)pix(c,sx-a+1,sy+i,i<-7?white:i<4?blue:'#4996c3',2*a-1)
      if(i>-8&&i<9)pix(c,sx-a+3,sy+i,i<4?'#72cef5':'#59afd8',2*a-5)
     }
     c.save();c.translate(sx,sy);if(rival)c.scale(-1,1)
     c.font='500 17px Book';c.fillStyle='#182739';c.fillText(String(shield),0,6);c.restore()
    }
   }
   if(id==='dracula'&&!hp)return
   if(wide&&!u.shade){
    const pip=min(8,floor((min(76,288/columns)-5)/maxHP)),left=x-floor(pip*maxHP/2),bar=max(36,y-82)
    pix(c,left-2,bar-2,'#171021',pip*maxHP+3,11)
    const side=!!u.foe!==rival
    for(let i=0;i<maxHP;i++){
     pix(c,left+i*pip,bar,i<hp?side?'#d3543c':'#2c86bf':'#514252',pip-1,7)
     if(i<hp)pix(c,left+i*pip,bar,side?'#ffbf75':blue,pip-1,3)
    }
    if(label)text(label,x,bar-8,color,min(step-4,84))
   }else if(label){
    const room=actors.some(v=>{
     if(u===v)return false
     const a=at(v)
     return a.x>x&&a.x-x<step*1.2&&abs(a.y-y)<size
    })?step-size+6:62
    text(label,x+round(size*.5)+min(room/2,label.length*6),y-round(size*.5)+6,color,room)
   }
  }
  function effect(e){
   if(!e.kind)return
   const {kind}=e,age=t-e.at
   if(!still&&(age<-.66||age>.46))return
   if(still&&events.some(later=>later.kind&&later.at>e.at+.66))return
   const src=at(e.from,e.at-.6),dest=at(e.unit,e.at)
   const d=dest.x<src.x?-1:1,r=still?.78:sat(1+age/.6)
   const ax=src.x+(dest.x===src.x?0:d*round(size*.23)),ay=src.y-round(size*.55)
   const bx=dest.x,by=dest.y-round(size*.5),x=round(mix(ax,bx,r)),y=round(mix(ay,by,r))
   const flight=still||age<0,glint=art.field.glint
   switch(kind){
   case 'soul':case 'sentence':case 'reap':
    if(flight){
     for(let i=0;i<(kind==='sentence'?3:1);i++){
      const a=kind==='reap'?bx:x,b=kind==='reap'?by-(1-r)*55:y-(24+i*17)*sin(PI*r)
      captainArt.wisp(c,a,b+18,t*7+i,19)
      c.save();c.translate(round(a),round(b));c.scale(2,2)
      glyph(c,captainArt.soul,0,0,0,spirit);c.restore()
     }
    }else for(const s of [-1,1])captainArt.wisp(c,bx+s*16,by+27,t*8,round(40*sin(PI*age/.46)))
    break
   case 'graft':
    if(flight){
     sky.bolt(c,x,y-18,x,y+9,1,49+floor(t*8),2)
     p.blade(c,x,y,d,.55)
    }
    break
   case 'song':
    if(flight)for(let i=0;i<4;i++){
     const a=sat(r-i*.13),b=mix(ay,by,a)-(i%2?23:8)*sin(a*PI)
     if(!a)continue
     c.save();c.translate(round(mix(ax,bx,a)),round(b));c.scale(2,2)
     f.tune(c,0,0,t,i%2?green:sun);c.restore()
    }
    break
   case 'sunrise':
    if(flight){
     for(const s of [-1,1])sky.wing(c,bx,by-14,.44,r,s)
     sky.disk(c,bx,by-19-r*14,.42)
    }
    break
   case 'palm':
    if(flight){
     const z=dest.y-14-round((1-r)*72)
     for(let i=-2;i<=2;i++){
      const h=[15,26,30,26,21][i+2]
      pix(c,bx+i*6-4,z-h,'#492e38',9,h)
      pix(c,bx+i*6-3,z-h+1,'#db8936',6,h-1)
      pix(c,bx+i*6-2,z-h+2,sun,3,h-4)
     }
     oval(c,'#733538',bx,z,15,12);oval(c,sun,bx,z,13,10)
     art['twelve/detail'].lily(c,bx,z,1)
    }
    break
   case 'ice':
    if(flight)j.frostStar(c,x,y,10)
    else for(const s of [-1,1])f.shard(c,bx+14*s,dest.y,7,20,blue,3*s)
    break
   case 'gift':if(flight)p.gift(c,x,y-14*sin(PI*r),2);break
   case 'steal':if(flight)p.shield(c,x,y-13*sin(PI*r),15,'#2b5e87');break
   case 'spear':if(flight)fx.spear(c,x,y,.8,52);break
   case 'rune':if(flight)fx.rune(c,bx,by,1);break
   case 'staff':
    if(flight||age<.23){
     const end=mix(ax,bx,still?1:r*sat(1-age/.23))
     line(c,ax,ay,end,by,'#7b201d',6);line(c,ax,ay,end,by,'#f44125',3)
     for(const v of [end-10,end]){pix(c,v,by-2,sun,5,10);pix(c,v,by,white,5,3)}
    }
    break
   case 'bolt':case 'sky':
    if(flight)sky.bolt(c,kind==='sky'?bx-14:ax,kind==='sky'?by-50:ay,bx,by,r,89+floor(t*8),3)
    break
   case 'heel':case 'slash':case 'bite':{
    const a=kind==='heel'?dest.y-5:by
    if(r>.55&&(flight||age<.2)){
     const len=still?1:sat((r-.55)*2.25)
     for(let i=0;i<=(kind==='bite'?2:0);i++){
      const v=bx+d*(-17+i*7)
      line(c,v,a-19,v+28*d*len,a-19+34*len,red,4)
      line(c,v,a-19,v+28*d*len,a-19+34*len,white,2)
     }
    }
    break
   }
   case 'arrow':case 'hook':
    if(flight){
     if(kind==='hook')p.chain(c,ax,ay,x,y,8)
     else for(const s of [-1,1])line(c,x-26*d,y+4*s,x-18*d,y,red,3)
     line(c,x-23*d,y,x,y,sun,2)
     for(const s of [-1,1])line(c,x-7*d,y+5*s,x,y,white,2)
    }
    break
   case 'hammer':if(flight)art['second/entrances'].hammer(c,x,y,t*14,1.25);break
   case 'rock':
    if(flight){
     const z=y-29*sin(r*PI),s=id==='cyclops'?13:8
     oval(c,'#331d27',x,z,s,s);oval(c,'#856576',x,z,s-2,s-2);oval(c,'#debb8a',x-2,z-3,s-5,s-5)
    }
    break
   case 'monkey':
    if(flight){
     const z=y-18*sin(r*PI)
     for(const s of [-1,1])p.wing(c,x,z,s,16,10*sin(t*19))
     glyph(c,['..####..','.bbbbbb.','#bccycb#','bcyyyycb','.y#yy#y.','..ywwy..','..####..'],x,z)
    }
    break
   case 'wind':
    if(flight)for(const s of [-1,0,1]){
     line(c,x-24,y+s*10,x,y+s*10-5,blue,3)
     line(c,x-16,y+s*10,x+2,y+s*10-5,white)
    }
    break
   case 'wave':if(flight)p.breaker(c,x,y+16,ex.pull?-1:1,.7,r);break
   case 'sun':case 'redirect':case 'splash':
    if(flight){
     line(c,ax,ay,x,y,kind==='redirect'?blue:sun,4)
     line(c,ax,ay,x,y,white,2);glint(c,x,y,8)
    }
    break
   case 'intercept':case 'shot':
    if(flight){line(c,x-14*d,y,x,y,red,4);glint(c,x,y,6)}
    break
   case 'magic':case 'shade':
    if(flight)for(let i=0;i<6;i++)dust(c,x-i*5*d,y+6*sin(t*14+i),kind==='shade'?violet:green)
    break
   }
   if((age>=0||still)&&!['intercept','sentence','song','gift','soul','sunrise','steal','graft'].includes(kind)){
    const q=still?.34:sat(age/.46)
    if(q<1){
     const color=kind==='reap'?green:kind==='bolt'?blue:sun
     for(let i=0;i<8;i++){
      const a=PI*i/4,v=q*25,h=v+(1-q)*10
      line(c,bx+v*cos(a),by+v*sin(a),bx+h*cos(a),by+h*sin(a),color,2)
     }
     glint(c,bx,by,round((1-q)*10),color)
    }
   }
  }
  // Echo the same props and gestures as the full cast. Draw support cues
  // behind the fighters so faces, feet, and numbers stay clear.
  function accents(){
   const h=at(hero),a=at(actors[1]||hero),q=sat((t-.32)/1.45),pulse=sin(q*PI)
   const pos=round(mix(h.x,a.x,q)),top=round(mix(h.y,a.y,q)-size*.4-20*pulse)
   switch(id){
   case 'mermaid':
    p.wet(c,h.x,h.y-1,28,t)
    for(const u of actors.slice(1))j.splash(c,at(u).x,at(u).y,sat((t-1.2)/.84),24,green)
    break
   case 'leonidas':case 'arthur':case 'athena':case 'joan':
    if(q>0&&q<1)for(const u of actors.filter(v=>!v.foe)){
     const v=at(u),dx=u===hero?-1:v.x>=h.x?1:-1
     const x=v.x+dx*round(size*.4)
     if(id==='leonidas')p.shield(c,x,v.y-22,14)
     else if(id==='arthur')p.blade(c,x,v.y-12,dx,.84*pulse)
     else if(id==='joan')f.pennon(c,x,v.y,pulse)
     else for(let n=0;n<5;n++){
      const l=x+dx*sin(n*.6)*6,y=v.y-11-9*n*pulse
      f.leaf(c,l,y,n%2?dx:-dx,10,sun)
     }
    }
    break
   case 'michael':
    if(t<2.28)for(const d of [-1,1])p.wing(c,a.x+d*11,a.y-13,d,29,round(27*sat(t*2))+7*sin(7*t))
    break
   case 'alexander':case 'napoleon':
    if(q>0&&q<1)f.pennon(c,h.x-18,h.y,.9*pulse)
    break
   case 'bigfoot':
    if(t<2.9)for(let i=0;i<7;i++){
     const r=(i*.24+t*.67)%1
     f.leaf(c,a.x+sin(i*4+2*r)*25,a.y-r*49,i%2?1:-1,8)
    }
    break
   case 'mowgli':
    if(t>.35&&t<2){
     const x=a.x+30,y=a.y-34
     glyph(c,['.##...##.','#yg#.#gy#','#ygggggy#','.y#gy#y..','.wggggw..','..ww#w...','...ww....'],x,y)
     dust(c,x+6,y+6*sin(t*11),sun)
    }
    break
   case 'nightingale':case 'toothfairy':
    if(q>0&&q<1){
     if(id==='nightingale')glyph(c,healMark,pos,top,0,spirit)
     else glyph(c,['.###.###.','#gww#gwg#','#wwwwwwg#','#gwggwgy#','#ggyyggy#','.gy##gy#.','.gy##gy#.','.#....#.'],pos,top)
     for(const d of [-1,1])dust(c,pos+d*11,top+7*sin(t*13+d),green)
    }
    break
   case 'tinker':
    if(t<2.2)for(let i=0;i<9;i++){
     const r=(t*.65+i*.29)%1
     dust(c,a.x+24*cos(PI*r*2),a.y-56*r,i%2?sun:green)
    }
    break
   case 'dracula':
    if(t>=1.55&&t<3.45)for(let i=0;i<4;i++){
     const r=(i*.34+t*.77)%1
     j.bat(c,h.x+34*sin(r*PI*2),h.y-74*r,t+i)
    }
    break
   case 'einstein':
    if(q>0&&q<1){
     const x=a.x+32,y=a.y-19
     for(let i=0;i<5;i++)line(c,x,y,x+58*pulse,y+(i-2)*5,j.colors[i],2)
     glyph(c,['....#....','...#w#...','...#wg#..','..#wyg#..','.#wyyyy#.','#########'],x,y)
    }
    break
   case 'tin':
    if(t>.42&&t<2.1){
     p.shield(c,h.x+22,h.y-22,17,'#3d6992')
     f.rivet(c,h.x+22,h.y-22,6,blue)
    }
    break
   case 'hook':case 'ahab':
    if(t>1.08&&t<1.87)p.chain(c,h.x+16,h.y-30,a.x-9,a.y-27,7)
    break
   case 'loki':
    if(q>0&&q<1)for(const u of actors.slice(1)){
     const v=at(u)
     j.vapor(c,v.x,v.y-9,q,green,8)
    }
    break
   case 'achilles':case 'perseus':case 'musashi':
    if(t>.8&&t<1.8)p.shield(c,h.x+21,h.y-28,19,id==='perseus'?'#4b8aae':'#9d2834')
    break
   case 'hercules':case 'minotaur':case 'bunyan':
    p.grit(c,a.x,a.y,sat((t-1.52)/.68),19)
    break
   case 'frost':
    if(t>1.65&&t<2.66)j.splash(c,a.x,a.y,t-1.65,18,blue)
    break
   case 'reaper':
    if(rank===4&&t<.73)for(let i=0;i<3;i++)
     glyph(c,captainArt.soul,h.x-14+i*14,h.y-68+sin(i+t*6)*3,0,spirit)
    break
   case 'ra':case 'anubis':case 'hades':
    for(const u of actors)if(u.appear){
     const v=at(u),r=sat((t-u.appear+.2)/.87)
     if(!r||r===1)continue
     for(const d of [-1,1]){
      if(id==='hades')captainArt.wisp(c,v.x+16*d,v.y,t*8+d,round(37*sin(PI*r)))
      else p.wing(c,v.x+d*9,v.y-29,d,30,26*sin(r*PI))
     }
    }
    break
   }
  }
  ground()
  accents()
  for(const u of actors)fighter(u)
  if(id==='earhart'&&t<1.56)f.plane(c,mix(-35,325,t/1.56),19,t,1,1)
  if(id==='genie'&&t<2)art['eight/detail'].lamp(c,cx(0)+23,cy(0)-21,t)
  if(id==='reaper'&&rank===4&&t>=1.12&&t<2.48){
   c.save();c.translate(cx(1)+22,cy(0)-48);c.scale(2,2)
   glyph(c,captainArt.soul,0,0,0,spirit);c.restore()
  }
  if(id==='odin'&&t>1.86&&t<2.78){
   const q=(t-1.86)/.92
   fx.spear(c,round(q*376),cy(1)-21,.84,86)
   if(rank===4){
    c.save();c.translate(cx(1),round(257*q));c.transform(0,1,-1,0,0,0)
    fx.spear(c,0,0,.84,86);c.restore()
   }
  }
  for(const e of events)effect(e)
  c.restore()
 }
 function frame(canvas,id,rank=0,seconds=2.35,rival=false){
  draw(canvas,make(id,rank,true),seconds,rival)
 }
 // The scrubber and the small readers share the cast, timing and choices.
 function clip(canvas,id,rank,rival=false,choice){
  const examples=[make(id,rank,choice??true)]
  if(id==='poseidon'&&choice==null)examples.push(make(id,rank,false))
  const images=new Set(examples.flatMap(ex=>ex.actors.map(u=>playEdition?
   fighterMotion.cel(u.type,'idle',0).image:battleArt.still(u.type))))
  const pause=id==='dracula'?2.96:id==='wukong'?2.22:2.55
  function paint(seconds,still=false){
   const t=still?pause:seconds
   draw(canvas,examples[floor(t/cycle)%examples.length],t%cycle,rival,still)
  }
  return {paint,images,pause,duration:cycle*examples.length}
 }
 function preview(canvas,id,rank=0,rival=false,choice,reader=false){
  let timer,ended=false,visible=true
  const start=performance.now(),{images,paint}=clip(canvas,id,rank,rival,choice)
  function refresh(){
   clearTimeout(timer)
   if(ended||!visible||document.hidden||reader&&(!$('sheet').hidden||$('signature').hidden))return
   const still=abridge.matches
   paint((performance.now()-start)/1000,still)
   if(!still)timer=setTimeout(refresh,1000/12)
  }
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()})
  observer.observe(canvas)
  for(const image of images)if(!image.complete)image.addEventListener('load',refresh,{once:true})
  if(!reader){
   document.addEventListener('visibilitychange',refresh)
   abridge.addEventListener('change',refresh)
  }
  refresh()
  function stop(){
   ended=true;clearTimeout(timer);observer.disconnect()
   document.removeEventListener('visibilitychange',refresh)
   abridge.removeEventListener('change',refresh)
   for(const image of images)image.removeEventListener('load',refresh)
  }
  stop.refresh=refresh
  return stop
 }
 return {frame,preview,clip}
})()
