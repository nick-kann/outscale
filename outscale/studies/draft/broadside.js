const compass = `<svg viewBox="-25 -25 50 50" fill="none" stroke="currentColor" aria-hidden="true">
  <circle r="17"/><circle r="14" stroke-width=".5"/>
  ${[0,90,180,270].map(r => `<g transform="rotate(${r})">
    <path d="M0-24 5-5 0 0-5-5Z" fill="#091624"/><path d="M0-24 5-5 0 0Z" fill="currentColor"/>
    <path d="m4-4 10-10-4 9Z" fill="currentColor" stroke="none"/>
  </g>`).join('')}
  <circle r="3.5" fill="#091624"/>
</svg>`;

function legend(s, card) {
  const { index, portrait, slot, price, name, source } = card;
  return `<button data-card="${index}" class="legend ${slot >= 0 ? 'enlisted' : ''}" title="${name} · ${source}">
    <img src="${portrait}" alt="">
    <span class="bounty">$${price}</span>
    <span class="identity">${slot >= 0 ? `<small>${card.equipped ? s.offers.find(o => o.equipped).art : s.icon('check')} Phase ${slot+1}</small>` : ''}${name}</span>
  </button>`;
}

export function render(s) {
  const current = s.phases[s.active];
  const mission = s.active === 0 ? s.openings[s.route] : current;
  return `<div class="broadside" style="--print:url('${s.boss}')">
    <div class="scene">
      <header>
        <strong>${compass} OUTSCALE</strong>
        <span>Team Draft &nbsp; / &nbsp; #13</span>
        <time>04 JAN 2027</time>
        <button data-help aria-label="How to play">${s.icon('help')}</button>
      </header>
      <section>
        <h1><em>The</em> Kraken</h1>
        <h2>Phase 0${s.active+1} &nbsp; / &nbsp; ${s.active ? current.name : 'Protect the harbor'}</h2>
        ${s.active ? '' : `<div class="routes">${s.openings.map((option,i) => `
          <button data-route="${i}" aria-pressed="${i === s.route}">${option.name}</button>`).join('')}</div>`}
        <p>${mission.brief}</p>
        ${s.weights(mission)}
      </section>
    </div>
    <nav aria-label="Draft controls">
      <div>
        ${s.phases.map(({picks},i) => `<button data-phase="${i}" aria-pressed="${i === s.active}">
          <b><i>0${i+1}</i></b>
          <span>${['Harbor','Beacon','Kraken'][i]}</span>
          <span class="crew">${picks.length ? picks.map(({portrait, name}) => `<img src="${portrait}" alt="${name}" title="${name}">`).join('') : s.icon('plus')}</span>
        </button>`).join('')}
        <span class="cash">$${s.remaining}<small>left</small></span>
        <button data-lock>${s.icon('lock')} Lock<span> lineup</span></button>
      </div>
    </nav>
    <section class="dock">
      <div class="manifest">
        <h2>Recruit<span> your crew</span></h2>
        <button data-sort>${s.icon('sort')}${{low:'Price ↑',high:'Price ↓',alpha:'Name'}[s.order]}</button>
        <div class="cargo">
          <span>Relics</span>
          ${s.offers.map(({name,art,price,equipped},i) => `<button data-offer="${i}" aria-label="${name}, $${price}" aria-pressed="${!!equipped}" title="${name}">${art}<b>$${price}</b></button>`).join('')}
        </div>
      </div>
      <div class="cast">${s.cards.map(c => legend(s,c)).join('')}</div>
    </section>
  </div>`;
}
