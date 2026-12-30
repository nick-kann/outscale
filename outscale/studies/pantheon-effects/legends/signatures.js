import {R,F,min,max,sin,cos,abs,PI,stamp,rect,oval,line,path,poly,alpha,random,ramp,smooth} from './pixels.js'
import {foot,shadow,tile,pose,drawCel,glint,fragments} from './field.js'
import {atCell,timing} from './events.js'
import {mix,sun,gold,ink,brass,mint,part,light,chain,breaker,wet} from './detail.js'
export function backdrop(c,s,v,at){
  const t=s.time
  if(s.id==='poseidon'&&t<1500){
    for(const k of v.strip){
      const [i,j]=atCell(k),{x,y}=foot(s.day,i,j)
      alpha(c,1-smooth(t,1000,1500),()=>{
        tile(c,s.day,i,j,'#74edea','#2387b858')
        if(t>490)wet(c,x,y-8,26,s.time/60)
      })
    }
    for(const m of v.steps)if(m.phase==='displace'){
      const {x,y}=at(m.unit)
      alpha(c,smooth(t,755,1020)*(1-smooth(t,1170,1520)),()=>wet(c,x-12,y,31,t/37))
    }
  }
  if(v.shade){
    const [i,j]=atCell(v.shade.k)
    tile(c,s.day,i,j,'#adffd6','#291638cc')
  }
  if(s.id==='anubis'){
    const {x,y}=at(v.returned)
    alpha(c,1-smooth(t,1450,1940),()=>{
      tile(c,s.day,v.returned.x,v.returned.y,gold,'#aa6b2445')
      if(t>1100)light(c,x,y-3,31,'#ffc64cbc',.48)
    })
  }
  if(s.id==='athena'&&v.guard.armor){
    const {x,y}=at(v.guard)
    light(c,x+10,y,27,'#ffd5516f',.33)
  }
}
export function foreground(c,s,v,at){
  if(s.id==='hades')return shade(c,s,v,at)
  if(s.reduced)return
  if(s.id==='poseidon')wave(c,s,v,at)
  if(s.id==='anubis')scales(c,s,v,at)
  if(s.id==='athena')aegis(c,s,v,at)
}

