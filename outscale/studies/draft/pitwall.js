const crest = `<svg aria-hidden="true" viewBox="0 0 50 40" fill="currentColor">
  <path fill-rule="evenodd" d="M12 0h38L38 40H0ZM21 10l-6 20h14l6-20Z"/>
  <path d="M2 0h7L3 20H0Z"/>
</svg>`;

function phaseButton(s,p,i) {
  return `<button data-phase="${i}">
    <em>0${i+1}</em><strong>${['Harbor','Beacon','Kraken'][i]}</strong>
    <small>${p.picks.map(c=>`<img src="${c.portrait}" alt="${c.name}">`).join('') || 'Empty'}</small>
    ${s.weights(p)}
  </button>`;
}

function recruit(s,c) {
  const label = c.slot===s.active ? 'close' : c.slot<0 ? 'plus' : 'swap';
  return `<button data-card="${c.index}" aria-pressed="${c.slot>=0}">
    <img src="${c.portrait}" alt="">
    <span><strong>${c.name}</strong><small>${c.slot<0?c.source:`Phase ${c.slot+1}${c.equipped?' / Relic':''}`}</small></span>
    <b>$${c.price}</b>${s.icon(label)}
  </button>`;
}

export function render(s) {
  const phase=s.phases[s.active];
  return `<div class="pit">
    <header><div>${crest}<b>OUTSCALE</b><span>Team Draft</span></div>
      <div><span>04 JAN 27</span><button data-help>${s.icon('help')}</button></div>
    </header>
    <div class="fixture">
      <img src="${s.boss}" alt="">
      <span>Draft #013</span><h1>The Kraken</h1>
    </div>
    <main>
      <div class="scorebar">
        <div class="cash"><span>Cap left</span><em>$${s.remaining}</em></div>
        ${s.phases.map((p,i)=>phaseButton(s,p,i)).join('')}
        <button data-lock>${s.icon('lock')}<span>Lock</span></button>
      </div>
      <div class="play">
        ${!s.active?`
          <span>Opening</span>
          ${s.openings.map((o,i)=>`<button data-route="${i}"><b>${i?'B':'A'}</b>${o.name}</button>`).join('')}
        `:`<strong>${phase.name}</strong>`}
        <p>${phase.brief}</p>${s.weights(phase)}
      </div>
      <div class="market">
        <h2>Draft board</h2>
        <button data-sort>${s.icon('sort')}${{low:'Price ↑',high:'Price ↓',alpha:'A–Z'}[s.order]}</button>
        <div class="players">${s.cards.map(c=>recruit(s,c)).join('')}</div>
      </div>
      <div class="gear">
        <h2>Relics</h2><span>One per team</span>
        ${s.offers.map((o,i)=>`<button data-offer="${i}" aria-pressed="${!!o.equipped}">${o.art}<span>${o.name}</span><b>${o.equipped?s.icon('check'):'$'+o.price}</b></button>`).join('')}
      </div>
    </main>
  </div>`;
}
