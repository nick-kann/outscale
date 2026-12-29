import { sound, cardTap } from '../sounds.js';
import { cards } from './cards.js';

const tick = sound('stat-tick');
const slam = sound('stat-slam');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const mythics = new Set(['odin','ra','buddha','wukong','zeus','reaper']);
const shots = { robin:'#aaf880', david:'#ffbc5e', zeus:'#89dfff', odin:'#b291ff',
  blackbeard:'#ff8354', medusa:'#9aff96', nightingale:'#8ae9e8', ra:'#ffe569', buddha:'#faba54' };
const gold = '#ffcf63', ice = '#75e8ff', lilac = '#bd97ff';
const move = (x,y) => `translate(${x}px,${y}px)`;
const locate = (s,id) => document.querySelector(`.side${s} [data-unit="${id}"] .actor`);
const center = (element) => {
  const {left,top,width,height} = element.getBoundingClientRect();
  return { x:left+width/2, y:top+height/2 };
};

// Run once on entry to formation. Picking a fighter or rotating the phone
// replaces these elements, so the deal never blocks input or replays.
export function animateDeal(round) {
  if (reduced.matches || document.hidden) return;
  const pile = center(document.querySelector('.pile'));
  const cards = document.querySelectorAll(round === 1 ? '[data-hand]' : '[data-hand]:has(.fresh)');
  cards.forEach((card, index) => {
    const p = center(card);
    const back = document.createElement('span');
    back.className = 'card-back';
    back.ariaHidden = 'true';
    card.append(back);
    const timing = {duration: round === 1 ? 440 : 590, delay:index * 95, fill:'backwards'};
    card.animate([
      {transform:move(pile.x-p.x,pile.y-p.y)+' rotate(10deg) scale(.14) rotateY(-180deg)', opacity:0},
      {opacity:1, offset:.12},
      {transform:'translate(-8px,-16px) rotate(-5deg) scale(.85) rotateY(-135deg)', offset:.35},
      {transform:'translateY(-13px) rotateY(-90deg)', offset:.49},
      {transform:'translateY(-6px) scale(1.05) rotateY(0)', offset:.78, filter:'brightness(1.4)'},
      {transform:'none', filter:'none'}
    ],timing);
    back.animate([{opacity:1},{opacity:1,offset:.49},{opacity:0,offset:.5},{opacity:0}],timing)
      .onfinish = () => back.remove();
  });
}

export function previewMove(id,from,deploy) {
  const actor=locate(0,id);
  if (reduced.matches || !actor) return;
  cardTap();
  const p=center(actor);
  const start=move(from.left+from.width/2-p.x,from.top+from.height/2-p.y);
  if (deploy) {
    const card=document.querySelector(`[data-hand="${id}"] .portrait`).cloneNode();
    card.className='flying-card';
    card.style.cssText=`left:${p.x}px;top:${p.y}px;width:${from.width}px;height:${from.height}px`;
    document.querySelector('.match').append(card);
    card.animate([{transform:start+' rotate(-8deg)'},{transform:'translateY(-8px) scale(.55)',filter:'brightness(2)'},{transform:'scale(.05)',opacity:0}],
      {duration:335,easing:'ease-out'}).onfinish=()=>card.remove();
    actor.firstElementChild.animate([{opacity:0},{opacity:0,offset:.42},{opacity:1,filter:'brightness(3)'},{opacity:1}],420);
  } else actor.animate([{transform:start},{transform:'none'}],{duration:280,easing:'ease-out'});
}

