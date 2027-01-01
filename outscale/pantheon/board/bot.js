// Adapted from OUTSCALE outscale/pantheon/general.js on docs/pantheon-board-redesign.
// Keep the original regret solver, bounded sampling and shortlist. Generate and
// evaluate plans for the shared board from a publicView only.
function strategy(regret) {
  const weights = regret.map(x => Math.max(0, x));
  const sum = weights.reduce((a, b) => a + b, 0);
  return weights.map(w => sum ? w / sum : 1 / weights.length);
}

// Each block of columns belongs to a different possible rival hand. Nature
// chooses a block uniformly. The rival can condition its strategy on that
// hand, but our single distribution over rows cannot see which was dealt.
function equilibrium(matrix, iterations = 48, hands = 1) {
  const row = matrix.map(() => 0), col = matrix[0].map(() => 0);
  const width = col.length / hands;
  const mix = row.slice();
  let value = 0;
  for (let k = 0; k < iterations; k++) {
    const p = strategy(row), q = [];
    for (let j = 0; j < col.length; j += width) q.push(...strategy(col.slice(j, j + width)));
    const a = row.map(() => 0), b = col.map(() => 0);
    let mean = 0;
    for (let i = 0; i < row.length; i++) for (let j = 0; j < col.length; j++) {
      const score = matrix[i][j];
      a[i] += score * q[j] / hands;
      b[j] += score * p[i];
      mean += score * p[i] * q[j] / hands;
    }
    for (let i = 0; i < row.length; i++) row[i] += a[i] - mean;
    for (let start = 0; start < col.length; start += width) {
      let local = 0;
      for (let j = start; j < start + width; j++) local += b[j] * q[j];
      for (let j = start; j < start + width; j++) col[j] += local - b[j];
    }
    if (k >= Math.floor(iterations / 2)) {
      value += mean;
      for (let i = 0; i < p.length; i++) mix[i] += p[i];
    }
  }
  const count = Math.ceil(iterations / 2);
  return { mix: mix.map(x => x / count), value: value / count };
}

function sample(list, n, random) {
  const a = list.slice();
  for (let i = 0; i < n && i < a.length; i++) {
    const j = i + Math.floor(random() * (a.length - i));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, n);
}


function shortlist(candidates, limit, score, group) {
  if (candidates.length <= limit) return candidates;
  const ranked = candidates.map(plan => ({ plan, value: score(plan) })).sort((a, b) => b.value - a.value);
  const chosen = new Set(), seen = new Set();
  for (const { plan } of ranked) {
    const key = group(plan);
    if (!seen.has(key)) { seen.add(key); chosen.add(plan); }
    if (chosen.size >= Math.ceil(limit / 2)) break;
  }
  for (const { plan } of ranked) {
    if (chosen.size >= limit) break;
    chosen.add(plan);
  }
  return [...chosen];
}


