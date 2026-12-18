let pressedCard;
let pressedPointer;

document.addEventListener('pointerdown', event => {
  if (event.pointerType !== 'touch' || !event.isPrimary) return;
  const card = event.target.closest('.shop-card');
  const control = event.target.closest('button:enabled, summary');
  if (!card || !card.contains(control)) return;
  pressedCard = card;
  pressedPointer = event.pointerId;
  card.classList.add('is-pressed');
});

function releaseCard(event) {
  if (event.pointerId !== pressedPointer) return;
  pressedCard.classList.remove('is-pressed');
  pressedCard = undefined;
  pressedPointer = undefined;
}

document.addEventListener('pointerup', releaseCard);
document.addEventListener('pointercancel', releaseCard);
