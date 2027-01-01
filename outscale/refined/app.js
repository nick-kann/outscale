import { variant } from '../images.js'
import { identities } from '../draft-preview/identities.js'
import { tidesDraft } from '../harbor-tides.js'
import { relicGame, mountRelics } from '../relics/trial.js'
import { illustration } from './relic-pixels.js'
import { statIcon } from '../../src/shared/stat-icons.js'
import { draw, sample } from '../pantheon/motion/preview/player.js'

const $ = q=>document.querySelector(q)
import {cardTap} from '../sounds.js'
import {accent} from '../card-motion.js'
import {playHarbor,prepareBattle} from '../harbor-playback.js'

// Only the pinned Fenrir challenge is bundled. No daily progress is stored.
import {calendar,roster,bosses,ratings,day,spriteURLs,atlas} from './sample.json'
const game=relicGame(tidesDraft(day,calendar,roster,bosses),ratings,'relics-6',calendar,day)
const {encounter:boss, cards, offers, catalog}=game
const empty=()=>({picks:[[],[],[]],route:0,purchase:null})
let team=empty(), active=0, sort=1, timer
const nums=['I','II','III'], modal=$('dialog')
const job=i=>i?i+1:team.route
const left=()=>game.budget-game.cost(team.picks)-game.price(team)
const src=id=>spriteURLs[id]
const short={alexander:'Alexander',earhart:'Earhart',puss:'Puss in Boots',cyclops:'Cyclops',nightingale:'Nightingale',witch:'Wicked Witch',genghis:'Genghis Khan',mummy:'Mummy'}
const lensIcon=$('#glass').content.querySelector('svg').outerHTML
const portrait=c=>variant('../'+c.portrait,384)
const name=c=>short[c.id]||c.name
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
const titles=[boss.opening,boss.jobs[2],boss.jobs[3]]
// Tiny pixel emblems for the hunt, the pass and the chain.
const emblems=[
 ['..A.........A..','..AA.......AA..','..ABA.....ABA..','..ABAAAAAAABA..','..ACCCCCCCCCA..','...ACCCCCCCA...','...ABACCCABA...','...ACBBABBCA...','....ACCDCCA....','.....ADDDA.....','.....ADBAD.....','......AAA......'],
 ['.......A.......','......ADA......','.....ADDDA.....','....ADDDDDA....','...ADADCDADA...','..ADCCACACADA..','..ACCCCCCCCCA..','.ACCCABACCBBCA.','ACCCABBBACBBBBA','AABBBBBBBBBBBAA','..AAAAAAAAAAA..'],
 ['..........AAAA.','.........ADDDDA','........ADAAACA','.......ADA..ACA','......ADA.AADCA','.....AAACADDCA.','...AADDDDCAAA..','..ADCAAACAA....','.ADCA.ADCA.....','ADCA..ACA......','ADCAAACA.......','ACCCCCA........','.AAAAA.........']
]
function emblem(i){
 const paths={A:'#100d20',B:'#9b5852',C:'#e39959',D:'#ffe4a0'}
 return '<svg class="emblem" viewBox="0 0 15 14" shape-rendering="crispEdges" aria-hidden="true">'+Object.entries(paths).map(([key,color])=>{
  const d=emblems[i].map((s,y)=>Array.from(s,(ch,x)=>ch===key?'M'+x+' '+y+'h1v1h-1z':'').join('')).join('')
  return '<path fill="'+color+'" d="'+d+'"/>'
 }).join('')+'</svg>'
}
function missions(){
 const n=job(active)
 $('#mission').innerHTML=`<div class="tabs">${titles.map((title,i)=>
  `<button data-act="phase" data-id="${i}" aria-pressed="${active===i}">${emblem(i)}<span><b>${nums[i]}</b> ${title}</span></button>`).join('')}</div>
  <div class="routes">${active===0?boss.jobs.slice(0,2).map((title,i)=>
  `<button class="approach" data-act="route" data-id="${i}" aria-pressed="${team.route===i}"><i></i>${title}</button>`).join(''):`<p>${boss.briefs[n]}</p>`}</div>`
 $('#destination').innerHTML=stats(n)
 $('#destination').setAttribute('aria-label','Phase '+(active+1)+' · '+boss.jobs[n]+' · Show missions')
}

