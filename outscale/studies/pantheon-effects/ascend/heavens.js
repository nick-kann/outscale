// Extra passes for the extended Mythic cut. All extents are native pixels.
// Painting is stateless so scrubbing and interruption are instantaneous.
import {R,F,min,max,sin,cos,PI,abs,rect,line,path,oval,poly,alpha,smooth,ramp,random,stamp} from 'mythics/pixels'
import {vertex} from 'mythics/field'
import {bolt} from 'mythics/sky'
const mix=(a,b,u)=>a+(b-a)*u
const rise=(t,a,b,d,e)=>smooth(t,a,b)*(1-smooth(t,d,e))
const ink='#11112a',bone='#fff9c9',gold='#ffb438',jade='#6bf5ce'
function ray(c,x,y,r,col){
  if(r<1)return
  poly(c,col,[x-r*1.4,y,x-2,y-2,x,y-r,x+2,y-2,x+r*1.4,y,x+2,y+2,x,y+r,x-2,y+2])
  rect(c,bone,x-1,y-3,2,7);rect(c,bone,x-4,y,9)
}
function reflection(c,x,y,w,t,col){
  const rng=random(128)
  for(let j=0;j<46;j++){
    const X=x+sin(j+t*6)*4+rng(w)-rng(w)
    rect(c,col,X,y+rng(19),3+rng(13),j%4?1:2)
  }
}
// Sweep a moving light front over actual projected joints on both banks.
function bevel(c,day,t,center,col){
  if(t<=0||t>=1)return
  for(let i=0;i<7;i++)for(let j=0;j<7;j++){
    const [x,y]=vertex(day,i+.05,j+.04),[u,v]=vertex(day,i+.94,j+.04)
    const d=Math.hypot(x-center[0],y-center[1])
    const g=max(0,1-abs(d-t*552)/84)
    alpha(c,g,()=>{
      line(c,col,x,y,u,v,2)
      rect(c,col,x+4,y+3,9+F((j*3+i*7)%17),1)
      path(c,col,[x+1,y+3,x,y+14,x+3,y+16])
    })
  }
}
// Three wing cels share a shoulder. Offset the two strokes as the eagle
// banks, with the far wing passing behind the white head and the tail.
const plumage={
  x:'#21152e',d:'#50253a',b:'#903f2a',r:'#cf6026',o:'#f6942d',
  g:'#ffca4e',h:'#fff0a1',w:'#fffce4',s:'#d6b59b',v:'#84607a'
}
const lift=[
 '....xx',
 '....xgxx',
 '.....xhgxx',
 '......xhhgxx',
 '.xxx...xwhhgxx',
 '..xgxxx.xhggggxx',
 '...xhggxxggooogggxx',
 '....xhhgggxroooogggxxx',
 'xx...xxhgggxbroooggghhxxxx',
 '.xgxx..xxgggoxbroogggghhhgxxxx',
 '..xgoxxxxgggooxbrrooggggghhhhggxxx',
 '...xhhgggggxorooxbrrooggggghhhhhhgxx',
 '....xxhggggoxbroooxbooggghgggghhhhggxx',
 '...xxdxxxxgooxbrroooxooggghhgggghhggogxx',
 '....xggggggxxrobbbrrooobroggghhggggoggggxx',
 '.....xxhhggoooxxbrddbbbroobrroggghhgooggooxx',
 '.......xxgggorooxdddbbbrroobbroogggoggggoogxx',
 '.......xdxxggoorbbxdddbbbrroobbrooggggoorrooox',
 '........xggxxbbrroobddxxddbbrobrrooroogggooobxx',
 '.........xxgggxxbbrbbxdddxdbbrrobbrroooborrobxx',
 '...........xxggrooxdbbbxxddxdbbrroobbbrrbbbdxxx',
 '.............xxxxbbbrxxdbbxdxxddbbrrobbddxxx',
 '................xgggxxdbbbxxdddxddbbbbdxx',
 '.................xxxxxggxxxxdddbxxddxxx',
 '......................xxx...xxxx..xx']
