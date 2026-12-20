import { statIcon } from './stat-icons.js';
import { copyResults, copyResultsButton } from './results-copy.js';
import { escapeHTML, resultCharacterCard, showPortraitFallbacks } from './result-character-card.js?v=3';
import { dateKey } from './game.js';
import { dailyGauntlet, generate, replay, solve, gauntletRankLabel, stats, remaining, version as currentVersion } from './gauntlet.js';
import { portraitSource, bossPortraitPosition, bossPortraitSource, showBossAtmosphere } from './portraits.js?art=3';
// Keep the sprite bundle off the critical path to the first pack.
let playback;
function loadPlayback() {
  return playback ??= import('./draft-playback.js').catch(()=>null);
}

const $ = selector => document.querySelector(selector);
const game = $('#game');
const params = new URLSearchParams(location.search);
const requested = params.get('day');
const valid = /^\d{4}-\d{2}-\d{2}$/.test(requested) && Number.isFinite(Date.parse(requested))
  && new Date(requested).toISOString().startsWith(requested);
const date = valid ? requested : dateKey();
const version = params.get('v') ?? currentVersion;
const key = 'outscale-gauntlet-'+version+'-'+date;
$('#day').textContent = 'Daily boss rush  /  '+date;
$('#help').onclick = ()=>$('#guide').showModal();
if (version!=='1' && version!==currentVersion) {
  game.textContent='Unknown Gauntlet version. Open Gauntlet from the homepage for today’s run.';
  throw Error('Unsupported version');
}

async function load() {
  try {
    const response=await fetch('./assets/gauntlet/'+version+'/'+date+'.json',{signal:AbortSignal.timeout(1500)});
    if (response.ok) {
      const attempt=await response.json();
      if (Number.isSafeInteger(attempt)&&attempt>=0) return generate(date,attempt);
    }
  } catch { /* Static previews can run entirely from the seed. */ }
  return dailyGauntlet(date,version);
}

const day=await load();
const fighterCard = document.createElement('div');
fighterCard.id = 'gauntlet-fighter-card';
fighterCard.className = 'gauntlet-fighter-card';
let expandedFighter;
const rounds = day.bosses.length;
const packCount = day.packs.length;
let solved;
let actions=[], started=false, opened=false, selected=[], scout, recap=false, stored=null;
let state=replay(day,actions);
const warning=()=>$('#warning').textContent='Progress cannot be saved in this browser.';
function restore() {
  try {
    stored=localStorage.getItem(key);
    const saved=JSON.parse(stored)||[];
    state=replay(day,saved);
    actions=saved;
    started=stored!==null;
  } catch { warning(); }
  reset();
}
function reset() {
  opened=false;
  selected=state.roster.length===2 && !state.fights.length?[0,1]:[];
  recap=Array.isArray(actions.at(-1)) && state.fights.length<3;
  scout=Math.min(2,activeFight());
  render();
}
function saveProgress(next) {
  try {
    if (localStorage.getItem(key)!==stored) {restore();return false;}
    localStorage.setItem(key,JSON.stringify(next));
    stored=JSON.stringify(next);
  } catch { warning(); }
  return true;
}
function commit(action) {
  const next=[...actions,action];
  const result=replay(day,next);
  if (!saveProgress(next)) return false;
  actions=next;
  state=result;
  reset();
  game.focus({preventScroll:true});
  window.scrollTo(0,0);
  return true;
}
function activeFight() {
  return state.fights.length - (recap ? 1 : 0);
}

function bossGlow(boss) {
  return boss.id === '60-bane' ? '#ff994f' : boss.color;
}

function banners() {
  return `<div class="bosses">${day.bosses.map((boss,i)=>{
    const f=state.fights[i];
    return `<button data-boss="${i}" aria-current="${i===activeFight()}" aria-pressed="${i===scout}" style="--glow:${bossGlow(boss)}">
      <img src="${bossPortraitSource(boss.id)}" alt="" style="object-position:${bossPortraitPosition[boss.id]}">
      <small>${f?(f.win?'✓ Win':'✕ Loss')+' · '+f.score+'/15':'0'+(i+1)+' / '+(i===activeFight()?'Now':i===2?'Finale':'Next')}</small>
      <b>${boss.name}</b></button>`;
  }).join('')}</div>`;
}

function statTiles(boss,values) {
  const lowest=values?.indexOf(Math.min(...values));
  return `<div class="stat-tiles">${boss.tests.map((index,i)=>{
    const name=stats[index];
    const value=values ? `<b>${values[i]}${lowest===i?' × 3':''}</b>` : '';
    return `<span class="${lowest===i?'tripled':''}">${statIcon(name)}${name}${value}</span>`;
  }).join('')}</div>`;
}

