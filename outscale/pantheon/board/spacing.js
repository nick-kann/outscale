// A fighter keeps the same sprite scale throughout a match. Cell geometry,
// ranges and touch targets remain on the original grid.
function pose(u,board){
 const k=u.k,col=X(k),row=Y(k),[x,y]=foot(k)
 const size=unitSize(u.id)
 const here=board&&lookup(board,k)
 const above=here&&lookup(board,k-7),below=here&&lookup(board,k+7)
 const crowded=!!(above||below)
 const width=view(col+1,row+.5)[0]-view(col,row+.5)[0]
 const depth=view(col,row+1)[1]-view(col,row)[1]
 // Row mates shift in unison so a stagger never closes a horizontal gap.
 const dir=row%2===0?1:-1
 const dx=crowded?dir*min(5,round(width*.078)):0
 // Use spare headroom only at the ends of a stack. Interior silhouettes
 // can overlap at boots and hems, with the nearer fighter drawn last.
 const pad=max(0,min(4,round((size-depth)/2)))
 const dy=crowded?above?(below?0:min(2,pad)):-pad:0
 const barX=round(-dir*(width/2-4)-dx)
 const barY=round(mid(k)[1]-y-dy)
 const length=min(round(depth)-6,max(27,4*cards[u.id][2]+1))
 return {x:round(x)+dx,y:round(y)+dy,dx,dy,size,crowded,barX,barY,length}
}
function fitBar(el,p){
 el.classList.toggle('stacked',p.crowded)
 if(!p.crowded)return
 const bar=el.querySelector('i')
 bar.style.setProperty('--edge',p.barX+'px')
 bar.style.setProperty('--rise',-p.barY+'px')
 bar.style.setProperty('--length',p.length+'px')
}
function frameFighters(board){
 return Object.fromEntries(units(board).map(u=>[u.id,pose(u,board)]))
}
// Used by the actual simultaneous walk and the ten-fighter inspection.
function passage(from,to,steps){
 const a=frameFighters(from),b=frameFighters(to)
 const moves=new Map(steps.filter(step=>!step.displaced).map(step=>[step.id,step]))
 return units(from).map(u=>{
  const step=moves.get(u.id),p=a[u.id],q=b[u.id]
  const [x,y]=step?.clash?foot(step.to):[q.x,q.y]
  return {id:u.id,p,q,x,y,step,side:null}
 })
}
function followRanks(path,e,travel){
 for(const m of path){
  const {p,q,x,y,step}=m,el=$('u-'+m.id)
  const t=step?.clash ? .63*sin(PI*e) : e
  const px=round(mix(p.x,x,t)),py=round(mix(p.y,y,t))
  position(el,px,py)
  el.style.zIndex=py
  const side=e>=.5?q:p
  if(side!==m.side){fitBar(el,side);m.side=side}
  if(step&&!playEdition)el.querySelector('.sprite').style.bottom=round(abs(sin(travel*3*PI))*3)+'px'
 }
}
