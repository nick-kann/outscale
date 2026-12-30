// Original low-resolution scenery for the study, rendered once at build time.
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('.', import.meta.url)))
let seed=3832
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const int=n=>Math.floor(random()*n)
const pick=a=>a[int(a.length)]
const {round,abs,sin,cos,sqrt,min,max}=Math
function scene(w,h,file) {
  const buf=Buffer.alloc(w*h*3)
  function rect(x,y,b,d,c){
    for(let j=max(0,round(y));j<min(round(y+d),h);j++)
      for(let i=max(0,round(x));i<min(round(x+b),w);i++)
        buf.writeUIntBE(parseInt(c,16),3*(j*w+i),3)
  }
  function disc(x,y,a,b,c){
    for(let j=-b;j<=b;j++){
      const r=round(a*sqrt(1-(j/b)**2))
      rect(x-r,y+j,r*2+1,1,c)
    }
  }
  function tile(x,y,b,d,colors) {
    const [deep,side,top,glint]=colors
    rect(x,y,b,d,deep)
    rect(x+1,y,b-2,d-1,side)
    rect(x+1,y,b-2,1,top)
    rect(x+1+int(b*.5),y,1+int(b*.34),1,glint)
    for(let n=0;n<b*d/50;n++)rect(x+1+int(b-5),y+1+int(d-2),1+int(3),1,pick([top,deep]))
  }
  if(file==='field'){
    for(let j=0;j<7;j++)for(let i=0;i<7;i++){
      const x=32*i,y=32*j
      const colors=['1c2036',(i+j)%2?'434159':'4d4961','696076','9c807e']
      tile(x,y,32,32,colors)
      rect(x,y,1,31,'22273c')
      rect(x+30,y+1,1,30,'363449')
      rect(x+1,y+29,29,2,'343449')
      rect(x+1,y+1,1,28,'5d5668')
      for(let k=0;k<5;k++)rect(x+3+int(21),y+3+int(25),2+int(5),1,pick(['534d63','46445b']))
      if(i===0||i===6)rect(x+(i?28:2),y+1,2,30,i?'b0615a':'5a969e')
    }
  } else {
    const sky=['303365','3b4178','4c5089','605b96','77699f','9a74a2','bd7d9e','e08d91','f8a081','ffba86','ffd78e']
    sky.forEach((c,i)=>rect(0,i*7,w,90,c))
    for(let i=0;i<w/4;i++){
      const x=int(w),y=int(39)
      rect(x,y,1,1,pick(['ffcda8','a998cc','7879af']))
      if(i%18===0){rect(x-1,y,3,1,'c2aedb');rect(x,y-1,1,3,'fff3cd')}
    }
    const sun=w*.685
    disc(sun,58,22,22,'ffae7e')
    disc(sun,58,19,19,'ffc582')
    disc(sun,58,16,16,'fff2b1')
    for(let i=0;i<w/5;i++){
      const x=int(w),y=16+int(54)
      if(abs(x-sun)<29 && y<54)continue
      const color=y<34?'705b91':y<50?'bf7b9d':'f69886'
      const edge=y<34?'ac79a6':y<50?'ff9f90':'ffd18b'
      for(let j=0;j<4;j++)disc(x+int(23),y,4+int(13),1+int(4),color)
      rect(x-6,y+2,13+int(17),1,edge)
      rect(x+23,y+4,5+int(17),1,edge)
    }
    function ridge(height,amplitude,base,side,edge,phase){
      let jitter=0
      for(let x=0;x<w;x++){
        jitter=.82*jitter+random()*2-1
        const t=x+phase
        const y=round(height-amplitude*(.6*abs(sin(t*.038))+.22*sin(t*.10)+.15*cos(t*.2))+jitter)
        rect(x,y,1,101-y,base)
        if(cos(t*.038)*sin(t*.038)<0){
          rect(x,y,1,1+int(5)+5*abs(sin(t*.7)),side)
          if(int(4))rect(x,y,1,1+int(2),edge)
        }
      }
    }
    ridge(83,24,'ae7292','d98692','ffaf8b',-16)
    ridge(91,25,'765e8f','976591','ec9085',18)
    ridge(98,23,'4b4c7f','655684','986888',47)
    rect(0,94,w,26,'766795')
    for(let i=0;i<w;i++){
      const x=int(w),y=94+int(24)
      rect(x,y,2+int(17),1,abs(x-sun)<19+int(21)?pick(['ffc58b','f99c84','cc8296']):pick(['8c719c','5f608f','ad7b9f']))
    }
    function pine(x,y,n,c,light){
      rect(x,y-n,1,n,c)
      for(let j=2;j<n;j++){
        const r=round(j*.165+sin(j*1.4)+random())
        rect(x-r,y-n+j,1+2*r,1,c)
        if(j%3===0)rect(x+r-1,y-n+j,2,1,light)
      }
    }
    function temple(x,y,s) {
      const stone='39365f',sunny='b87885'
      for(let j=0;j<3;j++)rect(x-3+j,y-j*2,s+6-j*2,2,stone)
      const n=round(s*.37)
      for(let i=0;i<6;i++){
        const u=x+round(i*(s-3)/5)
        rect(u,y-n,3,n,stone)
        rect(u+3,y-n,1,n,sunny)
        rect(u-1,y-n,5,2,stone)
      }
      rect(x-2,y-n-3,s+5,4,stone)
      for(let j=0;j<=s*.22;j++)rect(x-3+j*2,y-n-4-j,s+7-4*j,1,stone)
      rect(x,y-n-4,s+1,1,'775574')
    }
    for(const side of [1,-1]){
      const x0=side===1?0:w-1
      const width=w*(side===1?.38:.27)
      for(let i=0;i<width;i++){
        const y=round(69+39*(i/width)**2+sin(i*.17)*2+int(3))
        rect(x0+side*i,y,1,109-y,'393b67')
        if(!int(4))pine(x0+side*i,y,4+int(13),'393b67','595078')
      }
    }
    temple(round(.21*w),85,w<300?25:38)
    for(let i=0;i<w;i++){
      const y=round(116-abs(i-w/2)*25/w+sin(i*.085)*2)
      rect(i,y,1,16,'292e52')
      if(!int(4))pine(i,y,round(3+int(7)+abs(i-w/2)**2*85/(w*w)),'292e52','49466e')
    }
    for(let i=-8;i<w;i+=23)tile(i,111,23,8,['22223c','484360','996375','e89474'])
    rect(0,119,w,41,'191c31')
    const floor=['28243d','52465a','936473','f49c74']
    for(let j=0;j<5;j++){
      const size=28+j*9,y=119+j*(j+4)
      for(let i=-int(size);i<w;i+=size){
        const colors=floor.slice()
        colors[1]=pick(['57485e','665368','715769','51485e'])
        if(j>2)colors.splice(1,3,'38334e','514159','77536b')
        tile(i,y,size,j*2+5,colors)
      }
    }
    function column(x,y,r,dir) {
      const dark='171b33',mid='343351',lit='66516a'
      const span=(u,v,b,d,c)=>rect(x+(dir<0?-u-b:u),v,b,d,c)
      span(-r,0,2*r,y,dark)
      for(let k=0;k<r*2-2;k+=5){
        const shade=k>=r?(k>1.5*r?lit:'494261'):mid
        span(k-r,0,3,y,shade)
        span(k-r,0,1,y,dark)
      }
      span(r-2,0,2,y,lit)
      span(r-1,0,1,y,'c57469')
      for(const v of [22,26,y-17,y-12,y-6]){
        const b=v>y-10?r+9:r+4
        span(-b,v,b*2,6,dark)
        span(-b,v,b*2,1,lit)
        span(1,v+1,b-1,3,mid)
        span(b-4,v,4,4,lit)
        span(b-1,v,1,3,'e78d70')
      }
      for(let j=0;j<55;j++)span(-r+int(2*r-3),int(y-18),int(3),2+int(5),pick([mid,dark]))
    }
    for(const dir of [1,-1]){
      const x=dir===1?0:w
      const at=u=>x+dir*round(u*w)
      column(at(.105),119,w>300?10:6,dir)
      column(at(.018),130,w>300?17:10,dir)
      for(let i=0;i<30;i++){
        const u=at(random()*.153),v=114+int(15)
        disc(u,v,2+int(7),2+int(4),pick(['151d33','213346','294456']))
        rect(u,v-3,3,1,pick(['52526a','686161','926562']))
      }
      const bx=at(.16)
      for(let i=0;i<4;i++)tile(bx-5,110+4*i,11,5,['211933','392942','815056','f08b58'])
      for(let j=0;j<12;j++)disc(bx+int(6)-3,105-int(7),2,3+int(5),'ed552b')
      disc(bx,104,5,6,'ff952c')
      disc(bx-1,105,3,5,'ffe062')
      disc(bx+1,106,2,4,'fff9b3')
      rect(bx-9,107,19,3,'291d36')
      rect(bx-9,107,19,1,'ffad53')
      rect(bx-6,110,13,2,'311e39')
      for(let j=0;j<10;j++)rect(bx+int(12)-5,85+int(13),1,1+int(2),'ffb454')
      for(let j=0;j<w*.4;j++){
        const u=random()*.42,v=round(130+80*u+int(19))
        disc(at(u),v,4+int(7),3+int(5),pick(['12182b','1c2238','212d43']))
        for(let n=0;n<4;n++)rect(at(u)+int(5),v-int(7),1+int(3),1+int(3),pick(['384053','3e4157','182038','87505c']))
      }
    }
  }
  execFileSync('magick',['-size',w+'x'+h,'-depth','8','rgb:-','-strip','PNG8:preview/art/'+file+'.png'],{input:buf})
}
scene(448,160,'terrace')
scene(224,160,'terrace-phone')
scene(224,224,'field')
