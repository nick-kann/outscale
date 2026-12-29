const titles = ['Protect the harbor', 'Relight the beacon', 'Bait the Kraken'];
const sections = ['Harbor','Beacon','Kraken'];

const compass = `<svg viewBox="-25 -25 50 50" fill="none" stroke="currentColor" aria-hidden="true">
  <circle r="17"/><circle r="14" stroke-width=".6"/>
  ${[0,90,180,270].map(angle => `<g transform="rotate(${angle})">
    <path d="M0-24 5-5 0 0-5-5Z" fill="#091624"/><path d="M0-24 5-5 0 0Z" fill="currentColor"/>
    <path d="m4-4 10-10-4 9Z" fill="currentColor" stroke="none"/></g>`).join('')}
  <circle r="3.5" fill="#091624"/>
</svg>`;

function mast(s) {
  const wordmark = s.style === 'pulp' || s.style === 'panorama'
    ? `<img src="${s.logo}" alt="OUTSCALE">` : `<strong>${compass} OUTSCALE</strong>`;
  return `<header>${wordmark}<b>Team Draft <span>№ 13</span></b>
    <time>Jan 4, 2027</time><button data-help>${s.icon('help')}</button></header>`;
}

function chapters(s) {
  return `<nav aria-label="Choose a phase">
    ${s.phases.map((p,i) => `<button data-phase="${i}" title="${i ? p.name : titles[i]}">
      <span class="engraving"></span>
      <span class="number"><i>${s.style === 'astrolabe' ? ['I','II','III'][i] : i+1}</i></span>
      <span class="title">${titles[i]}</span>
      <span class="assigned">${p.picks.map(c =>
        `<img src="${c.portrait}" alt="${c.name}" title="${c.name}">`).join('')}</span>
      ${s.style === 'panorama' ? s.weights(p) : ''}
    </button>`).join('')}
  </nav>`;
}

function brief(s) {
  const p = s.phases[s.active];
  return `<section class="brief" aria-live="polite">
    ${s.active ? `<strong>${p.name}</strong>` : `<div class="routes">${s.openings.map((o,i)=>
      `<button data-route="${i}" title="${o.name}" aria-label="${o.name}">
        <i>${s.route === i ? s.icon('check') : ''}</i>${i ? 'Fortify the fleet' : 'Evacuate the harbor'}
      </button>`).join('')}</div>`}
    <p>${p.brief}</p>
    ${s.weights(p)}
  </section>`;
}

function rail(s) {
  return `<div class="rail">
    <strong>$${s.remaining}<small> left</small></strong>
    <div class="switch">${s.phases.map(({picks},i) => `<button data-phase="${i}" aria-label="${titles[i]}, ${picks.length} picked">
      <span>${sections[i]}</span><b>${i+1}</b>${picks.length ? `<img src="${picks[0].portrait}" alt="">` : ''}
    </button>`).join('')}</div>
    <button data-lock>${s.icon('lock')}Lock<span> lineup</span></button>
  </div>`;
}

// Keep the shop markup and short source labels from the January 4 Team Draft.
const origins = {
  aladdin:'Arabian Nights', einstein:'Physicist', shere:'Kipling', jekyll:'Stevenson',
  perseus:'Greek myth', bigfoot:'Folklore', apollo:'Greek myth', ares:'Greek myth', genie:'Arabian Nights',
};

function character(s,c) {
  const chosen = c.slot >= 0;
  const expensive = !chosen && c.price > s.remaining;
  const action = chosen ? (c.slot === s.active ? 'Remove' : 'Move to P' + (s.active + 1))
    : expensive ? 'Over budget' : '<span aria-hidden="true">+</span> Draft';
  return `<article class="shop-card price-tier ${chosen ? 'chosen' : expensive ? 'expensive' : ''}" data-price="${c.price}">
    <div class="shop-portrait">
      <img src="${c.portrait}" alt="" draggable="false">
      ${chosen ? `<span class="assigned-phase">✓ Phase ${c.slot + 1}${c.equipped ? ' ★' : ''}</span>` : ''}
    </div>
    <div class="shop-content">
      <div class="shop-title"><h3 class="recruit">${c.name}</h3>
        <p class="shop-meta">${origins[c.id] ?? c.source}</p><strong>$${c.price}</strong>
      </div>
      <button class="secondary-button" data-card="${c.index}">${action}</button>
    </div>
  </article>`;
}

function shop(s) {
  return `<section class="shop">
    <div class="counter">
    ${s.style === 'astrolabe' ? '' : rail(s)}
    <div class="tools"><h2>${s.style === 'astrolabe' ? 'Crew' : 'Recruits'}</h2>
      <button data-sort>${s.icon('sort')}${{low:'Price ↑',high:'Price ↓',alpha:'A–Z'}[s.order]}</button>
      <aside><strong>Relics</strong>${s.offers.map((o,i) => `<button data-offer="${i}" aria-pressed="${o.equipped}" title="${o.name}">
        ${o.art}<b>${o.equipped ? '✓' : '$'+o.price}</b></button>`).join('')}</aside>
    </div>
    </div>
    <div id="cards" class="shop-grid printed">${s.cards.map(c => character(s,c)).join('')}</div>
  </section>`;
}

export function render(s) {
  const title = `<h1><em>The</em> Kraken${s.style === 'pulp' ? '!' : ''}</h1>`;
  const banner = `<div class="sky">${mast(s)}${title}</div>`;
  const layouts = {
    hightide: () => `${banner}${chapters(s)}${brief(s)}${shop(s)}`,
    pulp: () => `${banner}<div class="comic">${chapters(s)}${brief(s)}</div>${shop(s)}`,
    astrolabe: () => `<div class="chart">${banner}${chapters(s)}${brief(s)}${rail(s)}</div>${shop(s)}`,
    panorama: () => `<div class="mural">${mast(s)}${title}${chapters(s)}</div>${brief(s)}${shop(s)}`,
  };
  return `<main class="voyage ${s.style}" style="--boss:url('${s.boss}')">
    <div class="atmosphere" aria-hidden="true"></div>${layouts[s.style]()}
  </main>`;
}
