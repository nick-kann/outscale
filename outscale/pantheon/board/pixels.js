// All markers are drawn on the same 420-pixel plane as the environment.
const gold=['#251521','#764329','#bd7436','#efae49','#ffdf80','#fff4c4']
const amber=['#29131d','#793125','#bf4529','#eb763d','#ffa961','#ffedab']
const scarlet=['#280e1a','#75172a','#b52735','#e5323c','#ff7360','#ffedbc']
const runnerMark=[
 '....#######....',
 '...#ggwwwgg#...',
 '..#gyyygyyyg#..',
 '.#gyc#####cyg#.',
 '#gyc##www##cyg#',
 '#ycbb#www#bbcy#',
 '#ycbb#gww#bbcy#',
 '#ycbb#gww#bbcy#',
 '#ycbb#gww#bbcy#',
 '#ycbb#ggg#bbcy#',
 '#ycbcb###bcbcy#',
 '.#ycb#www#bcy#.',
 '..#yc#ggg#cy#..',
 '...#yc###cy#...',
 '....#ycccy#....',
 '.....#byb#.....',
 '......###......']
const jade=['#101923','#274453','#387573','#70ac98','#a7dfbd','#edfff1']
const iron=['#0e1821','#162734','#1a4548','#2e6a61','#448974','#86b79b']
const pigment={'.':null,'#':gold[0],b:gold[1],c:gold[2],y:gold[3],g:gold[4],w:gold[5],n:iron[1],p:iron[2],s:iron[3],t:iron[4],m:iron[5]}
const helmet=[
 '......####......',
 '....##gwwg##....',
 '...#gwyyyywg#...',
 '..#gyc####cyg#..',
 '..#c##gwwg##c#..',
 '..##gwwggyyc##..',
 '..#gwgggyyycc#..',
 '..#ggyyyycccb#..',
 '..#gyyyyycccb#..',
 '..#g##ccyc##b#..',
 '..#gcb##g##cb#..',
 '..#gyc##g##cb#..',
 '..#gyc##g##cb#..',
 '..#gyc#####cb#..',
 '...#yc#..#cb#...',
 '....#c#..#b#....',
 '.....#....#.....']
const pointer=[
 '###..................',
 '#wg##................',
 '.#wwg###.............',
 '..#wgwwg###..........',
 '...#gcyywwg###.......',
 '...#gycccggwwg###....',
 '....#gycbygwwwgwg##..',
 '....#wwgwwwwwwwwwwg##',
 '....#gggggggyyyyyyc##',
 '....#ycccbbyyyccbb#..',
 '...#ycccyyyccbb###...',
 '...#gcyyycbb###......',
 '..#gyyycb###.........',
 '.#gycb###............',
 '#yc###...............',
 '###..................']
const focus=[
 '###...........###',
 '#wg###.....###gw#',
 '#ywwgg#####ggwwy#',
 '.#ygwwgggggwwgy#.',
 '..#cygwwwwwgyc#..',
 '...#bygwwwgyb#...',
 '....#bygwgyb#....',
 '.....#bygyb#.....',
 '......#bgb#......',
 '.......#y#.......',
 '........#........']
const hourglass=[
 '.#############.',
 '#wggggggggggyc#',
 '#yycccccccccbb#',
 '.##wntttttnb##.',
 '..#gwgggggyc#..',
 '..#bywwgggc#...',
 '...#bygwgy#....',
 '....#cgwc#.....',
 '.....#yg#......',
 '....#cgwc#.....',
 '...#gtpynb#....',
 '..#gtppgppb#...',
 '..#gtpgwypnb#..',
 '.##wggyygyyb##.',
 '#wggggggggggyc#',
 '#yycccccccccbb#',
 '.#############.']
const step=[
 '........#........',
 '.......#w#.......',
 '......#gwg#......',
 '.....#gwwwg#.....',
 '....#gwwgwwg#....',
 '...#gwwgygwwg#...',
 '..#gwggcycyggg#..',
 '.#ggycbywybcyyg#.',
 '#wycb#cywyc#bcyw#',
 '#cb##.#gwg#.##bc#',
 '##....#gwg#....##',
 '......#gyy#......',
 '......#gyy#......',
 '......#gyy#......',
 '......#yyc#......',
 '.....#gcybc#.....',
 '.....#ybybb#.....',
 '.....#b#b#b#.....',
 '.....##.#.##.....']
const shortStep=[
 '......#......',
 '.....#w#.....',
 '....#gwg#....',
 '...#gwwwg#...',
 '..#gwgygwg#..',
 '.#ggyywyygg#.',
 '#wycbgwgbcyw#',
 '#b###gwg###b#',
 '##..#gyy#..##',
 '....#gyy#....',
 '....#ycb#....',
 '....#b#b#....',
 '....##.##....']
