import {R,F,min,max,sin,cos,abs,PI,stamp,rect,oval,line,path,poly,alpha,random,ramp,smooth} from './pixels.js'
import {foot,tile,glint,fragments,pose,drawCel} from './field.js'
import {atCell,impact,healing,travel} from './events.js'
import {mix,sun,gold,ink,brass,mint,ice,steel,red,light,dust,vapor,flame,hoof,crumb,heart,wing,feather,pennant,gift} from './detail.js'
const pos=(s,k)=>foot(s.day,...atCell(k))
// Resolution markers use viewer cells. A blocked path never previews a
// successful landing. Gingerbread's two public possibilities clear on use.
function cell(u,v,t){
  return v.steps.filter(m=>m.unit===u&&t>=m.end&&!m.clash).at(-1)?.to??u.k
}
export function backdrop(c,s,v,at){
  const {id,time:t,reduced}=s,A=at(v.caster)
  const mark=(k,col=gold)=>tile(c,s.day,...atCell(k),col,col+'24')
  for(const h of v.hits)if(t>=h.at-256||reduced)mark(h.k,h.unit.foe?gold:'#ff9771')
  for(const u of v.group)mark(u.k,mint)
  if(id==='michael')mark(v.target.k,ice)
  if(id==='gingerbread'&&t<travel[id][0])for(const k of v.hints){
    mark(k,ice)
    const a=pos(s,k)
    crumb(c,a.x,a.y-17,0,1)
  }
  if(id==='genie'){
    mark(cell(v.target,v,t),v.choice==='Life'?mint:gold)
    if(v.choice==='Freedom'&&t>817){
      const jump=v.steps.find(m=>m.phase==='displace')
      mark(jump?jump.to:v.landing,jump?mint:'#f38973')
    }
  }
  for(const m of v.steps){
    if(m.unit===v.caster&&(!v.hints.length||t>=m.start))mark(m.to,m.clash&&t>m.end-150?'#ff8265':gold)
    if(!m.clash&&m.unit===v.caster&&t<m.end){
      const b=pos(s,m.to)
      light(c,b.x,b.y-4,23*ramp(t,m.start,m.end),'#ffd38d7e',.37)
    }
  }
  if(id==='horseman'||id==='suntzu'){
    for(const u of [v.target,v.other])if(u&&t<impact[id])mark(cell(u,v,t),id==='horseman'?'#f48958':'#f2aa78')
  }
  if(reduced)return
  if(id==='aladdin')rug(c,s,A)
  if(id==='gingerbread')trail(c,s,v)
  if(id==='hermes')wind(c,s,v,at)
  if(id==='genie'&&v.choice==='Freedom')seams(c,s,v)
  if(id==='horseman')tracks(c,s,v,at)
  if(id==='michael')light(c,at(v.target).x,at(v.target).y-4,33*sin(PI*ramp(t,111,1565)),'#ffdf8bab',.35)
}
export function foreground(c,s,v,at){
  if(s.reduced){
    if(s.id==='michael')wing(c,at(v.target).x-14,at(v.target).y-12,-1,14,.8)
    return
  }
  const {id,time:t}=s
  effects[id](c,s,v,at)
  const m=v.steps.find(m=>m.clash)
  if(m){
    const f=ramp(t,m.start,m.end),a=pos(s,m.to)
    alpha(c,sin(PI*f),()=>{
      for(const d of [-1,1]){
        const b=[a.x-7,a.y-17-7*d,a.x+7,a.y-17+7*d]
        path(c,ink,b,5);path(c,red,b,3);path(c,sun,b)
      }
    })
  }
}
function flash(c,x,y,q,color=gold){
  if(q<=0||q>=1)return
  glint(c,x,y,11*(1-q),color)
  alpha(c,1-q,()=>{
    for(let i=0;i<6;i++){
      const a=i*2.39,r=6+q*15,b=cos(a),d=sin(a)
      line(c,i%2?sun:color,x+r*b,y+r*d+q*q*7,x+(r+3)*b,y+(r+3)*d+q*q*7,2)
    }
  })
}
function trace(c,pts,color,bright=sun,w=3){
  path(c,ink,pts,w+1);path(c,color,pts,w);path(c,bright,pts)
}
// A woven cloth, two rows of knotted fringe and a traveling ripple.
function rug(c,s,a){
  const t=s.time,q=smooth(t,22,353)*(1-smooth(t,1051,1368))
  if(!q)return
  const x=a.x,y=a.y-a.lift+1,w=R(25*q)
  alpha(c,min(1,q*3),()=>{
    oval(c,'#16142c66',x,a.y,w+3,5)
    for(let i=-w;i<=w;i++){
      const j=y+R(2*sin(t*.014+i*.2)-5*(i/max(1,w))**6)
      const b=x+i
      rect(c,ink,b,j-5,1,13);rect(c,'#633089',b,j-4,1,11)
      rect(c,'#c44852',b,j-3,1,8)
      for(const n of [-4,5])rect(c,gold,b,j+n)
      if(abs(i)>w-4)rect(c,'#ffdb83',b,j-4,1,10)
      if(abs(i)<w-6){
        const f=abs((i+27)%10-5)
        rect(c,'#492776',b,j-f+1,1,2*f+1)
        rect(c,'#ffce58',b,j+f);rect(c,'#fff4af',b,j-f)
      }
      if(abs(i)===w)for(let k=-3;k<7;k+=3){
        const d=Math.sign(i)
        line(c,brass,b,j+k,b+4*d,j+k+2,2)
        line(c,gold,b,j+k,b+4*d,j+k+2)
      }
    }
  })
}
function carpet(c,s,v,at){
  const a=at(v.caster),t=s.time,f=ramp(t,299,1070)
  if(f>0&&f<1){
    for(let i=0;i<4;i++){
      const x=a.x-21-4*i,y=a.y-a.lift-2-2*i+sin(f*9+i)*4
      rect(c,i%2?gold:sun,x,y,4,1)
    }
  }
  dust(c,a.x,a.y,ramp(t,1070,1390),'#bd965f',15)
}
function trail(c,s,v){
  const m=v.steps[0],a=pos(s,m.from),b=pos(s,m.to),t=s.time
  for(let i=0;i<7;i++){
    const f=i*.121*(m.clash?.46:1),q=ramp(t,m.start+i*43,m.end+i*37)
    if(q<=0||q>=1)continue
    const x=a.x+(i%2?-4:3)+7*sin(PI*f),y=mix(a.y,b.y,f)
    alpha(c,1-smooth(q,.64,1),()=>{
      crumb(c,x,y,q,i%2?-1:1)
      rect(c,i%3?'#fffbd1':'#ec3038',x+5,y-5,3,2)
    })
  }
}
function catchMe(c,s,v,at){
  const p=at(v.caster),t=s.time,q=ramp(t,298,860)
  if(q&&q<1){
    for(let i=0;i<3;i++)line(c,i%2?'#ec9a46':sun,p.x-8+7*i,p.y-35,p.x-13+7*i,p.y-38-12*sin(PI*q))
  }
  dust(c,p.x,p.y-2,ramp(t,858,1184),'#dc9552',12)
}
// A shot and a separate reply. A KO removes only the latter.
function gun(c,t,from,to,fire,land,d,k){
  const a=from.x+d*22,b=from.y-23,X=to.x-7*d,Y=to.y-21
  const f=ramp(t,fire,land)
  if(f>0&&f<1){
    const x=mix(a,X,f),y=mix(b,Y,f)
    line(c,brass,x-18*d,y,x,y,3);line(c,k,x-17*d,y,x+2*d,y)
    rect(c,sun,x-2,y-1,4,3)
  }
  const q=sin(PI*ramp(t,fire-34,fire+142))
  if(q>0){
    light(c,a,b,19*q,'#ffa136ac')
    poly(c,k,[a,b-2,a+7*d,b-6*q,a+5*d,b-2,a+18*d*q,b,a+6*d,b+2,a+7*d,b+7*q,a,b+2])
    glint(c,a,b,6*q)
  }
  vapor(c,a,b,ramp(t,fire+54,fire+524),'#a49b97',3)
  flash(c,X,Y,ramp(t,land,land+276),k)
}
function quick(c,s,v,at){
  const a=at(v.caster),b=at(v.target),t=s.time
  if(!v.hits.length){
    glint(c,a.x+14,a.y-19,4*sin(PI*ramp(t,274,810)),ice)
    return
  }
  gun(c,t,a,b,405,582,1,gold)
  if(v.hits.length>1)gun(c,t,b,a,699,908,-1,'#f7704a')
}
// Short tapered glints, each tied to one extension. Leave no letter behind.
function slash(c,s,v,at){
  const a=at(v.caster),t=s.time
  for(const [i,start] of [180,413,639].entries()){
    const u=ramp(t,start+81,start+218)
    if(!u||u===1)continue
    const x=a.x+30,y=a.y-[28,24,27][i]
    const d=[-1,1,-1][i]
    const q=sin(PI*u)
    // Light travels up the rapier to the contact point.
    alpha(c,q,()=>{
      line(c,'#f8fdff',a.x+17,y-2,x,y)
      const X=x-6+u*15,Y=y+d*(u-.5)*23
      poly(c,i===2?'#ef4650':'#9cd4ed',[X-10,Y-14*d,X-2,Y-5*d,X+2,Y+6*d,X+6,Y+11*d,X+2,Y-1*d])
      line(c,sun,X-3,Y-5*d,X+3,Y+6*d,2)
    })
    if(u>.32)flash(c,x,y,(u-.32)/.68,i===2?red:gold)
  }
  if(v.reply==='signature'){
    const f=ramp(t,773,1102)
    if(f>0&&f<1)fragments(c,at(v.target).x-20,a.y-13,f,gold,4,12)
  }
}
// Pursuit. The embers only cross the board once displacement is resolved.
function tracks(c,s,v,at){
  if(!v.hits.length)return
  const a=at(v.caster),b=at(v.target),t=s.time
  for(let i=1;i<=7;i++){
    const f=ramp(t,836+i*42,1236+i*39),d=i%2?-1:1
    if(!f||f===1)continue
    const x=mix(a.x,b.x,i/8),y=mix(a.y,b.y,i/8)+d*5
    hoof(c,x,y,d,sin(PI*f))
    if(f<.68)flame(c,x,y,f,.5*sin(PI*f),true)
  }
}
function pumpkin(c,x,y){
  stamp(c,{k:ink,p:'#612449',r:'#ae3420',o:'#fc7b15',y:'#ffe362',w:sun},[
    '......kk.....','.....kp......','...krrkrrk...','..kooyoyook..','.koooyoyorok.',
    'kroyoyoyoyork','krkkooyookkrk','krkwkoookwkpk','krokkoyokkork','krorkkkkkrork',
    '.krokwkwkork.','..krrooorpk..','....kkpkk....'
  ],x-12,y-12,2)
}
function pursuit(c,s,v,at){
  const a=at(v.caster),b=at(v.target),t=s.time
  const seal=sin(PI*ramp(t,17,1081))
  if(seal>0)alpha(c,seal,()=>{
    const X=b.x,Y=b.y-54
    flame(c,X,Y-2,t/790,.7,true)
    trace(c,[X-6,Y-5,X,Y+2,X+6,Y-5],'#bb383d','#ffde7a',3)
  })
  if(!v.hits.length){vapor(c,b.x,b.y-48,ramp(t,859,1350),'#766989',4);return}
  const f=ramp(t,865,1196)
  if(f>0&&f<1){
    for(let i=6;i>=0;i--){
      const r=max(0,f-i*.042),x=mix(a.x+20,b.x,r),y=mix(a.y-41,b.y-23,r)-35*sin(r*PI)
      if(i)flame(c,x,y,r,(7-i)*.18,true)
      else{flame(c,x,y-8,r,1.29);pumpkin(c,x,y)}
    }
  }
  const q=ramp(t,1195,1586)
  if(q>0&&q<1){
    flash(c,b.x-5,b.y-22,q,'#f88229')
    for(const d of [-1,1])flame(c,b.x+13*d,b.y-5,q,1.1*sin(PI*q),true)
    fragments(c,b.x,b.y,q,'#ff882a',7,22)
  }
}
// Never draw extra weapons. Sparks belong at the club / katana contact.
function swords(c,s,v,at){
  if(v.reply!=='hit')return
  const t=s.time,a=at(v.caster),b=at(v.target)
  const f=ramp(t,511,749)
  if(f>0&&f<1){
    flash(c,a.x+17,a.y-27,f,ice)
    glint(c,a.x+17-13*f,a.y-27+11*f,4*sin(PI*f),ice)
  }
  const q=ramp(t,844,984)
  if(q>0&&q<1){
    const x=a.x+14,y=a.y-30
    alpha(c,sin(q*PI),()=>{
      // Narrow highlight behind the existing katana during its forward cut.
      const p=[x,y-17+q*20,x+9,y-11+q*18,x+13,y-4+q*14,x+15,y-1+q*13]
      path(c,'#79b0ce',p,2);path(c,sun,p)
    })
  }
  flash(c,b.x-12,b.y-24,ramp(t,909,1137),ice)
}
function seal(c,x,y){
  // A command scroll with two wooden rollers and a wax seal.
  stamp(c,{k:ink,r:'#ae2936',g:gold,h:sun,b:brass,w:'#e3ae63'},[
    '.kkkkkkkkkkk','kgbwwwwwwwbgk','.kbhhhhhhhbk','.kwhrhhhhrwk','.kwhrhrrhrwk',
    '.kwhrhrhhrwk','.kwhrhhhrhwk','.kwhhhhhhwwk','.kwhhrrrwwwk','kgbwrrgrrwbgk',
    '.kkkrrrrrkkk','....rr.rr','....r...r'
  ],x-12,y-12,2)
}
function divide(c,s,v,at){
  const a=at(v.caster),b=at(v.target),z=at(v.other),t=s.time
  const q=ramp(t,182,500),pair=!!v.hits.length
  if(t<182||t>1550)return
  // Command ribbons to the units' outside edges keep both faces unobscured.
  const dots=[b,z].map((p,i)=>[p.x-12,p.y-55+i*4])
  alpha(c,1-smooth(t,912,1034),()=>{
    for(const [x,y] of dots){
      const pts=[]
      for(let j=0;j<15;j++){
        const f=j/14*q
        pts.push(mix(a.x+13,x,f),mix(a.y-26,y,f)-18*sin(f*PI)+5*sin(f*10+t*.015))
      }
      trace(c,pts,'#963140','#f7b972',2)
    }
  })
  const f=ramp(t,940,1254)
  alpha(c,smooth(t,321,521)*(1-smooth(t,1147,1435)),()=>{
    if(pair){
      const cord=[]
      for(let j=0;j<=12;j++){
        const u=j/12,h=sin(PI*u)
        cord.push(mix(dots[0][0],dots[1][0],u)-9*h,mix(dots[0][1],dots[1][1],u)+13*h)
      }
      trace(c,cord,'#a51c34',gold,2)
    }
    for(let i=0;i<2;i++){
      const [x,y]=dots[i]
      if(!pair)seal(c,x-11*f,y+23*f*f)
      else seal(c,x,y)
    }
  })
  if(pair)for(const p of [b,z]){
    const g=ramp(t,1080,1436)
    if(g>0&&g<1){
      const X=p.x-17+34*g,Y=p.y-9-34*g
      alpha(c,sin(PI*g),()=>trace(c,[p.x-16,p.y-11,X,Y],'#9d2437','#ffdd85',5))
      flash(c,p.x-7,p.y-20,ramp(t,1215,1440),red)
    }
  }
}
function encircle(c,s,v,at){
  const a=at(v.caster),b=at(v.target),t=s.time,p=v.hits[0]
  const flank=p.amount===4
  for(const d of flank?[-1,1]:[-1]){
    const f=smooth(t,88,475)*(1-smooth(t,797,1114))
    if(f)alpha(c,f,()=>{
      const x=b.x+31*d,y=b.y-58
      line(c,ink,x,y-6,x,y+17,3);line(c,gold,x,y-6,x,y+15)
      pennant(c,x,y,-d,f,'#a8242c',17)
      trace(c,[x,y+26,x-7*d*f,y+33,x,y+40],brass,gold,3)
    })
  }
  const q=ramp(t,582,825)
  if(q>0&&q<1){
    const x=mix(a.x+21,b.x-5,q),y=mix(a.y-28,b.y-21,q)-7*sin(q*PI)
    trace(c,[x-22,y+3,x,y],brass,gold,2)
    poly(c,ice,[x-4,y-3,x+6,y,x-4,y+4])
  }
  if(v.target.armor&&t>209&&t<1172)alpha(c,sin(PI*ramp(t,209,1172)),()=>{
    trace(c,[b.x-18,b.y-39,b.x-23,b.y-21,b.x-17,b.y-8],'#3780b3',mint,5)
  })
  if(flank){
    const g=ramp(t,742,1090)
    if(g>0&&g<1)for(const d of [-1,1]){
      const x=b.x+(30-21*g)*d,y=b.y-23
      alpha(c,sin(g*PI),()=>trace(c,[x,y-15,x-9*d,y,x,y+13],'#b72337',gold,4))
    }
  }
  flash(c,b.x-7,b.y-17,ramp(t,825,1150),flank?gold:ice)
}
// Three Wishes. The same stream takes on a different shape at each wish.
function seams(c,s,v){
  const t=s.time,f=smooth(t,810,1080)*(1-smooth(t,1480,1810))
  const jump=v.steps.find(m=>m.phase==='displace')
  if(!f)return
  const a=jump?[jump.from,jump.to]:[v.landing]
  for(const k of a){
    const {x,y}=pos(s,k)
    light(c,x,y-3,25*f,jump?'#40edbe8f':'#eb6b4980',.42)
    for(let i=0;i<9;i++){
      const X=x+(i-4)*4*f,Y=y-3
      const h=f*(41-abs(i-4)*4+6*sin(i*7+t*.019))
      line(c,jump?'#106c6766':'#8f334977',X-1,Y,X-1,Y-h,4)
      rect(c,jump?mint:'#ffb965',X,Y-h,3,4)
      rect(c,sun,X,Y-4,2,3)
    }
  }
}
function wishes(c,s,v,at){
  const a=at(v.caster),b=at(v.target),t=s.time,life=v.choice==='Life',power=v.choice==='Power'
  const k=power?'#ffaa39':mint,f=ramp(t,432,life?751:884)
  alpha(c,sin(PI*ramp(t,388,1116)),()=>{
    const pts=[]
    for(let i=0;i<=32;i++){
      const g=f*i/32
      const x=mix(a.x+20,b.x-2,g),y=mix(a.y-25,b.y-41,g)-sin(PI*g)*23
      pts.push(x,y+4*sin(4*PI*g+.02*t))
    }
    trace(c,pts,power?'#cb411d':'#008767',k,4)
    glint(c,pts.at(-2),pts.at(-1),6,k)
  })
  if(life){
    const q=ramp(t,579,1243)
    if(q>0&&q<1){
      alpha(c,sin(PI*q),()=>{
        light(c,b.x,b.y,33,'#5affba9e',.36)
        heart(c,b.x,b.y-42-15*q,2)
        for(let j of [-1,1])for(let i=0;i<2;i++){
          const x=b.x+j*(13+i*8),y=b.y-3-31*q-i*8
          rect(c,mint,x-3,y,7,2);rect(c,sun,x,y-3,2,8)
        }
      })
    }
  }else if(power){
    const end=at(v.hits[0].unit)
    const r=ramp(t,976,1340),u=ramp(t,696,1524)
    alpha(c,sin(PI*u),()=>{
      const x=b.x+16+32*r,y=b.y-24
      for(const d of [-1,1]){
        const Y=y+9*d*(1-r)
        poly(c,'#d84223',[x-18,Y-4,x+10,Y,x-18,Y+5,x-11,Y])
        trace(c,[x-11,Y,x+9,Y],gold,sun,3)
      }
      flame(c,b.x+18,b.y-14,u,.93)
    })
    flash(c,end.x-9,end.y-22,ramp(t,1340,1690))
  }else if(!v.steps.some(m=>m.phase==='displace')){
    const X=pos(s,v.landing),q=ramp(t,996,1505)
    if(q>0&&q<1)alpha(c,sin(PI*q),()=>{
      for(const d of [-1,1])trace(c,[X.x-7,X.y-41-7*d,X.x+7,X.y-41+7*d],red,sun)
    })
  }else{
    for(const m of v.steps)if(m.phase==='displace'){
      for(let i=0;i<2;i++){
        const p=pos(s,i?m.to:m.from)
        const f=ramp(t,927+i*240,1310+i*240)
        if(f>0&&f<1)for(let d of [-1,1]){
          const height=i?f:1-f
          trace(c,[p.x+d*16,p.y-2,p.x+d*18,p.y-40*height,p.x,p.y-53*height],'#138575',mint)
        }
      }
    }
  }
}
// Winged Sandals. An echo is only painted behind the live, moving actor.
function wind(c,s,v,at){
  const m=v.steps[0],a=pos(s,m.from),b=pos(s,m.to)
  const q=ramp(s.time,m.start,m.end)
  if(q===0||q===1)return
  function spot(f){
    const r=sin(PI*f)
    return [a.x+22*r,mix(a.y,b.y,m.clash?.49*r:smooth(f,0,1))-16*r]
  }
  for(const d of [-1,1]){
    const pts=[]
    for(let i=0;i<16;i++){
      const f=max(0,q-i*.023),[x,y]=spot(f)
      pts.push(x+d*11+sin(f*8)*5,y-12)
    }
    alpha(c,sin(q*PI),()=>trace(c,pts,d<0?'#eb8c21':'#73b5c5',sun,2))
  }
  for(let j=2;j>=1;j--){
    const u=q-.105*j
    if(u<=0)continue
    const [x,y]=spot(u)
    alpha(c,sin(q*PI)*(.39-j*.093),()=>drawCel(c,pose('hermes','walk',u*890,'#ffdb77bb'),x,y))
  }
}
function sandals(c,s,v,at){
  const a=at(v.caster),t=s.time,q=ramp(t,173,1122)
  if(q>0&&q<1){
    const X=a.x-14,Y=a.y-a.lift-7
    alpha(c,sin(q*PI),()=>{
      wing(c,X,Y,-1,14,.35+.65*sin(q*PI*3))
      glint(c,X,Y,5)
    })
  }
  const m=v.steps[0]
  if(!m.clash){
    const p=pos(s,m.to),f=ramp(t,902,1351)
    if(f>0&&f<1)alpha(c,sin(PI*f),()=>{
      for(let i=0;i<3;i++){
        const x=p.x-21+(i*15)+f*6,y=p.y+1-10*(1-f)
        feather(c,x,y,x+5,y-7,2)
      }
    })
  }
}
function guardian(c,s,v,at){
  const a=at(v.caster),b=at(v.target),t=s.time
  const r=smooth(t,132,536)*(1-smooth(t,953,1452))
  const e=v.hits.find(h=>h.unit===v.target)
  if(r){
    const spread=1-smooth(t,561,814)+smooth(t,866,1326)
    alpha(c,r,()=>{
      for(const d of [-1,1]){
        // Close around the protected fighter, then turn the tips outward.
        const X=b.x+d*18,Y=b.y-28
        // Fold a bank of white primaries over the bronze shoulder.
        c.save();c.translate(R(b.x+d*(9+5*spread)),R(b.y-17));c.scale(d,1)
        stamp(c,{k:'#543342',b:'#ac6641',g:gold,w:'#ffffdf',h:'#e2b991'},[
          '..............kk','............kkwk','..........kkwwwk','.........kwwwwhk',
          '........kwwwhhkk','.......kwwhhkkwk','.....kkwwhkwwwwk','....kwwhhwwwwhkk',
          '...kwwhwwwhhkkk','..kwhhwwhkwwwk','.kghwwhwwwwhk','kggwhwhwwhhkk',
          'kgwhhwwhhkwk','kghwwhhwwhk','kbghhhwhhk','.kbggghhk','..kkkkkk'
        ],0,-35-8*spread,3)
        c.restore()
        const drift=ramp(t,699,1404)
        if(drift>0)feather(c,X+16*d,Y+21*drift,X+d*(25+8*drift),Y-13+16*drift,4,sun)
        const p=[b.x+d*8,b.y-10,b.x+13*d,b.y-13,X,Y,X+4*d,Y-9]
        trace(c,p,'#b46827',gold,3)
        glint(c,X,Y,4)
      }
      for(let j=0;j<2;j++)if(t<885||j<v.target.shield)glint(c,b.x-5+10*j,b.y-47,4)
    })
  }
  if(!e)return
  if(e.from.name==='david'){
    const p=at(e.from),q=ramp(t,660,885)
    if(q>0&&q<1){
      const x=mix(p.x+8,b.x-15,q),y=mix(p.y-21,b.y-26,q)-11*sin(q*PI)
      oval(c,ink,x,y,4,4);oval(c,'#d99548',x,y-1,3,3)
    }
  }
  flash(c,b.x+(e.from.name==='david'?-14:14),b.y-23,ramp(t,884,1120),ice)
  for(const h of v.hits)if(h.from===v.caster){
    const p=at(h.unit),q=ramp(t,949,h.at)
    if(q>0&&q<1){
      const x=mix(a.x+14,p.x-12,q)-18*sin(q*PI),y=mix(a.y-21,p.y-23,q)
      const d=Math.sign(a.y-p.y)
      light(c,x,y,15,'#ffcc689e')
      feather(c,x+7,y+14*d,x-3,y-5*d,5,'#fff7b4')
      glint(c,x-3,y-6*d,5)
    }
    flash(c,p.x-9,p.y-22,ramp(t,1309,1590))
  }
}
function delivery(c,s,v,at){
  const a=at(v.caster),t=s.time
  for(const [i,g] of v.gains.entries()){
    const b=at(g.unit),q=ramp(t,516+86*i,g.at),r=ramp(t,g.at,g.at+514)
    if(q>0&&q<1){
      const X=mix(a.x+21,b.x-11,q),Y=mix(a.y-32,b.y-32,q)-41*sin(PI*q)
      oval(c,'#20163578',X,mix(a.y,b.y,q),7,2)
      for(let n=1;n<5;n++){
        const u=max(0,q-.044*n),x=mix(a.x+21,b.x-11,u),y=mix(a.y-32,b.y-32,u)-41*sin(PI*u)
        rect(c,n%2?sun:ice,x,y,3,2)
      }
      gift(c,X,Y,q>.21?2:1)
    }
    if(r>0&&r<1){
      const x=b.x-12,y=b.y-43-8*r
      alpha(c,1-smooth(r,.55,1),()=>{
        light(c,b.x,b.y-2,26,'#72ffa690',.32)
        for(const d of [-1,1]){
          const z=x+14*r*d
          trace(c,[z-5,y+7+15*r*r,z,y+3+11*r*r,z+4,y+7+15*r*r],'#c82238',gold,2)
        }
        heart(c,x,y,1)
      })
    }
  }
}
const effects={aladdin:carpet,gingerbread:catchMe,billy:quick,zorro:slash,horseman:pursuit,musashi:swords,suntzu:divide,genghis:encircle,genie:wishes,hermes:sandals,michael:guardian,santa:delivery}
