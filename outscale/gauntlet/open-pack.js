// Both halves follow the same torn edge. The backs ride on the actual cards,
// so their final positions follow the responsive grid without a layout swap.
export function openPack(wrapper, origin, cards) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !wrapper.animate) return;
  const seam = '0% 23%, 12% 19%, 19% 25%, 28% 21%, 42% 26%, 47% 20%, 56% 23%, 71% 17%, 82% 22%, 90% 18%, 100% 20%';
  for (const top of [true,false]) {
    const piece = wrapper.cloneNode(true);
    piece.removeAttribute('id');
    piece.inert = true;
    piece.classList.add('torn-pack');
    piece.setAttribute('aria-hidden','true');
    Object.assign(piece.style, {
      left:origin.left+'px', top:origin.top+'px', width:origin.width+'px', height:origin.height+'px',
      clipPath:top ? `polygon(0 0,100% 0,${seam.split(', ').reverse().join(', ')})`
        : `polygon(${seam},100% 100%,0 100%)`,
    });
    document.body.append(piece);
    const tear = piece.animate([
      {transform:'none'},
      {transform:'scale(1.05) rotate(-3deg)',filter:'brightness(1.6)',offset:.23},
      {transform:top?'translate(32%,-19%) rotate(12deg)':'translate(-4%,10%) rotate(-5deg)',opacity:1,offset:.48},
      {transform:top?'translate(90%,-60%) rotate(39deg)':'translate(-16%,55%) rotate(-13deg)',opacity:0},
    ],{duration:320,easing:'ease-out',fill:'forwards'});
    tear.oncancel = tear.onfinish = () => piece.remove();
  }

  const boxes = Array.from(cards, card => card.getBoundingClientRect());
  cards.forEach((card,i) => {
    const box = boxes[i];
    const x = origin.left + origin.width/2 - box.left - box.width/2;
    const y = origin.top + origin.height*.42 - box.top - box.height/2;
    const scale = Math.min(origin.width/box.width,origin.height/box.height)*.82;
    const delay = 85 + i*83;
    const back = document.createElement('span');
    back.className = 'pack-back';
    back.setAttribute('aria-hidden','true');
    back.append(wrapper.querySelector('svg').cloneNode(true));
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
