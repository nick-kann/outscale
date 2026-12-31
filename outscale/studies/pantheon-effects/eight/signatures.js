import {R,F,min,max,sin,cos,abs,PI,stamp,rect,oval,line,path,poly,alpha,random,ramp,smooth} from './pixels.js'
import {foot,tile,glint,fragments,pose} from './field.js'
import {atCell,impact,aid} from './events.js'
import {mix,sun,gold,ink,brass,mint,red,leaf,light,dust,coin,lamp,shield,flecks} from './detail.js'
export function backdrop(c,s,v,at){
  const t=s.time,u=v.caster
  if(s.id==='cerberus'){
    alpha(c,s.reduced?.47:1-smooth(t,1170,1555),()=>{
      for(let j=-1;j<=1;j++){
        tile(c,s.day,u.x+1,u.y+j,'#ff985b','#a8223169')
        const {x,y}=foot(s.day,u.x+1,u.y+j)
        for(let i=0;i<3;i++){
          const a=x-10+i*6
          path(c,'#571426',[a,y-24,a+3,y-16,a+2,y-10],3)
          path(c,'#ffb668',[a,y-24,a+3,y-16,a+2,y-11])
        }
      }
    })
  }
  if(s.id==='mulan'||s.id==='cheshire'){
    const m=v.steps.find(m=>m.unit===u)
    if(m){
      const [x,y]=atCell(m.to),q=foot(s.day,x,y)
      const show=m.clash&&(s.reduced||t>m.start+150)
      tile(c,s.day,x,y,show?'#ff7355':gold,show?'#cf2b3e66':'#ffe45725')
      if(s.id==='mulan'){
        const a=foot(s.day,u.x,u.y)
        for(let i=0;i<6;i++){
          const f=i/7
          rect(c,i%2?gold:sun,mix(a.x,q.x,f),mix(a.y,q.y,f)-7,4,2)
        }
      }
    }
  }
  if(v.target&&['robin','nightingale','midas','cyclops'].includes(s.id)){
    const a=v.target
    tile(c,s.day,a.x,a.y,s.id==='nightingale'?mint:gold,'#fff38815')
  }
  if(s.id==='leonidas')for(const a of v.wall)tile(c,s.day,a.x,a.y,'#ffd776a0','#ffba4221')
}
export function foreground(c,s,v,at){
  if(!s.reduced)effects[s.id](c,s,v,at)
  if(v.score&&(s.reduced||s.time>=700))finish(c,at(v.caster),s)
  if(s.id==='midas')energy(c,s,v,at)
  if(s.reduced&&s.id==='cheshire')grin(c,foot(s.day,v.caster.x,v.caster.y).x,foot(s.day,v.caster.x,v.caster.y).y-19)
}

