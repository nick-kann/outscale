// The ridge sits under fighters. Ash drifts in front, below the targeting
// overlays. Neither effect changes the board when a reveal is replayed.
const arenaEvents=(()=>{
 const btn=$('forecast'),details=$('eventInfo'),card=$('eventCard'),layer=$('terrain'),c=layer.getContext('2d')
 const info={
  strand:['Ash Storm','Neither side can use basic attacks, even on adjacent tiles.'],
  valley:['Rising Ridge','The ridge pushes fighters in the center column to the nearest free tile toward home, if possible. Basic shots can start or end on the ridge, but can’t cross it.']
 }
 const art={
  strand:[
   '           aaa','          abbba','          a  ba','    a          a','   abba       ba',
   '      aaaaaaaba','  bbbbbbbbbbb','      ccc',' cccccccccccccaaa','               aba',
   '    bbbbbbbbba  ba','             ba a','        aaa  ba','          abba','           aa'],
  valley:[
   '        aa','       abba','       abca','      abbbc','     ababbca  a','   a abcccca ab',
   '  abaabccddaabbc','  abbbccdddbbbcc',' ababbccdddbccdc',' abbbccdddacccdda','abbcccdddaaccddda',
   'abccddddaaccdddda','bccddddaaccdddddaa','ccddddeeeeeeeddddda','  eeeeee   eeeee'],
  warning:['       aaaaa','      abbbbba','      abbbbba','      abbbbba','      abbbbba','       abbba','       abbba','       abbba','        aba','         a','','       aaaaa','       abbba','       abbba','       aaaaa']
 }
 function icon(canvas,key){
  const ctx=canvas.getContext('2d')
  ctx.clearRect(0,0,19,16)
  const palette=key==='valley'?['#fff0ad','#cbb98a','#81916c','#3e6357','#96ba47']:key==='warning'?['#ff7535','#fff3b3']:['#fff1c8','#f1c17a','#bd7648','#805143','#acb46e']
  art[key].forEach((row,y)=>[...row].forEach((p,x)=>{
   if(p!==' '){ctx.fillStyle=palette[p.charCodeAt(0)-97];ctx.fillRect(x,y,1,1)}
  }))
 }
 let current=null,began=0,frame,last
 function draw(now){
  const t=abridge.matches?2.2:(now-began)/1000
  const storm=current==='strand'
  if(!abridge.matches&&(storm||t<2.2))frame=requestAnimationFrame(draw)
  if(now-last<32&&!abridge.matches&&(storm||t<2.2))return
  last=now
  c.clearRect(0,0,W,H)
  if(storm)arenaArt.storm(c,t)
  else arenaArt.ridge(c,t)
 }
 let expiry,fade
 function dismiss(){
  clearTimeout(expiry)
  fade?.cancel()
  if(document.activeElement===btn)details.focus({preventScroll:true})
  btn.hidden=true
 }
 // Only announce on entry. Resizing, inspecting or replanning must not
 // bring the badge back after the sky has cleared.
 function announce(){
  dismiss()
  if(details.hidden)return
  btn.hidden=false
  const duration=btn.dataset.time.startsWith('In ')?2400:3200
  if(!abridge.matches){
   // Hold the message, then pulse three times at the same pace on every round.
   const pulse=440,exit=300
   const frames=[
    {opacity:0,translate:'0 -4px',easing:'ease-out'},
    {opacity:1,translate:'0 0',offset:180/duration}
   ]
   for(let i=0;i<=6;i++){
    const remaining=exit+(6-i)*pulse/2
    frames.push({opacity:i%2 ? .42 : 1,offset:1-remaining/duration,easing:'ease-in-out'})
   }
   frames.push({opacity:0})
   fade=btn.animate(frames,{duration,fill:'both'})
  }
  expiry=setTimeout(dismiss,duration)
 }
 function stop(){
  dismiss()
  cancelAnimationFrame(frame);current=null;layer.hidden=true
  if(card.open)card.close()
 }
 function sync(){
  const map=state?.map
  $('mapTitle').textContent=$(valley?'valley':'strand').textContent
  details.hidden=!map||mode==='lobby'||!$('sheet').hidden
  if(details.hidden){
   details.removeAttribute('aria-label')
   if(card.open)card.close()
  }
  if(!map||mode==='lobby'){stop();return}
  const wait=(eventPeriod-state.round%eventPeriod)%eventPeriod
  if(wait&&current)stop()
  if(details.hidden||!['deal','plan'].includes(mode))dismiss()
  const [name,rule]=info[map]
  const when=wait===0?'Active this round':wait===1?'Next round':'In '+wait+' rounds'
  const label=name+' · '+when+' · View event'
  details.setAttribute('aria-label',label)
  details.title=label
  details.dataset.count=wait===1?'!':wait?String(wait):''
  icon(details.firstChild,map)
  btn.dataset.time=wait===0?'Now':wait===1?'Next':'In '+wait
  btn.setAttribute('aria-label',label)
  // Leave space for the 56px scoreboard and health bars above row one.
  btn.style.top=round((56+topY-26)/2)+'px'
  btn.querySelector('span').textContent=name
  btn.querySelector('small').textContent=wait?when:'Now'
  icon(btn.firstChild,wait===1?'warning':map)
  icon(card.querySelector('.forecastTime canvas'),map)
  $('eventName').textContent=name
  $('eventRule').textContent=rule
  $('eventWhen').textContent=when+' · Round '+(state.round+wait)
  if(wait)return
  if(map===current&&layer.height===H)return
  if(current!==map)began=performance.now()
  cancelAnimationFrame(frame)
  current=map;layer.width=W;layer.height=H;layer.hidden=false
  last=-Infinity;draw(performance.now())
 }
 function displace(before){
  if(current!=='valley'||!before||abridge.matches)return
  for(const u of units(start)){
   const from=before[u.id]?.k
   if(from==null||X(from)!==3||from===u.k)continue
   const dx=foot(from)[0]-foot(u.k)[0]
   $('u-'+u.id)?.animate([{translate:dx+'px'},{translate:'0px'}],
    {duration:420,delay:140+Y(from)*90,fill:'backwards',easing:'ease-out'})
  }
 }
 details.onclick=btn.onclick=()=>{
  dismiss()
  card.showModal()
  eventDemo.show(state.map)
 }
 card.addEventListener('close',()=>{if(!card.open)eventDemo.hide()})
 card.onclick=e=>{
  if(e.target!==card)return
  const box=card.getBoundingClientRect()
  if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)card.close()
 }
 abridge.addEventListener('change',()=>{
  if(current){cancelAnimationFrame(frame);last=-Infinity;draw(performance.now())}
 })
 return {sync,stop,announce,displace}
})()
