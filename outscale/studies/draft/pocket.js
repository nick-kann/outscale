const orderNames = {low:'Price ↑', high:'Price ↓', alpha:'A–Z'};

function token(c) {
  const taken = c.slot >= 0;
  return `<button data-card="${c.index}" aria-pressed="${taken}">
    <span class="token"><img src="${c.portrait}" alt="">
      <strong>${taken ? 'P' + (c.slot + 1) : '$' + c.price}</strong>
    </span>${c.name.replace("Frankenstein","Franken&shy;stein")}
  </button>`;
}

export function render(s) {
  const phase = s.phases[s.active];
  return `<header class="sky">
    <div class="top"><strong>OUTSCALE</strong><span>Team Draft #13</span>
      <button data-help aria-label="How to play">${s.icon('help')}</button>
    </div>
    <div class="bay"><h1>The Kraken</h1><img src="pocket.svg" alt=""></div>
  </header>
  <main class="pocket">
    <div class="purse">
      <span><i aria-hidden="true">$</i>$${s.remaining} <small>left</small></span>
      <div>${s.phases.map((p,i)=>`<button data-phase="${i}" aria-pressed="${s.active===i}" aria-label="Phase ${i+1}, ${p.picks.length} drafted">
        ${p.picks.length ? `<img src="${p.picks[0].portrait}" alt="">` : ''}${i+1}
      </button>`).join('')}</div>
      <small>${s.count} drafted</small><button data-lock>${s.icon('lock')} Lock</button>
    </div>
    <aside>
      <h2><small>Phase ${s.active+1}</small> ${s.active ? phase.name : "Protect the harbor"}</h2>
      ${!s.active ? s.openings.map((o,i)=>`<button data-route="${i}" aria-pressed="${s.route===i}">
        <span>${i===s.route?s.icon('check'):''}</span>
        <strong>${o.name}</strong>
        ${i===s.route?`<p>${o.brief}</p>`:''}${s.weights(o)}
      </button>`).join('') : `<div class="brief"><p>${phase.brief}</p>${s.weights(phase)}</div>`}
      <div class="crew">${s.phases.map((p,i)=>`<button data-phase="${i}" aria-pressed="${s.active===i}">
        <b>${i+1}</b><span>${['Harbor', 'Beacon', 'Kraken'][i]}</span>
        ${p.picks.map(c=>`<img src="${c.portrait}" alt="${c.name}">`).join('')||s.icon('plus')}
      </button>`).join('')}</div>
    </aside>
    <section>
      <div class="heading"><h2>Pick your crew</h2><button data-sort>${s.icon('sort')}${orderNames[s.order]}</button></div>
      <div class="tokens">${s.cards.map(token).join('')}</div>
      <div class="heading"><h2>Relics</h2><span>Equip up to one</span></div>
      <div class="relics">${s.offers.map((o,i)=>`<button data-offer="${i}" aria-pressed="${!!o.equipped}">${o.art}${o.name} <b>${o.equipped?'Equipped':'$'+o.price}</b></button>`).join('')}</div>
    </section>
  </main>`;
}
