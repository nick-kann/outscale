import {createScene,loadFrames,skyState} from './scene.js'
import {duration} from './effects.js'
import {sample,arrivals} from './events.js'
import {stamp,min,R} from './pixels.js'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
function icon(canvas,rows,colors={}){
  canvas.width=rows[0].length
  canvas.height=rows.length
  stamp(canvas.getContext('2d'),{g:'#efb75e',w:'#ffe7a7',b:'#352038',r:'#d06639',a:'#a5dadc',...colors},rows,0,0)
}
icon($('#helm'),[
'.......gggwggg.......','.....gwwgggggrrg.....','....gwg.bbbbb..rg....','...gg..gwwwggg..r....','..gg.gwwwgggggr......','..g.gwwggggggggr.....','..r.gwgggggggggg.....','....gggggrrgggggr....','....ggbbbbrggbbbr....','....gg..bbggg..b.....','....ggg...ggg..gr....','....gggg..ggg..gr....','....ggwg..ggg..gr....','....ggwg...g...gr....','.....ggg.......g.....','......gg.............','.......g.............'])
icon($('#mountains'),['..........g.....','.........ggg....','....a...ggggg...','...aaa.gggwggg..','..aaaaagwgggggg.','.aaaaaaggggggggg','aaaaaaaaaggggggg','aaaaaaaaaagggggg','................','gggggggggggggggg'])
const icons=[
['....bbbbb...','...bwwwwgb..','..bwggwwwgb.','..bwwwwgggb.','..bbbbbbbbb.','..bwwbbwwbb.','..bggggggb..','...bwwwgggb.','..rggbwwggb.','.rrgggbbbbb.','rggbgggggbgg','gggbbgggbbgg'],
['...a...a....','..a....a..a.','...bbbbbb...','..baaaaabb..','.babbbaabb..','babbwwbabb.b','babbwwbabb.b','.baabbbaab..','..baaaabb...','a..bbbb..a..','...a...a....','..a..a......'],
['.....b......','....brb.....','....brb.....','.bb.brbb.bb.','.brbbrbbrb..','.brwbrbwrb..','b.brwrwrb.b.','brbbrwrbbrb.','brwrbwbrrrb.','.brrrwrrrb..','..bbbbbbb...','............'],
['.....b......','...bbrbb....','...brbrbrb..','...brbrbrbrb','...brbrbrbrb','bb.brgrgrgrb','brbbrgggggrb','.brgggwgggrb','..brgwwwwgrb','..brggwgggb.','...brggggrb.','....bbbbbb..']]
all('.choices canvas').forEach((c,i)=>icon(c,icons[i]))
const state={clip:'cast',time:duration.cast,holds:new Set(['athena','hercules']),trial:'shot',home:3,day:false,reduced:matchMedia('(prefers-reduced-motion:reduce)').matches,undone:false}
const render=createScene($('#field'),await loadFrames())
let finalCell=[3,2]
let running=false,rate=1,handle,last=0,visible=true,previous=''
const name=id=>({wukong:'Sun Wukong',zeus:'Zeus',athena:'Athena',blackbeard:'Blackbeard',hercules:'Hercules'}[id])
function targets(view,planning,placing){
  const buttons=[]
  const add=(col,row,title,fn)=>{
    const b=document.createElement('button')
    if(planning){b.style.height='16%';b.style.marginTop='-6.625%'}
    b.ariaLabel=title
    b.title=title
    b.style.left=(36+72*col)/5.76+'%'
    b.style.top=(166+54*row)/5.76+'%'
    b.onclick=fn
    buttons.push(b)
  }
  if(planning)for(const u of view.units.filter(u=>u.enemy)){
    const {id,expected,col,row}=u
    const index=buttons.length
    add(col,row,name(id)+' · '+expected+' damage · '+(expected===1?'Release Hold':'Hold'),()=>{
      if(state.holds.has(id))state.holds.delete(id)
      else state.holds.add(id)
      draw()
      $('#targets').children[index]?.focus({preventScroll:true})
    })
  }
  if(placing)for(let row=0;row<7;row++)add(0,row,'Summon on A'+(row+1),()=>place(row))
  $('#targets').replaceChildren(...buttons)
}
function update(view){
  const {clip,time:t,trial,undone,home}=state
  const end=t>=duration[clip],planning=clip==='cast'&&end,placing=arrivals.includes(clip)
  let title,note
  if(placing){
    title=undone?'Placement undone':'Summon · A'+(home+1)
    note=undone?'Tap a home square on the left to summon again.':'Tap a square on the blue edge to summon there.'
  }else if(clip==='vanish'){
    title='Opponent view · '+({reveal:'Vanish',attacks:'Attacks',movement:'Movement',roundEnd:'Reveal'})[view.event.phase]
    if(view.event.phase==='roundEnd'){
      const [x,y]=view.event.cell
      const cell='ABCDEFG'[x]+(y+1)
      note={shot:'The shot missed. Invisible Man reappears on '+cell+'.',area:'Area damage lands. He returns on '+cell+' with 2 hearts.',block:'Both moves failed. Invisible Man reappears on D4.'}[trial]
    }else note='Invisible Man vanishes on D4. His step stays hidden until round end.'
  }else if(clip==='cancel'){
    title='Heavenly Palm · Canceled'
    note='Buddha fell. The strike is canceled even if he returns.'
  }else if(clip==='resolve'){
    title=view.contact?'Round 8 · Impact':'Round 8 · Movement'
    note=view.contact?'All five enemies were hit. Hold reduces damage to 1.':'The stone hand lands after movement and other delayed hits.'
  }else{
    title=planning?'Round 8 · Planning':'Round 7 · Heavenly Palm'
    note=planning?'Tap a red fighter to toggle Hold and reduce damage from 3 to 1.':'The shadow marks the whole field. The stone hand lands next round.'
  }
  const key=[title,note,running,clip,end,t===0,home,trial,...state.holds].join('|')
  if(previous===key)return
  previous=key
  $('#phase').textContent=title
  $('#note').textContent=note
  $('#actions').hidden=placing||clip==='vanish'
  $('#place').hidden=!placing
  $('#trials').hidden=clip!=='vanish'
  $('#advance').disabled=clip==='cast'&&!end
  $('#advance').firstChild.textContent=clip==='cast'?'Resolve round ':'Cast again '
  $('#kill').disabled=clip==='cancel'||view.contact||clip==='cast'&&t===0
  $('#home').value=home
  $('#undo').textContent=undone?'Restore':'Undo'
  for(const b of all('[data-effect]'))b.ariaPressed=b.dataset.effect===(['resolve','cancel'].includes(clip)?'cast':clip)
  for(const b of all('[data-trial]'))b.ariaPressed=b.dataset.trial===trial
  $('#play').ariaLabel=running?'Pause':'Play'
  $('#play path').setAttribute('d',running?'M5 4h5v16H5zM15 4h5v16h-5z':'M6 3l14 9-14 9z')
  targets(view,planning,placing)
}
function draw(){
  const view=sample(state,finalCell)
  if(state.undone)view.units=view.units.filter(u=>!u.summon)
  render(state,view)
  const f=state.time/duration[state.clip]
  $('#seek').value=R(1000*f)
  $('#seek').style.setProperty('--progress',100*f+'%')
  $('#clock').textContent=(state.time/1000).toFixed(1)+'s'
  update(view)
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
  const limit=duration[state.clip]
  state.time=min(limit,state.time+min(110,now-last)*rate)
  if(state.time>=limit){
    if($('#repeat').checked&&state.clip!=='cast')state.time=0
    else stop()
  }
  draw()
  schedule(now)
}
function start(clip=state.clip){
  stop()
  if(clip==='cancel'&&state.clip!=='cancel')state.interrupted=skyState(state.clip,state.time)
  state.clip=clip
  state.undone=false
  state.time=state.reduced?duration[clip]:0
  running=!state.reduced
  draw()
  schedule()
}
function seek(f){
  stop()
  state.time=duration[state.clip]*(state.reduced?1:f)
  state.undone=false
  draw()
}
function play(){
  if(running){stop();draw()}
  else if(state.time>=duration[state.clip]||state.undone)start()
  else{running=true;draw();schedule()}
}
function place(row){
  state.home=row
  start()
}
for(let i=0;i<7;i++)$('#home').add(new Option('A'+(i+1),i))
$('#home').onchange=e=>place(Number(e.target.value))
$('#undo').onclick=()=>{
  if(state.undone)start()
  else{stop();state.undone=true;state.time=0;draw()}
}
$('#seek').oninput=e=>seek(e.target.value/1000)
$('#skip').onclick=()=>seek(1)
$('#play').onclick=play
$('#replay').onclick=()=>start()
$('#advance').onclick=()=>start(state.clip==='cast'?'resolve':'cast')
$('#kill').onclick=()=>start('cancel')
function vanish(trial){
  state.trial=trial
  // Simulated referee. Only the roundEnd payload in sample can use this.
  finalCell=[[3,2],[2,3],[4,3],[3,4]][Math.floor(Math.random()*4)]
  start('vanish')
}
for(const b of all('[data-trial]'))b.onclick=()=>vanish(b.dataset.trial)
for(const b of all('[data-effect]'))b.onclick=()=>b.dataset.effect==='vanish'?vanish(state.trial):start(b.dataset.effect)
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
