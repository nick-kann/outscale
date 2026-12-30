// The chart is a presentation of the daily shop. All actions go through
// shop.js, including the original keyboard, drag, save and lock handlers.
const byId = id => document.getElementById(id);

export function setPhaseArt(encounter, middle) {
  // The same illustrated route appears on new drafts and reopened results.
  const style = document.body.style;
  style.setProperty('--print', `url("${new URL('phases-' + encounter.id + '.webp', import.meta.url)}")`);
  style.setProperty('--middle', (middle + 1) * 25 + '%');
}

export function mountAstrolabe({ encounter, thumbnail, weights, lineup, revised }) {
  const header = document.querySelector('.site-header');
  const briefing = document.querySelector('.draft-briefing');
  const sky = document.createElement('div');
  sky.className = 'chart-hero';
  sky.style.setProperty('--scene', `url("${document.querySelector('.draft-boss-art').src}")`);
  sky.innerHTML = `<h1>${encounter.name.replace(/^The /, '<em>The</em> ')}</h1>`;
  sky.prepend(header);
  briefing.prepend(sky);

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
  if (!revised) byId('shop-instruction').classList.add('sr-only');
  byId('draft-rule').classList.add('sr-only');

  const phases = byId('phases');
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
  document.body.classList.add('chart-active');

  function openings(route) {
    const choices = encounter.jobs.slice(0, 2).map((name, i) => {
      const radio = `<input type="radio" id="route-${i}" name="opening" value="${i}" ${route === i ? 'checked' : ''}
        ${revised ? 'aria-describedby="approach-' + i + '"' : ''}>`;
      const title = `<label>${radio}${short.get(name) ?? name}</label>`;
      if (!revised) return title;
      return `<div class="approach">${title}
        <div id="approach-${i}"><p>${encounter.briefs[i]}</p>${weights(0, i)}</div>
      </div>`;
    });
    return `<div class="chart-openings" role="group" aria-label="Opening approach">${choices.join('')}</div>`;
  }

  function render({ picks, route }, active) {
    const selected = active ? active + 1 : route;
    phases.innerHTML = `<div class="chart-route" role="group" aria-label="Choose a phase">
      ${picks.map((row, i) => `<button id="phase-${i}" data-slot="${i}" data-drop="${i}"
          aria-pressed="${active === i}" aria-label="Phase ${i + 1}, ${names[i]}, ${row.length} assigned">
        <span class="chart-print">
          <span class="chart-portraits">${row.map(thumbnail).join('')}</span>
        </span>
        <span class="chart-number">${numeral[i]}</span>
        <span class="chart-name">${short.get(names[i]) ?? names[i]}</span>
      </button>`).join('')}
    </div>
    <section class="chart-brief" data-drop="${active}" aria-label="Phase ${active + 1}">
      ${active ? `<h2>${names[active]}</h2>` : openings(route)}
      ${active || !revised ? `<p>${encounter.briefs[selected]}</p>${weights(active)}` : ''}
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
    document.body.classList.remove('chart-active');
    byId('draft-game').before(header);
  }
  return { render, finish };
}
