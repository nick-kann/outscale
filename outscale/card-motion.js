// Snapshot the printed face before a draft action replaces the cards.
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const visible = r => r.width && r.height && r.bottom > 0 && r.top < innerHeight;

export function takeCard(image, anchor = image) {
  if (reduced.matches || !image?.animate) return;
  const box = anchor.getBoundingClientRect();
  if (!visible(box)) return;
  return {box, src:image.currentSrc || image.src};
}

export function accent(node, delay = 0) {
  if (reduced.matches || !node?.animate) return;
  node.animate([
    {scale:'1', filter:'brightness(1)'},
    {scale:'1.045', filter:'brightness(1.3)', offset:.32},
    {scale:'1', filter:'brightness(1)'},
  ], {duration:230, delay, easing:'ease-out'});
}

// When the bench is below the fold, give the portrait a visible landing spot.
function teamReceipt({name, count}) {
  const receipt = document.createElement('div');
  receipt.className = 'team-receipt';
  receipt.setAttribute('aria-hidden','true');
  const slot = document.createElement('span');
  const copy = document.createElement('div');
  const label = document.createElement('small');
  label.textContent = 'Your team · ' + count;
  copy.append(label,name);
  receipt.append(slot,copy);
  document.body.append(receipt);
  const reveal = receipt.animate([
    {opacity:0}, {opacity:1,offset:.15},
    {opacity:1, translate:'0 0',offset:.82}, {opacity:0, translate:'0 8px'},
  ], {delay:100,duration:1050,fill:'backwards'});
  reveal.oncancel = reveal.onfinish = () => receipt.remove();
  return slot;
}

let cancelFlight;
export function flyCard(card, target, recruit) {
  cancelFlight?.();
  document.querySelector('.team-receipt')?.remove();
  if (!card || !target || reduced.matches) return;
  const from = card.box;
  const dest = target.getBoundingClientRect();
  const receipt = recruit && (dest.top + Math.min(66,dest.height/2) > innerHeight || !visible(dest));
  if (receipt) target = teamReceipt(recruit);
  const to = receipt ? target.getBoundingClientRect() : dest;
  if (!visible(to)) return;
  const duration = recruit ? 440 : 330;
  // A square lineup thumbnail returns to a tall portrait. Scale the final
  // artwork uniformly so the last frame matches the shop without a crop jump.
  const returning = target.matches('.shop-portrait img');
  const face = returning ? to : from;
  const start = returning ? Math.min(from.width/to.width, from.height/to.height) : 1;
  const tile = document.createElement('div');
  tile.className = returning ? 'returning-card' : 'flying-card';
  tile.setAttribute('aria-hidden','true');
  const image = new Image();
  image.src = card.src;
  tile.append(image);
  Object.assign(tile.style, {
    left:from.left + (from.width-face.width)/2 + 'px',
    top:from.top + (from.height-face.height)/2 + 'px',
    width:face.width+'px', height:face.height+'px',
  });
  document.body.append(tile);

  const dx = to.left + to.width/2 - from.left - from.width/2;
  const dy = to.top + to.height/2 - from.top - from.height/2;
  const scale = returning ? 1 : Math.min(to.width/from.width,to.height/from.height);
  const tilt = dx < 0 ? -1 : 1;
  const pose = (x,y,angle,size) => `translate(${x}px,${y}px) rotate(${angle}deg) scale(${size})`;
  const flight = tile.animate([
    {transform:pose(0,0,0,start)},
    {transform:pose(dx*.06,dy*.04-14,tilt*4,start*1.035),offset:.19},
    {transform:pose(dx*.66,dy*.52-22,tilt*8,.45*start+.55*scale),offset:.58},
    {transform:pose(dx,dy,0,scale)},
  ],{duration,easing:'cubic-bezier(.25,.55,.32,1)'});
  const landing = duration - 30;
  let arrival;
  if (returning) {
    // The shop keeps its portrait. Only the traveling copy fades away.
    tile.animate([{opacity:1},{opacity:0}], {duration:120, delay:duration-120, fill:'forwards'});
    arrival = target.animate([
      {filter:'brightness(1)'}, {filter:'brightness(1.16)', offset:.35}, {filter:'brightness(1)'},
    ], {duration:200, delay:landing, easing:'ease-out'});
  } else {
    if (target.matches('img')) {
      arrival = target.animate([{opacity:0},{opacity:1}], {duration:90,delay:duration-60,fill:'backwards'});
    }
    accent(target.closest('.result-card-collectible') ?? target, landing);
  }

  const events = new AbortController();
  function finish(cancelled) {
    events.abort();
    tile.remove();
    if (cancelled) {
      flight.cancel();
      if (arrival) arrival.cancel();
      if (receipt) target.parentElement?.remove();
    } else if (receipt) {
      target.append(image);
    }
    cancelFlight = null;
  }
  cancelFlight = () => finish(true);
  flight.onfinish = () => finish(false);
  // Sticky phase buttons and fixed receipts stay put through scroll anchoring.
  if (!receipt && target.matches('img')) {
    const y = scrollY;
    window.addEventListener('scroll', () => {
      if (scrollY !== y) finish(true);
    }, {signal:events.signal});
  }
  window.addEventListener('resize',cancelFlight,{signal:events.signal});
  return landing;
}