// Area is explicit in the view. Occupied and vacated cells never imply new moves.
// A long, oblique crest connects the three ranks. The foreground profile
// is the cross-section of the whitecap. The back rolls a little earlier.
function swell(c,x,y,depth,f,t){
  const span=R(depth),phase=t/1000
  const rand=random(1922)
  if(f<.02)return
  const samples=[]
  for(let i=0;i<=span;i++){
    const u=i/span
    const h=sin(u*6.9+phase*6)*3+cos(u*12-phase*9)*2
    const base=x+10*(1-u)+h
    const peak=R(base+(20+7*sin(u*9+phase*4))*f)
    const v=y+i
    const height=R((42+4*sin(u*7+phase*2)+2*cos(u*14))*(.84+.16*u)*f)
    const b=R(v-height)
    const tail=R(base-25*f)
    samples.push({peak,b,v,tail,height})
    // Backwash casts a ground shadow. The lit face folds over a deep teal trough.
    rect(c,'#10324d80',tail-5,v,peak-tail+6,1)
    rect(c,'#075b79',tail-3,v-2,peak-tail-3,2)
    rect(c,'#2599ac',peak-8,v-3,5,2)
    if(i%5===1)rect(c,'#77e6cd',tail-rand(10)-3,v,rand(11)+4)
  }
  for(const [i,{peak,b,v,tail,height}] of samples.entries()){
    const n=1.64*f
    const stripe=(col,l,r,yy)=>rect(c,col,tail+l*(peak-tail),yy,(r-l)*(peak-tail)+1,2)
    for(const [col,start,end,dy] of [
      ['#142d46',0,.62,0],['#075478',.03,.68,.12],['#07809b',.11,.79,.37],
      ['#11acaf',.26,.9,.68],['#56dabc',.41,.95,.85],['#b8ffe6',.62,1,1]
    ])stripe(col,start,end,v-dy*height)
    if(i>0){
      const a=samples[i-1]
      line(c,'#095477',a.tail,a.v,tail,v,3,2)
      line(c,'#0b86a2',a.tail+4,a.v-a.height*.28,tail+5,v-height*.28,6,4)
    }
    const u=peak+sin(i*.44+t*.010)*n
    rect(c,'#209fae',u-3,b+2,5,5)
    rect(c,'#a1f5df',u-7,b-1,9,5)
  }
  // Raking lines follow the slope of the water. Break them up at the lip.
  for(let j=0;j<15;j++){
    const i=F(j*span/16),{peak,b,tail,v}=samples[i]
    const z=tail+(peak-tail)*.48
    const offset=rand(6)
    if(f<.4)continue
    path(c,j%3?'#077d99':'#0a5678',[tail+1,v-2,tail+6,v-14*f,z-3,b+9*f,peak-7,b+2],2)
    path(c,j%3?'#54e5ce':'#b0ffec',[tail+6,v-3-rand(6),z-5,b+13*f,z+offset,b+5,peak-9,b+2])
    if(j%2)path(c,'#80e8d9',[tail-3,v+1,tail+1,v-6,tail+3,v-7],2)
  }
  for(let i=0;i<span;i+=2){
    const {peak,b}=samples[i],a=sin(i*.3+t*.014)*2+cos(i*.48)*2
    rect(c,'#60dfc8',peak-9+a,b,11,5)
    rect(c,'#c5ffe3',peak-7+a,b,10,3+rand(6))
    rect(c,'#fffdda',peak-3+a,b,6,4)
    if(i%6===0){
      const lift=(i*.053+t*.002)%1
      rect(c,'#f2ffda',peak+2+6*lift,b-7*lift+9*lift*lift,rand(3)+1,2)
      rect(c,'#73dfd3',peak+7+rand(3),b+6,2,2)
    }
  }
  const near=samples.at(-1)
  breaker(c,near.tail+25*f,near.v,1,f,ramp(t,540,1160))
}
function wave(c,s,v,at){
  const t=s.time,across=v.strip[1]-v.strip[0]===1
  if(t<380||t>=1510)return
  const hand=at(v.caster)
  const head=foot(s.day,...atCell(v.strip[0]))
  const toe=foot(s.day,...atCell(v.strip[2]))
  const run=smooth(t,510,734)
  if(t<750){
    const x=mix(hand.x+21,head.x-16,run),y=mix(hand.y-21,head.y-12,run)
    glint(c,x,y,7*sin(PI*ramp(t,383,750)),mint)
    for(let i=0;i<9;i++){
      const q=run-i*.049
      if(q>0)rect(c,i%3?mint:'#239ec8',mix(hand.x+20,head.x-16,q),mix(hand.y-20,head.y-12,q)+sin(i*2)*3,4,2)
    }
  }
  const sweep=smooth(t,545,1250),rise=smooth(t,492,745),fall=smooth(t,937,1303)
  const q=rise*(1-fall)
  if(!q)return
  const z=mix(head.x-25,toe.x+52,sweep)
  if(across){
    light(c,z,head.y-4,36,'#61fff499',.34)
    wet(c,z-8,head.y,24*q,t/49)
    breaker(c,z,head.y-2,1,q*1.26,sweep)
  }else{
    alpha(c,min(1,q*4),()=>swell(c,z,head.y-4,toe.y-head.y,q,t))
  }
  for(const [j,k] of v.strip.entries()){
    const p=foot(s.day,...atCell(k))
    const blocked=v.units.some(u=>u.foe&&u.k===k&&!v.steps.some(m=>m.unit===u&&!m.clash))
    const crash=across?ramp(t,665+j*107,1014+j*107):ramp(t,860+j*26,1230+j*26)
    if(crash<=0||crash>=1)continue
    const spray=sin(PI*crash)
    if(blocked){
      alpha(c,1-crash,()=>{
        for(let i=0;i<5;i++){
          const x=p.x+19-i*3,y=p.y-4-i*3
          path(c,i%2?mint:'#449bcb',[x,y,x+6,y-6,x+3,y-12*spray,x-2,y-14*spray],2)
        }
      })
    }
    for(let i=0;i<9;i++){
      const a=i*7.82,d=9+crash*(17+i*2)
      const x=p.x+15+cos(a)*d+(blocked?-7:42)*crash,y=p.y+sin(a)*6-(10+i*3)*spray
      rect(c,i%2?mint:'#58adbd',x,y,4*(1-crash),3)
      rect(c,sun,x,y-1,3*(1-crash))
    }
  }
}
const shroud=[
  '........ttttt........','.......tmmmsst.......','......tmsspppst......',
  '.....tmppkkkppst.....','....tmppkkkkkppst....','....tspkkkkkkkppt....',
  '....tspkkykykkpmt....','....tmppkkkkkppmt....','...tmmsppkkkpssmmt...',
  '...tmpmsppppssmpst...','..tmpkpsmmsssmpppst..','..tppkkpssyssppkpmmt.',
  '.tmpkkpppsyppppkkpst.','.tppkppppskspkppkkpt.','tmpkppppskkkspppkkpst',
  'tpkpppspskkkpspppkkpt','tppppmspskkkppmsppkpt','tpppmtppskkkppsmmpppt',
  'tppt.tsppskpppst.tppp','ppt..tmpppspppsmt..tp','pt..tmpkpppppkppmt..t',
  't...tppptpppppptppt..','...tpppt.tppptpp.tpt.','...tptt...tpt..pt..t.',
  '..tt......tt....t....'
]
function shade(c,s,v,at){
  const t=s.time,next=s.phase==='next'
  if(!v.shade)return
  const {x,y}=foot(s.day,...atCell(v.shade.k))
  const rise=next?1:smooth(t,timing.shade,1670)
  const sink=next?smooth(t,516,timing.clear):0
  const q=rise*(1-sink)
  if(!q)return
  const b=R(y-50*q)
  const pal={k:'#150e20',p:'#282239',s:'#306465',m:'#5fc5a6',t:'#befce1',y:'#ffda7a'}
  shadow(c,x,y)
  light(c,x,y-5,34,'#66dcb66c',.37)
  c.save();c.beginPath();c.rect(x-24,y-57,48,58);c.clip()
  stamp(c,pal,shroud,x-21,b,2)
  c.restore()
  for(const d of [-1,1]){
    chain(c,x+d*22,y-3,x+d*6,b+18*q,4+sink*6,'#73857b')
    rect(c,'#161324',x+d*22-3,y-5,7,6)
    rect(c,pal.m,x+d*22-2,y-5,5,2)
  }
  if(!next&&!s.reduced){
    glint(c,x,y-26,7*sin(PI*ramp(t,1455,1850)),pal.t)
    const caster=at(v.caster)
    glint(c,caster.x-13,caster.y-31,5*sin(PI*ramp(t,1130,1640)),'#ec3c74')
  }
}

