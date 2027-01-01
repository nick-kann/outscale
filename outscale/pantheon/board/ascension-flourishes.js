// Rank IV echoes a fighter's own entrance or signature, behind their intact
// pose. The caller supplies the two sides, promotion clock and fade envelope.
function ascensionHue(id){
 switch(id){
  case 'blackbeard':case 'horseman':case 'gingerbread':case 'puss':case 'shere':case 'billy':
  case 'minotaur':case 'beowulf':case 'bunyan':case 'pigs':case 'cerberus':return amber
  case 'genghis':case 'leonidas':case 'joan':case 'alexander':case 'spartacus':case 'zorro':
  case 'hook':case 'hannibal':case 'suntzu':return scarlet
  case 'wolf':case 'mowgli':case 'bigfoot':case 'tortoise':case 'peter':case 'robin':
  case 'medusa':case 'monster':case 'jekyll':case 'witch':case 'lupin':case 'tinker':return jade
  case 'tin':case 'invisible':case 'pegasus':case 'helsing':case 'perseus':case 'musashi':
  case 'napoleon':case 'earhart':case 'werewolf':case 'houdini':case 'snowqueen':return sky
  case 'baba':case 'aladdin':case 'cheshire':case 'sandman':case 'piper':case 'toothfairy':
   return ['#24152f','#4a2961','#83509c','#bb79d9','#ffbbfa','#fff0dc']
  case 'mermaid':case 'nemo':case 'ahab':case 'einstein':case 'tesla':case 'alice':
   return ['#151b35','#164168','#0d8297','#3fcfdd','#92fcff','#f1fff5']
  default:return gold
 }
}

