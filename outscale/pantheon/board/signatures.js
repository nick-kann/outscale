// Use the projected instance key, including all Monte aliases. Base names
// are for art selection only and cannot distinguish two visible bodies.
function effectBody(u,foe){
 return !foe?u.id:u.id.startsWith('r-')?u.id.slice(2):'r-'+u.id
}
// Schedule each signature once, where its result becomes visible. Only the
// projected replay and public markers from the preceding round enter here.
function scoreEffects(reel,projected,before){
 const {mirrored}=battleArt
 const views=[projected],prior=[before]
 const castFor=key=>reel.find(b=>b.type==='cast'&&b.data.includes(key))
 function cue(b,key,phase='cast',mark=null){
  if(!b)return
  const id=baseId(key),foe=key!==id,side=+foe
  if(foe&&!views[1]){
   views[1]=mirrored.mirror(projected)
   prior[1]=before.map(mirrored.flip)
  }
  const v=effectView(id,views[side],prior[side],phase,foe?mark&&mirrored.flip(mark):mark)
  if(!v)return
  const duration=phase==='next'?({buddha:2400,odin:2010,thor:1510,tesla:1550}[id]||1500):effectIndex[id][2]
  const group=effectIndex[id][3]||effectIndex[id][0]
  // Two palms resolve from a shared snapshot. Composite one hand over both losses.
  if(id==='buddha'&&b.effects.some(e=>e.id===id))return
  if(id==='zeus')battleArt.loadStripe()
  b.effects.push({id,key,foe,group,phase,v,duration})
  b.duration=max(b.duration,duration)
 }
 for(const b of reel)b.effects=[]
 for(const key of Object.keys(projected.orders)){
  const cast=castFor(key)
  if(!cast)continue
  const id=baseId(key)
  if(inAscension()){
   if(['mermaid','reaper','wukong','alexander'].includes(id))continue
   // A linked shot is an attack by the passenger. Play Bent Light on
   // that volley, suppressing the duplicate generic arrow.
   if(id==='einstein'){
    const link=projected.orders[key].link
    const shot=reel.find(b=>b.type==='attack'&&b.data.some(h=>h.id===link&&!h.skill&&!h.miss))
    if(shot){
     cue(shot,key)
     const fx=shot.effects.find(e=>e.key===key)
     const arrow=shot.data.find(h=>h.id===link&&!h.skill)
     if(fx&&fx.v.hits.length){
      fx.v.target=fx.v.hits[0].unit
      arrow.bent=true
     }
    }
    continue
   }
  }
  const strike=reel.find(b=>b.type==='attack'&&b.data.some(h=>h.id===key&&h.skill))
  const motion=reel.find(b=>b.type==='move'&&b.data.moves.some(m=>m.source===key))
  const late=reel.find(b=>b.type==='delayed'&&b.data.some(e=>e.id===key))
  // A miss uses the locked tile and the ordinary missed-shot path.
  if(inAscension()&&strike&&['david','apollo','witch','ahab','hades','genghis','dracula'].includes(id)&&
   !strike.data.some(h=>h.id===key&&!h.miss))continue
  // Animate the dash during travel, then show contact from the landing.
  const dash=projected.movesFirst&&motion&&strike&&motion.data.moves.some(m=>m.source===key&&m.phase==='ability')
  // Roll the horse in once, on the public arrival beat.
  if(id==='odysseus'&&projected.horses.some(h=>h.foe===projected.opening[key].foe))cue(reel[0],key)
  else cue(id==='invisible'?cast:dash?motion:late||strike||motion||cast,key)
 }
 for(const key of projected.fired)if(passive(key)){
  const id=baseId(key)
  const hit=reel.find(b=>b.type==='damage'&&b.data.includes(key))
  if(id==='ra'&&inAscension()){
   for(const b of reel)if(b.type==='damage'&&b.data.some(v=>projected.saved.includes(v)&&b.board[v].foe===projected.opening[key].foe)){
    cue(b,key)
    const fx=b.effects.find(e=>e.key===key)
    if(fx)fx.v.saved=fx.v.saved.filter(u=>b.data.includes(effectBody(u,fx.foe)))
   }
   continue
  }
  if(id==='tin'&&inAscension()){
   const volley=reel.find(b=>b.type==='attack'&&b.data.some(a=>a.v===key&&!a.miss&&
    distance(a.origin??b.board[a.id]?.k,b.board[key].k)>1))
   cue(volley,key)
   continue
  }
  cue(id==='werewolf'?reel.find(b=>b.type==='attack'&&b.data.some(h=>h.id===key))||hit:hit,key)
 }
 for(const m of before){
  if(!['trap','hammer','odin','palm'].includes(m.kind))continue
  const key=m.id||uid('odin',m.foe)
  if(inAscension()&&m.kind==='trap'){
   // Several coils may fire on different stages. A slide can carry a
   // target past the trap, so match its entry, not its final position.
   for(const b of reel)if(b.type==='delayed'&&b.data.some(e=>e.phase==='trap'&&e.id===key&&
    projected.steps.some(step=>step.id===e.target&&!step.clash&&step.to===m.k&&
     (step.phase==='step'||step.phase==='slide'?2:0)===e.stage)))cue(b,key,'next',m)
   continue
  }
  const b=reel.find(b=>b.type==='delayed'&&(b.due?.includes(key)||b.data.some(e=>e.id===key&&e.phase===m.kind)))
  if(b)cue(b,key,'next',m)
 }
 // Keep a public snapshot per beat for pause, replay and seeking. The
 // animated cue owns the placement/return beat unless motion is reduced.
 const persistent=m=>!['grave','palm'].includes(m.kind)
 let resting=before.filter(persistent)
 let warned=before.filter(m=>m.kind==='palm').map(m=>m.id)
 for(const b of reel){
  resting=resting.filter(m=>{
   const key=m.id||uid('odin',m.foe)
   if(b.effects.some(e=>e.phase==='next'&&e.key===key))return false
   if(m.kind==='hammer'||m.kind==='duel')return b.board[key]?.hp
   if(m.kind==='cover'){
    if(projected.drops.some(u=>u.k===m.k)||projected.horses.some(h=>h.k===m.k))return false
    for(const e of b.effects)if(e.id==='wolf'){
     const k=b.board[e.key].k
     if(Y(m.k)===Y(k)&&[1,2,3].includes((m.k-k)*(e.foe?-1:1)))return false
    }
   }
   return true
  })
  b.props=resting
  const casts=b.effects.filter(e=>e.phase==='cast')
  b.placed=projected.marks.filter(m=>persistent(m)&&casts.some(e=>e.key===m.id))
  resting=resting.concat(b.placed)
  if(b.type==='move')resting=resting.filter(m=>!b.data.moves.some(step=>
   !step.clash&&!step.displaced&&step.to===m.k&&
   (m.kind==='cover'||m.kind==='ice'&&b.board[step.id]?.foe!==m.foe)))
  if(b.relay)cue(b,b.relay,'relay')
  const palm=b.effects.find(e=>e.id==='buddha')
  b.warning=warned.length>0&&!palm
  if(palm)warned=projected.marks.filter(m=>m.kind==='palm').map(m=>m.id)
  if(b.type==='damage'||b.type==='delayed'){
   const live=key=>b.board[key]?.hp&&!projected.saved.includes(key)
   if(warned.length&&!warned.some(live)){b.cancelPalm=true;b.warning=false}
   warned=warned.filter(live)
  }
 }
}