const smallStep=[...shortStep.slice(0,9),'....#ycb#....','....#####....']
const lead=[
 '.....#.....',
 '....#w#....',
 '...#gwg#...',
 '..#gwywg#..',
 '.#gyc#cyg#.',
 '#gc##.##cg#',
 '###..#..###',
 '....#g#....',
 '.....#.....']
const followArrow=[...lead.slice(0,7),...lead.slice(0,7)]
const back=[
 '....#........',
 '...#g#.......',
 '..#gg#.......',
 '.#ggg######..',
 '#wwwwwwwwwg#.',
 '.#ggg####ggg#',
 '..#yg#...#yg#',
 '...#g#...#yg#',
 '....#...#yg#.',
 '....####yg#..',
 '...#gyyyg#...',
 '....#####....']
function pix(c,x,y,col,w=1,h=1){
 c.fillStyle=col;c.fillRect(round(x),round(y),w,h)
}
function dust(c,x,y,rgb){
 pix(c,x-2,y,rgb,5);pix(c,x,y-2,rgb,1,5)
 pix(c,x,y,'#fff6cb')
}
function glyph(c,art,x,y,q=0,pal=gold){
 const a=round(art[0].length/2),b=round(art.length/2)
 for(let i=0;i<art.length;i++)for(let j=0;j<art[i].length;j++){
  const color=pigment[art[i][j]]
  if(!color)continue
  const v=j-a,u=i-b,f=gold.indexOf(color)
  const off=[[v,u],[-u,v],[-v,-u],[u,-v]][q]
  pix(c,x+off[0],y+off[1],f>=0?pal[f]:color)
 }
}
function elementGlyph(el,art,palette=gold){
 el.width=art[0].length;el.height=art.length
 glyph(el.getContext('2d'),art,round(el.width/2),round(el.height/2),0,palette)
}
function line(c,x0,y0,x1,y1,col,w=1){
 let len=max(1,abs(x1-x0),abs(y1-y0))
 for(let i=0;i<=len;i++)pix(c,x0+(x1-x0)*i/len,y0+(y1-y0)*i/len,col,w,w)
}
// Mirror the team dividers and round ornament on the field’s pixel grid.
function drawRankTrim(){
 const c=$('rankTrim').getContext('2d')
 const [,bronze,ochre,,light,pearl]=gold
 function jewel(x,y,r){
  for(let j=-r;j<=r;j++){
   const d=r-abs(j)
   pix(c,x-d,y+j,j<=0?ochre:bronze,2*d+1)
   if(d)pix(c,x-d+1,y+j,j<=0?light:ochre,2*d-1)
  }
  pix(c,x-1,y-1,pearl)
 }
 for(const palette of [sky,amber]){
  const [,shade,mid,bright,glint]=palette
  c.save()
  if(palette===amber){c.translate(W,0);c.scale(-1,1)}
  pix(c,4,30,shade,90);pix(c,4,29,mid,6);pix(c,10,29,bright,84)
  pix(c,14,28,mid,36);pix(c,50,28,glint);pix(c,52,28,glint)
  jewel(93,29,2)
  for(let i=0;i<3;i++){
   const x=177+4*i,y=24+5*i,w=13-3*i
   pix(c,x,y+1,bronze,w+1);pix(c,x,y,i?ochre:light,w)
   line(c,x-2,y-2,x,y,light)
   line(c,x+w,y,x+w+2,y+2,ochre)
  }
  line(c,190,46,201,52,ochre)
  line(c,202,52,209,52,light)
  jewel(209,52,3)
  c.restore()
 }
}
function light(c,x,y,size,col){
 let l=c.createRadialGradient(x,y,1,x,y,size)
 l.addColorStop(0,col);l.addColorStop(1,col.slice(0,7)+'00')
 pix(c,x-size,y-size,l,2*size,2*size)
}
const ground=$('board').getContext('2d'),ink=$('aim').getContext('2d'),air=$('flight').getContext('2d')
// Cut brass or verdigris corners with a little chipped stone still visible.
function inlay(x,y,pal,mode,c=ground){
 const points=[view(x,y),view(x+1,y),view(x+1,y+1),view(x,y+1)]
 const cx=view(x+.5,y+.5)[0]
 const high=mode==='set',quiet=mode==='open'
 const top=round(points[0][1]),height=round(points[3][1])-top
 const reach=quiet?6:high?12:9
 for(let v=2;v<height-2;v++){
  let a=round(points[0][0]+(points[3][0]-points[0][0])*v/height)+2
  let b=round(points[1][0]+(points[2][0]-points[1][0])*v/height)-3
  let h=top+v,k=min(v-2,height-3-v),shade=quiet?'2b':high?'56':'3a'
  if(valley){
   // The pale limestone needs deeper verdigris and ochre beneath the markers.
   const base=pal===jade?'#034c56':pal===gold?'#a34f09':pal===amber||pal===scarlet?'#8f2022':'#234c6b'
   pix(c,a,h,base+(high?'88':quiet?'78':'67'),b-a+1,1)
  }
  pix(c,a,h,pal[3]+shade,b-a+1,1)
  for(let j=a+2+(v%2)*2;j<b-1;j+=4)if(((j+v*13)%11)<4)pix(c,j,h,pal[4]+'35')
  for(let [edge,d] of [[a,1],[b,-1]]){
   if(k===0||k===height-1)pix(c,edge,h,pal[4]+'50',1)
   else pix(c,edge,h,pal[4]+'66')
   if(k>reach)continue
   let span=k===0?reach+2:k===1?reach:k===2?4:k===3?3:2
   for(let j=0;j<span;j++){
    let col=k===0||j===0?pal[0]:k===1||j===1?pal[4]:pal[2]
    if(k===1&&j<5)col=pal[5]
    if(quiet&&j+k>5)col=pal[3]
    pix(c,edge+j*d,h,col)
   }
  }
 }
 if(high)for(let [px,py] of points){
   light(c,px+(px<cx?3:-3),py+(py<top+height/2?3:-3),8,pal[3]+'70')
 }
}
function baseRing(c,x,y,rw,rh,pal){
 for(let i=0;i<160;i++){
  const a=i*PI/80,px=x+rw*cos(a),py=y+rh*sin(a)
  if((i>7&&i<14)||(i>66&&i<73))continue
  pix(c,px,py+1,pal[1]);pix(c,px,py,pal[i%40<7?5:4])
 }
}
// Only the order awaiting a second tap floats. The floor and tap area stay fixed.
function hoverCue(art,x,y,q=0,pal=gold,lift=2){
 const marker=$('cue'),c=marker.getContext('2d')
 // Movement previews sit above the tiles but below fighters and their bars.
 marker.style.zIndex=art===focus||art===hourglass?'':'0'
 c.clearRect(0,0,36,36)
 light(c,18,18,16,pal[3]+'75')
 glyph(c,art,18,18,q,pal)
 position(marker,round(x)-18,round(y)-18)
 marker.style.setProperty('--lift',lift+'px')
 marker.hidden=false
 for(const motion of marker.getAnimations())motion.currentTime=0
}
// Plot the trajectory with a shaded, notched arrowhead on the native pixel grid.
function arrowhead(c,x,y,dx,dy,pal,mag=1){
 // Local coordinates along the shaft and its normal, rasterized after rotation.
 const fill=[],size=round(16*mag)
 for(let j=-size;j<=size;j++)for(let i=-size;i<=size;i++){
  const t=-(i*dx+j*dy)/mag,w=(j*dx-i*dy)/mag,a=abs(w)
  if(t<0||t>12.5||a>t*.52+.33||t>7.6+a*.84)continue
  const edge=t*.52-a
  const shade=t<3||a<.74?5:w<0?(edge<1.1?5:4):edge<1?2:3
  pix(c,x+i-1,y+j-1,pal[0],3,3)
  fill.push([x+i,y+j,shade])
 }
 for(let [u,v,k] of fill)pix(c,u,v,pal[k])
}

