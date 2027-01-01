// Live, cosmetic events only. Each seat can play one clip at a time.
const reactions=(()=>{
 const {rows,ms,poses}=REACTION_ATLAS
 const labels=['Angry','Crying','Laughing','Surprised']
 const still=[3,5,5,8].map(pose=>poses.indexOf(pose))
 document.documentElement.style.setProperty('--reaction-frames',ms.length)
 // One stepped outline for both seats. Mirror only the speech bubble.
 const bubble=`<span class="reactionBubble">
  <svg aria-hidden="true" viewBox="0 0 40 32" shape-rendering="crispEdges">
   <path fill="#100e1c" d="M11 0H35V1H37V2H38V3H39V5H40V27H39V29H38V30H37V31H35V32H11V31H9V30H8V29H7V27H6V15H5V14H4V13H3V12H2V10H1V8H0V6H3V7H6V5H7V3H8V2H9V1H11Z"/>
   <path fill="#bcc0d5" d="M11 1H35V2H37V3H38V5H39V26H38V28H37V29H35V30H11V29H9V28H8V26H7V14H5V13H4V12H3V10H2V8H7V5H8V3H9V2H11Z"/>
   <path fill="#fff" d="M11 1H35V2H37V3H38V5H39V24H38V26H37V27H35V28H11V27H9V26H8V24H7V13H6V12H4V11H3V10H2V8H7V5H8V3H9V2H11Z"/>
  </svg><i role="img"></i>
 </span>`
 const dock=document.createElement('div')
 dock.id='reactions'
 dock.hidden=true
 dock.innerHTML='<button aria-label="Reactions" title="Reactions" aria-expanded="false" aria-controls="reactionPicker"><i></i></button>'+
  '<div id="reactionPicker" role="group" aria-label="Choose a reaction" hidden></div>'
 document.querySelector('nav .audioControls').before(dock)
 const toggle=dock.firstElementChild,picker=$('reactionPicker')
 const duration=ms.reduce((sum,t)=>sum+t,0)
 function pose(icon,row,frame){
  icon.style.setProperty('--row',row)
  icon.style.setProperty('--frame',frame)
 }
 function open(on){
  picker.hidden=!on
  toggle.setAttribute('aria-expanded',on)
 }
 toggle.onclick=()=>open(picker.hidden)
 function seat(foe){
  const slot=document.createElement('div')
  slot.className='reaction'+(foe?' foe':'')
  slot.setAttribute('role','status')
  $('field').append(slot)
  let timer,sound
  function clear(){
   clearTimeout(timer)
   slot.replaceChildren()
   sound?.abort()
   sound=null
  }
  function play(row){
   if(row<0||dock.hidden||document.hidden)return false
   clear()
   slot.innerHTML=bubble
   const icon=slot.querySelector('i')
   icon.setAttribute('aria-label',(foe?'Opponent':'You')+' · '+labels[row])
   sound=new AbortController()
   boardAudio.effect(rows[row],sound.signal)
   function next(i){
    pose(icon,row,i)
    timer=setTimeout(i===ms.length-1?clear:()=>next(i+1),ms[i])
   }
   if(abridge.matches){
    pose(icon,row,still[row])
    timer=setTimeout(clear,duration)
   }else next(0)
   return true
  }
  return {play,clear}
 }
 const own=seat(false),other=seat(true)
 // Keep atlas rows and wire names stable when arranging the picker.
 for(const name of ['laugh','cry','mad','shock']){
  const row=rows.indexOf(name)
  const choice=document.createElement('button')
  choice.title=labels[row]
  choice.setAttribute('aria-label',labels[row])
  choice.dataset.reaction=name
  choice.innerHTML='<i></i>'
  pose(choice.firstChild,row,still[row])
  choice.onclick=()=>{
   if(own.play(row))room?.react?.('react:'+room.game+':'+name)
  }
  picker.append(choice)
 }
 let game
 function sync(){
  dock.hidden=mode==='lobby'||!$('sheet').hidden||document.body.classList.contains('privateTurn')
  if(mode==='lobby'||game!==room?.game||document.body.classList.contains('privateTurn'))open(false)
  if(dock.hidden||document.hidden||game!==room?.game){
   own.clear()
   other.clear()
  }
  game=room?.game
 }
 document.addEventListener('visibilitychange',sync)
 return {sync,
  layout(){
   // Clear the highest possible health bar even on a short, wide field.
   const bar=round(foot(0)[1])-unitSize('robin')-6
   $('field').style.setProperty('--sky-room',Math.max(1,bar-56)+'px')
   $('field').style.setProperty('--bubble-scale',min(1,(bar-56)/64))
  },
  receive(r,message){
   if(room!==r||!r.game||typeof message!=='string')return
   other.play(rows.findIndex(name=>message==='react:'+r.game+':'+name))
  }
 }
})()