// A block is read separately from lost HP. Only show a hit flare where
// the public damage event actually landed.
function defend(c,s,v,at){
  const t=s.time,p=at(v.target)
  const q=smooth(t,240,491)*(1-smooth(t,impact[s.id]+62,impact[s.id]+321))
  if(!q)return
  const x=p.x-16,y=p.y-18
  const h=18*q
  poly(c,ink,[x-12,y-h,x+12,y-h,x+11,y+h*.5,x,y+h,x-11,y+h*.5])
  poly(c,'#92eeeb',[x-10,y-h+2,x+10,y-h+2,x+9,y+h*.46,x,y+h-2,x-9,y+h*.46])
  poly(c,'#244f68',[x-8,y-h+4,x+8,y-h+4,x+7,y+h*.38,x,y+h-5,x-7,y+h*.38])
  if(h>11){
    path(c,mint,[x-6,y-5,x,y+2,x+6,y-5],2)
    rect(c,sun,x,y-8,2,15)
  }
  glint(c,x,y-5,12*sin(PI*ramp(t,impact[s.id]-38,impact[s.id]+178)),mint)
}
function shot(c,a,b,f,kind){
  if(f<=0||f>=1)return
  const x=mix(a.x-13,b.x+14,f),y=mix(a.y-24,b.y-18,f)-sin(f*PI)*8
  if(kind==='robin'){
    line(c,ink,x-6,y,x+13,y,3)
    line(c,gold,x-6,y+1,x+12,y+1)
    rect(c,sun,x-7,y,4,2)
    rect(c,'#e76048',x+9,y-1,5,2)
  }else{
    const w=kind==='david'?3:4
    if(kind!=='david')line(c,'#ffb669',x,y,x+12,y,2)
    oval(c,ink,x,y,w,w);oval(c,'#776376',x-1,y-1,w-2,w-2)
    rect(c,sun,x-2,y-2,2)
  }
}
function phalanx(c,s,v,at){
  const t=s.time
  for(const u of v.wall){
    const p=at(u),center=u===v.caster,delay=center?0:79
    const a=smooth(t,65+delay,401+delay),fall=smooth(t,1030,1430)
    const x=p.x+(u.x===1?-16:15),y=p.y-15+22*(1-a)+18*fall
    const hit=v.hits.find(e=>e.unit===u)
    alpha(c,a*(1-fall),()=>{
      light(c,x,p.y,19,'#ffbe4575',.32)
      const recoil=hit?sin(PI*ramp(t,842,1048)):0
      shield(c,x-3*recoil,y,center?14:11,t<842?(center?3:2):u.shield)
      glint(c,x+4,y-10,5*sin(PI*ramp(t,271+delay,571+delay)))
      if(hit&&t>=842&&t<1127){
        glint(c,x+7,y-4,9*recoil)
        flecks(c,x+4,y,ramp(t,842,1127),gold,15,6)
      }
    })
  }
  for(const e of v.hits)if(['blackbeard','robin'].includes(e.from.name))
    shot(c,at(e.from),at(e.unit),ramp(t,510,842),e.from.name)
}
function collide(c,s,v){
  const m=v.steps[0]
  if(!m?.clash)return
  const p=foot(s.day,...atCell(m.to)),t=s.time
  const q=ramp(t,m.start+126,m.end+160)
  if(!q||q>=1)return
  dust(c,p.x,p.y-4,q,'#c1906f',12)
  const w=7*sin(PI*q)
  for(const d of [-1,1]){
    path(c,ink,[p.x-w,p.y-18-w*d,p.x+w,p.y-18+w*d],4)
    path(c,'#ff7657',[p.x-w,p.y-18-w*d,p.x+w,p.y-18+w*d],2)
  }
}
function flank(c,s,v,at){
  const t=s.time,u=v.caster,p=at(u),a=foot(s.day,u.x,u.y)
  const f=ramp(t,209,842)
  if(f<=0||f>=1)return
  dust(c,a.x-4,a.y,ramp(t,253,646),'#ba8666',11)
  // Pleated red sash follows the step and folds back on a failed claim.
  const span=sin(f*PI),dy=v.score?1:-1
  for(let i=0;i<34;i++){
    const n=i/34, X=p.x-7-i*span, Y=p.y-30+dy*(-n*23)*span+sin(i*.26+t*.021)*3*n
    rect(c,'#841b39',X,Y,2,7-4*n)
    rect(c,red,X,Y,2,5-4*n)
    rect(c,'#ffac79',X,Y,1)
  }
  if(!v.steps[0].clash){
    alpha(c,span,()=>{
      for(let j=0;j<6;j++){
        const k=f*j/6
        leaf(c,mix(p.x,a.x,k)+cos(j*2)*10,mix(p.y,a.y,k)-7+sin(j*4)*9,.75,j%2?1:-1,true)
      }
    })
    dust(c,p.x,p.y,ramp(t,597,840),'#ce9e77',13)
  }
  collide(c,s,v)
}
function finish(c,p,s){
  const q=s.reduced?1:smooth(s.time,684,912)
  const x=p.x-27,y=p.y-50
  line(c,ink,x,y+35,x,y-8,3)
  line(c,gold,x+1,y+35,x+1,y-8)
  poly(c,'#a32236',[x,y-6,x-28*q,y-6,x-21*q,y+3,x-28*q,y+12,x,y+12])
  if(q>.74)path(c,sun,[x-18,y+2,x-14,y+6,x-6,y-2],2)
}
function arrow(c,s,v,at){
  const t=s.time,a=at(v.caster),b=at(v.target)
  if(v.target.armor)defend(c,s,v,at)
  const f=ramp(t,581,impact.robin)
  if(t<581){
    const q=sin(PI*ramp(t,130,580))
    glint(c,a.x+18,a.y-30,5*q,mint)
  }
  if(f>0&&f<1){
    function point(k){
      return [mix(a.x+24,b.x-(v.target.armor?22:1),k),mix(a.y-30,b.y-22,k)-sin(PI*k)*36]
    }
    for(let j=11;j>=1;j--){
      const u=f-j*.022
      if(u<0)continue
      const [x,y]=point(u)
      rect(c,j%2?mint:'#5ca957',x,y,4,2)
      if(j===5||j===11)leaf(c,x,y-3,.8,-1)
    }
    const [x,y]=point(f),[X,Y]=point(f-.12)
    line(c,ink,X,Y,x,y,3)
    line(c,gold,X,Y+1,x,y+1)
    line(c,'#31974a',X-2,Y-2,X+5,Y+1,3)
    line(c,'#77db6b',X-2,Y+3,X+4,Y+2,2)
    rect(c,sun,x-1,y,5,3)
  }
  if(t>=980&&t<1240)flecks(c,b.x-(v.target.armor?18:4),b.y-20,ramp(t,980,1240),mint,15,7)
}
function dressing(c,s,v,at){
  const t=s.time,a=at(v.caster),b=at(v.target)
  const q=ramp(t,304,721)
  alpha(c,sin(PI*ramp(t,81,969)),()=>{
    lamp(c,a.x+(t<312?4:9),a.y-24,q)
    light(c,a.x+7,a.y,28,'#ffc2536d',.4)
  })
  if(q>0&&q<1){
    for(let j=10;j>=0;j--){
      const k=q-.036*j
      if(k<=0)continue
      const X=mix(a.x+12,b.x,k),Y=mix(a.y-23,b.y-13,k)-41*sin(PI*k)
      rect(c,j%3?gold:sun,X,Y,5,3)
      if(!j){
        oval(c,brass,X,Y,5,6);oval(c,sun,X,Y,4,5);oval(c,'#ca9868',X,Y,2,2)
      }
    }
  }
  const f=ramp(t,542,1063)
  if(f>0&&f<1){
    light(c,b.x,b.y,25,'#88fcd180',.48)
    alpha(c,sin(PI*f),()=>{
      for(let i=-13;i<=13;i++)for(const d of [-1,1]){
        const y=b.y-21+d*i*.47
        rect(c,'#b47942',b.x+i,y,1,6)
        rect(c,'#fef2c2',b.x+i,y,1,4)
        if(i%5===0)rect(c,'#dab179',b.x+i,y,1,2)
      }
      const y=b.y-40-f*6
      for(const [k,w] of [[ink,6],[mint,4]]){
        rect(c,k,b.x-7,y-w*.5,15,w)
        rect(c,k,b.x-w*.5,y-7,w,15)
      }
    })
  }
  if(v.hits[0])shot(c,at(v.hits[0].from),b,ramp(t,840,1120),'blackbeard')
}

