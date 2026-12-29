import {icon,stateIcon} from './icons.js'
import {sample,draw} from './player.js'

const $=id=>document.getElementById(id)
const find=selector=>document.querySelector(selector)
const press=(node,value)=>node.setAttribute('aria-pressed',value)
const timeline=$('timeline')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const stage=find('.stage'),board=$('board'),hero=$('hero')
const images={},units=[]
let atlas, fighter='robin', state='idle', group=false, all=false, mirror=false
let zoom, maxZoom, speed=1, playing=!reduced.matches, loop=true
let elapsed=0, origin=performance.now(), timer
const clip=()=>atlas.fighters[fighter][state]

function paint(node,id,frame,facing){
  const key=id+frame+facing
  if(node.dataset.frame===key)return
  const ctx=node.getContext('2d')
  ctx.clearRect(0,0,node.width,node.height)
  draw(ctx,images[id],atlas,frame,...atlas.anchor,facing)
  node.dataset.frame=key
}

function tick(){
  clearTimeout(timer)
  if(document.hidden)return
  const now=performance.now()
  if(playing)elapsed+=(now-origin)*speed
  origin=now
  const current=sample(clip(),elapsed,loop)
  let wait=current.remaining
  if(wait===Infinity)toggle(false)
  if(!group || !matchMedia('(max-width:790px)').matches)
    paint(hero,fighter,current.frame,mirror)
  if(group)units.forEach(({canvas,id,phase,rate,enemy},i)=>{
    const lead=i===0
    const name=lead?fighter:id
    const active=lead || all
    const action=active?state:'idle'
    const anim=atlas.fighters[name][action]
    const stagger=['idle','wounded','walk'].includes(action) && !lead && (!active || loop)
    const factor=stagger?rate:1
    const pose=lead?current:sample(anim,elapsed*factor+(stagger?phase:0),!active||loop)
    paint(canvas,name,pose.frame,enemy!==mirror)
    // Coalesce background fighters on shared deadlines. The lead and one-shot
    // actions keep their precise timings, including the short arrow release.
    let due=pose.remaining/factor
    if(stagger){
      const quantum=action==='walk'?32:50
      due=Math.ceil((elapsed+due)/quantum)*quantum-elapsed
    }
    wait=Math.min(wait,due)
  })
  if(timeline.dataset.index!==String(current.index) || timeline.max!==String(clip().sequence.length-1) || !$('frame').value){
    timeline.max=clip().sequence.length-1
    timeline.dataset.index=current.index
    timeline.value=current.index
    timeline.style.setProperty('--progress',100*current.index/timeline.max+'%')
    const pad=n=>String(n).padStart(2,'0')
    $('frame').value=pad(current.index+1)+' / '+pad(+timeline.max+1)
  }
  // Sleep through held frames. No animation loop while paused or hidden.
  if(playing)timer=setTimeout(tick,Math.max(8,Math.ceil(wait/speed)))
}

