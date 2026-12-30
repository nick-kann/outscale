const {min,R,stamp}=await import(myth?"mythics/pixels":"ascend/pixels")
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
function icon(canvas,rows,colors={}){
  canvas.width=rows[0].length
  canvas.height=rows.length
  stamp(canvas.getContext('2d'),{g:'#efb75e',w:'#ffe7a7',b:'#352038',r:'#d06639',a:'#a5dadc',...colors},rows,0,0)
}
icon($('#helm'),[
'.......gggwggg.......','.....gwwgggggrrg.....','....gwg.bbbbb..rg....','...gg..gwwwggg..r....','..gg.gwwwgggggr......','..g.gwwggggggggr.....','..r.gwgggggggggg.....','....gggggrrgggggr....','....ggbbbbrggbbbr....','....gg..bbggg..b.....','....ggg...ggg..gr....','....gggg..ggg..gr....','....ggwg..ggg..gr....','....ggwg...g...gr....','.....ggg.......g.....','......gg.............','.......g.............'])
icon($('#mountains'),['..........g.....','.........ggg....','....a...ggggg...','...aaa.gggwggg..','..aaaaagwgggggg.','.aaaaaaggggggggg','aaaaaaaaaggggggg','aaaaaaaaaagggggg','................','gggggggggggggggg'])
const label={reaper:'Grim Reaper',wukong:'Sun Wukong',michael:'Archangel Michael',santa:'Santa Claus'}
const name=id=>label[id]||id[0].toUpperCase()+id.slice(1)
const short={michael:'Michael',santa:'Santa',wukong:'Wukong',reaper:'Reaper'}
const summon=Object.keys(cards).filter(id=>id!=='heimdall')
const {skills,descriptions}=myth?{skills:{}}:await import('ascend/events')
const cast=Object.keys(skills)
const lists={summon,cast},params=new URLSearchParams(location.search)
const phase=!myth&&params.get('phase')==='cast'?'cast':'summon'
const initial=lists[phase].includes(params.get('fighter'))?params.get('fighter'):lists[phase][0]
const state={id:initial,phase,time:0,trial:0,home:3,day:false,undo:false,crowd:true,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches}
const firstTrial=phase==='cast'&&params.get('trial')===skills[initial].trials[1][0].toLowerCase()?1:0
const remembered={summon:summon[0],cast:cast[0]}
const storageKey=extended?'pantheon.summon-notes.v2':'pantheon.summon-notes.v1'
let drafts={}
try{drafts=JSON.parse(localStorage.getItem(storageKey))||{}}catch{}
const submitted=id=>typeof drafts[id]==='string'&&drafts[id].trim().length>0
function updateNotes(){
  let count=0
  for(const b of all('.hero')){
    const written=submitted(b.dataset.id)
    b.classList.toggle('written',written)
    if(written)count++
  }
  $('#saved').textContent=count+' of 6 noted'
}
$('#draft').oninput=e=>{
  drafts[state.id]=e.target.value
  updateNotes()
  try{localStorage.setItem(storageKey,JSON.stringify(drafts))}
  catch{$('#saved').textContent='This session only'}
}
const duration={zeus:2800,odin:2900,ra:2860,reaper:3100,wukong:2800,buddha:2950}
const length=s=>extended?duration[s.id]:myth?s.id==='buddha'?2400:1660:s.phase==='summon'?1160:skills[s.id].trials[s.trial][1]
const summary=()=>[extended?'Pantheon · Extended Mythic summons':'Pantheon · Mythic summons',...summon.map(id=>name(id)+' ('+(length({id})/1000).toFixed(2)+'s)\n'+(submitted(id)?drafts[id].trim():'—'))].join('\n\n')
function review(hint='Close to edit a fighter’s notes.'){
  $('#allNotes').value=summary()
  $('#hint').textContent=hint
  if(!$('#summary').open)$('#summary').showModal()
}
async function copy(){
  const text=summary()
  try{
    await navigator.clipboard.writeText(text)
    $('#hint').textContent=$('#saved').textContent='All notes copied'
  }catch{
    review('Select and copy the text below if automatic copying is unavailable.')
    $('#allNotes').focus()
    $('#allNotes').select()
    try{if(document.execCommand('copy'))$('#hint').textContent='All notes copied'}catch{}
  }
}
$('#copy').onclick=$('#copyAgain').onclick=copy
$('#review').onclick=()=>review()
document.body.classList.toggle('myth',myth)
$('#notes').hidden=!myth
$('.tiers').hidden=myth
const canvas=$('#field'),ctx=canvas.getContext('2d',{alpha:false}),cache=new Map()
let running=false,rate=1,handle,last=0,visible=true,poster=true,token=0,scene=null,prior=''
async function loadScene(d){
  if(!cache.has(d))cache.set(d,(async()=>{
    const api=await import(d+'/scene'),c=document.createElement('canvas'),lotus=d==='lotus'
    c.width=lotus?576:420;c.height=lotus?576:468
    if(lotus){
      const render=api.createScene(c,await api.loadFrames())
      const {sample}=await import('lotus/events'),{tile}=await import('lotus/arena')
      return {c,foot:(_,x,y)=>tile(x,y),render:s=>{
        const opts={...s,clip:'lotus',holds:new Set()},view=sample(opts)
        if(s.undo)view.units=view.units.filter(u=>!u.summon)
        return render(opts,view)
      }}
    }
    const {foot}=await import(d+'/field')
    return {c,foot,render:await api.createScene(c)}
  })())
  return cache.get(d)
}
const pageSize=mode=>myth?6:mode==='summon'?4:3
function page(id,mode){return Math.floor(lists[mode].indexOf(id)/pageSize(mode))}
function turn(n){
  const {phase,id}=state,ls=lists[phase],size=pageSize(phase)
  choose(ls[(page(id,phase)*size+n*size+ls.length)%ls.length],phase)
}
$('#prev').onclick=()=>turn(-1)
$('#next').onclick=()=>turn(1)
for(const mode of ['summon','cast'])$('#'+mode).onclick=()=>{
  if(mode===state.phase)return turn(1)
  choose(lists[mode].includes(state.id)?state.id:remembered[mode],mode)
}
for(const id in cards){
  const b=document.createElement('button')
  b.dataset.id=id;b.className='hero '+id;b.ariaLabel=name(id);b.title=name(id)
  b.style.setProperty('--art','url('+art[cards[id]]+')')
  b.style.setProperty('--pos','31%')
  const strong=document.createElement('strong')
  strong.textContent=short[id]||name(id)
  b.append(strong)
  b.onclick=()=>choose(id,state.phase)
  $('.roster').append(b)
}
function controls(){
  const {id,phase,trial,day,undo,home}=state
  $('#play').ariaLabel=running?'Pause':'Play'
  $('#play path').setAttribute('d',running?'M5 4h5v16H5zM15 4h5v16H5z':'M6 3l14 9-14 9z')
  const key=[id,phase,trial,day,undo,home,state.crowd].join()
  if(prior===key)return
  prior=key
  const placing=phase==='summon'
  for(const mode of ['summon','cast']){
    if(myth)break
    const b=$('#'+mode)
    b.ariaPressed=phase===mode
    b.textContent=(mode==='cast'?'Abilities':'Summons')+' '+(page(remembered[mode],mode)+1)+'/'+(lists[mode].length/pageSize(mode))
  }
  $('.roster').classList.toggle('three',!placing)
  for(const b of all('.hero')){
    b.hidden=page(b.dataset.id,phase)!==page(id,phase)
    b.ariaPressed=b.dataset.id===id
  }
  $('#crowdLabel').hidden=placing
  $('#place').hidden=!placing;$('#trials').hidden=placing
  $('#targets').replaceChildren();$('#trials').replaceChildren()
  $('#home').value=home
  $('#undo').textContent=undo?'Restore':'Undo'
  if(placing){
    $('#phase').textContent=undo?'Placement undone':name(id)+' · '+(length(state)/1000).toFixed(2)+'s'
    if(!myth)$('#note').textContent=undo?'Choose a home square to restore the summon.':descriptions[id]
    for(let j=0;j<7;j++){
      const p=scene.foot(day,0,j),b=document.createElement('button')
      b.ariaLabel='Summon at A'+(j+1)
      b.style.left=(p.x*100/canvas.width-6)+'%'
      b.style.top=(p.y*100/canvas.height-7.5)+'%'
      b.onclick=()=>place(j)
      $('#targets').append(b)
    }
  }else{
    const {title,trials}=skills[id]
    $('#phase').textContent=title
    $('#note').textContent=trials[trial][2]
    for(const [j,[label]] of trials.entries()){
      const b=document.createElement('button')
      b.textContent=label;b.ariaPressed=j===trial
      b.onclick=()=>{state.trial=j;start()}
      $('#trials').append(b)
    }
  }
}
function draw(){
  if(!scene)return
  if(!extended)scene.render(state)
  else{
    const reel=state.time/length(state),id=state.id
    const cut={zeus:[.44,.398],odin:[.45,.364],ra:[.43,.366],wukong:[.30,0],buddha:[.45,.405],reaper:[.52,.445]}
    const [p,q]=cut[id]
    const f=reel<=p?reel*q/p:q+(reel-p)*(1-q)/(1-p)
    scene.render({...state,reel,time:(id==='buddha'?2400:1660)*(reel===1?1:min(f,1))})
  }
  ctx.drawImage(scene.c,0,0)
  const f=state.time/length(state)
  $('#seek').value=R(1000*f)
  $('#seek').style.setProperty('--progress',100*f+'%')
  $('#clock').value=(state.time/1000).toFixed(1)+'s'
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
async function choose(id,mode,playNow=true){
  const i=++token
  stop();scene=null;poster=true
  Object.assign(state,{id,phase:mode,trial:playNow?0:firstTrial,undo:false})
  remembered[mode]=id
  if(myth){
    $('#caption').textContent=(short[id]||name(id))+' notes'
    $('#draft').value=drafts[id]||''
    updateNotes()
  }
  $('#loading').hidden=false
  const source=myth?(id==='buddha'?'lotus':id==='wukong'?'second':'mythics'):'ascend'
  const next=await loadScene(source)
  if(i!==token)return
  scene=next
  if(canvas.width!==scene.c.width){canvas.width=scene.c.width;canvas.height=scene.c.height}
  canvas.classList.toggle('lotus',source==='lotus')
  $('#loading').hidden=true
  if(playNow)start()
  else{
    state.time=state.reduced?length(state):firstTrial&&phase==='cast'&&id==='hercules'?940:length(state)*((extended?{zeus:.299,odin:.48,ra:.503,wukong:.552,reaper:.427,buddha:.52}:{loki:.35,hermes:.42,santa:.415,ares:.465,zeus:.431,wukong:.62,odin:.42,reaper:.5,buddha:.53})[id]||.535)
    draw()
  }
}
function start(){
  if(!scene)return
  stop();poster=false
  state.undo=false
  state.time=state.reduced?length(state):0
  running=!state.reduced
  draw();schedule()
}
function seek(f){
  stop();poster=false;state.undo=false
  state.time=length(state)*(state.reduced?1:f)
  draw()
}
function play(){
  if(!scene)return
  if(running){stop();draw()}
  else if(poster||state.time>=length(state)||state.undo)start()
  else{running=true;draw();schedule()}
}
function place(j){state.home=j;start()}
$('#crowd').onchange=e=>{state.crowd=e.target.checked;draw()}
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
  if(e.target.closest('button,input,select,textarea,dialog')||e.ctrlKey||e.metaKey||e.altKey)return
  if(e.code==='Space'){e.preventDefault();play()}
  if(e.code==='KeyR')start()
})
document.addEventListener('visibilitychange',()=>schedule())
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe($('#field'))
await choose(initial,phase,false)
