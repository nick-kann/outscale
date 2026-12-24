const sprite = id => new URL(`../../assets/guide/${id}.webp`, import.meta.url).href;

export function teamDraftGuide({ hasOpening, hasBossRule, fullBudget }) {
  return [
    {
      title: hasOpening ? 'Pick your opening' : 'Read the missions',
      caption: hasOpening
        ? 'Choose a Phase 1 approach. The dots show which ratings matter most. More dots means that stat counts for more.'
        : 'Read the three missions and look for the stats each one needs before choosing your heroes.',
      scene: 'rooftop', actors: ['620-spider-man', '490-nightcrawler'],
      dialogue: 'I’ll take the rooftops.',
    },
    {
      title: 'Draft into a phase',
      caption: fullBudget
        ? 'Select a phase, then draft from the shop. All phases share one budget. Spend it all before you lock in.'
        : 'Select a phase, then draft from the shop. All three phases share one budget. You can move picks before locking in.',
      scene: 'briefing', actors: ['97-black-canary', '149-captain-america'],
      dialogue: 'Put me in Phase 2.',
    },
    {
      title: hasBossRule ? 'Check the boss rule' : 'Match heroes to the mission',
      caption: hasBossRule
        ? 'Read the Phase 3 rule before you lock. Check tagged picks and plan around any bonuses or penalties.'
        : 'Think about what each hero does best. Assign heroes to the missions where their strengths matter most.',
      scene: 'showdown', actors: ['638-storm', '423-magneto'],
      dialogue: 'Watch for his magnetic field!',
    },
    {
      title: 'Lock and see how you did',
      caption: 'Lock your lineup to reveal the ratings and see how you scored in each phase. Compare with the daily best, then copy your result to share.',
      scene: 'victory', actors: ['620-spider-man', '149-captain-america'],
      dialogue: 'How’d we do?',
    },
  ];
}

export function gauntletGuide({ fiveFights, ratings }) {
  return [
    {
      title: 'Scout the bosses',
      caption: `Check all ${fiveFights ? 'five' : 'three'} bosses before you start. Tap a boss to see what they test and read their special rule.`,
      scene: 'showdown', actors: ['265-flash-ii', '204-darkseid'],
      dialogue: 'Who’s waiting at the end?',
    },
    {
      title: 'Recruit one hero per pack',
      caption: `Open two packs before the first fight. Keep one hero from each pack. ${ratings}`,
      scene: 'recruitment', actors: ['149-captain-america', '185-colossus'],
      dialogue: 'Let’s open the packs!',
    },
    {
      title: 'Send in a duo',
      caption: fiveFights
        ? 'Choose two heroes. Check their combined totals after abilities and the boss rule. Meet at least two of the three targets to win.'
        : 'Choose two heroes. The weakest of their three tested totals counts three times. Reach the boss’s score target to win.',
      scene: 'duo', actors: ['185-colossus', '638-storm', '423-magneto'],
      dialogue: fiveFights ? 'Two targets. Let’s go!' : 'Let’s hit that target!',
    },
    {
      title: 'Save a fighter for later',
      caption: 'Most heroes can fight twice. Each deployment uses one fight. Keep going after a loss, and rest heroes you’ll need later.',
      scene: 'finale', actors: ['265-flash-ii', '204-darkseid'],
      dialogue: 'I’ve got one fight left.',
    },
  ];
}

export function setupHowToPlay(getPanels, spriteSource = sprite) {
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
