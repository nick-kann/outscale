const chapters = ['Harbor','Beacon','Kraken'];
const roman = ['I','II','III'];

export function render(s) {
  const phase = s.phases[s.active];
  return `<article class="bookplate">
    <header><b>OUTSCALE</b><span>Team Draft</span><time>4 Jan 2027</time><button data-help>${s.icon('help')}</button></header>
    <div class="spread">
      <section class="story">
        <div class="frontispiece">
          <small>Volume XIII</small>
          <h1><i>The</i> <img src="bookplate-k.svg" alt="K">raken</h1>
          <img class="monster" src="${s.boss}" alt="">
        </div>
        <div class="chapter">
          <small>Chapter ${roman[s.active]}</small>
          <h2>${s.active ? phase.name : 'Protect the harbor'}</h2>
          <p>${phase.brief}</p>
          ${s.active ? '' : `<div class="roads">
            ${s.openings.map((o,i) => `<button data-route="${i}"><i>${i === s.route ? s.icon('check') : ''}</i> ${o.name}</button>`).join('')}
          </div>`}
          ${s.weights(phase)}
        </div>
        <section class="treasure">
          <h3>Relics</h3>
          ${s.offers.map((o,i) => `<button data-offer="${i}" aria-pressed="${o.equipped}">
            ${o.art}<span>${o.name}</span><b>${o.equipped ? s.icon('check') : '$' + o.price}</b></button>`).join('')}
        </section>
        <div class="control">
          <nav aria-label="Choose a phase">
            ${s.phases.map((p,i)=>`<button data-phase="${i}">
              <b>${roman[i]}</b> ${chapters[i]}
              ${p.picks.length ? `<em>${s.icon('check')}${p.picks.length}</em>` : ''}
            </button>`).join('')}
          </nav>
          <footer>
            <strong>$${s.remaining} <i>left</i></strong>
            <div class="selected">${phase.picks.map(c=>`<img src="${c.portrait}" alt="${c.name}" title="${c.name}">`).join('') || 'No picks yet'}</div>
            ${s.weights(phase)}
            <button data-lock>Lock in ${s.icon('arrow')}</button>
          </footer>
        </div>
      </section>
      <section class="company">
        <small>Choose your</small><h2>Company</h2>
        <button data-sort>${s.icon('sort')} ${{low:'Price ↑', high:'Price ↓', alpha:'A–Z'}[s.order]}</button>
        <div class="cameos">
          ${s.cards.map(c=>`<button data-card="${c.index}" aria-pressed="${c.slot >= 0}">
            <span>
              <img src="${c.portrait}" alt="">
              <b>$${c.price}</b>
              ${c.slot >= 0 ? `<em>${roman[c.slot]}</em>` : ''}
            </span>
            ${c.name}
          </button>`).join('')}
        </div>
      </section>
    </div>
  </article>`;
}
