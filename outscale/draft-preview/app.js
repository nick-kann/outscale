import { variant } from '../images.js'
import { identities } from './identities.js'
import { tidesDraft } from '../harbor-tides.js'
import { relicGame, illustration } from '../relics/trial.js'
import { statIcon } from '../../src/shared/stat-icons.js'
import { draw, sample } from '../pantheon/motion/preview/player.js'

const $ = q=>document.querySelector(q)
// Keep the original comparison and its shared links intact.
const pixelReview = new URLSearchParams(location.search).has('pixel')
const layouts = pixelReview ? {
 pixel: 'pixel living4',
 lens: 'pixel living3 lens',
 lens4: 'pixel living4 lens',
 view: 'pixel living4 view'
} : {
 stage: 'stage',
 full: 'full',
 full4: 'full full4 living4',
 pop: 'full full4 living4 pop',
 summon: 'summon living4',
 pixel: 'pixel living4'
}
if(pixelReview){
 document.title='Pixel card preview · OUTSCALE'
 document.documentElement.classList.add('pixel-review')
 $('nav').innerHTML='<a href="#pixel">Inspect</a><a href="#lens">Lens 3</a><a href="#lens4">Lens 4</a><a href="#view">View card</a>'
}
async function json(url) {
  const response = await fetch(url)
  if (!response.ok) throw new Error('Could not load ' + url)
  return response.json()
}
const [calendar, roster, bosses, ratings, atlas] = await Promise.all([
  '../balance/relics-v6.json', '../roster-v8.json', '../balance/tides-encounters.json',
  '../ratings-v9.json', '../pantheon/motion/preview/art/motion.json'
].map(json)).catch(error => {
  $('#grid').innerHTML = '<p>Could not load the preview. <a href="./">Try again</a></p>'
  throw error
})
// Pin the same Fenrir shop across devices. Never read or write a daily save.
const day='2027-06-08'
const game=relicGame(tidesDraft(day,calendar,roster,bosses),ratings,'relics-6',calendar,day)
const {encounter:boss, cards, offers, catalog}=game
const empty=()=>({picks:[[],[],[]],route:0,purchase:null})
let team=empty(), active=0, sort=0, style, timer
const nums=['I','II','III'], modal=$('dialog')
const job=i=>i?i+1:team.route
const left=()=>game.budget-game.cost(team.picks)-game.price(team)
const src=id=>'/pantheon/sprites/'+id+'.png'
const short={alexander:'Alexander',earhart:'Earhart',puss:'Puss in Boots',cyclops:'Cyclops',nightingale:'Nightingale',witch:'Wicked Witch',genghis:'Genghis Khan',mummy:'Mummy'}
const compact={genghis:'Genghis',puss:'Puss',witch:'Witch',arthur:'Arthur'}
const hasLens=()=>style==='lens'||style==='lens4'
const lensIcon=$('#inspect svg').outerHTML
const viewIcon='<svg viewBox="0 0 16 18" aria-hidden="true" shape-rendering="crispEdges"><path fill="currentColor" d="M0 4h2v11h9v2H0zM4 1h12v12H4z"/><path fill="#302230" d="M6 3h8v8H6z"/><path fill="currentColor" d="M9 4h2v2h2v2h-2v2H9V8H7V6h2z"/></svg>'
function inspectionHelp(){
 if(hasLens())return 'Tap the magnifying glass on a recruit to view their card.'
 if(style==='view')return 'Tap View card below a recruit to see their portrait.'
 return 'Turn on Inspect to browse by tapping. Tap Done to return to drafting.'
}
const portrait=c=>variant('../'+c.portrait,384)
const name=c=>(layouts[style].includes('living4')&&compact[c.id])||short[c.id]||c.name
const glyph=(path)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>'
const lock=glyph('M5 10h14v11H5zM8 10V6a4 4 0 0 1 8 0v4m-4 5v2')
const down=glyph('M3 5h12M3 11h8M3 17h4m11-8v11l-4-4m4 4 4-4')
const coin='<svg class="coin" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path fill="#9e491e" d="M4 1h6v1h2v2h1v6h-1v2h-2v1H4v-1H2v-2H1V4h1V2h2Z"/><path fill="#ffb536" d="M4 1h6v1h2v2h1v5h-2v2H4v-1H2V8H1V4h1V2h2Z"/><path fill="#fff295" d="M4 1h6v1H5v1H3v3H2V3h2Zm6 7h2v1h-2z"/><path fill="#c36818" d="M6 3h2v1h1v4H8v1H6V8H5V4h1Z"/><path fill="#ffea76" d="M6 4h2v4H6z"/></svg>'
const order='leonidas medusa zeus mulan arthur dracula thor earhart puss hercules alice ra witch alexander mummy genghis nightingale cyclops'.split(' ')
const realm={medusa:'jade',mulan:'sky',zeus:'sky',arthur:'gold',dracula:'wine',thor:'sky',earhart:'gold',puss:'jade',ra:'gold',witch:'jade',alexander:'gold',mummy:'jade',alice:'sky',nightingale:'sky',cyclops:'wine'}
function hint(message){
 const t=$('aside')
 clearTimeout(timer)
 t.textContent=message
 t.classList.add('show')
 timer=setTimeout(()=>t.classList.remove('show'),2300)
}
function stats(n){
 return boss.phases[n].map((w,i)=>({w,label:ratings.stats[i]})).filter(x=>x.w).sort((a,b)=>b.w-a.w)
 .map(({label,w})=>`<span>${statIcon(label)}${label}<i aria-label="weight ${w}">${'◆'.repeat(w)}</i></span>`).join('')
}
function missions(){
 const n=job(active)
 $('#mission').innerHTML=`<div class="tabs">${[boss.opening,boss.jobs[2],boss.jobs[3]].map((title,i)=>
 `<button data-act="phase" data-id="${i}" aria-pressed="${active===i}"><span class="chapter"></span><span><b>${nums[i]}</b> ${title}</span></button>`).join('')}</div>
 <div class="routes">${active===0?boss.jobs.slice(0,2).map((title,i)=>
 `<button data-act="route" data-id="${i}" aria-pressed="${team.route===i}"><i></i>${title}</button>`).join(''):`<p>${boss.briefs[n]}</p>`}</div>
 <div class="stats">${stats(n)}</div>`
}
const images=new Map()
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let actors=[]
const metal=price=>price<3?'neutral':price<5?'bronze':price<7?'silver':'gold'
function cardMarkup(c,i){
 const tier=metal(c.price)
 const spriteOnly=document.body.classList.contains('pixel')
 const action=hasLens()||style==='view'
   ? `<button class="open-card" data-act="inspect" data-id="${c.index}" aria-label="View card for ${c.name}" aria-haspopup="dialog">${hasLens()?lensIcon:viewIcon+'View card'}</button>`
   : ''
 const motes=spriteOnly?`<div class="sparks" style="--delay:-${i*0.33}s"></div>`:''
 const border=style!=='summon'?`<div class="fillet"><i></i><i></i><i></i><i></i></div>`:''
 const ink=spriteOnly?'':`<div class="art"><img src="${portrait(c)}" alt="" draggable="false"></div>`
 return `<div class="unit"><button data-hero="${c.id}" class="card ${realm[c.id]||'red'}" data-metal="${tier}" data-act="pick" data-id="${c.index}">
  <div class="sides"><div class="pair">${ink}<div class="scene">${motes}<canvas width="112" height="96"></canvas></div></div></div>
  <em>$${c.price}</em><span class="assigned"></span>
  <div class="plate"><strong>${name(c)}</strong></div>${border}
 </button>${action}
 </div>`
}
const reader=$('#reader')
let viewed=0
function inspect(index){
 const row=Array.from(document.querySelectorAll('#grid .card'),el=>Number(el.dataset.id))
 const position=row.indexOf(index)
 const c=cards[index]
 viewed=position
 reader.dataset.metal=metal(c.price)
 $('#portrait').src=portrait(c)
 $('#recruit-name').textContent=c.name
 $('#recruit-name').classList.toggle('long',c.name.length>18)
 $('#value').textContent='$'+c.price
 $('#identity').textContent=identities[c.id]
 $('#position').textContent=(position+1)+' / '+row.length
 if(!reader.open){
  openReader($('#grid .card[data-id="'+index+'"]'))
  rememberInspection()
 }
}
function browse(delta){
 const choices=document.querySelectorAll('#grid .card')
 inspect(Number(choices[(viewed+delta+choices.length)%choices.length].dataset.id))
}
reader.addEventListener('keydown', e=>{
 if(e.key==='ArrowRight')browse(1)
 if(e.key==='ArrowLeft')browse(-1)
})
// Match the Gauntlet phone reader. Keep the original grid slot and its focus
// intact. cloneNode does not copy the current frame of a canvas.
const turn = reader.querySelector('.turn')
const front = reader.querySelector('.front')
let flip
function openReader(card) {
  const origin = card.getBoundingClientRect()
  reader.showModal()
  if (reduced.matches || !turn.animate) return
  const box = turn.getBoundingClientRect()
  const copy = card.cloneNode(true)
  copy.querySelector('canvas').getContext('2d').drawImage(card.querySelector('canvas'), 0, 0)
  copy.style.width = origin.width+'px'
  copy.style.height = origin.height+'px'
  copy.style.transform = `scale(${box.width/origin.width},${box.height/origin.height})`
  front.style.width = $('main').clientWidth+'px'
  front.replaceChildren(copy)
  const x = origin.left + origin.width/2 - box.left - box.width/2
  const y = origin.top + origin.height/2 - box.top - box.height/2
  flip = turn.animate([
    {transform:`translate(${x}px,${y}px) scale(${origin.width/box.width},${origin.height/box.height}) rotateY(0deg)`},
    {transform:'translate(0,0) scale(1,1) rotateY(-180deg)'}
  ], {duration:420, easing:'cubic-bezier(.4,.12,.25,1)',fill:'both'})
}
function closeReader() {
  if (!flip || reduced.matches) return reader.close()
  if (flip.playbackRate < 0) return
  reader.classList.add('closing')
  flip.onfinish = () => reader.close()
  flip.reverse()
}
reader.addEventListener('close', () => {
  flip?.cancel()
  flip = null
  front.replaceChildren()
  reader.classList.remove('closing')
})
reader.addEventListener('cancel', event => {
  event.preventDefault()
  closeReader()
})
reader.addEventListener('click', event => {
  if (event.target===reader) closeReader()
})
function shop(){
 $('#sort').innerHTML=down+['Sort','Price ↑','Price ↓','A–Z'][sort]
 const sorted=[...cards].sort([
 (a,b)=>order.indexOf(a.id)-order.indexOf(b.id),
 (a,b)=>a.price-b.price,(a,b)=>b.price-a.price,(a,b)=>a.name.localeCompare(b.name)][sort])
 $('#grid').innerHTML=sorted.map(cardMarkup).join('')
 actors=Array.from(document.querySelectorAll('#grid canvas'),(el,i)=>{
  const id=sorted[i].id
  if(!images.has(id)){
   const img=new Image()
   img.src='/pantheon/motion/'+id+'.png'
   images.set(id,img)
  }
  return {id,ctx:el.getContext('2d'),img:images.get(id),offset:137*i,frame:-1}
 })
}
function animate(t){
 for(const a of actors){
  if(!a.img.naturalWidth) continue
  const clip=atlas.fighters[a.id]
  const frame=reduced.matches?0:a.picked && t>=a.picked && t-a.picked<1150 ?sample(clip.victory,t-a.picked).frame:sample(clip.idle,t+a.offset).frame
  if(a.frame===frame)continue
  a.frame=frame
  a.ctx.clearRect(0,0,112,96)
  draw(a.ctx,a.img,atlas,frame,...atlas.anchor)
 }
 requestAnimationFrame(animate)
}
function token(id){
 return illustration(id).replace('class="relic-illustration"', 'class="relic-illustration '+id+'"')
}
function refresh(){
 const cash=left()
 document.querySelectorAll('#grid .card').forEach(el=>{
  const index=+el.dataset.id,c=cards[index],phase=team.picks.findIndex(row=>row.includes(index))
  el.classList.toggle('over',!inspecting && phase<0 && c.price>cash)
  el.setAttribute('aria-pressed',phase>=0)
  el.setAttribute('aria-description',metal(c.price)+' tier')
  el.setAttribute('aria-label',inspecting ? 'Inspect '+c.name : phase<0?`Draft ${c.name} for $${c.price} to phase ${active+1}`:`Remove ${c.name} from phase ${phase+1}`)
  el.querySelector('.assigned').textContent=phase<0?'':('✓ '+nums[phase])
 })
 $('#relics').innerHTML='Relics '+offers.filter(o=>!team.purchase||o.item===team.purchase.item).map(o=>token(catalog[o.item].id)).join('')+'<span>›</span>'
 $('footer').innerHTML=`<button class="budget" data-act="lineup"><strong>${coin}$${cash}</strong><span>LEFT</span></button>
 <div class="party">${team.picks.map((row,i)=>`<button data-act="slot" data-id="${i}" aria-label="Phase ${i+1}, ${row.length} drafted" aria-pressed="${i===active}"><b>${nums[i]}</b>${row.length?`<img alt="" src="${src(cards[row[0]].id)}">${row.length>1?`<small>+${row.length-1}</small>`:''}`:'<i>+</i>'}</button>`).join('')}</div>
 <button class="seal" data-act="lineup">${lock}Lock</button>`
}
function render(){
 clearTimeout(timer)
 $('aside').classList.remove('show')
 const mode=location.hash.slice(1)
 style=Object.hasOwn(layouts,mode)?mode:(pixelReview?'pixel':'pop')
 $('#inspect').hidden=hasLens()||style==='view'
 if(inspecting && $('#inspect').hidden)setInspect(false)
 document.body.className='frost living '+layouts[style]
 document.querySelector('meta[name=theme-color]').content=getComputedStyle(document.body).getPropertyValue('--base').trim()
 document.querySelectorAll('nav a').forEach(el=>el.setAttribute('aria-current',el.hash==='#'+style))
 missions()
 shop()
 refresh()
}
function pick(index){
 const c=cards[index],row=team.picks.find(row=>row.includes(index))
 if(row){
  row.splice(row.indexOf(index),1)
  if(team.purchase?.wearer===index)team.purchase=null
 }else{
  if(c.price>left())return hint('You have $'+left()+' left. Tap a pick to remove it.')
  team.picks[active].push(index)
  const actor=actors.find(a=>a.id===c.id)
  if(actor)actor.picked=performance.now()+(style==='summon' && !reduced.matches?180:0)
  const next=[1,2].map(x=>(x+active)%3).find(i=>!team.picks[i].length)
  if(next!==undefined)active=next
 }
 missions()
 refresh()
}
function show(title,html){
 modal.innerHTML=`<div class="dialoghead"><h2 id="heading">${title}</h2><button data-act="close" aria-label="Close">×</button></div>${html}`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function relics(){
 show('Relics',`<p>Equip one relic on a recruit. The cost comes out of your $15.</p>`+offers.map(({item,price})=>{
  const r=catalog[item],on=team.purchase?.item===item
  return `<button class="row" data-act="equip" data-id="${item}">${token(r.id)}<span>${r.name}<small>${r.effect}</small>${on?`<small>On ${name(cards[team.purchase.wearer])} · Tap to remove</small>`:''}</span><strong>$${price}</strong></button>`
 }).join(''))
}
function equip(item){
 if(team.purchase?.item===item){team.purchase=null;refresh();modal.close();return}
 const r=catalog[item],wearers=team.picks.flat().filter(wearer=>game.validPurchase(team,offers,{item,wearer}))
 show(r.name,`<p>${r.effect}</p>`+(wearers.length?`<p>Choose a wearer${team.purchase?' to replace your current relic':''}.</p>`+wearers.map(i=>`<button class="row" data-act="buy" data-id="${i}" data-item="${item}"><img src="${src(cards[i].id)}" alt="">${cards[i].name}</button>`).join(''):`<p>${team.picks.flat().length?'Free up $2 to equip this relic.':'Draft a recruit first.'}</p>`)+`<button class="back" data-act="relics">All relics</button>`)
}
const fmt=n=>(n/10).toFixed(1)
function review(result){
 const full=team.picks.every(r=>r.length),hasTeam=team.picks.flat().length
 const heading=result?'Battle report':'Your team'
 let body=result?`<h3>${fmt(result.total)} / 45</h3><p>Best possible score is ${fmt(game.solve().best)}. You cleared ${result.scores.filter(n=>n>=120).length} of 3 phases.</p>`:`<p>$${left()} left · ${full?'Ready to lock in?':'Empty phases score zero.'}</p>`
 body+=team.picks.map((row,i)=>`<div class="line"><b>${nums[i]} · ${boss.jobs[job(i)]}</b>${result?`<b>${fmt(result.scores[i])} / 15</b>`:`<button data-act="phase" data-id="${i}">Edit</button>`}</div>
 ${result?`<div class="stats">${stats(job(i))}</div>`:''}
 ${(result?result.parts[i].map(p=>p.index):row).map((j,k)=>{
 const c=cards[j], relic=team.purchase?.wearer===j?team.purchase.item:null
 const rated=relic==null?c:game.upgrades[relic][j]
 return `<div class="row"><img src="${src(c.id)}" alt=""><span>${c.name}${relic!=null?`<small>${catalog[relic].name}</small>`:''}${result?`<small class="ratings">${ratings.stats.map((n,l)=>`<span title="${n}">${statIcon(n)}${rated.stats[l]}</span>`).join('')}</small>`:''}</span>${result?fmt(result.parts[i][k].points):`<button data-act="remove" data-id="${j}">− $${c.price}</button>`}</div>`
 }).join('')}`).join('')
 body+=result?'<button class="primary" data-act="again">Draft again</button>':`<button class="primary" data-act="${hasTeam?'score':'close'}">${hasTeam?'Lock in & score':'Choose recruits'}</button>${hasTeam?'<button class="back" data-act="reset">Reset draft</button>':''}`
 show(heading,body)
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]')
 if(!el){
  if (e.target===modal){
   const box=modal.getBoundingClientRect()
   if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)modal.close()
  }
  return
 }
 const n=+el.dataset.id
 switch(el.dataset.act){
 case 'close':modal.close();break
 case 'help':show('Team Draft',`<p>Spend $15 to take down Fenrir across three missions. Pick an opening route, then tap a recruit for the highlighted phase. Hold a recruit to flip the card. ${inspectionHelp()} Browsing portraits won’t change your team.</p><p>The $2 tier is neutral. Bronze costs $3–4, silver $5–6 and gold $7–8.</p><p>Each diamond gives that stat more weight. Ratings stay hidden until you lock in.</p><p>The next empty phase lights up automatically. Tap a phase to add backup, or tap a drafted card to remove it. You can equip one relic.</p><p>Each phase is worth 15 points. Score 12 to clear it. Your strongest fit leads, and backups add a fraction of their score.</p><button class="primary" data-act="close">Back to draft</button>`);break
 case 'route':team.route=n;missions();break
 case 'slot':if(active===n&&team.picks[n].length){review();break}
 case 'phase':modal.close();active=n;missions();refresh();break
 case 'inspect':inspect(n);break
 case 'toggle-inspect':setInspect(!inspecting);break
 case 'previous':browse(-1);break
 case 'next':browse(1);break
 case 'dismiss':closeReader();break
 case 'pick':if(inspecting)inspect(n);else pick(n);break
 case 'sort':sort=(sort+1)%4;shop();refresh();break
 case 'relics':relics();break
 case 'equip':equip(n);break
 case 'buy':team.purchase={item:+el.dataset.item,wearer:n};refresh();modal.close();hint('Equipped on '+name(cards[n]));break
 case 'lineup':review();break
 case 'remove':pick(n);review();break
 case 'score':review(game.score(team));break
 case 'reset':show('Reset draft?',`<p>Clear your lineup and restore the $15 budget?</p><button class="primary" data-act="again">Reset draft</button><button class="back" data-act="close">Cancel</button>`);break
 case 'again':team=empty();active=0;setInspect(false);modal.close();render();scrollTo(0,0);break
 }
})
$('#particles').innerHTML=Array.from({length:26},(_,i)=>`<i style="left:${(i*37)%100}%;animation-delay:-${(i*17)%47/10}s"></i>`).join('')
const grid = $('#grid')
const hintKey = 'outscale.draftPreview.seenInspection.v1'
let inspecting = false
let seen = false
let press = null
let skipClick = false
try { seen = localStorage.getItem(hintKey)==='1' } catch {}
function updateTip(){
 const tip = $('#tip')
 tip.hidden = seen && !inspecting
 tip.textContent = inspecting ? 'Tap a card to inspect' : 'Tap to draft · Hold to flip'
}
function rememberInspection(){
 if(seen)return
 seen=true
 try { localStorage.setItem(hintKey,'1') } catch {}
 // Collapse the first-use hint behind the opening reader.
 updateTip()
}
function setInspect(on){
 inspecting=on
 $('#inspect').setAttribute('aria-pressed',String(on))
 $('#inspect span').textContent=on?'Done':'Inspect'
 document.body.toggleAttribute('data-browsing',on)
 updateTip()
 refresh()
}
new ResizeObserver(()=>{
 document.body.style.setProperty('--pin',$('#mission').offsetHeight+'px')
}).observe($('#mission'))

