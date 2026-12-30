// Heavenly Palm. The engraved dorsal side and its ground silhouette share a master.
// The long wrist exits the top of the frame, even on the contact cel.
import {R,F,sin,cos,PI,min,max,random,layer,rect,line,path,poly,oval,alpha,smooth,ramp} from './pixels.js'

export function glint(c,x,y,s){
  if(s<1)return
  poly(c,'#ffe76a',[x-s,y,x-2,y-2,x,y-s*1.5,x+2,y-2,x+s,y,x+2,y+2,x,y+s*1.5,x-2,y+2])
  rect(c,'#fffac0',x-1,y-s,3,s*2);rect(c,'#fffac0',x-s*.7,y-1,s*1.4,3)
}
const W=200,arm=43,H=214+arm
const stone=[
  ['#241c30','#3a3043','#514354','#695c68','#8c7c7b','#ae9683','#d8b48d','#ffdc9d'],
  ['#1d2433','#2e394a','#485466','#667583','#8a9699','#adb4ac','#d4cfb4','#fff1c9']
]
const gilt=['#563436','#995c33','#d29142','#ffc962','#ffedab']

// Each finger has an individually tapered profile, two articular ridges,
// and a nail cut into the upper surface. Local X is measured in half widths.
function digit(c,k,x,y,dx,dy,w,wear){
  const axis=(u,v)=>[R(x+dx*v+u*w*(1-.28*v)),R(y+dy*v-u*w*dx/dy*.68)]
  const points=q=>q.flatMap(([a,b])=>axis(a,b))
  const plane=(i,...q)=>poly(c,k[i],points(q))
  const seam=(i,...q)=>path(c,k[i],points(q))
  plane(0,[-.94,0],[.89,.01],[1,.26],[.94,.42],[1,.49],[.92,.63],[.97,.79],[.81,.94],[.44,.994],[-.26,1],[-.75,.97],[-.96,.89],[-1,.74],[-.94,.61],[-1,.45],[-.92,.31])
  plane(2,[-.87,0],[.77,.01],[.89,.28],[.81,.41],[.93,.49],[.78,.64],[.86,.78],[.7,.92],[.38,.969],[-.35,.98],[-.86,.9],[-.86,.69],[-.91,.47])
  plane(4,[-.91,.03],[.49,.03],[.64,.19],[.48,.34],[.6,.5],[.41,.62],[.51,.72],[.41,.88],[.06,.94],[-.58,.92],[-.87,.78],[-.8,.56],[-.9,.48])
  plane(5,[-.82,.08],[-.24,.02],[.23,.14],[-.24,.31],[-.07,.48],[-.46,.72],[-.26,.87],[-.69,.86],[-.79,.67],[-.64,.52],[-.9,.39])
  plane(6,[-.89,.12],[-.34,.04],[-.63,.22],[-.77,.38],[-.89,.3])
  plane(3,[.43,.19],[.79,.22],[.51,.47],[.72,.5],[.35,.58],[.3,.39])
  for(const f of [.42,.679]){
    seam(2,[-.91,f],[-.56,f+.028],[.3,f+.009],[.88,f-.028])
    seam(6,[-.8,f+.045],[-.44,f+.061],[.02,f+.048])
    seam(3,[.07,f-.019],[.45,f-.03],[.66,f-.058])
    plane(6,[-.85,f-.012],[-.69,f-.072],[-.26,f-.07],[-.44,f-.025])
  }
  plane(2,[-.68,.86],[-.6,.78],[-.24,.75],[.33,.77],[.48,.84],[.42,.92],[-.29,.94],[-.61,.92])
  plane(5,[-.59,.86],[-.51,.8],[-.2,.77],[.27,.79],[.32,.9],[-.34,.92],[-.56,.9])
  plane(6,[-.53,.89],[-.41,.8],[.02,.79],[-.22,.89])
  seam(7,[-.53,.86],[-.48,.81],[-.22,.79])
  seam(1,[.82,.27],[.21,.27+wear],[-.03,.25+wear],[.12,.31+wear],[-.3,.338+wear])
  seam(6,[-.84,.57],[-.75,.63],[-.83,.66])
  seam(3,[.75,.86],[.43,.89],[.55,.914])
}