function opponent() {
  const current=activeFight();
  if (current===3) return '';
  // Stack the previews in one grid cell so the tallest rule sets a stable height.
  return `<div class="opponents" aria-live="polite">${day.bosses.map((b,i)=>{
    const label=i===current ? (recap?'Fight result':'Current boss') : i<current ? 'Past fight' : 'Scouting';
    return `<section class="opponent" style="--glow:${bossGlow(b)}" aria-hidden="${i!==scout}">
      <div class="villain">
        <img src="${bossPortraitSource(b.id)}" alt="" style="object-position:${bossPortraitPosition[b.id]}">
        <small>${label} · 0${i+1}</small>
        <h2>${b.name}</h2>
      </div>
      <div class="challenge">
        <div class="target"><b>${b.target}</b> points to win</div>
        ${statTiles(b)}
        <p><b>3×</b> for the lowest combined stat</p>
        <div class="signature"><b>${b.title}</b> ${b.rule}</div>
      </div>
    </section>`;
  }).join('')}</div>`;
}

function setAtmosphere() {
  const boss=day.bosses[Math.min(2,activeFight())];
  showBossAtmosphere($('#atmosphere'), boss.id, bossGlow(boss));
}

function portrait(c) {
  return `<span class="shop-portrait"><canvas width="110" height="110" data-id="${c.id}"></canvas><img alt="" src="${portraitSource(c)}" referrerpolicy="no-referrer"></span>`;
}

function lineup(roster,fights) {
  if (!roster.length) return '';
  return `<aside class="lineup"><small>Your team · ${roster.length}/4</small>
    <div class="bench">${roster.map(c=>{
      const left=remaining(c,fights);
      return `<details class="shop-card price-tier" data-price="${c.price}">
        <summary>${portrait(c)}<span class="shop-content">
          <b>${c.name}</b><em>${left?left+' fight'+(left===1?'':'s')+' left':'Exhausted'}</em>
          <strong>${c.ability} ▾</strong>
        </span></summary>
        <div class="ability">${c.text}${left<c.stamina?'<p>'+ratings(c)+'</p>':''}</div>
      </details>`;
    }).join('')}</div></aside>`;
}

function ratings(c) {
  return stats.map((s,i)=>s+' '+c.stats[i]).join(' · ');
}
function card(c,i,picking) {
  const left=remaining(c,state.fights);
  return `<button class="shop-card price-tier" data-card="${i}" data-price="${c.price}" style="--offset:${1-i}" aria-pressed="${selected.includes(i)}" ${!left?'disabled':''}>
    ${portrait(c)}
    <span class="shop-content"><b>${c.name}</b><strong>${c.ability}</strong>${c.text}
    ${picking?'':`<em>${left?left+' fight'+(left===1?'':'s')+' left':'Exhausted'}</em>`}</span></button>`;
}
function pack(n) {
  return `<div class="stage"><button type="button" id="open" class="wrapper action-feedback" aria-label="Open pack ${n} of ${packCount}">
    <span>OUTSCALE</span><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M52 3 12 58h32L33 97l56-62H57L77 3Z"/></svg>
    <b>Gauntlet</b><small>Pack ${n} of ${packCount}</small>
    <span class="pack-open-label">Open pack <span aria-hidden="true">↗</span></span>
  </button></div>`;
}
function arena(picking,animate) {
  const {roster,fights}=state;
  const n=roster.length;
  const cards=picking?day.packs[n]:roster;
  const ready=selected.length===(picking?1:2);
  return `<h2 tabindex="-1">${picking?'Pack '+(n+1)+' of '+packCount+' · Pick one':'Fight '+(fights.length+1)+' · '+day.bosses[fights.length].name}</h2>
    <p>${picking?'Keep one hero. The other two leave the pack.':'Choose two fighters. Each use costs one fight.'}</p>
    <div class="cards ${animate?'deal':''} size-${cards.length}">${cards.map((c,i)=>card(c,i,picking)).join('')}</div>
    <div class="controls"><button class="primary-button" id="commit" ${ready?'':'disabled'}>${picking?ready?'Recruit '+cards[selected[0]].name:'Select a hero':'Fight '+day.bosses[fights.length].name}</button></div>`;
}