function ascensionFlourish(c,id,x,y,t,d,open){
 const a=battleArt.art,f=a['fables/detail'],j=a['journeys/detail'],p=a['ascend/props']
 const e=a['eight/detail'],k=a['twelve/detail'],r=a['crossroads/detail']
 const {stamp,rect,path,oval,poly,smooth,alpha}=a.pixels
 const {ink,brass,sun,ice,mint,red}=f,g=f.gold
 const lift=sin(t*PI),u=round(19+21*open),v=round(-12-26*open-6*lift)
 // Draw in whole source pixels outwards from the sole. Keep the crest
 // above the head and the underfoot rank markers free of prop details.
 c.save()
 c.translate(round(x),round(y));c.scale(d,1)
 const colors={k:ink,b:brass,w:sun,g,y:'#ffe183',r:red,m:mint,i:ice,s:'#58617f',a:'#397994',p:'#a35fd6',h:'#4a2546',l:'#43a271'}
 function cel(rows,X=u,Y=v,size=2){
  stamp(c,colors,rows,X-round(rows[0].length*size/2),Y-round(rows.length*size/2),size)
 }
 function stroke(points,col,shine,width=3){
  path(c,ink,points,width+2);path(c,col,points,width);path(c,shine,points)
 }
 function spray(col){
  for(let i=0;i<6;i++){
   const q=(t+i*.17)%1
   f.gleam(c,u+14*sin(i*4+t*7),-8-65*q,(2+i%3)*sin(PI*q),col)
  }
 }
 function standard(col){
  const tip=-55*open
  stroke([u,0,u,tip],brass,g,2)
  j.pennant(c,u+2,tip+4,1,t,col,22)
  f.rivet(c,u+1,tip,3)
 }
 switch(id){
  // Ancient armies. Follow the same metals, standards and shield
  // devices as the portraits. A spear catches the light before it locks.
  case 'leonidas':
   stroke([u+5,0,u+7,v-15],brass,g,2)
   cel(['..k..','.kwk.','.kwsk','kwisk','kkskk','..k..'],u+8,v-19)
   for(let i=1;i>=0;i--)e.shield(c,u-7+16*i,-13-i*5-5*lift,11-i)
   break
  case 'achilles':
   for(let i=0;i<2;i++){
    const h=v-12+i*23
    stroke([u+10,h,u-8,h+12],brass,g,2)
    cel(['...kk','..kwk','.kwik','kwisk','kkssk'],u+11,h)
    f.gleam(c,u+13,h-5,6*lift)
   }
   p.shield(c,u-5,-14-4*lift,14,'#285071')
   break
  case 'alexander':
   standard(red)
   j.pennant(c,u+2,-55*open+18,1,t,'#9e2534',16)
   cel(['....k....k...','...kwkkkkgk','..kwwwwgggk','.kbgggggkgkk',
    'kkbbggggggggk','..kbggwgkkgbk','.kggggwk..kk','kkbggwwk',
    '.kbggggk','kbbbbbbbk','kggwwwwgk','.kkkkkkk'],u,-55*open-8)
   break
  case 'hannibal':
   f.pennon(c,u-5,0,open,'#ae3733')
   f.shard(c,u+8,1,10,18*open,ice,5)
   f.shard(c,u-5,2,8,28*open,ice,-3)
   break
  case 'joan':
   standard('#376cbb')
   for(let i=0;i<3;i++)r.heart(c,u-8+10*i,-9-53*((t+i*.32)%1),i===1?2:1)
   break
  case 'genghis':
   standard('#844528')
   for(let i=0;i<4;i++)r.hoof(c,20+10*i,-4+3*(i%2),1,smooth(t,i*.1,.22+i*.1))
   f.dust(c,u,0,t,'#c18040',11)
   break
  case 'suntzu':
   k.ribbon(c,[14,-20,u-4,-11,u+11,-19,u,v],3,'#a52d3f',g)
   // Wax seal and rollers from Divide.
   cel(['.kkkkkkkkkkk.','kgbgggggggbgk','.kbwwwwwwwbk','.kgwrwwwwrgk','.kgwrwrrwrgk',
    '.kgwrwrwwrgk','.kgwrwwwrwgk','.kgwwwwwwggk','.kgwwrrrgggk','kgbgrrgrrgbgk',
    '.kkkrrrrrkkk','....rr.rr','....r...r'])
   break
  case 'spartacus':{
   const h=-24-22*lift+21*t*t
   j.linked(c,12,-20,u,h)
   cel(['..kkkkk.','.kiwwwik','kiskkkss','kik...k','ksk','ksskk.ki','.kisiiik','..kkkkk'],u+6,h)
   a.field.fragments(c,u+12,h,t,g,6,16)
   break
  }
  case 'arthur':
   p.blade(c,u,-5-16*open,1,.86)
   f.gleam(c,u-2,-17-45*open,8*lift,ice)
   r.rose(c,u,-10,2)
   break
  case 'perseus':{
   const h=v+10
   for(const [radius,col] of [[15,ink],[14,g],[12,brass],[11,ice],[9,'#5085a0']])oval(c,col,u,h,radius,radius)
   for(const n of [-3,3])line(c,u-7+n,h+5,u+5+n,h-7,ice,2)
   f.gleam(c,u+8*sin(t*6),h-7,8*lift)
   r.wing(c,u-14,h+10,1,18,open)
   break
  }
  case 'odysseus':
   if(d===1)f.horse(c,u+2,0,t)
   else{standard('#246f74');e.shield(c,u,-18,13)}
   break
  case 'gilgamesh':
   stroke([u,0,u,v-20],brass,g)
   cel(['..kk..k..kk..','.kygkkgkkgyk','kygbrgwgrbgyk','kwgbbgwgbbgwk','kwgbggwggbgwk',
    'kygbrgwgrbgyk','.kygkkgkkgyk','..kk..k..kk'],u,v-7)
   p.grit(c,u,0,t,14)
   break
  case 'minotaur':
   for(let i=0;i<3;i++){
    const b=-6-16*i*open
    stroke([u-12,b,u+10,b,u+10,b-13,u-5,b-13,u-5,b-7,u+3,b-7],brass,g,3)
   }
   f.dust(c,u,0,t)
   break
  case 'cyclops':
   p.grit(c,u,0,t,18)
   cel(['...kkkkk...','..kiiiiskk.','.kiaaaaaskk','kiasssaassi','kaasssssask','kasskhhsssk',
    '.ksshhsssk.','..kkkkkkk..'],u,-12-32*lift)
   break
  case 'medusa':
   for(let i=0;i<2;i++){
    const a=u-8+14*i,b=v-17+i*22
    k.snake(c,[a,-5,a-7,-16,a+5,-24,a-4,-31,a+5*sin(t*10+i),b],1)
   }
   break
  case 'pegasus':
   for(let i=0;i<4;i++){
    const q=(t+i*.24)%1,b=-69+62*q,X=u+10*sin(q*6+i)
    r.feather(c,X-6,b,X+8,b-13,5)
   }
   break
  case 'beowulf':
   // The two halves of Grendel's grasp pull apart.
   cel(['...kk.......','..kwwk','..kkwwk..kk','...kbgk.kwwk','.k.kbgk.kkwk',
    'kwkkgbkkkbgk','kwkggbbgbbgk','kggbhhbbbhhk','kgbhhhhhhhk','.kbbhhbhhk','..kkbbbbhk','....khhhk','.....kkk'],u,-16-30*lift)
   a.field.fragments(c,u,-13,t,g,9,17)
   break
  // Seafarers, marksmen and machines.
  case 'ahab':
   j.splash(c,u,-4,t,12)
   p.chain(c,11,-8,u,-24,8)
   stroke([u,-21,u+6,v-12],'#6e8498',ice)
   cel(['.....k...','....kwk..','...kwiak.','..kwiisk.','.kwiisssk','kwwkiskkk','kk.kisk..','...kkk...'],u+7,v-13)
   break
  case 'hook':
   j.pool(c,u,-1,15,t)
   j.linked(c,u,v-21,u,v-7)
   cel(['..kkkk.......','.kgyygk','..kiik','..kiik....k','..kiik...kwk',
    '..kwik..kiik','..kwikkkkksk','..kswiisssk','...ksssssk','....kkkkk'],u,v+2)
   break
  case 'blackbeard':
   f.vapor(c,u+6,v+12,t,'#9e96a8')
   k.muzzle(c,u+6,v,lift)
   cel(['..........kk..','..kkkkkkkkisk.','.ksiiiiiiiisk.','kassssssssask.','kkhhhhhhhhhhk.',
    '..kkkkkkkkisk.','..........kk..'],u-4,v)
   f.wheel(c,u-6,v+10,9,t*5)
   break
  case 'napoleon':
   stroke([u,-4,u,v-13],brass,g,2)
   for(let i=0;i<24;i++){
    const h=v-11+2*sin(i*.3-t*12)
    rect(c,ink,u+i+2,h,1,18)
    rect(c,['#2f56a3',sun,'#c73747'][floor(i/8)],u+i+2,h+1,1,15)
    rect(c,g,u+i+2,h+16)
   }
   f.wheel(c,u,-12,11,t*7)
   break
  case 'nemo':
   f.pool(c,u,-3,14,t)
   for(const [radius,col] of [[14,ink],[13,brass],[12,g],[10,ink],[9,'#146888']])oval(c,col,u,v,radius,radius)
   for(let i=0;i<8;i++)j.rivet(c,u+12*cos(i*PI/4+t),v+12*sin(i*PI/4+t),1)
   for(let i=0;i<3;i++)line(c,u-5,v-4+4*i,u+5,v-4+4*i,ice)
   j.splash(c,u,-2,t,8)
   break
  case 'billy':
   for(let i=0;i<3;i++){
    const h=-12-18*i-16*lift,X=u+i*5-6
    cel(['.kkk.','kwggk','kwgbk','kggbk','kggbk','kggbk','kbbbk','kwggk','kkkkk'],X,h)
    f.gleam(c,X-4,h-8,4*lift)
   }
   break
  case 'robin':case 'helsing':{
   const hunt=id==='helsing'
   if(hunt)j.bat(c,u,-22-52*t,t)
   else for(let i=0;i<6;i++)e.leaf(c,u+sin(i*12+t*9)*13,-4-70*((t+i*.17)%1),1.6,i%2?1:-1)
   for(let i=0;i<(hunt?1:2);i++){
    const X=u-5+i*13,h=v-9+i*12
    stroke([X,h,X,h+31],hunt?'#7498b1':brass,hunt?ice:g,2)
    cel(['...k...','..kwk..','..kik..','.kwisk.','kwiissk','kkkikkk'],X+1,h)
    cel(['..k.k..','.krkrk.','krbkbrk','krbkbrk','kb.k.bk'],X+1,h+28)
    if(hunt)f.gleam(c,X,h-5,lift*7,ice)
   }
   break
  }
  case 'david':{
   const h=v-9*lift
   stroke([13,-19,u-8,h+8,u,h,u+7,h+4,u+10,h+19],brass,g,1)
   cel(['..kkkk..','.kwiisk.','kwiaassk','kiasassk','kasssssk','.kshhhk.','..kkkk..'],u,h)
   p.grit(c,u,-2,t,14)
   break
  }
  case 'musashi':
   for(let i=0;i<2;i++){
    const q=smooth(t,.13*i,.36+.13*i),b=-26+14*i
    const slash=[u-20,b,u+q*8,b-10*q,u+q*17,b-26*q]
    stroke(slash,i?red:'#6885b5',sun,2)
    f.gleam(c,u+q*17,b-26*q,5*lift,i?red:ice)
   }
   break
  case 'zorro':{
   // Keep his mark readable on the other side too.
   if(d<0){c.translate(2*u,0);c.scale(-1,1)}
   const points=[u-11,v-8,u+11,v-8,u-11,v+12,u+11,v+12]
   for(let i=0;i<3;i++){
    const q=smooth(t,i*.14,.15+i*.14)
    if(!q)break
    const [A,B,X,Y]=points.slice(2*i)
    stroke([A,B,mix(A,X,q),mix(B,Y,q)],red,sun,3)
   }
   r.rose(c,u,-11,2)
   break
  }
  case 'earhart':
   f.vapor(c,u-13,v+17,t,'#ddd9cd',7)
   f.plane(c,u+15*t,v-6,t,1,1)
   break
  case 'leonardo':
   stroke([u-9,-3,u-9,v,u+9,v,u+9,-21*open],brass,g,1)
   f.wheel(c,u,v,11,t*8)
   f.wheel(c,u+9,-22*open,6,-t*10)
   break
  case 'tin':
   cel(['..kkkkkkk..','.kiwwiiiak.','kiasssssaak','kiwiiiiiiak','kassssssaak','kiwiiiiiiak',
    'kassssssaak','.kaiiiaaak.','..kasssak..','...kkkkk...'],u,v+6)
   for(let i=0;i<3;i++)j.rivet(c,u-8+i*8,v+5,2)
   f.gleam(c,u+6,v-2,6*lift)
   break
  case 'tesla':case 'monster':{
   const live=id==='tesla'
   cel(['....kkk....','...kwwgk','....ksk','..kkkkkkk','.kwwggggbk','..kbbbbbk',
    '.kwgggggbk','..kbbbbbk','.kwgggggbk','..kkkkkkk','...kssk','..ksssskk','..kkkkkkk'],u,v)
   const seed=floor(t*12)
   a.field.arc(c,u,v-10,10,-35,seed,live?'#5386ff':'#3fc48e',4)
   if(live)a.field.arc(c,u,v-10,u+15,-8,seed+8,'#8ddfff',3)
   else r.heart(c,u+6,-13,2)
   break
  }
  case 'einstein':
   for(let i=0;i<3;i++){
    const trail=[]
    for(let n=0;n<=16;n++){
     const q=n/16*open
     trail.push(9+43*q,-8-i*6-31*q-17*sin(q*PI))
    }
    path(c,[ice,g,red][i],trail,2)
   }
   f.gleam(c,u+11,v-8,lift*8)
   break
  case 'holmes':
   j.vapor(c,u,-2,t,'#a4aec0')
   stroke([u,v,u+14,v+21],brass,g,4)
   for(const [radius,col] of [[12,ink],[11,g],[9,ink],[8,'#346386']])oval(c,col,u,v,radius,radius)
   path(c,ice,[u-5,v+1,u-3,v-4,u+1,v-5],2)
   f.gleam(c,u+5,v-9,6*lift)
   break
  case 'invisible':
   f.vapor(c,u,v+15,t,'#b0c5d9',11)
   alpha(c,.5+.5*cos(t*10),()=>cel(['...kkkkkkk...','..kiaaaassk..','..kasssshsk..',
    '..kaaaasssk..','kkkkkkkkkkkkk','.............','.kkkkk.kkkkk.','kiisskkkiissk','.kssk...kssk.','..kk.....kk..']))
   break
  case 'nightingale':
   j.vapor(c,u,v,t,'#d69759')
   e.lamp(c,u,v,t)
   r.heart(c,u,-13-8*lift,2)
   break
  case 'houdini':
   j.linked(c,11,-12,u,v+6)
   cel(['..kkkkk..','.kiiiisk.','kiskkksk.','kisk..kk.','kisk.....','kkkkkkkkk','kwgggggbk',
    'kyggkkgbk','kgggkkgbk','kggggggbk','kkkkkkkkk'])
   f.gleam(c,u+7,v-8,5*lift,ice)
   break
  // The supernatural cast.
  case 'baba':
   if(d===1)f.hut(c,u+3,0,t)
   else{
    j.vapor(c,u,v,t,'#b185cc')
    for(let i=0;i<5;i++)f.leaf(c,u+10*sin(i+t*8),-55*((t+i*.21)%1),i%2?1:-1,11)
   }
   break
  case 'cerberus':
   p.chain(c,10,-7,u-6,v+5,11)
   f.flame(c,u,-6,t,1.5)
   cel(['.k.........k.','khk.k...k.khk','khhhkkkkkhhhk','.khhhhhhhhhk',
    '.kkyrhhhrykk','..khyhhhyhk','..kshkkkhsk','...kwhhhwk','...kwhhhwk','....krrrk','.....kkk'])
   break
  case 'cheshire':
   j.vapor(c,u,v+16,t,'#b563c9',7)
   cel(['..yy.....yy..','.ybyy...yyby.','..gg.....gg..','.............','k...........k',
    'kwkk.....kkwk','.kwwkkkkwwwk.','..kwgwwgwgk..','...kkwwwkk...','.....kkk.....'],u,v+6*sin(t*8))
   break
  case 'horseman':
   f.flame(c,u,v-4,t,1.5,true)
   cel(['......kk.....','.....kh......','...kbbrbbk...','..kggygyggk..','.kgggygygbgk.',
    'kbgygygygygbk','kbkkggyggkkbk','kbkwkgggkwkhk','kbgkkgygkkgbk','kbgbkkkkkbgbk',
    '.kbgkwkwkgbk.','..kbbgggbhk.','....kkhkk....'])
   break
  case 'dracula':
   j.vapor(c,u,-5,t,'#a72e57')
   for(let i=0;i<4;i++){
    const q=(t+i*.23)%1
    j.bat(c,u+11*sin(q*6+d),-7-q*76,t+i*.17)
   }
   break
  case 'mummy':
   for(let i=0;i<3;i++){
    const pts=[]
    for(let n=0;n<=14;n++){
     const q=n/14
     pts.push(9+45*q*open,-8-i*14-17*q+6*sin(q*8-13*t+i))
    }
    f.linen(c,pts)
   }
   break
  case 'frost':
   for(let i=0;i<3;i++){
    const q=(t+i*.33)%1
    j.frostStar(c,u+10*sin(q*7),-10-q*60,6+6*sin(q*PI))
   }
   f.reflection(c,u,-3,19,ice)
   break
  case 'snowqueen':
   for(let i=0;i<3;i++)f.shard(c,u-11+12*i,-4,9,(i===1?56:28+i*4)*smooth(t,i*.065,.35+i*.065),ice,3*i)
   j.frostStar(c,u+2,v-8,11*lift)
   break
  case 'jekyll':
   j.vapor(c,u,v+1,t,d===1?'#97e278':'#a66aba',9)
   cel(['..kkkkk..','..kbbbk..','..kkkkk..','...kik...','..kwiik..','.kwiiisk.',
    d===1?'kwmlmmllk':'kwppipppk',d===1?'kimlllllk':'kippppphk','.kassssk.','..kkkkk..'])
   break
  case 'midas':
   for(let i=0;i<5;i++){
    const q=(t+i*.2)%1
    e.coin(c,u+12*sin(PI*q*3),-6-62*q,q*4,5+i%3)
   }
   break
  case 'sandman':
   for(let i=0;i<17;i++)rect(c,i%3?g:sun,u+sin(i*5)*14,v+(i*11+t*49)%43,2,2)
   cel(['....yy....','..ywy.....','.ywy......','.wyb......','wyyb......','wyyb......',
    'byyyb....y','byyyyb..yy','.byyyyyyy.','..bbyyyb..','....bb....'])
   break
  case 'werewolf':
   oval(c,ink,u,v-8,15,15);oval(c,ice,u,v-8,14,14)
   for(const [A,B] of [[-4,-8],[7,-3],[3,7]])oval(c,'#7da9d2',u+A,v-8+B,3,2)
   for(let i=0;i<3;i++)stroke([u+3+i*6,v-15,u-11+i*6,v+4,u-13+i*6,v+15],'#a2273c',red,2)
   break
  case 'witch':
   f.flame(c,u,-5,t,1.6,true)
   cel(['.k...........k.','kpk..kkkkk..kpk','khhkkhhhhhkkhhk','khhhkgghggkhhhk',
    '.khhkgkkkgkhhk.','..khkhggghkhk..','...khkkkkkhk...','...kkhkkkhkk...','.....kk.kk.....'],u,v+5*sin(t*15))
   break
  // Fables, forests and travelers.
  case 'aladdin':
   for(let i=0;i<40;i++){
    const X=12+i*open,h=-8+4*sin(t*10-i*.18)
    rect(c,ink,X,h,2,13)
    rect(c,i%9===0?g:'#773da6',X,h+1,2,10)
    rect(c,g,X,h+1,2,2)
    rect(c,g,X,h+10,2,1+i%4)
   }
   spray(g)
   break
  case 'alice':
   for(let i=0;i<3;i++){
    const q=(t+i*.33)%1
    cel(['.kkkkkk.','kwwwwwwk','krwwwwwk','kwwrwrwk','kwwrrrwk','kwwwrwwk',
     'kwwwwwwk','kwwwwwrk','.kkkkkk.'],u+9*sin(q*PI*3),-10-64*q)
   }
   break
  case 'lupin':
   cel(['..kkkkkkkkkk..','..kaassssssk','..kasskkkksk','..kasskkkksk','..kasskkkksk',
    '..krrrgggrrk','..krrrgwgrrk','kkkkkkkkkkkkkk','kaassssssssssk','.kkkkkkkkkkkk'])
   cel(['..kkkkk..','.kwmmllk','kwmmllllk','.kmllllk','..kmlkk','...klk','....k'],u,v+12+20*(1-open))
   f.gleam(c,u-5,v+8,5*lift,mint)
   break
  case 'mermaid':
   j.splash(c,u,-2,t,10,mint)
   for(let i=0;i<4;i++)f.tune(c,u+11*cos(i+t*8),-15-54*((t+i*.24)%1),t,i%2?mint:g)
   break
  case 'piper':
   for(let i=0;i<3;i++){
    const X=16+29*t+i*10,h=-7+2*sin(t*19+i)
    path(c,'#dc8d74',[X,h,X-7,h+1,X-10,h-2,X-13,h])
    oval(c,ink,X,h,6,4);rect(c,'#99798e',X-4,h-3,7,3)
    rect(c,ink,X+2,h-5,3,3);rect(c,sun,X+4,h-1)
    f.tune(c,u+i*9-9,v+8*sin(t*8+i*2),t)
   }
   break
  case 'puss':
   r.rose(c,u,v,2)
   r.feather(c,u-8,v+13,u+16,v-16,5,'#ed5349')
   e.coin(c,u,-7-13*lift,t*4)
   break
  case 'pigs':
   f.brickwork(c,u,0,smooth(t,0,.55),smooth(t,.68,1),4)
   break
  case 'toothfairy':
   if(t<.54)cel(['..kk...kk..','.kwwkkkwwk','kwwwwwwwwwk','kwiwwwwwwwk','kiiwwwwwwik',
    '.kiwwwwwik','.kswwiwiik','.ksiikwiik','..kik.kisk','..kk...kk'])
   else e.coin(c,u,v,t*2,8)
   f.gleam(c,u-6,v-6,8*f.pulse(t,.39,.74),'#ffafe8')
   break
  case 'tinker':
   spray(mint)
   for(let i=0;i<3;i++){
    const X=u-11+i*11,h=-8-10*open*(i===1?1:.5)
    f.leaf(c,X,-1,i%2?-1:1,12)
    oval(c,'#63336c',X,h,7,10);oval(c,'#f3719c',X,h-1,6,8)
    rect(c,'#ffc1aa',X-3,h-7,4,6)
   }
   break
  case 'peter':
   for(let i=0;i<4;i++){
    const q=(t+i*.24)%1
    f.feather(c,u-10+9*sin(q*PI*3),-5-67*q,1,i===2?red:'#81d46a')
   }
   break
  case 'gingerbread':
   for(let i=0;i<8;i++)r.crumb(c,u-16+4*i,-5-4*i,(t+i*.31)%1,1)
   cel(['..kkkkk..','.kbgggbk.','kbggyggbk','kgkgwgkgk','kgggggggk','kgwwwwwgk','kbgggggbk','.kbbbbbk.','..kkkkk..'])
   break
  case 'wolf':
   for(let i=0;i<3;i++){
    const h=-14-i*13+3*sin(t*9+i)
    stroke([8,h,21,h-3,u,h,u+10,h-5,u+7,h-10,u+3,h-8],'#6098a9',ice,2)
    e.leaf(c,u-10+23*t,h-9,1.4,1,true)
   }
   break
  case 'mowgli':case 'bigfoot':
   for(let i=0;i<3;i++){
    const X=u-11+10*i,h=(i===1?42:28)*open
    const stem=[X,0,X-4,-h*.45,X+5,-h*.75,X+8+4*sin(t*8),-h]
    path(c,'#183831',stem,3)
    for(let n=0;n<4;n++)f.leaf(c,stem[n*2],stem[n*2+1],n%2?1:-1,10,n%2?'#79ad45':'#36a764')
   }
   if(id==='bigfoot')r.heart(c,u,v-3,2)
   else cel(['..kk.kk..','.kggkggk.','kkygkgykk','kgkkkkkgk','kkkgggkkk','..kgggk..','.kgggggk.','..kkkkk..'],u,v)
   break
  case 'tortoise':
   j.pool(c,u,-2,17,t)
   cel(['.....r.......','...rwr.r','..rrwwwr','...rrrr','..yyyyyyy..yy','kllyyyyyyyylk','.kklllllllkk','...kkkkkkk'],u,-10)
   cel(['...kk.kk.','..kylkywk','.kylllllk','kllyyyyyk','klklkkk','.kk.k.k'],u+10*t,-20-24*lift)
   break
  case 'shere':
   for(let i=0;i<3;i++){
    const X=u+i*8
    poly(c,ink,[X,v-13,X+4,v-11,X-7,v+21,X-12,v+28])
    line(c,X+1,v-9,X-8,v+20,g,2)
    f.leaf(c,X-9,-6,i%2?-1:1,13)
   }
   break
  case 'bunyan':
   p.grit(c,u,-3,t,14,brass,g)
   rect(c,ink,u-10,-17,21,16);rect(c,'#803619',u-9,-15,19,13)
   for(let i=-7;i<=7;i+=4)rect(c,'#cd7638',u+i,-14,2,11)
   oval(c,ink,u,-16,11,5);oval(c,g,u,-17,9,4);oval(c,brass,u,-17,6,2)
   rect(c,g,u-2,-17,4)
   stroke([u-12,-19,u+9,v-6],brass,g)
   cel(['..kk..kkk..','.ksikkwiik.','kiwiisiwwik','kiiwiiiiiik','kiasiiiaask','.kkkassssk.','....kkkkk..'],u+6,v-2)
   break
 }
 c.restore()
}