function lotusSeal(c,k){
  // Recessed stone lotus with thin surviving metal on the bevels.
  const x=105,y=106
  const leaf=(q,shade)=>{
    const pts=q.map((n,i)=>n+(i%2?y:x))
    poly(c,k[1],pts)
    path(c,k[6],pts.map((n,i)=>i%2?n+1:n))
    path(c,k[1],pts)
    const inside=pts.map((n,i)=>i%2?y-4+R((n-y+4)*.74):x+R((n-x)*.84))
    poly(c,gilt[shade],inside)
    path(c,gilt[shade+1],inside.slice(0,8))
  }
  for(const s of [1,-1]){
    const mirror=q=>q.map((v,i)=>i%2?v:v*s)
    leaf(mirror([0,0,9,-9,20,-12,32,-12,25,-4,15,0,0,0]),1)
    leaf(mirror([0,0,2,-15,9,-22,20,-28,19,-16,12,-7,0,0]),2)
  }
  leaf([0,0,-7,-11,-7,-22,0,-37,7,-22,7,-11,0,0],2)
  poly(c,gilt[4],[104,98,102,86,105,77,106,89])
  path(c,k[1],[85,108,99,111,110,111,125,108],2)
  path(c,gilt[3],[92,109,99,110,111,110,118,109])
}
function sculpt(day){
  const c=layer(W,H),k=stone[+day]
  const P=(i,...q)=>poly(c,k[i],q), L=(i,...q)=>path(c,k[i],q)
  // Keep another 43 rows above the cuff. The heel can now pass the far
  // ranks without the wrist ending in midair. The relief sits over D4.
  c.translate(0,arm)
  P(0,54,-arm,149,-arm,143,2,59,2)
  P(2,56,-arm,147,-arm,141,3,61,3)
  P(3,56,-arm,137,-arm,136,3,61,3)
  P(4,56,-arm,123,-arm,119,-23,123,2,62,2)
  P(5,57,-arm,96,-arm,83,-21,95,1,60,2)
  P(6,57,-arm,67,-arm,63,-26,68,1,61,1)
  P(1,142,-arm,146,-arm,141,2,137,2)
  P(3,120,-arm,111,-15,115,-29,107,-19,109,-arm)
  L(2,56,-26,66,-23,72,-16,79,-15,78,-10,85,-4,82,4)
  L(6,57,-25,66,-22,72,-15,77,-14,77,-10,84,-4)
  L(2,79,-15,88,-20,94,-18,96,-23)
  L(1,146,-19,133,-12,127,-15,123,-8,115,-5)
  L(5,146,-18,133,-11,127,-14,124,-8)
  L(3,64,-14,70,-9,66,-9,71,-4)
  // Forearm and flared heel.
  P(0,59,0,143,0,143,38,149,65,155,85,158,111,148,128,124,136,72,136,50,118,37,99,40,78,54,48,59,32)
  P(3,61,0,140,0,141,38,148,68,151,92,154,112,140,125,95,131,64,125,39,98,42,79,55,50,60,33)
  P(4,62,0,122,0,124,32,132,69,138,94,135,110,116,127,73,126,41,100,43,80,57,52)
  P(5,62,0,96,0,86,32,96,51,79,56,61,95,46,107,41,95,45,73,58,42)
  P(6,62,0,68,0,65,36,59,62,47,79,54,56,60,34)
  P(1,137,9,141,30,145,51,146,73,152,88,154,112,141,121,147,92,138,68)
  P(2,119,32,133,26,142,69,141,81,135,71)
  // Patinated bracelet with carved lozenges. The deep edge casts onto the hand.
  P(2,52,23,149,23,148,48,129,57,99,62,71,57,50,48)
  for(const [offset,index] of [[0,0],[-3,4],[-6,1],[-7,5],[-12,3],[-20,6],[-22,2]]){
    const y=47+offset
    P(index,52,y-14,149,y-14,149,y,126,y+6,99,y+9,71,y+6,52,y)
  }
  // Top lip, grooves and a flaked edge in the bracelet.
  P(1,52,12,67,15,97,18,126,16,149,12,149,25,122,30,94,31,69,28,52,23)
  P(4,52,13,72,18,99,20,119,19,148,13,148,19,121,25,98,26,73,24,52,19)
  P(5,52,14,71,18,98,20,105,22,84,22,63,20,52,17)
  L(6,52,13,72,17,97,19,124,16,145,12)
  L(1,67,15,72,19,70,22,75,28,73,34)
  L(5,68,15,73,18,71,22)
  P(1,136,14,149,11,149,21,144,21,144,18,138,17)
  L(6,138,18,143,19,143,22,146,24)
  for(let i=-3;i<=3;i++){
    const x=100+14*i,y=44-R(i*i*.85)
    P(1,x-7,y,x,y-6,x+7,y,x,y+6)
    poly(c,gilt[2],[x-5,y,x,y-4,x+5,y,x,y+4])
    L(7,x-4,y,x,y-3,x+3,y-1)
    rect(c,k[2],x-1,y-1,3,3)
  }
  L(1,72,60,64,69,66,74,57,81,56,89)
  L(6,73,61,65,69,67,74)
  L(2,65,69,60,67,55,68)
  P(3,71,99,76,110,74,121,66,127,62,115)
  P(5,80,70,89,63,110,63,100,66,87,67)
  P(5,122,111,132,106,128,125,106,124)
  lotusSeal(c,k)
  // Thumb, then four splayed digits from the little finger inward.
  P(0,49,69,44,75,36,83,26,99,16,107,4,123,3,131,8,138,17,138,27,132,40,119,55,114,68,116)
  P(2,47,74,29,98,15,112,5,123,5,131,11,136,19,135,34,121,43,116,61,110)
  P(4,58,72,41,82,28,101,15,113,6,124,9,130,16,132,31,117,45,108,57,107,69,110)
  P(5,50,76,38,85,30,99,24,105,32,111,43,101,52,98,61,84)
  P(6,45,80,33,93,25,105,34,102,40,91,49,86)
  P(1,21,116,25,106,28,112,36,113,28,116)
  P(5,8,125,18,113,23,115,24,121,17,130,11,129)
  L(6,8,125,15,116,19,115)
  L(2,37,103,44,108,55,108,63,111)
  L(1,51,92,46,93,49,96,43,101)
  digit(c,k,144,101,44,62,12,-.031)
  digit(c,k,122,113,22,82,14,.036)
  digit(c,k,95,114,-3,97,15,.04)
  digit(c,k,66,106,-24,85,15,-.07)
  for(const [x,y,w] of [[65,109,15],[95,118,15],[122,115,14],[143,102,11]]){
    P(4,x-w+1,y+4,x-6,y-6,x+5,y-4,x+w-2,y+4,x+4,y+15,x-10,y+16)
    P(5,x-w+2,y+6,x-5,y-6,x+4,y-4,x+7,y+4,x-7,y+11)
    P(6,x-w+3,y+5,x-5,y-5,x+3,y-3,x-3,y+3)
    L(2,x+7,y+1,x+w-3,y+9,x+w-4,y+15)
    L(7,x-8,y,x-5,y-4,x-1,y-4)
  }
  L(1,150,67,144,76,145,82,137,88,139,92,131,97)
  L(6,150,69,145,76,146,82,139,88)
  L(2,144,76,138,77,133,73)
  L(1,82,117,79,123,84,127,81,132,84,134,83,143)
  L(2,57,42,61,47,60,52,66,56,65,61)
  // Small pairs of pits and bright exposed faces on worn stone.
  const r=random(4406)
  c.globalCompositeOperation='source-atop'
  for(let i=0;i<132;i++){
    const x=r(W),y=r(H)-arm,s=1+r(3)
    if(x>73&&x<137&&y>66&&y<112)continue
    rect(c,k[2],x,y,s)
    rect(c,k[5],x,y+1,s-1)
    if(s===3)rect(c,k[3],x+3,y-2)
  }
  c.globalCompositeOperation='source-over'
  return c.canvas
}

