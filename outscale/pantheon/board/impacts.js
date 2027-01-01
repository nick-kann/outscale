// The viewer's projected events already account for armor, redirection and
// overkill. Match each once, including multiple spirits hitting the same foe.
function resolvedStrikes(s){
 const events=s.events.filter(e=>e.loss!=null&&(e.phase==='quick'||e.phase==='hit'))
 return s.attacks.map(a=>{
  const i=events.findIndex(e=>e.phase===a.phase&&e.id===a.id&&e.target===a.v&&e.spirit===a.spirit)
  const event=i<0?null:events.splice(i,1)[0]
  const pop=s.opening[a.v]?.monte&&event?.hp===0&&event.loss>0&&!s.fallen.includes(a.v)&&!s.saved.includes(a.v)
  return {...a,pop,guard:event?.guard,heel:event?.heel,loss:event?.loss??0,excess:event?.hp===0&&!event.loss}
 })
}
const basicContact=.62
function strikeTime(b,a){
 if(a.bent)return battleArt.art['journeys/events'].times.impact.einstein
 if(a.gust)return a.gust
 if(a.staticArc)return basicContact*b.duration+137
 const fx=a.skill&&b.effects.find(e=>e.key===a.id)
 if(!fx)return basicContact*b.duration
 const {id,group,v,foe}=fx
 const {impact,timing}=battleArt.art[group+'/events']?.times||{}
 if(id==='zeus'&&v.chain.length){
  const index=v.chain.findIndex(u=>effectBody(u,foe)===a.v)
  if(index>=0)return 567+(timing.zeus-567)*(index+1)/v.chain.length
 }
 if(id==='thor'){
  const from=v.caster.k,to=v.order.k
  return 658+432*sqrt(distance(from,b.board[a.v].k)/distance(from,to))
 }
 const hit=v.hits.find(h=>effectBody(h.unit,foe)===a.v)
 return impact?.[id]??timing?.[id]??hit?.at??basicContact*b.duration
}
// Each attack group starts where the previous one ended, even when replaying
// a single beat. Keep the resolver's board and the effect snapshots intact.
function scheduleImpacts(reel,s){
 let board=s.protectedBoard
 for(const b of reel){
  if(b.type==='quiet'&&b.board===s.protectedBoard)b.board=board
  if(b.type!=='attack'&&b.type!=='delayed')continue
  const late=b.type==='delayed'
  if(!late){
   if(b.resetBoard)board=b.resetBoard
   b.board=board
   board=copyBoard(board)
   // Finalize the beat before scaling basic projectile travel to its length.
   if(b.data.some(a=>a.staticArc))b.duration=max(b.duration,1610)
   for(const a of b.data)if(a.skill&&!a.miss&&!a.staticArc)b.duration=max(b.duration,strikeTime(b,a)+500)
  }
  const contacts=late?b.data.map(e=>({id:e.target,loss:e.loss,at:b.contact??0})):
   b.data.filter(a=>!a.excess&&!a.miss).map(a=>({id:a.v,loss:a.loss,pop:a.pop,at:strikeTime(b,a)}))
  b.impacts=[]
  for(const hit of contacts.sort((a,b)=>a.at-b.at)){
   // Same target within one playback frame gets a single number.
   const last=b.impacts.find(h=>h.id===hit.id&&hit.at-h.at<1000/24)
   if(last)last.loss+=hit.loss
   else b.impacts.push(hit)
  }
  const remaining={}
  for(const h of b.impacts){
   h.before=remaining[h.id]??(late?b.prior:b.board)[h.id].hp
   h.after=remaining[h.id]=h.pop?0:max(0,h.before-h.loss)
   if(!late)board[h.id].hp=h.after
   if(late)b.duration=max(b.duration,h.at+500)
  }
 }
}
function currentImpact(b,id){
 return b.impacts?.findLast(h=>h.id===id&&(abridge.matches||elapsed>=h.at))
}
function paintImpacts(b){
 if(!b.impacts||b.beforeContact)return
 const reduced=abridge.matches
 for(const hit of b.impacts){
  const {id,at,loss,before,after}=hit
  if(!reduced&&elapsed<at)continue
  const age=reduced?250:round((elapsed-at)*1000)/1000
  const el=$('u-'+id),bar=el.querySelector('i')
  if(loss){
   const drain=phaseAt(age,60,250)
   bar.setAttribute('aria-label',after+' of '+bar.children.length+' health')
   for(let i=after;i<before;i++){
    const segment=bar.children[i],left=sat(before-i-drain*(before-after))
    segment.classList.add('lost')
    segment.classList.toggle('draining',left>0)
    if(left>0)segment.style.setProperty('--left',left)
   }
  }
  if(hit!==currentImpact(b,id))continue
  if(hit.pop)el.style.opacity=reduced?0:1-phaseAt(age,25,175)
  el.classList.toggle('struck',!reduced&&loss>0&&age<85)
  if(!before||age>=640)continue
  const f=age/640
  const tag=flyText(b.board[id].k,hit.pop?'Decoy':loss?'−'+loss:'Guard',reduced?0:1-(1-f)**2,!loss)
  if(!reduced)tag.style.opacity=1-phaseAt(age,390,640)
 }
}