// Normalize each effect to the caster's side. Keep the instance IDs in all
// joins, including when identical fighters on opposite teams cast together.
function effectView(id,r,before,phase,mark){
 const {atCell}=battleArt
 const next=phase==='next',order=next?{}:r.orders[id]||{}
 if(order.kind==='vanish')return {vanish:true,k:order.k}
 const cast=r.events.find(e=>e.id===id&&e.phase==='cast')
 const by={}
 const positions=mark?.kind==='trap'?(r.events.some(e=>e.id===id&&e.phase==='trap'&&e.stage===0)?r.preMelee:r.moved):r.beforeReturns||r.moved
 for(const u of units(r.opening)){
  const k=next?(positions[u.id]?.k??u.k):u.k
  by[u.id]={...u,k,x:X(k),y:Y(k),name:baseId(u.id),max:maxHearts(u),start:u.hp,
   armor:(u.aegis||0)+(r.shields[u.id]||0),shield:r.shields[u.id]||0,final:r.hits[u.id]?.hp}
 }
 const find=key=>by[key],caster=find(id),list=Object.values(by)
 if(!caster&&!next)return
 const ev=r.events.filter(e=>e.loss!=null&&find(e.target))
 const landed=ev.filter(e=>e.id===id&&(next?e.phase===mark.kind:true))
 const target=find(order.victim) || (passive(id)?find(landed[0]?.target):null)
 const other=find(order.other),link=find(order.link)
 if(!next&&((order.victim&&!target)||(order.other&&!other)||(order.link&&!link)))return
 const ally=list.find(u=>!u.foe&&u!==caster&&r.shields[u.id])||caster
 const relevant=e=>{
  if(next)return e.id===id&&e.phase===mark.kind
  // An earlier trap or marked lane can still fire after its owner has fallen.
  if(!find(e.id))return false
  if(!['hit','quick'].includes(e.phase)&&e.id!==id)return false
  if(id==='genie'&&order.choice==='Power')return e.id===target.id&&e.phase==='hit'
  if(id==='einstein')return e.id===link?.id
  if(inAscension()&&['leonidas','tin'].includes(id))return false
  if(id==='athena')return e.target===target.id
  if(id==='perseus')return e.target===id||e.id===id
  if(id==='tin'||id==='tortoise'||id==='cheshire')return e.target===id
  if(id==='leonidas'||id==='arthur'||id==='joan')return !find(e.target).foe&&r.shields[e.target]
  return e.id===id
 }
 const hits=ev.filter(relevant).map(e=>{
  const delayed=inAscension()&&({napoleon:1197,einstein:1020,mowgli:1150})[id]
  const war=id==='ares',at=delayed|| (war?1280:e.spirit?1030:id==='hercules'?e.target===order.other?905:695:id==='wukong'?883:858)
  return {...e,unit:find(e.target),from:find(e.id),at,time:at,war,
   kind:e.amount===3?'staff':'clone'}
 })
 const steps=r.steps.filter(m=>find(m.id)&&(m.source===id||id==='alexander'&&m.id===ally.id||
  id==='tinker'&&m.id===target?.id)).map(m=>({...m,unit:find(m.id),start:300,end:1050,stop:1050}))
 const returned=find(r.events.find(e=>e.method==='revive'&&e.k===order.k)?.id)
 const saved=r.saved.map(find).filter(u=>u&&!u.foe)
 const group=(order.targets||[]).map(find).filter(Boolean)
 const gains=Object.entries(r.heals).filter(([key])=>find(key)&&
  (id==='santa'?group.includes(find(key)):key===(id==='dracula'?id:target?.id)))
  .map(([key,n],i)=>({unit:find(key),n,at:id==='santa'?984+i*148:751}))
 const marks=r.marks.filter(m=>m.id===id)
 const prior=before.filter(m=>id==='wolf'?m.kind==='cover'&&(!inAscension()||
  Y(m.k)===caster.y&&m.k>caster.k&&m.k<=caster.k+3):m.id===id&&(!m.target||find(m.target)))
 const visibleOrders=Object.fromEntries(Object.entries(r.orders).filter(([who])=>find(who)))
 const incoming=Object.fromEntries(Object.entries(visibleOrders).filter(([,o])=>o.victim===id))
 if(id==='beowulf'&&target&&visibleOrders[target.id])incoming[target.id]=visibleOrders[target.id]
 const view={orders:visibleOrders,opening:list,blocked:r.blocked,shields:r.shields,
  horses:r.horses.filter(h=>!h.foe),before:prior,marks}
 const end=Object.fromEntries(Object.keys(by).map(key=>[key,r.final[key]||r.after[key]||r.hits[key]]))
 const reply=r.orders[target?.id]
 const d=id==='poseidon'?waveAxis(order):7
 const reflected=list.find(u=>u.foe&&r.orders[u.id]?.victim===id&&['mummy','beowulf','sandman'].includes(u.name)&&r.orders[u.id].skill)
 const collision=id==='hercules'&&other&&hits.some(h=>h.unit===target)&&hits.some(h=>h.unit===other)
  ?{first:target.id,blocker:other.id,punch:695,impact:905,land:1225}:null
 const relay=phase==='relay'?r.events.find(e=>e.phase==='relay'&&e.id===id):null
 const changes=reflected&&end[reflected.id]?[end[reflected.id]]:[]
 const midas=isBasic(reply)
 const energy=r.energy[0]
 const v={caster,target,other,link,by,find,units:list,order,cast,steps,hits,gains,group,view,end,
  saved,returned,ally,reflected,changes,collision,relay,marks,orders:incoming,
  fired:r.fired.includes(id),landing:order.landing,choice:order.choice,line:order.line,
  deepBite:!legacyRules(state.version),wall:!caster?[]:list.filter(u=>!u.foe&&distance(u.k,caster.k)<=(legacyRules(state.version)?1:4)),strip:[order.k-d,order.k,order.k+d],
  score:r.crossings.some(u=>u.id===id),hints:[],reply:reply?.skill?'signature':reply?.kind,
  energy:[energy==null?0:max(0,energy-(midas?2:0)),energy||0],
  chain:(order.hits||[]).map(h=>hits.find(e=>e.target===h.victim)?.unit).filter(Boolean),
  lane:mark?.lane??order.mark,column:mark?.column??order.column,trap:atCell(mark?.k??order.k),hammer:atCell(mark?.k??order.k),
  statues:[target],fooled:list.find(u=>u.foe&&r.orders[u.id]?.victim===id&&!hits.some(h=>h.from===u))}
 if(inAscension()){
  v.ascension=true
  // Use the amount actually collected, including temporary protection.
  if(id==='lupin'&&target)target.aegis=min(3,caster.shield)
  if(['david','dracula','genghis'].includes(id)&&hits.length)v.target=hits[0].unit
  if(['ahab','poseidon','loki'].includes(id))
   v.steps=steps.map(m=>m.phase==='ability'&&!m.clash?{...m,phase:'displace'}:m)
  if(id==='wolf')for(const u of list)if(u.y!==caster.y||u.x<=caster.x||u.x>caster.x+3)u.aegis=0
 }
 if(id==='zeus'&&order.via!=null&&other&&v.chain.length>order.via)v.chain.splice(order.via,0,other)
 if(cast?.targets)v.cast={...cast,targets:cast.targets.filter(find)}
 // A canceled order does not have a destination, victim or a damage beat.
 if(id==='anubis'&&!returned||id==='ra'&&!saved.length)return
 if(['mulan','gingerbread','houdini','nemo'].includes(id)&&!steps.length)return
 if(['reaper','wukong','bunyan','helsing','genghis','dracula'].includes(id)&&!hits.length)return
 if(id==='odin'&&!next&&!hits.length)return
 if(id==='perseus'&&!reflected&&!hits.some(h=>h.id===id))v.noReflection=true
 if(id==='genie'&&order.choice==='Power'&&!hits.length)return
 return v
}