const ruby=[
  '.rrr.rrr.','rwwrrfffr','rwffrfffr','rffffffdr','.rffffdr.','..rffdr..','...rdr...','....r....'
]
const plume=[
  '.......ggg','......gwwg','.....gwswg','....gwwysg','...gwwysgg','...gwwygg.',
  '..gwwysgg.','.gwwyssg..','.gwyssg...','.gyssg....','..ygg.....','.y........','y.........'
]
function heart(c,x,y){
  stamp(c,{r:'#77172e',w:'#ffe2ae',f:'#fc3547',d:'#c8183c'},ruby,x-9,y-8,2)
}
function balance(c,x,y,t){
  const tilt=R(-10+15*smooth(t,240,544)-7*smooth(t,540,714)+2*smooth(t,714,877))
  const spread=R(8+29*smooth(t,82,385))
  light(c,x,y+16,59,'#fabe393d',.67)
  // Stepped plinth and fluted column.
  for(let i=0;i<3;i++){
    const w=16-i*4
    rect(c,ink,x-w,y+46-i*4,w*2,5)
    rect(c,i%2?'#19746c':brass,x-w+1,y+47-i*4,w*2-2,3)
    rect(c,gold,x-w,y+46-i*4,w*2)
  }
  rect(c,ink,x-5,y-5,11,44)
  rect(c,brass,x-4,y-4,9,42)
  rect(c,gold,x-3,y-4,5,42)
  rect(c,sun,x-3,y-4,1,41)
  for(const b of [y+12,y+32]){
    rect(c,ink,x-6,b,13,4);rect(c,'#249a90',x-5,b,11,2);rect(c,sun,x-5,b,11)
  }
  for(const d of [-1,1]){
    const a=x+d*spread,b=y+d*tilt
    for(const [k,w] of [[ink,8],[brass,6],[gold,4],[sun,1]])
      line(c,k,x-1,y-3,a-1,b-3,w===1?2:3,w)
    path(c,ink,[x,y+8,a,b,a+4*d,b-6],3)
    path(c,gold,[x,y+8,a,b,a+4*d,b-6],2)
    if(spread<25)continue
    const z=b+35
    for(const sign of [-1,1]){
      const X=a+sign*16
      line(c,ink,a,b+1,X,z,2)
      line(c,gold,a,b+1,X,z)
      for(let j=1;j<8;j++)rect(c,sun,a+2*j*sign,b+j*4,2)
    }
    oval(c,ink,a,b,4,4)
    oval(c,gold,a,b,3,3)
    oval(c,'#0e6860',a,b,2,2)
    part(c,a,z,1,1,(fill,edge)=>{
      fill(ink,[-18,-1,19,-1,15,4,6,9,-6,9,-15,4])
      fill(brass,[-15,0,16,0,10,5,6,7,-5,7,-12,4])
      edge(gold,[-16,0,16,0],2)
      edge(sun,[-16,-1,15,-1])
      edge(gold,[-10,3,-6,5,4,5],2)
    })
    if(d<0&&t<=925)heart(c,a,z-10)
    if(d>0)stamp(c,{w:sun,g:'#194047',y:'#427c6c',s:'#c6fff7'},plume,a-9,z-26,2)
  }
  stamp(c,{k:ink,g:gold,w:sun,b:brass,m:'#036463'},[
    '....k....','...kwk...','..kwggk..','..kggbk..','..kgbbk..','...kgk...',
    '.kkkgkkk.','kwgggggbk','.kkgmgbk.','..kgmgk..','...kgk...','....k....'
  ],x-9,y-17,2)
  glint(c,x,y,10*sin(PI*ramp(t,744,1050)))
}
function scales(c,s,v,at){
  const t=s.time,p=at(v.caster),to=at(v.returned)
  const x=p.x-10,y=p.y-111
  const q=smooth(t,24,340)*(1-smooth(t,975,1250))
  if(q>0){
    alpha(c,q,()=>{
      oval(c,'#1917337f',x,p.y-13,44,7)
      balance(c,x,y+R(25*(1-q)),t)
    })
  }
  if(t>=925&&t<1430){
    const a=ramp(t,925,1350)
    for(let j=11;j>=0;j--){
      const u=a-j*.031
      if(u<0)continue
      const X=mix(x-37,to.x,u),Y=mix(y+25,to.y-8,u)-sin(PI*u)*36
      if(j)rect(c,j%2?sun:gold,X-1,Y-1,4-j*.2,4-j*.2)
      else{
        light(c,X,Y,19,'#feca51cf')
        alpha(c,1-smooth(t,1260,1430),()=>heart(c,X,Y))
      }
    }
  }
  if(t>=1160&&t<1820){
    const a=ramp(t,1160,1820)
    const rand=random(933)
    for(let i=0;i<14;i++){
      const phase=(a+i*.223)%1
      const z=to.x+sin(phase*6+i)*22,b=to.y-phase*60
      rect(c,i%2?gold:sun,z,b,rand(4)+1,2)
    }
    glint(c,to.x,to.y-25,sin(a*PI)*9)
  }
}
export function returning(c,s,u,x,y){
  const t=s.time,q=smooth(t,1190,timing.return)
  if(q===0)return
  const h=R(q*54)
  shadow(c,x,y,q)
  c.save();c.beginPath();c.rect(x-35,y-h,70,h+1);c.clip()
  drawCel(c,pose(u.name,'idle',0,'#ffcc5790'),x,y)
  c.restore()
  for(let j=0;j<3;j++){
    const z=y-h+5*j
    if(z>y)continue
    for(let i=-19;i<=19;i++){
      const b=z+3*sin(i*.11+q*6)
      rect(c,brass,x+i,b+2,1,2)
      rect(c,i>1?gold:sun,x+i,b,1,2)
    }
  }
}