// The three lunges extend from the matching heads. Draw a side profile with
// a separate lower jaw so the snout can snap without morphing the sprite.
const wolf={
 k:'#100f23',d:'#222035',p:'#34304e',m:'#53517a',v:'#8386ad',
 r:'#c42d2a',o:'#f86620',y:'#ffd868',w:'#fff9ce'
}
const snout=[
 '...o....................',
 '...rok......o...........',
 '...odpk...ok............',
 '...okmpkkokkkk..........',
 'o...okpmmvvmmmk.........',
 '.ookkdpvmmpppppk........',
 '..opppmmppddkkpkk.......',
 '...okmppdkkryykdkk...kk.',
 '...okpppmppkkkddpmkkkmmk',
 '..opmpkkpppppmmpppppmkkk',
 '.okmpkppppdkkkdddpppddk.',
 'okpddpdpdkrrrrrkkkkkkk..',
 '..okdddkkrwwwwywwwywkk..',
 '.okdkdkkrw..w.w...wwk...',
 'odkkdkk..........wwk....',
 '.kk..............wk.....'
]
function jaws(c,s,v,at){
  const t=s.time,p=at(v.caster)
  if(t<577||t>1440)return
  for(let d=-1;d<=1;d++){
    const k=v.caster.k+1+d*7
    const b=foot(s.day,...atCell(k))
    const hit=v.hits.some(e=>e.k===k)
    const reach=smooth(t,587+(d+1)*61,987+(d+1)*26)
    const relax=1-smooth(t,1155,1440)
    const start={x:p.x+17-abs(d)*3,y:p.y-25+d*11}
    const a=reach*relax
    const x=R(mix(start.x,b.x-5+(d===0?7:d*4),a)),y=R(mix(start.y,b.y-20-d*2,a))
    const gap=R(4+14*reach-18*smooth(t,968,1096))
    alpha(c,a,()=>{
      light(c,b.x,b.y,23,'#f852228c',.4)
      const X=start.x,Y=start.y
      const neck=[]
      for(let i=0;i<=10;i++){
        const q=i/10
        neck.push(mix(X,x-12,q)+d*7*sin(PI*q),mix(Y-4,y-7,q)-9*sin(PI*q)*a)
      }
      for(const [k,w] of [['#331c33',10],['#984043',7],['#ff6525',3]]){
        path(c,k,neck.map(n=>n-F(w/2)),w)
      }
      // Each neck has its own ragged fire mane. The contact frame
      // closes the teeth while the embers continue past the bite.
      for(let j=2;j<20;j+=6){
        const u=neck[j],v=neck[j+1]+sin(t*.023+j)*3
        stamp(c,wolf,['.....r','...ro','..roy.r','.royyro','rooyyyo','.rroor'],u-9,v-12,2)
      }
      // Hinged jaw. Leave an opening around the fighter until contact.
      const j=y+gap+1
      poly(c,wolf.k,[x-14,y-4,x-4,j-4,x+15,j-3,x+12,j+3,x-5,j+3,x-18,y+1])
      path(c,wolf.m,[x-13,y-3,x-3,j+1,x+10,j+1])
      path(c,wolf.r,[x-11,y-4,x-3,j-2,x+12,j-2],2)
      for(let i=0;i<4;i++){
        const z=x+1+i*4
        poly(c,sun,[z-2,j-2,z+1,j-(i===3?8:5),z+2,j-2])
      }
      stamp(c,wolf,snout,x-28,y-23,2)
      rect(c,sun,x-4,y-9,5,2)
      if(hit&&t>1030)for(let i=0;i<6;i++){
        const u=ramp(t,1030,1365)
        rect(c,i%2?gold:red,x+13+u*(9+3*i),y-3+u*(i-3)*9,4,2)
      }
      if(t>1000&&t<1190)glint(c,x+8,y-2,hit?8*sin(PI*ramp(t,1000,1190)):3,'#ff7523')
    })
    if(t>=1090&&t<1380&&hit)flecks(c,b.x,b.y-21,ramp(t,1090,1380),'#fa522e',14,7)
  }
}
function stone(c,s,v,at){
  const t=s.time,a=at(v.caster),b=at(v.target)
  const q=ramp(t,828,1320),Y=mix(a.y,b.y,q)
  if(t>=828&&t<1320){
    const x=mix(a.x+22,b.x,q),y=mix(a.y-55,b.y-17,q)-73*4*q*(1-q)
    oval(c,'#130f285a',x,Y-4,20,6)
    oval(c,'#0b091d9f',x,Y-4,10+q*6,3+q*2)
    // Continue the animator's released stone, sampled at native proportions.
    c.drawImage(pose('cyclops','attack',850),64,11,45,18,R(x)-16,R(y)-6,32,13)
    if(q>.68){
      for(let j=0;j<3;j++)rect(c,'#ffdfa1ad',x+11*j-12,y-17-j*3,1,10+j*2)
    }
  }
  if(t>=1320&&t<1799){
    const f=ramp(t,1320,1800)
    const cracks=[[-3,-3,-12,0,-18,-3,-28,1],[4,-4,12,0,18,-2,25,4],[2,0,9,5,7,10,15,13]]
    alpha(c,1-smooth(f,.42,1),()=>{
      for(const p of cracks)path(c,'#2a192b',p.map((n,i)=>(i%2?b.y:b.x)+n*min(1,f*6)),2)
    })
    // The large facets keep the rock's colors until they hit the board.
    const bounce=sin(f*PI)
    for(let j=0;j<7;j++){
      const d=j%2?1:-1,X=b.x+d*(3+(24+j*3)*f),Y=b.y-15*(1-f)-(12+j*4)*bounce
      const w=(1-f)*(5+j%3)
      oval(c,'#1c162745',X,b.y+sin(j*7)*8,w,1.5)
      poly(c,'#182134',[X-w,Y,X-w*.5,Y-w,X+w*.6,Y-w*.8,X+w,Y,X,Y+w])
      path(c,'#7892b4',[X-w*.7,Y,X-w*.4,Y-w*.6,X+w*.4,Y-w*.6],2)
      rect(c,'#ffe0be',X-2,Y-w*.6,w*.6,1)
    }
    fragments(c,b.x,b.y-4,f,'#96b2c6',11,26)
    dust(c,b.x,b.y,f,'#ac9982',22)
  }
  if(v.target.armor)defend(c,s,v,at)
}
function energy(c,s,v,at){
  const t=s.time,a=at(v.caster),b=at(v.target)
  const [start,end]=v.energy
  const X=R((a.x+b.x)/2),Y=min(a.y,b.y)-83
  const fill=s.reduced?end:min(end,start+Number(t>=1060)+Number(t>=1230))
  stamp(c,{g:gold,w:sun},['..gw.','.gw..','ggggg','..wg.','.wg..'],X-36,Y-3)
  for(let i=0;i<9;i++){
    const x=X-22+i*7
    oval(c,ink,x,Y,3,4)
    oval(c,i<fill?'#eb9423':'#665360',x,Y,2,3)
    rect(c,i<fill?sun:'#8c6c66',x-1,Y-2,2,2)
  }
  if(!s.reduced&&end>start)for(let j=0;j<2;j++){
    const i=start+j
    const q=ramp(t,650+j*135,1060+170*j),x=X-22+min(i,8)*7
    if(q>0&&q<1){
      coin(c,mix(b.x+8*j,x,q),mix(b.y-26,Y,q)-23*sin(PI*q),q*3,5)
    }
    if(i<9)glint(c,x,Y,7*sin(PI*ramp(t,1010+170*j,1250+170*j)))
  }
}
function touch(c,s,v,at){
  const t=s.time,a=at(v.caster),b=at(v.target)
  const q=ramp(t,440,673),gift=v.energy[1]>v.energy[0]
  if(t>418&&t<845){
    const X=mix(a.x+15,b.x-14,q),Y=mix(a.y-30,b.y-21,q)
    path(c,brass,[a.x+15,a.y-32,X,Y],3);path(c,sun,[a.x+15,a.y-32,X,Y],1)
    glint(c,X,Y,8*sin(PI*ramp(t,441,818)))
  }
  alpha(c,sin(PI*ramp(t,578,1050)),()=>{
    for(let i=0;i<26;i++){
      const x=b.x-13+i+sin(i*7)*4,y=b.y-9-(i*11)%26
      if(i>q*26)break
      rect(c,brass,x,y,4,3);rect(c,gold,x,y-1,3,2)
      if(i%3)rect(c,sun,x,y-1,2)
    }
  })
  if(gift){
    const f=ramp(t,625,1288)
    if(f>0&&f<1){
      alpha(c,sin(PI*f),()=>{
        light(c,b.x,b.y-2,27,'#eab3349b',.42)
        for(let i=0;i<5;i++){
          rect(c,i%2?gold:'#c87f38',b.x-17+sin(i*9)*4,b.y-1+i*2,29-i*3,1)
        }
        glint(c,b.x+10,b.y-24,8)
      })
      flecks(c,b.x,b.y-12,f,gold,20)
    }
  }else{
    glint(c,a.x+13,a.y-25,9*sin(PI*ramp(t,836,1119)),red)
  }
}
const teeth=[
  '..yy.....yy..','.ygyy...yygy.','..gg.....gg..','.............',
  'k...........k','kwkk.....kkwk','.kwwkkkkwwwk.','..kwgwwgwgk..','...kkwwwkk...','.....kkk.....'
]
function grin(c,x,y){
  stamp(c,{k:'#1d132e',y:'#ffe888',g:'#aa6971',w:sun},teeth,x-13,y-10,2)
}
function smile(c,s,v,at){
  const t=s.time,u=v.caster,a=foot(s.day,u.x,u.y)
  const q=smooth(t,136,463)*(1-smooth(t,829,1066))
  if(q>0)alpha(c,q,()=>{
    light(c,a.x,a.y-17,23,'#aa5887ad')
    oval(c,'#241332',a.x,a.y-19,16,13)
    for(let d of [-1,1])poly(c,'#29163b',[a.x+4*d,a.y-28,a.x+14*d,a.y-35,a.x+14*d,a.y-20])
    grin(c,a.x,a.y-19)
  })
  const from=v.fooled||v.hits[0]?.from
  if(from)shot(c,at(from),a,ramp(t,462,804),'blackbeard')
  if(v.fooled&&v.hits[0])shot(c,at(v.hits[0].from),a,ramp(t,597,806),'david')
  if(!v.fooled&&t>573&&t<971){
    const h=at(from)
    const x=mix(h.x-14,a.x-48,ramp(t,573,971))
    path(c,'#f89948',[x,a.y-14,x+19,a.y-14],4)
    path(c,sun,[x,a.y-14,x+14,a.y-14],2)
  }
  if(t>=806&&t<1160){
    const f=ramp(t,806,1160)
    for(let i=0;i<7;i++){
      const X=a.x+cos(i*2.4)*(12+10*f),Y=a.y-13-26*f+sin(i*2.4)*8
      oval(c,i%2?'#8c436f':'#e78846',X,Y,(1-f)*5,(1-f)*4)
      rect(c,sun,X,Y,2*(1-f),1)
    }
  }
  collide(c,s,v)
}
const effects={leonidas:phalanx,mulan:flank,robin:arrow,nightingale:dressing,cerberus:jaws,cyclops:stone,midas:touch,cheshire:smile}
