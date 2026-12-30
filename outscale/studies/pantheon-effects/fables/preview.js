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
const state={id:'earhart',phase:'summon',trial:'',time:302,home:3,day:false,undo:false,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches}
const pick=new URLSearchParams(location.search).get('fighter')
if(Object.hasOwn(actors,pick))state.id=pick
if(new URLSearchParams(location.search).get('phase')==='cast'){
  state.phase='cast'
  state.trial=actors[state.id].trials[0][0]
}
let poster=true
const groups={Common:[],Rare:[]}
for(const [id,a] of Object.entries(actors))groups[a.tier].push(id)
const pos={earhart:31,mowgli:32,witch:26,arthur:22,tinker:27}
const short={earhart:'Earhart',hannibal:'Hannibal',leonardo:'Leonardo',lupin:'Lupin',mummy:'Mummy',pigs:'Little Pig',piper:'Piper',puss:'Puss',sandman:'Sandman',tinker:'Tinker Bell',toothfairy:'Tooth Fairy',wolf:'Wolf',arthur:'Arthur',baba:'Baba Yaga',peter:'Peter Pan',snowqueen:'Snow Queen',witch:'Witch'}
const pages=Object.values(groups).flatMap(g=>g.length===13?[g.slice(0,4),g.slice(4,7),g.slice(7,10),g.slice(10)]:[g.slice(0,3),g.slice(3,6),g.slice(6)])
const current=()=>pages.findIndex(p=>p.includes(state.id))
const inTier=tier=>pages.filter(page=>actors[page[0]].tier===tier)
const remembered={Common:'earhart',Rare:'achilles'}
function change(id){
  state.id=id
  start('summon','')
}
$('#prev').onclick=()=>change(pages[(current()+pages.length-1)%pages.length][0])
$('#next').onclick=()=>change(pages[(current()+1)%pages.length][0])
for(const b of all('[data-tier]'))b.onclick=()=>{
  const tier=b.dataset.tier,g=inTier(tier),n=g.indexOf(pages[current()])
  change(n<0?remembered[tier]:g[(n+1)%g.length][0])
}
state.time=length(state)*(state.phase==='cast'?.52:.46)
const render=await createScene($('#field'))
let running=false,rate=1,handle,last=0,visible=true,previous=''
if(state.reduced)state.time=length(state)
for(const [id,{name,tier}] of Object.entries(actors)){
  const b=document.createElement('button')
  b.className='hero '+id
  b.dataset.id=id
  b.dataset.group=tier
  b.style.setProperty('--art','url(assets/scene-'+id+'.webp)')
  b.style.setProperty('--pos',(pos[id]||31)+'%')
  b.innerHTML='<strong>'+(short[id]||name)+'</strong>'
  b.ariaLabel=name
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
  const tier=actors[id].tier
  remembered[tier]=id
  for(const b of all('[data-tier]')){
    const k=b.dataset.tier,g=inTier(k),n=g.length
    b.ariaPressed=k===tier
    b.textContent=k+(n>1?' '+(1+g.findIndex(p=>p.includes(remembered[k])))+'/'+n:'')
  }
  $('.roster').classList.toggle('three',pages[current()].length===3)
  for(const b of all('.hero')){
    b.hidden=!pages[current()].includes(b.dataset.id)
    b.ariaPressed=b.dataset.id===id
  }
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
    title=undo?'Placement undone':actors[id].name+' · '+square(homeSquare(state))+' · '+(length(state)/1000).toFixed(2)+'s'
    note=undo?'Choose a home square to place the fighter again.':actors[id].rule
    for(let j=0;j<7;j++){
      const p=foot(day,0,j)
      const b=button('',()=>place(j))
      b.ariaLabel='Summon at A'+(j+1)
      b.style.left=(p.x-24)/4.2+'%'
      b.style.top=(p.y-34)/4.68+'%'
      $('#targets').append(b)
    }
  }else{
    const {title:signature,trials}=actors[id]
    title=signature
    note=trials.find(([k])=>k===trial)[2]
    for(const [k,label] of trials)$('#trials').append(button(label,()=>start('cast',k),k===trial))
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
    if($('#repeat').checked)state.time=0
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
$('#skill').onclick=()=>start('cast',actors[state.id].trials[0][0])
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