const styles={
 rush:{title:'Aggressive',name:'The Raider',line:'Runners race ahead with covering fire.',advance:1.55,material:1,guard:1.25,bank:.65,
 deck:['mulan','werewolf','david','leonidas','robin','medusa','athena','wukong','blackbeard','nightingale']},
 defense:{title:'Defensive',name:'The Warden',line:'Guards the finish and counterattacks.',advance:.84,material:1.12,guard:1.66,bank:.9,
 deck:['robin','tin','leonidas','athena','blackbeard','odin','david','medusa','ra','werewolf']},
 build:{title:'Strategic',name:'The Regent',line:'Banks energy and advances in formation.',advance:1.25,material:1.16,guard:1.12,bank:1.78,
 deck:['zeus','athena','mulan','david','hercules','ra','leonidas','robin','werewolf','nightingale']},
 balanced:{title:'Balanced',name:'The Marshal',line:'Pairs a steady advance with cover.',advance:1.2,material:1.1,guard:1.25,bank:1,
 deck:['leonidas','robin','mulan','david','frost','athena','blackbeard','thor','apollo','nightingale']}
}
const personas=Object.values(styles)
const starter=['mulan','robin','david','leonidas','athena','medusa','blackbeard','odin','zeus','werewolf']
function sampleRival(team,rand){
 const left=Object.keys(fighters).filter(id=>!team.played.includes(id))
 const cap=!team.played.includes(team.captain)&&team.count?[team.captain]:[]
 return cap.concat(sample(left.filter(id=>id!==team.captain),team.count-cap.length,rand))
}
// Potential basic volley before the next step. This is a threat estimate,
// not a prediction of committed orders. Search resolves real replies.
function volleyRisk(u,them,board,tiles){
 let damage=0,plate=false
 for(const v of them){
  const d=distance(u.k,v.k)
  if(v.sleep||d>basicRange(v)**2||!eventAllows(tiles.event,v.k,u.k)||basicBlocker(board,v.k,u.k,tiles,v.foe))continue
  damage+=basicPower(v,u.k)
  if(d>1)plate=true
 }
 if(plate&&u.ready&&baseId(u.id)==='tin')damage-=2
 return Math.max(0,damage-u.aegis)
}
// Estimate pressure on the caster and protection already
// in place. Search checks actual volleys, shields, interruptions and traps.
function palmResponse(caster,us,actions){
 let damage=0
 const power=o=>o.hits?.find(h=>h.victim===caster.id)?.amount||0
 for(const choices of actions){
  let best=0
  for(const o of choices)best=Math.max(best,power(o))
  damage+=best
 }
 const lethal=damage>=caster.hp+caster.aegis
 function health(u){
  const plate=u.ready&&baseId(u.id)==='tin'&&distance(u.k,caster.k)>1
  return u.hp+u.aegis+(plate?2:0)
 }
 const runners=us.filter((u,i)=>health(u)<=3&&actions[i].some(o=>o.to!=null&&goalFor(u,o.to)))
 function weight(u,o,w,goal,stop){
  const hp=health(u),type=baseId(u.id)
  if(goal&&hp<=3&&!stop)return 0
  if(o.kind==='hold'){
   // At one heart even Hold is fatal. Keep signature attacks available.
   if(hp<=1)return w-5
   return w+(hp<=3?22:10)
  }
  if(o.skill){
   if(type==='nemo')w+=hp<=3?30:9
   if(o.kind==='wall')w+=us.filter(t=>distance(u.k,t.k)<=1).length*6
   if(o.kind==='shield'||o.kind==='heal'||o.choice==='Life'||o.kind==='michael'){
    w+=runners.some(t=>t.id===o.victim)?40:8
   }
   if(o.kind==='arthur'||o.kind==='joan'||o.kind==='santa')w+=o.targets.length*4
  }
  if(lethal&&power(o))w+=32+power(o)
  return w
 }
 return {weight,lethal,id:caster.id}
}
function orderWeight(u,o,board,style,round,marks,index,exposed){
 const us=index.sides[+u.foe],them=index.sides[+!u.foe],adv=progressOf(u)
 const slide=evolutionRules(index.version)&&!o.skill&&o.kind==='walk'&&marks.some(m=>m.kind==='highway'&&m.k===o.to)
 const k=slide?highwayLanding(u,o.to,marks,t=>index.tiles[t]||index.walls.has(t)):o.to??u.k,a=u.foe?6-X(k):X(k)
 if(a===6)return isCopy(u)?-3:700
 if(o.tileShot){
  const runner=them.find(t=>t.k+forward(t)===o.k)
  return runner&&progressOf(runner)===5&&runner.hp<=o.amount?105:o.amount*.6
 }
 const rushing=style===styles.rush
 let open=true
 const pressure=them.some(t=>progressOf(t)>=4)
 const wait=style===styles.build&&round<=3&&adv>=1&&us.length<3&&!pressure
 let val=(a-adv)*(wait?-1:style.advance*2.7)+(o.kind==='hold'&&wait?2:0)
 if(!o.skill&&o.kind==='walk'&&adv<2&&a<adv)val-=2
 if(evolutionRules(index.version)&&!o.skill){
  const type=baseId(u.id)
  if(u.king&&isBasic(o))val+=us.filter(isCopy).length*4
  if(slide&&k!==o.to&&marks.some(m=>m.kind==='highway'&&m.k===o.to&&m.foe===u.foe))val+=3
  if(type==='frost'&&a>adv&&us.some(v=>progressOf(v)<adv&&Y(v.k)===Y(u.k)))val+=4
  if(type==='monster'&&(!u.arms||!u.eyes)){
   let gain=0
   for(const g of marks)if(g.kind==='grave'&&monsterParts(u,g.k,[g],board).length){
    if(distance(g.k,k)<=4)gain=Math.max(gain,12+(o.part==='eyes'?2:0))
    else if(distance(k,g.k)<distance(u.k,g.k)&&distance(k,g.k)<=9)gain=Math.max(gain,4)
   }
   val+=gain
  }
  for(const t of them)if(baseId(t.id)==='achilles'){
   if(isBasic(o)&&o.victim===t.id){
    if(atHeel(t,u.k))val+=100
    else if(achillesGuards(t,u.k))val-=25
   }
   if(o.to!=null&&atHeel(t,k))val+=8
  }
  // Value only public formation opportunities. Keep the normal incentive
  // to cross, especially when no teammate needs care.
  if(type==='nightingale'){
   const patients=us.filter(v=>v!==u&&hurt(v)&&distance(v.k,u.k)<=4)
   const n=o.kind==='hold'?patients.filter(v=>distance(v.k,u.k)===1).length:Number(patients.length>0)
   val+=4*n
   if(u.rank&&a<5&&us.some(v=>v!==u&&progressOf(v)>a&&distance(v.k,k)<=4))val+=5
  }
  if(type==='mermaid'&&a<5){
   const singing=us.filter(v=>v!==u&&distance(v.k,k)<=songRangeSquared(u))
   if(singing.some(v=>progressOf(v)>a))val+=4
   if(singing.some(v=>hurt(v)))val+=2
  }
  if(type==='santa'&&o.to!=null)for(const v of us)if(v!==u&&hurt(v)&&Y(v.k)===Y(k))val+=3
 }
 if(o.skill)val+=signatureValue(u,o,board,index)-2
 for(const m of marks)if(m.foe!==u.foe){
  if(m.kind==='coffin'&&o.to===m.k)val+=m.pending?15:7
  if(m.kind==='trap'&&o.to===m.k)val-=10
  if(m.kind==='hammer'&&!m.due&&board[m.id]&&(k===m.k||rays[m.k][board[m.id].k].includes(k)))val-=7
 }else if(m.kind==='coffin'&&m.pending&&k===m.k)val-=15
 if(o.kind==='walk'&&style===styles.defense&&us.length>1&&adv===0&&!pressure&&a>adv&&round<8)val-=2.2
 for(const v of them){
  const d=distance(k,v.k),p=progressOf(v)
  if(p===5&&X(k)===(u.foe?6:0)&&Y(k)===Y(v.k))val+=180
  if(p>=3&&d<=basicRange(u)**2)val+=(p-2)*1.3*style.guard
  if(d<=basicRange(v)**2&&a<4)val-=.9
  if(rushing){
   if(p>=3&&d<=basicRange(u)**2&&o.hits?.some(h=>h.victim===v.id))val+=5
   if(Y(v.k)===Y(k)&&a+p<6)open=false
  }
  if(style===styles.build&&p>=3&&adv<=2&&Y(v.k)===Y(k))val+=4
  if(p>=3&&Y(v.k)===Y(k)&&adv<2)val+=style.guard*3
 }
 // Take a clear run. When tied up, shoot to free the next runner.
 if(rushing){
  if(o.hits?.length)val+=4
  if(o.to!=null){
   if(a>adv&&open)val+=a===5?10:4
   if(a===adv&&index.tiles[u.k+forward(u)]&&!index.tiles[k+forward(u)])val+=2
   if(!o.skill&&exposed)val-=9
  }
 }
 if(o.kind==='heal')val+=Math.min(3,maxHearts(board[o.victim])-board[o.victim].hp)*3
 if(o.kind==='shield')val+=them.some(v=>distance(v.k,board[o.victim].k)<=basicRange(v)**2)?7:-4
 if(o.kind==='wall')val+=them.some(v=>distance(v.k,u.k)<=basicRange(v)**2)?6:-4
 for(const h of o.hits||[]){
  const v=board[h.victim]
  val+=Math.min(h.amount,v.hp)*2.5+(h.amount>=v.hp?(progressOf(v)===5?250:8):0)+progressOf(v)*.55
 }
 if(marks.some(m=>!m.due&&m.foe!==u.foe&&m.lane===Y(k)))val-=u.hp<=3?22:7
 return val
}
function candidatePlans(view,s,hand,style,rand,width){
 return tacticalPlans(tacticalBoard(view,s),hand,style,rand,width)
}
function positionScore(result,view,s,style,plan){
 if(result.winner!==null)return result.winner===-1?0:result.winner===s?5000:-5000
 const {tiles,sides}=boardIndex(result.final,result.marks,[],eventAt(view.map,view.round+1)),own=sides[s],other=sides[1-s]
 // Compare every candidate against the same public threat. Looking only
 // at surviving archers would reward leaving the last one alive.
 const counter=style!==styles.rush&&view.teams[1-s].played.some(id=>{
  const t=view.board[uid(id,1-s)]
  return t&&basicRange(t)===3&&progressOf(t)>0
 })
 function sideScore(us,them,self){
  let score=0
  const weight=self?style.advance:style.guard
  // Against a firing line, send sturdy short-range runners around the
  // edges. A central approach can be covered from both flanks.
  // Use deployments known at planning time. Tying this bonus to survivors
  // would make knocking out the last archer look bad for our entire army.
  const flank=self&&style===styles.rush&&view.teams[1-s].played.some(id=>cards[id][4]===3)
  const staging=self&&style===styles.build&&view.round<=3&&us.length<3&&!them.some(v=>progressOf(v)>=4)
  for(const u of us){
   if(isCopy(u)){score+=1.5;continue}
   const atk=cards[u.id][3],r=basicRange(u),p=progressOf(u)
   const lane=them.some(v=>Y(v.k)===Y(u.k)&&X(v.k)*(u.foe?-1:1)>X(u.k)*(u.foe?-1:1))
   const contact=them.some(v=>distance(u.k,v.k)<=r*r&&eventAllows(tiles.event,u.k,v.k)&&!basicBlocker(result.final,u.k,v.k,tiles,u.foe))
   const value=u.hp*1.7+(atk+(u.bonus||0))*2+r*1.25+(u.ready?1.65:0)+u.aegis+2
   if(u.rank)score+=5+3*(u.rank-1)+1.5*result.progress[+u.foe].xp
   // Keep Florence behind a patient while building XP. A clear goal
   // threat or a winning move still outweighs formation.
   if(u.rank&&baseId(u.id)==='nightingale'&&p<5&&us.length>1){
    if(us.some(v=>progressOf(v)>p&&distance(u.k,v.k)<=4))score+=7
    else if(p>=2)score-=4
   }
   score+=value*(self?style.material:1)
   score+=p*(staging&&p>=2?-1.2:2.45)*weight+(p>=3?(p-2)*4:0)
   let exposed=false
   if(style===styles.rush||counter){
    const risk=volleyRisk(u,them,result.final,tiles)
    exposed=risk>=u.hp
    score+=2*r-1.6*Math.min(risk,u.hp)
    if(exposed)score-=8+2*p
    if(flank&&r<3)score+=1.2*(p+u.hp)+2*Math.abs(Y(u.k)-3)+(lane?0:3)
   }
   if(p===5&&!lane)score+=(exposed?15:55)*weight
   if(!lane)score+=p>=3?8*weight:(staging?0:1.6*weight)
   if(contact)score+=2.1
   if(self&&style===styles.defense&&p<=1&&view.round<9&&us.length>1)score+=lane?6:2.5
   if(us.some(t=>t!==u&&distance(t.k,u.k)===1))score+=self&&style===styles.build?2.7:.3
   for(const m of result.marks)if(m.foe!==u.foe){
    if(Y(u.k)===m.lane||X(u.k)===m.column)score-=3.5
    if(m.kind==='palm')score-=4+(u.hp<=3?3:0)
    if(m.kind==='trap'&&m.k===u.k+forward(u))score-=2
    if(m.kind==='hammer'&&m.k===u.k)score-=3
    if(m.kind==='sentence'&&m.target===u.id)score-=Math.min(m.amount,u.hp)*2
    if(m.kind==='duel'&&m.target===u.id)score-=2
   }
   if(u.sleep||u.frozen)score-=3
  }
  return score
 }
 let score=sideScore(own,other,true)-sideScore(other,own,false)
 for(const m of result.marks)if(m.kind==='coffin')score+=(+m.foe===s?1:-1)*(m.pending?11:4)
 const left=result.energy[s]
 if(view.round<12){
  score+=Math.min(left,6)*style.bank
  if(style===styles.build&&own.length&&view.hand.some(id=>cards[id][1]>view.teams[s].energy&&cards[id][1]<=left+3)&&!other.some(v=>progressOf(v)>=4))score+=18
 }
 return score
}
function playablePlan({orders,drops,promote}){
 return {orders,drops,...(promote?{promote}: {})}
}
// Forecast a single plausible identity without reading the other player's
// secret, keeping the sampled world stable throughout a search.
function guessMonte(view,seed){
 const side=1-view.seat,b=view.board
 if(!b[uid('monkey1',side)]&&!b[uid('monkey2',side)])return view
 const bodies=mine(b,side).filter(u=>u.monte)
 if(!bodies.length||bodies.some(u=>u.king))return view
 const guess=bodies[Math.floor(randomStream(Math.imul(seed,0x9e3779b1))()*bodies.length)]
 return {...view,board:{...view.board,[guess.id]:{...guess,king:true}}}
}
function chooseBot(view,profile,seed){
 view=guessMonte(view,seed)
 const rand=randomStream(seed),s=view.seat,style=styles[profile]
 const ours=candidatePlans(view,s,view.hand,style,rand,10)
 if(ours.length===1)return playablePlan(ours[0])
 const replies=[]
 for(const other of personas){
  const guess=sampleRival(view.teams[1-s],rand)
  const group=candidatePlans(view,1-s,guess,other,rand,5)
  for(let j=0;j<5;j++)replies.push(group[j%group.length])
 }
 const matrix=ours.map(plan=>replies.map(reply=>{
  const result=exchange(view,s?[reply,plan]:[plan,reply])
  return positionScore(result,view,s,style,plan)
 }))
 const {mix}=equilibrium(matrix,32,personas.length)
 let roll=rand(),chosen=ours.at(-1)
 for(let i=0;i<ours.length;i++)if((roll-=mix[i])<=0){chosen=ours[i];break}
 return playablePlan(chosen)
}