const owl=[
 'w...........w','gw..ggggg..wg','ggggwwwwwgggg','.ggggwwwgggg.',
 '.kkkkkgkkkkk.','.kwwkwgwkwwk.','.kwkwkbkwkwk.','..gggbwbggg..',
 '...wwwgwww...','...gwgwgwg...','...gggwggg...','....gwgwg....','.....gbg.....'
]
export function ward(c,x,y,n){
  // Three outside studs are legible below the shield even on a small display.
  const a=x+12,b=y-9
  rect(c,ink,a-11,b,21,7)
  for(let j=0;j<3;j++){
    const u=a-10+7*j
    rect(c,j<n?gold:'#64404a',u,b+1,5,5)
    if(j<n){rect(c,sun,u,b+1,4);rect(c,brass,u+1,b+5,4)}
  }
}
function shield(c,x,y,q,lit,t){
  if(q<.1)return
  const w=R(q*19),h=R(q*25)
  for(const [k,d] of [[ink,0],[brass,1],[gold,3],['#784127',5],['#09343b',6],['#175545',8]]){
    oval(c,k,x,y,w-d,h-d)
  }
  for(let i=0;i<22;i++){
    const a=(i+.5)*PI/11
    const X=x+R(cos(a)*(w-3)),Y=y+R(sin(a)*(h-3))
    rect(c,'#955328',X-1,Y-1,2,3)
    rect(c,i<9?'#ffdd63':sun,X-1,Y-1,2,2)
  }
  if(q>.69){
    const f=q>.88?2:1
    stamp(c,{w:'#ffc862',b:ink,g:'#c7792f',k:'#071520'},owl,x-6*f,y-6*f,f)
    for(let i=-1;i<=1;i++){
      oval(c,ink,x+i*7,y+16-abs(i)*2,3,3)
      oval(c,i+1<lit?mint:'#55424d',x+i*7,y+16-abs(i)*2,2,2)
    }
  }
  if(t>0)glint(c,x-10,y-19,7*t)
}
function aegis(c,s,v,at){
  const t=s.time,next=s.phase==='next',p=at(v.caster),u=at(v.guard)
  const strike=next?timing.counter:timing.guard,hit=v.hits[0]
  const cx=u.x+21,b=u.y-23
  if(!next&&t<650){
    const q=smooth(t,227,585)
    for(let j=8;j>=0;j--){
      const f=q-j*.045
      if(f<=0)continue
      const x=mix(p.x+16,cx,f),y=mix(p.y-27,b,f)-36*sin(f*PI)
      if(j)rect(c,j%2?gold:sun,x,y,6,3)
      else glint(c,x,y,8)
    }
  }
  const expiring=next&&!hit
  const q=expiring?smooth(t,223,471)*(1-smooth(t,737,timing.expire)):smooth(t,next?225:424,next?495:675)*(1-smooth(t,strike+70,strike+315))
  const impact=hit?sin(PI*ramp(t,strike,strike+246)):0
  if(q>0){
    light(c,cx,b,32*q,'#ffcb596f')
    shield(c,cx-4*impact,b,q,v.guard.armor,next?0:sin(PI*ramp(t,500,865)))
  }
  if(!hit)return
  const source=at(hit.from)
  if(hit.from.name!=='hercules'&&t>strike-277&&t<strike){
    const f=ramp(t,strike-277,strike)
    const x=mix(source.x-13,cx+10,f),y=mix(source.y-24,b,f)-sin(PI*f)*7
    if(hit.from.name==='blackbeard')path(c,gold,[x+13,y-1,x+3,y],2)
    oval(c,ink,x,y,4,4);oval(c,'#a78377',x-1,y-1,2,2);rect(c,sun,x-2,y-2,2)
  }
  if(impact>0){
    glint(c,cx+10,b,14*impact)
    fragments(c,cx+10,b+5,ramp(t,strike,strike+246),gold,9,19)
  }
}
