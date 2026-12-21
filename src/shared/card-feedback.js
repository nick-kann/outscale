let pressedControl;
let pressedPointer;

document.addEventListener('pointerdown', event => {
  if (event.pointerType !== 'touch' || !event.isPrimary) return;
  const control = event.target.closest('button:enabled, summary, .mode-link');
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
