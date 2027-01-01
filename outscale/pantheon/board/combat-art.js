// Only the projected film supplies targets, origins and recipients. Some
// abilities also grant protection on an ordinary order, without a cast.
const combatArt=(()=>{
 const mint=['#131936','#134555','#188387','#48d2b2','#98ffcc','#fffdda']
 const plum=['#221631','#4b2959','#79488c','#ad74ba','#f6b8f8','#fff6e8']
 const ward=[
  '.....###.....','...##gwg##...','.##wwgggyy##.','#wgcygggycyy#',
  '#gybbcycbbcy#','#gycbcycbbcy#','#gycbywybbcy#','.gycbygybcy#.',
  '.#ycbygybcy#.','..#yccyccy#..','...#gycyy#...','....#gyy#....','.....#y#.....','......#......'
 ]
 const tooth=['.###.###.','#gww#gwg#','#wwwwwwg#','#gwggwgy#','#ggyyggy#','.gy##gy#.','.gy#.gy#.','.#...#...']
 const heart=['.###..###.','#gww##ygg#','#wgwwggyy#','#ggggyyyc#','.ygyyyyc#.','..#yyyc#..','...#yc#...','....##....']
 const claw=['#.....#.....#','g#....g#....g#','wg#...wg#...wg#','ywg#..ywg#..ywg#','.ywg#..ywg#..ywg#','..ywg#..ywg#..ywg#','...ywg#..ywg#..ywg#','....yw#...yw#...yw#','.....y#....y#....y#','......#.....#.....#']
 const prism=['....#....','...#w#...','...#g#...','..#wwg#..','..#wyg#..','.#wyyyg#.','.#ycccy#.','#gyyyycg#','#########']
 function prepare(reel,s){
  // Split opening and late healing using the actual HP snapshots. The
  // support events report each healer, including several on one square.
  const grants=s.events.filter(e=>e.phase==='support')
  const healed={},tag=(b,e)=>(b.aid??=[]).push(e)
  const first=reel.find(b=>b.type==='cast'||b.stage===0)
  const end=reel.find(b=>b.type==='outcome')
  const last=end||reel.findLast(b=>b.type!=='score')
  for(const v of units(s.protectedBoard)){
   const id=v.id,u=s.opening[id]
   healed[id]=max(0,v.hp-u.hp-(v.rank>u.rank&&v.rank!==3?2:0))
  }
  for(const e of grants){
   let b=reel.find(b=>b.type==='cast'&&b.data.includes(e.id))||first
   if(e.carry)b=last
   if(e.heal){
    if(!healed[e.target])b=end
    else healed[e.target]-=e.heal
   }
   if(e.shield&&baseId(e.id)==='peter')b=reel.find(m=>m.type==='move'&&m.data.moves.some(v=>v.source===e.id))
   if(b?.board[e.target])tag(b,e)
  }
  // Self-shields are recorded as totals, not as ally grants. Never
  // infer a location for a missing (hidden) body.
  for(const [id,total] of Object.entries(s.shields)){
   if(!first?.board[id]||!total||baseId(id)==='lupin')continue
   const shield=total-grants.reduce((n,e)=>e.target===id?n+(e.shield||0):n,0)
   if(shield>0)tag(first,{id,target:id,shield})
  }
  if(end)for(const e of end.data)if(e.phase==='recovery'){
   const credited=(end.aid||[]).reduce((n,a)=>a.target===e.id?n+(a.heal||0):n,0)
   if(e.hp>credited)tag(end,{id:e.id,target:e.id,heal:e.hp-credited})
  }
  for(const [id,hp] of Object.entries(healed))if(hp>0&&first?.board[id])tag(first,{id,target:id,heal:hp})
  for(const e of s.events)if(e.phase==='skate'){
   const b=reel.findLast(m=>m.type==='move'&&m.data.moves.some(v=>v.id===e.target))
   if(b)tag(b,e)
  }
  for(const b of reel){
   if(b.type==='attack')for(const h of b.data){
    const o=s.orders[h.id],link=o?.assist&&baseId(o.assist)
    // Damage caused by a displacement belongs at its destination.
    // Keep the fallback arrows for stepped-through reduced motion.
    if(h.skill&&!h.miss&&['loki','poseidon','ahab'].includes(baseId(h.id)))h.landingHit=true
    if(link==='leonardo'&&!h.skill)h.origin=s.opening[h.id].k
    if(h.skill&&baseId(h.id)==='wolf'&&!h.miss)h.gust=335+168*abs(X(b.board[h.v].k)-X(s.opening[h.id].k))
   }
   if(!b.aid)continue
   // Combine overlapping grants without changing the event log. Keep
   // source-specific particles but give each recipient a single label.
   b.grants={}
   for(const e of b.aid){
    const g=b.grants[e.target]??={heal:0,shield:0}
    g.heal+=e.heal||0
    g.shield+=e.shield||e.amount||e.carry||0
   }
   if(b.type==='idle'){
    b.name=b.stage===3?'Next round':'Formation'
    b.lines=Object.entries(b.grants).slice(0,4).map(([id,g])=>eventLine(id,[
     g.heal?'+'+g.heal+' HP':'',g.shield?'+'+g.shield+' shield':''
    ].filter(Boolean).join(' · ')))
    b.duration=980
   }
   // Use the same rewindable HP switch as promotions. When several
   // groups cast together their shared snapshot already contains all gains.
   const late=b===end
   if(late||b.board===s.protectedBoard&&['cast','idle'].includes(b.type)&&reel.filter(m=>m.type==='cast').length<=1){
    for(const [id,g] of Object.entries(b.grants))if(g.heal){
     const prior=late?s.postShots[id]:s.opening[id]
     if(!prior||prior.hp>=b.board[id].hp)continue
     b.prior??=copyBoard(b.board)
     b.prior[id].hp=max(prior.hp,b.board[id].hp-g.heal)
     b.contact=round(b.duration*.5)
    }
   }
  }
 }
 function point(id,b){
  const el=$('u-'+id)
  if(!el)return foot(b.board[id].k)
  return [parseFloat(el.style.left),parseFloat(el.style.top)]
 }
 function shield(x,y,n,pal){
  glyph(air,ward,x,y,0,pal)
  for(let i=0;i<min(n,6);i++){
   const a=x+3*i-floor(min(n,6)*1.5)
   pix(air,a,y+7,pal[0],4,4);pix(air,a+1,y+8,pal[4],2,2)
  }
 }
 function aid(b,t,still){
  const {art}=battleArt,{alpha}=art.pixels,f=art['fables/detail'],j=art['journeys/detail']
  const late=b.type==='outcome'||b.aid.every(e=>e.carry),moving=b.type==='move'||b.type==='attack'
  const q=still?.68:phaseAt(t,moving?.51:.02,moving?.87:.54)
  if(!still&&q>0&&q<1)for(const e of b.aid){
   if(e.target===e.id||!b.board[e.id]||e.phase==='skate')continue
   const id=baseId(e.id)
   if(!late&&['mermaid','santa','nightingale','toothfairy'].includes(id)
    &&b.type==='cast'&&b.data.includes(e.id)&&!e.shield)continue
   const [x,y]=point(e.id,b),[z,h]=point(e.target,b)
   const X=mix(x,z,q),Y=mix(y,h,q)-17-17*sin(q*PI)
   if(id==='mermaid')f.tune(air,X,Y,q,mint[4])
   else if(id==='bigfoot')f.leaf(air,X,Y,q>.5?1:-1,10)
   else if(id==='toothfairy')glyph(air,tooth,X,Y,0,plum)
   else if(id==='santa')j.frostStar(air,X,Y,6)
   else if(id==='tinker'||id==='peter')for(let i=0;i<3;i++)dust(air,X+7*sin(i*2+q*6),Y+7*cos(i*2+q*6),gold[4])
   else if(id==='michael')art['ascend/props'].wing(air,X,Y,z<x?-1:1,16,12)
   else if(id==='ra')art.field.glint(air,X,Y,9,gold[5])
   else if(id==='dracula')j.bat(air,X,Y,q,z<x?-1:1)
   else if(id==='leonardo'||id==='tin')j.rivet(air,X,Y,4)
   else if(id==='buddha')art['twelve/detail'].lily(air,X,Y,1)
   else if(id==='einstein')glyph(air,prism,X,Y,0,sky)
   else if(e.heal)glyph(air,healMark,X,Y,0,mint)
   else glyph(air,ward,X,Y,0,gold)
  }
  const stage=still?.58:phaseAt(t,moving?.66:.38,1)
  alpha(air,still?1:art['ascend/props'].span(stage,0,.21,.69,1),()=>{
   for(const [id,g] of Object.entries(b.grants)){
    const [x,y]=point(id,b),d=b.board[id].foe?-1:1
    if(g.shield)shield(x+d*14,y-18,g.shield,late?gold:sky)
    if(g.heal&&!b.beforeContact){
     glyph(air,heart,x-d*14,y-22-stage*12,0,scarlet)
     if(!still)dust(air,x-d*18,y-9-stage*24,mint[4])
    }
   }
  })
  if(!moving&&!b.beforeContact&&stage>.11&&stage<.92)for(const [id,g] of Object.entries(b.grants)){
   if(g.heal)flyText(b.board[id].k,'+'+g.heal,still?0:stage,true)
  }
 }
 function strike(b,h,t){
  if(h.miss||h.excess)return
  const {art:a}=battleArt,{alpha}=a.pixels,p=a['ascend/props'],j=a['journeys/detail']
  const [x,y]=point(h.v,b),at=strikeTime(b,h),age=elapsed-at
  const id=baseId(h.id),order=scene.orders[h.id]
  const from=h.origin??b.board[h.id]?.k
  if(from==null)return
  const [z,w]=foot(from),d=x<z?-1:1,q=phaseAt(age,-520,0)
  const progress=phaseAt(age,0,430),f=p.span(age,-160,0,140,390)
  if(!h.skill){
   if(order?.assist&&baseId(order.assist)==='earhart')alpha(air,p.span(t,.03,.21,.59,.76),()=>{
    // Brass rangefinder brackets tighten on the actual target.
    for(const r of [-1,1])for(const s of [-1,1]){
     const u=x+r*(26-q*10),v=y-19+s*(24-q*9)
     line(air,u,v,u-6*r,v,gold[4],2);line(air,u,v,u,v-6*s,gold[4],2)
    }
   })
   if(order?.assist&&baseId(order.assist)==='leonardo'){
    alpha(air,p.span(t,.02,.17,.47,.71),()=>{
     glyph(air,prism,z,w-21,0,gold)
     baseRing(air,z,w,16,4,gold)
    })
   }
   if(id==='odin'&&order?.second!=null)alpha(air,p.span(t,.01,.22,.48,.67),()=>{
    for(const k of [order.k,order.second]){
     const [u,v]=foot(k)
     a['mythics/sky'].raven(air,mix(z,u,q),mix(w,v,q)-46-15*sin(q*PI),u<z?-1:1,.56,t*3)
    }
   })
   if(id==='frost'&&h.loss&&scene.after[h.v]?.frozen)alpha(air,f,()=>j.frostStar(air,x,y-18,13))
   if(id==='david'&&cards[h.v][1]>=5)alpha(air,f,()=>p.grit(air,x,y,progress,19))
   if(id==='lupin'&&h.pierce)alpha(air,f,()=>glyph(air,prism,x,y-25-14*progress,0,plum))
   if(id==='wukong'&&scene.events.some(e=>e.phase==='bluff'&&e.id===h.id)){
    alpha(air,f,()=>{
     for(const r of [-1,1])glyph(air,captainArt.cloud,x+13*r,y-7-r*4-23*progress)
    })
   }
   return
  }
  if(h.spirit&&(!['robin','blackbeard'].includes(baseId(h.spirit))||h.pierce)){
   if(q&&q<1){
    const u=mix(z,x,q),v=mix(w,y,q)-18-19*sin(PI*q)
    glyph(air,captainArt.soul,u,v,0,mint)
    captainArt.wisp(air,u,v+9,t*11,7)
   }
  }
  alpha(air,f,()=>{
   switch(id){
    case 'mowgli':case 'witch':case 'werewolf':case 'shere':
     glyph(air,claw,x-3*d,y-29+progress*18,0,id==='witch'?plum:scarlet);break
    case 'wolf':
     for(let i=0;i<3;i++)a['fables/detail'].leaf(air,x+21*d*progress,y-20+sin(progress*6+i)*12,i%2?1:-1,9)
     break
    case 'lupin':case 'leonidas':case 'genghis':
     slash(from,b.board[h.v].k,phaseAt(age,-160,160),id==='lupin'?plum:gold)
     if(id==='genghis'&&h.amount>=5)j.pennant(air,x+20*d,y-35,-d,t,'#ae2e3a',19)
     break
    case 'loki':
     for(const r of [-1,1])a['fables/detail'].flame(air,x+10*r,y-2,t,1,true)
     break
    case 'michael':
     for(const r of [-1,1])p.wing(air,x+r*3,y-10,r,17,22)
     break
    case 'ahab':
     for(let i=0;i<3;i++)pix(air,x-5+5*i,y-29-8*progress,scarlet[4],2,6-i)
     break
    case 'poseidon':j.splash(air,x,y,progress,h.amount>=4?32:19,mint[4]);break
    case 'hades':if(h.pierce)captainArt.wisp(air,x,y,t*7,round(29*(1-progress)));break
   }
  })
 }
 function play(b,t,still){
  if(b.aid)aid(b,t,still)
  if(still)return
  const {art:a}=battleArt,{alpha}=a.pixels,p=a['ascend/props'],j=a['journeys/detail']
  if(b.type==='cast')for(const key of b.data){
   const u=b.board[key]
   if(!u)continue
   const id=baseId(key),[x,y]=foot(u.k)
   if(id==='alexander')alpha(air,p.span(t,.03,.2,.57,.97),()=>{
    const d=u.foe?-1:1
    line(air,x+12*d,y,x+12*d,y-50,gold[2],2)
    j.pennant(air,x+12*d,y-50,d,t,'#bc2937',20)
   })
   if(id==='tesla')for(const m of scene.marks)if(m.kind==='trap'&&m.id===key)baseRing(air,...foot(m.k),18,4,plum)
  }
  if(b.type==='move')for(const m of b.data.moves){
   if(m.clash){
    if(scene.after[m.id]?.aegis&&scene.events.some(e=>e.phase==='cast'&&baseId(e.id)==='tinker'&&e.target===m.id)){
     const [x,y]=point(m.id,b)
     alpha(air,p.span(t,.41,.52,.79,1),()=>shield(x,y-21,3,gold))
    }
    continue
   }
   const id=baseId(m.source)
   if(id==='frost'||id==='snowqueen'){
    const [x,y]=foot(m.from)
    if(scene.marks.some(g=>g.id===m.source&&g.k===m.from&&['highway','ice'].includes(g.kind)))
     alpha(air,phaseAt(t,.21,.74),()=>{
      for(let i=0;i<5;i++)pix(air,x-18+i*7,y-4+(i*5%9),sky[4],8+i,2)
      j.frostStar(air,x,y-5,round(11*phaseAt(t,.17,.76)))
     })
   }
   if(id==='alexander'&&m.skill){
    const [x,y]=point(m.id,b),d=b.board[m.id].foe?-1:1
    alpha(air,p.span(t,.12,.29,.67,.87),()=>{
     for(const i of [0,1])glyph(air,lead,x-d*(16+i*9),y-6,d===1?1:3,gold)
    })
   }
   if(id==='loki'){
    const [x,y]=point(m.id,b)
    alpha(air,p.span(t,.48,.68,.84,1),()=>glyph(air,bladeMark,x,y-20,2,plum))
   }
  }
  if(b.type==='attack')for(const h of b.data)strike(b,h,t)
  if(b.type==='delayed')for(const h of b.data){
   const [x,y]=foot(h.k)
   if(h.guard)alpha(air,p.span(elapsed,b.contact-152,b.contact,b.contact+135,b.contact+393),()=>{
    p.shield(air,x+(b.board[h.target].foe?-11:11),y-18,13)
   })
   if(h.phase==='palm'&&h.amount===1&&!h.guard)alpha(air,p.span(elapsed,850,1120,1430,1770),()=>{
    a['twelve/detail'].lily(air,x,y-8,2)
    shield(x,y-20,1,gold)
   })
   if(h.phase==='sentence'){
    const mark=state.marks.find(m=>m.id===h.id&&m.kind==='sentence')
    const marked=b.prior[mark?.target]
    if(marked&&marked.id!==h.target){
     const [z,w]=foot(marked.k),q=phaseAt(elapsed,219,b.contact)
     if(q&&q<1)glyph(air,captainArt.soul,mix(z,x,q),mix(w,y,q)-18-16*sin(q*PI),0,mint)
    }
   }
  }
 }
 return {prepare,play}
})()
