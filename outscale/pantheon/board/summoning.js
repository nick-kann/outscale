// A single lift, dissolve and arrival for drag, tap, keyboard and the watch-through.
let lift=null,ignoreClickUntil=0
const handCard=id=>document.querySelector('[data-card="'+id+'"]')
const makeCanvas=(w,h)=>{
 const el=document.createElement('canvas')
 el.width=w;el.height=h
 return el
}
function handPosition(id){
 const r=$('field').getBoundingClientRect(),s=r.width/W,b=handCard(id).getBoundingClientRect()
 return [(b.left+b.width/2-r.left)/s,(b.top+b.height/2-r.top)/s]
}
function cardTexture(id){
 const source=handCard(id),c=makeCanvas(80,124).getContext('2d'),img=source.querySelector('img')
 c.fillStyle='#211722';c.fillRect(3,4,74,117)
 const w=img.naturalHeight*67/111,frame=framesByTier[rarity[id]]
 if(img.complete&&img.naturalWidth)c.drawImage(img,(img.naturalWidth-w)/2,0,w,img.naturalHeight,7,7,67,111)
 c.drawImage(source.querySelector('canvas'),3,4)
 c.textAlign='center';c.fillStyle='#ffefcb';c.shadowColor='#130714';c.shadowBlur=3
 c.font='500 16px Book'
 c.fillText(plateName(id),40,111,60)
 c.shadowBlur=0
 for(let y=-13;y<=13;y++){
  let dx=13-abs(y)
  pix(c,15-dx,15+y,frame.shine,dx*2+1)
  if(dx>1)pix(c,17-dx,15+y,frame.ink,dx*2-3)
 }
 c.fillStyle='#ffe9ac';c.font='500 18px Book';c.fillText(cards[id][1],15,20)
 return c.canvas
}
function clearLift(){
 dismissSummonHint?.()
 if(lift){cancelAnimationFrame(lift.frame);lift.finish?.();lift=null}
 $('fly').replaceChildren()
 for(let c of $('hand').children)c.classList.remove('lifting','carried')
 preview.removeAttribute('data-summoning')
}
function localPoint(e){
 const r=$('field').getBoundingClientRect(),s=r.width/W
 return [(e.clientX-r.left)/s,(e.clientY-r.top)/s]
}
function squareUnder(x,y){
 if(y<view(0,0)[1]||y>=view(0,7)[1])return null
 let row=0
 while(row<6&&y>=view(0,row+1)[1])row++
 const t=(y-view(0,row)[1])/(view(0,row+1)[1]-view(0,row)[1])
 const left=view(0,row+t)[0],step=view(1,row+t)[0]-left
 const col=floor((x-left)/step)
 if(col<0||col>6)return null
 return at(col,row)
}
// The goal ribbon owns the top of the field. Paint a separate strip once
// so hovering a tile can redraw the range without restarting either pulse.
let dismissSummonHint=null
function summonHint(message,tiles=[]){
 dismissSummonHint?.()
 $('message').hidden=true
 const note=$('desc').querySelector('span'),previous=note.textContent
 note.textContent=message
 note.classList.add('summonWarning')
 let strip
 if(tiles.length){
  strip=makeCanvas(round(view(1,0)[0])+16,round(btm)+8)
  strip.id='summonHint'
  strip.setAttribute('aria-hidden','true')
  const ctx=strip.getContext('2d'),threats=runnerWarnings(tiles)
  for(const k of tiles){
   // Keep the red runner marker and point to it just like any other opening.
   const threatened=threats.includes(k)
   if(!threatened)inlay(0,Y(k),gold,'set',ctx)
   const [x,y]=view(1,Y(k)+.5)
   glyph(ctx,pointer,round(x)-(threatened?4:12),round(y),2)
  }
  $('board').after(strip)
 }
 dismissSummonHint=()=>{
  clearTimeout(timer)
  strip?.remove()
  note.textContent=previous
  note.classList.remove('summonWarning')
  dismissSummonHint=null
 }
 const timer=setTimeout(dismissSummonHint,1800)
}
function showHand(){
 const k=hover??slot,legal=canAdd()?home():[],valid=legal.includes(k)
 $('ghost')?.remove()
 const threats=runnerWarnings(legal),playable=!card||possible(card)
 if(!card&&summons.length){
  const last=summons.at(-1)
  summonRange(last.id,last.k)
  skin(last.k,gold,'set')
 }else if(playable){
  if(valid)skin(k,gold,'set')
  else for(const p of legal)if(!threats.includes(p))skin(p,jade,'open')
  if(k!=null&&card)summonRange(card,k)
 }
 // Keep other threats visible when inspecting a range or placing several
 // recruits. A targeted square keeps its usual gold confirmation cue.
 for(const p of threats)if(p!==k){
  skin(p,scarlet,'set')
  glyph(ink,runnerMark,...mid(p).map(round),0,scarlet)
 }
 if(k==null||!card||!playable)return
 if(!valid)skin(k,amber,'aim')
 const [x,y]=foot(k)
 if(!valid){
  for(let s of [1,-1]){
   line(ink,x+10,y-7*s-11,x+20,y+3*s-11,amber[0],4)
   line(ink,x+11,y-7*s-10,x+21,y+3*s-10,amber[4],2)
  }
 }
 // Hovering with the mouse is a range inspection. The portrait stays in hand until selected.
 if(!lift&&slot==null)return
 $('bodies').insertAdjacentHTML('beforeend',pawn(spawn(card,k),true).replace('id="u-'+card+'"','id="ghost"').replace(' ghost',' ghost preview'))
 if(!valid)$('ghost').classList.add('forbidden')
 if(slot===k&&!lift){
  preview.dataset.summoning='preview'
  hoverCue(focus,x,y-unitSize(card)-10)
 }
}
function beginDrag(e,id){
 if(mode!=='deal'||watching||grab||e.button!==0||!possible(id)||!e.isPrimary)return
 ignoreClickUntil=0
 e.currentTarget.setPointerCapture(e.pointerId)
 e.currentTarget.classList.add('lifting')
 grab={pointer:e.pointerId,x:e.clientX,y:e.clientY,id,live:false}
}
function drag(e){
 if(!grab||e.pointerId!==grab.pointer)return
 if(!grab.live){
  if(Math.hypot(e.clientX-grab.x,e.clientY-grab.y)<6)return
  grab.live=true
  selectCard(grab.id)
  startLift('drag')
  footnote(heroName(grab.id),'Drag to the left edge')
 }
 if(!lift)return
 lift.cursor=localPoint(e)
 updateTile(lift,squareUnder(...lift.cursor))
}
function cancelGrab(){
 if(!grab)return
 grab=null;ignoreClickUntil=performance.now()+240
 clearLift();card=slot=hover=null;render()
}
function release(e){
 if(!grab||grab.pointer!==e.pointerId)return
 if(e.type==='pointercancel'){cancelGrab();return}
 const {id,live}=grab,k=squareUnder(...localPoint(e))
 handCard(id).classList.remove('lifting')
 grab=null
 // Some touchscreens coalesce a very fast swipe into a down and an up.
 if(!live&&k==null)return
 ignoreClickUntil=performance.now()+280
 const legal=home()
 if(legal.includes(k)){
  if(!live)selectCard(id)
  placeNow(id,k)
 }else{
  clearLift();card=slot=hover=null;render()
  summonHint(homeReason(k),legal)
 }
}
function updateTile(s,k){
 if(s.k===k)return
 s.k=k;hover=k
 if(!s.frame)s.frame=requestAnimationFrame(()=>traceLift(s))
 if(k==null)s.entered=null
 else if(s.entered==null)s.entered=max(performance.now(),s.began+165)
 clean();markLanes(state.marks);showHand()
 if($('ghost'))$('ghost').style.opacity=home().includes(k)?.32:0
 if(s.path==='drag'||s.path==='demo'){
  const valid=home().includes(k)
  footnote(heroName(s.id)+(valid?' · '+label(k):''),valid?'Release to summon':'Drag to the left edge')
 }
}
function startLift(path,to){
 clearLift()
 // The moving card crosses from the side panel into the field. Keep its
 // overlay in field units, including the portion outside the board.
 const width=wide?round(W*preview.clientWidth/$('arena').clientWidth):W
 const id=card,from=handPosition(id),layer=makeCanvas(width,H)
 const state={path,id,to,from,cursor:from,k:null,entered:null,began:performance.now(),layer,
  texture:cardTexture(id),cut:makeCanvas(80,124),stamp:serial,fraction:0}
 lift=state
 preview.dataset.summoning='lift'
 $('fly').append(layer)
 handCard(id).classList.add('carried')
 state.frame=requestAnimationFrame(()=>traceLift(state))
 return state
}
// A broken wave of 3 px fragments advances across the actual card art.
const shards=Array.from({length:27*42},(_,i)=>{
 const x=i%27*3,y=floor(i/27)*3
 const seed=((i*9301+49297)%233280)/233280
 return {x,y,at:.06+.59*(1-y/124)+.16*seed+.055*sin(x*.21+y*.13),dx:sin(i*36.04),dy:cos(i*57.17)}
})
function crumble(s,x,y,f,scale=1){
 const c=s.layer.getContext('2d'),m=s.cut.getContext('2d')
 c.clearRect(0,0,s.layer.width,H)
 if(f>=1)return
 const size=(1.04-.19*f)*scale
 const ox=round(max(1,min(s.layer.width-81*size,x-40*size))),oy=round(y-62*size)
 m.clearRect(0,0,80,124);m.drawImage(s.texture,0,0)
 if(f>0)for(let chip of shards){
  const dt=f-chip.at
  if(dt>0)m.clearRect(chip.x,chip.y,3,3)
  else if(dt>-.075)pix(m,chip.x,chip.y,dt>-.03?'#fff7c5':'#ffbf5dbf',3,3)
 }
 c.save()
 c.shadowColor='#ffb32c';c.shadowBlur=10
 c.drawImage(s.cut,ox,oy,round(80*size),round(124*size))
 c.restore()
 if(f>0)for(let i=0;i<shards.length;i+=3){
  const p=shards[i],t=(f-p.at)/.32
  if(t<=0||t>=1)continue
  const px=mix(ox+p.x*size,x,t*t)+p.dx*20*sin(PI*t)
  const py=mix(oy+p.y*size,y,t*t)-(17+p.dy*18)*sin(PI*t)
  const d=t<.27?3:t<.6?2:1
  pix(c,px,py,gold[3+i%5%3],d,d)
  if(i%31===0)dust(c,px,py,gold[5])
 }
}
function traceLift(s){
 if(lift!==s||s.stamp!==serial)return
 const now=performance.now(),age=now-s.began
 if(s.path!=='drag'){
  const [tx,ty]=mid(s.to),p=sat(age/(s.path==='demo'?790:500)),t=.5-.5*cos(p*PI)
  s.cursor=[mix(s.from[0],tx,t),mix(s.from[1],ty,t)-25*sin(t*PI)]
  if(s.entered==null&&(wide?squareUnder(...s.cursor)!=null:s.cursor[1]<=view(0,7)[1]))s.entered=now
  if(p===1&&s.k!==s.to)updateTile(s,s.to)
 }
 const f=s.entered==null?0:abridge.matches?1:sat((now-s.entered)/610)
 let [px,py]=s.cursor
 if(s.k!=null){
  const [x,y]=mid(s.k)
  px=mix(px,x,f);py=mix(py,y,f)
 }
 const follow=sat(age/140)
 s.fraction=f
 if(!abridge.matches||s.path==='drag')crumble(s,mix(s.from[0],px,follow),mix(s.from[1],py-20,follow),f)
 const ghost=$('ghost')
 if(ghost){
  ghost.style.opacity=max(home().includes(s.k)?.32:0,sat((f-.33)/.52))
  if(f>.3&&f<1)ghost.style.filter='brightness('+(1+sin((f-.3)/.7*PI)*1.5)+')'
  else ghost.style.filter=''
 }
 preview.dataset.summoning=f===0?'lift':f<1?'dissolve':'preview'
 if(f===1&&s.k!=null){
  if(s.path==='tap'){
   slot=s.k;hover=null;clearLift();render();return
  }else if(s.path==='demo'){
   if(!s.doneAt)s.doneAt=now
   if(now-s.doneAt>=850){placeNow(s.id,s.k);return}
  }else{
   // An unmoving finger needs no render loop. A move or release resumes it.
   s.frame=null;return
  }
 }
 s.frame=requestAnimationFrame(()=>traceLift(s))
}
function carryTo(k,demo=false){
 if(!card||!home().includes(k))return
 hover=null;slot=k
 if(abridge.matches&&!demo){clearLift();render();return}
 const s=startLift(demo?'demo':'tap',k)
 clean();$('ghost')?.remove();slot=null;showHand()
 footnote(heroName(card)+' · '+label(k),demo?'Drag to the left edge':pressVerb()+' again to summon',demo?[]:[['‹ Hand',()=>selectCard(null),'backOrders']])
 return new Promise(resolve=>s.finish=resolve)
}
// Release commits the rules immediately. The effect can be interrupted at any point.
function placeNow(id,k){
 if(mode!=='deal'||!possible(id)||!home().includes(k))return
 const s=lift
 if(s){
  cancelAnimationFrame(s.frame)
  lift=null
 }
 summons.push(spawn(id,k))
 hover=slot=card=null
 render()
 beginEntrance(id,k,s)
}
function selectSlot(k){
 const u=lookup(planning(),k)
 if(u){inspectSide(+u.foe,u.id);return}
 if(!card){summonHint('Choose a card first');return}
 if(!possible(card))return
 const legal=home()
 if(!legal.includes(k)){summonHint(homeReason(k),legal);return}
 if(lift?.to===k||slot===k){placeNow(card,k);return}
 carryTo(k)
}

