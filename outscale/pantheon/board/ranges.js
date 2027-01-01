// Only show a footprint when the caster alone determines its shape. Orders
// (including wounded, cost and partner checks) still come from choices().
const skillPatterns={
 nightingale:{radius:2,heal:true},athena:{radius:2},ra:{radius:2},genie:{radius:2},
 pegasus:{radius:2},joan:{radius:2},ares:{radius:2},lupin:{radius:2},shere:{radius:2},
 david:{radius:3},robin:{radius:3},reaper:{radius:3},horseman:{radius:3},earhart:{radius:4},
 zeus:{radius:3,sight:true},odin:{radius:3,sight:true},helsing:{radius:3,sight:true},
 billy:{radius:2,sight:true},medusa:{radius:2,sight:true,shape:'ahead'},
 apollo:{radius:4,sight:true,shape:'diagonal'},blackbeard:{radius:3,shape:'straight'},
 thor:{radius:3,shape:'straight'},cyclops:{radius:2,shape:'lob'}
}
function showSkillReach(pattern){
 const reach=$('powerReach')
 reach.hidden=!pattern
 if(!pattern){reach.replaceChildren();return}
 const {radius,shape}=pattern
 reach.classList.toggle('directional',!!shape)
 const unit=shape==='diagonal'?' diagonal steps':shape==='ahead'?' tiles ahead':shape==='straight'?' tiles straight':' tiles'
 const count=document.createElement('b')
 count.textContent=radius
 reach.replaceChildren('SKILL RANGE · '+(shape==='lob'?'exactly ':''),count,unit)
}
function withinPattern(pattern,dx,dy){
 if(!dx&&!dy)return false
 const r=pattern.radius
 switch(pattern.shape){
  case 'ahead':return !dy&&dx>0&&dx<=r
  case 'diagonal':return abs(dx)===abs(dy)&&abs(dx)<=r
  case 'straight':return (!dx||!dy)&&abs(dx)+abs(dy)<=r
  case 'lob':return dx*dx+dy*dy===r*r
  default:return dx*dx+dy*dy<=r*r
 }
}
const healMark=[
 '...#####...',
 '...#www#...',
 '...#wgg#...',
 '####wgg####',
 '#wwwwggggg#',
 '#wgggggggy#',
 '#ggggggyyy#',
 '####ggy####',
 '...#ggy#...',
 '...#gyy#...',
 '...#####...']
const reachMark=['....#....','...#w#...','..#wgg#..','.#wg#gg#.','#wg###gy#','.#gg#gy#.','..#ggy#..','...#y#...','....#....']
// Reset with the canvas. Tile buttons describe the same preview to keyboard users.
const rangeLabels=new Map()
function skillRange(id,k,targets=[],placing=false){
 const pattern=skillPattern(id)
 if(!pattern)return
 const {tiles}=planIndex(),dir=start[id]?.foe?-1:1
 for(const t of cells){
  if(!withinPattern(pattern,(X(t)-X(k))*dir,Y(t)-Y(k)))continue
  if(pattern.sight&&blocker(start,k,t,tiles)){
   if(!placing&&tiles[t]&&tiles[t].foe!==start[id]?.foe)blockedMark(t)
   continue
  }
  const target=targets.some(o=>o.k===t)
  const text=skillTitle(id)+(target?' target':' range')
  rangeLabels.set(t,(rangeLabels.get(t)||'')+', '+text)
  // Reticles are reserved for legal orders. Never cover a runner warning.
  if(target)continue
  if(!placing)skin(t,gold,'open')
  // The summon arrow owns the tile above the preview. Elsewhere keep
  // empty tiles centered on the ground layer, behind any health bars.
  if(placing&&slot===k&&t===k-7)continue
  const [x,y]=mid(t)
  glyph(ground,pattern.heal?healMark:reachMark,round(x)+(tiles[t]?15:0),round(y)+(tiles[t]?8:0))
 }
}
function summonRange(id,k){
 attackRange(id,k)
 const pattern=skillPattern(id)
 // A clear shot with the same radius already has exactly the blue footprint.
 if(!pattern||legacyRules(state.version)&&!eventAt(state.map,state.round)&&pattern.sight&&!pattern.shape&&pattern.radius===cards[id][4])return
 skillRange(id,k,[],true)
}

function skillPattern(id){
 const key=baseId(id)
 if(inAscension()){
  if(key==='reaper')return null
  if(key==='mermaid')return {radius:start[id]?.rank>=3?3:2,heal:true}
  if(key==='medusa'&&start[id]?.rank===4)return {radius:3,shape:'straight',sight:true}
 }
 return skillPatterns[key]
}
