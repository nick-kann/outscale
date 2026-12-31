import {R,F,sin,cos,PI,min,max,rect,stamp,path,line,oval,poly,alpha,smooth,ramp} from './pixels.js'
import {pose,drawCel,shadow,glint,fragments} from './field.js'
import {light,dust,vapor,ink,sun,gold,red,brass,mint,ice} from './detail.js'
import {leaf,rivet,bottle,linked,bat,splash,pool,frostStar,colors,book,pennant} from './detail.js'
const pulse=(t,a=0,b=1)=>sin(PI*ramp(t,a,b))
function appear(c,id,x,y,t,dx=0,dy=0,walk=false,tint=''){
  const f=smooth(t,.07,.51)
  shadow(c,x+dx,y,f)
  alpha(c,f,()=>drawCel(c,pose(id,walk&&t<.77?'walk':'idle',t*732,tint),x+dx,y+dy))
}
// Keep the Commons close to their boots or a single small prop.
function alice(c,x,y,t){
  const f=smooth(t,.15,.61)
  appear(c,'alice',x,y,t,0,-9*(1-f))
  for(let i=0;i<3;i++){
    const u=ramp(t,i*.07,.84+i*.07),X=x+sin(PI*u+i*2)*22,Y=y-52+u*50
    alpha(c,pulse(u),()=>{
      const w=R(2+3*Math.abs(cos(u*6+i)))
      rect(c,ink,X-w,Y,w*2+2,14);rect(c,sun,X-w+1,Y+1,w*2,12)
      poly(c,i===1?ink:red,[X,Y+3,X+3,Y+6,X,Y+10,X-2,Y+6])
      rect(c,red,X-w+2,Y+2,1,2)
    })
  }
}
function hook(c,x,y,t){
  // A striped sail drops behind the feathered hat.
  const q=smooth(t,0,.32)*(1-smooth(t,.55,.94)),a=x-16,b=y-9-45*q
  alpha(c,q,()=>{
    pool(c,x,y,21,t)
    line(c,ink,a,b-3,a,y,3);line(c,brass,a,b-3,a,y)
    for(let i=0;i<31;i++){
      const w=R(i*.86)
      rect(c,ink,a+2,b+i,w+2)
      rect(c,F(i/5)%2?'#ba2942':'#f8ddab',a+3,b+i,w)
    }
    path(c,ink,[x-20,y-8,x-11,y-3,x+12,y-3,x+19,y-9],4)
    pennant(c,a,b,-1,t,'#2d263c',12)
  })
  appear(c,'hook',x,y,t,-6*(1-q)*(1-t))
  glint(c,x+14,y-28,4*pulse(t,.49,.89))
}
function houdini(c,x,y,t){
  appear(c,'houdini',x,y,t)
  const q=ramp(t,.24,.89)
  alpha(c,pulse(t,0,.94),()=>{
    for(const d of [-1,1]){
      const a=x+d*(4+16*q),b=y-22+19*q*q
      linked(c,a,b,a+d*8,b+3)
      path(c,ink,[a-3,b,a-3,b-6,a+1,b-8,a+4,b-5,a+4,b-2],3)
      path(c,ice,[a-3,b,a-3,b-6,a+1,b-8,a+4,b-5,a+4,b-2])
      rect(c,ink,a-4,b,10,8);rect(c,gold,a-3,b+1,8,6);rect(c,brass,a,b+2,2,4)
    }
  })
  glint(c,x,y-19,5*pulse(t,.17,.41))
}
function einstein(c,x,y,t){
  const f=smooth(t,0,.35)*(1-smooth(t,.56,.92))
  alpha(c,f,()=>{
    const a=x-22,b=y-43
    rect(c,ink,a-2,b-2,49,24);rect(c,'#a76940',a-1,b-1,47,22);rect(c,'#1e4145',a,b,45,19)
    const text=['11100000000000001110011','10000111000101001000001','11000000001111101000011','10000111001010101000010','11100000001010101110011']
    for(let j=0;j<5;j++)for(let i=0;i<23&&i<t*72;i++)
      if(text[j][i]==='1')rect(c,'#eee8ce',a+2+i*1.8,b+5+2*j-(i>19?4:0),2,2)
  })
  appear(c,'einstein',x,y,t,-6*(1-t))
  vapor(c,x+11,y-20,ramp(t,.32,.92),'#ded8bd',3)
}
function bunyan(c,x,y,t){
  const q=smooth(t,.29,.76)
  alpha(c,pulse(t,.02,.97),()=>{
    for(const d of [-1,1]){
      const X=x+d*(7+12*q)
      oval(c,'#21162787',X,y,10,2)
      rect(c,ink,X-7,y-14,15,14);rect(c,'#833b22',X-6,y-13,13,12)
      for(let j=-4;j<=5;j+=4)rect(c,'#cc8039',X+j,y-10,2,8)
      oval(c,ink,X,y-13,8,4);oval(c,'#ffd386',X,y-14,7,3);oval(c,'#ad6435',X,y-14,4,2)
      rect(c,gold,X-2,y-14,4)
    }
  })
  appear(c,'bunyan',x,y,t,0,-7*(1-smooth(t,.09,.36)))
  fragments(c,x,y,ramp(t,.32,.89),'#da964d',6,13)
}
function shere(c,x,y,t){
  appear(c,'shere',x,y,t,-12*(1-smooth(t,0,.72)),0,true)
  alpha(c,pulse(t),()=>{
    for(const off of [-19,-7,11,23]){
      const d=Math.sign(off),a=x+off+10*d*t
      for(let i=0;i<5;i++){
        const h=(1-t*.76)*(10+Math.abs((i*13+off)%19))
        const b=y-i%3,u=a+d*(t*16+3*i-7)
        poly(c,i%2?'#3c7138':'#234732',[a-3,b,a-2,b-h*.54,u,b-h,a+3,b-h*.42,a+3,b])
        line(c,'#c9b855',a,b-h*.47,u,b-h)
      }
    }
  })
  glint(c,x+14,y-16,3*pulse(t,.49,.78))
}
function spartacus(c,x,y,t){
  appear(c,'spartacus',x,y,t,0,0,true)
  // The shackles snap apart, then the loose ends hit the floor.
  const f=ramp(t,.26,.85)
  alpha(c,pulse(t,.01,.97),()=>{
    for(const d of [-1,1]){
      const q=d<0?f:f*.89,a=x+d*(5+35*q),b=y-25+23*q*q-17*sin(q*PI)
      linked(c,x+13*d,y-20,a,b)
      c.save();c.translate(R(a),R(b));c.scale(d,1)
      stamp(c,{k:ink,s:'#635669',h:ice,w:sun},[
        '..kkkkk','.khwwwhk','khskkkss','khk...k','ksk','ksskk.kh','.kshhhsk','..kkkkk'
      ],-2,-8,2)
      c.restore()
      for(let i=0;i<4;i++)rect(c,i%2?gold:sun,x+d*f*(10+7*i),y-23-22*sin(f*PI+i*.54),3,2)
    }
  })
  glint(c,x,y-22,pulse(t,.16,.44)*6)
}
function helsing(c,x,y,t){
  const f=smooth(t,.01,.77)
  alpha(c,pulse(t,.04,.84),()=>{
    for(const d of [-1,1])bat(c,x+20*f*d,y-15-37*f+t*d*7,t,d)
  })
  appear(c,'helsing',x,y,t,-6*(1-f),0,true)
  light(c,x+13,y-37,13*pulse(t,.33,.91),'#fff5aaa1')
  glint(c,x+14,y-40,5*pulse(t,.29,.92))
}
function mermaid(c,x,y,t){
  const f=smooth(t,0,.51)
  alpha(c,pulse(t),()=>{
    pool(c,x,y,24,t)
    for(let j=-4;j<=4;j++){
      const a=j*.27*f+.1,X=x+32*sin(a),Y=y-(32+3*sin(j*4))*cos(a)
      line(c,'#704576',x,y-4,X,Y,8)
      line(c,j%2?'#dd8ea7':'#ffddb6',x,y-6,X,Y,5)
      oval(c,'#f6b398',X+2,Y,4,3);rect(c,sun,X,Y-2,4,2)
    }
  })
  appear(c,'mermaid',x,y,t,0,8*(1-f))
  splash(c,x,y,ramp(t,.25,.98),14)
}
function bigfoot(c,x,y,t){
  const f=smooth(t,.05,.68)
  alpha(c,pulse(t),()=>{
    for(let d of [-1,1]){
      const X=x+d*17,Y=y-2
      oval(c,'#443026',X,Y,6,4)
      for(let i=-2;i<=2;i++)oval(c,'#513829',X+i*3,Y-6+i*d*.6,1.5,1.5)
      for(let j=0;j<3;j++)leaf(c,X+d*j,Y-3-5*j,d,10-j)
    }
  })
  appear(c,'bigfoot',x,y,t,-13*(1-f),0,true)
  dust(c,x,y,ramp(t,.42,.98),'#a18151',14)
}
function monster(c,x,y,t){
  // The charge leaps from the copper coil down to the neck bolts.
  const f=smooth(t,.01,.17)*(1-smooth(t,.62,.94)),frame=F(t*13)
  alpha(c,f,()=>{
    light(c,x,y-28,36,'#318ec6ac')
    stamp(c,{k:ink,w:sun,g:gold,b:brass,s:'#85b1c7'},[
      '....kkk','...kwwgk','....ksk','..kkkkkkk','.kwwggggbk','..kbbbbbk',
      '.kwgggggbk','..kbbbbbk','.kwgggggbk','..kkkkkkk','...kssk','..ksssskk','..kkkkkkk'
    ],x+22,y-70,2)
    const a=x+32,b=y-69,j=frame%3*4
    const arc=[a,b,a-7-j,b-5,a-18,b+3,a-15+j,b+4,x-2,b+17,x+7,b+15,x+1,y-38]
    path(c,'#315ca7',arc,6);path(c,'#63e4ff',arc,4);path(c,sun,arc,2)
    path(c,ice,[a-18,b+3,a-29,b-7,a-33-j,b-4,a-40,b-9-j],2)
    glint(c,a,b,4+j,ice)
  })
  appear(c,'monster',x,y,t,0,-3*pulse(t,.29,.48),false,t>.25&&t<.42?'#cafffbba':'')
  for(const d of [-1,1])alpha(c,pulse(t,.28,.76),()=>{
    const a=x+13*d,b=y-40
    path(c,ice,[a,b,a+7*d,b+3,a+5*d,b+9,a+12*d,b+16+frame%3*4],2)
    glint(c,a,b,5,sun)
  })
}
function tortoise(c,x,y,t){
  const f=smooth(t,.03,.63)
  alpha(c,pulse(t),()=>{
    pool(c,x,y,26,t)
    // A frog springs off the pad as the shell pushes through the reeds.
    const leap=ramp(t,.21,.8)
    const a=x+23,b=y-3+2*sin(t*11)
    stamp(c,{k:'#163544',g:'#45804e',h:'#a6d754',p:'#e76f89',w:sun},[
      '.....p','...pwp.p','..ppwwwp','...pppp','..hhhhhhh..hh','kggghhhhhhhgk','.kkgggggggkk','...kkkkkkk'
    ],a-10,b-10,2)
    stamp(c,{k:ink,g:'#509b40',h:'#cff66c',w:sun},[
      '...kk.kk','..khgkhwk','.khgggggk','kgghhhhhk','kgkgkkk','.kk.k.k'
    ],a-4+32*leap,b-19-25*sin(PI*leap),2)
  })
  appear(c,'tortoise',x,y,t,-10*(1-f),-3*pulse(t),true)
  splash(c,x-2,y,ramp(t,.13,.8),7)
}
// Rare. Each entrance uses a separate silhouette and a settling action.
function alexander(c,x,y,t){
  const g=smooth(t,.01,.38)*(1-smooth(t,.49,.96)),b=y-41-12*g
  alpha(c,g,()=>{
    light(c,x,y,32,'#ffca768a',.41)
    const X=x+16,Y=b-34
    rect(c,ink,X-2,Y,5,y-Y)
    rect(c,gold,X-1,Y,2,y-Y)
    pennant(c,X+1,Y+2,1,t,red,46)
    pennant(c,X+1,Y+19,1,t,'#922334',34)
    // Gilded warhorse finial, mane trailing over the two pennants.
    stamp(c,{k:ink,g:gold,h:sun,b:brass},[
      '....k....k','...khkkkggk','..khhhhgggk','.kgbggggkggk',
      'kkbbggggggggk','..kbgghgkkgbk','.kbggghk..kk','kkbgghhk',
      '.kbggggk','kbbbbbbbk','kghhhhhgk','.kkkkkkk'
    ],X-11,Y-18,2)
    glint(c,X+2,Y-14,5*pulse(t,.1,.55))
  })
  appear(c,'alexander',x,y,t,-18*(1-smooth(t,.04,.55)),0,true)
  dust(c,x,y,ramp(t,.29,.95),'#c79357')
}
function beowulf(c,x,y,t){
  const f=smooth(t,0,.49)
  alpha(c,pulse(t,0,.98),()=>{
    for(const d of [-1,1]){
      const a=x+d*(18+20*f),b=y-4-(d>0?36:22)*sin(PI*f)
      // Grendel's claw peels away in two halves.
      c.save();c.translate(R(a),R(b));c.scale(d,1)
      stamp(c,{k:ink,h:sun,b:'#96393c',g:'#d86d45',s:'#51253b'},[
        '...kk','..khhk','..kkhhk..kk','...kbgk.khhk','.k.kbgk.kkhk',
        'khkkgbkkkbgk','khkggbbgbbgk','kggbssbbbssk','kgbsssssssk',
        '.kbbssbssk','..kkbbbbsk','....ksssk','.....kkk'
      ],-12,-24,2)
      c.restore()
    }
  })
  appear(c,'beowulf',x,y,t,0,-18*(1-f))
  fragments(c,x,y,ramp(t,.41,.96),'#f4c88e',8,17)
}
function wheel(c,x,y,r,f){
  for(let j=0;j<3;j++)oval(c,[ink,'#b27842','#422637'][j],x,y,r-j,r-j)
  for(let j=0;j<8;j++){
    const a=f*5+j*PI/4
    line(c,'#d19b5a',x,y,x+(r-2)*cos(a),y+(r-2)*sin(a),2)
  }
  rivet(c,x,y,2)
}
function napoleon(c,x,y,t){
  const f=smooth(t,.03,.61),a=x-20
  alpha(c,pulse(t),()=>{
    line(c,ink,a,y,a,y-56,3);line(c,gold,a,y,a,y-56)
    for(let j=0;j<37;j++){
      const b=y-54+3*sin(t*9-j*.22)
      rect(c,['#3051a6','#fff5d9','#be2542'][F(j/13)],a+1+j,b,1,17)
      rect(c,gold,a+1+j,b+17)
    }
    wheel(c,x+22-19*(1-f),y-9,11,f)
  })
  appear(c,'napoleon',x,y,t,-14*(1-f),0,true)
  vapor(c,x-13,y-2,ramp(t,.37,.96),'#9a969c',5)
}
function holmes(c,x,y,t){
  const f=smooth(t,.03,.32)*(1-smooth(t,.65,.97))
  alpha(c,f,()=>{
    for(let d of [-1,1]){
      const a=x+22*d,b=y-(d<0?52:39)
      line(c,ink,a,y,a,b,4);line(c,'#626155',a,y-1,a,b+2)
      for(let i=0;i<11;i++){
        const X=a+sin(i*4+t*3)*15,Y=b+i*3-8
        rect(c,'#ffbc5966',X-3,Y,3+i%6,2)
        rect(c,'#ffc4518c',a+cos(i*5)*11,y-i%4,4)
      }
      poly(c,ink,[a-7,b-8,a,b-14,a+7,b-8,a+4,b+6,a-4,b+6])
      rect(c,'#ffad41',a-4,b-7,9,11);rect(c,sun,a-2,b-7,5,9)
      line(c,'#703c26',a,b-7,a,b+4)
    }
  })
  appear(c,'holmes',x,y,t,-7*(1-f)*(1-t),0,true)
  for(let d of [-1,1])vapor(c,x+14*d,y+1,ramp(t,.1,.92),'#abb6bd',4)
}
function nemo(c,x,y,t){
  const q=smooth(t,.03,.34),g=q*(1-smooth(t,.62,.95)),b=y-22-9*q
  alpha(c,g,()=>{
    pool(c,x,y,27,t)
    for(let j=0;j<5;j++)oval(c,[ink,brass,gold,'#503124','#164c69'][j],x,b,28-j*2,28-j*2)
    for(let j=0;j<10;j++){
      const a=j*PI/5+q*.67
      rivet(c,x+24*cos(a),b+24*sin(a),1)
      rect(c,ice,x+14*cos(a),b+14*sin(a),3,2)
    }
    for(let j=0;j<3;j++)rect(c,'#2e94ad',x-15,b-5+j*4,30)
  })
  appear(c,'nemo',x,y,t,0,6*(1-q))
  splash(c,x,y,ramp(t,.33,.98))
}
function jekyll(c,x,y,t){
  const f=smooth(t,.08,.74),a=sin(PI*f)
  for(const d of [-1,1]){
    const k=d===1?'#49c88a':'#ae4776'
    alpha(c,a*.78,()=>drawCel(c,pose('jekyll','idle',0,k),x+d*17*(1-f),y))
    light(c,x+d*10,y,18*a,k,.3)
  }
  appear(c,'jekyll',x,y,smooth(t,.27,.83))
  vapor(c,x+7,y-28,ramp(t,.42,.92),'#6ac674',3)
}
function frost(c,x,y,t){
  const f=smooth(t,0,.42),g=f*(1-smooth(t,.5,.94))
  alpha(c,g,()=>{
    for(const [off,h,d,w] of [[-21,27,-8,6],[-15,42,3,9],[19,19,10,5],[7,32,6,9],[-2,23,-9,7],[23,13,6,4]]){
      const a=x+off,b=y-h*g
      poly(c,'#245485',[a-w,y,a+d-w,b+7,a+d,b,a+d+w,b+4,a+w,y])
      poly(c,'#5faac9',[a-w,y,a+d-w,b+7,a+d,b,a+1,y-2])
      poly(c,ice,[a+d-w,b+7,a+d,b,a+d+w,b+4,a+d,b+11])
      line(c,sun,a+d-w,b+7,a+d,b)
    }
    frostStar(c,x,y-53,17*g)
  })
  appear(c,'frost',x,y,t,0,-20*(1-f))
  fragments(c,x,y,ramp(t,.52,.94),ice,7,14)
}
function perseus(c,x,y,t){
  const q=smooth(t,.02,.41),g=q*(1-smooth(t,.51,.92))
  alpha(c,g,()=>{
    for(const d of [-1,1])for(let j=0;j<2;j++){
      const p=[]
      for(let i=0;i<=17;i++){
        const f=i/17
        p.push(x+d*(20+j*12+7*sin(f*8+t*9+d*j)),y-f*(69-19*j+d*4)*g)
      }
      path(c,ink,p,6);path(c,t>.44?'#767686':'#31755d',p,4);path(c,t>.44?'#aea9ab':'#7eb676',p)
      const a=p.at(-2),b=p.at(-1)
      c.save();c.translate(R(a),R(b));c.scale(j===1?-d:d,1)
      stamp(c,{k:ink,h:t>.44?'#98939b':'#398059',w:t>.44?ice:gold},[
        '..kkkkkk','.khhhhhhk','khhkkhwhhkk','khhhhhhhhhk','.khhkkkkkkk',
        '.khhk.w..w','..khhkkkkk','..khhhhhhk','...kkkkkk'
      ],-5,-10,2)
      c.restore()
    }
  })
  appear(c,'perseus',x,y,t)
  glint(c,x+13,y-26,pulse(t,.24,.62)*9,ice)
  fragments(c,x,y,ramp(t,.47,.95),'#aba9ad',8,22)
}
// Both Legendary reveals have a horizon cue and a response underfoot.
function heimdall(c,x,y,t){
  const rise=smooth(t,.02,.48),g=rise*(1-smooth(t,.54,.95))
  alpha(c,g,()=>{
    // Aurora spills from a curling horn. Staggered trails catch the rider.
    for(let j=5;j>=0;j--)for(let i=0;i<94*rise;i++){
      const a=x+95-i,b=y-88-j*3+3*sin(i*.13+j+t*7)+.01*i*i
      if(i>62&&i%7===j)continue
      rect(c,colors[j]+'ba',a,b,3,4+j%2)
      if((i+11*j+F(27*t))%27===0)rect(c,sun,a,b,3,2)
    }
    stamp(c,{k:ink,g:gold,h:sun,b:'#b86030',s:'#467493',w:ice},[
      '....................kk','..................kkhgk','................kkghbbk',
      '..............kkhhgggbk','.............kswggbbbk','............kswssbggbk',
      '..kk.......khssskggbk','.khgk.....khgbskggbk','khgbgkkkkkhhgbkggbk',
      '.kbhhhhhhgggbkbbbk','..kkggggggbbkbbkk','....kkbbbbbbkkk','......kkkkkk'
    ],x+37,y-117,3)
    glint(c,x+94,y-109,6,sun)
  })
  const f=smooth(t,.24,.66)
  appear(c,'heimdall',x,y,smooth(t,.23,.69),42*(1-f),-47*(1-f),true)
  glint(c,x+12,y-42,8*pulse(t,.5,.96),gold)
}
function merlin(c,x,y,t){
  const f=smooth(t,.03,.46),g=f*(1-smooth(t,.58,.94))
  alpha(c,g,()=>{
    const b=y-31-36*f,p=[]
    light(c,x,y,41,'#72cbff9e',.33)
    for(let j=-3;j<=3;j++){
      const a=x+j*9,z=b+6*sin(j*9+1)+j*j*1.7
      p.push(a,z)
      poly(c,j%2?'#51399469':'#50bafa77',[x-7,y-2,a-4,z,a+5,z,x+8,y-2])
    }
    path(c,'#a483ff',p,2);path(c,ice,p)
    for(let j=0;j<p.length;j+=2)glint(c,p[j],p[j+1],4+sin(t*12+j),ice)
    for(const d of [-1,1]){
      const a=x+d*(13+16*f),z=y-10-26*f
      rect(c,'#633f74',a-6,z-8,13,19);rect(c,'#ecd38b',a-5,z-7,11,17)
      for(let k=0;k<4;k++)rect(c,'#88434b',a-3,z-4+3*k,5+k%2*2,1)
    }
  })
  appear(c,'merlin',x,y,smooth(t,.22,.74),0,-14*(1-f))
  alpha(c,pulse(t,.01,.89),()=>book(c,x,y-4+8*t,24,t))
  glint(c,x+14,y-30,7*pulse(t,.56,.99),ice)
}
const draw={alice,hook,houdini,einstein,bunyan,shere,spartacus,helsing,mermaid,bigfoot,monster,tortoise,alexander,beowulf,napoleon,holmes,nemo,jekyll,frost,perseus,heimdall,merlin}
export function summon(c,s,x,y,t){
  if(s.reduced||t>=1)return appear(c,s.id,x,y,1)
  draw[s.id](c,x,y,t)
}
