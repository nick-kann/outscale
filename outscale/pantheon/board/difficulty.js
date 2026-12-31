// Loaded by the opt-in duel only. Use a dedicated worker to keep touch input
// and rendering responsive. A reply is accepted only for its original round.
const levelTable={easy:'easy',normal:'tactics',hard:'lookahead',expert:'mcts'}
const levelName=key=>key[0].toUpperCase()+key.slice(1)
let rivalLevel=Object.hasOwn(levelTable,params.get('level'))?params.get('level'):'hard'
const defaultBudget=EXPERT_BUDGET
const labBudget=!playEdition&&[84,168,336,672].includes(Number(params.get('budget')))?Number(params.get('budget')):defaultBudget
let labMethod=levelTable[rivalLevel]
function levelSelect(key){
 if(mode!=='lobby'||!Object.hasOwn(levelTable,key))return
 rivalLevel=key
 labMethod=levelTable[rivalLevel]
 const box=playEdition?$('profiles'):$('levelChoice')
 for(const b of box.children)b.setAttribute('aria-pressed',b.dataset.level===key)
 if(playEdition)return
 const alt=key==='expert'&&labBudget!==defaultBudget
 $('lobbyTitle').textContent=alt?'Expert trial · '+labBudget+' simulations':'Choose your rival'
}
const labWorkerSource=WORKER_CODE
let labWorker=null,labPending=null,labSeq=0,workerUnavailable=false
function unlockLab(){
 $('dock').inert=false;$('hit').inert=false
 $('watch').disabled=false
}
function cancelLab(){
 if(labPending){
  clearTimeout(labPending.watchdog)
  clearTimeout(labPending.notify)
  if(labPending.wait)unlockLab()
  // An abandoned round cannot consume CPU or hold up a new duel.
  labWorker?.terminate()
  labWorker=null
 }
 labPending=null
}
function receiveLab(reply){
 const req=labPending
 if(!req||req.id!==reply.id||req.original!==state)return
 clearTimeout(req.watchdog)
 clearTimeout(req.notify)
 botPlan=reply.plan
 preview.dataset.bot=labMethod
 preview.dataset.botMs=String(reply.time)
 preview.dataset.modeOfSearch=reply.mode
 labPending=null
 if(req.wait){unlockLab();$('message').hidden=true;reveal()}
}
function localLab(){
 if(labWorker)labWorker.terminate()
 labWorker=null
 workerUnavailable=true
 const req=labPending
 if(!req)return
 const begin=performance.now()
 const plan=chooseLevel(...req.args)
 receiveLab({id:req.id,plan,time:performance.now()-begin,mode:'fallback'})
}
// Build the worker only when a game starts. Reuse it across rounds.
function makeLabWorker(){
 let src
 try{
  src=URL.createObjectURL(new Blob([labWorkerSource],{type:'text/javascript'}))
  const worker=labWorker=new Worker(src)
  worker.onmessage=e=>receiveLab(e.data)
  worker.onerror=e=>{e.preventDefault();if(worker===labWorker)localLab()}
 }catch{labWorker=null}
 finally{if(src)URL.revokeObjectURL(src)}
}
function setupLab(){
 const box=$('crest').lastElementChild
 box.id='levelChoice'
 box.setAttribute('role','group')
 box.setAttribute('aria-label','Difficulty')
 box.replaceChildren()
 for(const key of Object.keys(levelTable)){
  const b=document.createElement('button')
  b.dataset.level=key
  b.innerHTML='<canvas class="glyph"></canvas>'+levelName(key)
  elementGlyph(b.firstChild,pointer)
  b.onclick=()=>levelSelect(key)
  box.append(b)
 }
 levelSelect(rivalLevel)
}
function requestLab(){
 cancelLab()
 botPlan=null
 const args=[labMethod,publicView(state,1),profile,seed+state.round*371,rivalDeck().slice(),null,labBudget]
 const req=labPending={id:++labSeq,original:state,args,wait:false}
 if(!labWorker&&!workerUnavailable)makeLabWorker()
 if(!labWorker){localLab();return}
 req.watchdog=setTimeout(()=>{if(req===labPending)localLab()},12000)
 try{labWorker.postMessage({id:req.id,args})}catch{localLab()}
}
function awaitLab(){
 if(botPlan)return false
 if(!labPending||labPending.wait)return true
 labPending.wait=true
 stopTimer()
 $('dock').inert=$('hit').inert=true;$('watch').disabled=true
 labPending.notify=setTimeout(()=>tell('Rival is planning…'),150)
 return true
}
if(playEdition)$('crest').lastElementChild.remove()
else setupLab()
