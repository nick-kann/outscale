const scenes = ['Protect the harbor','Relight the beacon','Bait the Kraken'];

export function render(s) {
  const job = s.phases[s.active];
  const panels = s.phases.map((p,i) => `<button data-phase="${i}">
    <span class="art"></span>
    <b>${i+1}</b><span class="ink">${scenes[i]}</span>
    <span class="picked">${p.picks.map(c => `<img src="${c.portrait}" alt="${c.name}">`).join('')}</span>
  </button>`).join('');
  const opening = s.openings.map((m,i) => `<button data-route="${i}" title="${m.name}">
    ${i ? 'Fortify the fleet' : 'Evacuate'}${i === s.route ? s.icon('check') : ''}
  </button>`).join('');
  const recruit = c => `<button data-card="${c.index}" class="${c.slot < 0 ? '' : 'chosen'}" title="${c.name} · ${c.source}">
    <img src="${c.portrait}" alt="">
    <b>$${c.price}</b>
    ${c.slot < 0 ? '' : `<span class="where">${c.equipped ? '★ ' : ''}P${c.slot+1} ${s.icon(c.slot === s.active ? 'close' : 'swap')}</span>`}
    <span class="name">${c.name}</span>
  </button>`;
  return `<main class="strip" style="--print:url('${s.boss}')">
    <header>
      <img src="${s.logo}" alt="OUTSCALE">
      <div><small>Team Draft &nbsp; #13</small><h1>The Kraken!</h1></div>
      <span class="hatch"></span>
      <time>Jan 4, 2027</time>
      <button data-help>${s.icon('help')}</button>
    </header>
    <nav aria-label="Choose a phase">${panels}</nav>
    <section class="script">
      ${s.active === 0 ? `<div class="opening">${opening}</div>` : ''}
      <p>${job.brief}</p>
      ${s.weights(job)}
    </section>
    <div class="ribbon">
      <b>$${s.remaining}<small> left</small></b>
      <div class="quick">${scenes.map((name,i) => `<button data-phase="${i}" title="${name}">P${i+1}${s.phases[i].picks.length ? `<img src="${s.phases[i].picks[0].portrait}" alt="${s.phases[i].picks.length} drafted">` : '' }</button>`).join('')}</div>
      <span class="target">${s.count ? s.count + " drafted" : "Pick a recruit"} &nbsp; / &nbsp; ${scenes[s.active]}</span>
      <button data-lock>${s.icon('lock')} Lock<span> lineup</span></button>
    </div>
    <section class="shop">
      <div class="shop-top"><h2>Recruits</h2>
        <button data-sort>${s.icon('sort')} ${{low:'Price ↑',high:'Price ↓',alpha:'A–Z'}[s.order]}</button>
        <aside><strong>Relics</strong>${s.offers.map((o,i) => `<button data-offer="${i}" title="${o.name}" aria-pressed="${o.equipped}">${o.art}<b>${o.equipped ? '✓' : '$'+o.price}</b></button>`).join('')}</aside>
      </div>
      <div class="tiles">${s.cards.map(recruit).join('')}</div>
    </section>
  </main>`;
}
