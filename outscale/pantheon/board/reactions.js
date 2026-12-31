// Live, cosmetic events only. Each seat can play one clip at a time.
const reactions=(()=>{
 const {rows,ms}=REACTION_ATLAS
 const labels=['Angry','Crying','Laughing','Shocked']
 const still=[3,5,5,8]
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
   const icon=document.createElement('i')
   icon.setAttribute('role','img')
   icon.setAttribute('aria-label',(foe?'Opponent':'You')+' · '+labels[row])
   slot.append(icon)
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
 for(const [row,name] of rows.entries()){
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
  receive(r,message){
   if(room!==r||!r.game||typeof message!=='string')return
   other.play(rows.findIndex(name=>message==='react:'+r.game+':'+name))
  }
 }
})()