function toggle(on){
  playing=on
  origin=performance.now()
  icon($('play'),playing?'pause':'play',playing?'Pause':'Play')
}
function seek(i){
  toggle(false)
  const keys=clip().sequence
  elapsed=keys.slice(0,(i+keys.length)%keys.length).reduce((t,[,ms])=>t+ms,0)
  tick()
}
function choose(id,action){
  fighter=id
  state=action
  for(const node of document.querySelectorAll('.cast button,.actions button'))
    press(node,node.id===fighter || node.id===state)
  hero.setAttribute('aria-label',$(id).textContent+' · '+$(state).textContent)
  units[0].button.setAttribute('aria-label',$(id).textContent+' selected')
  elapsed=0
  origin=performance.now()
  if(playing)tick()
  else seek(clip().still)
}
function scale(value){
  zoom=Math.min(maxZoom,Math.max(1,value))
  $('scale').value=zoom+'×'
  $('plus').disabled=zoom===maxZoom
  $('minus').disabled=zoom===1
  // Reserve room for the spear raised above the 72 px neutral cell.
  stage.style.setProperty('--ground',Math.min(Math.round(stage.clientHeight*.15),stage.clientHeight-84*zoom-7)+'px')
  hero.style.width=atlas.width*zoom+'px'
  stage.style.setProperty('--shadow',54*zoom+'px')
}
function layout(){
  if(group){
    // The redesign has seven columns. Cap the desktop sample at a 390px phone.
    const cell=Math.floor(Math.min(364,find('.display').clientWidth-12)/7)
    const width=Math.floor(cell*8/9)
    board.style.width=board.style.height=cell*7+'px'
    $('size').textContent=cell+' px tile · '+width+' × '+cell+' px sprite'
    for(const unit of units)unit.canvas.style.width=atlas.width*width/64+'px'
  }
  if(stage.clientHeight){
    const preferred=zoom===maxZoom || !zoom
    maxZoom=Math.max(1,Math.floor(Math.min((stage.clientHeight*.88-7)/84,stage.clientWidth/95)))
    scale(preferred?maxZoom:zoom)
  }
  tick()
}
function view(on){
  group=on
  press($('battle'),on)
  press($('studio'),!on)
  find('.field').hidden=!on
  find('.display').classList.toggle('group',on)
  layout()
}
function formation(){
  const positions=[
    [2,3,'robin'],[0,1,'robin'],[1,2,'leonidas'],[1,5,'mulan'],[0,4,'leonidas'],
    [4,3,'leonidas'],[5,1,'mulan'],[6,2,'robin'],[5,4,'mulan'],[6,5,'robin']
  ]
  positions.forEach(([col,row,id],i)=>{
    const button=document.createElement('button')
    const canvas=hero.cloneNode()
    canvas.removeAttribute('id')
    canvas.removeAttribute('aria-label')
    canvas.setAttribute('aria-hidden','true')
    button.className='unit'+(i?'':' selected')
    button.setAttribute('aria-label','Select '+$(id).textContent)
    button.style.cssText='width:14.285714%;height:14.285714%;left:'+col/7*100+'%;top:'+row/7*100+'%'
    button.append(canvas)
    board.append(button)
    const unit={id,button,canvas,enemy:i>=5,phase:i*971,rate:.9+(i*37%21)/100}
    units.push(unit)
    button.onclick=()=>{
      if(unit===units[0])return
      const lead=units[0]
      lead.id=fighter
      lead.button.classList.remove('selected')
      lead.button.setAttribute('aria-label','Select '+$(fighter).textContent)
      const index=units.indexOf(unit)
      units[index]=lead
      units[0]=unit
      unit.button.classList.add('selected')
      choose(unit.id,state)
    }
  })
}
async function init(){
  atlas=await (await fetch('art/motion.json')).json()
  document.querySelectorAll('[data-icon]').forEach(button=>icon(button,button.dataset.icon))
  await Promise.all(Object.keys(atlas.fighters).map(async id=>{
    const img=images[id]=new Image()
    img.src='art/'+id+'.png'
    await img.decode()
    const ctx=$(id).querySelector('canvas').getContext('2d')
    const [x,y]={robin:[6,11],leonidas:[14,10],mulan:[8,5]}[id]
    ctx.drawImage(img,24+x,24+y,42,32,0,0,42,32)
    $(id).onclick=()=>choose(id,state)
  }))
  formation()
  document.querySelectorAll('.actions button').forEach(button=>{
    stateIcon(button)
    button.onclick=()=>choose(fighter,button.id)
  })
  $('studio').onclick=()=>view(false)
  $('battle').onclick=()=>view(true)
  $('plus').onclick=()=>scale(zoom+1)
  $('minus').onclick=()=>scale(zoom-1)
  $('mirror').onclick=()=>{press($('mirror'),mirror=!mirror);tick()}
  $('plain').onclick=()=>press($('plain'),stage.classList.toggle('clean'))
  $('all').onclick=()=>{press($('all'),all=!all);tick()}
  $('loop').onclick=()=>{press($('loop'),loop=!loop);elapsed=0;origin=performance.now();tick()}
  $('speed').onchange=()=>{tick();speed=+$('speed').value;tick()}
  timeline.oninput=()=>seek(timeline.valueAsNumber)
  $('next').onclick=()=>seek(timeline.valueAsNumber+1)
  $('back').onclick=()=>seek(timeline.valueAsNumber-1)
  $('play').onclick=()=>{
    if(!playing && sample(clip(),elapsed,loop).remaining===Infinity)elapsed=0
    toggle(!playing)
    tick()
  }
  document.onvisibilitychange=()=>{origin=performance.now();tick()}
  reduced.onchange=()=>{if(reduced.matches)seek(clip().still)}
  document.onkeydown=e=>{
    if(e.target.matches('input,select') || e.altKey || e.ctrlKey || e.metaKey)return
    if(e.code==='Space' && !e.target.matches('button')){e.preventDefault();$('play').click()}
    if(e.key==='ArrowLeft')$('back').click()
    if(e.key==='ArrowRight')$('next').click()
  }
  window.addEventListener('resize',layout)
  toggle(playing)
  choose(fighter,state)
  layout()
}
init().catch(error=>{
  $('error').textContent='Could not load the animation sheets. Reload to try again.'
  console.error(error)
})
