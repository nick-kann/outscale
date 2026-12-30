// Independent of the controls, terrain, game state and board coordinates.
export function sample(clip,time,repeat=clip.loop){
  const {sequence}=clip
  const length=sequence.reduce((sum,[,ms])=>sum+ms,0)
  if(repeat) time%=length
  for(let i=0;i<sequence.length;i++){
    const [frame,ms]=sequence[i]
    if(time<ms)return {frame,index:i,remaining:ms-time}
    time-=ms
  }
  return {frame:sequence.at(-1)[0],index:sequence.length-1,remaining:Infinity}
}

export function draw(ctx,sheet,atlas,frame,x,y,mirror=false){
  const {width,height,anchor,columns}=atlas
  ctx.save()
  ctx.imageSmoothingEnabled=false
  ctx.translate(x,y)
  if(mirror)ctx.scale(-1,1)
  ctx.drawImage(sheet,frame%columns*width,Math.floor(frame/columns)*height,
    width,height,-anchor[0],-anchor[1],width,height)
  ctx.restore()
}
