import { harborCoast } from '../../harbor-coast.js';

const coast = harborCoast().toDataURL();
const coin = `<svg class="coin" viewBox="0 0 11 12" shape-rendering="crispEdges" aria-hidden="true">
  <path fill="#9d3b3c" d="M3 0h5v1h2v2h1v6h-1v2H8v1H3v-1H1V9H0V3h1V1h2Z"/>
  <path fill="#ffbe30" d="M3 0h4v1h2v2h1v5H9v2H7v1H3v-1H1V8H0V3h1V1h2Z"/>
  <path fill="#fffab0" d="M3 1h4v1H3v2H2v3H1V3h1V2h1ZM6 4h1v4H6Z"/>
  <path fill="#df7326" d="M4 3h2v5H4Z"/>
</svg>`;

function sprite(card) {
  return `<img src="../../art/sprites/${card.id}.png" alt="">`;
}

function scene(picks) {
  return `<div class="battle">
    <img class="shore" src="${coast}" alt="">
    <img class="enemy" src="../../art/harbor/kraken.png" alt="">
    <b>The Kraken</b>
    <div class="party">
      ${picks.map(card => `<span title="${card.name}">${sprite(card)}</span>`).join('') || '<i>▼</i>'}
    </div>
  </div>`;
}

function hero(c, relic) {
  return `<button data-card="${c.index}" class="fighter ${c.slot >= 0 ? 'joined' : ''}">
    <span class="sprite">${sprite(c)}</span>
    <span class="name">${c.name.replace("Frankenstein","Franken&shy;stein")}</span>
    <span class="cost">${c.equipped ? relic.art : ''}${c.slot >= 0 ? `P${c.slot+1}` : coin + '$' + c.price}</span>
  </button>`;
}

export function render(s) {
  const phase = s.phases[s.active];
  const relic = s.offers.find(o => o.equipped);
  return `<div class="cartridge">
    <header>
      <img class="brand" src="../pixel-wordmark.png" alt="OUTSCALE">
      <h1>Team Draft #13</h1>
      <button data-help>?</button>
    </header>
    <div class="console">
      <section class="screen bevel">
        ${scene(phase.picks)}
        <div class="dialogue">
          <h2>${s.active ? phase.name : 'Protect the harbor'}</h2>
          ${s.active ? '' : `<div class="commands">${s.openings.map(({name},i) => `
            <button data-route="${i}">${name}</button>`).join('')}</div>`}
          <p>${phase.brief}</p>
          ${s.weights(phase)}
        </div>
      </section>
      <nav aria-label="Party select">
        ${s.phases.map(({name,picks},i)=> `<button data-phase="${i}" title="${name}">
          <span>P<span>hase </span>${i+1}</span><i>${picks.length || '–'}</i>
        </button>`).join('')}
        <strong>${coin}$${s.remaining}</strong>
        <button data-lock>Lock</button>
      </nav>
      <section class="selection bevel">
        <div class="toolbar">
          <h2>Party select</h2>
          <button data-sort>${s.icon('sort')} ${{low:'Price ↑',high:'Price ↓',alpha:'A–Z'}[s.order]}</button>
        </div>
        <div class="fighters">${s.cards.map(c => hero(c, relic)).join('')}</div>
      </section>
      <section class="items bevel">
        <h2>Relics</h2>
        ${s.offers.map(({name,price,art,equipped},i)=>`<button data-offer="${i}" aria-pressed="${equipped}" title="${name}">
          ${art}<b>$${price}</b>
        </button>`).join('')}
      </section>
    </div>
  </div>`;
}
