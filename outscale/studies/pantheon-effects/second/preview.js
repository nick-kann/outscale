import {actors,length,square,homeSquare} from './events.js'
import {foot} from './field.js'
import {createScene} from './scene.js'
import {min,R,stamp} from './pixels.js'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
function icon(canvas,rows,colors={}){
  canvas.width=rows[0].length
  canvas.height=rows.length
  stamp(canvas.getContext('2d'),{g:'#efb75e',w:'#ffe7a7',b:'#352038',r:'#d06639',a:'#a5dadc',...colors},rows,0,0)
}
icon($('#helm'),[
'.......gggwggg.......','.....gwwgggggrrg.....','....gwg.bbbbb..rg....','...gg..gwwwggg..r....','..gg.gwwwgggggr......','..g.gwwggggggggr.....','..r.gwgggggggggg.....','....gggggrrgggggr....','....ggbbbbrggbbbr....','....gg..bbggg..b.....','....ggg...ggg..gr....','....gggg..ggg..gr....','....ggwg..ggg..gr....','....ggwg...g...gr....','.....ggg.......g.....','......gg.............','.......g.............'])
icon($('#mountains'),['..........g.....','.........ggg....','....a...ggggg...','...aaa.gggwggg..','..aaaaagwgggggg.','.aaaaaaggggggggg','aaaaaaaaaggggggg','aaaaaaaaaagggggg','................','gggggggggggggggg'])
const state={id:'wukong',phase:'summon',trial:'',time:795,home:3,day:false,undo:false,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches}
let poster=new URLSearchParams(location.search).get('review')==='monkey-army'||document.body.dataset.review==='monkey-army'
if(poster)Object.assign(state,{phase:'cast',trial:'full',time:898})
const trials={
  medusa:[['clear','Clear'],['guard','Guard'],['mirror','Mutual'],['cover','Cover']],
  thor:[['move','Sidestep'],['hold','Stay'],['fallen','Thor falls']],
  tesla:[['enter','Enemy'],['ally','Ally'],['blocked','Blocked'],['empty','Unused']],
  wukong:[['full','All three'],['clones','Clones'],['flank','One flank'],['cover','Cover']]
}
const details={
  medusa:{clear:'Athena turns to stone, loses her order and blocks the lane. She takes no damage.',guard:'Hercules intercepts the gaze on D4. Athena stays free behind him.',mirror:'The two Medusas meet each other’s gaze. Both turn to stone at the same time.',cover:'Cover on D4 breaks sight. Athena is safe and Petrification has no legal target.'},
  thor:{move:'Thor steps to C3. Mjölnir returns through F4, E4 and D3 for 2 damage each.',hold:'Thor stays on C4. Mjölnir hits Athena and Hercules again on its return.',fallen:'Thor falls before the return. Mjölnir disappears without a second hit.'},
  tesla:{enter:'Hercules enters D4. The trap deals 2 damage before scoring, then clears.',blocked:'Both sides try to enter D4. Neither moves. The unused trap expires.',ally:'Zeus steps onto D4 safely. An ally cannot trigger the trap.',empty:'No enemy enters D4. The trap expires at round end.'},
  wukong:{full:'Two clones hit the rear fighters for 2 each. The staff hits Hercules for 3.',clones:'Only the two clones strike. Each hits the rearmost enemy in its lane for 2.',flank:'One clone hits the upper lane for 2. The staff hits for 3. The lower lane is empty.',cover:'Cover blocks the staff. Both clones can still reach their separate lanes.'}
}
const pos={wukong:57,medusa:41,tesla:16,thor:11}
const render=await createScene($('#field'))
let running=false,rate=1,handle,last=0,visible=true,previous=''
if(state.reduced)state.time=length(state)
for(const [id,{name,tier}] of Object.entries(actors)){
  const b=document.createElement('button')
  b.className='hero '+id
  b.dataset.id=id
  b.style.setProperty('--art','url('+({medusa:'assets/scene-medusa.webp',thor:'assets/scene-thor.webp',tesla:'assets/action-tesla.webp',wukong:'assets/scene-wukong.webp'})[id]+')')
  b.style.setProperty('--pos',pos[id]+'%')
  b.innerHTML='<small>'+tier+'</small><strong>'+name+'</strong>'
  b.title='Summon '+name
  b.onclick=()=>{state.id=id;start('summon','')}
  $('.roster').append(b)
}
function button(label,fn,selected=false){
  const b=document.createElement('button')
  b.textContent=label
  b.onclick=fn
  b.ariaPressed=selected
  return b
}
function controls(){
  const {id,phase,trial,home,undo,day}=state
  const end=state.time>=length(state),placing=phase==='summon'
  $('#play').ariaLabel=running?'Pause':'Play'
  $('#play path').setAttribute('d',running?'M5 4h5v16H5zM15 4h5v16h-5z':'M6 3l14 9-14 9z')
  const key=[id,phase,trial,home,undo,day,end].join('|')
  if(previous===key)return
  previous=key
  for(const b of all('.hero'))b.ariaPressed=b.dataset.id===id
  $('#skill span').textContent=actors[id].title
  $('#summon').ariaPressed=placing
  $('#skill').ariaPressed=!placing
  $('#place').hidden=!placing
  $('#trials').hidden=placing
  $('#targets').replaceChildren()
  $('#trials').replaceChildren()
  $('#home').value=home
  $('#undo').textContent=undo?'Restore':'Undo'
  let title,note
  if(placing){
    title=undo?'Placement undone':actors[id].tier+' summon · '+square(homeSquare(state))
    note=undo?'Choose a home square to place the fighter again.':'Tap a square on the left edge to summon '+actors[id].name+' there.'
    for(let j=0;j<7;j++){
      const p=foot(day,0,j)
      const b=button('',()=>place(j))
      b.ariaLabel='Summon at A'+(j+1)
      b.style.left=(p.x-24)/4.2+'%'
      b.style.top=(p.y-34)/4.68+'%'
      $('#targets').append(b)
    }
  }else{
    const delayed=id==='thor'||id==='tesla'
    title=actors[id].title
    note=details[id][trial]
    if(delayed&&phase==='cast'){
      title=end?'Next round · Planning':actors[id].title
      note=id==='thor'?'Mjölnir rests on F4. Choose Thor’s next move to see the return path.':'D4 is marked. Choose who steps onto it next round.'
    }
    if(phase==='next')title=id==='thor'?'Mjölnir · '+(trial==='fallen'?'Canceled':'Return'):'Static Trap · Round end'
    if(phase==='thaw'){
      title='Round end'
      note='The stone breaks away. Orders are available again next round.'
    }
    for(const [k,label] of trials[id]){
      const current=k===trial&&(!delayed||phase==='next')
      const b=button(label,()=>start(delayed?'next':'cast',k),current)
      b.disabled=delayed&&phase==='cast'&&!end
      $('#trials').append(b)
    }
    if(id==='medusa'&&phase==='cast'&&trial!=='cover'){
      const b=button('Thaw',()=>start('thaw',trial))
      b.disabled=!end
      $('#trials').append(b)
    }
  }
  $('#phase').textContent=title
  $('#note').textContent=note
}
function draw(){
  render(state)
  const f=state.time/length(state)
  $('#seek').value=R(1000*f)
  $('#seek').style.setProperty('--progress',100*f+'%')
  $('#clock').textContent=(state.time/1000).toFixed(1)+'s'
  controls()
}
function stop(){
  clearTimeout(handle)
  running=false
}
function schedule(started=performance.now()){
  clearTimeout(handle)
  if(!running||!visible||document.hidden)return
  last=started
  handle=setTimeout(tick,Math.max(0,1000/24-(performance.now()-last)))
}
function tick(){
  const now=performance.now()
  const limit=length(state)
  state.time=min(limit,state.time+min(110,now-last)*rate)
  if(state.time>=limit){
    if($('#repeat').checked&&(state.phase!=='cast'||!actors[state.id].next))state.time=0
    else stop()
  }
  draw()
  schedule(now)
}
function start(phase=state.phase,trial=state.trial){
  stop()
  poster=false
  state.phase=phase
  state.trial=trial
  state.undo=false
  state.time=state.reduced?length(state):0
  running=!state.reduced
  draw()
  schedule()
}
function seek(f){
  stop()
  poster=false
  state.time=length(state)*(state.reduced?1:f)
  state.undo=false
  draw()
}
function play(){
  if(running){stop();draw()}
  else if(poster||state.time>=length(state)||state.undo)start()
  else{running=true;draw();schedule()}
}
function place(row){
  state.home=row
  start()
}
for(let i=0;i<7;i++)$('#home').add(new Option('A'+(i+1),i))
$('#home').onchange=e=>place(Number(e.target.value))
$('#undo').onclick=()=>{
  if(state.undo)start()
  else{stop();state.undo=true;state.time=0;draw()}
}
$('#seek').oninput=e=>seek(e.target.value/1000)
$('#skip').onclick=()=>seek(1)
$('#play').onclick=play
$('#replay').onclick=()=>start()
$('#skill').onclick=()=>start('cast',trials[state.id][0][0])
$('#summon').onclick=()=>start('summon')
for(const b of all('[data-rate]'))b.onclick=()=>{
  rate=Number(b.dataset.rate)
  for(const other of all('[data-rate]'))other.ariaPressed=b===other
}
$('#arena').onchange=e=>{
  state.day=!!e.target.selectedIndex
  $('#location').textContent=e.target.selectedOptions[0].textContent
  draw()
}
function settings(show){
  $('#menu').hidden=!show
  $('#options').ariaExpanded=show
}
$('#options').onclick=()=>settings($('#menu').hidden)
document.addEventListener('click',e=>{if(!e.target.closest('.settings'))settings(false)})
$('#reduce').checked=state.reduced
$('#reduce').onchange=e=>{state.reduced=e.target.checked;seek(1)}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')settings(false)
  if(e.target.closest('button,input,select')||e.ctrlKey||e.metaKey||e.altKey)return
  if(e.code==='Space'){e.preventDefault();play()}
  if(e.code==='KeyR')start()
})
document.addEventListener('visibilitychange',()=>schedule())
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe($('#field'))
draw()