const glide=[
 'xx',
 '.xgxxx',
 'x.xhhgxxxx',
 '.xxxxggghgxxxxx..................xxxxxx',
 '..xggxxroogggghhxxxxxxxxxxxxxxxxxggghhgxxx',
 '...xxhggxxbroooogggggggggghhhhhhhhhhhhhhhgxx',
 'xx...xxhgggxxxxbbrooooggggggggghhhgggghhggogxx',
 '.xggxxxgggggoooxxbrroogoogghhgggghhgggggggoohgx',
 '..xxhhggggggggrooxxbbbrrooogghhggggoggoohggoogxx',
 '....xxxgggoooorrrbbxxxbbbbrrooggghhgooogggooobox',
 '.....xgxxxxxxxxxrrrbbbdxxbbroobrooggoogggoorrbxx',
 '......xxgggggggoooxxddddxxbbbroobroooggoorrbrrxx',
 '........xxxgggoorrbbxxdbbxxdbbroobbrroobbrbdbdx',
 '..........xdxxxxbbrrrbbxxddxxdbbrroobbbrbbddxx',
 '...........xggggxxdbbbrbbxxdbxxdbbbrrbddbxxx',
 '............xxxxgggxxxddxbbxxddxddbbbbdxx',
 '................xxxgggxxdxxbbxxxdddxxx',
 '...................xxxx...xxxx..xxx']
const sweep=[
 '...................................xxxx',
 '..............................xxxxxggggxxx',
 '...........................xxxghhhhhhghhhgxxx',
 '......................xxxxxghhhhhggggggghhgogxx',
 '.................xxxxxggghhhgggooggghhgggggoohgx',
 '..........xxxxxxxgggggggggooggoorrooggghggggoggx',
 '....xxxxxxgggghhgggggggoorroorobbrroogggoggoorox',
 '.xxxggghhhhhggggggooroorrbbbbrrobbrrooogoorrbbxx',
 'xggggggggooooorrrrbbbbbbrddbbrroobbrooobbrbddx',
 'xxxxxxrrrrbbxxxxxxxdddddddxxbbbrobbbrbbbddxxx',
 '....xxxxxxxxoogggooxxxddxxddxxxbbbddddxxx',
 '..xxggghhhhhggggoooorbbxxbbxddxxxxxx',
 '.xggggggggoorrrbbxxxbbrrbxxbbxx',
 '..xxxxxxxxxxxxxxggooxxxbbrrrbbxx',
 '.....xxgghhhgggggoorrrbxxxxbbbx',
 '...xxgggggooorrrbbbxxxxggggxxx',
 '..xxxxxxxxxxxxxxxgggggoorbbx',
 '........xxggggggooorbbxxxxx',
 '.......xxxxxxxxxxxxxxx']
const eagleBody=[
 '.........................xxxxxx',
 '......................xxxwhwwwwxx',
 '....................xxwwwwwwwwwwwx',
 '...................xwwwhhhwwwhhhhhx',
 '...............xxxxwwwwwwwsxxxggggxx',
 '............xxxogxwwwwwwssdxwgxdxhhgxx',
 '..........xxoghhxwwwwwsswwsxxxxggggoogx',
 '........xxrggggxwhwwswwwssvssxggooxxxgx',
 '......xxrogoorxwwswwwwssvvssvxxxxxxx.ox',
 '....xxggoorbbxwsswwwssvssvsvx........xx',
 '..xxrroobbrbxsvswwssvssvsvsx',
 'xxroobrrbbrbxvswwsvssvsvxvx',
 'xrbrrbrrbbbbxswvxssvxsvxxdx',
 '.xdbbbdbrrbbxvvxovxxovxbxx',
 '..xdddbbdbrrbxxgooggorobx',
 '...xxxddbbbrrbborogrorbx',
 '......xxxddbbbrrbrobbdx',
 '.........xxxddbbbbddxx',
 '............xxddxxxx',
 '...........xogx.xgox',
 '..........xgggx.xghgx',
 '..........xoxgx..xoxgx',
 '...........x.xx...x.xx']
const tail=[
 '...........xxxxxx',
 '.......xxxxwwwhhx',
 '....xxxwwwhhsssvx',
 '..xxwwwhhssvvvxxx',
 '.xwwhhssvxxwwwsx',
 'xwhssvxxwwwssvx',
 'xxxxxxwwssvxxx',
 '...xwhssxxxwsx',
 '..xwsxxxwwsvx',
 '..xxx.xwsvxx',
 '.....xsvxx',
 '.....xxx']
function eagle(c,u){
  const [near,far,dy]=u<.13?[sweep,glide,4]:u<.19?[glide,lift,2]:
    u<.28?[lift,glide,0]:u<.35?[glide,sweep,-3]:[sweep,glide,1]
  const x=R(156+121*smooth(u,.035,.47)),y=104+dy+R(12*smooth(u,.29,.45))
  c.save();c.translate(x,y)
  c.scale(-1,1)
  stamp(c,plumage,far,-100,10-far.length*2,2)
  c.scale(-1,1)
  stamp(c,plumage,tail,-64,6,2)
  stamp(c,plumage,near,-109,13-near.length*2,2)
  stamp(c,plumage,eagleBody,-36,-19,2)
  c.restore()
  return [x,y]
}