// A short, cancellable presentation of a pair of locked choices. The referee
// has already resolved them. No animation can advance or change the rules.
async function play(build) {
  if (reduced.matches || document.hidden) return;
  const stage=document.querySelector('.stage'), layer=stage.querySelector('.fx');
  const stop=new AbortController();
  const { signal }=stop;
  const skip=document.createElement('button');
  skip.textContent='Skip ›';
  skip.className='skip';
  skip.onclick=()=>stop.abort();
  document.querySelector('.round').append(skip);
  stage.classList.add('playing');
  const panel=document.querySelector('.panel');
  panel.inert=true;
  const timers=[], animations=[];
  const at=(ms,fn)=>timers.push(setTimeout(fn,ms));
  const animate=(el,frames,duration,delay=0,easing='ease-out',fill=el.classList.contains('actor')?'none':'both')=>{
    const animation=el.animate(frames,{duration,delay,easing,fill});
    animations.push(animation);
    return animation;
  };
  const point=el=>{
    const origin=stage.getBoundingClientRect(), p=center(el);
    return {x:p.x-origin.left,y:p.y-origin.top};
  };
  const add=(className,p,color)=>{
    const el=document.createElement('div');
    el.className=className;
    el.style.cssText=`left:${p.x}px;top:${p.y}px;color:${color}`;
    layer.append(el);
    return el;
  };
  const burst=(p,color,delay,big=false)=>{
    const count=big ? 14 : 7;
    for(let i=0;i<count;i++) {
      const a=i*6.28/count+.25, d=(big?45:23)+i%3*9;
      const spark=add('spark',p,i%3?color:'#fffde1');
      animate(spark,[{transform:'scale(1.3)',opacity:0},{opacity:1,offset:.09},
        {transform:move(Math.cos(a)*d,Math.sin(a)*d+9)+' rotate(105deg)',opacity:0}],big?460:280,delay);
    }
  };
  const ring=(p,color,delay,kind='halo')=>{
    animate(add(kind,p,color),[{opacity:0,transform:'scale(.3)'},{opacity:1,offset:.25},
      {opacity:0,transform:'scale(1.45)'}],480,delay);
  };
  const label=(p,text,color,delay,duration=640)=>{
    const el=add('pop',p,color);
    el.textContent=text;
    const margin=el.offsetWidth*.61+4;
    el.style.left=Math.max(margin,Math.min(p.x,stage.clientWidth-margin))+'px';
    animate(el,[{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'translateY(-14px) scale(1.2)',offset:.18},
      {opacity:1,offset:.68},{opacity:0,transform:'translateY(-32px)'}],duration,delay);
  };
  const cue=(clip,t)=>at(t,()=>clip(0,signal));
  function cutIn(s,id,t,duration) {
    const p={x:stage.clientWidth/2,y:stage.clientHeight*.08};
    const big=mythics.has(id);
    const el=add('cast'+(big?' mythic':''),p,s?'#ffae9a':'#8dfff0');
    const image=document.querySelector(`.side${s} [data-unit="${id}"] img`).cloneNode();
    el.append(image,document.createTextNode(cards[id].skill));
    animate(el,[{opacity:0,transform:move(s?55:-55,0)},{opacity:1,transform:'none',offset:.18},
      {opacity:1,offset:.8},{opacity:0}],duration,t);
    if (big) {
      animate(add('shade',{x:0,y:0},gold),[{opacity:0},{opacity:1,offset:.25},{opacity:1,offset:.65},{opacity:0}],duration,t);
      cue(slam,t+235);
    } else cue(tick,t+90);
  }
  function bolt(p,q,t,color) {
    const block=add('bolt',p,color);
    const dx=q.x-p.x,dy=q.y-p.y;
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    const path=document.createElementNS(svg.namespaceURI,'path');
    let d='M0 0';
    const len=Math.hypot(dx,dy)||1;
    for(let i=1;i<11;i++) {
      const offset=(i%2?1:-1)*(i%3+1)*Math.min(4,len/35);
      d+=` L${dx*i/11+offset*dy/len} ${dy*i/11-offset*dx/len}`;
    }
    path.setAttribute('d',d+` L${dx} ${dy}`);
    svg.append(path);
    block.append(svg);
    animate(block,[{opacity:0},{opacity:1,offset:.12},{opacity:.7,offset:.6},{opacity:0}],325,t);
  }
  function projectile(from,to,id,t,color,duration) {
    const dx=to.x-from.x,dy=to.y-from.y;
    const angle=` rotate(${Math.atan2(dy,dx)}rad)`;
    const el=add(id==='robin'?'arrow':'shot',from,color);
    animate(el,[{transform:'scale(0)'+angle,opacity:0},{opacity:1,offset:.12},
      {transform:move(dx,dy)+angle,opacity:1,offset:.97},{transform:move(dx,dy)+angle,opacity:0}],duration,t,'linear');
  }
  function attack(s,id,target,t,kind,blocked) {
    const actor=locate(s,id), victim=locate(1-s,target);
    const p=point(actor), q=point(victim), skill=kind!=='basic';
    const color=shots[id] || (id==='reaper'?lilac:gold);
    const dx=q.x-p.x,dy=q.y-p.y;
    const hit=t+270;
    if (blocked && !skill) {
      label(p,blocked==='seal'?'Sealed':'Stopped',lilac,t);
      return;
    }
    // Same-lane opponents are staggered on phones. Turn for cross-lane shots.
    const facing=dx<0?-1:1;
    at(t,()=>actor.style.setProperty('--flip',facing));
    at(t+535,()=>actor.style.removeProperty('--flip'));
    if (id==='wukong' && skill) {
      const clone=add('clone',p,gold);
      clone.append(actor.querySelector('img').cloneNode());
      clone.style.width=actor.clientWidth+'px';
      clone.firstChild.style.transform=`scaleX(${facing})`;
      animate(clone,[{opacity:0},{opacity:1,offset:.15},{transform:move(dx*.9,dy*.95),opacity:1,offset:.82},
        {transform:move(dx,dy),opacity:0}],345,t);
    } else if (shots[id]) {
      animate(actor,[{transform:'none'},{transform:move(-7*facing,-6),offset:.2},
        {transform:move(6*facing,-2),offset:.45},{transform:'none'}],350,t);
      projectile(p,q,id,t+65,color,205);
    } else {
      // Keep enough separation for both silhouettes at the moment of contact.
      const reach=Math.max(.45,1-actor.clientWidth*.52/Math.max(1,Math.hypot(dx,dy)));
      const press=move(dx*reach,dy*reach);
      const tilt=facing;
      animate(actor,[{transform:'none'},{transform:move(-tilt*7,1),offset:.15},
        {transform:move(dx*reach*.57,dy*reach*.57-16),offset:.34},
        {transform:press+` rotate(${tilt*11}deg)`,offset:.50},
        {transform:press,offset:.61},{transform:'none'}],540,t,'ease-in-out');
      at(t,()=>actor.style.zIndex=5);
      at(t+540,()=>actor.style.zIndex='');
      animate(add('slash',q,color),[{opacity:0,transform:'rotate(-110deg) scale(.5)'},{opacity:1,offset:.25},
        {opacity:0,transform:'rotate(45deg) scale(1.22)'}],240,hit-45);
    }
    impact(victim,q,color,hit,blocked,skill);
  }
  function impact(victim,p,color,t,blocked,heavy) {
    if(blocked) return ring(p,ice,t);
    burst(p,color,t,heavy);
    animate(victim,[{filter:'none'},{filter:'brightness(2.5)',offset:.3},{filter:'none'}],210,t);
    animate(victim,[{translate:'0'},{translate:'-4px 1px'},{translate:'4px -2px'},{translate:'0'}],190,t);
  }
  const cancel=()=>stop.abort();
  for(const [target,event] of [[document,'visibilitychange'],[reduced,'change'],[window,'resize']])
    target.addEventListener(event,cancel,{signal});
  try {
    const duration=build({animate,point,burst,ring,label,cue,cutIn,bolt,attack,impact,stage});
    await new Promise(done=>{
      signal.addEventListener('abort',done,{once:true});
      at(duration,done);
    });
  } finally {
    stop.abort();
    timers.forEach(clearTimeout);
    animations.forEach(a=>a.cancel());
    stage.querySelectorAll('.actor').forEach(el=>{
      el.style.zIndex='';
      el.style.removeProperty('--flip');
    });
    panel.inert=false;
    stage.classList.remove('playing');
    layer.replaceChildren();
    skip.remove();
  }
}

