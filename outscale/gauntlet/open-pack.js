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
    const delay = ripTime + i*70;
    const back = document.createElement('span');
    back.className = 'pack-back';
    back.setAttribute('aria-hidden','true');
    back.textContent = 'OUTSCALE';
    card.append(back);
    const deal = card.animate([
      {transform:`translate(${x}px,${y}px) scale(${scale})`,opacity:0},
      {transform:`translate(${x*.91}px,${y*.9-origin.height*.42}px) rotate(${(i-1)*9}deg) scale(${scale})`,opacity:1,offset:.24},
      {transform:`translate(${x*.19}px,-12%) rotate(${(i-1)*8}deg) scale(.85)`,offset:.48},
      {transform:'translateY(-7%) perspective(850px) rotateY(90deg) scale(.93)',offset:.64},
      {transform:'translateY(-7%) perspective(850px) rotateY(-90deg) scale(.93)',offset:.64},
      {transform:'translateY(1%) perspective(850px) rotateY(0deg) scale(1.012)',offset:.91},
      {transform:'none'},
    ],{duration:460,delay,fill:'backwards'});
    back.animate([{opacity:1},{opacity:0}],{duration:1,delay:delay+294,fill:'both'});
    deal.onfinish = deal.oncancel = () => back.remove();
  });
}