// Individual fissures open from the contact point, fork and cool in place.
// The low relief keeps even the bottom row clear of the grass.
const cracks=[
  [0,0,.425,.67,[0,0,7,-2,12,-1,10,-3,18,-6,21,-5,28,-9,32,-9]],
  [17,-6,.47,.61,[0,0,1,-3,6,-5,4,-6,9,-8]],
  [-3,0,.438,.76,[0,0,-8,1,-12,-2,-10,-3,-17,-4,-20,-8]],
  [2,1,.46,.71,[0,0,6,1,11,0,15,2,19,1]],
  [-9,0,.49,.63,[0,0,-4,-5,-3,-8,-7,-11]]
]
function impact(c,x,y,u){
  for(const [a,b,start,end,points] of cracks){
    if(u<=start||u>=end)continue
    const reach=2+2*F(smooth(u,start,start+.082)*(points.length/2-1))
    const hot=u<end-.08
    c.save();c.translate(R(x)+a,R(y)+b)
    alpha(c,1-smooth(u,end-.089,end),()=>{
      const p=points.slice(0,reach)
      path(c,'#382744',p,2)
      path(c,hot?'#ffbc54':'#a96039',p)
      for(let i=2;i<p.length;i+=4){
        rect(c,hot?bone:gold,p[i]-1,p[i+1]-1,hot?3:1)
        if(hot)rect(c,'#fffde4',p[i],p[i+1],2)
      }
    })
    c.restore()
  }
}
export function tempest(c,s,x,y){
  const u=s.reel,bank=s.day?134:119
  const f=rise(u,.055,.19,.34,.459)
  alpha(c,f,()=>{
    const [X,Y]=eagle(c,u)
    reflection(c,X,bank,92,u,'#ffd06a98')
    bolt(c,0,66,X-85,Y-21,ramp(u,.151,.24),11,4)
    bolt(c,420,40,X+75,Y-14,ramp(u,.21,.29),13,4)
  })
  impact(c,x,y,u)
  alpha(c,rise(u,.43,.49,.58,.8),()=>reflection(c,210,bank,183,u,'#fffadcbd'))
}
// A frozen trunk opens into the aurora. Draw wood from root towards tip
// and chase the new growth with a single edge of light.
function bough(c,points,w,u){
  const n=points.length/2-1
  for(let j=0;j<n;j++){
    const q=ramp(u,j/n,(j+1)/n)
    if(!q)break
    const [x,y,X,Y]=points.slice(j*2,j*2+4),a=mix(x,X,q),b=mix(y,Y,q)
    const r=max(1,w*(1-j/n))
    const bark=[x,y],count=5
    for(let k=1;k<=count;k++){
      const f=k/count,bend=sin(f*PI)*sin(.29*x+j)*min(9,w)*q
      bark.push(mix(x,a,f)+bend,mix(y,b,f)+.6*bend)
    }
    path(c,'#0d1a37',bark,r+2)
    path(c,'#1d5260',bark,r)
    path(c,'#448a7b',bark,1+F(r*.31))
    path(c,'#90dfac',bark,1)
    if(q<1)ray(c,a,b,4,jade)
  }
}
export function tree(c,s,x,y){
  const t=s.reel,g=rise(t,.027,.19,.67,.919),h=s.day?134:120
  alpha(c,g,()=>{
    const tip=smooth(t,.111,.431)
    for(const d of [-1,1]){
      const warp=p=>p.map((a,i)=>i%2?h-a:210+a*d)
      const run=(p,w,f)=>bough(c,warp(p),w,f)
      run([0,-1,14,24,2,54,19,72,18,97,33,118],14,smooth(t,.03,.244))
      run([7,-1,26,8,52,12,67,5,98,0,139,-2],8,smooth(t,.036,.358))
      run([9,41,28,48,43,65,66,69,89,89,129,95,178,112],9,tip)
      run([12,28,42,41,71,42,87,57,138,59,183,74],7,tip)
      for(const [i,j] of [[87,56],[44,65],[22,75],[101,90],[139,60]]){
        run([i,j,i-5,j+18,i+8,j+27,i+9,j+38],4,smooth(t,.225,.442))
      }
      // Tiny shelves of frosted needles emerge behind the tree tips.
      const rng=random(d<0?753:245)
      for(let j=0;j<32;j++){
        const a=rng(158)+23,b=F(a*.34)+42+rng(35)
        const X=210+d*a,Y=h-b,g=smooth(t,.16+a*.001,.31+a*.001)
        const w=9+rng(18),v=3+rng(5)
        alpha(c,g,()=>{
          rect(c,'#102e43',X,Y,w,v)
          rect(c,'#245961',X-4,Y-2,w+5,v)
          rect(c,'#33877a',X+1,Y-4,w-6,4)
          rect(c,'#4fad89',X+3,Y-6,w*.35,3)
          rect(c,'#a7f9b4',X+3,Y-6,w*.26)
          rect(c,'#a1e3aa',X+w-4,Y-3,5)
        })
      }
      for(let i=0;i<8;i++){
        const X=210+d*(32+i*19),Y=h-57-i%3*19
        const q=smooth(t,.207+i*.019,.441+i*.019)
        rect(c,'#95ffd88c',X,Y,1,(15+i%4*6)*q)
        ray(c,X,Y+(15+i%4*6)*q,4*q,jade)
      }
    }
    reflection(c,210,h,118,t,'#94facaad')
    for(const d of [-1,1])for(let j=0;j<3;j++){
      const a=d*(21+j*19),k=j*21+d*8
      const p=[210,h+7,210+a,154+k,210+a*1.45,171+k,
        210+a*1.35,182+k,210+a*2.05,207+k,210+a*2.32,231+k,
        210+a*2.1,246+k,210+a*2.7,272+k,210+a*2.62,307+k,210+a*3.3,345+k]
      alpha(c,.76,()=>bough(c,p,7,ramp(t,.32+j*.044,.63+j*.04)))
      for(const n of [4,7]){
        const x=p[2*n],y=p[2*n+1]
        const q=smooth(t,.32+j*.044+.035*n,.49+j*.04+.035*n)
        alpha(c,.6,()=>bough(c,[x,y,x-18*d,y+5,x-24*d,y+16,x-34*d,y+19],3,q))
      }
    }
  })
  bevel(c,s.day,ramp(t,.48,.84),[210,h],jade)
}
export function eclipse(c,s,x,y,t){
  const u=s.reel,Y=R(119-63*smooth(t,.04,.44)),h=s.day?134:120
  const f=rise(u,0,.125,.31,.55)
  // The moon uncovers the painted sun disk and lets day travel over stone.
  alpha(c,.72*f,()=>rect(c,'#1f122d',0,0,420,468))
  const moon=210+129*smooth(u,.258,.57)
  alpha(c,rise(u,.032,.105,.38,.54),()=>{
    oval(c,'#f79542',moon,Y,35,35);oval(c,'#ffedac',moon,Y,33,33)
    oval(c,'#23142b',moon+1,Y,32,32)
    ray(c,moon-31,Y+9,6+10*pulse(u,.218,.38),bone)
  })
  const light=rise(u,.31,.47,.655,.916)
  alpha(c,light,()=>{
    // Let sunlight ripple from the river up each seam. Fixed flecks of
    // sandstone brighten and dim in swaths as the light source moves.
    const rand=random(225)
    for(let j=0;j<7;j++)for(let i=0;i<7;i++){
      const [a,b]=vertex(s.day,i+.08,j+.09)
      const n=sin(i*1.18+j*.42-u*11)
      const w=21+rand(19)
      alpha(c,.58+.35*n,()=>{
        rect(c,'#fff19d',a,b,w,1)
        rect(c,'#ffe084ad',a+3,b+1,w*.72,2)
        for(let k=0;k<4;k++){
          const X=a+rand(34),Y=b+rand(27)
          rect(c,'#ffd66f87',X,Y,rand(13)+4,2)
          rect(c,'#fff5bd',X-1,Y,rand(5)+2)
        }
      })
    }
    for(const d of [-1,1])for(let j=0;j<2;j++){
      const X=210+d*(154-38*j),b=h-6+4*j,k=75-33*j
      poly(c,'#53213a',[X-11,b,X-6,b-k+10,X,b-k,X+7,b-k+10,X+12,b])
      poly(c,'#b6442a',[X-7,b,X-5,b-k+10,X,b-k+7,X+1,b])
      line(c,gold,X-d*5,b-k+9,X-d*10,b-2,2)
      poly(c,bone,[X-6,b-k+10,X,b-k,X+7,b-k+10])
      const shadow=X+d*(57+97*(1-u))
      poly(c,'#3b1c426b',[X-11,b+16,X+11,b+16,shadow+12,b+231,shadow-12,b+231])
    }
    reflection(c,210,h,130,u,'#fff6c9d5')
  })
  bevel(c,s.day,ramp(u,.29,.78),[210,h],bone)
}
const pulse=(t,a,b)=>sin(PI*ramp(t,a,b))
// Move night through the whole board and let a narrow moonlit edge precede
// the darkness. The board stays readable as its own low-key silhouette.
export function winterNight(c,s,x,y,t){
  const u=s.reel,front=smooth(u,.025,.32),recede=smooth(u,.667,.961)
  const wave=(front-recede),h=R(wave*556)
  if(!wave)return
  for(let i=0;i<140;i++){
    const v=h-48+20*sin(i*.159+u*7)+14*sin(i*.33)+6*cos(i*.94)+3*sin(i*2.16)
    if(v<=0)continue
    rect(c,'#010311c9',i*3,0,3,v)
    if(v<465){
      rect(c,'#05132c8c',i*3,v,3,6+3*sin(i))
      rect(c,'#5bc3bb62',i*3,v-1,3,1)
    }
  }
  for(let i=0;i<7;i++)for(let j=0;j<7;j++){
    const [X,Y]=vertex(s.day,i+.02,j),[U]=vertex(s.day,i+.98,j)
    if(Y<h-62)rect(c,'#3565738a',X,Y,U-X,1)
  }
  alpha(c,rise(u,.11,.29,.57,.89),()=>{
    // Scythe shaft is behind the cowl. Silver blade turns across the sky.
    const X=R(312+33*(1-smooth(u,.14,.46))),Y=R(27+12*sin(u*8))
    const A=X-67,B=Y+126
    line(c,'#070c1e',X+10,Y-15,A,B,9)
    line(c,'#4b3846',X+12,Y-15,A+2,B,5)
    line(c,'#928782',X+14,Y-15,A+4,B,1)
    for(let i=0;i<6;i++)line(c,'#cdb582',X-2-i*2,Y+13+i*4,X+8-i*2,Y+17+i*4,2)
    const pts=(k,p)=>poly(c,k,p.map((a,i)=>a+(i%2?Y:X)))
    pts('#060b19',[-11,8,-5,-5,34,-6,70,7,90,34,93,61,89,89,67,109,75,76,70,56,53,40,26,26,0,21])
    pts('#5d8690',[-8,7,2,-2,34,-4,67,10,85,33,91,59,86,87,70,105,78,78,71,53,46,33,13,21])
    pts('#c0e3cb',[3,14,27,17,58,35,77,54,81,77,70,104,77,79,70,55,50,38])
    path(c,'#e6f9d6',[X+32,Y+25,X+54,Y+38,X+71,Y+56,X+77,Y+78,X+71,Y+103],2)
    const q=smooth(u,.26,.52)
    ray(c,X+49+31*sin(q*2),Y+29+72*q,8,jade)
    reflection(c,220,s.day?134:120,127,u,'#54817f97')
  })
}
export function veil(c,s){
  if(s.id!=='reaper'||s.undo||s.reduced||s.phase!=='summon')return
  // Keep the UI and health pips above the dimmed fighters.
  alpha(c,.43*rise(s.reel,.15,.345,.59,.84),()=>rect(c,'#030717',0,0,420,468))
}
// A first pass above the ridge sets up the return dive of the original
// cloud ride. Staff collars and cloud shadows move with the visible rider.
export function summit(c,s,x,y,u,cumulus,draw,pose){
  const show=rise(u,.005,.122,.409,.65)
  alpha(c,show,()=>{
    const X=206,Y=109
    for(const d of [-1,1]){
      const pts=[0,22,0,-58,15,-48,23,-45,26,-32,35,-39,44,-16,53,-26,66,-11,79,-18,89,0,130,2,172,22]
      poly(c,'#784045',pts.map((a,i)=>i%2?a+Y:X+a*d))
      for(let j=0;j<6;j++){
        const a=X+d*(4+j*15),b=Y-42+j*9
        poly(c,'#b55e39',[a,b,a+d*8,b+6,a+d*13,Y+9,a+d*2,Y-5])
        line(c,gold,a,b,a+d*3,b+6,2)
      }
      for(let i=0;i<3;i++)cumulus(c,X+d*(81+38*i+u*77),117-12*i,.82,!s.day)
    }
    // Ruyi Jingu Bang extends from the mountain before contracting home.
    const height=104*rise(u,.047,.145,.235,.39)
    const top=Y-height
    if(height>0){
      rect(c,ink,X-10,top,21,height)
      rect(c,'#752236',X-8,top+1,17,height)
      rect(c,'#d53727',X-6,top+2,9,height)
      rect(c,'#ff9851',X-5,top+3,2,height-3)
      for(const i of [0,6,12,29]){
        if(i>=height)break
        rect(c,ink,X-11,top+i,22,6)
        rect(c,'#e58325',X-10,top+i,20,5)
        rect(c,'#ffde63',X-8,top+i,11,4)
        rect(c,bone,X-6,top+i,4,3)
      }
      ray(c,X-7,top+9,7,bone)
    }
    reflection(c,210,s.day?134:120,80,u,'#ffd558ba')
  })
  if(u<.321){
    const v=smooth(u,.01,.318),a=-53+537*v,b=100-47*sin(v*PI)
    const where=q=>[-53+537*q,100-47*sin(q*PI)]
    const marks=[]
    for(let i=0;i<=18;i++)marks.push(...where(max(0,v-i*.023)))
    path(c,'#d47b26',marks,6);path(c,'#ffe488',marks,4);path(c,bone,marks,2)
    for(let i=1;i<6;i++)cumulus(c,...where(max(0,v-i*.033)),.77-i*.09,!s.day)
    cumulus(c,a,b,.9,!s.day)
    draw(c,pose('wukong'),a,b-6,false,.76)
    oval(c,'#2216317d',a,211+18*sin(PI*v),31,6)
  }
  const reach=ramp(u,.79,.988)
  bevel(c,s.day,reach,[x,y],gold)
  if(reach>0&&reach<1)for(let i=0;i<5;i++){
    const d=i-2,X=x+reach*(194-26*abs(d)),Y=y+reach*d*32
    oval(c,'#7a3e314a',X,Y,24,6)
    cumulus(c,X,Y-11, sin(reach*PI)*.72,!s.day)
  }
}
// Unfold an enormous second lotus on the far bank while the fighter
// still fits inside the original, playable foreground flower.
export function sanctuary(c,s,u,flower){
  const g=rise(u,.035,.239,.57,.887),q=smooth(u,.04,.48)
  alpha(c,g,()=>{
    const x=288,y=127
    const rng=random(311)
    for(let j=0;j<28;j++){
      const a=rng(124)-62,Y=y-12-rng(97)
      const X=x+a+R(sin(j+u*7)*9)
      rect(c,'#ffa53364',X-9,Y,18+rng(28),3)
      rect(c,'#ffeca5ad',X,Y-1,5+rng(13),1)
    }
    oval(c,'#d05c2c',x,y-45,52,52)
    oval(c,'#f9b044',x,y-47,50,50)
    oval(c,bone,x,y-49,46,46)
    for(const d of [-1,1]){
      const X=x+174*d
      for(let i=0;i<3;i++){
        const b=y-76+i*25,w=41+i*8
        rect(c,'#703035',X-16,b,32,24)
        for(const k of [-1,0,1])rect(c,gold,X+k*10-2,b+6,5,13)
        poly(c,'#482a34',[X-w,b-6,X-21,b-11,X,b-25,X+21,b-11,X+w,b-6,X+w+7,b-10,X+w-2,b+1,X-33,b+3,X-w-8,b-10])
        path(c,gold,[X-w-8,b-10,X-w,b-5,X-17,b-11,X,b-25,X+17,b-11,X+w,b-5,X+w+8,b-10],3)
      }
      ray(c,X,y-105,6,gold)
    }
    for(const side of [false,true])flower(c,x,y,1.97*q,q,side)
    reflection(c,288,135,145,u,'#ffbc69ed')
    reflection(c,288,132,62,u,'#fffec8dd')
  })
  const front=ramp(u,.284,.9)
  if(front===0||front===1)return
  for(const d of [-1,1])for(let i=0;i<7;i++){
    const f=rise(front,.064*i,.064*i+.15,.47+.057*i,.56+.07*i)
    if(f<=0)continue
    const X=d<0?22:553,Y=196+54*i
    oval(c,'#78433296',X,Y,18*f,4)
    for(const side of [false,true])flower(c,X,Y,.39*f,f,side)
    rect(c,'#ffdb80b8',X+(d<0?19:-61),Y-1,41*f,2)
  }
}
