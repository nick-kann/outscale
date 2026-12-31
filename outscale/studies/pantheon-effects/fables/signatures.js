// Public playback adapter. Floor, actors, foreground and status pips are separate passes.
import {R,F,abs,sin,cos,PI,min,max,rect,line,path,poly,oval,alpha,random,stamp,ramp,smooth} from './pixels.js'
import {shadow,foot,tile,glint,fragments} from './field.js'
import {atCell} from './events.js'
import {linen,mix,ink,sun,gold,brass,mint,red,steel,ice,amethyst,dust,star,leaf,splash,bat,vapor,rivet,flame,pool,fade,pulse,reflection,gleam,plane,pennon,feather,brickwork,wheel,hut,tune,horse} from './detail.js'
const cell=(s,k)=>foot(s.day,...atCell(k))
const mark=(c,s,k,col=gold)=>{if(k!=null)tile(c,s.day,...atCell(k),col,col+'25')}
const ward='#86e5ff',scarlet='#ff6b52',lime='#98f086'
function cross(c,x,y,f=1){
  alpha(c,f,()=>{
    for(const d of [-1,1]){
      line(c,ink,x-6,y-6*d,x+6,y+6*d,5)
      line(c,scarlet,x-5,y-5*d,x+7,y+7*d,3)
      line(c,sun,x-4,y-4*d,x+8,y+8*d)
    }
  })
}
function shield(c,x,y,n=1,k=ward){
  poly(c,ink,[x-12,y-10,x,y-13,x+13,y-10,x+11,y+5,x,y+15,x-10,y+6])
  poly(c,'#1c466f',[x-10,y-9,x,y-11,x+11,y-9,x+9,y+4,x,y+12,x-8,y+4])
  path(c,k,[x-9,y-8,x,y-11,x+9,y-8,x+8,y+3,x,y+10,x-8,y+3,x-9,y-8],2)
  for(let j=0;j<n;j++)rect(c,sun,x-2*n+4*j+1,y-5,2,8)
  rect(c,sun,x-8,y-8,5,2)
}
function breakShield(c,x,y,n,q){
  if(q<=0||q===1)return
  for(const d of [-1,1]){
    const u=X=>x+d*X
    const a=u(14*q),b=y+10*q*q
    alpha(c,1-smooth(q,.4,1),()=>{
      c.save();c.beginPath();c.rect(a+(d<0?-14:0),b-17,14,32);c.clip();shield(c,a,b,n);c.restore()
    })
  }
  fragments(c,x,y,q,ward,6,17)
}
function heart(c,x,y,q){
  alpha(c,q,()=>stamp(c,{o:ink,w:'#ffe6ba',r:'#ff5963',b:'#b1264e'},[
    '.ooo.ooo.','owrrorrro','owrrrrrro','orrrrrrbo','.orrrrbo.','..orbbo..','...obo...','....o....'
  ],x-9,y-8,2))
}
function flight(c,a,b,q,k,draw,h=26){
  if(q<=0||q>=1)return
  const point=f=>[mix(a.x,b.x,f),mix(a.y,b.y,f)-sin(PI*f)*h]
  const [x,y]=point(q)
  for(let i=1;i<6;i++){
    const [u,v]=point(max(0,q-i*.044))
    rect(c,k,u,v+(i%2?2:-1),i<3?3:2,2)
  }
  draw(x,y)
}
function shaft(c,a,b,t,impact){
  const f=ramp(t,impact-307,impact)
  if(!f||f>=1)return
  const dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)
  const x=mix(a.x,b.x,f),y=mix(a.y,b.y,f)-24-sin(PI*f)*10
  const point=(u,z=0)=>[x+(dx*u+dy*z)/l,y+(dy*u-dx*z)/l]
  const prev=point(-19)
  line(c,ink,...prev,x,y,3);line(c,gold,...prev,x,y)
  poly(c,sun,[...point(-4,-3),...point(4),...point(-4,3)])
  line(c,red,...prev,...point(-15,2),2)
}
function snowbank(c,x,y,g,t){
  if(!g)return
  alpha(c,g,()=>{
    reflection(c,x,y,26,'#8fdcfdba')
    // Build a bank of overlapping frost-covered boulders from bottom to top.
    const blocks=[[-16,0,10],[-2,0,12],[14,0,11],[-12,12,11],[7,13,13],
      [17,18,7],[-2,26,12],[-15,25,6],[5,36,7]]
    for(const [dx,h,w] of blocks){
      const q=smooth(g,h/61,.35+h/61)
      if(!q)continue
      const X=x+dx,Y=y-5-h*q,H=(w+4)*q
      oval(c,'#182849',X,Y-H*.48,w+1,H*.73)
      oval(c,'#3469a0',X,Y-H*.57,w,H*.58)
      oval(c,'#83cef0',X-2,Y-H*.71,w-2,H*.42)
      rect(c,'#e7ffff',X-w+3,Y-H,w+2,3)
      rect(c,ice,X-w+2,Y-H+2,3,6*q)
      rect(c,'#b5ffff',X+w-4,Y-H+1,2,4*q)
      gleam(c,X+1,Y-H,4*max(0,sin(t*.015+dx)),ice)
    }
  })
}
function route(c,a,b,k){
  const d=Math.hypot(b.x-a.x,b.y-a.y)
  if(d<1)return
  const p=(u,v)=>[a.x+((b.x-a.x)*u-(b.y-a.y)*v)/d,a.y-6+((b.y-a.y)*u+(b.x-a.x)*v)/d]
  for(let j=16;j<d-6;j+=11){
    const points=[...p(j-5,-4),...p(j,0),...p(j-5,4)]
    path(c,ink,points,4);path(c,k,points,2)
  }
}
function terrain(c,s,v,at){
  const {id,reduced}=s,{view:r,time:t,order:o}=v
  if(id==='pigs'||id==='wolf'){
    const wall=[...r.before,...r.marks].find(m=>m.kind==='cover')
    if(wall){
      const {x,y}=cell(s,wall.k)
      const built=r.marks.includes(wall),fall= built?0:id==='wolf'?ramp(t,432,849):ramp(t,v.steps.length?524:629,1091)
      if(fall<1){
        mark(c,s,wall.k,'#e19063')
        brickwork(c,x,y-6,built?smooth(t,187,913):1,fall)
      }
      dust(c,x,y,fall,'#aa5c44',24)
      if(built&&!reduced)dust(c,x,y,ramp(t,593,1143),'#d38a6a',18)
    }
  }
  if(id==='snowqueen'){
    const build=r.marks.length>0,src=build?r.marks:r.before
    for(const [i,m] of src.entries()){
      const {x,y}=cell(s,m.k),q=build?smooth(t,353+i*147,878+i*177):1-smooth(t,382+i*171,1060+i*162)
      if(q>.08)mark(c,s,m.k,ice)
      if(!build&&!reduced)alpha(c,pulse(t,301,1628),()=>pool(c,x,y-5,24,t*.001))
      snowbank(c,x,y,q,reduced?0:t)
      if(!reduced)fragments(c,x,y,ramp(t,502+i*160,1146+i*162),ice,7,22)
    }
  }
  if(id==='odysseus'){
    const conceal=r.horses[0],release=!v.cast&&r.opening.find(u=>u.k===v.revealSquare)
    const k=conceal?.k??release?.k??o.k
    const {x,y}=cell(s,k)
    if(!release||t<806)mark(c,s,k,conceal||release?gold:scarlet)
    if(!conceal&&!release){cross(c,x,y-15,fade(t,328,585,1245,1590));return}
    const f=release?1-smooth(t,395,820):smooth(t,111,594)
    const X=x+(release?39*(1-f):-32*(1-smooth(t,196,880)))
    alpha(c,f,()=>horse(c,X,y,t/1190))
    if(!reduced)dust(c,x,y,ramp(t,433,1121),'#ba8860',21)
  }
}
export function backdrop(c,s,v,at){
  const {id,reduced}=s,{time:t,caster,order:o,view:r}=v,a=at(caster)
  mark(c,s,caster.k,'#efc264')
  for(const m of v.steps)if(t>185)mark(c,s,m.to,m.clash?scarlet:ward)
  if(o.k!=null&&o.k!==caster.k&&id!=='odysseus'&&id!=='pigs'&&id!=='snowqueen')mark(c,s,o.k,v.target?.foe?scarlet:mint)
  for(const k of [o.landing])if(k!=null&&id!=='odysseus')mark(c,s,k,ward)
  terrain(c,s,v,at)
  if(id==='piper'){
    const step=v.steps.find(m=>m.source===id),start=cell(s,v.target.k)
    if(t<825)route(c,start,cell(s,o.preview),gold)
    if(t>824&&step)route(c,cell(s,step.from),cell(s,step.to),mint)
    if(!step&&t>830){const b=cell(s,o.preview);cross(c,b.x,b.y-13)}
  }
  if(id==='arthur')for(const who of v.cast.targets)mark(c,s,v.by[who].k,ward)
  if(id==='wolf')for(let n=1;n<=3;n++)if(t>140+n*136)mark(c,s,caster.k+n,'#93d0ce')
  if(id==='earhart'&&!v.cast)mark(c,s,caster.k,amethyst)
  if(id==='achilles'&&r.before.length)mark(c,s,v.by[r.before[0].target].k,red)
  if(id==='mummy'&&r.orders[v.target.id]?.to!=null)mark(c,s,r.orders[v.target.id].to,scarlet)
  if(reduced)return
  if(id==='baba'){
    const m=v.steps.find(m=>m.unit===caster)
    if(m){
      const p=cell(s,m.from),b=cell(s,m.to),q=smooth(t,m.start,m.stop)
      alpha(c,fade(t,199,630,1430,1801),()=>hut(c,mix(p.x,b.x,q)-13,mix(p.y,b.y,q)-4,t/655))
    }
  }
  if(id==='hannibal'){
    const z=cell(s,caster.k),to=cell(s,o.to)
    alpha(c,fade(t,31,235,806,1193),()=>{
      for(const [dx,dy,h,w] of [[39,-9,68,32],[70,-5,44,22],[6,-2,34,25],[28,4,27,26],[57,7,17,23],[86,0,14,18]]){
        const X=z.x+dx,Y=z.y-16+dy,T=Y-h
        poly(c,'#293252',[X-w,Y-3,X-w*.56,T+h*.4,X-8,T+9,X-2,T,X+5,T+4,X+9,T+13,X+w*.6,Y-10,X+w,Y,X+6,Y+4])
        poly(c,'#647790',[X-w,Y-3,X-8,T+10,X-2,T,X+1,T+9,X-6,Y-8,X-17,Y-4])
        poly(c,'#d1e2e7',[X-11,T+13,X-2,T,X+5,T+4,X+9,T+13,X+3,T+9,X+1,T+14,X-4,T+7])
        rect(c,sun,X-3,T,4,2)
        for(let i=0;i<4;i++){
          const q=(t*.0016+i*.24)%1
          const a=X+q*w-6,b=T+10+q*(h-12)
          oval(c,'#b1cce0',a,b,6,4);oval(c,sun,a-1,b-2,4,2)
        }
      }
    })
    dust(c,z.x,z.y,ramp(t,230,701),'#dac399')
    dust(c,o.to===v.end[id].k?to.x:z.x,to.y,ramp(t,837,1288),ice)
  }
  if(id==='gilgamesh'&&v.target){
    const b=at(v.target),f=smooth(t,375,856)
    alpha(c,fade(t,330,536,928,1380),()=>{
      for(let j=0;j<9;j++){
        const q=ramp(f,j*.09,j*.09+.26)
        if(!q)continue
        const x=a.x+13+(b.x-a.x-13)*j/9,y=a.y-4+(j*53)%11-5
        const h=(9+9*(j%2))*sin(q*2.7)
        poly(c,ink,[x-6,y,x-4,y-h,x+8,y-h-3,x+9,y])
        poly(c,'#b25f28',[x-5,y-2,x-3,y-h,x+6,y-h-1,x+7,y-2])
        line(c,gold,x-4,y-h,x+6,y-h-1,2)
      }
    })
  }
  if(id==='peter'){
    const step=v.steps.find(m=>m.source===id)
    if(step){const b=at(v.target);alpha(c,pulse(t,583,1414),()=>reflection(c,b.x,b.y-2,22,'#a5ee8783'))}
  }
}
// Reconnaissance, pulley, guard, control, theft and rescue.
function spot(c,s,v,a,b){
  const {time:t}=v
  if(!v.cast){
    const z=cell(s,v.by['r-medusa'].k)
    flight(c,{x:z.x-9,y:z.y-31},{x:a.x,y:a.y-27},ramp(t,100,370),amethyst,(x,y)=>gleam(c,x,y,5,amethyst),7)
    if(t>340)cross(c,a.x+13,a.y-39)
    return
  }
  const f=smooth(t,99,821),X=mix(a.x-40,b.x+64,f),Y=mix(a.y-61,b.y-58,f)-25*sin(PI*f)
  alpha(c,fade(t,41,204,645,922),()=>{
    oval(c,'#12152e7f',X,b.y-4,23,4)
    for(let i=1;i<8;i++){
      const u=max(0,f-.04*i)
      const x=mix(a.x-40,b.x+64,u),y=mix(a.y-61,b.y-58,u)-25*sin(PI*u)
      oval(c,'#dee8dfaa',x-29,y+4,i+4,i*.5+2)
    }
    plane(c,X,Y,t*.001,1,3)
  })
  alpha(c,fade(t,347,486,935,1250),()=>{
    // A pair of brass binoculars locks onto the scouted target.
    const X=b.x,Y=b.y-59-6*pulse(t,475,882)
    stamp(c,{k:ink,b:brass,g:gold,h:sun,s:'#34749a',l:ice},[
      '..kkkk...kkkk','..khgk...khgk','.kggbbkkkggbbk','.kgggbgggbggbk',
      '.kkkkkkgkkkkkk','kgghggkkkgghggk','kgslsskgkgsllsk','kglssskgkglsssk',
      'kgsssbkkkgsssbk','.kggbk...kggbk','..kkk.....kkk'
    ],X-22,Y-16,3)
    gleam(c,b.x-12,b.y-38,6*pulse(t,412,808))
  })
}
function rig(c,s,v,a,b){
  const t=v.time,m=v.steps.find(m=>m.source===s.id),goal=cell(s,v.order.landing)
  const q=smooth(t,172,521),X=goal.x-18,Y=goal.y-9
  alpha(c,fade(t,102,311,1175,1529),()=>{
    const endX=mix(X,b.x-8,q),endY=mix(Y,b.y-17,q)
    const slack=(!m?smooth(t,756,1142)*21:0)
    const p=[a.x+13,a.y-23,X-7,Y-8,X+7,Y-11,(X+endX)/2+slack,(Y+endY)/2,endX,endY]
    path(c,ink,p,4);path(c,'#ce823a',p,2);path(c,'#ffe2a3',p)
    rect(c,ink,X-3,Y-25,6,29);rect(c,'#905436',X-2,Y-23,3,26)
    wheel(c,X,Y-10,10,t*.016)
    if(q>.9)path(c,gold,[endX-5,endY-3,endX-6,endY+4,endX,endY+6,endX+5,endY+3,endX+4,endY-2],2)
  })
  if(!m)cross(c,goal.x,goal.y-37,fade(t,760,903,1312,1617))
  else dust(c,b.x,b.y,ramp(t,1052,1560))
}
function pack(c,s,v,at){
  const t=v.time,k=v.order.k,b=cell(s,k),ally=v.units.find(u=>u.k===k&&!u.foe)
  alpha(c,fade(t,86,397,1104,1450),()=>{
    const x=b.x+17+10*sin(t*.008),y=b.y-21-(v.hits[0]?.phase==='mowgli'?8*pulse(t,816,1198):0)
    oval(c,'#0c193994',x,b.y,13,3)
    stamp(c,{o:ink,a:'#2d5168',b:'#62989f',m:mint,w:sun},[
      '.o......o.....','.oo....oo.....','.oao..obo.....','oobboobbo.....','oabbbbbbo.....','obbaabbmo.....',
      'oabbwobboo....','.oabbbmmmbboo.','.oabammmbbbboo','oaaabmmmmmooo.','oabaabbboo....','oaabbbbmmmo...','oabbmaaaoo....','.obbmaao......','..omoo........'
    ],x-14,y-15,2)
    if(ally)shield(c,b.x-14,b.y-25,2,mint)
  })
  if(!ally&&v.hits.length){
    const p=pulse(t,1012,1343)
    alpha(c,p,()=>{for(let i=0;i<3;i++){
      const x=b.x+i*6
      line(c,ink,x+8,b.y-31,x-14,b.y-9,4);line(c,sun,x+8,b.y-31,x-14,b.y-9,2)
    }})
  }
}
function bindings(c,s,v,a,b){
  const t=v.time,f=smooth(t,138,561)
  alpha(c,fade(t,94,288,1107,1404),()=>{
    const h=smooth(t,460,875)
    const endX=b.x-16,endY=b.y-17
    if(h<1)alpha(c,1-h,()=>{
      const strip=[]
      for(let i=0;i<=12;i++){
        const u=i*f/12
        strip.push(mix(a.x+14,endX,u),mix(a.y-24,endY,u)+sin(PI*u)*sin(u*10-t*.014)*9)
      }
      linen(c,strip)
    })
    // The first fold disappears behind the ribs. The other comes
    // around the hip a beat later and drops a ragged end on the left.
    const w=25-7*h,x=b.x-2,y=b.y-24
    alpha(c,h,()=>linen(c,[x-w,y-7,x-6,y-3,x+3,y-2,x+w,y-5,x+w+1,y-9]))
    const wrap=smooth(t,653,979)
    alpha(c,wrap,()=>{
      const hip=y+14-5*wrap
      // The loose end flicks twice before the gold scarab pins the binding.
      const fold=[]
      for(let i=0;i<20;i++)fold.push(x-w+2-i,hip+sin(i*.32-t*.017)*4+i*.55)
      linen(c,fold)
      linen(c,[x+w,hip-6,x+6,hip-2,x-4,hip,x-w,hip-1,x-w-4,hip+5])
    })
    alpha(c,wrap,()=>stamp(c,{k:ink,g:gold,w:sun,b:'#126574',h:mint},[
      '...ggg','.kgwwwgk','kgbbgbbgk','kgwhghbgk','.kbhghbk','..kgggk','...kkk'
    ],x-7,y-5,2))
    gleam(c,b.x-12,b.y-18,pulse(t,677,966)*6)
  })
  const to=v.view.orders[v.target.id]?.to
  if(to!=null){const z=cell(s,to);cross(c,z.x,z.y-16,fade(t,768,946,1266,1470))}
}
function follow(c,s,v,a,b){
  const t=v.time,z=cell(s,v.order.k)
  alpha(c,fade(t,163,371,1267,1642),()=>{
    for(let j=0;j<5;j++){
      const q=ramp(t,149+j*123,701+j*123)
      if(q>0&&q<1)tune(c,mix(a.x+12,b.x,q),mix(a.y-29,b.y-44,q)-18*sin(PI*q),t*.001,j%2?mint:gold)
    }
    tune(c,z.x,z.y-14,t*.001)
    gleam(c,b.x+7,b.y-39,4*pulse(t,624,1410),mint)
    if(t>743)for(let j=0;j<3;j++){
      const q=((t-743+j*108)%348)/348
      if(v.steps.some(m=>m.source==='piper'))tune(c,mix(b.x,z.x,q),mix(b.y-11,z.y-4,q),t*.001,gold)
    }
  })
  if(v.steps.some(m=>m.source==='piper'))dust(c,b.x,b.y,ramp(t,1349,1692),'#b59152',15)
}
function plead(c,v,a,b){
  const {time:t}=v
  alpha(c,fade(t,94,345,656,972),()=>{
    const X=a.x+5,Y=a.y-67-4*sin(t*.008)
    stamp(c,{k:ink,o:'#c05127',g:'#f6a944',p:'#e98981',w:sun},[
      'k.................k','kgk.............kgk','kpgkkkkkkkkkkkkkgpk',
      'koggoogogogogogggok','kggggggogogoggggggk','kgggggggogogggggggk',
      'kggggggggoggggggggk','kgggggggggggggggggk','kgggggggggggggggggk',
      '.kgggggggggggggggk.','..kgggggwwwgggggk','...kggwwpppwwggk',
      '....kwwwwkwwwwk','.....kkwwwwwkk','.......kkkkk'
    ],X-28,Y-24,3)
    for(const d of [-1,1]){
      const x=X+12*d,r=5+5*smooth(t,205,467)
      oval(c,ink,x,Y,r,r+1)
      rect(c,sun,x-5,Y-6,6,5);rect(c,sun,x+3,Y+2,3,3)
      for(let j=0;j<2;j++)line(c,sun,X+9*d,Y+11+j*3,X+31*d,Y+9+j*8,2)
    }
    heart(c,b.x-8,b.y-46,pulse(t,304,901))
  })
  if(v.target.aegis)breakShield(c,b.x-14,b.y-22,v.target.aegis,ramp(t,521,923))
}
function sleep(c,v,a,b){
  const t=v.time,q=ramp(t,164,662)
  const r=random(182)
  alpha(c,fade(t,141,303,589,816),()=>{
    for(let j=0;j<20;j++){
      const u=max(0,q-r(24)/100)
      const x=mix(a.x+14,b.x,u)+r(13)-6,y=mix(a.y-19,b.y-31,u)-24*sin(u*PI)+r(9)
      rect(c,j%3?gold:sun,x,y,j%3?2:3,2)
    }
  })
  const still=v.end[v.target.id].sleep
  const basic=v.view.orders[v.target.id]?.kind==='hit'
  const g=smooth(t,490,664)*(still?1:1-smooth(t,basic?863:1079,basic?1108:1291))
  alpha(c,g,()=>{
    for(let j=0;j<2;j++){
      const X=b.x+7+13*j,Y=b.y-44-j*11+3*sin(t*.009+j)
      const p=[X,Y,X+9,Y,X,Y+8,X+9,Y+8]
      path(c,ink,p,4);path(c,ice,p,2)
    }
  })
  if(basic)cross(c,b.x-17,b.y-21,fade(t,613,789,1156,1430))
}
function fairy(c,v,a,b,dusty){
  const t=v.time,tag=dusty?443:597
  flight(c,{x:a.x+13,y:a.y-29},{x:b.x,y:b.y-30},ramp(t,92,tag),dusty?mint:'#ffd7e4',(x,y)=>{
    if(dusty)gleam(c,x,y,6,mint)
    else stamp(c,{o:'#5b3750',a:'#ffd3b5',w:sun},['.oo..oo.','owwoowwo','owwwwwwo','oawwwwao','.owwwwo.','.oawwao.','.oa..ao.','.o...o..'],x-8,y-8,2)
  },27)
  if(!dusty){
    heart(c,b.x,b.y-46-9*ramp(t,554,910),fade(t,515,657,844,1044))
    return
  }
  const saved=v.end[v.target.id]?.aegis
  const g=fade(t,295,461,976,1287)
  alpha(c,g,()=>{for(let j=0;j<5;j++){
    const x=b.x+17*sin(t*.011+j*1.25),y=b.y-30+14*cos(j*2+t*.008)
    gleam(c,x,y,2+j%2,mint)
  }})
  if(saved)alpha(c,fade(t,974,1128,1361,1548),()=>shield(c,b.x+13,b.y-19,saved,mint))
}
function blow(c,s,v,a){
  const t=v.time
  for(let j=0;j<5;j++){
    const q=ramp(t,213+j*53,814+j*51)
    if(q<=0||q>=1)continue
    const p=[]
    for(let i=0;i<=15;i++){
      const u=max(0,q-i*.024)
      const curl=j===1?max(0,u-.45)*12:0
      p.push(a.x+18+(j===1?98:142)*u+16*sin(curl),a.y-19+(j-2)*(2+7*u)+sin(11*u+j)*5-13*(1-cos(curl)))
    }
    alpha(c,sin(PI*q),()=>{
      for(let i=0;i<24-j*3;i+=2){
        if((i+3*j)%11===0)continue
        line(c,i<8?mint:'#88b99998',p[i],p[i+1],p[i+2],p[i+3],i<6?2:1)
      }
      const x=p[0]+8*sin(q*11+j),y=p[1]+10*cos(j*9)
      line(c,'#c58b45',x,y,x+7,y+4*sin(q*14),2)
      if(j%2===0)stamp(c,{b:'#6c8286',h:'#b3dfd4',w:sun},[
        '......hhwww','....hww...ww','...hw......wh','..hw...hh..wh','.hw...hww..hb',
        '.hw...h..whb','..hw....hhb','...hwwwhhb','.....bbb'
      ],p[0]-19,p[1]-15,3)
      leaf(c,p[0],p[1],j%2?-1:1,11,'#d5a642')
    })
  }
  for(const u of v.units)if(u.aegis&&Object.hasOwn(v.view.shields,u.id)){
    const p=cell(s,u.k),a=310+(u.k-v.caster.k)*161
    breakShield(c,p.x-10,p.y-23,u.aegis,ramp(t,a,a+411))
  }
}
function challenge(c,v,a,b){
  const t=v.time,duel=v.view.before[0],boost=duel&&v.hits.some(h=>h.amount===5)
  const f=duel?1-smooth(t,405,735):smooth(t,186,586)
  const X=duel?b.x:mix(a.x+9,b.x,f),Y=b.y-51-15*sin(f*PI)
  alpha(c,f,()=>{
    for(const d of [-1,1]){
      line(c,ink,X-9*d,Y+10,X+8*d,Y-10,4)
      line(c,d>0?gold:ice,X-9*d,Y+10,X+8*d,Y-10,2)
      line(c,brass,X-9*d,Y+2,X-2*d,Y+9,3)
      line(c,sun,X-9*d,Y+2,X-2*d,Y+9)
    }
    gleam(c,X,Y,pulse(t,506,806)*7)
  })
  if(!duel)return
  if(boost)alpha(c,fade(t,433,674,918,1232),()=>{
    shield(c,a.x+12,a.y-23,1,gold)
    gleam(c,a.x+20,a.y-27,10*pulse(t,700,969))
  })
  const q=ramp(t,605,1073)
  if(!q||q===1)return
  for(let i=0;i<(boost?2:1);i++){
    const p=[]
    for(let j=0;j<12;j++){
      const u=max(0,q-j*.035),d=i?-1:1
      p.push(b.x-24+44*u,b.y-23+d*(u-.5)*51-6*sin(PI*u))
    }
    alpha(c,sin(PI*q),()=>{path(c,i?'#278c94':'#ba4d28',p,6);path(c,i?mint:gold,p,4);path(c,sun,p,2)})
  }
}
function council(c,v,a,at){
  const {time:t,cast}=v
  const X=a.x,Y=a.y-51
  alpha(c,fade(t,91,250,560,863),()=>{
    stamp(c,{o:ink,r:'#c43139',g:gold,w:sun},['o.....o.....o','og...ogo...go','ogg.ogwgo.ggo','.ogggrgggggo.','.ogggggggggo.','.owwwwwwwwwo.','..ooooooooo..'],X-13,Y-14,2)
  })
  for(const [i,id] of cast.targets.entries()){
    const b=at(v.by[id]),q=ramp(t,187+24*i,600+i*29)
    flight(c,{x:X,y:Y},{x:b.x+11,y:b.y-31},q,'#d2dcff',(x,y)=>gleam(c,x,y,4,gold),16)
    const n=(v.view.blocked[id]||0)+(v.view.shields[id]||0)
    alpha(c,fade(t,454+29*i,720+i*19,1104,1435),()=>{
      shield(c,b.x+13,b.y-21,n,gold)
      gleam(c,b.x+7,b.y-26,4*pulse(t,644+i*27,1034))
    })
  }
}
function drain(c,v,a,b){
  const t=v.time,hit=v.hits[0]
  alpha(c,fade(t,60,341,884,1380),()=>{
    for(let j=0;j<4;j++){
      const q=ramp(t,117+j*33,901+j*49)
      bat(c,mix(a.x-16,b.x+24,q),a.y-19-sin(PI*q)*(28+j*9),t*.003+j)
    }
  })
  alpha(c,fade(t,416,668,760,938),()=>{
    for(const d of [-1,1]){
      const X=b.x+d*10,Y=b.y-62+27*smooth(t,473,702)
      c.save();c.translate(R(X),R(Y));c.scale(d,1)
      stamp(c,{k:ink,r:'#9e223b',g:'#fe5541',w:sun,h:'#b98c89'},[
        'kkkkkkkk','rggggrrk','rrrrrrkk','kwwwwhk','.kwwwhk','.kwwwhk',
        '..kwwhk','..kwwhk','..kwhk','..kwk','..kk'
      ],-11,-12,3)
      c.restore()
    }
  })
  if(hit.loss)for(let j=0;j<hit.loss;j++){
    flight(c,{x:b.x,y:b.y-26},{x:a.x,y:a.y-22},ramp(t,699+96*j,1160+64*j),'#ca3241',(x,y)=>{
      const r=y+sin(t*.017+j)*4
      poly(c,'#430e2e',[x-5,y-3,x+12,r-3,x+3,y+4,x-2,y+5,x-5,y+2])
      poly(c,red,[x-4,y-2,x+9,r-2,x+2,y+3,x-3,y+2])
      rect(c,'#ffe4a3',x-3,y-2,3)
      rect(c,red,x+14,r-3,2,2)
    },17+j*16)
  }
  if(v.gains.length)heart(c,a.x+4,a.y-49,fade(t,1120,1266,1398,1636))
}
function fly(c,s,v,a,b){
  const t=v.time,to=cell(s,v.order.landing)
  const step=v.steps.find(m=>m.source==='peter')
  flight(c,{x:a.x+11,y:a.y-31},{x:b.x,y:b.y-29},ramp(t,122,501),gold,(x,y)=>gleam(c,x,y,6,gold))
  if(!step){
    cross(c,to.x,to.y-41,fade(t,723,918,1321,1611))
    return
  }
  const from=cell(s,step.from),q=ramp(t,step.start,step.stop)
  alpha(c,fade(t,439,658,1185,1432),()=>{
    for(const d of [-1,1])feather(c,b.x+7*d,b.y-b.lift-24,d,mint)
    for(let j=0;j<8;j++){
      const f=q-j*.063
      if(f<0)continue
      const u=smooth(f,0,1)
      const x=mix(from.x,to.x,u)+5*cos(j*2),y=mix(from.y,to.y,u)-sin(PI*f)*49
      gleam(c,x,y-10,3-(j%3),j%2?gold:mint)
    }
  })
  dust(c,to.x,to.y,ramp(t,1198,1588),'#dbbf6c',20)
}
function monkeys(c,v,a,b){
  const t=v.time
  for(let j=2;j>=0;j--){
    const q=ramp(t,116+88*j,975+j*44)
    const leave=ramp(t,997+j*43,1414+j*76)
    if(!q||leave===1)continue
    const x=mix(a.x+7,b.x+(1-j)*14,q)+41*leave+(1-j)*18*sin(q*PI)
    const y=mix(a.y-36,b.y-26,q)-sin(q*PI)*(37+j*16)+j*6-48*leave
    alpha(c,min(1,4*q,3*(1-leave)),()=>{
      oval(c,'#1413297e',x,mix(a.y,b.y,q)-2,12,3)
      const up=sin(t*.018+j*1.8)>0
      for(const d of [-1,1]){
        c.save();c.translate(R(x),R(y-3));c.scale(d,up?1:-1)
        stamp(c,{k:ink,h:'#dec6f2',b:'#8c78bc',s:'#524680'},[
          '.........kkk','......kkkhhk','....kkhhhbk','...khhbbskkk','..khhbbbhhbk',
          '.khbbbbbskk','kbbbsbbbhk','kbbssbkkk','.ksskk','..kk'
        ],1,-16,2)
        c.restore()
      }
      const k='#241831'
      path(c,k,[x-3,y+2,x-8,y+8,x-14,y+7,x-15,y+3,x-11,y+2],3)
      oval(c,k,x,y,6,8)
      for(const d of [-1,1]){
        oval(c,'#a0614c',x+5*d,y-6,3,3)
        path(c,k,[x+4*d,y+1,x+7*d,y+7,x+9*d,y+5],2)
      }
      oval(c,k,x,y-8,6,6);oval(c,'#b46349',x+1,y-6,4,4)
      rect(c,'#fac57a',x-1,y-6,6,2)
      rect(c,sun,x-2,y-9,2,2);rect(c,sun,x+2,y-9,2,2)
      rect(c,'#c72b3f',x-3,y-14,7,3);rect(c,gold,x-4,y-12,9)
    })
  }
}
export function foreground(c,s,v,at){
  const {id,reduced}=s,{view:r,time:t,caster,target,cast,order:o}=v
  const a=at(caster),b=target&&at(target)
  for(const m of v.steps)if(m.clash&&(m.unit===caster||m.unit===target)){
    const p=cell(s,m.to)
    cross(c,p.x,p.y-19,reduced?1:fade(t,452,639,1026,1258))
  }
  if(reduced){
    if(id==='mummy'&&r.orders[target.id]?.to!=null){const z=cell(s,r.orders[target.id].to);cross(c,z.x,z.y-17)}
    if(id==='achilles'&&cast)challenge(c,v,a,b)
    if(id==='earhart'&&!cast)cross(c,a.x,a.y-41)
    if(id==='sandman'){
      sleep(c,v,a,b)
      if(r.orders[target.id]?.kind==='hit')cross(c,b.x-16,b.y-28)
    }
    if(id==='leonardo'||id==='peter'){
      const z=cell(s,o.landing);if(!v.steps.some(m=>m.source===id))cross(c,z.x,z.y-37)
    }
    for(const h of v.hits)if(r.blocked[h.target]){const z=at(h.unit);shield(c,z.x-12,z.y-21,r.blocked[h.target])}
    return
  }
  for(const h of v.hits){
    const dest=at(h.unit)
    if(h.from?.name==='robin')shaft(c,at(h.from),dest,t,h.at)
    if(r.blocked[h.target]&&id!=='arthur'&&id!=='mowgli'){
      alpha(c,fade(t,h.at-181,h.at-59,h.at+70,h.at+276),()=>shield(c,dest.x+(h.unit.foe?-14:15),dest.y-24,r.blocked[h.target]))
    }
  }
  switch(id){
    case 'earhart':spot(c,s,v,a,b);break
    case 'leonardo':rig(c,s,v,a,b);break
    case 'lupin':{
      const n=target.aegis
      if(n){
        const q=ramp(t,298,679)
        alpha(c,fade(t,97,249,701,865),()=>{
          const X=mix(b.x-10,a.x+10,q),Y=mix(b.y,a.y,q)-24-21*sin(PI*q)
          shield(c,X,Y,n,mint)
          gleam(c,X-4,Y-6,5*pulse(t,340,656),mint)
        })
      }else cross(c,b.x-15,b.y-27,fade(t,204,400,588,798))
      break
    }
    case 'mowgli':pack(c,s,v,at);break
    case 'hannibal':{
      // Snow kicks up at the elephant's feet in the pass.
      alpha(c,fade(t,193,401,820,1100),()=>{
        for(let i=0;i<7;i++){
          const x=a.x-6-6*i,y=a.y-6-i*3+4*sin(i+t*.015)
          oval(c,'#7893ac',x,y,9-i,6-i*.6)
          oval(c,'#eaffff',x-2,y-2,7-i,4-i*.48)
        }
      })
      break
    }
    case 'mummy':bindings(c,s,v,a,b);break
    case 'piper':follow(c,s,v,a,b);break
    case 'puss':plead(c,v,a,b);break
    case 'sandman':sleep(c,v,a,b);break
    case 'tinker':fairy(c,v,a,b,true);break
    case 'toothfairy':fairy(c,v,a,b,false);break
    case 'wolf':blow(c,s,v,a);break
    case 'achilles':challenge(c,v,a,b);break
    case 'arthur':council(c,v,a,at);break
    case 'baba':{
      alpha(c,fade(t,198,426,600,925),()=>shield(c,b.x-14,b.y-19,1,mint))
      for(const u of [a,b])vapor(c,u.x,u.y-2,ramp(t,1173,1715),'#ba8e5b')
      break
    }
    case 'dracula':drain(c,v,a,b);break
    case 'gilgamesh':{
      alpha(c,fade(t,281,573,850,1171),()=>shield(c,a.x-13,a.y-19,1,gold))
      fragments(c,b.x,b.y,ramp(t,797,1349),'#eaa73f',10,33)
      gleam(c,b.x-4,b.y-21,11*pulse(t,782,1011))
      break
    }
    case 'peter':fly(c,s,v,a,b);break
    case 'snowqueen':if(cast)for(const [i,m] of r.marks.entries()){
      const z=cell(s,m.k)
      flight(c,{x:a.x+13,y:a.y-32},{x:z.x,y:z.y-13},ramp(t,68+i*90,509+i*109),ice,(x,y)=>gleam(c,x,y,5,ice))
    }break
    case 'witch':monkeys(c,v,a,b);break
  }
}
