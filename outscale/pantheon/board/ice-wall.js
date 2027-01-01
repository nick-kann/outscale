// Snow Queen's crown in two adjoining sections. Grow each crystal from
// its socket without stretching the bevels or the frost along its edges.
function iceWall(c,x,y,g,second){
  if(g<=0)return
  const outline='#101832',deep='#24376a',blue='#345e9f',lake='#4a98ce'
  const ice='#83d5ed',rim='#c2f6ff',snow='#fffdf2'
  c.save()
  c.translate(R(x),R(y))
  const face=(color,...points)=>poly(c,color,points)
  const edge=(color,...points)=>path(c,color,points)
  const spread=R(23*smooth(g,0,.38))
  c.beginPath()
  c.rect(-spread,-42,spread*2,47)
  c.clip()
  face('#110f28a8',-23,-4,-16,-8,14,-9,24,-3,22,2,4,5,-18,3)
  face(outline,-22,-5,-18,-10,13,-11,21,-8,23,-2,15,2,-4,3,-21,0)

  // The tip and the shoulder of each shard lean independently. Sunlight
  // catches the split along the left face, leaving blue in the seams.
  function shard(base,half,tip,height,shoulder,delay){
    const h=R(height*smooth(g,delay,delay+.63))
    if(h<3)return
    const l=base-half,r=base+half,t=-h-4
    const a=R((l+tip)/2)-2,b=R((r+tip)/2)+2
    const cut=t+min(shoulder,R(h*.6)),spine=R((tip*2+base)/3)
    face(outline,l,-4,a-1,cut,tip,t-2,b+1,cut+2,r+1,-4)
    face(deep,l+1,-5,a,cut,tip,t,b,cut+2,r,-5)
    face(blue,spine,cut+3,b,cut+2,r-2,-8,base,-5)
    face(lake,a,cut,spine,cut+3,base,-5,l+2,-6)
    face(ice,a,cut,spine,cut+3,l+2,-6)
    face(rim,a,cut,tip,t,spine,cut+3)
    face(ice,tip,t,b,cut+2,spine,cut+3)
    edge(snow,a,cut,tip,t,spine,cut+2)
    edge(rim,spine,cut+3,base,-7)
    if(h>17){
      edge(snow,a,cut,a+1,cut+4)
      face(rim,l+2,-10,spine-1,cut+6,base-1,cut+10,l+2,-7)
      edge(lake,b-1,cut+4,base+2,cut+10)
    }
  }
  if(second){
    shard(-13,7,-15,23,7,.1)
    shard(11,9,19,27,9,.23)
    shard(-1,10,3,31,12,0)
    shard(-11,8,-21,13,5,.34)
    shard(8,7,12,15,5,.29)
  }else{
    shard(14,7,19,22,7,.18)
    shard(-12,9,-19,26,10,.1)
    shard(-3,9,-6,30,11,0)
    shard(7,8,11,25,9,.27)
    shard(-12,6,-9,14,5,.35)
  }

  // A fractured foot, with loose slivers frozen into the ground.
  face(deep,-22,-7,-13,-6,-9,-10,1,-7,8,-9,15,-6,21,-8,21,-2,12,1,-3,2,-19,-1)
  face(blue,-21,-6,-8,-7,-10,-2,-17,-2)
  face(lake,-12,-3,-6,-9,1,-7,-6,0)
  face(ice,-11,-4,-6,-9,-7,-5)
  face(rim,-19,-7,-14,-8,-9,-7,-16,-5)
  face(ice,2,0,9,-9,15,-6,8,-2)
  face(blue,9,-2,15,-6,21,-7,19,-3)
  edge(snow,5,-5,9,-9,14,-6)
  edge(rim,16,-5,20,-7)
  edge(snow,-5,-2,-1,-4,2,-4)
  rect(c,ice,-6,0,3)
  rect(c,rim,-20,-4,3)
  rect(c,rim,11,-1,5)
  if(g>.87)gleam(c,second?6:-8,second?-24:-23,2,rim)
  c.restore()
}