const relief=layer()
const tablets=[sculpt(false),sculpt(true)]
const shade=layer(W,H)
shade.drawImage(tablets[0],0,0)
shade.globalCompositeOperation='source-in'
rect(shade,'#0b081d',0,0,W,H)

// Lit faces remain visible outside the eclipse. The fire itself is emissive.
function lightEdges(day){
  const c=layer(),r=random(268)
  for(let col=0;col<7;col++)for(let row=0;row<7;row++){
    const x=36+72*col,y=166+54*row
    rect(c,day?'#fae77328':'#ff885932',x+2,y+3,68,46)
    rect(c,day?'#fff5ab83':'#f9a466a8',x+5,y+1,62,2)
    rect(c,'#ffc7715a',x+(col>2?1:69),y+5,2,39)
    for(let j=0;j<4;j++)rect(c,'#ffe29c69',x+5+r(42),y+2+r(4),r(18)+2)
  }
  for(let i=0;i<90;i++){
    const x=r(550),y=121+r(36)
    rect(c,day?'#fcf9aca9':'#ff996d96',x,y,6+r(24),r(2)+1)
  }
  return c.canvas
}
const margins=[lightEdges(false),lightEdges(true)]
function project(c,image,x,top,w,h){
  c.drawImage(image,R(x-w/2),R(top),R(w),R(h))
}

