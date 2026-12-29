// The chart is a presentation of the daily shop. All actions go through
// shop.js, including the original keyboard, drag, save and lock handlers.
const byId = id => document.getElementById(id);

export function mountAstrolabe({ encounter, middle, date, label, thumbnail, weights, lineup }) {
  const header = document.querySelector('.site-header');
  const mark = header.querySelector('.wordmark');
  const logo = mark.querySelector('img');
  const modes = header.querySelector('.mode-nav');
  const briefing = document.querySelector('.draft-briefing');
  const sky = document.createElement('div');
  sky.className = 'chart-hero';
  sky.style.setProperty('--scene', `url("${document.querySelector('.draft-boss-art').src}")`);
  sky.innerHTML = `<h1>${encounter.name.replace(/^The /, '<em>The</em> ')}</h1>`;
  sky.prepend(header);
  briefing.prepend(sky);

  // Keep the home link and the original sound and help buttons intact.
  mark.innerHTML = '<img src="./outscale/brand/kraken.png" width="36" height="36" alt="">OUTSCALE';
  const games = document.createElement('details');
  games.className = 'chart-games';
  games.innerHTML = `<summary>Team Draft <span>${label.replace('#', '№ ')}</span></summary>
    <div><time>${date}</time></div>`;
  modes.before(games);
  games.lastElementChild.append(modes);
  games.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      games.open = false;
      games.firstElementChild.focus();
    }
  });
  function dismiss(event) {
    if (!games.contains(event.target)) games.open = false;
  }
  document.addEventListener('click', dismiss);
  games.addEventListener('focusout', event => {
    if (event.relatedTarget && !games.contains(event.relatedTarget)) games.open = false;
  });

  byId('shop-title').textContent = 'Crew';
  const sort = byId('sort');
  const options = Array.from(sort.querySelectorAll('input'), input =>
    `<option value="${input.value}">${input.parentElement.textContent}</option>`);
  sort.removeAttribute('role');
  sort.removeAttribute('aria-label');
  sort.innerHTML = `<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M1 4h16M1 9h11M1 14h6" stroke="currentColor" stroke-width="2"/></svg>
    <select aria-label="Sort crew">${options.join('')}</select>`;
  const relics = byId('relics');
  if (relics) sort.after(relics);
  // Only the crew controls stick above the scrolling cards.
  sort.closest('.shop-heading').after(byId('draft-hint'));
  const bar = byId('draft-budget');
  byId('shop-instruction').classList.add('sr-only');
  byId('draft-rule').classList.add('sr-only');

  const phases = byId('phases');
  // Each boss print follows the calendar order: opening, three middles, finale.
  phases.style.setProperty('--print', `url("${new URL('phases-' + encounter.id + '.webp', import.meta.url)}")`);
  const tiles = [0, middle + 1, 4];
  const names = [encounter.opening, encounter.jobs[2], encounter.jobs[3]];
  const numeral = ['I', 'II', 'III'];
  const short = new Map([
    ['Route the last evacuation boats', 'Evacuate the harbor'],
    ['Bait and hold the Kraken', 'Bait the Kraken'],
  ]);

  const observer = window.IntersectionObserver && new IntersectionObserver(([entry]) => {
    bar.classList.toggle('show-weights', entry.boundingClientRect.bottom <= 0);
  });
  observer?.observe(phases);
  document.body.classList.add('astrolabe');

  function render({ picks, route }, active) {
    const selected = active ? active + 1 : route;
    phases.innerHTML = `<div class="chart-route" role="group" aria-label="Choose a phase">
      ${picks.map((row, i) => `<button id="phase-${i}" data-slot="${i}" data-drop="${i}"
          aria-pressed="${active === i}" aria-label="Phase ${i + 1}, ${names[i]}, ${row.length} assigned">
        <span class="chart-print" style="background-position:${tiles[i] * 25}% center">
          <span class="chart-portraits">${row.map(thumbnail).join('')}</span>
        </span>
        <span class="chart-number">${numeral[i]}</span>
        <span class="chart-name">${short.get(names[i]) ?? names[i]}</span>
      </button>`).join('')}
    </div>
    <section class="chart-brief" data-drop="${active}" aria-label="Phase ${active + 1}">
      ${active ? `<h2>${names[active]}</h2>` : `<div class="chart-openings" role="group" aria-label="Opening approach">
        ${encounter.jobs.slice(0, 2).map((name, i) => `<label>
          <input type="radio" id="route-${i}" name="opening" value="${i}" ${route === i ? 'checked' : ''}>
          ${short.get(name) ?? name}</label>`).join('')}
      </div>`}
      <p>${encounter.briefs[selected]}</p>${weights(active)}
    </section>
    ${picks[active].length ? lineup(picks[active], active) : ''}`;

    byId('tabs').innerHTML = picks.map((row, i) =>
      `<button id="tab-${i}" data-slot="${i}" aria-pressed="${active === i}" title="${names[i]}"
        aria-label="Draft into phase ${i + 1}, ${names[i]}, ${row.length} assigned">
        ${i + 1}${row.length ? thumbnail(row[0]) : ''}
      </button>`).join('');
  }

  function finish() {
    observer?.disconnect();
    document.removeEventListener('click', dismiss);
    document.body.classList.remove('astrolabe');
    games.replaceWith(modes);
    mark.replaceChildren(logo);
    byId('draft-game').before(header);
  }
  return { render, finish };
}