// Build a small native-resolution idle from the existing battle sprite.
// The legs and health bar stay fixed as the bolt crackles and the cape curls.
let zeusSheet
async function prepareIdle(){
 const sprite=new Image()
 sprite.src=assets.zeus
 await sprite.decode()
 const sheet=makeCanvas(64*12,72),c=sheet.getContext('2d')
 c.imageSmoothingEnabled=false
 for(let i=0;i<12;i++){
  c.save()
  c.translate(i*64,0);c.beginPath();c.rect(0,0,64,72);c.clip()
  const shift=[0,0,1,1,1,1,0,0,0,0,0,0][i]
  c.drawImage(sprite,0,40,64,32,0,40,64,32)
  c.drawImage(sprite,0,0,64,41+shift,0,-shift,64,41+shift)
  // Ripple only the loose purple folds on the trailing edge.
  for(let y=31;y<56;y++){
   const cut=y<43?17:y<49?14:10
   const dx=round(1.75*sin(i*PI/6-(y-31)*.19))
   c.clearRect(0,y,cut,1);c.drawImage(sprite,0,y,cut+2,1,dx,y,cut+2,1)
  }
  if(i===1||i===2||i===8){
   const bx=i===8?41:35
   pix(c,bx,6-shift,'#fff7c3',4,1)
   pix(c,bx+2,5-shift,'#fff7c3',1,3)
   if(i===2){line(c,42,8,48,5,'#ffea97');line(c,48,5,46,4,'#ffea97');line(c,46,4,52,1,'#fffadb')}
  }
  c.restore()
 }
 zeusSheet=sheet
}
function installIdle(){
 const u=$('u-zeus')
 if(!u||!zeusSheet||mode==='film')return
 const idle=document.createElement('span')
 idle.className='stormIdle';idle.setAttribute('aria-hidden','true')
 const frames=makeCanvas(zeusSheet.width,zeusSheet.height)
 frames.getContext('2d').drawImage(zeusSheet,0,0)
 idle.append(frames);u.append(idle)
 u.classList.add('resting')
}
