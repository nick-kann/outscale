// Shuffle tile positions once. Wrapping a slot never needs a network request.
function start(field) {
  const sheetWidth = 10, sheetHeight = 9;
  const tiles = Array.from({ length: sheetWidth * sheetHeight }, (_, i) => i);
  for (let i = tiles.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  }

  let next = 0;
  function populate(slot) {
    const tile = tiles[next++ % tiles.length];
    const x = tile % sheetWidth, y = Math.floor(tile / sheetWidth);
    slot.style.backgroundPosition = `${x * 100 / (sheetWidth - 1)}% ${y * 100 / (sheetHeight - 1)}%`;
    slot.style.left = (Number(slot.dataset.x) + (Math.random() - .5) * 5) + '%';
    // Allow for the sheet's two-pixel gutters without shrinking the original art.
    slot.style.setProperty('--scale', (.74 + Math.random() * .26) * 68 / 64);
    slot.style.setProperty('--opacity', .49 + Math.random() * .27);
  }

  // Stagger the columns. All slots take the same time from bottom to top,
  // with a little random space around each one for the independent bob.
  const narrow = matchMedia('(max-width:770px)');
  function layout() {
    const columns = narrow.matches ? [11,30,50,70,89] : [5,17,30,43,57,70,83,95];
    const rows = narrow.matches ? 8 : 6;
    const slots = document.createDocumentFragment();
    for (const [column, x] of columns.entries()) {
      const edge = column === 0 || column === columns.length - 1;
      const offset = narrow.matches && edge ? .47 : Math.random();
      for (let row = 0; row < rows; row++) {
        const slot = document.createElement('span');
        slot.dataset.x = x;
        const phase = (row + offset + (Math.random() - .5) * .28 + 1) / rows;
        slot.style.setProperty('--start', -(phase % 1) * 72 + 's');
        slot.style.setProperty('--period', 4.4 + Math.random() * 2.6 + 's');
        slot.style.setProperty('--phase', -Math.random() * 7 + 's');
        populate(slot);
        slots.append(slot);
      }
    }
    field.replaceChildren(slots);
  }
  field.addEventListener('animationiteration', event => {
    if (event.animationName === 'rise') populate(event.target);
  });
  narrow.addEventListener('change', layout);
  layout();

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const toggle = document.querySelector('.motion-toggle');
  let paused = motion.matches;
  function sync() {
    field.classList.toggle('paused', paused || document.hidden);
    toggle.setAttribute('aria-label', paused ? 'Play background animation' : 'Pause background animation');
    toggle.classList.toggle('play-motion', paused);
  }
  toggle.hidden = false;
  toggle.addEventListener('click', () => { paused = !paused; sync(); });
  motion.addEventListener('change', () => { paused = motion.matches; sync(); });
  document.addEventListener('visibilitychange', sync);
  sync();
}

start(document.querySelector('.floaters'));
