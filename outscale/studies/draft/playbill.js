const act = ['I', 'II', 'III'];
const names = ['Protect the harbor', 'Relight the beacon', 'Bait and hold the Kraken'];

export function render(s) {
  const phase = s.phases[s.active];
  return `<article class="playbill">
    <svg class="dyes" aria-hidden="true">
      <filter id="playbill-print" color-interpolation-filters="sRGB">
        <feColorMatrix type="saturate" values="0"/>
        <feComponentTransfer>
          <feFuncR type="table" tableValues=".12 .18 .8 1 1 1"/>
          <feFuncG type="table" tableValues=".03 .06 .12 .35 .76 .92"/>
          <feFuncB type="table" tableValues=".11 .15 .12 .15 .29 .61"/>
        </feComponentTransfer>
      </filter>
    </svg>
    <section class="poster">
      <header>OUTSCALE <span>★</span> Team Draft <small>Jan 4, 2027</small><button data-help>${s.icon('help')}</button></header>
      <div class="attraction">
        <img class="monster" src="${s.boss}" alt="">
        <h1><i>The</i><img src="playbill.svg" alt="Kraken"></h1>
        <strong>№ 13</strong>
      </div>
    </section>
    <section class="script">
      <nav aria-label="Choose a phase">
        ${s.phases.map((p,i) => `<button data-phase="${i}">Act ${act[i]}
          ${p.picks.length ? `<b>${s.icon('check')}${p.picks.length}</b>` : ''}</button>`).join('')}
      </nav>
      <div class="scene">
        <h2>${names[s.active]}</h2>
        ${s.active ? '' : `<div class="directions">${s.openings.map((o,i)=>`<button data-route="${i}">
          ${i === s.route ? s.icon('check') : '<span></span>'}${o.name}
        </button>`).join('')}</div>`}
        <p>${phase.brief}</p>
        ${s.weights(phase)}
        <div class="bill">
          ${s.phases.map((p,i)=>`<button data-phase="${i}"><small>Act ${act[i]}</small>
            ${p.picks.length ? p.picks.map(c=>`<img src="${c.portrait}" alt="${c.name}" title="${c.name}">`).join('') : 'Open'}
          </button>`).join('')}
        </div>
      </div>
      <div class="box-office">
        <div>$${s.remaining} left</div>
        <small>${s.count} drafted</small>
        <button data-lock>Lock in ${s.icon('arrow')}</button>
      </div>
    </section>
    <section class="cast">
      <header><h2>Cast your crew</h2>
        <button data-sort>${s.icon('sort')} ${{low:'Price ↑',high:'Price ↓',alpha:'A–Z'}[s.order]}</button>
      </header>
      <div class="tickets">
        ${s.cards.map(c=>`<button data-card="${c.index}" aria-pressed="${c.slot >= 0}">
          <span><img src="${c.portrait}" alt=""></span>
          <b>$${c.price}</b>
          <strong class="${c.name.startsWith('Frankenstein') ? 'long' : ''}">${c.name}</strong>
          ${c.slot >= 0 ? `<em>Act ${act[c.slot]} ${s.icon(c.slot === s.active ? 'close' : 'swap')}</em>` : ''}
        </button>`).join('')}
      </div>
      <div class="props">
        <h2>Relics</h2>
        ${s.offers.map((o,i)=>`<button data-offer="${i}" aria-pressed="${!!o.equipped}">
          ${o.art} <span>${o.name}</span> <b>${o.equipped ? s.icon('check') : '$' + o.price}</b>
        </button>`).join('')}
      </div>
    </section>
  </article>`;
}
