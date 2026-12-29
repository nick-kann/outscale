// Draw the Colosseum on a small pixel grid. Only the braziers and embers
// move between turns. Keep this layer independent of match state.
const canvas = document.createElement('canvas');
canvas.className = 'colosseum';
canvas.ariaHidden = 'true';
const ctx = canvas.getContext('2d');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let background, lamps, frame, phase = 0;

function rect(x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
function glow(x,y,r,color) {
  const gradient = ctx.createRadialGradient(x,y,0,x,y,r);
  gradient.addColorStop(0,color);
  gradient.addColorStop(1,'transparent');
  rect(x-r,y-r,2*r,2*r,gradient);
}
function stone(x,y,w,h) {
  rect(x,y,w,h,'#14111e');
  rect(x,y,w-1,h-1,'#3b3441');
  rect(x,y,w-1,1,'#63505a');
  rect(x,y+1,1,h-2,'#504453');
  rect(x,y+h-2,w-1,1,'#272332');
}
function arch(x,y,r) {
  for (let i=-r;i<=r;i++) {
    const h = Math.round(Math.sqrt(r*r-i*i)*1.2);
    rect(x+i,y-h-3,1,h+13,'#796252');
    rect(x+i,y-h-2,1,h+13,'#453844');
    rect(x+i,y-h,1,h+11,'#100e1b');
    rect(x+i,y-h,1,2,'#201b2b');
  }
  stone(x-2,y-r*1.2-4,5,5);
  glow(x,y+7,r*.95,'#d670342f');
}
function standard(x,y,red) {
  const colors = red ? ['#471a2c','#91273d','#c03f3c'] : ['#10313d','#12606b','#219798'];
  for (let i=-6;i<=6;i++) {
    const h = 20-Math.floor(Math.abs(i)*.8);
    rect(x+i,y,1,h,colors[(i+6)%5===1 ? 2 : (i+6)%5===0 ? 0 : 1]);
    rect(x+i,y+h-3,1,1,'#ffc260');
  }
  for (let i=-3;i<=3;i++) rect(x+i,y+6+Math.abs(i),1,8-2*Math.abs(i),'#ffce76');
  rect(x-9,y-1,19,2,'#241820');
  rect(x-9,y-1,19,1,'#be8849');
}
function lamp(x,y) {
  lamps.push([x,y]);
  stone(x-5,y+7,11,3);
  stone(x-3,y,7,8);
  rect(x-5,y-2,11,3,'#1c1521');
  rect(x-6,y-3,13,2,'#b77438');
  rect(x-5,y-3,11,1,'#ffc161');
  glow(x,y-5,27,'#ff721e72');
  glow(x,y+13,24,'#f1752125');
}
function scene() {
  const w = Math.round(canvas.clientWidth / (canvas.clientWidth < 700 ? 1.7 : 2.25));
  const h = Math.round(canvas.clientHeight * w / canvas.clientWidth);
  if (!w || !h || (background && w === canvas.width && h === canvas.height)) return;
  canvas.width = w;
  canvas.height = h;
  lamps = [];
  let seed = 12435;
  const rand = n => (seed = seed * 16807 % 2147483647) % n;
  const horizon = Math.round(h*.21);
  rect(0,0,w,h,'#100e1b');
  // Sandstone floor with broken seams, torch reflections and a shallow rake.
  let y = horizon - 16;
  for (let row=0;y<h;row++) {
    const height = 6 + row, width = 22+row*3;
    for (let x=-(row%2)*width/2;x<w;x+=width) {
      const tone = ['#292532','#282332','#2d2733','#302933'][rand(4)];
      rect(x,y,width,height,'#221f2c');
      rect(x,y,width-1,height-1,tone);
      rect(x+2,y,width-4,1,'#3b3240');
      for(let i=0;i<height;i++) rect(x+rand(width),y+rand(height),1+rand(3),1,rand(2)?'#17162340':'#9779741a');
    }
    y+=height;
  }
  glow(w*.18,h*.55,h*.76,'#23717742');
  glow(w*.84,h*.55,h*.76,'#b5424036');
  // Inlaid bronze sun and laurel leaves on the central stones.
  const cx=w/2, cy=h*.58, r=Math.min(h*.36,w*.26);
  for (let i=0;i<720;i++) {
    const a=i*Math.PI/360, dx=Math.sin(a),dy=Math.cos(a)*.76;
    for (const s of [.38,.45,.91,1]) rect(cx+r*s*dx,cy+r*s*dy,1,1,'#564142');
    if (i%10===0) rect(cx+r*.96*dx,cy+r*.96*dy,1,1,'#896345');
    if (i%30===0) for (let k=0;k<r*.33;k++) {
      const q = r*.46+k;
      const size = Math.ceil((r*.33-k)*.23);
      rect(cx+q*dx-size/2,cy+q*dy-size/2,size,size,'#48343a');
    }
  }
  // Curved terraces, deep archways and little silhouettes in the stands.
  const count = Math.max(5,Math.floor(w/76)*2+1), step=w/count;
  for (let i=0;i<count;i++) {
    const left=Math.round(i*step), x=left+Math.round(step/2);
    const base=horizon-Math.round(Math.sin(Math.PI*(i+.5)/count)*8);
    rect(left,0,Math.ceil(step)+1,base,'#312934');
    for(let j=0;j<base-4;j+=5) for(let k=0;k<step;k+=10) stone(left+k,j,10,5);
    arch(x,base-15,Math.min(12,Math.floor(step*.32)));
    for(let j=0;j<2;j++) {
      rect(left,base-11+5*j,step+1,6,'#211925');
      for(let k=0;k<step-1;k+=3) {
        const top=base-12+j*5+rand(4);
        rect(left+k,top,2,4,'#0e101b');
        rect(left+k,top,1,1,['#5a3d39','#875243','#966343','#3a333a'][rand(4)]);
      }
    }
    stone(left,base-1,Math.ceil(step)+1,4);
    stone(left,base+3,Math.ceil(step)+1,5);
    rect(left,base+8,Math.ceil(step)+1,2,'#120f1e');
    if(i) {
      stone(left-4,0,9,base);
      stone(left-6,base-2,13,6);
      stone(left-7,base+4,15,5);
      if(i%2===0 !== (i>count/2)) standard(left,Math.max(1,base-30),i>count/2);
      else lamp(left,base-2);
    }
  }
  for (const dir of [0,1]) {
    const x=dir?w-12:11;
    for (let j=0;j<h;j+=9) stone(x-12,j,25,9);
    for (let j=0;j<h;j+=25) stone(x-8,j,17,25);
    standard(x,3,dir);
    for(const t of [.24,.79]) {
      const y=Math.floor(h*t);
      stone(x-11,y,23,8);
      lamp(x,y-3);
    }
  }
  const shade=ctx.createLinearGradient(0,0,0,h);
  shade.addColorStop(0,'#08071680');
  shade.addColorStop(.25,'#09071b05');
  shade.addColorStop(.76,'#09071b05');
  shade.addColorStop(1,'#0b0816af');
  rect(0,0,w,h,shade);
  background = document.createElement('canvas');
  background.width=w;
  background.height=h;
  background.getContext('2d').drawImage(canvas,0,0);
  paint();
}
function paint() {
  clearTimeout(frame);
  if (!background || !canvas.isConnected) return;
  ctx.drawImage(background,0,0);
  for (const [x,y] of lamps) {
    const t = x+phase;
    glow(x,y-7,14+2*Math.sin(t),'#ff7d18ae');
    for(let i=-4;i<=4;i++) {
      const n=Math.round(4+6*Math.abs(Math.cos(i*.8+t*.6))-(Math.abs(i)*.7));
      rect(x+i,y-3-n,1,n,'#ff7220');
      rect(x+i,y-3-n*.6,1,n*.6,'#ffc232');
      if(Math.abs(i)<3) rect(x+i,y-6,1,3,'#fff4b1');
    }
    for(let i=0;i<3;i++) rect(x+Math.sin(t*.4+i*2)*5,y-10-(t+i*5)%16,1,1,'#ffad3c');
  }
  if (!reduced.matches && !document.hidden) {
    phase++;
    frame=setTimeout(paint,125);
  }
}
const resize = new ResizeObserver(scene);
resize.observe(canvas);
document.addEventListener('visibilitychange',paint);
reduced.addEventListener('change',paint);
export function setArena(parent) {
  parent.prepend(canvas);
  scene();
  paint();
}
