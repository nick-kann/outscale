import {R,F,sin,cos,PI,min,max,abs,random,layer,rect,line,path,poly,oval,alpha,smooth,ramp,stamp} from './pixels.js'
import {pose,drawCel,shadow,glint,fragments,arc} from './field.js'

const copper='#cd8651', gold='#ffc34c', ivory='#fff4ae', cyan='#69d9fa', green='#baf673'
const mask=layer(112,96)
// A moving front reveals the unmodified sheet. Every row includes a chipped
// leading edge and a narrow band of the lit material.
function assemble(c,id,x,y,f,key){
  if(f>=1){drawCel(c,pose(id),x,y);return}
  if(f<=0)return
  const lit=pose(id,'idle',0,key),art=pose(id)
  mask.clearRect(0,0,112,96)
  for(let i=14;i<99;i+=2){
    const edge=R(99-94*f+4*sin(i*1.6)+2*cos(i*.57))
    if(edge<96)mask.drawImage(art,i,edge,2,96-edge,i,edge,2,96-edge)
    mask.drawImage(lit,i,edge-10,2,10,i,edge-10,2,10)
  }
  drawCel(c,mask.canvas,x,y)
}
function serpent(c,x,y,s,t,i){
  const h=(35+8*i)*t
  const loc=u=>[x+s*(4+u*17+sin(u*6+t*6+i)*6),y-h*u]
  const p=[]
  for(let j=0;j<=19;j++)p.push(...loc(j/19))
  for(const [w,k] of [[7,'#102131'],[5,'#15734a'],[2,'#88c744']]){
    path(c,k,p.map(v=>v-w/2),w)
  }
  for(let j=2;j<18;j+=4){
    const [a,b]=loc(j/19)
    rect(c,'#f1cb4a',a-2,b,5,2)
  }
  const [u,v]=loc(1)
  c.save();c.translate(R(u),R(v));c.scale(-s,1)
  stamp(c,{a:'#0b2230',b:'#33ab60',c:'#ffef6b',d:'#08764a'},[
    '...aaaaaa..','..abbbbbba.','.abbbcabbaa','abdddaaaaa.','addda......','.aaaaaa....'], -5,-4)
  if(t>.6){rect(c,'#ee514a',5,-1,5);rect(c,'#fb6577',9,-2,2)}
  c.restore()
}
function serpents(c,x,y,t,day){
  const f=smooth(t,.02,.49)*(1-smooth(t,.55,.97))
  alpha(c,f,()=>{
    for(const s of [-1,1]){
      const q=[x,y,x+s*10,y-4,x+s*9,y-7,x+s*23,y-12,x+s*17,y-14]
      path(c,'#20152c',q,3);path(c,'#77cf67',q)
      oval(c,'#193e30',x+s*12,y,8,2)
      serpent(c,x+s*4,y,s,f,s===1?0:1)
    }
  })
  fragments(c,x,y,ramp(t,.02,.68),day?'#c3c963':'#bc8574',8,14)
  shadow(c,x,y,smooth(t,.1,.45))
  assemble(c,'medusa',x,y,ramp(t,.17,.73),'jade')
  // A final turn of the coil passes in front of the rising figure.
  const wrap=sin(PI*ramp(t,.14,.73))
  if(wrap>.02){
    const body=[],back=[]
    for(let j=0;j<=25;j++){
      const a=j*PI/25,u=x+cos(a)*21,v=y-4-31*smooth(t,.14,.73)+4*sin(a)-6*cos(a)
      body.push(u,v);back.push(u-1,v+1)
    }
    alpha(c,wrap,()=>{
      path(c,'#0c172b',back,5)
      path(c,'#14864c',body,4)
      path(c,'#9acd44',body)
      for(let j=6;j<48;j+=8)rect(c,'#f0c85e',body[j],body[j+1],2,3)
    })
  }
  glint(c,x+5,y-38,6*sin(PI*ramp(t,.6,.95)),green)
}
function induction(c,x,y,t){
  const f=smooth(t,0,.25)*(1-smooth(t,.7,1)),seed=R(t*17)
  shadow(c,x,y,smooth(t,.05,.46))
  alpha(c,f,()=>{
    // A live filament crawls down one side of the coat, then grounds
    // in a chipped slab. The two branches never form a pair of legs.
    const tip=x+6+R(5*sin(seed))
    arc(c,x+10,y-37,tip+6,y-18,seed,'#9349ce',3)
    arc(c,tip+6,y-18,tip,y-3,seed+11,'#c272ff',2)
    arc(c,tip+6,y-18,tip+17,y-15,seed+43,'#9f56c8',1)
    for(const [a,b,w] of [[-6,-2,5],[4,1,7],[12,-3,4],[18,-5,3],[-15,1,3]]){
      rect(c,'#542c68',x+a,y+b,w+1,3)
      rect(c,'#dd95fc',x+a,y+b,w)
      rect(c,'#ffefca',x+a+1,y+b-1,2)
    }
    for(let i=0;i<3;i++){
      const a=3.6+i+sin(t*18+i)*.3
      arc(c,x+10,y-37,x+10+cos(a)*14,y-37+sin(a)*14,seed+i,'#b069fc',2)
    }
  })
  // Mains current travels from the raised coil into the coat in staggered
  // bands. Stray conducting filaments illuminate the silhouette first.
  const charge=ramp(t,.1,.84),r=random(372)
  mask.clearRect(0,0,112,96)
  const source=pose('tesla'),lit=pose('tesla','idle',0,'electric')
  for(let j=0;j<96;j+=2){
    const start=.09+r(15)*.01+Math.abs(j-40)*.003
    const flow=ramp(charge,start,start+.48)
    const edge=R(96-80*flow)
    if(flow>0)mask.drawImage(source,edge,j,112-edge,2,edge,j,112-edge,2)
    if(charge>start-.14&&flow<1)mask.drawImage(lit,edge-14,j,16,2,edge-14,j,16,2)
  }
  drawCel(c,mask.canvas,x,y)
  glint(c,x+10,y-38,10*sin(PI*ramp(t,.46,.89)),'#e9a1ff')
}

