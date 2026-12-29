import { sound } from '../sounds.js';

const statTick = sound('stat-tick');
const statSlam = sound('stat-slam');

// Follow the foil seam from the right notch to the left edge. Only the
// detached part of the crimp lifts, pivoting at the current tear point.
const seam = [[0,12],[12,9],[19,13],[28,10],[42,12],[47,9],[56,11],[71,8],[82,12],[90,9],[100,11]];
const ripTime = 190;

function tearFoil(wrapper, origin) {
  const pack = document.createElement('div');
  pack.className = 'torn-pack';
  pack.setAttribute('aria-hidden','true');
  Object.assign(pack.style, {
    left:origin.left+'px', top:origin.top+'px', width:origin.width+'px', height:origin.height+'px',
  });
  const pouch = document.createElement('span');
  pouch.className = wrapper.className;
  const seal = pouch.cloneNode();
  pack.append(pouch,seal);
  document.body.append(pack);

  const pull = [];
  const opening = [];
  for (let i=seam.length-1; i>=0; i--) {
    const [x,y] = seam[i];
    const offset = 1 - x/100;
    // Collapse uncut vertices onto the pivot so both polygons interpolate
    // with the same number of points and leave no gap in the attached foil.
    const edge = seam.map(([u,v]) => u<x ? `${x}% ${y}%` : `${u}% ${v}%`).join(',');
    opening.push({offset, clipPath:`polygon(0 0,${x}% 0,${edge},100% 100%,0 100%)`});
    pull.push({
      offset, clipPath:`polygon(100% 0,${x}% 0,${edge})`,
      transformOrigin:`${x}% ${y}%`, transform:`rotate(${-24*offset}deg)`,
    });
  }
  const tear = {duration:ripTime, easing:'cubic-bezier(.42,0,.65,1)', fill:'forwards'};
  pouch.animate(opening,tear);
  seal.animate(pull,tear);
  seal.animate([
    {transform:'rotate(-24deg)', opacity:1},
    {transform:'translate(-27%,-20%) rotate(-34deg)', opacity:1, offset:.45},
    {transform:'translate(-88%,-26%) rotate(-56deg)', opacity:0},
  ],{delay:ripTime,duration:210,fill:'forwards'});
  const drop = pouch.animate([
    {transform:'none', opacity:1},
    {transform:'translate(2%,8%) rotate(3deg)', opacity:1, offset:.38},
    {transform:'translate(9%,47%) rotate(9deg)', opacity:0},
  ],{delay:ripTime,duration:245,fill:'forwards'});
  drop.oncancel = drop.onfinish = () => pack.remove();
}

export function openPack(wrapper, origin, cards) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !wrapper.animate) return;
  tearFoil(wrapper,origin);

  const boxes = Array.from(cards, card => card.getBoundingClientRect());
  cards.forEach((card,i) => {
    const box = boxes[i];
    const x = origin.left + origin.width/2 - box.left - box.width/2;
    const y = origin.top + origin.height*.42 - box.top - box.height/2;
    const scale = Math.min(origin.width/box.width,origin.height/box.height)*.82;
    const delay = ripTime + i*(cards.length > 3 ? 45 : 70);
    const spread = i - (cards.length-1)/2;
    const back = document.createElement('span');
    back.className = 'pack-back';
    back.setAttribute('aria-hidden','true');
    back.textContent = 'OUTSCALE';
    card.append(back);
    const deal = card.animate([
      {transform:`translate(${x}px,${y}px) scale(${scale})`,opacity:0},
      {transform:`translate(${x*.91}px,${y*.9-origin.height*.42}px) rotate(${spread*9}deg) scale(${scale})`,opacity:1,offset:.24},
      {transform:`translate(${x*.19}px,-12%) rotate(${spread*8}deg) scale(.85)`,offset:.48},
      {transform:'translateY(-7%) perspective(850px) rotateY(90deg) scale(.93)',offset:.64},
      {transform:'translateY(-7%) perspective(850px) rotateY(-90deg) scale(.93)',offset:.64},
      {transform:'translateY(1%) perspective(850px) rotateY(0deg) scale(1.012)',offset:.91},
      {transform:'none'},
    ],{duration:460,delay,fill:'backwards'});
    back.animate([{opacity:1},{opacity:0}],{duration:1,delay:delay+294,fill:'both'});
    deal.onfinish = deal.oncancel = () => back.remove();
  });
}