export function animateReveal(before, state, entry) {
  return play(({stage,point,animate,ring,burst,label})=>{
    for (const [s,plans] of entry.plans.entries()) for (const action of plans) {
      const [id]=action.split(':');
      const actor=locate(s,id), p=point(actor);
      const existing=before.teams[s].units.find(u=>u.id===id);
      if (existing) {
        if (!s) continue; // Already previewed the local slide.
        const old=point(stage.querySelector(`.side1 [data-pos="${existing.pos}"]`));
        animate(actor,[{transform:move(old.x-p.x,old.y-p.y)},{transform:'none'}],375);
      } else {
        const tone=s?'#ff9759':ice;
        ring(p,tone,60);
        burst(p,tone,120,true);
        if (s) animate(actor,[{opacity:0,transform:'translateY(-30px) scale(.5)'},
          {filter:'brightness(3)',opacity:1,offset:.45},{filter:'none',transform:'none'}],480);
        const gain=state.teams[s].energy-before.teams[s].energy;
        if (gain) label(p,'+'+gain+' ϟ',gold,120,535);
      }
    }
    return state.round<=5 ? 690 : entry.plans[1].length ? 400 : 0;
  });
}

export function animateCombat(state,{events,plans}) {
  return play(({stage,point,animate,ring,burst,label,cue,cutIn,bolt,attack,impact})=>{
    let t=0;
    const cell=(s,pos)=>stage.querySelector(`.side${s} [data-pos="${pos}"]`);
    const hits=events.filter(e=>e.kind==='hit');
    const fromSky=(p)=>({x:p.x-28,y:-5});
    for (const [s,team] of state.teams.entries()) if (team.mark) {
      const shot=hits.find(e=>e.s===s && e.from==='spear');
      const target=shot && locate(1-s,shot.to);
      const p=point(target || cell(1-s,team.mark));
      bolt(fromSky(p),p,t+65,lilac);
      if(target) impact(target,p,lilac,t+140,shot.blocked,true);
      else label(p,'Miss',gold,t);
      cue(tick,t+100);
      t+=480;
    }
    // Present defenses before the attacks they prevent, regardless of seat.
    const moves=plans.flatMap((team,s)=>team.map(plan=>({s,parts:plan.split(':')})));
    const defensive=id=>['leonidas','nightingale','athena','buddha','medusa'].includes(id);
    moves.sort((a,b)=>Number(defensive(b.parts[0]))-Number(defensive(a.parts[0])));
    for(const {s,parts:[id,to,option]} of moves) {
      const actor=locate(s,id), p=point(actor);
      const duration=mythics.has(id)?1000:620;
      cutIn(s,id,t,duration);
      const strikes=hits.filter(e=>e.s===s && e.from===id && e.type!=='basic');
      ring(p,mythics.has(id)?gold:ice,t);
      if(id==='odin') {
        const q=point(cell(1-s,to));
        bolt(p,q,t+230,lilac);
        ring(q,lilac,t+260);
        label(q,'Spear · next turn',lilac,t+350);
      } else if(defensive(id)) {
        const self=id!=='medusa' && (id!=='buddha'||option==='ally');
        const q=point(locate(self?s:1-s,to||id));
        const heal=events.find(e=>e.kind==='heal' && e.s===s && e.id===to);
        const color=heal?'#82ffc3':id==='buddha'?gold:id==='medusa'?'#beff8a':ice;
        ring(q,color,t+100,'barrier');
        burst(q,color,t+120);
        const effect=heal?'+'+heal.amount+' HP':id==='medusa'?'Stopped':id==='buddha'?'Sealed':'Shield';
        label(q,effect,color,t+140,duration-120);
      } else if(id==='zeus') {
        let prior;
        for (const [i,e] of strikes.entries()) {
          const target=locate(1-s,e.to), q=point(target), when=t+230+i*145;
          bolt(prior||fromSky(q),q,when,ice);
          impact(target,q,ice,when+60,e.blocked,true);
          prior=q;
        }
      } else {
        for (const e of strikes) attack(s,id,e.to,t+(mythics.has(id)?230:20),e.type,e.blocked);
      }
      t+=duration;
    }
    // Two overlapping volleys. Nobody leaves the field until both have landed.
    for (const s of [0,1]) {
      const basics=hits.filter(e=>e.s===s && e.type==='basic');
      for (const [i,e] of basics.entries()) attack(s,e.from,e.to,t+i*74,e.type,e.blocked);
      if (basics.some(e=>!e.blocked)) cue(tick,t+270);
      t+=450+Math.max(0,basics.length-1)*74;
    }
    cue(slam,t);
    for (const e of events.filter(e=>e.kind==='damage')) {
      const actor=locate(e.s,e.id), p=point(actor);
      label(p,e.damage?'−'+e.damage:'Guard',e.damage?'#ffb091':ice,t,735);
      if(e.resist||e.absorb) ring(p,ice,t);
      if(!e.hp) {
        animate(actor,[{opacity:1},{opacity:.2,transform:'translateY(9px)'}],530,t,'ease-out','forwards');
      }
    }
    t+=760;
    for(const e of events) {
      if(e.kind==='revive') {
        const actor=locate(e.s,e.id), p=point(actor);
        animate(actor,[{opacity:.2,transform:'translateY(9px)'},{opacity:1,transform:'translateY(-7px)',filter:'brightness(2.2)'},
          {opacity:1,transform:'none',filter:'none'}],540,t+250,'ease-out','forwards');
        cutIn(e.s,'ra',t,1050);
        ring(p,gold,t+145);
        burst(p,gold,t+270,true);
        label(p,'+3 HP',gold,t+355);
        label(point(locate(e.s,'ra')),'−3 HP','#ffb091',t+355);
        t+=1060;
      }
      if(e.kind==='growth') label(point(locate(e.s,e.id)),'+1 ATK',gold,t);
      if(e.kind==='pulse') label(point(locate(e.s,e.id)),'Pulse −'+e.damage,lilac,t);
    }
    if(events.some(e=>e.kind==='pulse'||e.kind==='growth')) t+=650;
    return t;
  });
}
