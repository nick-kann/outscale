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
 rush:{title:'Aggressive',name:'The Raider',line:'Cheap runners race down open lanes.',advance:2.25,material:.72,guard:.72,bank:.14,
 deck:['mulan','werewolf','david','leonidas','robin','medusa','athena','wukong','blackbeard','nightingale']},
 defense:{title:'Defensive',name:'The Warden',line:'Guards the finish and counterattacks.',advance:.84,material:1.12,guard:1.66,bank:.9,
 deck:['robin','tin','leonidas','athena','blackbeard','odin','david','medusa','ra','werewolf']},
 build:{title:'Strategic',name:'The Regent',line:'Banks energy and advances in formation.',advance:1.25,material:1.16,guard:1.12,bank:1.78,
 deck:['zeus','athena','mulan','david','hercules','ra','leonidas','robin','werewolf','nightingale']}
}
const starter=['mulan','robin','david','leonidas','athena','medusa','blackbeard','odin','zeus','werewolf']
function sampleRival(team,rand){
 const left=Object.keys(fighters).filter(id=>!team.played.includes(id))
 const cap=!team.played.includes(team.captain)&&team.count?[team.captain]:[]
 return cap.concat(sample(left.filter(id=>id!==team.captain),team.count-cap.length,rand))
}
function orderWeight(u,o,board,style,round,marks,index=boardIndex(board)){
 const us=index.sides[+u.foe],them=index.sides[+!u.foe],adv=progressOf(u)
 const k=o.to??u.k,a=u.foe?6-X(k):X(k)
 if(a===6)return 700
 const pressure=them.some(t=>progressOf(t)>=4)
 const wait=style===styles.build&&round<=5&&us.length<3&&!pressure
 let val=(a-adv)*(wait?-1:style.advance*2.7)+(o.kind==='hold'&&wait?2:0)
 if(!o.skill&&o.kind==='walk'&&adv<2&&a<adv)val-=2
 if(o.skill)val-=2
 if(o.kind==='walk'&&style===styles.defense&&us.length>1&&adv===0&&!pressure&&a>adv&&round<8)val-=2.2
 for(const v of them){
  const d=distance(k,v.k),p=progressOf(v)
  if(p===5&&X(k)===(u.foe?6:0)&&Y(k)===Y(v.k))val+=180
  if(p>=3&&d<=cards[u.id][4]**2)val+=(p-2)*1.3*style.guard
  if(d<=cards[v.id][4]**2&&a<4)val-=.9
  if(p>=3&&Y(v.k)===Y(k)&&adv<2)val+=style.guard*3
 }
 if(o.kind==='heal')val+=Math.min(3,cards[o.victim][2]-board[o.victim].hp)*3
 if(o.kind==='shield')val+=them.some(v=>distance(v.k,board[o.victim].k)<=cards[v.id][4]**2)?7:-4
 if(o.kind==='wall')val+=them.some(v=>distance(v.k,u.k)<=cards[v.id][4]**2)?6:-4
 if(o.kind==='seal')val+=progressOf(board[o.victim])===5?210:1
 for(const h of o.hits||[]){
  const v=board[h.victim]
  val+=Math.min(h.amount,v.hp)*2.5+(h.amount>=v.hp?(progressOf(v)===5?250:8):0)+progressOf(v)*.55
 }
 if(marks.some(m=>m.foe!==u.foe&&m.lane===Y(k)))val-=u.hp<=3?22:7
 return val
}
function candidatePlans(view,s,hand,style,rand,width){
 const {round,board,marks}=view,energy=view.teams[s].energy
 const us=mine(board,s),them=mine(board,1-s)
 const options=us.map(u=>legal(board,u,round).map(o=>({o,v:orderWeight(u,o,board,style,round,marks)})))
 const lanes=freeHomes(board,s)
 const cardsLeft=round>12?[]:hand.filter(id=>cards[id][1]<=energy)
 const candidates=[]
 for(let i=0;i<width*4;i++){
  const orders={},drops=[],taken=new Set(),incoming={}
  let value=0,left=energy,tag=''
  const ids=sample(us.map((_,j)=>j),us.length,rand)
  for(const j of ids){
   let best=-Infinity,choice
   for(const {o,v} of options[j]){
    if(taken.has(o.to))continue
    let rank=v+rand()*(i%4===0?1:i%4===1?6:13)
    for(const h of o.hits||[]){
     const prev=incoming[h.victim]||0
     if(prev>=board[h.victim].hp)rank-=350
     else if(prev&&prev+h.amount>=board[h.victim].hp)rank+=15
    }
    if(rank>best){best=rank;choice=o}
   }
   orders[us[j].id]=choice
   if(choice.kind==='walk')taken.add(choice.to)
   for(const h of choice.hits||[])incoming[h.victim]=(incoming[h.victim]||0)+h.amount
   value+=best
  }
  const canBank=round<12&&energy<9&&hand.some(id=>cards[id][1]>energy)
  const save=i%7===6||canBank&&style===styles.build&&i%3===0
  const pool=cardsLeft.slice()
  while(!save&&us.length+drops.length<5){
   let best=-Infinity,chosen
   for(const id of pool)if(cards[id][1]<=left)for(const k of lanes)if(!taken.has(k)){
    const [,cost,hp,atk,range]=cards[id]
    const file=them.filter(v=>Y(v.k)===Y(k))
    const same=us.some(v=>Y(v.k)===Y(k))
    const danger=file.reduce((a,v)=>Math.max(a,progressOf(v)),0)
    let v=hp+atk+range+rand()*9-(same?2:0)
    if(style===styles.rush)v+=(!file.length?5:0)-cost*2
    if(style===styles.defense)v+=range*2+danger*1.8
    if(style===styles.build)v+=cost*1.3+(us.some(t=>distance(t.k,k)<=2)?2:0)
    if(danger>=4)v+=12*style.guard
    if(v>best){chosen={id,k};best=v}
   }
   if(!chosen)break
   const {id,k}=chosen
   drops.push(spawn(id,k,!!s));pool.splice(pool.indexOf(id),1);taken.add(k)
   left-=cards[id][1];value+=best
   if(i%4===2)break
  }
  tag=drops.map(t=>t.id).join(',')||'bank'
  const key=JSON.stringify([drops.map(t=>[t.id,t.k]),Object.keys(orders).sort().map(id=>[id,orders[id].k,orders[id].kind,orders[id].skill])])
  if(!candidates.some(c=>c.key===key))candidates.push({key,tag,orders,drops,value})
 }
 return shortlist(candidates,width,p=>p.value,p=>p.tag)
}
function positionScore(result,view,s,style,plan){
 if(result.winner!==null)return result.winner===-1?0:result.winner===s?5000:-5000
 const {tiles,sides}=boardIndex(result.final),own=sides[s],other=sides[1-s]
 function sideScore(us,them,self){
  let score=0
  const weight=self?style.advance:style.guard
  const staging=self&&style===styles.build&&view.round<6&&us.length<3&&!them.some(v=>progressOf(v)>=4)
  for(const u of us){
   const [,cost,maxHp,atk,r]=cards[u.id],p=progressOf(u)
   const lane=them.some(v=>Y(v.k)===Y(u.k)&&X(v.k)*(u.foe?-1:1)>X(u.k)*(u.foe?-1:1))
   const contact=them.some(v=>distance(u.k,v.k)<=r*r&&!blocker(result.final,u.k,v.k,tiles))
   const value=u.hp*1.7+atk*2+r*1.25+(u.ready?1.65:0)+u.aegis+2
   score+=value*(self?style.material:1)
   score+=p*(staging?-1.2:2.45)*weight+(p>=3?(p-2)*4:0)
   if(p===5&&!lane)score+=55*weight
   if(!lane)score+=p>=3?8*weight:(staging?0:1.6*weight)
   if(contact)score+=2.1
   if(self&&style===styles.defense&&p<=1&&view.round<9&&us.length>1)score+=lane?6:2.5
   if(us.some(t=>t!==u&&distance(t.k,u.k)===1))score+=self&&style===styles.build?2.7:.3
   for(const m of result.marks)if(m.foe!==u.foe&&Y(u.k)===m.lane)score-=3.5
  }
  return score
 }
 let score=sideScore(own,other,true)-sideScore(other,own,false)
 const left=view.teams[s].energy-plan.drops.reduce((a,d)=>a+cards[d.id][1],0)
 if(view.round<12){
  score+=Math.min(left,6)*style.bank
  if(style===styles.build&&own.length&&view.hand.some(id=>cards[id][1]>view.teams[s].energy&&cards[id][1]<=left+3)&&!other.some(v=>progressOf(v)>=4))score+=18
 }
 return score
}
function chooseBot(view,profile,seed){
 const rand=randomStream(seed),s=view.seat,style=styles[profile]
 const ours=candidatePlans(view,s,view.hand,style,rand,10)
 if(ours.length===1)return {orders:ours[0].orders,drops:ours[0].drops}
 const replies=[]
 for(const other of Object.values(styles)){
  const guess=sampleRival(view.teams[1-s],rand)
  const group=candidatePlans(view,1-s,guess,other,rand,5)
  for(let j=0;j<5;j++)replies.push(group[j%group.length])
 }
 const matrix=ours.map(plan=>replies.map(reply=>{
  const result=exchange(view,s?[reply,plan]:[plan,reply])
  return positionScore(result,view,s,style,plan)
 }))
 const {mix}=equilibrium(matrix,32,3)
 let roll=rand(),chosen=ours.at(-1)
 for(let i=0;i<ours.length;i++)if((roll-=mix[i])<=0){chosen=ours[i];break}
 return {orders:chosen.orders,drops:chosen.drops}
}
