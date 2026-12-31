// Each entrance owns one home tile. Common cues last 620 ms. Rares add a reveal and a response in 830 ms.
import {R,F,PI,sin,cos,abs,min,max,rect,line,path,poly,oval,stamp,alpha,ramp,smooth,random} from './pixels.js'
import {shadow,pose,drawCel,fragments} from './field.js'
import {linen,ink,sun,gold,brass,mint,red,steel,ice,dust,star,leaf,splash,bat,vapor,rivet,flame,pool,fade,pulse,reflection,gleam,plane,pennon,feather,brickwork,wheel,hut,shard,tune} from './detail.js'

function reveal(c,id,x,y,t,a=.12,b=.52){
  const f=smooth(t,a,b)
  if(!f)return
  shadow(c,x,y,f)
  // Use a moving mask on the intact cel. The stone, surf and cloth follow
  // different edges, while the fighter keeps the original pixel grid.
  if(f>=1)return drawCel(c,pose(id),x,y)
  if(['earhart','leonardo','piper','mowgli','baba','wolf'].includes(id)){
    const dx=id==='baba'?13*(1-f):-16*(1-f)
    return alpha(c,f,()=>drawCel(c,pose(id,'walk',f*400),x+dx,y))
  }
  const r=random(219)
  c.save();c.beginPath()
  for(let j=-38;j<40;j+=3){
    const n=R(69*f+(r(12)-6)*sin(PI*f))
    if(n>0){
      if(id==='dracula'||id==='arthur'||id==='toothfairy')c.rect(x+j,y-69,3,n+1)
      else if(id==='lupin'||id==='gilgamesh')c.rect(x-n*.61,y-34+j,n*1.22,3)
      else c.rect(x+j,y-n,3,n+1)
    }
  }
  c.clip();drawCel(c,pose(id),x,y);c.restore()
}
function common(c,id,x,y,t){
  const g=fade(t,0,.19,.6,.94),q=smooth(t,.03,.8)
  if(id==='earhart'){
    const X=x-40+138*t,Y=y-52-16*sin(PI*t)-22*t
    alpha(c,g,()=>{
      oval(c,'#1a182780',X-6,y+2,18,3)
      for(let i=0;i<8;i++){
        const u=X-31-i*6,v=Y+4+sin(i*1.1+t*12)*3+i*1.4
        oval(c,'#8085a099',u,v,4+i,2+i*.55)
        oval(c,'#ffefced6',u-1,v-2,3+i*.64,1+i*.47)
      }
      plane(c,X,Y,t)
      gleam(c,X+12,Y-6,4*pulse(t,.2,.6),sun)
    })
    reveal(c,id,x,y,t)
    gleam(c,x+4,y-44,5*pulse(t,.48,.83),ice)
  }
  if(id==='hannibal'){
    alpha(c,g,()=>{
      pennon(c,x+11,y-3,smooth(t,.01,.29))
      reflection(c,x+9,y,20,'#ffa63499',.57)
    })
    const f=smooth(t,.12,.56)
    shadow(c,x,y,f)
    alpha(c,f,()=>drawCel(c,pose(id,t<.64?'walk':'idle',t*901),x-17*(1-f),y))
    dust(c,x,y,ramp(t,.41,.89),'#db9550')
  }
  if(id==='leonardo'){
    reveal(c,id,x,y,t)
    alpha(c,g,()=>{
      const X=x+34*t,Y=y-36-29*sin(PI*q)
      oval(c,'#30223879',X,y+3,20,3)
      path(c,ink,[X-17,Y+12,X-10,Y+10,X+14,Y-8],4)
      line(c,brass,X-16,Y+12,X+14,Y-8,2)
      poly(c,'#af5533',[X-20,Y+5,X-8,Y+8,X-13,Y+17,X-15,Y+11])
      for(const d of [-1,1]){
        const tip=Y-9-10*cos(t*17+d*.6)+d*4
        const edge=[X,Y,X+d*7,Y-9,X+d*26,tip-3,X+d*33,tip+4]
        for(let j=3;j>0;j--){
          const a=X+d*(4+j*7),h=mix(Y,tip,j/4)
          edge.push(a,h+9,a-d*4,h+6)
        }
        poly(c,ink,edge)
        poly(c,'#f1bb70',edge.map((n,i)=>i%2?n+1:n))
        path(c,'#804421',edge.slice(0,8),3)
        for(let j=1;j<4;j++){
          const a=X+d*(4+j*7),h=mix(Y,tip,j/4)
          line(c,brass,X+4*d,Y-5,a,h+8,2)
          rect(c,sun,a,h+7,2)
        }
      }
      rivet(c,X,Y,3)
    })
  }
  if(id==='lupin'){
    reveal(c,id,x,y,t,.2,.45)
    alpha(c,g,()=>{
      // A stolen jewel vanishes under the brim of a silk hat.
      const X=x+23+16*sin(PI*t),Y=y-28-33*sin(PI*t)
      stamp(c,{k:ink,b:'#205052',h:'#4fa392',g:gold,r:red,w:sun},[
        '..kkkkkkkkkk','..khhbbbbbbk','..khbbkkkkbk','..khbbkkkkbk','..khbbkkkkbk',
        '..krrrgggrrk','..krrrgwgrrk','kkkkkkkkkkkkkk','khhbbbbbbbbbbk','.kkkkkkkkkkkk'
      ],X-14,Y-10,2)
      const b=Y+7+R(24*(1-smooth(t,.24,.67)))
      if(t<.67)stamp(c,{k:ink,g:'#38ada6',w:sun,m:mint},[
        '..kkkkk','.kwmmggk','kwmmggggk','.kmggggk','..kmgkk','...kgk','....k'
      ],X-9,b,2)
      gleam(c,X-4,b+2,pulse(t,.37,.76)*8,mint)
    })
    gleam(c,x+10,y-33,6*pulse(t,.47,.78),mint)
  }
  if(id==='mowgli'){
    alpha(c,g,()=>{
      for(const [off,h,bend] of [[-14,34,-13],[-19,15,-9],[12,23,16],[19,30,3],[16,11,14]]){
        const d=Math.sign(off),a=x+off,b=bend+3*sin(t*14+h)
        const stem=[a,y,a+b*.14,y-h*.5*g,a+b*.6,y-h*.9*g,a+b,y-h*g]
        path(c,'#193e35',stem,3)
        for(let i=0;i<4;i++)leaf(c,stem[i*2],stem[i*2+1],i===1?-d:d,(6+(h+i*7)%8)*g,i%2?'#529441':'#a5bc42')
      }
    })
    reveal(c,id,x,y,t)
    alpha(c,g,()=>{for(let i=0;i<4;i++)leaf(c,x-19+i*12,y+1,i%2?-1:1,9*g)})
  }
  if(id==='mummy'){
    alpha(c,g,()=>{
      // A painted burial mask lifts clear as the linen unravels.
      const X=x+34*smooth(t,.25,.66),Y=y-47-26*q
      stamp(c,{k:ink,b:'#215079',g:gold,s:'#b5592b',w:sun,t:'#55cebd'},[
        '....kkkkk','..kkggwggkk','.kbbggtggbbk','kgggggwgggggk','kbbkwwgggkbbk',
        'kgggkkgkkgggk','kbbgswgsggbbk','kggsggsggsggk','kbbksgggskbbk',
        'kggbksgskbggk','kbbbkgtgkbbbk','kggbkgsgkbggk','.kkk.kgk.kkk'
      ],X-19,Y-12,3)
    })
    reveal(c,id,x,y,t,.08,.55)
    alpha(c,g,()=>{
      for(let j=0;j<2;j++){
        const p=[]
        for(let i=0;i<=12;i++){
          const u=i/12
          p.push(x-18+u*(32+36*q),y-9-j*11-20*q*u+6*sin(u*8-14*t+j))
        }
        linen(c,p)
      }
    })
    dust(c,x,y,ramp(t,.31,.9),'#cf9a56')
  }
  if(id==='pigs'){
    alpha(c,g,()=>brickwork(c,x+6,y-1,ramp(t,0,.46),ramp(t,.44,.94),3))
    reveal(c,id,x,y,t,.21,.53)
    dust(c,x+15,y,ramp(t,.51,.93),'#b06042')
  }
  if(id==='piper'){
    reveal(c,id,x,y,t,.03,.37)
    alpha(c,g,()=>{
      for(let i=0;i<3;i++){
        const X=x-26+96*t-14*i,Y=y+i*2-2+R(1.5*sin(t*36+i))
        oval(c,'#0d112791',X,Y+3,6,1)
        path(c,'#dc8d74',[X,Y,X-6,Y+1,X-10,Y-2,X-13,Y])
        oval(c,ink,X,Y,5,3);rect(c,'#92728b',X-3,Y-2,6,2)
        rect(c,ink,X+2,Y-4,3,3);rect(c,sun,X+4,Y-1)
        tune(c,x+20+i*11,y-22-32*q+6*sin(i+t*12),t,gold)
      }
    })
  }
  if(id==='puss'){
    const f=smooth(t,.04,.52)
    shadow(c,x,y,f)
    alpha(c,f,()=>drawCel(c,pose(id),x-15*(1-f),y-18*sin(PI*f)))
    alpha(c,g,()=>{
      const X=x+15+21*q,Y=y-7-37*abs(sin(PI*q))
      oval(c,'#170e2196',X,y,6,2)
      const w=1+4*abs(sin(t*21))
      oval(c,brass,X,Y,w+1,6);oval(c,gold,X,Y-1,w,5)
      rect(c,sun,X-1,Y-4,2,5)
      gleam(c,X+2,Y-4,5*pulse(t,.22,.56))
    })
    dust(c,x-5,y,ramp(t,.49,.85),'#986352',13)
  }
  if(id==='sandman'){
    alpha(c,g,()=>{
      const X=x+13,Y=y-35-14*g
      stamp(c,{g:'#d28740',s:sun,y:gold},['....yy....','..ysy.....','.ysy......','.syg......','syyg......','syyg......','gyyyg....y','gyyyyg..yy','.gyyyyyyy.','..ggyyyg..','....gg....'],X-11,Y-15,3)
      const r=random(77)
      for(let i=0;i<15;i++)rect(c,i%3?gold:sun,x-12+r(46),Y+((r(57)+t*63)%55),2,2)
      reflection(c,x,y,22,'#dda052ad')
    })
    reveal(c,id,x,y,t,.15,.54)
  }
  if(id==='tinker'){
    alpha(c,g,()=>{
      for(let j=-2;j<=2;j++){
        const X=x+j*10,Y=y-9-(2-abs(j))*6*g
        leaf(c,X,y,j>0?1:-1,12)
        oval(c,'#63336c',X,Y,7,11);oval(c,'#f3719c',X,Y-1,6,9)
        rect(c,'#ffc1aa',X-3,Y-7,4,6)
      }
      oval(c,gold,x,y-9,18,5);gleam(c,x+18,y-9,5*g)
    })
    const a=smooth(t,.07,.57)
    shadow(c,x,y,a);alpha(c,a,()=>drawCel(c,pose(id),x,y+6*(1-a)-7*pulse(t,.21,.75)))
  }
  if(id==='toothfairy'){
    alpha(c,g,()=>{
      oval(c,'#2c183998',x+5,y-1,24,5)
      const b=y-13-4*sin(t*6)
      stamp(c,{a:'#692b5a',b:'#c16887',c:'#f4b6ab',w:sun},[
        'aa...aaaaaaaa..aa','acaaacwwwwcccaaca',
        '.accwwwcccccccca.','.abcccccbcccccca.','.accccbcacbcccba.',
        'abccccccbcccccba.','aabccbbccccccbaa.','.acbbbcbbbbbbca..',
        'aa.aaaaaaaaaa.aa.'
      ],x-19,b-8,3)
      const lift=sin(PI*ramp(t,.02,.79)),X=x+18+13*q,Y=b-21-43*lift
      if(t<.54)stamp(c,{k:'#683455',s:'#e09da4',h:'#a5d6ef',w:'#fffeed'},[
        '..kk...kk','.kwwkkkwwk','kwwwwwwwwwk','kwhwwwwwwwk','khhwwwwwwhk',
        '.khwwwwwhk','.kswwhwhhk','.kshhkwhhk','..khk.khsk','..kk...kk'
      ],X-10,Y-9,2)
      else{
        oval(c,'#87383c',X,Y,10,11);oval(c,gold,X,Y-1,8,9)
        oval(c,brass,X,Y,6,6);oval(c,gold,X,Y-1,5,5)
        rect(c,sun,X-5,Y-8,6,2)
      }
      gleam(c,X-5,Y-7,9*pulse(t,.39,.74),sun)
    })
    reveal(c,id,x,y,t,.26,.57)
    gleam(c,x+11,y-39,6*pulse(t,.49,.82),'#ffb4e8')
  }
  if(id==='wolf'){
    const r=random(183)
    alpha(c,g,()=>{
      for(let i=0;i<25;i++){
        const w=r(64)*q,u=x-16+r(29)+w,Y=y-3-r(20)-(7+r(20))*sin(PI*q)
        line(c,i%2?'#c0793b':'#ffe289',u,Y,u+9,Y-4*sin(i+t*30),2)
      }
    })
    reveal(c,id,x,y,t,.11,.44)
    dust(c,x+16,y,ramp(t,.28,.88),'#b99563',29)
  }
}
function rare(c,id,x,y,t){
  const g=fade(t,0,.2,.62,.94),q=smooth(t,.02,.66),z=smooth(t,.39,.78)
  if(id==='achilles'){
    alpha(c,g,()=>{
      pool(c,x,y,39,g)
      const X=x+8+28*z,Y=y-22-7*sin(t*7)
      // A bronze shield with a repoussé horse, swept up out of the surf.
      for(const [w,k] of [[25,ink],[23,'#a54b25'],[21,gold],[18,'#74311f'],[16,'#184555']])oval(c,k,X,Y,w,w)
      stamp(c,{k:ink,g:gold,b:'#ad5732',h:sun},[
        '.....g..h','....hgggg','...hghgkg','..hgbhgggg','.hgbbhgkggg',
        '..gbghgk.hg','..bghgg....','.bghgggb','..hggggbg','..ggbbbbgg'
      ],X-11,Y-12,2)
      path(c,sun,[X-21,Y-4,X-17,Y-12,X-11,Y-18,X-4,Y-21],2)
      gleam(c,X+15*cos(q*4),Y-19*sin(q*4),7*g)
    })
    reveal(c,id,x,y,t,.32,.57)
    splash(c,x,y,ramp(t,.25,.94),29,mint)
    gleam(c,x-15,y-6,6*pulse(t,.57,.87))
  }
  if(id==='arthur'){
    alpha(c,g,()=>{
      const pull=smooth(t,.21,.51),X=x+4+6*pull,Y=y-40-28*pull
      reflection(c,x+6,y,36,'#77b5d69a')
      alpha(c,1-smooth(t,.39,.54),()=>{
        poly(c,ink,[X-6,Y-1,X+6,Y-1,X+5,Y+27,X,Y+37,X-5,Y+27])
        poly(c,'#8dafcb',[X-4,Y,X+4,Y,X+3,Y+26,X,Y+33,X-3,Y+26])
        poly(c,sun,[X-4,Y,X,Y,X,Y+31,X-3,Y+25])
        line(c,'#31497a',X+1,Y+4,X+1,Y+24)
        rect(c,ink,X-3,Y-16,7,18);rect(c,'#1b4476',X-1,Y-15,3,14)
        for(let j=1;j<4;j++)rect(c,gold,X-2,Y-4*j,5,1)
        rivet(c,X,Y-18,4);rivet(c,X,Y-18,2,ice)
        const guard=[X-14,Y-4,X-11,Y,X-5,Y-2,X,Y+1,X+5,Y-2,X+11,Y,X+14,Y-4]
        path(c,ink,guard,4);path(c,gold,guard,2)
        rivet(c,X,Y,3,'#49ada8')
        gleam(c,X-2,Y+8+14*sin(PI*pull),6*g,ice)
      })
      for(const d of [-1,1]){
        const a=x+d*24*z
        poly(c,ink,[a,y-20,a+d*13,y-17,a+d*23,y-3,a+d*16,y+2,a,y])
        poly(c,'#52648a',[a+d,y-18,a+d*12,y-15,a+d*20,y-4,a+d*14,y,a+d*2,y-2])
        path(c,'#b3d7e9',[a+d*2,y-17,a+d*12,y-14,a+d*16,y-9],2)
        path(c,'#55d4e6',[a,y-14,a+d*7,y-10,a+d*4,y-6,a+d*11,y-3],2)
        rect(c,'#6c7c9a',a+d*9,y-7,4,2)
        rect(c,'#223350',a+d*13,y-4,5,3)
      }
    })
    reveal(c,id,x,y,t,.39,.62)
    fragments(c,x,y,ramp(t,.36,.97),'#8ba1b5',8,36)
    gleam(c,x+13,y-45,7*pulse(t,.52,.84))
  }
  if(id==='baba'){
    const a=x-38+45*smooth(t,0,.34)+52*z
    alpha(c,g,()=>{
      hut(c,a,y,t*1.8);vapor(c,a+14,y-62,(t*1.24)%1,'#ba9181')
      reflection(c,a+5,y-4,16,'#ff9339a8')
    })
    reveal(c,id,x,y,t,.35,.61)
    dust(c,x+12,y,ramp(t,.38,.91),'#b29155',29)
  }
  if(id==='dracula'){
    alpha(c,g,()=>{
      for(const d of [-1,1]){
        const a=x+16*z*d
        poly(c,ink,[a,y,a,y-71,a+12*d,y-70,a+23*d,y-55,a+12*d,y])
        path(c,'#c07550',[a,y-68,a+d*11,y-68,a+d*20,y-54,a+d*10,y-3,a,y-3],2)
        poly(c,'#671632',[a,y-6,a,y-64,a+d*10,y-64,a+d*17,y-52,a+d*8,y-6])
        line(c,'#ad2036',a+d*3,y-61,a+d*2,y-7,3)
      }
      reflection(c,x,y,32,'#a21937')
    })
    reveal(c,id,x,y,t,.2,.58)
    alpha(c,fade(t,.3,.46,.66,.97),()=>{
      for(let j=0;j<5;j++){
        const f=ramp(t,.23+.04*j,.94)
        bat(c,x+(j*23-28)*f,y-27-f*(64-11*j)+sin(t*18+j)*4,t*2+j)
      }
    })
  }
  if(id==='gilgamesh'){
    alpha(c,g,()=>{
      const H=66*smooth(t,.01,.33)
      for(const d of [-1,1])for(let j=0;j<7;j++){
        const X=x+d*(14+24*z),Y=y-H+j*9
        if(Y>y-4)continue
        rect(c,ink,X-14,Y,29,10)
        rect(c,j%2?'#065176':'#187d8e',X-13,Y+1,27,8)
        rect(c,'#4abcae',X-12,Y+1,25,1)
        rect(c,'#002c4d',X+(j%2?-5:5),Y,2,9)
        if(!j||j===6)rect(c,gold,X-13,Y+2,27,4)
        else rect(c,'#ffd377',X+d*10,Y+3,3,3)
      }
      alpha(c,1-z,()=>stamp(c,{o:ink,b:'#9b3c24',y:'#f69521',g:gold,w:sun},[
        '.oo...ooooo...oo.','oyyoooyyyyyoooyyo','oyggygggggggyggyo','.oygyygggggyygyo.','.obyggyyyyyggybo.',
        '.obyowobgbowoybo.','..byyygggggyyyb..','..bygggooogggyb..','..obygwwowwgybo..','...obyggoggybo...','....obyygyybo....','......obgbo......','........o........'
      ],x-25,y-54,3))
      reflection(c,x,y,32,'#d69742c4')
    })
    reveal(c,id,x,y,t,.41,.66)
    dust(c,x+14,y,ramp(t,.35,.94),'#ca8248',30)
  }
  if(id==='odysseus'){
    const X=x-32+47*q+40*z,Y=y-17+4*sin(11*t)
    alpha(c,g,()=>{
      pool(c,X,y,43,g)
      line(c,ink,X,Y,X,Y-58,4);line(c,gold,X,Y,X,Y-57)
      pennonFlag(c,X,Y-56,t)
      for(let i=0;i<31;i++){
        const a=X-14+i+5*sin(i*.096),b=Y-44+3*sin(i*.11)
        rect(c,ink,a,b,1,30)
        rect(c,F(i/6)%2?'#ae3626':'#ffd991',a,b+1,1,27)
        rect(c,sun,a,b+1)
      }
      poly(c,ink,[X-36,Y-18,X-23,Y-9,X+18,Y-10,X+32,Y-24,X+28,Y-4,X+41,Y,X+25,Y+4,X-22,Y+4])
      path(c,'#b1492f',[X-32,Y-13,X-22,Y,X+21,Y,X+30,Y-17],5)
      path(c,gold,[X-33,Y-15,X-24,Y-7,X+20,Y-7,X+31,Y-20],2)
      for(let i=-2;i<=2;i++){
        const a=X+i*8
        line(c,'#f0b96c',a,Y-4,a-11+5*sin(t*22),Y+14,2);rivet(c,a,Y-5,2)
        const u=a-11+5*sin(t*22),b=Y+14-4*sin(t*17+i)
        rect(c,ice,u-4,b,6,2);rect(c,sun,u+2,b-3,2,2)
      }
    })
    reveal(c,id,x,y,t,.36,.65)
    splash(c,x+7,y,ramp(t,.39,.96),33)
  }
  if(id==='peter'){
    const u=smooth(t,.07,.68),X=x+75*(1-u),Y=y-50*(1-u)-23*sin(PI*u)
    alpha(c,g*.76,()=>{
      drawCel(c,pose(id,'idle',0,'#141733'),x+75*(1-q)**2,y+4)
      for(let i=0;i<7;i++){
        const p=ramp(t,.03+i*.035,.8+i*.027)
        const a=x+80*(1-p),b=y-19-29*(1-p)-33*sin(PI*p)+sin(i*6)*5
        gleam(c,a,b,(i%2?4:2)*sin(p*PI),mint)
      }
    })
    shadow(c,X,y,u)
    alpha(c,smooth(t,.04,.21),()=>drawCel(c,pose(id),X,Y))
    alpha(c,pulse(t,.46,.94),()=>feather(c,x+11+28*t,y-65+54*z,1,red))
  }
  if(id==='snowqueen'){
    alpha(c,g,()=>{
      reflection(c,x+6,y,42,'#85c9f2b0')
      for(let j=-3;j<=3;j++){
        const u=abs(j),a=x+j*11
        const h=(81-u*13)*fade(t,.02+u*.04,.3+u*.07,.49+u*.05,.77+u*.05)
        shard(c,a,y-3,9,h)
        gleam(c,a+2,y-h-2,pulse(t,.14+u*.05,.5+u*.05)*5,ice)
      }
    })
    reveal(c,id,x,y,t,.24,.55)
    fragments(c,x,y,ramp(t,.43,.94),ice,11,31)
  }
  if(id==='witch'){
    alpha(c,g,()=>{
      oval(c,'#2414349e',x+4,y,23,5)
      // Green smoke curls from a bubbling cauldron.
      for(let i=0;i<12;i++){
        const u=(i/12+t*1.5)%1,a=x+6+27*u+sin(u*9+t*6)*13,b=y-13-u*67
        const w=4+8*sin(u*PI)
        oval(c,'#193648',a,b,w+2,w)
        oval(c,'#316054',a,b-1,w,w*.87)
        oval(c,'#73ac52',a-2,b-3,w*.68,w*.53)
        rect(c,'#beed71',a-3,b-w+2,4,2)
      }
      stamp(c,{k:ink,s:'#473651',h:'#81718a',g:'#9fdb50',w:sun},[
        '....g...gg','..ggwggggggg','kkkkkkkkkkkkkk','khhhhhhhsssssk',
        '.kksssssssskk','.khhssssssssk','khhsssssssskkk','khssssssskkkkk',
        '.kssssskkkkkk','..kksskkkkkk','..kk.kkkk.kk'
      ],x+10,y-22,2)
    })
    const u=smooth(t,.28,.71)
    shadow(c,x,y,u);alpha(c,u,()=>drawCel(c,pose(id),x+19*(1-u),y-34*(1-u)))
    dust(c,x+9,y,ramp(t,.31,.93),'#4f8065',30)
  }
}
function pennonFlag(c,x,y,t){
  for(let j=0;j<19;j++){
    const h=y+2*sin(j*.25-t*18)
    rect(c,'#af241f',x+1+j,h,1,8-j*.33);rect(c,gold,x+j,h)
  }
}
export function summon(c,s,x,y,t){
  const {id}=s
  if(t>=.985||s.reduced){shadow(c,x,y);drawCel(c,pose(id),x,y);return}
  if(s.tier==='Rare')rare(c,id,x,y,t)
  else common(c,id,x,y,t)
}
