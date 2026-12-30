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

function openingGoals(){
 const goal=$('finish'),c=goal.getContext('2d')
 goal.height=round(btm)+8
 for(let row=0;row<7;row++){
  const [x,y]=mid(at(6,row)).map(round)
  glyph(c,finishFlag,x,y)
  dust(c,x+14,y-9,gold[3])
 }
 goal.hidden=false
 const pulse=abridge.matches?[1,1]:[1,1,.36,1,1,.36,1,1,0]
 const flash=goal.animate({opacity:pulse},{duration:3000})
 flash.onfinish=()=>goal.hidden=true
}
function clearFinish(){
 const goal=$('finish')
 for(const flash of goal.getAnimations())flash.cancel()
 goal.hidden=$('verdict').hidden=true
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