function report(f,i) {
  const b=day.bosses[i];
  return `<article class="report results-panel" style="--glow:${bossGlow(b)}">
    <header><h3>${b.name}</h3><span class="results-outcome ${f.win?'won':'lost'}">${f.win?'Victory':'Defeat'} <strong>${f.score}/15</strong></span></header>
    ${statTiles(b,f.values)}
    <ul class="report-duo" aria-label="Fighters">${f.duo.map(card => {
      const image = portraitSource(card);
      return `<li><button type="button" class="result-pick" data-report-fighter="${escapeHTML(card.id)}" aria-expanded="false">${image
        ? `<img src="${escapeHTML(image)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}${escapeHTML(card.name)}</button></li>`;
    }).join('')}</ul>
    <strong>${f.raw} points · ${b.target} needed</strong>
    ${f.effects.length ? '<p>'+f.effects.join(' · ')+'</p>' : ''}</article>`;
}

function closeFighterCard() {
  expandedFighter?.setAttribute('aria-expanded', 'false');
  expandedFighter?.removeAttribute('aria-controls');
  expandedFighter = undefined;
  fighterCard.remove();
}

function toggleFighterCard(button) {
  const wasExpanded = expandedFighter === button;
  closeFighterCard();
  if (wasExpanded) return;

  const card = day.packs.flat().find(hero => hero.id === button.dataset.reportFighter);
  fighterCard.innerHTML = resultCharacterCard(card, stats, { showAbility: true });
  button.closest('.report-duo').after(fighterCard);
  showPortraitFallbacks(fighterCard);
  button.setAttribute('aria-expanded', 'true');
  button.setAttribute('aria-controls', fighterCard.id);
  expandedFighter = button;
}

function results() {
  solved ??= solve(day);
  const { best } = solved;
  const rank = gauntletRankLabel(solved, state);
  return `<section class="gauntlet-results results-surface" aria-labelledby="gauntlet-result-title">
    <header><h2 id="gauntlet-result-title">${state.wins===3?'Clean sweep!':'Gauntlet complete'}</h2>
    ${copyResultsButton('copy')}</header>
    <div class="draft-score-summary results-score-strip">
      <p class="draft-total"><span>Your score</span>${state.total} <small>/ 45</small></p>
      <div class="draft-score-context">
        <p><strong>${state.wins}/3 wins</strong></p>
        <p class="gauntlet-rank draft-rank"><strong>${rank}</strong> of possible runs</p>
      </div>
    </div>
    ${state.fights.map(report).join('')}
    <details class="gauntlet-best"><summary>Reveal a best run · spoilers</summary>
    <p>Recruit in order · ${best.roster.map(c=>c.name).join(' → ')}</p>${best.fights.map(report).join('')}</details>
    </section>`;
}
function render(animate=false) {
  closeFighterCard();
  if (!started) {
    setAtmosphere();
    game.innerHTML=`<section class="gauntlet-start" aria-labelledby="gauntlet-start-title">
      <h2 id="gauntlet-start-title">Today’s bosses</h2>
      <ol class="gauntlet-start-bosses" role="list">${day.bosses.map((boss,i)=>`
        <li style="--glow:${bossGlow(boss)}">
          <img src="${bossPortraitSource(boss.id)}" alt="" style="object-position:${bossPortraitPosition[boss.id]}">
          <div class="gauntlet-start-boss-label">
            <small>${i+1===rounds ? 'Finale' : 'Fight '+(i+1)}</small>
            <strong>${escapeHTML(boss.name)}</strong>
          </div>
        </li>`).join('')}</ol>
      <div class="gauntlet-start-controls">
        <p>Pick one hero from each pack and send two into each fight.</p>
        <button type="button" class="primary-button" id="start-run">Start Gauntlet</button>
      </div>
    </section>`;
    return;
  }
  const {roster,fights}=state;
  const picking=roster.length<fights.length+2;
  const done=fights.length===3;
  const title=roster.length?'Recruit your next hero':'Recruit your first hero';
  const packHint=!roster.length?'Select a boss above to see what your team will face.':'';
  const content=done?results():recap?report(fights.at(-1),fights.length-1)+'<button class="primary-button" id="next">Next pack</button>'
    :picking&&!opened?`<h2>${title}</h2>
      ${packHint ? `<p>${packHint}</p>` : ''}${pack(roster.length+1)}`
    :arena(picking,animate);
  if (!done && picking && !opened) {
    for (const c of day.packs[roster.length]) {
      const img=new Image();
      img.referrerPolicy='no-referrer';
      img.src=portraitSource(c);
    }
  }
  setAtmosphere();
  game.innerHTML=banners()+`<div class="gauntlet-arena">${opponent()}<section class="tabletop">${content}</section></div>`+lineup(roster,fights);
  for(const img of game.querySelectorAll('.shop-portrait img')) {
    const fallback=async ()=>{
      const canvas=img.previousElementSibling;
      img.hidden=true;
      const renderer=await loadPlayback();
      if (!renderer || !canvas.isConnected) return;
      const ctx=canvas.getContext('2d');
      ctx.scale(1.45,1.45);
      renderer.drawDraftSprite(ctx,canvas.dataset.id,38,70,1,'idle',0);
    };
    img.onerror=fallback;
    if(img.complete&&!img.naturalWidth) fallback();
  }
}

async function movie() {
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const dialog=$('#movie');
  const f=state.fights.at(-1);
  const boss=day.bosses[state.fights.length-1].id;
  const canvas=$('#movie canvas');
  canvas.getContext('2d')?.clearRect(0,0,canvas.width,canvas.height);
  dialog.showModal();
  $('#movie button').onclick=()=>dialog.close();
  const renderer=await Promise.race([loadPlayback(),new Promise(resolve=>setTimeout(()=>resolve(null),2000))]);
  if (!dialog.open || state.fights.at(-1)!==f) return;
  if (!renderer) {dialog.close();return;}
  const stop=renderer.playDraft($('#movie canvas'),{missions:[{boss,duo:true}]},
    {scores:[f.score],outcomes:[f.win?{grade:'clear',label:'Victory'}:{grade:'failed',label:'Defeat'}],phases:[{contributions:f.duo.map(card=>({card}))}]},()=>{},()=>dialog.close());
  dialog.onclose=stop;
}

game.onclick=async event=>{
  const btn=event.target.closest('button');
  if (!btn||btn.disabled) return;
  const {boss,card}=btn.dataset;
  const picking=state.roster.length<state.fights.length+2;
  if (btn.id==='start-run') {
    if (!saveProgress(actions)) return;
    started=true;
    render();
    game.focus({preventScroll:true});
  } else if (btn.hasAttribute('data-report-fighter')) {
    toggleFighterCard(btn);
  } else if (boss!==undefined) {
    scout=scout===Number(boss) && activeFight()<3 ? activeFight() : Number(boss);
    game.querySelectorAll('[data-boss]').forEach((tab,i)=>tab.setAttribute('aria-pressed',i===scout));
    game.querySelectorAll('.opponent').forEach((panel,i)=>panel.setAttribute('aria-hidden',i!==scout));
    if (state.fights.length===3) game.querySelectorAll('.report')[scout].scrollIntoView({block:'center'});
  } else if(btn.id==='next') {
    recap=false; scout=state.fights.length; render();
  } else if(btn.id==='open') {
    const wrapper=btn;
    const pos=wrapper.getBoundingClientRect();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) loadPlayback();
    opened=true;
    render(true);
    $('.tabletop > h2').focus();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      for(const top of [true,false]) {
        const piece=wrapper.cloneNode(true);
        piece.removeAttribute('id');
        piece.disabled=true;
        piece.setAttribute('aria-hidden','true');
        Object.assign(piece.style,{position:'fixed',pointerEvents:'none',zIndex:2,
          left:pos.left+'px',top:pos.top+'px',
          clipPath:top?'inset(0 0 84% 0)':'inset(16% 0 0 0)'});
        document.body.append(piece);
        const motion=piece.animate([
          {transform:'none'},
          {transform:top?'translate(55%,-110%) rotate(28deg)':'translate(-12%,-5%) rotate(-16deg)',opacity:0}
        ],{duration:430,easing:'ease-out'});
        motion.onfinish=()=>piece.remove();
      }
    }
  } else if(card!==undefined) {
    const i=Number(card);
    selected=selected.includes(i)?selected.filter(x=>x!==i):picking?[i]:[...selected.slice(-1),i];
    for(const item of game.querySelectorAll('[data-card]')) {
      item.setAttribute('aria-pressed',String(selected.includes(Number(item.dataset.card))));
    }
    $('#commit').disabled=selected.length!==(picking?1:2);
    if(picking) $('#commit').textContent=selected.length?'Recruit '+day.packs[state.roster.length][i].name:'Select a hero';
  } else if(btn.id==='commit') {
    if(commit(picking?selected[0]:selected)&&!picking) movie();
  } else if(btn.id==='copy') {
    const url=new URL(location.pathname,location.origin);
    url.search=new URLSearchParams({day:date,v:version});
    const rank = gauntletRankLabel(solved, state);
    const text=`Outscale Gauntlet · ${date}\n${state.fights.map(f=>f.win?'🟩':'🟥').join('')} ${state.wins}/3 wins · ${state.total}/45 · ${rank} of possible runs\n${url}`;
    if (!await copyResults(btn, text)) window.prompt('Copy result',text);
  }
};
restore();
window.addEventListener('storage',e=>{if(e.key===key) restore();});
setInterval(()=>{if(!valid&&date!==dateKey()) location.reload();},30000);