// The pool reflects the silhouette in broken horizontal bands. On the ground
// keep the penumbra stepped, with clear gaps between the fingers.
export function warning(c,{cast,down,breakup,after},day){
  const spread=smooth(cast,.035,1)
  const present=(1-smooth(breakup,0,.94))*(1-smooth(after,.12,.58))
  if(!spread||!present)return
  const approach=spread*(1-smooth(breakup,0,1))
  const x=288
  const w=435+189*approach-4*down
  const h=535+89*approach-8*down
  const top=R(-391+386*approach-1*down)
  const dark=(day ? .64 : .72)*present*smooth(cast,0,.46)
  alpha(c,smooth(cast,0,.54)*present,()=>c.drawImage(margins[+day],0,0))
  alpha(c,dark,()=>{
    // Only the field and the near bank receive the solid cast shadow.
    c.save()
    c.beginPath()
    c.rect(33,158,510,411)
    c.clip()
    for(const [i,d] of [[16,.16],[8,.21],[0,.84]]){
      alpha(c,d,()=>project(c,shade.canvas,x,top-i/3,w+i,h+i))
    }
    c.restore()
    const r=random(23)
    for(let y=121;y<158;y+=2){
      const v=F((y-top)/h*H)
      if(v>=0&&v<H)alpha(c,.45,()=>c.drawImage(shade.canvas,0,v,W,1,R(x-w/2)+r(19)-9,y,R(w),2))
    }
  })
}

// The wrist travels less than the tips. A slight bend at the knuckles straightens
// on the last few cels, then the weight stays planted through the first recoil.
export function stoneHand(c,{down,breakup,after},day){
  const fall=down*(1-smooth(breakup,0,.87))
  if(fall<=0||after>=.36)return
  const tilt=1-fall
  const lift=R(-637*tilt-6-85*smooth(after,.15,.4))
  const width=620+80*tilt
  const surface=tablets[+day]
  const opacity=(1-smooth(after,.105,.36))*(1-smooth(breakup,0,.62))
  if(opacity<=0)return
  // Flatten the stone and the underside together before fading the whole hand.
  relief.clearRect(0,0,576,576)
  {
    // The shaded undersides give the tips their mass when viewed edge-on.
    const base=R(21*tilt+4)
    for(let i=base;i>0;i-=3)project(relief,shade.canvas,288,lift+i,width,616)
    let y=lift
    for(let j=0;j<H;j++){
      const v=(j+1)/H
      const drop=R(616*v+tilt*48*sin(PI*v)*max(0,2*v-1))
      const next=lift+drop
      const span=R(width+tilt*48*(v-1))
      relief.drawImage(surface,0,j,W,1,R(288-span/2),y,span,next-y)
      y=next
    }
  }
  alpha(c,opacity,()=>{
    c.drawImage(relief.canvas,0,0)
    // Extend the wrist through the upper overscan on the recoil cels.
    if(after<.24)c.drawImage(relief.canvas,0,0,576,1,0,-5,576,5)
  })
}

