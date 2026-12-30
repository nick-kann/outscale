const meter=(id,n)=>{
 $(id+'Count').innerHTML=n+' <small>/ 5</small>'
 $(id+'Bar').innerHTML=Array.from({length:5},(_,i)=>'<i class="'+(i<n?'':'empty')+'"></i>').join('')
}
function pawn(u,ghost=false,board){
 const {id,k,hp,foe}=u,{x:a,y:b,size}=pose(u,board)
 const state=ghost?' ghost':mode==='plan'&&id===active?' focus inspected':pending?.victim===id?' target':''
 const cells=Array.from({length:cards[id][2]},(_,i)=>'<b class="'+(i<hp?'':'lost')+'"></b>').join('')
 return '<div id="u-'+id+'" class="pawn'+(foe?' foe':'')+state+(!hp?' doomed':'')+'" style="--cast:'+round(valley?25+(a-210)*.047:Math.atan((a-261)/(b-topY+95))*180/PI)+'deg;width:'+size+'px;height:'+size+'px;top:'+round(b)+'px;left:'+round(a)+'px;z-index:'+b+'"><img class="cast" src="'+assets[id]+'" alt=""><div class="foot"></div><img class="sprite" alt="'+heroName(id)+'" src="'+assets[id]+'"><span class="charge '+(u.ready?'lit':'')+'"></span>'+(u.aegis?'<span class="ward">'+u.aegis+'</span>':'')+'<i aria-label="'+hp+' of '+cards[id][2]+' health">'+cells+'</i></div>'
}
function body(board){
 $('bodies').innerHTML=units(board).map(u=>pawn(u,false,board)).join('')
 for(const u of units(board))fitBar($('u-'+u.id),pose(u,board))
 if(playEdition)fighterMotion.mount(board)
 else installIdle()
 meter('left',units(board).filter(u=>u.hp>0&&!u.foe).length)
 meter('right',units(board).filter(u=>u.hp>0&&u.foe).length)
}
function clean(){
 clearWeather()
 for(let ctx of [ground,air,ink])ctx.clearRect(0,0,W,H)
 $('focusMark').hidden=$('cue').hidden=true
 $('cover').style.opacity=0
 $('damage').replaceChildren()
}
function tell(msg){
 if(watching)return
 $('message').hidden=false;$('message').textContent=msg
 clearTimeout(alertTimer);alertTimer=setTimeout(()=>$('message').hidden=true,1700)
}
function footnote(title,info,controls=[]){
 $('desc').classList.remove('compact')
 $('desc').innerHTML='<b>'+title+'</b><span>'+info+'</span>'
 $('tools').replaceChildren()
 for(const [text,fun,style] of controls){
  const el=document.createElement(fun?'button':'span')
  el.textContent=text;el.className=style||(!fun?'hint':'')
  if(fun)el.onclick=()=>{if((!watching||mode==='film')&&!grab)fun()}
  if(style==='go'){
   let c=document.createElement('canvas');c.className='glyph';elementGlyph(c,pointer);el.prepend(c)
  }
  $('tools').append(el)
 }
}
function drawCard(canvas,on){
 const c=canvas.getContext('2d'),w=73,h=117;canvas.width=w;canvas.height=h
 const g=c.createLinearGradient(0,0,0,h)
 for(const [u,col] of [[0,'#29152239'],[.16,'#220e1500'],[.53,'#130d1800'],[.78,'#190f1ab9'],[.89,'#120c18fa'],[1,'#110b15']])g.addColorStop(u,col)
 pix(c,0,0,g,w,h)
 const a=on?'#fff3b6':'#e8be80',b=on?'#ffb648':'#906031'
 c.strokeStyle=b;c.strokeRect(1.5,1.5,70,114)
 c.strokeStyle=a;c.strokeRect(3.5,3.5,66,110)
 for(let i of [0,1])for(let j of [0,1]){
  c.save();c.translate(i?w:0,j?h:0);c.scale(i?-1:1,j?-1:1)
  for(let z=0;z<12;z++){
   pix(c,0,z,'#22131e',max(0,11-z),1)
   pix(c,11-z,z,b,2,1);pix(c,10-z,z,a)
  }
  pix(c,3,3,a,3,3);pix(c,4,4,b)
  pix(c,1,9,a,1,13);pix(c,9,1,a,13)
  c.restore()
 }
 for(let dx=-12;dx<=12;dx++)pix(c,36+dx,87,abs(dx)<2?a:b,1,abs(dx)===0?3:1)
}
let mode='lobby',summons=[],card=null,slot=null,hover=null,orders={},active=null,action='hit',pending=null
let scene=null,serial=0,editTimer,alertTimer,grab=null
let state=null,nextState,profile='rush',deck=starter.slice(),seed,botPlan,hand=[],start={},roster=[]
const watching=false
const unitSize=id=>round(min(49+(baseId(id)==='robin'?4:0),(btm-topY)/7+6+(baseId(id)==='robin'?3:0)))
const foot=k=>feet(X(k),Y(k)),mid=k=>view(X(k)+.5,Y(k)+.5)
const skin=(k,pal,type)=>inlay(X(k),Y(k),pal,type)
const planning=()=>({...start,...Object.fromEntries(summons.map(u=>[u.id,u]))})
const planIndex=()=>boardIndex(start,state.marks,state.teams)
const reservedBy=(k,except)=>Object.entries(orders).some(([id,o])=>id!==except&&destinations(o).includes(k))
const home=()=>freeHomes(start,0,planIndex()).filter(k=>!lookup(planning(),k)&&!reservedBy(k))
const used=id=>summons.some(u=>u.id===id)||orders.odysseus?.passenger===id
const available=(except=null)=>state.teams[0].energy-summons.reduce((n,u)=>n+cards[u.id][1],0)-
 (except!=='odysseus'&&orders.odysseus?.passenger?cards[orders.odysseus.passenger][1]:0)
