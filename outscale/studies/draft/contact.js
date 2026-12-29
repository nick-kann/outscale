const mark = `<svg viewBox="0 0 64 58" aria-hidden="true">
  <g fill="none" stroke="currentColor" stroke-width="5">
    <ellipse cx="20" cy="29" rx="16" ry="26"/>
    <ellipse cx="32" cy="29" rx="16" ry="26"/>
    <ellipse cx="44" cy="29" rx="16" ry="26"/>
  </g>
</svg>`;

function portrait(c) {
  return `<button data-card="${c.index}" aria-pressed="${c.slot>=0}">
    <img alt="" src="${c.portrait}">
    ${c.slot>=0?`<em>P${c.slot+1}${c.equipped?' + relic':''}</em>`:''}
    <span>${c.name.replace("Frankenstein","Franken&shy;stein")}<b>$${c.price}</b></span>
  </button>`;
}

function assignment(p,i,s) {
  return `<button data-phase="${i}">
    <span>0${i+1}</span>
    <div>
      <b>${i?p.name:'Protect the harbor'}</b>
      ${s.weights(p)}
    </div>
    <small>${p.picks.map(c=>`<img src="${c.portrait}" alt="${c.name}">`).join('') || s.icon('plus')}</small>
  </button>`;
}

export function render(s) {
  const phase=s.phases[s.active];
  return `<div class="contact">
    <header>
      <strong>${mark}OUTSCALE</strong><span>Team Draft</span>
      <time datetime="2027-01-04">04.01.27</time>
      <button data-help>${s.icon('help')}</button>
    </header>
    <div class="exhibit">
      <h1>The Kraken<sup>№13</sup></h1>
      <button data-sort>${s.icon('sort')}${{low:'Price ↑',high:'Price ↓',alpha:'Name'}[s.order]}</button>
    </div>
    <main>
      <div class="captions">
        <aside>
          <div class="status"><span><strong>$${s.remaining}</strong> / $14</span>
            <button data-lock>Lock lineup${s.icon('arrow')}</button>
          </div>
          <div class="assignments">${s.phases.map((p,i)=>assignment(p,i,s)).join('')}</div>
        </aside>
        <div class="choices">
          ${s.active===0 ? s.openings.map((o,i)=>`<button data-route="${i}"><span></span>${o.name}</button>`).join('') : `<b>${phase.name}</b>`}
          <p>${phase.brief}</p>
          ${s.weights(phase)}
        </div>
        <div class="equipment">
          <h2>Relics</h2>
          ${s.offers.map((o,i)=>`<button data-offer="${i}" aria-pressed="${!!o.equipped}">${o.art}${o.name}<span>${o.equipped?'Equipped':'$'+o.price}</span></button>`).join('')}
        </div>
      </div>
      <div class="wall">${s.cards.map(portrait).join('')}</div>
    </main>
  </div>`;
}