function paintEffects(b){
 const {art,layer,terrain,warning,impact,scale,unit}=battleArt
 if(b.cancelPalm)warning(weather,1,0,0,phaseAt(elapsed,0,820))
 for(const {id,key,foe,group,phase,duration,v} of b.effects){
  const time=phase==='relay'?1320+elapsed*.48:min(elapsed,duration)
  const s={id,day:valley,time,phase,trial:v.choice?.toLowerCase()}
  const actual=u=>effectBody(u,foe)
  const point=u=>{
   const el=$('u-'+actual(u))
   if(!el)return art.field.foot(valley,u.x,u.y)
   const x=parseFloat(el.style.left)
   return {x:foe?W-x:x,y:parseFloat(el.style.top)/scale(),lift:0,square:u.k}
  }
  if(v.vanish||id==='invisible'){
   // Only the public departure tile. The destination first appears on recap.
   const [x,y]=foot(v.vanish?v.k:v.caster.k)
   const el=$('u-'+key)
   if(el)el.style.opacity='0'
   if(id==='nemo'){
    layer(air,foe,c=>art['journeys/detail'].splash(c,foe?W-x:x,y/scale(),phaseAt(time,70,635),20))
    continue
   }
   layer(air,foe,c=>art['first/effects'].unweave(c,unit(id,foe?W-x:x,y/scale()),1-phaseAt(time,0,810)),true)
   continue
  }
  if(id==='buddha'){
   if(phase==='next')impact(time)
   else warning(weather,phaseAt(time,0,1540))
   continue
  }
  v.time=time
  if(b.type==='move'){
   for(const m of v.steps){
    if(m.phase!==b.data.moves[0].phase)continue
    const el=$('u-'+actual(m.unit))
    if(!el)continue
    const arc=sin(PI*phaseAt(elapsed/b.duration,.17,.81))
    const lift={hermes:30,heimdall:15,peter:46,aladdin:34,hannibal:40,pegasus:37,baba:16,leonardo:7}
    if(lift[id])el.style.translate='0 -'+round(lift[id]*arc*(m.clash?.38:1))+'px'
    if(id==='nemo'||id==='houdini')el.style.opacity=1-min(1,arc*3)
   }
  }
  if(id==='perseus'&&time<1130){
   // Each reflected shot has its own attacker, including simultaneous volleys.
   for(const h of v.hits)if(h.id===id){
    const a=point(v.caster),b=point(h.unit)
    const q=phaseAt(time,50,480)-phaseAt(time,510,858)
    const x=b.x+(a.x+10-b.x)*q,y=b.y-23+(a.y-b.y)*q
    layer(air,foe,c=>{
     if(time<858)art.field.glint(c,x,y,6,'#ffe899')
     art.field.glint(c,a.x+10,a.y-23,14*sin(PI*phaseAt(time,274,755)),'#acefff')
    })
   }
  }
  if(v.noReflection){
   const p=point(v.caster)
   layer(air,foe,c=>art.field.glint(c,p.x+13,p.y-24,11*sin(PI*phaseAt(time,432,1250))))
  }
  if(group==='second'){
   const fx=art['second/spells']
   if(id==='thor')layer(air,foe,c=>fx.traceHammer(c,s,v,point))
   if(id==='tesla')layer(air,foe,c=>{
    const traps=v.ascension&&phase==='cast'?v.marks.filter(m=>m.kind==='trap'):[]
    if(traps.length)for(const m of traps)fx.coils(c,s,{trap:battleArt.atCell(m.k),caster:v.caster})
    else{fx.coils(c,s,v);fx.discharge(c,s,v)}
   })
   if(id==='medusa')layer(air,foe,c=>{
    fx.gaze(c,s,v,point)
    const p=point(v.target)
    if(time>586)fx.statue(c,{...v.target,...p},phaseAt(time,586,1080))
   })
   if(id==='wukong'){
    layer(weather,foe,c=>fx.monkeyGround(c,s,v,point,terrain(foe)))
    layer(air,foe,c=>fx.monkeyArmy(c,s,v,point))
   }
  }else if(group==='ascend'){
   const fx=art['ascend/spells']
   if(v.collision){
    const {punch,impact,land}=v.collision
    const f=phaseAt(time,punch,impact)-phaseAt(time,impact+36,land)
    const el=$('u-'+actual(v.target))
    const [x,y]=foot(b.board[actual(v.target)].k),[a,z]=foot(b.board[actual(v.other)].k)
    el.style.translate=round(.69*f*(a-x))+'px '+round(.69*f*(z-y)-6*sin(PI*f))+'px'
   }
   const at=Object.fromEntries(v.units.map(u=>[u.id,point(u)]))
   layer(weather,foe,c=>fx.below(c,s,v,at))
   layer(air,foe,c=>fx.above(c,s,v,at))
  }else{
   const fx=art[group+'/signatures']
   if(v.ascension&&(id==='apollo'||id==='witch')){
    // Keep the hand-painted arrow and monkey poses. One flight for
    // each resolved hit, including a redirect away from the chosen row.
    const flights=v.hits.map((h,i)=>({...v,target:h.unit,hits:[h],secondary:i>0}))
    layer(weather,foe,c=>{for(const flight of flights)fx.backdrop(c,s,flight,point)})
    layer(air,foe,c=>{for(const flight of flights)fx.foreground(c,s,flight,point)})
    continue
   }
   layer(weather,foe,c=>fx.backdrop(c,s,v,point,group==='mythics'?terrain(foe):null))
   layer(air,foe,c=>{
    fx.foreground(c,s,v,point)
    if(id==='odin'&&v.column!=null)captainArt.column(c,s,v)
    if(id==='ra')for(const u of v.saved.slice(1))fx.returnLife(c,s,{...v,saved:[u]},point)
   })
  }
 }
}
