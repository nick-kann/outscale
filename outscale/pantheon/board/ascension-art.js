// Captain art uses the live field grid. Time belongs to the fighter scheduler
// for the standing aura, and to the replay for the single promotion beat.
const captainArt=(()=>{
 const diadem=[
  '.......o.......',
  '......owo......',
  '.oo...ogo...oo.',
  'owgo.ogwgo.ogwo',
  'ogyyooggyooyygo',
  '.owgygwyggyyyo.',
  '.ogyccgyccycco.',
  '..oyygjgjygco..',
  '..ocbjwjgjbbo..',
  '..owggjgjyyco..',
  '..oyccgyccybo..',
  '...ooooooooo...'
 ]
 const ivory='#fffcd7',sun='#ffda63'
 const numeral=[
  ['1111','0110','0110','0110','0110','0110','1111'],
  ['1110111','0100010','0100010','0100010','0100010','0100010','1110111'],
  ['11101110111','01000100010','01000100010','01000100010','01000100010','01000100010','11101110111'],
  ['11101100011','01001100011','01001100011','01000110110','01000110110','01000011100','11100001000']
 ]
 function royal(c,x,y,rank,d=1){
  const [o,b,k,h,g,w]=rank===1?['#211421','#5d2f28','#9d512f','#cd7d3f','#f5b86d','#ffe9a6']:gold
  const j=['',b,'#bf262f','#10c6c3','#e53855'][rank]
  const p={o,b,c:k,y:h,g,w,j}
  for(const [i,row] of diadem.entries())for(let a=0;a<row.length;a++){
   if(row[a]!=='.')pix(c,x+(a-7)*d,y+i*d,p[row[a]],d,d)
  }
  if(rank>=3)pix(c,x,y+2*d,j,d,d)
  if(rank===4)for(const n of [-1,1])pix(c,x+n*5*d,y+4*d,ivory,d,d)
 }
 // A constant 30 × 14 footprint also fits the compact header.
 function crown(canvas,rank){
  canvas.width=30;canvas.height=14
  canvas.setAttribute('aria-label','Captain '+rankNumber[rank])
  const c=canvas.getContext('2d'),letters=numeral[rank-1]
  for(let i=0;i<12;i++){
   const dx=max(0,2-min(i,11-i))
   pix(c,11,2+i,gold[0],19-dx)
   if(i===1||i===10)pix(c,13,2+i,rank===4?gold[3]:gold[1],15)
  }
  royal(c,7,1,rank)
  const left=21-floor(letters[0].length/2)
  letters.forEach((row,i)=>{
   for(let j=0;j<row.length;j++)if(row[j]==='1')pix(c,left+j,4+i,i<5?ivory:sun)
  })
 }
 const mint=['#132139','#21435a','#187b87','#44c9bf','#90ffe1','#ebfff4']
 const frost=['#152030','#29527b','#5288b3','#79c8f1','#b5f4ff','#f5fff9']
 const ruby=['#251527','#641936','#982541','#de3349','#ff8c80','#ffdfaf']
 const soul=[
  '....###....','..##ggg##..','.#gwwwwgg#.','#gwwwwwggg#','#gw##gg##g#','#gg##gg##y#',
  '.#ggggggg#.','..#yygyy#..','..#gygyg#..','...#byb#...','....#c#....'
 ]
 const coffin=[
  '....#######....','...#wgggggy#...','..#ggcccccyc#..','.#gybbbybbcyc#.','#gybbbygybbcyc#',
  '#gcbbbgggbbbcc#','#gcbgggwgggbcc#','#gcbbbygybbbcc#','.gybbbbgbbbcyc.',
  '.#ycbbbgbbbcc#.','.#ycbbbgbbbcc#.','.#ycbbygybbcc#.','.#ycbbbbbbbcc#.',
  '..#ycbbbbbcc#..','..#ggyyyyyyc#..','..#byccccccb#..','...#########...'
 ]
 const cloud=[
  '...........gggg............','.........ggwwwwgg..........','.......ggwwgggggwg.........',
  '....gggwwgggyyyggwgggg.....','...gwwwgggggwwgygggwwwg....','..gwwggggggwyggyggggggwg...',
  '.gwwgyyygggygyyyggyyggggg..','gggygggggyggyyyggyygggyyygg','..yyyygyyyyyyyyyyygcccccc..',
  '....cccccccccycccccc.......'
 ]
 function terrain(marks,board){
  const {art}=battleArt
  for(const m of marks){
   if(m.kind==='sentence'){
    const target=board[m.target]
    if(target){
     skin(target.k,mint,'aim')
     const [x,y]=mid(target.k)
     glyph(ink,soul,x+18,y-6,0,mint)
    }
    continue
   }
   if(!['coffin','ice','highway'].includes(m.kind))continue
   const [x,y]=mid(m.k)
   if(m.kind==='coffin'){
    glyph(ink,coffin,x-15,y+5,0,m.pending?gold:ruby)
    continue
   }
   if(m.kind==='ice'){
    art['journeys/detail'].frostStar(ink,x+15,y-5,8)
    continue
   }
   // A streaked strip of ice between the paving joints. Leave the corners
   // clear for aiming and draw the frost rune over any junction.
   const [a,b]=view(X(m.k)+.11,Y(m.k)+.14),[z,h]=view(X(m.k)+.89,Y(m.k)+.86)
   const w=round(z-a)
   for(let i=0;i<h-b;i++){
    const chip=(i*7+m.k)%4
    pix(ground,a+chip,b+i,'#4ecafb64',w-chip*2)
    if(i%6<2)pix(ground,a+(i*13+m.k)%21,b+i,i%2?'#458bcc':'#bbfaff',5+i%11)
   }
  }
 }
 function mount(board){
  for(const u of units(board)){
   const el=$('u-'+u.id)
   if(!el)continue
   const rank=u.rank||(state.teams[+u.foe].captain===baseId(u.id)?1:0)
   if(u.frozen){
    const ice=makeCanvas(20,20)
    ice.className='frostPin'
    battleArt.art['journeys/detail'].frostStar(ice.getContext('2d'),10,10,8)
    el.append(ice)
   }
   // All three bodies wear the same rank. Identify the real one only on
   // its owner's planning board, including local pass-and-play.
   if(u.monte&&!u.foe&&u.king&&['deal','plan','inspect','ready','waiting'].includes(mode)){
    const tag=document.createElement('span')
    tag.className='realMonkey';tag.textContent='Real'
    el.append(tag)
   }
   if(!rank)continue
   const badge=makeCanvas(30,14)
   crown(badge,rank)
   badge.className='captainRank'
   el.dataset.rank=rank
   el.append(badge)
   if(rank<3||!u.hp)continue
   const glow=makeCanvas(68,66)
   glow.className='captainAura'
   el.querySelector('.sprite').before(glow)
   aura(glow,u,0)
  }
 }
 function hue(id){
  switch(id){
   case 'reaper':case 'loki':case 'hades':case 'poseidon':case 'anubis':return mint
   case 'zeus':case 'thor':case 'odin':case 'santa':case 'merlin':case 'frost':return frost
   case 'ares':case 'mulan':case 'dracula':return ruby
   default:return ascensionHue(id)
  }
 }
 function aura(canvas,u,frame){
  if(canvas.dataset.frame===String(frame))return
  canvas.dataset.frame=frame
  const c=canvas.getContext('2d'),id=baseId(u.id),high=u.rank===4
  const pal=high?hue(id):gold,t=(frame%24)/24
  c.clearRect(0,0,68,66)
  const {oval}=battleArt.art.pixels
  oval(c,pal[2]+'70',34,58,24,5)
  oval(c,pal[3]+'92',34,57,23,4)
  for(let i=0;i<9;i++){
   const q=i*2.4+t*2*PI
   pix(c,31+cos(q)*19,58+sin(q)*4,pal[4+i%2],i%3+3)
  }
  for(let i=0;i<(high?12:7);i++){
   const q=(i*.37+t)%1,d=i%2?1:-1
   const x=34+d*(12+i*7%11+sin(i+q*5)*4),y=58-q*(high?51:35)
   c.globalAlpha=sin(PI*q)
   pix(c,x,y,pal[3],2,3+i%4)
   pix(c,x,y,pal[5],1,2)
   if(i%4===1&&q>.4&&q<.66)dust(c,x,y,pal[4])
  }
  c.globalAlpha=1
  if(high&&id==='wukong')glyph(c,cloud,20,56+sin(t*PI*2),0,gold)
  if(high&&id==='reaper')for(const d of [-1,1])wisp(c,34+18*d,59,t*2*PI+d,13)
 }
 function wisp(c,x,y,t,h){
  for(let i=0;i<h;i++){
   const r=i/h,a=x+3*sin(t+r*6)*r,w=round((1-r)*6)
   pix(c,a-w,y-i,mint[2],2*w+1)
   if(w>0)pix(c,a-w+1,y-i,mint[3],2*w-1)
   if(w>2)pix(c,a-w+3,y-i,mint[5],2*w-5)
  }
 }
 function petal(c,x,y,flip){
  if(flip){pix(c,x,y,ruby[2],5,2);pix(c,x+2,y,ruby[4],3);return}
  glyph(c,['..yyg.','.yggwg','cygggg','byyyy.','bcc...'],x,y,0,ruby)
 }
 // Echo the specific materials and creatures from the approved summon
 // cels, here local to a single tile rather than another full entrance.
 function flourish(c,id,x,y,t){
  const a=battleArt.art,p=a['ascend/props'],f=a['fables/detail'],j=a['journeys/detail'],sky=a['mythics/sky']
  const {alpha,smooth,random}=a.pixels,open=smooth(t,0,.42),rand=random(752)
  alpha(c,p.span(t,0,.18,.68,1),()=>{
   for(const d of [-1,1]){
    const u=x+d*(16+open*23),v=y-9-4*sin(PI*t)
    switch(id){
     case 'zeus':case 'thor':
      if(id==='thor')j.splash(c,u,y,t,18)
      sky.bolt(c,u+27*d,y-(id==='thor'?84:156),u-12*d,y-4,sat(t*4),731+d*48,4)
      break
     case 'reaper':case 'hades':
      for(let i=0;i<3;i++)wisp(c,u-11*d*i,y+1,t*7+i+d,round(13+open*(21-i*7)))
      if(id==='hades')p.chain(c,x+d*15,y-10,u+26*d,y-70*open,12)
      else glyph(c,soul,u+7*sin(t*6+d),y-13-t*80,0,mint)
      break
     case 'wukong':
      for(let i=0;i<3;i++)glyph(c,cloud,x+d*(12+i*14+open*14),y+4-i*6+3*sin(t*7+i))
      break
     case 'odin':sky.raven(c,u+d*(54*t-20),y-31-open*36-11*sin(t*6+d),d,.93,t*2);break
     case 'ra':case 'anubis':
      sky.wing(c,x,y-40,.49,open,d)
      if(d===1&&id==='ra')sky.disk(c,x,y-48-open*21,.52)
      if(id==='anubis')a['twelve/detail'].snake(c,[u,y-2,u+7*d,y-19,u-2*d,y-27,u+2*d,y-44],d)
      break
     case 'buddha':
      for(let i=0;i<3;i++)a['twelve/detail'].lily(c,x+d*(11+i*17),y-16+i*5,2)
      break
     case 'poseidon':p.breaker(c,u,y,-d,open,t);break
     case 'hermes':case 'michael':
      p.wing(c,x+12*d,y-(id==='hermes'?9:34),d,open*51,open*(id==='hermes'?19:40))
      break
     case 'ares':p.blade(c,u,v,d,.86);f.flame(c,u,y,t,1.4);break
     case 'hercules':p.shield(c,u,v-2,15);p.grit(c,u,y,t,26);break
     case 'loki':f.flame(c,u,v,t,1.6,true);break
     case 'apollo':
      for(let i=0;i<6;i++){
       const h=i*5,b=u+i*3*d
       line(c,b,v,b+3*sin(i+t*13),v-33-h,sun)
       if(i%2)f.tune(c,b,v-34-h-9*t,t)
      }
      break
     case 'athena':
      for(let i=0;i<10;i++){
       const z=i/10*open,b=x+d*(21+21*sin(z*PI*.85)),l=y-z*61
       if(i<9)line(c,b,l,x+d*(21+21*sin((z+.1*open)*PI*.85)),l-6*open,sun,2)
       f.leaf(c,b,l,i%2?d:-d,9)
      }
      break
     case 'genie':
      j.vapor(c,u,y-37*t,t,'#7ae2ef',10)
      if(d===1)a['eight/detail'].lamp(c,u,y-26,t)
      break
     case 'merlin':p.book(c,u,v-9,15,t);j.vapor(c,u,y-40,t,'#a48df6');break
     case 'heimdall':
      for(const [i,col] of j.colors.entries())line(c,u+i*2*d,y,u+d*(38+i*2),y-120*open,col,2)
      break
     case 'santa':p.gift(c,u,v-18*sin(t*PI),2);j.frostStar(c,u,y-37-open*17,10);break
     case 'mulan':
      for(let i=0;i<14;i++){
       const q=(t+rand(100)*.01)%1,off=rand(23)
       petal(c,x+d*(8+off+sin(PI*q)*(17+off)),y+3-q*88,sin(i+t*13)>0)
      }
      break
     default:ascensionFlourish(c,id,x,y,t,d,open)
    }
   }
  })
 }
 function promotion(b){
  const {art,layer}=battleArt,p=art['ascend/props'],{alpha,random,smooth}=art.pixels
  const t=sat(elapsed/b.duration),flash=p.span(t,.23,.36,.39,.52)
  const heroes=units(b.board).filter(u=>b.data.some(e=>e.id===u.id||u.monte&&b.board[e.id].foe===u.foe))
  layer(weather,false,c=>{
   const bright=heroes.some(u=>u.rank===4)
   if(bright){
    alpha(c,.43*p.span(t,0,.25,.62,1),()=>pix(c,0,0,'#141028',420,468))
    battleArt.terrain(false).light(c,.58*flash,'warm',210,210)
   }
   for(const u of heroes){
    const id=baseId(u.id),el=$('u-'+u.id)
    const x=parseFloat(el.style.left),y=parseFloat(el.style.top)/battleArt.scale()
    const high=u.rank===4,awake=u.rank>=3,pal=high?hue(id):gold
    const reach=high?66:awake?40:26,open=smooth(t,.09,.4)
    alpha(c,p.span(t,0,.35,.48,.94),()=>{
     for(const d of [-1,1]){
      c.save();c.translate(round(x),round(y)-3);c.scale(d,1)
      p.spill(c,0,0,reach*open,pal[3]+'8e',ivory+'8f')
      c.restore()
      if(awake&&(!high||!['ra','anubis','michael','hermes'].includes(id)))alpha(c,high?.4:1,()=>p.wing(c,x+d*11,y-33,d,reach*open,open*(32+8*sin(t*6)),[gold[0],pal[2],pal[3],pal[5]]))
     }
     // Bands of reflected light fragment into rising gold flecks.
     for(let i=-6;i<=6;i++){
      const h=round(open*(62+reach+sin(t*11+i*23)*10-i*i*2))
      if(h<4)continue
      const z=x+i*4,col=abs(i)>2?pal[3]:pal[5]
      pix(c,z,y-h,col+'4e',4,h)
      pix(c,z,y-h*.75,col+'5f',i%2?1:3,round(h*.75))
      for(let j=0;j<3;j++){
       const r=(10+j*.31+i*.16+t*1.4)%1
       pix(c,z+j,y-h+13-r*32,col,i%2?1:2,3+round(6*(1-r)))
      }
     }
    })
    if(high)flourish(c,id,x,y,phaseAt(t,.21,1))
   }
  })
  for(const u of heroes){
   const el=$('u-'+u.id),x=parseFloat(el.style.left),y=parseFloat(el.style.top)
   const high=u.rank===4,lift=high?10:u.rank===3?5:0
   el.style.translate='0 -'+round(lift*p.span(t,.07,.34,.57,.89))+'px'
   const pal=high?hue(baseId(u.id)):gold
   const tile=el.querySelector(el.classList.contains('animated')?'.poseSheet':'.sprite')
   if(flash>0)tile.style.filter='brightness('+(1+flash*2)+') sepia('+flash+')'
   else tile.style.filter=''
   const rising=p.span(t,.07,.31,.60,.82)
   el.querySelector('.captainRank').style.opacity=1-rising
   alpha(air,rising,()=>{
    const z=y-parseFloat(el.style.height)-24-lift-round(9*rising)
    royal(air,x-1,z,u.rank,2)
    art.field.glint(air,x,z+2,3+6*flash,sun)
    for(const sign of [-1,1])dust(air,x+sign*14,z+8,ivory)
   })
   const rand=random(951)
   for(let i=0;i<(high?34:16);i++){
    const d=i%2?-1:1,q=phaseAt(t,.13+rand(24)*.01,.72+rand(28)*.01)
    const a=x+d*(7+(high?rand(48):rand(22))*sin(q*PI*.74)),z=y-6-q*(40+rand(74))
    const len=3+rand(4)
    if(!q||q===1)continue
    alpha(air,sin(q*PI),()=>{
     pix(air,a,z,pal[3],2,len);pix(air,a,z,pal[5],1,3)
     if(i%3===0&&q>.25&&q<.73)dust(air,a,z,ivory)
    })
   }
  }
 }
 // A column follows the slant of the perspective grid. The old etched
 // spear is stamped upright, with the same rune and metal as the row pass.
 function column(c,s,v){
  const {art}=battleArt,fx=art['mythics/signatures'],{alpha,smooth}=art.pixels
  const next=s.phase==='next',t=s.time
  alpha(c,next?1-smooth(t,1350,1750):smooth(t,848,1156),()=>{
   for(let i=0;i<7;i++){
    const {x,y}=art.field.foot(valley,v.column,i)
    art.field.tile(c,valley,v.column,i,sun,'#20296364')
    if(i!==v.lane)fx.rune(c,x,y-17,.97)
   }
  })
  if(!next||t<=806||t>=1730)return
  const [x,y]=view(v.column+.5,-.5+9*smooth(t,806,1580))
  c.save()
  c.translate(round(x),round(y/battleArt.scale()))
  c.transform(0,1,-1,0,0,0)
  alpha(c,1-smooth(t,1468,1730),()=>fx.spear(c,0,0,1.45,240))
  c.restore()
 }
 function play(b,t){
  const a=battleArt.art,p=a['ascend/props'],f=a['fables/detail'],j=a['journeys/detail']
  const {alpha,smooth}=a.pixels
  if(b.type==='cast')for(const id of b.data){
   const o=scene.orders[id],caster=b.board[id]
   if(!caster)continue
   const [x,y]=mid(caster.k)
   if(baseId(id)==='mermaid'){
    const listeners=(b.aid||[]).filter(e=>e.id===id&&e.heal)
    for(const e of listeners){
     const k=b.board[e.target].k,[z,h]=mid(k)
     for(let i=0;i<3;i++){
      const q=smooth(t,.03+i*.1,.57+i*.1)
      if(q&&q<1)f.tune(air,mix(x,z,q),mix(y,h,q)-17*sin(q*PI),t,i%2?sun:mint[4])
     }
     if(t>.6){
      const q=phaseAt(t,.6,1)
      j.splash(air,z,h+12,q,16,mint[4])
     }
    }
   }
   if(o.kind==='sentence'&&b.board[o.victim]){
    const [z,h]=mid(b.board[o.victim].k)
    for(let i=0;i<(o.amount-2)/2;i++){
     const q=smooth(t,.04+i*.1,.6+i*.1)
     if(q&&q<1)glyph(air,soul,mix(x,z,q),mix(y,h,q)-(23+i*12)*sin(q*PI),0,mint)
    }
    if(t>.55){
     wisp(air,z+13,h+8,t*8,20)
     glyph(air,soul,z+13,h-7,0,mint)
    }
   }
   if(o.kind==='monte')for(const k of [caster.k,o.k,o.second]){
    const [z,h]=foot(k)
    alpha(air,sin(PI*t),()=>{
     glyph(air,cloud,z-12*cos(PI*t),h-2-t*7)
     glyph(air,cloud,z+12*cos(PI*t),h-6-t*7)
    })
   }
  }
  if(b.type==='attack')for(const hit of b.data){
   if(!hit.guard&&!hit.heel&&!hit.pop)continue
   const [x,y]=mid(b.board[hit.v].k),age=elapsed-strikeTime(b,hit)
   alpha(air,p.span(age,-165,0,170,400),()=>{
    if(hit.guard)p.shield(air,x+(b.board[hit.v].foe?-11:11),y,13)
    else if(hit.pop)glyph(air,cloud,x,y+6-age*.04)
    else a.field.glint(air,x+(b.board[hit.v].foe?9:-9),y+12,10,ruby[4])
   })
  }
  if(b.type==='delayed')for(const e of b.data)if(e.phase==='sentence'){
   const [x,y]=foot(e.k)
   alpha(air,p.span(t,.08,.48,.69,.95),()=>{
    for(const d of [-1,1])wisp(air,x+d*14,y,t*10,round(12+32*sin(t*PI)))
    glyph(air,soul,x,y-18-36*(1-smooth(elapsed,0,b.contact)),0,mint)
   })
   a.field.fragments(air,x,y,phaseAt(elapsed,b.contact,b.duration),mint[4])
  }
  if(b.type==='move')for(const m of b.data.moves)if(m.phase==='slide'){
   const [x,y]=foot(m.from),[z,h]=foot(m.to)
   for(let i=0;i<6;i++){
    const q=phaseAt(t,.17+i*.05,.81+i*.05)
    if(q&&q<1)j.frostStar(air,mix(x,z,q)+sin(i*2)*7,mix(y,h,q),5-i%3)
   }
  }
  if(b.type==='outcome')for(const e of b.data){
   if(e.phase==='monte'){
    for(const k of e.tiles){
     const [x,y]=foot(k)
     alpha(air,sin(t*PI),()=>{
      for(let i=0;i<3;i++)glyph(air,cloud,x+16*cos(t*3+i*2),y-18*t+i*3)
     })
    }
    continue
   }
   const [x,y]=foot(e.k)
   alpha(air,p.span(t,0,.13,.7,1),()=>{
    if(e.phase==='coffin'){
     glyph(air,coffin,x,y-9,0,ruby)
     if(e.action==='broken')p.grit(air,x,y,t,17)
     else for(let d of [-1,1])j.bat(air,x+d*(7+t*19),y-10-t*44,t,d)
    }
    if(e.phase==='graft'){
     const grave=state.marks.find(g=>g.kind==='grave'&&g.id===e.donor)
     const [z,h]=grave?mid(grave.k):[x,y-64]
     j.linked(air,x,y-27,mix(z,x,t),mix(h,y-27,t))
     a.field.glint(air,x,y-27,11*sin(t*PI),mint[4])
    }
    if(e.phase==='harvest')for(let i=0;i<e.amount;i++){
     const q=smooth(t,i*.09,.85+i*.07)
     glyph(air,soul,x+(i%2?-1:1)*sin(q*PI)*(18+6*i),y-64+46*q,0,mint)
    }
   })
  }
 }
 return {mount,terrain,promotion,crown,aura,column,play,soul,coffin,cloud,wisp}
})()
