import {R,F,min,max,sin,cos,abs,PI,stamp,rect,oval,line,path,poly,alpha,random,ramp,smooth} from './pixels.js'
import {foot,tile,glint,fragments} from './field.js'
import {atCell,impact,healing} from './events.js'
import {mix,sun,gold,ink,brass,mint,ice,steel,red,light,dust,shield,flecks,feather,vapor,lily,ribbon} from './detail.js'
const pos=(s,k)=>foot(s.day,...atCell(k))
export function backdrop(c,s,v,at){
  const {day,id,time:t}=s,u=v.caster
  const mark=(k,col=gold)=>tile(c,day,...atCell(k),col,col+'25')
  const targets=new Set(v.hits.map(h=>h.unit))
  for(const a of targets)mark(a.k)
  if(id==='joan')for(const a of v.group)mark(a.k,ice)
  if(id==='blackbeard')for(const k of v.line)mark(k,'#ffba72')
  if(id==='apollo'){
    const count=abs(v.target.x-u.x)
    for(let i=1;i<count;i++){
      const k=u.k+(v.target.k-u.k)*i/count
      mark(k,'#ffdb87')
      const f=sin(PI*ramp(t,482+i*88,1110+i*42)),p=pos(s,k)
      if(!s.reduced)light(c,p.x,p.y-8,32*f,'#ffbc4994',.57)
    }
  }
  if(id==='minotaur')for(const m of v.steps)mark(m.to)
  if(id==='pegasus'){
    mark(v.landing,v.steps.some(m=>m.phase==='displace')?mint:'#ff8161')
    mark(v.target.k,ice)
  }
  if(id==='loki'){
    for(const a of [v.target,v.other]){
      const k=v.steps.find(m=>m.phase==='step'&&m.unit===a)?.to??a.k
      mark(t>514?k:a.k,mint)
    }
  }
  if(id==='ahab')for(const m of v.steps)if(m.phase==='displace')mark(m.to)
}
export function foreground(c,s,v,at){
  if(s.reduced){
    for(const h of v.hits)if(h.loss===0){
      const b=at(h.unit)
      shield(c,b.x-13,b.y-15,9)
    }
    if(s.id==='joan')for(const u of v.group){
      const b=at(u)
      lily(c,b.x+13,b.y-14)
    }
    return
  }
  draw[s.id](c,s,v,at)
  if(v.target?.armor)guard(c,s,v,at)
}