// Each stone has an origin close to a contact edge and a discrete landing.
// Screen Y combines the depth of the landing spot and the ballistic arc.
const sites=[
  [39,410,.5,.8],[74,376,-.6,-1],[103,531,-.8,-.55],[143,501,.8,.6],
  [177,411,.42,1],[213,512,-.7,.32],[254,544,.54,-.4],[310,448,.21,1],
  [374,527,-.14,.7],[449,530,.9,.48],[461,401,.4,1],[519,482,-.65,.6],
  [510,390,1,-.6],[429,256,1,-.6],[143,236,-1,-.6],[118,310,-1,.3]
]
const rockInks=[
  ['#21192f','#574558','#927275','#e3ad7a'],
  ['#21283a','#414b5a','#839183','#ddcd9d']
]
function rock(c,x,y,s,turn,k){
  c.save()
  c.translate(R(x),R(y))
  if(turn%2)c.scale(-1,1)
  if(turn%4>1)c.transform(0,1,-1,0,0,0)
  poly(c,k[0],[-s,0,-s*.6,-s,s*.44,-s,s,-.2*s,s*.7,s*.68,-s*.3,s,-s,s*.35])
  poly(c,k[1],[-s+1,0,-s*.5,-s+1,.42*s,-s+1,.7*s,.24*s,0,.74*s])
  poly(c,k[2],[-s+1,0,-s*.5,-s+1,.42*s,-s+1,0,s*.15])
  rect(c,k[3],-s*.45,-s+1,s*.87,max(1,s*.25))
  c.restore()
}
export function cracks(c,t,day){
  if(t<=0||t>=1)return
  const r=random(346)
  alpha(c,1-smooth(t,.47,1),()=>{
    for(const [x,y,dx,dy] of sites){
      let u=x,v=y
      for(let i=0;i<8;i++){
        const a=R(u+dx*(7+r(12))+r(15)-7),b=R(v+dy*(4+r(8))+r(13)-6)
        if(i<37*t&&a>36&&a<540&&b>167&&b<541){
          line(c,day?'#a5a259':'#aa7771',u,v+2,a,b+2,2)
          line(c,day?'#2e3c36':'#201729',u,v,a,b,i<4?3:1)
          if(i===3)line(c,'#291d32',u,v,u+dy*14,v-dx*13)
        }
        u=a;v=b
      }
    }
  })
}
function puff(c,x,y,size,day){
  const k=day?['#826643','#aa8956','#dbb877','#efd498']:['#674356','#945e57','#c18160','#e6b582']
  if(size<2)return
  const pt=points=>points.map((n,i)=>(i%2?y:x)+R(n*size/20))
  poly(c,k[0],pt([-22,0,-19,-7,-12,-9,-10,-16,-3,-17,4,-11,10,-11,16,-6,16,-3,23,-1,15,4,-5,3,-12,6]))
  poly(c,k[1],pt([-23,-3,-16,-10,-12,-10,-10,-16,-1,-19,6,-12,12,-11,16,-4,11,-1,3,-2,0,2,-10,-1]))
  poly(c,k[2],pt([-19,-6,-17,-10,-11,-11,-9,-17,-2,-19,4,-16,8,-10,13,-10,16,-4,11,-6,6,-5,1,-12,-5,-11,-9,-6,-15,-8]))
  path(c,k[3],pt([-10,-13,-8,-17,-2,-19,4,-16,6,-12]),2)
  path(c,k[2],pt([-14,0,-9,-3,-5,-3,-2,-6,2,-6,4,-3]),2)
  rect(c,k[1],x+size*.6,y+2,size*.7,2)
  rect(c,k[2],x-size*1.1,y+1,size*.5)
}
export function debris(c,t,day){
  if(t<=0||t>=1)return
  // The pressure wave breaks the reflections on both sides of the wrist.
  const wave=random(8932)
  const travel=ramp(t,0,.56)
  alpha(c,1-smooth(t,.17,.56),()=>{
    for(const side of [-1,1]){
      for(let j=0;j<18;j++){
        const x=288+side*(90+travel*108+wave(58)),y=130+wave(26)
        const h=R((5+wave(14))*4*travel*(1-travel))
        const crest=day?'#e8ffd7':'#ffb466'
        rect(c,day?'#85c9bf':'#bc4e4b',x-8,y,16+wave(8),2)
        if(j%3===0)poly(c,day?'#b9ece0':'#e47b59',[x-7,y,x+side*h*.42,y-h,x+5,y])
        rect(c,crest,x+(j%3===0?side*h*.42:0),y-h,2+wave(4),1+wave(2))
      }
    }
  })
  const r=random(7311)
  for(const [x,y,dx,dy] of sites){
    const d=1-(1-ramp(t,0,.65))**2
    alpha(c,1-smooth(t,.125,.55),()=>{
      for(let j=0;j<3;j++){
        const span=12+r(18),speed=28+r(63)
        puff(c,x+dx*d*speed+13*j-14,y+dy*d*speed*.64-d*j*17,span*(1-d*.42)*smooth(t,0,.075),day)
      }
    })
  }
  // Keep the debris stream independent of whether the dust has finished.
  const seed=random(715)
  for(const [x,y,dx,dy] of sites){
    for(let i=0;i<3;i++){
      const s=3+seed(i===0?6:3),height=24+seed(74)
      const u=dx*(22+seed(66))+seed(40)-20,v=dy*(8+seed(37))+seed(28)-14
      const life=(t-seed(6)*.01)/(.33+height*.002)
      if(life<=0||life>=1.72)continue
      const a=life<1?life:life<1.44?(life-1)/.44:(life-1.44)/.28
      const h=4*a*(1-a)*height*(life<1?1:life<1.44?.194:.043)
      const X=x+u*life,Y=y+v*life
      if(Y>555||X<2||X>574)continue
      alpha(c,1-smooth(life,1.22,1.72),()=>{
        oval(c,'#17132399',X,Y,s+2,2)
        rock(c,X,Y-h-s*.7,s,F(life*5),rockInks[+day])
      })
    }
  }
}