const orderCheck=[
 '....########....',
 '..##tttttttt##..',
 '.#ttpppppppptt#.',
 '.#tppppppppppt#.',
 '#tppppppppwwwpt#',
 '#tpppppppwwwppt#',
 '#tppppppwwwpppt#',
 '#tpwwppwwwppppt#',
 '#tpwwwwwwpppppt#',
 '#tppwwwwppppppt#',
 '#tpppwwpppppppt#',
 '#spppppppppppps#',
 '.#spppppppppps#.',
 '.#ssppppppppss#.',
 '..##ssssssss##..',
 '....########....']
const heartMark=[
 '..####.####..',
 '.#gwwg#gggy#.',
 '#gwgyyyyyyyc#',
 '#wgyyyyyyyyc#',
 '#gyyyyyyyycc#',
 '#yyyyyyyyccb#',
 '.#yyyyyyccb#.',
 '..#cyyyccb#..',
 '...#cyccb#...',
 '....#ccb#....',
 '.....#b#.....',
 '......#......']
const sightMark=[
 '......g......',
 '....ggwgg....',
 '..gwg.g.ggy..',
 '..w...y...g..',
 '.gg.......gg.',
 '.g....w....y.',
 'gwgy.wgw.ygyg',
 '.g....g....y.',
 '.yg.......yy.',
 '..g...y...g..',
 '..ygy.g.yyc..',
 '....yygyy....',
 '......g......']