// Shared response cues. Each ability gets its own contact pose and clock.
function guard(c,s,v,at){
  const p=at(v.target),t=s.time,hit=impact[s.id],q=smooth(t,191,451)*(1-smooth(t,hit+82,hit+293))
  if(!q)return
  const x=p.x-15,y=p.y-21,h=16*q
  poly(c,ink,[x-12,y-h,x+12,y-h,x+11,y+h*.5,x,y+h,x-11,y+h*.5])
  poly(c,ice,[x-10,y-h+2,x+10,y-h+2,x+9,y+h*.46,x,y+h-2,x-9,y+h*.46])
  poly(c,'#204668',[x-8,y-h+4,x+8,y-h+4,x+7,y+h*.38,x,y+h-5,x-7,y+h*.38])
  if(h>9){path(c,mint,[x-6,y-5,x,y+2,x+6,y-5],2);rect(c,sun,x,y-8,2,13)}
  glint(c,x,y,10*sin(PI*ramp(t,hit-42,hit+183)),mint)
}
function incoming(c,s,v,at){
  for(const h of v.hits){
    if(h.from===v.caster||h.from.name==='hercules')continue
    const f=ramp(s.time,h.at-284,h.at)
    if(f===0||f===1)continue
    const a=at(h.from),b=at(h.unit)
    const x=mix(a.x-14,b.x+7,f),y=mix(a.y-24,b.y-16,f)-12*sin(PI*f)
    oval(c,ink,x,y,4,4);oval(c,'#73647d',x,y,3,3);rect(c,sun,x-2,y-2,3)
  }
}
function sparks(c,p,t,hit,k=gold){
  const q=ramp(t,hit,hit+356)
  if(q===0||q===1)return
  glint(c,p.x-7,p.y-23,12*(1-q),k)
  flecks(c,p.x-6,p.y-20,q,k,18,8)
}
function sling(c,s,v,at){
  const t=s.time,a=at(v.caster),b=at(v.target)
  const q=ramp(t,454,752)
  if(t<454){
    const f=ramp(t,62,447)
    const x=a.x+cos(f*8)*16,y=a.y-41+sin(f*8)*6
    glint(c,x,y,4*sin(PI*f))
  }
  if(q>0&&q<1){
    const point=u=>[mix(a.x+31,b.x-(v.target.armor?14:3),u),mix(a.y-44,b.y-34,u)-27*sin(PI*u)]
    const [x,y]=point(q)
    oval(c,'#100d2477',x,a.y-6,6,2)
    for(let i=10;i>=1;i--){
      const f=q-i*.021
      if(f>0)rect(c,i>6?'#d98036':i>2?gold:sun,...point(f),4,4-i*.24)
    }
    oval(c,ink,x,y,4,4);oval(c,'#ab7256',x,y,3,3);rect(c,sun,x-1,y-2,3,2)
  }
  sparks(c,b,t,752)
}
function broadside(c,s,v,at){
  const p=at(v.caster),t=s.time,a=pos(s,v.line[0]),b=pos(s,v.line.at(-1))
  const down=a.y>p.y+10,f=ramp(t,514,867)
  const x=p.x+(down?8:21),y=p.y-(down?12:18)
  const rise=smooth(t,115,390)*(1-smooth(t,742,1050))
  if(rise){
    // Bronze deck gun on a two-wheeled wooden carriage. It recoils on discharge.
    const kick=R(sin(PI*ramp(t,483,699))*6)
    const X=x-kick,Y=y+13*(1-rise)
    alpha(c,rise,()=>{
      oval(c,'#24102395',x,p.y,20,4)
      rect(c,ink,X-15,Y+4,26,9);rect(c,brass,X-14,Y+5,25,4)
      for(const n of [-10,6]){
        oval(c,ink,X+n,Y+11,5,5);oval(c,'#9a4931',X+n,Y+10,4,4)
        rect(c,gold,X+n-1,Y+9,3,2)
      }
      oval(c,ink,X-6,Y,10,8)
      rect(c,ink,X-6,Y-7,22,13)
      rect(c,'#5a5363',X-10,Y-5,25,8)
      rect(c,'#9897ac',X-11,Y-4,24,2)
      for(const n of [-7,7,12]){
        rect(c,brass,X+n,Y-7,3,13);rect(c,gold,X+n,Y-6,2,7)
      }
      if(down){oval(c,brass,X+1,Y+2,8,7);oval(c,ink,X+1,Y+3,6,5)}
    })
  }
  for(const k of v.line){
    const p=pos(s,k)
    alpha(c,sin(PI*ramp(t,536,1050)),()=>light(c,p.x,p.y-6,32,'#ff903dca',.4))
  }
  if(f>0&&f<1){
    const X=mix(x,b.x,f),Y=mix(y,b.y-22,f)
    const U=mix(x,b.x,max(0,f-.3)),V=mix(y,b.y-22,max(0,f-.3))
    line(c,'#b74023',U,V,X,Y,6)
    line(c,gold,U,V,X,Y,4)
    line(c,sun,U,V,X,Y,2)
    oval(c,ink,X,Y,7,7);oval(c,steel,X-1,Y-1,5,5);rect(c,sun,X-3,Y-4,4)
  }
  glint(c,x+(down?0:16),y,13*sin(PI*ramp(t,448,698)))
  vapor(c,x+11,y+2,ramp(t,551,1240),'#ac9690',7)
  for(const h of v.hits){
    const a=at(h.unit)
    sparks(c,a,t,867,'#ff883d')
    dust(c,a.x,a.y,ramp(t,868,1339),'#b89576',13)
  }
}
const plate=[
  'kkk........kkk','kwmkkkkkkkkmmk','kwgwmmmmmmagak','kwwmaaaaaammak',
  'kwwmwwwwwwmmak','kwmwaaaaaammak','kmwmaaaaassmak','kmmaaaagaaassk',
  'kmgaaaagaaagsk','.kmmaaaaasssk.','.kmmmaaaasssk.','..kmmmaasssk..',
  '....kkmgsk....','......kk......'
]
function armor(c,s,v,at){
  const t=s.time,a=at(v.caster)
  incoming(c,s,v,at)
  if(!v.fired)return
  const q=smooth(t,221,561)*(1-smooth(t,941,1307))
  const x=a.x+6,y=a.y-20
  alpha(c,q,()=>{
    for(const d of [-1,1]){
      const X=x-21+d*R((1-q)*21)
      c.save();c.beginPath();c.rect(X+(d>0?21:0),y-21,21,42);c.clip()
      stamp(c,{k:ink,g:gold,w:'#ebf8ff',m:'#8c9cc6',a:'#506183',s:'#35364b',d:'#1c2239'},plate,X,y-21,3)
      c.restore()
    }
    if(t>506){
      stamp(c,{k:ink,r:'#ac263e',g:'#fb6147',w:sun},[
        '.kk..kk','kwrkkggk','krggggrk','krgggrrk','.kgrrrk','..krrk','...kk'
      ],x-8,y-8,2)
      for(const d of [-1,1]){
        const X=x+15*d,Y=y+7
        oval(c,ink,X,Y,4,4);oval(c,gold,X,Y,3,3);rect(c,sun,X-1,Y-2,3,2)
      }
    }
    glint(c,x-9,y-8,7*sin(PI*ramp(t,497,721)),ice)
    if(t>790){
      oval(c,'#323659',x+6,y-6,4,3)
      rect(c,ice,x+5,y-4,5,1)
      path(c,ink,[x+10,y-13,x+5,y-6,x+9,y-3,x+2,y+4,x+4,y+10],2)
    }
  })
  sparks(c,{x:x+8,y:y+18},t,790,ice)
  vapor(c,x,y,ramp(t,823,1320),'#99a7bd',5)
}
function harpoon(c,s,v,at){
  const t=s.time,p=at(v.caster),end=at(v.target)
  if(t<518||t>=1697)return
  const pull=v.steps.some(m=>m.phase==='displace')
  const extend=ramp(t,518,723)
  const retract=smooth(t,pull?1490:1170,1670)
  const q=extend*(1-retract)
  const X=p.x+17,Y=p.y-22
  const x=mix(X,end.x-7,q),y=mix(Y,end.y-19,q)
  const sag=sin(PI*ramp(t,716,1239))*13+7*retract
  const cord=[]
  for(let i=0;i<=35;i++){
    const w=i/35
    cord.push(mix(X,x,w),mix(Y,y,w)+sag*4*w*(1-w))
  }
  path(c,ink,cord,3);path(c,'#cd8550',cord,2)
  for(let i=0;i<cord.length;i+=4)rect(c,'#ffe497',cord[i],cord[i+1],2,1)
  line(c,ink,x-20,y,x+4,y,4);line(c,brass,x-19,y,x+4,y,2)
  poly(c,ink,[x-10,y-6,x+6,y,x-10,y+7,x-6,y])
  poly(c,'#82abbd',[x-7,y-4,x+5,y,x-7,y+5,x-3,y])
  line(c,sun,x-7,y-4,x+3,y)
  if(!pull)glint(c,x-14,y,7*sin(PI*ramp(t,1170,1519)),red)
  else dust(c,end.x,end.y,ramp(t,1260,1689),'#b09478',13)
  sparks(c,end,t,723,ice)
}
function hunt(c,s,v,at){
  const t=s.time,p=at(v.caster),z=at(v.target)
  incoming(c,s,v,at)
  const f=ramp(t,403,860)
  if(f>0&&f<1){
    alpha(c,sin(PI*f),()=>{
      for(let j=-1;j<=1;j++){
        const x=z.x+j*7,y=z.y-42
        const length=min(1,f*2)
        poly(c,'#951a36',[x-11,y,x-3,y+8,x+13*length,y+35*length,x-6,y+14])
        path(c,'#ff7553',[x-10,y,x-7,y+9,x+12*length,y+32*length],2)
      }
    })
  }
  if(!v.fired)return
  const q=ramp(t,687,1170)
  if(q>0&&q<1){
    for(let d=-1;d<=1;d++){
      const pts=[]
      for(let j=9;j>=0;j--){
        const w=max(0,q-j*.026)
        pts.push(mix(z.x,p.x,w)+d*6,mix(z.y-20,p.y-26,w)-(21+13*d)*sin(PI*w))
      }
      ribbon(c,pts,3,'#ac1930','#ff7849')
    }
  }
  const life=sin(PI*ramp(t,1055,1511))
  alpha(c,life,()=>{
    light(c,p.x,p.y,27,'#df36517d',.4)
    for(const d of [-1,1])glint(c,p.x+d*13,p.y-25,8*life,'#ef3b41')
  })
}
function rally(c,s,v,at){
  const t=s.time,p=at(v.caster)
  incoming(c,s,v,at)
  for(const u of v.group){
    const b=at(u),q=smooth(t,263,664),n=u.x>v.caster.x?2:1
    if(q>0&&q<1){
      const X=mix(p.x,b.x,q),Y=mix(p.y-38,b.y-24,q)-sin(PI*q)*21
      glint(c,X,Y,6)
    }
    alpha(c,smooth(t,471,742)*(1-smooth(t,1236,1590)),()=>{
      const x=b.x+12,y=b.y-16
      light(c,x,b.y,21,'#ffee7883',.34)
      poly(c,ink,[x-10,y-12,x+10,y-12,x+10,y+5,x,y+12,x-10,y+5])
      poly(c,gold,[x-9,y-11,x+9,y-11,x+9,y+4,x,y+10,x-9,y+4])
      poly(c,'#23376c',[x-7,y-9,x+7,y-9,x+7,y+3,x,y+8,x-7,y+3])
      lily(c,x,y-2)
      const active=t>=1080?u.shield:n
      for(let i=0;i<n;i++)rect(c,i<active?sun:steel,x-5*n+10*i+1,y+10,8,3)
    })
  }
  for(const h of v.hits)sparks(c,at(h.unit),t,1080,ice)
}
function rush(c,s,v,at){
  const t=s.time,p=at(v.caster),a=pos(s,v.caster.k)
  const f=ramp(t,169,1044)
  if(f>0&&f<1){
    alpha(c,sin(PI*f),()=>{
      for(const d of [-1,1]){
        const start=a.x-11,end=p.x+5,y=p.y+3*d
        line(c,'#351b24',start,y,end,y,3)
        line(c,'#f08230',start,y,end,y)
        const X=p.x+14,Y=p.y-25
        // Separate ivory arcs lead the brow. The red wake falls behind the shoulders.
        const tip=X+21, sign=d
        poly(c,'#722234',[X-2,Y+sign*3,X+6,Y+sign*12,X+16,Y+sign*13,tip,Y+sign*7,
          tip+1,Y+sign*1,X+14,Y+sign*7,X+7,Y+sign*6])
        poly(c,'#f48936',[X,Y+sign*3,X+7,Y+sign*11,X+16,Y+sign*11,tip,Y+sign*3,
          X+14,Y+sign*8,X+7,Y+sign*7])
        path(c,sun,[X+5,Y+sign*7,X+11,Y+sign*10,X+16,Y+sign*9,tip,Y+sign*3],2)
        const z=p.x-4,B=Y+11*d
        path(c,'#a53020',[z-24,B-2*d,z-11,B+1,z,B],3)
        path(c,'#f28d30',[z-16,B+1,z,B],2)
      }
      dust(c,p.x-11,p.y,f,'#bd8654',25)
    })
  }
  if(v.hits.length){
    sparks(c,at(v.target),t,737)
    fragments(c,p.x+27,p.y-1,ramp(t,737,1174),'#d0a87d',12,19)
  }
}
function flight(c,s,v,at){
  const t=s.time,p=at(v.target),b=pos(s,v.landing)
  const q=ramp(t,406,1505),X=p.x,Y=p.y-p.lift-22
  const blocked=!v.steps.some(m=>m.phase==='displace')
  if(blocked){
    glint(c,b.x,b.y-24,11*sin(PI*ramp(t,525,981)),red)
    return
  }
  if(q>0&&q<1){
    const f=sin(q*PI)
    for(const d of [-1,1]){
      const tilt=sin(q*PI*4+.37*d)
      const a=X+8*d,b=Y-3,h=b-11*f-tilt*5,k=a+d*14*f
      for(let j=5;j>=0;j--){
        const x=k-d*j,y=h+j*2
        const U=x+d*f*[26,22,23,18,13,10][j],V=y+f*(j*4-11-13*tilt)
        poly(c,'#615187',[a,b,x,y-4,U,V-2,U-4*d,V+4,x,y+4,a,b+5])
        poly(c,j%2?'#d9cbff':sun,[a,b,x,y-2,U-d,V,U-6*d,V+2,x,y+2])
      }
      path(c,'#e3e1ff',[a,b,k,h-2,k+10*d*f,h],3)
      feather(c,X+d*(18+12*q),Y+15+q*15,1,d)
    }
    light(c,p.x,p.y,27,'#a8caff63',.39)
  }
  dust(c,b.x,b.y,ramp(t,1342,1707),'#baacbf',16)
}