const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let actors=[]
const metal=price=>price<3?'neutral':price<5?'bronze':price<7?'silver':'gold'
function cardMarkup(c,i){
 const tier=metal(c.price)
 return `<div class="unit"><button data-hero="${c.id}" class="card ${realm[c.id]||'red'}" data-metal="${tier}" data-act="pick" data-id="${c.index}">
  <div class="sides"><div class="scene"><div class="sparks" style="--delay:-${i*.33}s"></div><canvas width="112" height="96"></canvas></div></div>
  <em>$${c.price}</em><span class="assigned"></span><span class="worn"></span>
  <div class="plate"><strong>${name(c)}</strong></div>
  <div class="fillet"><i></i><i></i><i></i><i></i></div>
 </button><button class="open-card" data-act="inspect" data-id="${c.index}" aria-label="View card for ${c.name}" aria-haspopup="dialog">${lensIcon}</button></div>`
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
// Decode the embedded pixel art before the first draft. No network requests
// are needed for the cards, their landing sprites, or the confirmation screen.
const stills=new Map()
await Promise.all(cards.map(async ({id})=>{
 const img=new Image()
 img.src=src(id)
 stills.set(id,img)
 await img.decode()
}))
let sheet,frameTimer,frameId
const visible=new Set()
const observer=new IntersectionObserver(entries=>{
 for(const entry of entries){
  if(entry.isIntersecting)visible.add(entry.target)
  else visible.delete(entry.target)
 }
 resume()
},{rootMargin:'120px 0px'})
// Leave a still, translucent pixel echo where the recruit stood. Cut the
// lower edge into alternating pixels without reading back the canvas.
function paintStill(actor,ghost){
 const {ctx,id}=actor
 actor.ghost=ghost
 actor.frame=-1
 ctx.clearRect(0,0,112,96)
 const img=stills.get(id)
 if(!ghost){ctx.drawImage(img,24,24);return}
 ctx.save()
 for(const [x,y] of [[23,24],[25,24],[24,23],[24,25]])ctx.drawImage(img,x,y)
 ctx.globalCompositeOperation='source-in'
 ctx.fillStyle='#a2fbff'
 ctx.fillRect(0,0,112,96)
 ctx.globalCompositeOperation='source-over'
 ctx.filter='grayscale(100%) contrast(130%)'
 ctx.drawImage(img,24,24)
 ctx.filter='none'
 ctx.globalCompositeOperation='source-atop'
 ctx.fillStyle='#4cddf15c'
 ctx.fillRect(0,0,112,96)
 ctx.globalCompositeOperation='destination-out'
 ctx.fillStyle='#000'
 for(let y=68;y<96;y+=2){
  ctx.globalAlpha=(y-66)/30
  for(let x=24+(y%4);x<88;x+=4)ctx.fillRect(x,y,2,2)
 }
 ctx.restore()
}
function shop(){
 $('#sort').innerHTML=down+['Mix','Price ↑','Price ↓','A–Z'][sort]
 const sorted=[...cards].sort([
 (a,b)=>order.indexOf(a.id)-order.indexOf(b.id),
 (a,b)=>a.price-b.price,(a,b)=>b.price-a.price,(a,b)=>a.name.localeCompare(b.name)][sort])
 observer.disconnect()
 visible.clear()
 $('#grid').innerHTML=sorted.map(cardMarkup).join('')
 actors=Array.from(document.querySelectorAll('#grid canvas'),(el,i)=>{
  const id=sorted[i].id,ctx=el.getContext('2d')
  ctx.imageSmoothingEnabled=false
  const actor={id,ctx,offset:137*i,frame:-1}
  paintStill(actor,team.picks.some(row=>row.includes(sorted[i].index)))
  observer.observe(el)
  return actor
 })
}
function resume(){
 clearTimeout(frameTimer)
 cancelAnimationFrame(frameId)
 if(!sheet||reduced.matches||document.hidden||reader.open||modal.open||!visible.size)return
 frameId=requestAnimationFrame(animate)
}
function animate(t){
 let wait=500
 for(const a of actors){
  if(a.ghost||!visible.has(a.ctx.canvas))continue
  const clip=atlas.fighters[a.id]
  const {frame,remaining}=sample(clip.idle,t+a.offset)
  wait=Math.min(wait,remaining)
  if(a.frame===frame)continue
  a.frame=frame
  a.ctx.clearRect(0,0,112,96)
  draw(a.ctx,sheet,atlas,frame,...atlas.anchor)
 }
 frameTimer=setTimeout(resume,Math.max(32,wait-8))
}
let loading=false
async function loadMotion(){
 if(loading||sheet||reduced.matches)return
 loading=true
 const img=new Image()
 img.decoding='async'
 img.fetchPriority='low'
 img.src='./motion-v4.webp'
 try{
  await img.decode()
  sheet=img
  resume()
 }catch{
  // The grid stays playable with the embedded sprites during an outage.
  if(!retried){retried=true;setTimeout(loadMotion,1800)}
 }finally{loading=false}
}
let retried=false
window.addEventListener('online',loadMotion)
document.addEventListener('visibilitychange',resume)
reduced.addEventListener('change',()=>{loadMotion();resume()})
const dialogs=new MutationObserver(resume)
for(const overlay of [reader,modal])dialogs.observe(overlay,{attributes:true,attributeFilter:['open']})
function token(id){
 return illustration(id).replace('class="relic-illustration"', 'class="relic-illustration '+id+'"')
}
let lastPurchase, lastWorn, pendingItem=null
function refresh(){
 const cash=left()
 document.querySelectorAll('#grid .card').forEach(el=>{
  const index=+el.dataset.id,c=cards[index],phase=team.picks.findIndex(row=>row.includes(index))
  el.classList.toggle('over',phase<0 && c.price>cash)
  if(el.getAttribute('aria-pressed')===String(phase>=0)&&el.dataset.destination===String(active))return
  el.dataset.destination=active
  el.setAttribute('aria-pressed',phase>=0)
  el.setAttribute('aria-description',metal(c.price)+' tier')
  el.setAttribute('aria-label',phase<0?`Draft ${c.name} for $${c.price} to phase ${active+1}`:`Remove ${c.name} from phase ${phase+1}`)

  el.querySelector('.assigned').textContent=phase<0?'':('✓ '+nums[phase])
 })
 const worn=team.purchase
 // Leave the shelf and its artwork mounted during ordinary lineup changes.
 if(lastPurchase!==worn){
  shelf.refresh()
  lastPurchase=worn
 }
 if(lastWorn!==worn||lastWorn&&!$('#grid .worn:not(:empty)')){
  $('#grid .worn:not(:empty)')?.replaceChildren()
  if(worn)$('#grid .card[data-id="'+worn.wearer+'"] .worn').innerHTML=token(catalog[worn.item].id)
  lastWorn=worn
 }
 for(const button of document.querySelectorAll('#relics [data-relic]')){
  button.classList.toggle('returned',pendingItem===Number(button.dataset.relic))
 }
 $('.budget strong').lastChild.nodeValue='$'+cash
 $('.seal').disabled=!team.picks.some(row=>row.length)
 team.picks.forEach((_,slot)=>syncSlot(slot))
}
// Keep each occupied slot mounted while recruits are flying. A landing only
// changes the visible roster of its own phase, even with overlapping throws.
$('footer').innerHTML=`<button class="budget" aria-label="Review lineup" data-act="lineup"><strong>${coin}$15</strong><span>LEFT</span></button>
 <div class="party">${nums.map((num,i)=>`<button data-act="slot" data-id="${i}"><b>${num}</b><i>+</i></button>`).join('')}</div>
 <button class="seal" disabled data-act="lineup">${lock}Lock</button>`
const slots=Array.from(document.querySelectorAll('.party button'))
const flights=new Map()
function syncSlot(slot){
 const button=slots[slot]
 const arrived=team.picks[slot].filter(index=>!flights.has(index))
 const current=arrived.at(-1)
 button.setAttribute('aria-pressed',slot===active)
 button.setAttribute('aria-label',`Phase ${slot+1}, ${arrived.length} drafted`)
 if(current===undefined){
  if(!button.querySelector('i'))button.replaceChildren(button.firstElementChild, Object.assign(document.createElement('i'),{textContent:'+'}))
  return
 }
 if(button.querySelector('img')?.dataset.member!==String(current)){
  const icon=stills.get(cards[current].id).cloneNode()
  icon.alt=''
  icon.dataset.member=current
  button.replaceChildren(button.firstElementChild,icon)
 }
 let extra=button.querySelector('small')
 if(arrived.length>1){
  if(!extra)extra=button.appendChild(document.createElement('small'))
  extra.textContent='+'+(arrived.length-1)
 }else extra?.remove()
}
function render(){
 clearTimeout(timer)
 $('aside').classList.remove('show')
 missions()
 shop()
 refresh()
}
function stopToss(index){flights.get(index)?.abort()}
function stopAllTosses(){for(const index of flights.keys())stopToss(index)}
let screenWidth=innerWidth
window.addEventListener('resize',()=>{
 // Mobile Safari resizes the viewport as its toolbars collapse.
 if(screenWidth!==innerWidth)stopAllTosses()
 screenWidth=innerWidth
})
reduced.addEventListener('change',stopAllTosses)
function toss(index,slot){
 const landing=slots[slot]
 if(reduced.matches||!landing?.animate){cardTap();return}
 const origin=$('#grid .card[data-id="'+index+'"] canvas').getBoundingClientRect()
 const end=landing.getBoundingClientRect()
 const x=origin.left+origin.width/2, y=origin.top+origin.height*60/96
 const dx=end.left+end.width/2-x, dy=end.top+end.height/2-y
 const size=origin.height*72/96, scale=(landing.offsetHeight-5)/size
 const dir=dx<0?-1:1
 const sprite=stills.get(cards[index].id).cloneNode()
 sprite.alt=""
 sprite.className='toss'
 Object.assign(sprite.style,{height:size+'px',width:size*64/72+'px',left:x-size*32/72+'px',top:y-size/2+'px'})
 document.body.append(sprite)
 const control=new AbortController()
 flights.set(index,control)
 // Keep the spin independent of the arc and finish exactly upright.
 const duration=1600, turns=3
 const lift=Math.min(54,Math.max(0,y-size*.65))
 const frames=Array.from({length:25},(_,i)=>{
  const t=i/24
  const arc=4*t*(1-t)
  const rise=dy*t*t-lift*arc
  const zoom=1+(scale-1)*t+.13*arc
  return {transform:`translate(${dx*t}px,${rise}px) rotate(${dir*turns*360*t}deg) scale(${zoom})`}
 })
 const flight=sprite.animate(frames,{duration,easing:'linear'})
 cardTap(duration,control.signal)
 function finish(){
  sprite.remove()
  flights.delete(index)
  syncSlot(slot)
  const target=slots[slot]
  if(control.signal.aborted||!team.picks[slot].includes(index))return
  target.animate([
   {transform:'scale(1)'},
   {transform:'translateY(3px) scale(1.14,.78)',filter:'brightness(1.85)',offset:.18},
   {transform:'translateY(-3px) scale(.94,1.12)',filter:'brightness(1.22)',offset:.52},
   {transform:'scale(1)'}
  ],{duration:260,easing:'ease-out'})
  const sparks=document.createElement('span')
  sparks.className='impact'
  sparks.setAttribute('aria-hidden','true')
  for(const [x,y] of [[-34,-7],[-22,-31],[0,-39],[23,-32],[35,-9]]){
   const spark=document.createElement('i')
   spark.style.setProperty('--x',x+'px')
   spark.style.setProperty('--y',y+'px')
   sparks.append(spark)
  }
  target.append(sparks)
  setTimeout(()=>sparks.remove(),340)
 }
 control.signal.addEventListener('abort',()=>{flight.onfinish=null;flight.cancel();finish()},{once:true})
 flight.onfinish=finish
}
function pick(index){
 const c=cards[index],slot=active
 const previous=team.picks.findIndex(r=>r.includes(index))
 const picks=team.picks.map(row=>row.filter(i=>i!==index))
 if(previous<0)picks[slot].push(index)
 const purchase=team.purchase && game.eligible(team.purchase.item,picks,team.purchase.wearer)?team.purchase:null
 if(!game.valid({...team,picks,purchase}))return hint(`You need $${c.price-left()} more for ${name(c)}.`)
 const refunded=team.purchase&&!purchase
 if(refunded)pendingItem=team.purchase.item
 team.picks=picks
 team.purchase=purchase
 const actor=actors.find(a=>a.id===c.id)
 paintStill(actor,previous<0)
 resume()
 if(previous<0)toss(index,slot)
 else stopToss(index)
 refresh()
 accent($('.budget'))
 if(refunded)hint(catalog[pendingItem].name+' refunded · Tap the relic to reassign')
}
function show(title,html){
 modal.innerHTML=`<div class="dialoghead"><h2 id="heading">${title}</h2><button data-act="close" aria-label="Close">×</button></div>${html}`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function relics(){
 show('Relic shop',`<p>Equip one relic using your $15 crew budget. You can swap or refund it before locking in.</p>`+offers.map(({item,price})=>{
  const r=catalog[item],on=team.purchase?.item===item
  return `<button class="row" data-act="details" data-id="${item}">${token(r.id)}<span>${r.name}<small>${r.effect}</small>${on?`<small>On ${name(cards[team.purchase.wearer])}</small>`:''}</span><strong>$${price} ›</strong></button>`
 }).join(''))
}
function relicDetail(title,body){
 modal.innerHTML=`<div id="content"><div class="line"><h2 id="heading">${title}</h2><button class="close" aria-label="Close" data-act="close">×</button></div>${body}<button class="back" data-act="relics">All relics</button></div>`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
const shelf=mountRelics({...game,cards:cards.map(c=>({...c,portrait:'../'+c.portrait}))},team,day,'relics-6',relicDetail,()=>{
 pendingItem=null
 refresh()
 cardTap()
 hint(shelf.summary() || 'Relic refunded')
},illustration)
$('#cards').after($('#relics'))
modal.addEventListener('click',e=>{if(e.target.closest('[data-close]'))modal.close()})
function reveal(){
 const result=game.score(team)
 if(reduced.matches)return report(result)
 show('Fenrir',`<section id="battle"><canvas width="640" height="360"></canvas><p id="playback-cue"></p><ol></ol><button id="next" class="primary">Next phase</button><button id="skip-playback" class="back">Skip to results</button></section>`)
 const battle=$('#battle')
 playHarbor(battle,result.parts.map((row,i)=>({name:boss.jobs[job(i)],mission:job(i),points:result.scores[i],crew:row.map(p=>cards[p.index])})),()=>{if(modal.open && battle.isConnected)report(result)},boss.id)
}
modal.addEventListener('close',()=>{if(!modal.open)$('#skip-playback')?.click()})
const fmt=n=>(n/10).toFixed(1)
function crewMember(j){
 const c=cards[j]
 const relic=team.purchase?.wearer===j?catalog[team.purchase.item]:null
 return `<div class="member">
  <span class="avatar ${realm[c.id]||'red'}" data-metal="${metal(c.price)}"><img alt="" src="${src(c.id)}"></span>
  <span class="member-name">${c.name}${relic?`<small>${token(relic.id)}${relic.name} · $${game.price(team)}</small>`:''}</span>
  <span class="cost">$${c.price}</span>
  <button class="drop" data-act="remove" data-id="${j}" aria-label="Remove ${c.name}">${glyph('M5 12h14')}</button>
 </div>`
}
function review(){
 const full=team.picks.every(row=>row.length),hasTeam=team.picks.some(row=>row.length)
 if(hasTeam)prepareBattle(boss.id,team.picks.flat().map(i=>cards[i]))
 const rows=team.picks.map((row,i)=>{
  const title=boss.jobs[job(i)]
  return `<section class="squad">
   <button data-act="phase" data-id="${i}" class="assignment" aria-label="Edit phase ${i+1}, ${title}">
    ${emblem(i)}<span>${nums[i]} · ${title}</span><small>Edit ${glyph('M9 5l7 7-7 7')}</small>
   </button>
   ${row.length?row.map(crewMember).join(''):`<button data-act="phase" data-id="${i}" class="vacant">+ Add a recruit</button>`}
  </section>`
 }).join('')
 const offset=modal.querySelector('.squads')?.scrollTop??0
 modal.innerHTML=`<section class="confirm">
  <div class="crew-banner"><h2 id="heading">Your team</h2><div>${coin}$${left()} left</div>
  <button data-act="close" aria-label="Close">${glyph('M5 5l14 14M5 19L19 5')}</button></div>
  <div class="squads">${rows}</div>
  <div class="confirm-actions">
   ${!full&&hasTeam?'<div class="warning">Empty phases score zero.</div>':''}
   <button class="primary" data-act="${hasTeam?'score':'close'}">${hasTeam?lock+'Lock in & score':'Choose recruits'}</button>
  </div></section>`
 if(!modal.open)modal.showModal()
 modal.querySelector('.squads').scrollTop=offset
}
function report(result){
 let body=`<div class="summary"><span><small>Your score</small>${fmt(result.total)} / 45</span><span><small>Best possible</small>${fmt(game.solve().best)}</span><span><small>Phases won</small>${result.scores.filter(n=>n>=120).length} / 3</span></div>`
 body+=result.parts.map((row,i)=>`<div class="line"><b>${nums[i]} · ${boss.jobs[job(i)]}</b><b>${fmt(result.scores[i])} / 15</b></div>
 <div class="stats">${stats(job(i))}</div>
 ${row.map(({index:j,points})=>{
 const c=cards[j], relic=team.purchase?.wearer===j?team.purchase.item:null
 const rated=relic==null?c:game.upgrades[relic][j]
 return `<div class="row"><img src="${src(c.id)}" alt=""><span>${c.name}${relic!=null?`<small>${catalog[relic].name}</small>`:''}<small class="ratings">${ratings.stats.map((n,l)=>`<span title="${n}">${statIcon(n)}${rated.stats[l]}</span>`).join('')}</small></span>${fmt(points)}</div>`
 }).join('')}`).join('')
 show('Battle report',body+'<button class="primary" data-act="again">Draft again</button>')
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
 case 'help':show('Team Draft',`<p>Spend $15 to take down Fenrir across three missions. Pick an opening route, then tap a recruit for the highlighted phase. Hold a recruit to flip the card. Tap the magnifying glass to inspect a recruit. Browsing portraits won’t change your team.</p><p>The $2 tier is neutral. Bronze costs $3–4, silver $5–6 and gold $7–8.</p><p>Each diamond gives that stat more weight. Ratings stay hidden until you lock in.</p><p>Tap a phase at the top or bottom to switch. You can draft several recruits to the same phase. Tap a drafted card to remove it. You can equip one relic.</p><p>Each phase is worth 15 points. Score 12 to clear it. Your strongest fit leads, and backups add a fraction of their score.</p><button class="primary" data-act="close">Back to draft</button>`);break
 case 'route':team.route=n;missions();break
 case 'slot':if(active===n&&team.picks[n].length){review();break}
 case 'phase':modal.close();active=n;missions();refresh();break
 case 'inspect':inspect(n);break
 case 'challenge':show('Team Draft 168',`<p>Fenrir · June 8, 2027</p><p>This preview uses the same 18 recruits and three relics every time. Your daily streak and score are unchanged.</p><button class="primary" data-act="close">Keep drafting</button><button class="back" data-act="reset">Reset draft</button>`);break
 case 'brief':$('#mission').scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});break
 case 'previous':browse(-1);break
 case 'next':browse(1);break
 case 'dismiss':closeReader();break
 case 'pick':pick(n);break
 case 'sort':sort=(sort+1)%4;shop();refresh();break
 case 'relics':relics();break
 case 'details':$('#relic-'+n).click();break
 case 'lineup':review();break
 case 'remove':pick(n);review();break
 case 'score':reveal();break
 case 'reset':show('Reset draft?',`<p>Clear your lineup and restore the $15 budget?</p><button class="primary" data-act="again">Reset draft</button><button class="back" data-act="close">Cancel</button>`);break
 case 'again':stopAllTosses();pendingItem=null;Object.assign(team,empty());active=0;modal.close();render();scrollTo(0,0);break
 }
})
$('#particles').innerHTML=Array.from({length:26},(_,i)=>`<i style="left:${(i*37)%100}%;animation-delay:-${(i*17)%47/10}s"></i>`).join('')
const grid = $('#grid')
const hintKey = 'outscale.refined.firstLook'

let seen = false
let press = null
let skipClick = false
try { seen = localStorage.getItem(hintKey)==='1' } catch {}
function updateTip(){
 const tip = $('#tip')
 tip.hidden=seen
 tip.textContent='Tap to draft · Ratings revealed at lock-in'
}
function rememberInspection(){
 if(seen)return
 seen=true
 try { localStorage.setItem(hintKey,'1') } catch {}
 // Collapse the first-use hint behind the opening reader.
 updateTip()
}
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

updateTip()
render()
loadMotion()