// Rotating, hand-shaded head with a short bound haft. Quantize to 12 orientations.
export function hammer(c,x,y,angle=0,scale=1){
  const a=R(angle*6/PI)*PI/6
  const pt=(u,v)=>[x+scale*(cos(a)*u-sin(a)*v),y+scale*(sin(a)*u+cos(a)*v)]
  const panel=(k,...p)=>poly(c,k,p.flatMap(v=>pt(...v)))
  panel('#1b172a',[-2,-2],[2,-2],[2,16],[-2,16])
  line(c,copper,...pt(0,0),...pt(0,14),2)
  for(let j=5;j<16;j+=3)line(c,'#713d37',...pt(-1,j),...pt(1,j))
  panel('#201d30',[-9,-4],[-6,-7],[7,-7],[10,-4],[10,4],[7,6],[-7,6],[-9,4])
  panel('#73768e',[-7,-4],[-5,-5],[7,-5],[8,-3],[8,3],[6,4],[-7,4])
  panel('#c8cfdb',[-7,-4],[6,-4],[6,1],[-6,2])
  panel('#fafff9',[-6,-5],[6,-5],[3,-3],[-7,-2])
  for(const i of [-6,6])line(c,'#73758b',...pt(i,-3),...pt(i,3))
  path(c,'#324778',[...pt(-2,-2),...pt(0,1),...pt(2,-2)])
  line(c,cyan,...pt(0,-2),...pt(0,2))
}
function thunder(c,x,y,t,day,field){
  const strike=ramp(t,.02,.31),bounce=smooth(t,.41,.73)
  const gx=x+16*bounce,gy=y-6-(y+30)*(1-strike**2)-41*bounce
  const power=smooth(t,.14,.32)*(1-smooth(t,.38,.85))
  // A single cold shaft and reflected strip, restricted to the home bank.
  field.light(c,power*.79,'storm',x,67)
  alpha(c,power,()=>{
    const seed=F(t*12),delta=sin(seed*7)*5
    const a=x+9+delta,b=x-12+delta,h=R(y*.4)
    const turns=[x+30,-3,a,h*.55,a+8,h*.53,b,h,b+12,h-.5,a,h+25,x-9,y-37,x,y-7]
    const jitter=random(835+seed),stroke=[turns[0],turns[1]]
    for(let i=2;i<turns.length;i+=2){
      const steps=max(1,R(abs(turns[i+1]-turns[i-1])/6))
      for(let j=1;j<steps;j++){
        stroke.push(turns[i-2]+(turns[i]-turns[i-2])*j/steps+jitter(8)-4,
                    turns[i-1]+(turns[i+1]-turns[i-1])*j/steps+jitter(5)-2)
      }
      stroke.push(turns[i],turns[i+1])
    }
    for(const [ink,w] of [['#514fb09b',6],['#83dcff',3],['#f8fcff',2]]){
      path(c,ink,stroke.map(v=>v-F(w/2)),w)
    }
    path(c,'#fffde1',stroke)
    arc(c,a,h*.55,a+28,h*.55-31,seed+64,'#9793db',2)
    arc(c,b,h,x-34,h-39,seed,'#778af1',2)
    arc(c,a,h+25,x+33,h+65,seed+73,'#778af1',2)
    arc(c,x-9,y-37,x,y-7,seed+2,'#92d3ff',3)
    const r=random(320)
    for(let i=0;i<8;i++){
      const a=i*PI/4,d=R((27+r(22))*smooth(t,.28,.52))
      const p=[x,y,x+cos(a)*d*.54,y+sin(a)*d*.26,x+cos(a+.3)*d*.69,y+sin(a+.3)*d*.31,x+cos(a)*d,y+sin(a)*d*.47]
      path(c,'#29223e',p,3);path(c,cyan,p)
    }
  })
  shadow(c,x,y,smooth(t,.28,.6))
  if(t<.77)hammer(c,gx,gy,PI*(1-bounce),1.1-.45*bounce)
  if(t>.35)assemble(c,'thor',x,y,ramp(t,.35,.77),'frost')
  fragments(c,x,y,ramp(t,.3,.94),'#cdf2fb',15,30)
  glint(c,x+16,y-47,sin(PI*ramp(t,.65,.94))*10,cyan)
}
// Curled cloud motifs built at sprite scale, shaded from the underside.
function cumulus(c,x,y,size,night){
  if(size<.08)return
  c.save()
  c.translate(R(x),R(y))
  const q=p=>p.map(n=>R(n*size))
  const edge=night?'#873e32':'#9e522e'
  const base=night?'#d86628':'#e2852c'
  for(const [k,off] of [[edge,4],[base,2],[gold,0]]){
    poly(c,k,q([-37,off+2,-21,off-5,12,off-4,39,off-9,31,off,14,off+5,-15,off+6]))
    for(const [a,b,w,h] of [[-19,-2,11,6],[-6,-6,12,10],[9,-4,13,8],[22,-4,8,5]]){
      oval(c,k,a*size,(b+off)*size,w*size,h*size)
    }
  }
  poly(c,ivory,q([-30,-2,-26,-7,-18,-8,-14,-13,-6,-16,1,-13,6,-9,13,-11,20,-8,26,-9,22,-5,12,-5,-10,-4]))
  path(c,base,q([-16,4,-20,0,-18,-6,-11,-8,-6,-5,-7,-2,-12,-2]),max(1,R(size*2)))
  path(c,'#fffcd2',q([-14,-10,-10,-14,-4,-15,1,-12,3,-7,-1,-2,-6,-2]),max(1,R(size*2)))
  path(c,ivory,q([4,2,8,-5,14,-6,18,-3,16,0,12,0]),max(1,R(size*2)))
  c.restore()
}
function cloudRide(c,x,y,t,day,field){
  const f=smooth(t,.01,.39)*(1-smooth(t,.62,1))
  // The travelling light follows his cloud instead of painting a cone.
  const flare=smooth(t,.29,.56)*(1-smooth(t,.76,.96))
  const sunX=210+(x-210)*smooth(t,.5,.81)
  alpha(c,flare,()=>{
    for(let j=0;j<36;j++){
      const a=sunX+sin(j*19)*68,b=140+((j*37+t*251)%300)
      rect(c,'#ff99295c',a,b,5+j%19,3)
      rect(c,'#ffe67fbd',a,b,2+j%8)
    }
  })
  const at=p=>{
    const b=smooth(p,.04,.75),turn=smooth(p,.33,.74)
    return [452+(x-452)*b,55+(y-55)*turn-29*sin(PI*turn)+12*sin(b*PI*2)]
  }
  alpha(c,f,()=>{
    for(let i=0;i<7;i++){
      const side=i%2?1:-1
      cumulus(c,210+side*(56+31*i+95*t),58+22*sin(i*4)-31*t,.62+.22*sin(2*i),!day)
    }
    // Loose flecks shear off the shrinking curls of the cloud.
    const r=random(87)
    for(let j=0;j<15;j++){
      const [a,b]=at(max(.04,t-r(37)*.01))
      const X=a+r(29)-14,Y=b-r(24)
      rect(c,gold,X,Y,2+r(6),2)
      rect(c,ivory,X+2,Y-1,3)
    }
  })
  for(let i=9;i>0;i--){
    const [u,v]=at(max(.04,t-.036*i))
    cumulus(c,u+sin(i*5)*7,v+cos(i*3)*9,(1-i/12)*f,!day)
  }
  const [u,v]=at(t)
  // The cloud shadow crosses the stones under his flight path.
  const gy=max(158,R(y-65*(1-smooth(t,.26,.73))))
  alpha(c,.34*f*(1-smooth(t,.65,.81)),()=>{
    for(const [dx,dy,w,h] of [[-17,0,18,6],[1,-3,22,6],[21,-1,13,4]]){
      oval(c,'#311228',u+dx,gy+dy,w,h)
    }
  })
  // A long crimson sash streams off the Monkey King's shoulders.
  alpha(c,f,()=>{
    for(let j=1;j<68;j++){
      const [a,b]=at(max(.04,t-j*.0019))
      const X=a+8+j*.43,Y=b-35+6*sin(j*.16-t*29)+j*.12
      const h=j<48?7:4
      rect(c,'#571e34',X,Y,4,h+2)
      rect(c,'#ec3c24',X,Y+1,4,h)
      rect(c,j>56?gold:'#ff9653',X,Y+1,4,2)
    }
  })
  const ride=.7+.3*smooth(t,.15,.63)
  const land=smooth(t,.7,.9)
  const force=sin(PI*land)
  shadow(c,x,y,smooth(t,.56,.79))
  if(t<.95)cumulus(c,u,v-3,ride*(1-smooth(t,.72,.95))*1.24,!day)
  // Keep the rider in front of the standing figures during his dive.
  const rider=()=>drawCel(c,pose('wukong'),u,v-9*(1-land)-force*14,false,ride)
  for(let dir of [-1,1]){
    const q=ramp(t,.68,1)
    cumulus(c,x+dir*q*65,y-6-11*sin(PI*q),sin(PI*q)*.65,!day)
  }
  fragments(c,x,y,ramp(t,.78,1),gold,9)
  if(t>.01)return rider
}
export function entrance(c,s,x,y,t,field){
  if(t>=1||s.reduced){
    shadow(c,x,y);drawCel(c,pose(s.id),x,y)
    return
  }
  switch(s.id){
    case 'medusa':serpents(c,x,y,t,s.day);break
    case 'tesla':induction(c,x,y,t);break
    case 'thor':thunder(c,x,y,t,s.day,field);break
    case 'wukong':return cloudRide(c,x,y,t,s.day,field)
  }
}