const bladeMark=[
 '........###',
 '.......#wg#',
 '......#wwy#',
 '.....#wwy#.',
 '.#..#wwy#..',
 '#g##wwy#...',
 '.#gywy#....',
 '..#yg#.....',
 '.#yc#g#....',
 '#gc#.#....',
 '.##........']
// A compact red backing separates the blades from weapons and terrain.
function attackPin(u,count){
 const [x,y]=foot(u.k)
 const room=u.aegis?30:$('u-'+u.id).classList.contains('stacked')?36:46
 const compact=16+9*(count-1)>room
 const width=compact?10:16
 const gap=count===1?0:min(compact?8:11,floor((room-width)/(count-1)))
 const w=width+gap*(count-1),pin=makeCanvas(w,16),c=pin.getContext('2d')
 pin.id='attacks-'+u.id;pin.className='attackPin'
 pin.dataset.count=count
 pin.setAttribute('aria-hidden','true')
 position(pin,round(x-23),round(y-12))
 for(let i=0;i<3;i++){
  const color=['#260f1b','#fa7955','#741e21'][i]
  pix(c,i+2,i,color,w-2*i-4,16-2*i)
  pix(c,i,i+2,color,w-2*i,12-2*i)
 }
 for(let i=0;i<count;i++)glyph(c,compact?shortBlade:bladeMark,width/2+i*gap,8,0,amber)
 // Above the aim layer so incoming arrows never hide the attack count.
 $('damage').append(pin)
}
const shortBlade=[
 '..w..',
 '.wwg.',
 '.wwg.',
 '.wwg.',
 '.wwg.',
 '.wwg.',
 '.wwg.',
 'gyyyg',
 '..#..',
 '..y..',
 '..g..']
const waitMark=[
 '.####.####.',
 '.#wg#.#wg#.',
 '.#gy#.#gy#.',
 '.#gy#.#gy#.',
 '.#gy#.#gy#.',
 '.#gy#.#gy#.',
 '.#yc#.#yc#.',
 '.####.####.']
const bend=[
 '.#########',
 '#ggwwwwwg#',
 '.##cygwyy#',
 '...#gwgcy#',
 '..#gwg#cy#',
 '.#gwg#.#y#',
 '..#g#..#y#',
 '...#....##']
const diagonal=[
 '........#########',
 '...#####gwwwwwwg#',
 '..#wwwwwwwwwwggy#',
 '...#cyyyygwwggyy#',
 '....###bgywwgycy#',
 '......##gwwgybcy#',
 '......#gwwgy#bcy#',
 '.....#gwwgy#.#gy#',
 '....#gwwgy#..#gy#',
 '...#gwwgy#...#gy#',
 '..#gwwgy#....#gb#',
 '..#gwgy#.....#yb#',
 '.#cygy#.......#b#',
 '.#yyc#........#b#',
 '#yyb#..........#.',
 '.#b#.............',
 '..#..............']

// Only the fighter receiving orders gets the blue enamel tile. Put the
// brackets above the sprite layer so they survive a crowded file or a pose
// wider than its tile. Gold is still the pending action.
const commandBlue=['#041628','#073853','#00829c','#14bbd1','#67faff','#f1ffff']
function commandFocus(u){
 const col=X(u.k),row=Y(u.k),mark=$('focusMark')
 const x=round(mid(u.k)[0]),top=round(view(col,row)[1])
 const w=round(view(col+1,row+.5)[0]-view(col,row+.5)[0])
 const h=round(view(col,row+1)[1])-top
 skin(u.k,commandBlue,'set')
 const [a,b]=foot(u.k)
 baseRing(ground,a,b,round(w*.45),5,commandBlue)
 const c=mark.getContext('2d')
 mark.width=w+6;mark.height=h+6
 position(mark,x-round(w/2)-3,top-3)
 for(const dx of [0,1])for(const dy of [0,1]){
  c.save()
  c.translate(dx?mark.width:0,dy?mark.height:0)
  c.scale(dx?-1:1,dy?-1:1)
  // Stepped cuts around each corner, with an ink keyline on both arenas.
  for(const [offset,width,span,color] of [[1,6,16,commandBlue[0]],[2,4,14,commandBlue[3]],[2,3,12,commandBlue[4]],[3,2,9,commandBlue[5]]]){
   c.fillStyle=color
   c.fillRect(offset,offset+2,width,span-2)
   c.fillRect(offset+2,offset,span-2,width)
  }
  c.restore()
 }
 mark.hidden=false
 if(mark.dataset.fighter!==u.id){
  mark.dataset.fighter=u.id
  for(const animation of mark.getAnimations())animation.cancel()
  if(!abridge.matches)mark.animate([{transform:'scale(1.32)',opacity:.5},{transform:'scale(.96)',offset:.67},{transform:'scale(1)'}],{duration:260,easing:'ease-out'})
 }
}