// Engraved Nemean lion. The mane condenses into the club stroke.
const mane=[
 '.......bbggggbb.......',
 '....bbggyyyyyyggbb....',
 '..bbgywwwyyyywwwygbb..',
 '.bggbbgyyyyyyygbbgggb.',
 '.bgbddgygwwgyygddbggo.',
 'bgygbgyyyyyyyyygbgyygb',
 'bgyygyygyyygyyggygyygb',
 'bgygyddddyyddddyygyygb',
 '.bggoowkdyydkwoogyggb.',
 'bgogoogydyygygoogogygb',
 'bggggooygwwgyooggggygb',
 '.bggooowddddwoooggggb.',
 '..bgoowwwddwwwwooggb..',
 '.bgggowwwddwwwwoogygb.',
 '..bgooddddddddddgggb..',
 '...bgodwwrrrrwwdogb...',
 '...bgydwrrrrrrwdogb...',
 '....bgodrrrrrrdogb....',
 '.....bggddddddggb.....',
 '......bggywwyggb......',
 '........bbggbb........']
function blow(c,s,v,at){
  const t=s.time,p=at(v.caster),b=at(v.target)
  const q=smooth(t,104,528)*(1-smooth(t,676,929))
  if(q>0){
    const f=smooth(t,573,882),x=mix(p.x+5,b.x-9,f),y=mix(p.y-73,b.y-23,f)
    alpha(c,q,()=>{
      light(c,x,y,36,'#fca535ab')
      stamp(c,{b:'#5d221b',g:'#c8591d',y:'#ffad29',o:'#963018',w:sun,d:ink,k:'#ff4b13',r:'#a41821'},mane,x-22,y-21,2)
      for(const d of [-1,1])glint(c,x+d*7,y-5,4*sin(PI*ramp(t,401,783)))
    })
    light(c,p.x,p.y,30*q,'#fd9a2989',.49)
  }
  if(s.trial==='wall'){
    alpha(c,smooth(t,198,467)*(1-smooth(t,898,1170)),()=>shield(c,b.x-16,b.y-22,14,3))
  }
  const f=ramp(t,740,963)
  if(f>0&&f<1)for(let j=0;j<4;j++){
    const pts=[]
    for(let i=0;i<19;i++){
      const a=f*2.14-1.76-i*.045
      pts.push(p.x+cos(a)*(48-j*5),p.y-22+sin(a)*(43-j*3))
    }
    path(c,[brass,'#f38032',gold,sun][j],pts,5-j)
  }
  sparks(c,b,t,891)
  fragments(c,b.x,b.y,ramp(t,891,1432),'#efa36c',14,24)
  dust(c,b.x,b.y,ramp(t,891,1430),'#b18f74',19)
}
// A single sunbird opens its wings as Apollo draws, then bursts into
// smaller feather tips at contact.
function sunbird(c,x,y,spread){
  for(const d of [-1,1]){
    c.save();c.translate(R(x),R(y));c.scale(d,1)
    stamp(c,{k:'#923528',b:'#e45f21',g:gold,w:sun},[
      '.........g','........wg','......gwgk','....ggggbg','...gwwbggk',
      '..gwgbggkk','..ggggbbg','.gwgbggbk','gggbbbkk','bbggkk'
    ],R(2+spread*12),-12-R(spread*7),2)
    c.restore()
  }
  stamp(c,{k:ink,b:'#ca5122',g:gold,w:sun},[
    '...gg','..gwwgk','.ggwkgkk','.ggggb','.gwwgb','bgwggb','bgggbk','.bggb','..gb','..g'
  ],x-6,y-10,2)
  glint(c,x,y,5,sun)
}
function arrow(c,s,v,at){
  const t=s.time,p=at(v.caster),b=at(v.target)
  const rise=sin(PI*ramp(t,84,733))
  if(rise>0){
    alpha(c,rise,()=>{
      const x=p.x-2,y=p.y-61
      for(let i=0;i<15;i++){
        const q=(i*.27+t*.001)%1
        const a=x+sin(i*5)*(9+13*q),h=y+28-31*q
        rect(c,i%2?gold:sun,a,h,1+i%3,2)
      }
      sunbird(c,x,y,1-rise)
      feather(c,p.x+10,p.y-31,1)
    })
  }
  const q=ramp(t,575,1042)
  const point=f=>[mix(p.x+21,b.x-(v.target.armor?15:0),f),mix(p.y-30,b.y-24,f)-24*sin(PI*f)]
  if(q>0&&q<1){
    // Feathered tongues of sunlight peel off the arrow in flight.
    for(let i=10;i>0;i--){
      const u=q-i*.036
      if(u<=0)continue
      const [x,y]=point(u),w=9-i*.68
      const h=y+sin(i*3+t*.023)*i*.75
      oval(c,'#a63e24',x,h,w+1,w*.72)
      oval(c,'#ff8a23',x,h-1,w,w*.65)
      oval(c,sun,x+2,h-2,w*.6,w*.42)
    }
    const [x,y]=point(q)
    rect(c,sun,x-4,y-1,6,2)
    // Barbed gilded head rides the tangent of the shot.
    const [px,py]=point(q-.075),theta=Math.atan2(y-py,x-px)
    const D=cos(theta),E=sin(theta)
    const pt=(i,j)=>[x+i*D-j*E,y+i*E+j*D]
    poly(c,'#883920',[...pt(9,0),...pt(-8,-7),...pt(-5,0),...pt(-8,7)])
    poly(c,gold,[...pt(8,0),...pt(-6,-5),...pt(-4,0),...pt(-6,5)])
    line(c,sun,...pt(7,0),...pt(-11,0),2)
    for(const d of [-1,1]){
      const a=pt(-3,4*d)
      c.save();c.translate(R(a[0]),R(a[1]));c.scale(1,d)
      stamp(c,{k:'#9c4221',g:gold,w:sun},[
        '.......kkk','....kkkwwk','..kkwwwggk','kkwwgggkk','..kkgkk','....k'
      ],-18,0,2)
      c.restore()
    }
    glint(c,x,y,6)
  }
  sparks(c,b,t,1042)
  if(t>1042&&t<1442){
    const f=ramp(t,1042,1442)
    alpha(c,1-f,()=>sunbird(c,b.x-5,b.y-24-16*f,f))
  }
}
function frenzy(c,s,v,at){
  const t=s.time,p=at(v.caster),charge=smooth(t,134,476)*(1-smooth(t,791,1160))
  if(!charge)return
  const q=smooth(t,473,884),count=v.hits.length
  for(const h of v.hits){
    const b=at(h.unit),dx=b.x-p.x,dy=b.y-p.y
    const len=Math.hypot(dx,dy),D=dx/len,E=dy/len
    const size=count>1?1:.72
    const tip=12+q*(len-19),x=p.x+D*tip,y=p.y+E*tip-21
    function point(i,j){return [x+(i*D-j*E)*size,y+(i*E+j*D)*size]}
    alpha(c,charge,()=>{
      light(c,b.x,b.y-4,24*q,'#fd5825a2',.43)
      // A separate leaf-shaped iron blade for each real target.
      const pts=(...a)=>a.flatMap(([i,j])=>point(i,j))
      path(c,'#8b1c2c',pts([-26,-1],[-15,0],[-3,0]),6)
      path(c,'#ff7f32',pts([-20,-2],[-8,-1],[1,0]),3)
      poly(c,ink,pts([-11,-8],[6,-6],[15,0],[4,6],[-11,8],[-6,0]))
      poly(c,'#c34a29',pts([-9,-6],[4,-4],[13,0],[4,4],[-9,6],[-4,0]))
      poly(c,gold,pts([-9,-6],[4,-4],[13,0],[-3,0]))
      path(c,sun,pts([-5,0],[11,0]),2)
      if(q>.1)for(const d of [-1,1])path(c,red,pts([-27,d*6],[-18,d*10],[-10,d*9]),2)
    })
    sparks(c,b,t,885,'#e64527')
  }
}
function exchange(c,s,v,at){
  const t=s.time,p=at(v.caster),pair=[v.target,v.other],valid=v.steps.some(m=>m.phase==='displace')
  const open=smooth(t,176,805),collapse=1-smooth(t,valid?1340:831,valid?1696:1153)
  if(!collapse||!open)return
  for(const [i,u] of pair.entries()){
    const b=at(u),d=i?1:-1
    const pts=[]
    const sourceX=p.x+17,sourceY=p.y-23
    for(let j=0;j<=40;j++){
      const f=j/40*open
      const z=1-smooth(t,810,1120)
      const a=mix(sourceX,b.x-3,1-z*(1-f)),h=mix(sourceY,b.y-16,1-z*(1-f))
      const r=1-z
      const coil=f*PI*(i?1.28:.91)*collapse+t*.0035+d
      pts.push(a+cos(coil)*r*(i?26:20),h+sin(PI*f)*d*29*z+sin(coil)*13*r+(f-.5)*d*17*r+6*sin(f*15+t*.008)*z)
    }
    alpha(c,collapse,()=>{
      light(c,b.x,b.y,28,'#62ffac78',.36)
      ribbon(c,pts,5,'#147561','#8ddc90')
      const X=pts.at(-2),Y=pts.at(-1)
      c.save();c.translate(R(X),R(Y));c.scale(d,1)
      stamp(c,{k:ink,g:'#137056',b:'#0f4550',h:mint,w:sun,y:gold},[
        '..kkkkkk','.khhhhggkk','khgggyygggkk','kgggykyhhhhhkk','kbgggggggggggk',
        '.kbbhhkkkkkkkk','..kbggw...w','...kbgghhhhk','....kkkkkkk'
      ],-11,-10,2)
      const fork=F(t/75)%2
      path(c,red,[11,2,18,2,24,2+3*fork],2)
      rect(c,red,20,-1,3,2)
      c.restore()
      for(let j=4;j<pts.length-1;j+=10){
        rect(c,gold,pts[j]+2,pts[j+1]+1,2,2)
        rect(c,mint,pts[j]+4,pts[j+1],2)
      }
    })
    if(!valid)glint(c,b.x,b.y-16,7*sin(PI*ramp(t,818,1140)),red)
    else glint(c,b.x+13*d,b.y-19,7*sin(PI*ramp(t,1271,1608)),mint)
  }
}
const draw={david:sling,blackbeard:broadside,tin:armor,ahab:harpoon,werewolf:hunt,joan:rally,minotaur:rush,pegasus:flight,hercules:blow,apollo:arrow,ares:frenzy,loki:exchange}