// Lift a copy of the committed card so the reveal always matches the bench.
export function revealRecruit(origin, recruit, land, preview, nextLabel = 'Continue') {
  const stage = document.createElement('dialog');
  stage.className = 'recruit-reveal';
  stage.setAttribute('aria-label', recruit.getAttribute('aria-label') + ' ratings');
  const card = recruit.cloneNode(true);
  card.querySelector('.result-card-meta').remove();
  card.querySelector('.result-card-ability').remove();
  const portrait = card.querySelector('img');
  // The bench uses the original. Keep the pack image underneath until it paints.
  if (preview && preview !== portrait.src) {
    portrait.style.background = `50% 25% / cover url("${preview}")`;
  }
  const next = document.createElement('button');
  next.type = 'button';
  next.className = 'primary-button';
  next.textContent = nextLabel;
  stage.append(card,next);
  recruit.closest('#game').append(stage);
  stage.showModal();
  const hits = new AbortController();

  function finish(event) {
    event.preventDefault();
    hits.abort();
    // Snapshot the portrait before closing the dialog hides its geometry.
    const afterClose = land(portrait);
    stage.close();
    stage.remove();
    afterClose?.();
  }
  stage.onclick = stage.oncancel = finish;

  const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches && card.animate;
  if (motion) liftCard(origin,card,portrait);
  let delay = 300;
  card.querySelectorAll('dd').forEach(value => {
    const strong = Number(value.textContent) >= 5;
    value.parentElement.classList.toggle('standout',strong);
    if (motion) stampRating(card,value,strong,delay,hits.signal);
    delay += strong ? 480 : 220;
  });
}

function liftCard(origin,card,portrait) {
  const box = card.getBoundingClientRect();
  const art = portrait.getBoundingClientRect();
  const x = origin.left + origin.width/2 - box.left - box.width/2;
  const y = origin.top + origin.height/2 - box.top - box.height/2;
  const start = origin.width ? origin.width/box.width : .6;
  card.animate([
    {transform:`translate(${x}px,${y}px) rotate(${Math.sign(x)*6}deg) scale(${start})`,
      clipPath:`inset(0 0 ${box.bottom - art.bottom}px 0 round 12px)`},
    {transform:'translateY(-5px) rotate(-2deg) scale(1.045)',clipPath:'inset(-42px round 12px)',offset:.7},
    {transform:'none',clipPath:'inset(-42px round 12px)'},
  ], {duration:310, easing:'cubic-bezier(.18,.68,.32,1)'});
}

function stampRating(card,value,strong,delay,signal) {
  const tile = value.parentElement;
  // Sync the hit to the squash frame, after the number drops into place.
  const hit = delay + (strong ? 130 : 84);
  const play = strong ? statSlam : statTick;
  play(hit,signal);
  if (strong) {
    tile.animate([
      {backgroundColor:'var(--card-surface)', boxShadow:'none'},
      {backgroundColor:'#ad671b', boxShadow:'inset 0 0 24px #ffdf70', offset:.2},
      {backgroundColor:'#4a341d', boxShadow:'inset 0 0 0 1px #eeba60'},
    ], {delay:hit, duration:430, fill:'backwards'});
    card.animate([
      {transform:'none'},
      {transform:'translateY(5px) scale(1.035) rotate(-.8deg)', offset:.18},
      {transform:'translateY(-3px) scale(1.012) rotate(.5deg)', offset:.44},
      {transform:'translateY(1px)', offset:.7},
      {transform:'none'},
    ], {delay:hit,duration:230});
  }
  value.animate(strong ? [
    {opacity:0, transform:'translateY(-14px) scale(2.7) rotate(-14deg)'},
    {opacity:1, transform:'translateY(-7px) scale(2.05) rotate(-6deg)',offset:.18},
    {transform:'scale(1.32,.76)', color:'#fff',offset:.30},
    {transform:'scale(1.55) rotate(4deg)',offset:.52},
    {transform:'scale(.96)',offset:.8},
    {transform:'none'},
  ] : [
    {opacity:0, transform:'translateY(-6px) scale(1.65) rotate(-6deg)'},
    {opacity:1, transform:'scale(1.18,.86)',offset:.4},
    {transform:'scale(1.15)',offset:.67},
    {transform:'none'},
  ], {delay,duration:strong ? 430 : 210,fill:'backwards'});
}