function endPress(ignoreClick=false) {
 if(!press)return
 clearTimeout(press.clock)
 press.unit.classList.remove('pressing')
 press=null
 if(ignoreClick)skipClick=true
}
document.addEventListener('keydown',()=>document.documentElement.removeAttribute('data-touch'),true)
document.addEventListener('pointerdown',e=>{
 document.documentElement.toggleAttribute('data-touch',e.pointerType==='touch'||e.pointerType==='pen')
 skipClick=false
 if(press)endPress(true)
 if(!e.isPrimary||e.button!==0||!grid.contains(e.target))return
 const unit=e.target.closest('.unit')
 if(!unit)return
 const button=e.target.closest('.card')
 if(!button)return
 const id=e.pointerId
 button.setPointerCapture(id)
 unit.classList.add('pressing')
 const clock=setTimeout(()=>{
  if(press?.id!==id)return
  skipClick=true
  inspect(+button.dataset.id)
  endPress(true)
 },400)
 press={id,x:e.clientX,y:e.clientY,unit,clock}
},true)
window.addEventListener('pointermove',e=>{
 if(press?.id===e.pointerId && Math.hypot(e.clientX-press.x,e.clientY-press.y)>10)endPress(true)
},{passive:true})
window.addEventListener('pointerup',e=>{
 if(press?.id===e.pointerId)endPress()
},true)
for(const type of ['pointercancel','lostpointercapture']){
 window.addEventListener(type,e=>{if(press?.id===e.pointerId)endPress(true)},true)
}
window.addEventListener('scroll',()=>endPress(true),{passive:true})
window.addEventListener('blur',()=>endPress(true))
document.addEventListener('visibilitychange',()=>endPress(true))
// Keep long presses on the game surfaces out of the native selection UI.
// Touchstart and touchmove must remain available for normal scrolling.
for (const root of [grid,reader]) {
 for (const type of ['selectstart','contextmenu','dragstart']) {
  root.addEventListener(type,e=>e.preventDefault())
 }
}
document.addEventListener('touchend',e=>{
 if(skipClick && reader.open && e.cancelable)e.preventDefault()
},{capture:true,passive:false})
// The click after a hold can land on the original card or the open dialog.
document.addEventListener('click',e=>{
 if(!skipClick||e.detail===0)return
 e.preventDefault()
 e.stopImmediatePropagation()
 skipClick=false
},true)

window.addEventListener('hashchange',()=>{if(reader.open)reader.close();render();scrollTo(0,0)})
updateTip()
render()

requestAnimationFrame(animate)
