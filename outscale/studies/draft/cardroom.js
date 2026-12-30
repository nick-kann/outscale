const suits = ['♠','♦','♣','♥'];

function face(card, relic) {
  const { index, portrait, price, name, slot, source } = card;
  const pip = `<span class="pip">$${price}<i>${suits[index % 4]}</i></span>`;
  return `<button class="playing ${index%2 ? 'red' : ''} ${slot>=0 ? 'held' : ''}" data-card="${index}" title="${name} · ${source}">
    ${pip}<img src="${portrait}" alt="">${pip}
    <span class="caption">${name}</span>
    ${slot>=0 ? `<b>Phase ${slot+1}${card.equipped ? relic.art : ''}</b>` : ''}
  </button>`;
}

function hand(s) {
  return `<nav class="rail" aria-label="Your hand">
    <div>
      <strong class="stake">
        <span class="chip">$${s.remaining}</span>
        <span>Budget<small>of $14</small></span>
      </strong>
      ${s.phases.map(({picks},i) => `
        <button data-phase="${i}">
          <span class="stack">
            ${picks.map(c=>`<img src="${c.portrait}" alt="${c.name}" title="${c.name}">`).join('') || s.icon('plus')}
          </span>
          <span class="call">Phase ${i+1}<small>${['Harbor','Beacon','Kraken'][i]}</small></span>
        </button>`).join('')}
      <button data-lock>${s.icon('lock')} Lock<span> hand</span></button>
    </div>
  </nav>`;
}

export function render(s) {
  const phase = s.phases[s.active];
  const relic = s.offers.find(o => o.equipped);
  return `<div class="cardroom">
    <header>
      <time>Jan 4<span>, 2027</span></time>
      <strong><i>♣</i> OUTSCALE <i>♣</i></strong>
      <button data-help>${s.icon('help')}<span> Rules</span></button>
    </header>
    <section class="deal">
      <div class="pack">
        <div class="boss"><img src="${s.boss}" alt=""><h1>The Kraken</h1></div>
      </div>
      <div class="bid">
        <div class="bid-options"><small>Team Draft #13 &nbsp; ◆ &nbsp; Phase ${s.active+1}</small>
        <h2>${s.active ? phase.name : 'Protect the harbor'}</h2>
        ${!s.active ? `<div class="openings">${s.openings.map(({name},i)=>`
          <button data-route="${i}">${name}</button>`).join('')}</div>` : ''}
        </div><p>${phase.brief}</p>
        ${s.weights(phase)}
      </div>
    </section>
    <section class="table">
      <div class="service">
        <h2>Recruits</h2>
        <button data-sort>${s.icon('sort')} ${{low:'Price ↑',high:'Price ↓',alpha:'Name'}[s.order]}</button>
        <span>Relics</span>
        ${s.offers.map(({name,art,price,equipped},i)=>`
          <button data-offer="${i}" title="${name}" aria-pressed="${equipped}">${art}<b>$${price}</b></button>`).join('')}
      </div>
      <div class="spread">${s.cards.map(c => face(c,relic)).join('')}</div>
    </section>
    ${hand(s)}
  </div>`;
}
