import {stamp} from 'journeys/pixels'
const $=id=>document.getElementById(id)
const notes=[
  ['loki','medusa','odin','The two green snakes close around one tile. At match speed their shape is almost the same as Medusa’s coils.','Make the deception the entrance. Two false Lokis step out of opposing shadows, then fold into the real one as the shadows snap back.'],
  ['ares','genghis','zeus','Four standards take more space than Genghis Khan’s pair, but the action still reads as a banner rising behind a fighter.','Have a bronze shield wall lock together, then split under a single spear strike. Let the red standards whip in its wake.'],
  ['hermes','pegasus','wukong','The staff is easy to recognize. It holds the eye while the messenger himself travels less than half a tile.','Let wingbeats skim the home edge. A moving shadow gets there first, then a hard stop sends dust sliding past his sandals.'],
  ['athena','joan','ra','Athena is visible almost immediately. The thin olive leaves and shield shine blend into the sunlit stone on Laurel Falls.','Keep the olive wreath. Let two heavy branches grow out of the paving and meet above the shield. One bronze reflection crosses the neighboring slabs.'],
  ['apollo','werewolf','ra','The lyre disappears behind Apollo. What remains is a small sun suspended above him, close to the Werewolf’s moon.','Pluck the strings one by one. Let the final chord fan bands of dawn across the near stones, exposing Apollo in their reflection.'],
  ['poseidon','nemo','wukong','The crest carries Poseidon convincingly. When the foam collapses, it stays almost as close to his boots as Nemo’s splash.','Let the retreating water find the joints in the next two stones. Give the trident one last broken reflection.'],
  ['hades','musashi','reaper','The gates open cleanly, but the hot red iron and Hades’s cloak merge on Ashen Strand.','Send a strip of furnace light between the doors before he steps through. A long shadow should close with the chains.'],
  ['anubis','nemo','ra','The obelisks and disk are distinct. On Laurel Falls, their reach matches the brass porthole almost exactly.','Let the rising disk drag two long obelisk shadows across the sand. Reveal his ears against the disk before the sand falls away.'],
  ['michael','holmes','ra','The window frames Michael well. Its colored light is mostly hidden by his body, which makes the reveal look flat.','Cast individual panes onto nearby stone, then let a wing shadow interrupt them as he touches down.'],
  ['hercules','minotaur','zeus','The revised pillars give Hercules a clear feat of strength. The small scrape marks are hard to catch at phone size.','Keep the pillars and the quiet step through them. Give the bases a moment of resistance, then displace a narrow ridge of grit as they part.'],
  ['merlin','suntzu','odin','The pages and stars read as a single illustration when they appear together. The projection loses depth on bright stone.','Let the writing lift from the book, climb through the air one star at a time and cast an angular shadow across the next slab.'],
  ['santa','frost','wukong','The sleigh pass and landing tell a complete story. The dark reindeer disappears against Ashen Strand, and the snow stays under his boots.','Give the runners a moonlit edge and a traveling shadow. Push a low bank of snow ahead of his landing and let one parcel skid to a stop.'],
  ['thor','tesla','zeus','The hammer falls ahead of a single bolt. The stone splits directly beneath the strike and the home edge catches its light.','Keep the narrow strike. Zeus still owns the far skyline, the water and the light across both teams.'],
  ['genie','nemo','reaper','The lamp builds into a palace and an oversized apparition, then pulls the whole image back into one object. The reflected towers sell the scale.','Keep the revised reveal. This is the strongest example of a large illusion that belongs to one square.'],
  ['heimdall','frost','odin','The approach along the Bifröst, the gate and the color under his feet lead the eye to one landing. The far half of the arena stays quiet.','Keep the moving approach. It gives the entrance scale while leaving the full sky to Odin.']
]
const sets={
  second:'medusa tesla thor wukong', legends:'poseidon hades anubis athena',
  mythics:'zeus odin reaper ra', twelve:'joan werewolf minotaur pegasus hercules loki ares apollo',
  crossroads:'genghis suntzu musashi hermes genie michael santa', journeys:'frost holmes nemo merlin heimdall'
}
const source=Object.fromEntries(Object.entries(sets).flatMap(([d,list])=>list.split(' ').map(id=>[id,d])))
const groups=['Rethink the entrance','Strengthen the landing','Keep as a reference']
const names={genie:'The Genie',santa:'Santa Claus',michael:'Archangel Michael',genghis:'Genghis Khan',joan:'Joan of Arc',suntzu:'Sun Tzu',musashi:'Musashi',wukong:'Sun Wukong',frost:'Jack Frost',holmes:'Holmes',nemo:'Captain Nemo',reaper:'Grim Reaper',pegasus:'Pegasus'}
const title=id=>names[id]||id[0].toUpperCase()+id.slice(1)
const group=i=>i<5?0:i<12?1:2
const cap=1660,step=1000/24,small=matchMedia('(max-width: 759px)')
const reduce=$('reduce')
reduce.checked=matchMedia('(prefers-reduced-motion: reduce)').matches
stamp($('helm').getContext('2d'),{g:'#efb75e',w:'#ffe7a7',b:'#352038',r:'#d06639'},[
'.......gggwggg.......','.....gwwgggggrrg.....','....gwg.bbbbb..rg....','...gg..gwwwggg..r....','..gg.gwwwgggggr......','..g.gwwggggggggr.....','..r.gwgggggggggg.....','....gggggrrgggggr....','....ggbbbbrggbbbr....','....gg..bbggg..b.....','....ggg...ggg..gr....','....ggg...ggg..gr....','....ggwg..ggg..gr....','....ggwg..ggg..gr....','.....ggg.......g.....','......gg.............','.......g.............'],0,0)
for(let j=0;j<7;j++)$('home').add(new Option('A'+(j+1),j))
$('home').value=3
for(const [i,g] of groups.entries()){
  const list=document.createElement('optgroup')
  list.label=g
  notes.forEach(([id],n)=>{if(group(n)===i)list.append(new Option(title(id),n))})
  $('fighter').append(list)
}
// A study renders on demand into one offscreen board. Two panels may
// share its atlas, but each panel stops at its own end time.
const cache=new Map()
async function study(d){
  if(!cache.has(d))cache.set(d,(async()=>{
    const [{createScene},{actors},{foot}]=await Promise.all([import(d+'/scene'),import(d+'/events'),import(d+'/field')])
    const canvas=document.createElement('canvas')
    canvas.width=420;canvas.height=468
    return {canvas,actors,foot,render:await createScene(canvas)}
  })())
  return cache.get(d)
}
const panels=['Rare','Legendary','Mythic'].map((tier,j)=>{
  const board=document.createElement('article')
  const tab=document.createElement('button')
  tab.onclick=()=>focusBoard(j)
  board.innerHTML='<h3><b>'+tier+'</b><span></span><small></small></h3><canvas width="420" height="468"></canvas>'
  tab.innerHTML='<canvas width="116" height="94"></canvas><b>'+tier+'</b><span></span>'
  $('boards').append(board);$('tabs').append(tab)
  const ctx=board.querySelector('canvas').getContext('2d'),detail=tab.querySelector('canvas').getContext('2d')
  detail.imageSmoothingEnabled=false
  return {board,tab,ctx,detail}
})
function focusBoard(j){
  panels.forEach(({board,tab},k)=>{
    board.classList.toggle('focus',j===k)
    tab.ariaPressed=j===k
  })
}
function paint(){
  if(!ready)return
  const day=!!$('arena').selectedIndex,home=$('home').selectedIndex,reduced=reduce.checked
  for(const p of panels){
    const {id,src,ctx,detail,limit}=p
    const time=reduced?limit:Math.min(limit,Math.round(clock))
    const key=[time,day,home,reduced,small.matches].join('-')
    if(key===p.previous)continue
    p.previous=key
    src.render({id,phase:'summon',trial:'',time,day,home,reduced})
    ctx.drawImage(src.canvas,0,0)
    if(small.matches&&p===panels[2]&&!reduced&&time<limit){
      // The defining Mythic action starts above the field.
      detail.drawImage(src.canvas,0,0,420,300,0,0,116,94)
    }else if(small.matches){
      const {x,y}=src.foot(day,0,home)
      detail.drawImage(src.canvas,Math.max(0,x-47),y-81,116,94,0,0,116,94)
    }
  }
  $('seek').value=clock
  $('clock').value=(clock/1000).toFixed(2)+' s'
  $('play').textContent=playing?'Pause':'Play'
  for(const id of ['seek','play','replay','loop'])$(id).disabled=reduce.checked
}
let clock=500,rate=1,timer,then,playing=false,ready=false,poster=true,generation=0,visible=true
function pause(){
  clearTimeout(timer)
  playing=false
}
function schedule(start=performance.now()){
  clearTimeout(timer)
  if(!playing||!visible||document.hidden)return
  then=start
  timer=setTimeout(tick,Math.max(0,step-(performance.now()-start)))
}
function tick(){
  const now=performance.now()
  clock=Math.min(cap,clock+Math.min(110,now-then)*rate)
  if(clock===cap){
    if($('loop').checked)clock=0
    else pause()
  }
  paint()
  schedule(now)
}
function play(restart){
  if(!ready||reduce.checked)return
  if(restart||poster||clock===cap)clock=0
  poster=false
  playing=true
  paint()
  schedule()
}
async function choose(i,autoplay){
  const token=++generation
  $('wait').textContent='Preparing the boards…'
  pause()
  ready=false
  $('stage').ariaBusy='true'
  $('fighter').value=i
  const [hero,rare,mythic,why,idea]=notes[i]
  $('count').textContent=String(i+1).padStart(2,'0')+' / 15'
  $('finding').querySelector('h2').textContent=title(hero)+' · '+groups[group(i)]
  $('why').textContent=why
  $('idea').textContent=idea
  const ids=[rare,hero,mythic]
  try{
    const scenes=await Promise.all(ids.map(id=>study(source[id])))
    if(generation!==token)return
    for(const [j,p] of panels.entries()){
      const id=ids[j],src=scenes[j],limit=src.actors[id].summon
      Object.assign(p,{id,src,limit,previous:''})
      p.board.querySelector('span').textContent=p.tab.querySelector('span').textContent=title(id)
      p.board.querySelector('small').textContent=(limit/1000).toFixed(2)+' s'
      p.ctx.canvas.ariaLabel=title(id)+' summon'
    }
    focusBoard(1)
    ready=true
    poster=true
    clock=reduce.checked?cap:500
    $('stage').ariaBusy='false'
    if(autoplay&&!reduce.checked)play(true)
    else paint()
  }catch(err){
    $('wait').textContent='Could not load this comparison. Reload to try again.'
    throw err
  }
}
$('prev').onclick=()=>choose((+$('fighter').value+notes.length-1)%notes.length,true)
$('next').onclick=()=>choose((+$('fighter').value+1)%notes.length,true)
$('fighter').onchange=e=>choose(+e.target.value,true)
$('play').onclick=()=>{if(playing){pause();paint()}else play(false)}
$('replay').onclick=()=>play(true)
$('seek').oninput=e=>{pause();poster=false;clock=+e.target.value;paint()}
$('arena').onchange=$('home').onchange=paint
reduce.onchange=()=>{pause();poster=true;clock=reduce.checked?cap:500;paint()}
for(const button of document.querySelectorAll('[data-rate]'))button.onclick=()=>{
  rate=+button.dataset.rate
  for(const b of document.querySelectorAll('[data-rate]'))b.ariaPressed=b===button
}
document.addEventListener('visibilitychange',()=>schedule())
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe($('stage'))
small.addEventListener('change',paint)
const picked=new URLSearchParams(location.search).get('fighter')
await choose(Math.max(0,notes.findIndex(([id])=>id===picked)),false)
