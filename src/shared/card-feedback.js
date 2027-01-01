let pressedControl;
let pressedPointer;

document.addEventListener('pointerdown', event => {
  if (!event.isPrimary) return;
  document.documentElement.classList.toggle('touch-input', event.pointerType === 'touch');
  if (event.pointerType !== 'touch') return;
  const control = event.target.closest('button:enabled, summary, .mode-link, a.game');
  if (!control) return;
  const target = control.matches('.primary-button, .results-copy, .action-feedback')
    ? control : control.closest('.shop-card') ?? control;
  pressedControl = target;
  pressedPointer = event.pointerId;
  target.classList.add('is-pressed');
});

function releaseControl(event) {
  if (event.pointerId !== pressedPointer) return;
  pressedControl.classList.remove('is-pressed');
  pressedControl = undefined;
  pressedPointer = undefined;
}

document.addEventListener('pointerup', releaseControl);
document.addEventListener('pointercancel', releaseControl);

// Safari can restore :focus-visible to a tapped card after its dialog closes.
document.addEventListener('keydown', () => document.documentElement.classList.remove('touch-input'));
