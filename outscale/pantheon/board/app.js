// All tiles, fighters and effects share one 420px coordinate system. On
// desktop only the field scales. The controls use the neighboring grid column.
let wide=false
const pressVerb=()=>wide&&matchMedia('(pointer:fine)').matches?'Click':'Tap'
function layout(force=false){
 const viewport=$('viewport'),field=$('field'),arena=$('arena')
 const desktop=getComputedStyle(viewport).getPropertyValue('--wide').trim()==='1'
 const changed=wide!==desktop
 wide=desktop
 if(changed){
  preview.style.height=preview.style.transform=field.style.transform=''
  $('vista').hidden=!wide
 }
 let next,fieldHeight
 if(wide){
  const scale=arena.clientWidth/W
  // The viewport can widen without changing the scaled board dimensions.
  const edge=viewport.getBoundingClientRect().left-arena.getBoundingClientRect().left
  field.style.setProperty('--reaction-left',edge/scale+'px')
  field.style.setProperty('--picker-inset',46/scale+'px')
  field.style.transform='scale('+scale+')'
  // Both arena painters reserve about 300px below the board for mobile.
  // Leave a short strip of scenery below the last row instead.
  fieldHeight=round(arena.clientHeight/scale)
  next=fieldHeight+278
 }else{
  const w=viewport.clientWidth,h=viewport.clientHeight
  const scale=min(w/W,h/692)
  next=min(930,round(h/scale))
  preview.style.height=next+'px'
  preview.style.transform='translate(-50%,-50%) scale('+scale+')'
 }
 if(!changed&&!force&&next===H&&canvas.width===W)return
 if(grab)cancelGrab()
 // A resize can interrupt the card flight. Keep the chosen preview tile.
 if(lift?.path==='tap'){slot=lift.to;hover=null;clearLift()}
 H=next
 preview.classList.toggle('small',!wide&&H<774)
 for(let c of [ground,ink,air,weather]){
  c.canvas.width=W;c.canvas.height=(c===ground||c===ink)?H-200:H;c.imageSmoothingEnabled=false
 }
 surface()
 $('filmTap').style.height=btm+'px'
 if(state&&['film','ready','waiting'].includes(mode))arenaEvents.sync()
 if(!$('goals').hidden)openingGoals()
 if(wide)paintPanorama(fieldHeight+1)
 if(playEdition){paintDeckSky();reactions.layout()}
 if(mode==='film')paintBeat()
 else if(mode==='end')endRound()
 else if(mode==='ready')paintReview()
 else render()
}
function arena(next){
 if(valley===next||mode!=='lobby'||watching||grab)return
 valley=next;layout(true)
 sections()
}
async function init(){
 await Promise.all([shore.decode(),document.fonts.load('500 22px Book'),playEdition?null:prepareIdle()])
 grass()
 drawRankTrim()
 for(const strip of document.querySelectorAll('.stats')){
  for(const [name,art,palette] of [['Health',heartMark,scarlet],['Attack',bladeMark,gold],['Attack range',sightMark,sky]]){
   const stat=document.createElement('span')
   stat.innerHTML='<small>'+name+'</small><canvas aria-hidden="true"></canvas><b></b>'
   elementGlyph(stat.querySelector('canvas'),art,palette)
   strip.append(stat)
  }
 }
 for(const ranks of document.querySelectorAll('header .ranks')){
  const palette=ranks.closest('.foe')?amber:sky
  for(let i=0;i<5;i++){
   const icon=document.createElement('canvas')
   elementGlyph(icon,helmet,palette)
   ranks.append(icon)
  }
 }
 for(const [key,name] of [['hit','Attack'],['walk','Move'],['hold','Hold Position'],['skill','Signature']]){
  const el=document.createElement('button')
  el.className=key;el.dataset.action=key;el.innerHTML='<canvas class="glyph"></canvas>'+name
  elementGlyph(el.firstChild,pointer)
  el.onclick=()=>{
   if(key==='walk'&&!choices(active,key).length)tell('No open tiles')
   else setAction(key)
  }
  $('commands').append(el)
 }
 for(let k of cells){
  const el=document.createElement('button');el.dataset.k=k
  el.onclick=()=>{if(!watching&&!grab)chooseCell(k)}
  el.onpointerenter=e=>{
   if(mode==='deal'&&card&&possible(card)&&!watching&&!grab&&!lift&&slot==null&&e.pointerType==='mouse'&&home().includes(k)){
    hover=k;clean();markLanes(state.marks);showHand()
   }
  }
  el.onpointerleave=e=>{
   if(mode==='deal'&&hover!=null&&!lift&&!grab&&e.pointerType==='mouse'){hover=null;clean();markLanes(state.marks);showHand()}
  }
  $('hit').append(el)
 }
 // Keep the browser from interpreting a fast drag as a fling and eating the next tap.
 $('hand').addEventListener('touchmove',e=>{if(grab?.live&&e.cancelable)e.preventDefault()},{passive:false})
 document.addEventListener('pointermove',drag)
 document.addEventListener('pointerup',release)
 document.addEventListener('pointercancel',release)
 window.addEventListener('blur',cancelGrab)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelGrab()})
 $('watch').onclick=openGuide
 $('filmTap').onclick=()=>{if(mode==='film'&&$('sheet').hidden)pauseFilm()}
 if(playEdition)setupCaptainHud()
 $('ownSide').onclick=()=>inspectSide(0)
 $('theirSide').onclick=()=>inspectSide(1)
 $('strand').onclick=()=>arena(false);$('valley').onclick=()=>arena(true)
 window.addEventListener('keydown',e=>{
  if(e.repeat||$('eventCard').open||$('replacement')?.open)return
  if(e.key==='Escape'){
   if(!$('sheet').hidden)dismissSheet()
   else if(grab)cancelGrab()
   else if(mode==='deal')selectCard(null)
   else if(mode==='inspect')closeThreat()
   else if(mode==='ready')edit()
   else if(mode==='plan'&&action==='skill')backToOrders()
   else if(mode==='plan'&&action==='hit'&&pending)setAction('hit')
   else if(mode==='plan')backToDeal()
  }
  if($('sheet').hidden&&mode==='plan'){
   const dir={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key]
   if(dir&&neighbors[start[active].k].includes(start[active].k+dir)){e.preventDefault();chooseCell(start[active].k+dir)}
  }
 })
 layout(true)
 const invited=playEdition&&openInvite()
 if(!invited&&params.has('guide'))openGuide()
 new ResizeObserver(()=>layout()).observe($('viewport'))
 if(playEdition)requestAnimationFrame(boardAudio.ready)
}