// Local priors for the shortlist. Normal and higher compare actual outcomes
// against sampled simultaneous replies before committing any of these.
function signatureValue(u,o,board,index){
 const {tiles,sides}=index,us=sides[+u.foe],them=sides[+!u.foe]
 const v=board[o.victim],k=u.k,f=forward(u),type=baseId(u.id)
 const danger=t=>them.some(e=>distance(t.k,e.k)<=basicRange(e)**2)
 const nearGoal=t=>progressOf(t)>=4
 const runner=t=>progressOf(t)===5
 const gain=t=>(X(t)-X(v.k))*f
 const inFront=t=>t.k+forward(t)
 const shooting=t=>us.some(a=>distance(a.k,t.k)<=basicRange(t)**2)
 if(o.kind==='sentence')return 3*Math.min(v.hp,o.amount)
 if(o.kind==='monte')return 6+3*(X(o.real)-X(k))*f
 switch(type){
 case 'hercules':return o.other?6:runner(v)?12:4
 case 'athena':return (distance(board[o.other].k,v.k)===1?3:0)+(danger(board[o.other])?2:0)
 case 'hermes':{
   const open=t=>!them.some(e=>Y(t)===Y(e.k)&&(e.k-t)*f>0)
   const lanes=Number(open(o.to))+Number(open(o.landing))-Number(open(k))-Number(open(v.k))
   if(runner(v)&&open(v.k))return -50
   return 7*lanes+(tiles[k+f]||tiles[v.k+f]?5:0)+(progressOf(u)>=2?2:-4)
  }
 case 'heimdall':return them.some(t=>runner(t)&&Y(t.k)===Y(o.to))?15:-16
 case 'ares':return o.targets.reduce((n,t)=>{
   const e=board[t],shoots=shooting(e),hit=us.some(a=>a!==u&&distance(a.k,e.k)<=basicRange(a)**2&&eventAllows(tiles.event,a.k,e.k)&&!basicBlocker(board,a.k,e.k,tiles,a.foe))
   return n+(shoots&&hit?10:shoots||hit?7:0)
  },0)
 case 'hades':return o.hits.length===2?5:1
 case 'buddha':return them.length*3+them.filter(t=>t.hp<=3).length*2
 case 'medusa':return runner(v)?210:shooting(v)?9:4
 case 'invisible':case 'cheshire':case 'alice':case 'tortoise':return danger(u)?9:-7
 case 'nemo':case 'houdini':return danger(u)&&u.hp<=2?10:-4
 case 'thor':return them.some(t=>inFront(t)===o.k)?5:1
 case 'genie':return o.choice==='Life'?3*Math.min(4,maxHearts(v)-v.hp):
  o.choice==='Power'?danger(v)&&them.some(t=>distance(t.k,v.k)<=basicRange(v)**2)?8:0:gain(o.landing)*7
 case 'odysseus':{
  const p=progressOf(u)
  if(!p||gain(o.k)<0||runner(u))return -8
  return p+cards[o.passenger][1]+gain(o.k)*3+(p>=3?5:0)
 }
 case 'anubis':return 8+cards[o.revive][3]+cards[o.revive][4]
 case 'piper':return o.preview===v.k?-25:basicRange(v)>1?12:4
 case 'tesla':case 'snowqueen':return them.some(t=>[o.k,o.second].includes(inFront(t)))?10:-2
 case 'einstein':return (basicBlocker(board,board[o.link].k,v.k,tiles,u.foe)||distance(board[o.link].k,v.k)>basicRange(board[o.link])**2)?9+(v.hp<=cards[o.link][3]?10:0):-6
 case 'earhart':return us.some(a=>a!==u&&distance(a.k,o.k)<=basicRange(a)**2&&basicBlocker(board,a.k,o.k,tiles,a.foe))?10:-4
 case 'achilles':return evolutionRules(index.version)?(o.to!=null?12:6):v.hp>3&&u.hp>3&&cards[v.id][3]>=2?13:0
 case 'odin':return 4
 case 'spartacus':return v.hp<=2&&(X(v.k)-X(k))*f>=0?7:0
 case 'blackbeard':return o.hits.length>1?4:0
 case 'genghis':return o.hits[0].amount>=4?4:o.hits[0].amount===3?2:-5
 case 'zeus':return o.hits.length>1?4:0
 case 'hannibal':case 'aladdin':case 'minotaur':return o.to!=null?4:0
 case 'alexander':return us.some(t=>distance(t.k,k)===1&&X(t.k)===X(k)&&danger(t))?6:-3
 case 'joan':case 'arthur':return o.targets.filter(id=>danger(board[id])).length*(type==='arthur'?o.targets.length+1:4)
 case 'michael':case 'monster':return danger(v)&&v.hp<=u.hp?9:1
 case 'lupin':case 'bunyan':return 3*v.aegis+(them.some(t=>t.ready&&['athena','leonidas','arthur'].includes(baseId(t.id)))?4:0)
 case 'baba':return danger(v)&&u.hp>v.hp?8:0
 case 'beowulf':case 'mummy':return runner(v)?160:nearGoal(v)?10:2
 case 'wolf':return them.some(t=>Y(t.k)===Y(k)&&t.aegis)?9:index.tiles.cover.size?4:-6
 case 'bigfoot':return danger(v)&&v.hp<=2?11:0
 case 'billy':case 'midas':case 'musashi':return shooting(v)?(type==='billy'&&v.hp<=2?17:10):-5
 case 'hook':return runner(v)?110:basicRange(v)>1?15:4
 case 'ahab':return runner(v)?110:gain(k)>0?6:-4
 case 'cerberus':return them.filter(t=>Math.abs(Y(t.k)-Y(k))<=1&&[1,2].includes((X(t.k)-X(k))*f)).length*6
 case 'jekyll':return !danger(u)&&progressOf(u)>=1&&progressOf(u)<4&&them.some(t=>distance(t.k,k)<=9)?9:-8
 case 'dracula':return hurt(u)?6:0
 case 'gingerbread':return tiles[k+f]&&!them.some(t=>Y(t.k)===Y(o.to))?9:0
 case 'horseman':return runner(v)&&v.hp<=3?110:shooting(v)?3:10
 case 'frost':return tiles[k+f]?.foe!==u.foe&&tiles[k+f]&&u.hp<=2?16:0
 case 'leonardo':case 'pegasus':case 'peter':{
  const slide=gain(o.landing)*5+(danger(v)?6:1)
  return type==='leonardo'&&evolutionRules(index.version)?slide+(o.other?9:0)+(Y(o.landing)===Y(k)?3:0):slide
 }
 case 'merlin':return danger(v)?7+gain(o.landing)*3:0
 case 'loki':return nearGoal(v)||nearGoal(board[o.other])?7:2
 case 'mowgli':return them.some(t=>inFront(t)===o.k)||tiles[o.k]?.foe===u.foe&&danger(tiles[o.k])?9:0
 case 'napoleon':return danger(v)&&v.hp<=2&&them.some(t=>distance(v.k,t.k)===1)?9:0
 case 'perseus':return danger(u)?15:them.some(t=>t.ready&&['beowulf','mummy','sandman'].includes(baseId(t.id))&&distance(t.k,k)<=9)?9:0
 case 'poseidon':return o.targets.reduce((n,id)=>n+(runner(board[id])?110:basicRange(board[id])>1?6:1),0)
 case 'puss':return shooting(v)?6+3*v.aegis:1
 case 'santa':return o.targets.length*4
 case 'holmes':return o.choice===(shooting(v)?'Attack':v.ready&&danger(u)?'Skill':'Move')&&danger(u)?9:2
 case 'suntzu':return 12+(v.hp<=2||board[o.other].hp<=2?7:0)
 case 'mermaid':
  if(evolutionRules(index.version))return us.reduce((score,t)=>t===u||distance(t.k,k)>songRangeSquared(u)?score:
   score+4*Math.min(2,maxHearts(t)-t.hp),0)
  return danger(v)&&v.hp<3?9:0
 case 'sandman':return shooting(v)?10:3
 case 'pigs':return them.some(e=>us.some(a=>distance(a.k,e.k)<=16&&rays[e.k][a.k].includes(o.k)))?8:0
 case 'toothfairy':return v.hp<=2?10:5
 case 'tinker':return them.some(t=>distance(t.k,inFront(v))===1)?8:0
 case 'zorro':return v.ready&&shooting(v)?6:0
 default:return 0 // pure strikes and healing use the hit/HP weights
 }
}
