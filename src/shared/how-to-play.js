export function setupHowToPlay(getPanels, spriteSource) {
  const trigger = document.querySelector('[data-guide-open]');
  const guide = document.createElement('dialog');
  guide.className = 'how-to-play';
  guide.setAttribute('aria-labelledby', 'guide-heading');
  guide.innerHTML = `
    <div class="guide-header">
      <h2 id="guide-heading" tabindex="-1" autofocus>How to play</h2>
      <form method="dialog"><button class="secondary-button guide-close" aria-label="Close guide"><span aria-hidden="true">×</span></button></form>
    </div>
    <div class="guide-art" aria-hidden="true">
      <div class="guide-actors"></div>
      <div class="guide-packs" hidden><span>Outscale</span><span>Outscale</span></div>
      <span class="guide-balloon"></span>
    </div>
    <div class="guide-caption" aria-live="polite" aria-atomic="true">
      <h3></h3>
      <p></p>
    </div>
    <div class="guide-controls">
      <button type="button" class="secondary-button guide-previous">Previous</button>
      <span class="guide-position"></span>
      <button type="button" class="primary-button guide-next">Next</button>
    </div>`;
  document.body.append(guide);

  const art = guide.querySelector('.guide-art');
  const actors = art.querySelector('.guide-actors');
  const packs = art.querySelector('.guide-packs');
  const balloon = art.querySelector('.guide-balloon');
  const heading = guide.querySelector('.guide-caption h3');
  const caption = guide.querySelector('.guide-caption p');
  const position = guide.querySelector('.guide-position');
  const previous = guide.querySelector('.guide-previous');
  const next = guide.querySelector('.guide-next');
  let panels;
  let page = 0;

  function showPanel() {
    const panel = panels[page];
    art.dataset.scene = panel.scene;
    actors.replaceChildren(...panel.actors.map(id => {
      const actor = new Image();
      actor.alt = '';
      actor.src = spriteSource(id);
      return actor;
    }));
    packs.hidden = panel.scene !== 'recruitment';
    balloon.textContent = panel.dialogue;
    heading.textContent = panel.title;
    caption.textContent = panel.caption;
    position.textContent = `Panel ${page + 1} of ${panels.length}`;
    if (page === 0 && document.activeElement === previous) next.focus();
    previous.disabled = page === 0;
    next.textContent = page === panels.length - 1 ? 'Done' : 'Next';
    guide.scrollTop = 0;
  }

  function step(direction) {
    const destination = page + direction;
    if (destination < 0 || destination >= panels.length) return;
    page = destination;
    showPanel();
  }

  trigger.addEventListener('click', () => {
    panels = getPanels();
    page = 0;
    showPanel();
    guide.showModal();
  });
  trigger.hidden = false;
  guide.addEventListener('close', () => trigger.focus());
  previous.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => {
    if (page === panels.length - 1) guide.close();
    else step(1);
  });
  guide.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    step(event.key === 'ArrowLeft' ? -1 : 1);
  });
}
