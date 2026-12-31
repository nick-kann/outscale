// Both seats plan from the left. Echo the opening checkers at the winning edge.
const finishFlag=[
 '..###.................',
 '.#gwg#..#####.........',
 '.#gyg###wwwww###....##',
 '..#c#wwww###wwww####g#',
 '..#g#www####wwww####g#',
 '..#g####wwww####wwwg#.',
 '..#g####wwww####wwwg#.',
 '..#g####wwww####wwwg#.',
 '..#g#www####gggg###y#.',
 '..#g#www####wwww###y#.',
 '..#g#ggg####wwww###yg#',
 '..#g####yyyy####ggggg#',
 '..#g####gggg####gggyy#',
 '..#g#cyy####yyyy####c#',
 '..#g####....#########.',
 '..#g#.................',
 '..#y#.................',
 '..#y#.................',
 '..#y#.................',
 '..#c#.................',
 '.#gyc#................',
 '##yyy##...............',
 '#######...............']
const winnerCrown=[
 '........#........',
 '.#.....#w#.....#.',
 '#w#...#gwg#...#w#',
 '#yg#..#gyg#..#gy#',
 '.#yg##gyyyg##gy#.',
 '.#gyggyycyyggyg#.',
 '.#cgyyyc#cyyygc#.',
 '..#yycyycyycyy#..',
 '..#cbbbbbbbbbc#..',
 '..#wwgggggggyy#..',
 '..#############..']

// Five-bit rows for the opening instruction. Draw at 2x on the same grid
// as the flags so the edges stay sharp when the field scales.
const goalLetters={
 A:[14,17,17,31,17,17,17], C:[14,17,16,16,16,17,14],
 E:[31,16,16,30,16,16,31], F:[31,16,16,30,16,16,16],
 G:[14,17,16,23,17,17,14], H:[17,17,17,31,17,17,17],
 I:[31,4,4,4,4,4,31], L:[16,16,16,16,16,16,31],
 N:[17,25,25,21,19,19,17], O:[14,17,17,17,17,17,14],
 R:[30,17,17,30,20,18,17], S:[15,16,16,14,1,1,30],
 T:[31,4,4,4,4,4,4], W:[17,17,17,21,21,21,10]
}
function openingGoals(){
 const goal=$('goals'),c=goal.getContext('2d')
 goal.height=round(btm)+8
 goal.style.setProperty('--flag-top',floor(topY)+'px')
 const y=round((56+topY)/2)
 const text=goal.getAttribute('aria-label').toUpperCase()
 const width=text.length*12-2
 const left=round((W-width-30)/2)
 for(const [pad,color] of [[0,gold[0]],[2,gold[3]],[3,gold[1]],[4,'#1e1425']]){
  pix(c,left-10+pad,y-18+pad,color,width+50-2*pad,36-2*pad)
  pix(c,left-14+pad,y-14+pad,color,width+58-2*pad,28-2*pad)
 }
 for(let i=0;i<text.length;i++){
  if(text[i]===' ')continue
  goalLetters[text[i]].forEach((bits,row)=>{
   const color=row<3?gold[5]:row<6?gold[4]:gold[3]
   for(let col=0;col<5;col++)if(bits&(16>>col))pix(c,left+i*12+col*2,y-7+row*2,color,2,2)
  })
 }
 glyph(c,pointer,left+width+21,y)
 for(let row=0;row<7;row++){
  const [x,y]=mid(at(6,row)).map(round)
  glyph(c,finishFlag,x,y)
  dust(c,x+14,y-9,gold[3])
 }
 goal.hidden=false
}
function showVerdict(winner){
 const title=$('verdict'),canvas=$('finish'),c=canvas.getContext('2d')
 const tied=winner===null,decisive=winner===0||winner===1
 const y=round((56+topY)/2),pal=winner===1?amber:gold
 canvas.height=round(btm)+8
 // A stepped ribbon in the sky leaves the entire playing surface visible.
 for(const d of [-1,1]){
  c.save()
  c.translate(210,y);c.scale(d,1)
  for(let j=0;j<26;j++){
   const w=37-min(j,25-j)
   pix(c,81,j-7,pal[0],w)
   if(j>1&&j<24)pix(c,81,j-7,j===2||j===23?pal[3]:pal[1],w-3)
  }
  for(const [pad,color] of [[0,pal[0]],[2,pal[4]],[3,pal[2]],[4,'#1e1425']]){
   pix(c,0,-18+pad,color,92-pad,36-pad*2)
   pix(c,0,-15+pad,color,95-pad,30-pad*2)
  }
  glyph(c,finishFlag,75,0)
  dust(c,91,-15,pal[4])
  c.restore()
 }
 if(decisive)for(const u of scene.crossings){
  if(+u.foe!==winner)continue
  const [x,y]=view(u.foe?0:7,Y(u.k)+.5)
  const edge=max(11,min(W-10,round(x)+(u.foe?-4:4)))
  glyph(c,winnerCrown,edge,round(y))
  dust(c,edge,round(y)-10,gold[3])
 }
 canvas.hidden=title.hidden=false
 title.style.top=y+'px'
 title.style.fontSize=tied?'21px':''
 title.textContent=tied?'Tied crossing':['Victory','Defeat'][winner]||'Draw'
}
// Use film time so stepping, pausing and skipping never leave particles behind.
function crossingBurst(u,t){
 if(abridge.matches||t>=1)return
 const [x,y]=foot(u.k),dir=u.foe?1:-1
 for(let i=0;i<32;i++){
  const p=phaseAt(t,(i%5)*.036,.73+(i%4)*.09)
  if(!p||p>=1)continue
  const height=min(y-68,40+i*23%66)
  const a=x+dir*((i*31%130)-23)*p,b=y-4-height*4*p*(1-p)+12*p
  const pal=i%4?gold:u.foe?amber:sky
  if(i%7===0)dust(air,a,b,pal[4])
  else{
   const w=(floor(p*8)+i)%2?2:4
   pix(air,a,b+1,pal[1],w,3)
   pix(air,a,b,pal[4],w,2)
  }
 }
}
