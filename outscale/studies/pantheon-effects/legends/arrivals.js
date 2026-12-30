import {R,F,min,max,sin,cos,PI,sat,ramp,smooth,rect,line,oval,poly,path,alpha,stamp,random} from './pixels.js'
import {pose,drawCel,shadow,glint,fragments} from './field.js'
import {mix,light,part,breaker,wet,chain,ink,brass,gold,sun,mint} from './detail.js'
import {wreath} from './wreath.js'

// Clip a copy at the contact plane. Never scale, paint into or warp the fighter.
function rise(c,id,x,y,q,tint='',lift=51){
  if(q<=0)return
  c.save()
  c.beginPath();c.rect(x-40,y-76,80,77);c.clip()
  shadow(c,x,y,q)
  drawCel(c,pose(id,'idle',0,tint),x,y+(1-q)*lift)
  c.restore()
}
function tide(c,x,y,t){
  const open=smooth(t,0,.29),close=1-smooth(t,.59,.96),p=open*close
  const u=smooth(t,.08,.56),crash=smooth(t,.49,.84)
  alpha(c,1-smooth(t,.74,.99),()=>{
    wet(c,x,y,open*34,t*15)
    light(c,x,y-3,43,'#41dbf7a3',.46)
  })
  for(const d of [-1,1]){
    const a=x+d*(13+6*p)
    breaker(c,a,y-6,-d,p*.91,t)
  }
  rise(c,'poseidon',x,y,u,u<.85?'#aaf8ffc4':u<1?'#ccffff48':'')
  alpha(c,p,()=>{
    for(let j=-4;j<5;j++){
      const d=j<0?-1:1
      const h=sin(PI*(t*2+j*.07))*2
      const a=x+j*(5+2*crash),b=y+3+h+(j%3)
      oval(c,'#066388',a,b,8,5)
      oval(c,'#22b9b5',a,b-2,7,4)
      rect(c,'#a6fff1',a-4,b-6,6,2)
      rect(c,'#feffdb',a-1,b-7,3)
      if(j%2===0)path(c,mint,[a,b-5,a+d*5,b-9-crash*6,a+d*9,b-9-crash*6],2)
    }
  })
  glint(c,x+17,y-44,8*sin(PI*ramp(t,.38,.72)),mint)
}
function gate(c,x,y,t){
  const q=smooth(t,.04,.41)*(1-smooth(t,.66,.98)),a=smooth(t,.29,.65)
  const lit=sin(PI*ramp(t,.01,1)),split=smooth(t,.18,.52)
  const h=R(60*q)
  alpha(c,lit,()=>{
    light(c,x,y,41,'#f52855ab',.47)
    poly(c,'#241121',[x-32,y,x-15,y-7,x+22,y-6,x+37,y,x+12,y+7,x-7,y+8])
    path(c,'#bd1d47',[x-34,y+2,x-23,y-3,x-5,y,x+5,y-4,x+14,y+1,x+35,y-1],4)
    path(c,'#ff9b69',[x-33,y+1,x-23,y-2,x-5,y+2,x+5,y-3,x+15,y+2,x+34,y])
    for(const d of [-1,1])path(c,ink,[x+d*11,y+4,x+d*22,y+8,x+d*20,y+11,x+d*35,y+16],2)
  })
  if(h>1){
    // Split iron doors and their hot inner bevels.
    for(const d of [-1,1]){
      const z=x+d*(2+split*19),b=y-4
      part(c,z,b,d,1,(fill,edge)=>{
        fill('#1d1327',[0,0,0,-h*.8,5,-h,10,-h*.8,11,0])
        fill('#56253f',[3,-h*.74,6,-h*.89,9,-h*.7,9,0,3,0])
        edge('#b94e60',[9,-1,9,-h*.78,5,-h])
        edge('#fc3653',[0,0,0,-h*.79,5,-h],2)
        edge('#ffd083',[1,-h*.46,1,-h*.78,5,-h])
        edge('#221429',[6,-h*.2,6,-h*.66],2)
        for(const j of [.14,.7]){
          const l=-h*j
          edge(ink,[-2,l,12,l],4);edge('#a43854',[-2,l,12,l],2);edge('#ffb167',[-2,l,3,l])
        }
      })
      if(h>30)stamp(c,{k:ink,f:'#f64951',g:'#ffdd88'},['..k..','.kfk.','kfgfk','.kfk.','..k..'],z-4+d*5,y-h*.5-5,2)
    }
    alpha(c,q,()=>{
      light(c,x,y-22,28,'#fb294faf')
      for(let i=-2;i<3;i++){
        const b=y-3,l=h*(.49+.14*sin(i*16+t*21)),z=x+i*7
        poly(c,'#bc194b',[z-6,b,z-5,b-l*.6,z+3,b-l,z+2,b-l*.55,z+6,b-l*.7,z+6,b])
        path(c,'#ff694d',[z,b,z-1,b-l*.46,z+1,b-l*.6],3)
      }
    })
  }
  rise(c,'hades',x,y,a,a<.92?'#cb204380':'')
  if(q>.2)for(const d of [-1,1]){
    const snap=smooth(t,.36,.62)
    const b=y-h*.5
    alpha(c,1-smooth(t,.47,.77),()=>chain(c,x+d*(2+20*split),b,x+d*(1+27*snap),b+4+snap*19,4*(1-snap),'#ac5064'))
  }
  fragments(c,x,y,ramp(t,.36,.83),'#f45860',11,23)
}
function sand(c,x,y,t){
  const open=smooth(t,.03,.38),a=smooth(t,.22,.6),q=open*(1-smooth(t,.59,.93))
  const rand=random(921)
  alpha(c,q,()=>{
    light(c,x,y-5,43,'#ffcb5eba',.46)
    for(let d=0;d<3;d++){
      const w=28-4*d
      rect(c,'#522335',x-w,y-4*d-2,2*w,5)
      rect(c,'#be6c29',x-w+1,y-4*d-2,2*w-2,3)
      rect(c,'#ffe28c',x-w+1,y-4*d-2,2*w-3)
    }
    for(const d of [-1,1]){
      const z=x+d*23,b=y-4,h=R(60*q)
      part(c,z,b,d,1,(fill,edge)=>{
        fill('#30192b',[-7,0,-5,-h*.85,0,-h,5,-h*.85,7,0])
        fill('#13615d',[-5,-1,-4,-h*.82,2,-h*.82,2,-1])
        fill('#112638',[2,-h*.82,4,-h*.82,6,0,2,-1])
        fill('#b86522',[-5,-h*.85,0,-h,5,-h*.85])
        fill('#ffe293',[-5,-h*.85,0,-h,2,-h*.85])
        edge(gold,[-5,-2,-4,-h*.83,4,-h*.83])
        edge('#ffc05b',[-7,-4,6,-4],2)
      })
      if(h>40)stamp(c,{y:gold,s:sun},['.sss.','s...y','s...y','.yyy.','..y..','ssyyy','..y..','..y..','..y..','.....','y.y.y','.yyy.','..y..','..y..'],z-2,y-h*.79,1)
    }
    const b=y-46*q
    oval(c,'#9c4625',x,b,16,16)
    oval(c,gold,x,b-1,15,15)
    oval(c,'#ed8733',x,b,12,12)
    oval(c,'#ffc356',x,b-2,11,10)
    for(const d of [-1,1])path(c,sun,[x+d*13,b-6,x+d*9,b-11,x+d*5,b-14],2)
  })
  rise(c,'anubis',x,y,a,a<1?'#ffd47395':'')
  alpha(c,q,()=>{
    for(let i=0;i<3;i++){
      for(let j=0;j<40;j++){
        const u=j*.06+i*2+t*12,z=x+sin(u)*29,b=y-8+cos(u)*7-i*8+j*.2
        if(cos(u)<0)continue
        rect(c,'#b46c28',z,b,4,2)
        rect(c,j%7<3?sun:gold,z,b-1,3)
      }
    }
    for(let i=0;i<28;i++){
      const u=rand(60)+t*7
      rect(c,i%3?gold:sun,x+sin(u)*(26+rand(10)),y-((rand(60)+t*76)%49),2,1)
    }
  })
  glint(c,x+15,y-39,8*sin(PI*ramp(t,.45,.82)))
}
export function summon(c,s,x,y,f){
  if(s.reduced||f>=1){
    shadow(c,x,y)
    drawCel(c,pose(s.id),x,y)
    return
  }
  if(s.id==='athena'){
    rise(c,s.id,x,y,smooth(f,.07,.41),'',16)
    wreath(c,x,y,f,48)
  }else ({poseidon:tide,hades:gate,anubis:sand}[s.id])(c,x,y,f)
}
