const titles = ['Protect the harbor', 'Relight the beacon', 'Bait and hold the Kraken'];

export function render(s) {
  const phase = s.phases[s.active];
  return `<article class="gazette">
    <header>
      <time><span>Monday, </span>Jan 4, 2027</time>
      <strong>OUTSCALE</strong>
      <button data-help>${s.icon('help')} <span>How to play</span></button>
    </header>
    <section class="headline">
      <div><small>Team Draft &nbsp; / &nbsp; No. 13</small>
        <h1>The Kraken</h1>
        <p>Draft a team for all three phases with $14.</p>
      </div>
      <img src="gazette.svg" alt="">
    </section>
    <section class="clues">
      <nav aria-label="Choose a phase">
        ${s.phases.map((p, i) => `<button data-phase="${i}" aria-pressed="${s.active === i}">
          <strong>${i + 1}</strong><span>${titles[i]}</span>
          ${p.picks.length ? `<em>${p.picks.length} ${s.icon('check')}</em>` : ''}
        </button>`).join('')}
      </nav>
      <div class="clue">
        <h2>${titles[s.active]}</h2>
        ${s.active === 0 ? `<div class="options">
          ${s.openings.map((o, i) => `<button data-route="${i}" aria-pressed="${i === s.route}">${o.name}</button>`).join('')}
        </div>` : ''}
        <p>${phase.brief}</p>
        ${s.weights(phase)}
      </div>
      <div class="desk">
        <div><b>$${s.remaining}</b> left <span>of $14</span></div>
        <div class="lineup">${phase.picks.map(c => `<img src="${c.portrait}" alt="${c.name}" title="${c.name}">`).join('')}
          ${phase.picks.length || 'No'} pick${phase.picks.length === 1 ? '' : 's'} in phase ${s.active + 1}
        </div>
        <button data-lock>Lock in ${s.icon('arrow')}</button>
      </div>
    </section>
    <div class="roster-heading">
      <h2>Recruits</h2>
      <button data-sort>${s.icon('sort')} ${{low:'Lowest price', high:'Highest price', alpha:'A to Z'}[s.order]}</button>
    </div>
    <div class="index">
      ${s.cards.map(c => `<button data-card="${c.index}" aria-pressed="${c.slot >= 0}">
        <img src="${c.portrait}" alt="">
        <span>${c.name}<i>${c.slot < 0 ? c.source : 'Phase ' + (c.slot + 1)}</i></span>
        <b>$${c.price}</b> ${s.icon(c.slot < 0 ? 'plus' : c.slot === s.active ? 'close' : 'swap')}
      </button>`).join('')}
    </div>
    <section class="extras">
      <h2>Relics <i>Choose up to one.</i></h2>
      <div>${s.offers.map((o, i) => `<button data-offer="${i}" aria-pressed="${!!o.equipped}">
        ${o.art} ${o.name} <b>$${o.price}</b> ${s.icon(o.equipped ? 'check' : 'plus')}
      </button>`).join('')}</div>
    </section>
  </article>`;
}