const slotsLeft=except=>5-roster.length-summons.length-Object.entries(orders).filter(([id,o])=>id!==except&&(o.passenger||o.revive)).length
const canAdd=()=>state.round<=12&&slotsLeft()>0&&home().length>0
const possible=id=>canAdd()&&hand.includes(id)&&!used(id)&&available()>=cards[id][1]
const clearLine=(k,t)=>!blocker(start,k,t,planIndex().tiles)
const homeReason=k=>k==null||X(k)!==0?'Summon on the left edge':lookup(planning(),k)?'That tile is occupied':lookup(start,k+1)?.foe?'A runner threatens that square':'Reserved or blocked'
function choices(id,a){
 const options=legal(start,start[id],state.round,planIndex(),hand)
 if(orders.earhart?.kind==='earhart'&&id!=='earhart'){
  const shot=spotted(start[id],orders.earhart,start)
  if(shot&&!options.some(o=>isBasic(o)&&o.k===shot.k))options.push(shot)
 }
 return options.filter(o=>(a==='skill'?o.skill:!o.skill&&o.kind===a)
  &&destinations(o).every(k=>!lookup(planning(),k)&&!reservedBy(k,id))
  &&(!o.link||!orders[o.link]?.assist||orders[o.link].assist===id)
  &&(!(o.passenger||o.revive)||slotsLeft(id)>0)
  &&(!o.passenger||!summons.some(u=>u.id===o.passenger)&&cards[o.passenger][1]<=available(id)))
}
function sections(){
 $('omens').textContent=''
 preview.dataset.mode=mode
 $('lobby').hidden=$('crest').hidden=mode!=='lobby'
 preview.querySelector('header').hidden=mode==='lobby'
 $('deal').hidden=mode!=='deal'
 $('plan').hidden=mode!=='plan'
 $('story').hidden=!['ready','film','end','inspect','waiting'].includes(mode)
 $('hit').style.display=mode==='plan'||mode==='deal'?'':'none'
 $('watch').textContent=!$('sheet').hidden?'Close':mode==='lobby'?'How to play':mode==='film'?'Replay log':'Guide'
 $('strand').setAttribute('aria-pressed',!valley)
 $('valley').setAttribute('aria-pressed',valley)
 $('strand').disabled=$('valley').disabled=mode==='film'||!$('sheet').hidden
 $('watch').disabled=mode==='ready'
 $('ownSide').disabled=$('theirSide').disabled=!['deal','plan'].includes(mode)
 $('theirSide').textContent=playEdition&&room?'Friend':styles[profile].name.slice(4)
 if(!state||mode==='lobby')return
 $('roundNo').textContent=state.round
 const reveal=mode==='film'||mode==='end'
 $('leftBank').textContent=(reveal?scene.energy[0]:available())+' energy'
 $('rightBank').textContent=reveal&&scene.horses.some(h=>h.foe)?'Concealed':(reveal?scene.energy[1]:state.teams[1].energy)+' energy'
}
function markLanes(marks){
 for(const m of marks)if(m.k!=null)skin(m.k,m.foe?amber:sky,'aim')
 for(const m of marks)if(m.lane!=null)for(let x=0;x<7;x++){
  skin(at(x,m.lane),m.foe?amber:sky,'aim')
 }
}
function render(){
 $('message').hidden=true
 finishEntrance()
 clean();sections()
 if(mode==='lobby'){showLobby();return}
 if(mode==='inspect'){showThreat();return}
 if(mode==='plan'||mode==='deal'){
  body(planning())
  markLanes(state.marks)
  if(mode==='deal'){showHand();dealUI()}
  else{boardOrders();planUI()}
  warnings(state.marks)
  placeTargets()
 }
}

function warnings(marks){
 const palms=marks.filter(m=>m.kind==='palm')
 const signals=[]
 if(palms.length){
  signals.push((palms.length===2?'Both palms':palms[0].foe?'Rival Palm':'Your Palm')+' · 3 damage / Hold 1')
  for(const u of units(start))if(palms.some(m=>m.foe!==u.foe)){
   const o=active===u.id&&pending?pending:orders[u.id]
   const n=u.foe||!o?'3/1':o.kind==='hold'?1:3
   $('u-'+u.id)?.insertAdjacentHTML('beforeend','<span class="palm">−'+n+'</span>')
  }
 }
 for(const m of marks)if(m.k!=null)signals.push(m.kind+' '+label(m.k))
 $('omens').textContent=signals.join(' · ')
}
