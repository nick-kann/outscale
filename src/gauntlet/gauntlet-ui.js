import { statIcon } from '../shared/stat-icons.js';
import { copyResults, copyResultsButton } from '../shared/results-copy.js';
import { encodeGauntletRun, readGauntletRun } from './gauntlet-share.js';
import { gauntletGuide, setupHowToPlay } from '../shared/how-to-play.js?v=2';
import { escapeHTML, resultCharacterCard, showPortraitFallbacks } from '../shared/result-character-card.js?v=7';
import { dateKey } from '../shared/game.js';
import * as legacy from './gauntlet.js';
import * as preview from './gauntlet-v3.js';
import * as balanced from './gauntlet-v4.js';
import * as speedPreview from './gauntlet-v6.js';
import * as rotationPreview from './gauntlet-v7.js';
import { portraitSource, portraitCrop, bossPortraitPosition, bossPortraitSource, showBossAtmosphere } from '../shared/portraits.js?art=6';
const {stats, remaining} = legacy;
// Keep the sprite bundle off the critical path to the first pack.
let playback;
function loadPlayback() {
  return playback ??= import('../playback/draft-playback.js').catch(()=>null);
}

const $ = selector => document.querySelector(selector);
const game = $('#game');
const params = new URLSearchParams(location.search);
const requested = params.get('day');
const valid = /^\d{4}-\d{2}-\d{2}$/.test(requested) && Number.isFinite(Date.parse(requested))
  && new Date(requested).toISOString().startsWith(requested);
const date = valid ? requested : dateKey();
const version = params.get('v') ?? rotationPreview.version;
const publicRules = version === rotationPreview.version;
const ratingBands = version === '5' || version === speedPreview.version;
const rulesVersion = version === '5' ? balanced.version : version;
const fiveBossRules = [preview, balanced, speedPreview, rotationPreview].find(rules => rules.version === rulesVersion);
const v3 = Boolean(fiveBossRules);
const hiddenRatings = publicRules || ratingBands || version === balanced.version;
const {dailyGauntlet, generate, replay, solve, gauntletRankLabel} = fiveBossRules ?? legacy;
if (v3) game.classList.add('five-boss');
setupHowToPlay(() => gauntletGuide({
  fiveFights: v3,
  ratings: publicRules ? 'Recruiting reveals the hero’s ratings.'
    : ratingBands ? 'Rating ranges help you choose. Exact ratings appear after a hero fights.'
    : hiddenRatings || !v3 ? 'Ratings appear after a hero fights.'
    : 'Check their ratings and ability before you choose.',
}));
const key = 'outscale-gauntlet-'+version+'-'+date;
$('#day').textContent = date;
if (!v3 && version!=='1' && version!==legacy.version) {
  game.textContent='Unknown Gauntlet version. Open Gauntlet from the homepage for today’s run.';
  throw Error('Unsupported version');
}

async function load() {
  try {
    const response=await fetch('./assets/gauntlet/'+rulesVersion+'/'+date+'.json',{signal:AbortSignal.timeout(1500)});
    if (response.ok) {
      const attempt=await response.json();
      if (Number.isSafeInteger(attempt)&&attempt>=0) return generate(date,attempt);
    }
  } catch { /* Static previews can run entirely from the seed. */ }
  return dailyGauntlet(date,rulesVersion);
}

const day=await load();
const sharedRun = valid && params.has('v') ? readGauntletRun(params.get('run'), day, replay) : null;
const fighterCard = document.createElement('div');
fighterCard.id = 'gauntlet-fighter-card';
fighterCard.className = 'gauntlet-fighter-card';
let expandedFighter;
const rounds = day.bosses.length;
const packCount = day.packs.length;
function needsPick() {
  return v3 ? preview.picking(state) : state.roster.length < state.fights.length + 2;
}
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
  recap=Array.isArray(actions.at(-1)) && state.fights.length<rounds;
  scout=Math.min(rounds-1,activeFight());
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

function bossStatIcons(boss) {
  const names = boss.tests.map(index => stats[index]);
  return `<span class="boss-stat-icons"><span class="sr-only">Tests ${names.join(', ')}</span>${names.map(name => `<span title="${name}">${statIcon(name)}</span>`).join('')}</span>`;
}

function banners() {
  return `<div class="bosses">${day.bosses.map((boss,i)=>{
    const f=state.fights[i];
    const outcome = f ? (f.win ? ' data-outcome="win"' : ' data-outcome="loss"') : '';
    return `<button type="button" data-boss="${i}"${outcome} aria-current="${i===activeFight()}" aria-pressed="${i===scout}" style="--glow:${bossGlow(boss)}">
      <img src="${bossPortraitSource(boss.id)}" alt="" style="object-position:${bossPortraitPosition[boss.id]}">
      <small>${f?`<span aria-hidden="true">${f.win?'✓':'✕'}</span> ${f.win?'Win':'Loss'} · ${f.score}/15`:'0'+(i+1)+' / '+(i===activeFight()?'Now':i===rounds-1?'Finale':'Next')}</small>
      <span class="boss-banner-label"><b>${escapeHTML(boss.name)}</b>${bossStatIcons(boss)}</span></button>`;
  }).join('')}</div>`;
}

function statTiles(boss,values) {
  if (v3) return `<div class="stat-tiles">${boss.tests.map((index,i)=>{
    const target = preview.challengeTarget(boss,index);
    const met = values && values[i] >= target;
    const value = values ? values[i] + '/' + target : target;
    return `<span${values ? ` class="${met ? 'target-met' : 'target-missed'}"` : ''}>${statIcon(stats[index])}${stats[index]}<b>${value}</b>${values ? `<small class="sr-only">${met ? 'Target met' : 'Target missed'}</small>` : ''}</span>`;
  }).join('')}</div>`;
  const lowest=values?.indexOf(Math.min(...values));
  return `<div class="stat-tiles">${boss.tests.map((index,i)=>{
    const name=stats[index];
    const value=values ? `<b>${values[i]}${lowest===i?' × 3':''}</b>` : '';
    return `<span class="${lowest===i?'tripled':''}">${statIcon(name)}${name}${value}</span>`;
  }).join('')}</div>`;
}

function opponent() {
  const current=activeFight();
  if (current===rounds) return '';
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
        ${v3 ? '<div class="target">Meet 2 of 3 targets</div>' : `<div class="target"><b>${b.target}</b> points to win</div>`}
        ${statTiles(b)}
        ${v3 ? '' : '<p><b>3×</b> for the lowest combined stat</p>'}
        <div class="signature"><b>${b.title}</b> ${b.rule}</div>
      </div>
    </section>`;
  }).join('')}</div>`;
}

function setAtmosphere() {
  const boss=day.bosses[Math.min(rounds-1,activeFight())];
  showBossAtmosphere($('#atmosphere'), boss.id, bossGlow(boss));
}

function portrait(c) {
  return `<span class="shop-portrait"><canvas width="110" height="110" data-id="${c.id}"></canvas><img alt="" src="${portraitSource(c)}"${portraitCrop(c)} referrerpolicy="no-referrer"></span>`;
}

function lineup(roster,fights) {
  if (!roster.length) return '';
  return `<aside class="lineup"><small>Your team · ${roster.length}/${packCount}</small>
    <div class="bench">${roster.map(c=>{
      const known = publicRules || ratingsUnlocked(c,fights);
      return resultCharacterCard(c, stats, {
        showAbility: true,
        showTier: !hiddenRatings || known,
        fightsLeft: remaining(c, fights),
        ratings: known || ratingBands ? c.stats.map(rating => displayedRating(rating, known)) : null,
      });
    }).join('')}</div></aside>`;
}

function displayedRating(rating, known) {
  return known ? rating : ['1–3', '4–5', '6–7'][balanced.ratingBand(rating)];
}
function ratingsUnlocked(card, fights = state.fights) {
  return (v3 && !hiddenRatings) || remaining(card,fights) < card.stamina;
}
function cardStats(c, picking, known) {
  return `<span class="card-stats${known?'':' rating-bands'}">${stats.map((name,i) =>
    `<span class="${day.bosses[scout].tests.includes(i)?'tested':''}" style="order:${picking?0:day.bosses[scout].tests.indexOf(i)}" title="${name}">${statIcon(name)}<span>${name}</span><b>${displayedRating(c.stats[i],known)}</b></span>`
  ).join('')}</span>`;
}

function duoPreview() {
  if (selected.length !== 2) return hiddenRatings && !publicRules ? '' : 'Select two heroes to see their combined stats.';
  const duo = selected.map(i => state.roster[i]);
  const exhausted = duo.filter(c => remaining(c,state.fights) === 1);
  const lastUse = exhausted.length ? '<strong>Last use · '+exhausted.map(c=>c.name).join(', ')+'</strong>' : '';
  if (!publicRules && !duo.every(c => ratingsUnlocked(c))) return 'Ratings unlock after each hero’s first fight.' + lastUse;
  const boss = day.bosses[state.fights.length];
  const result = fiveBossRules.fight(boss, duo, state.fights);
  return `<b>${boss.name} · ${result.cleared}/3 met · ${result.score}/15 points</b>
    ${statTiles(boss,result.values)}<div>${result.effects.join(' · ')}</div>
    ${lastUse}`;
}

function card(c,i,picking) {
  const left=remaining(c,state.fights);
  const known = publicRules ? !picking : ratingsUnlocked(c);
  const text=v3 && !picking && c.ability==='Fourth Wall' ? 'Pack '+(i+2)+' recruited early.' : c.text;
  return `<button class="shop-card price-tier" data-card="${i}"${publicRules||!hiddenRatings||known?` data-price="${c.price}"`:''} style="--offset:${1-i}" aria-pressed="${selected.includes(i)}" ${!left?'disabled':''}>
    ${portrait(c)}
    <span class="shop-content"><b>${c.name}</b>${v3&&(known||ratingBands)?cardStats(c,picking,known):''}<span class="card-ability"><strong>${c.ability}</strong>${text}</span>
    ${picking?'':`<em>${left?left+' fight'+(left===1?'':'s')+' left':'Exhausted'}</em>`}</span></button>`;
}
function pack(n) {
  return `<div class="stage"><button type="button" id="open" class="wrapper action-feedback" aria-label="Open pack ${n} of ${packCount}">
    <span>OUTSCALE</span><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M52 3 12 58h32L33 97l56-62H57L77 3Z"/></svg>
    <b>Gauntlet</b><small>Pack ${n} of ${packCount}</small>
  </button></div>`;
}
function arena(picking,animate) {
  const {roster,fights}=state;
  const n=roster.length;
  const cards=picking?day.packs[n]:roster;
  const ready=selected.length===(picking?1:2);
  return `<h2 tabindex="-1">${picking?'Pack '+(n+1)+' of '+packCount+' · Pick one':'Fight '+(fights.length+1)+' · '+day.bosses[fights.length].name}</h2>
    <p>${picking?'Keep one hero. The other two leave the pack.':'Choose two fighters. Each use costs one fight.'}</p>
    <div class="cards ${picking ? 'recruit-cards' : v3 ? 'fighters' : ''} ${animate?'deal':''} size-${cards.length}">${cards.map((c,i)=>card(c,i,picking)).join('')}</div>
    <div class="controls">${v3&&!picking?'<div class="duo-preview" aria-live="polite">'+duoPreview()+'</div>':''}<button class="primary-button" id="commit" ${ready?'':'disabled'}>${picking?ready?'Recruit '+cards[selected[0]].name:'Select a hero':'Fight '+day.bosses[fights.length].name}</button></div>`;
}

function fightOutcome(fight) {
  return `<span class="results-outcome ${fight.win?'won':'lost'}">${fight.win?'Victory':'Defeat'} <strong>${fight.score}/15</strong></span>`;
}

function reportDuo(fight, label) {
  return `<ul class="report-duo" aria-label="${label}">${fight.duo.map(card => {
    const image = portraitSource(card);
    return `<li><button type="button" class="result-pick" data-report-fighter="${escapeHTML(card.id)}" aria-expanded="false">${image
      ? `<img src="${escapeHTML(image)}"${portraitCrop(card)} alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}${escapeHTML(card.name)}</button></li>`;
  }).join('')}</ul>`;
}

function report(f,i,sharedFight) {
  const b=day.bosses[i];
  return `<article class="report results-panel" style="--glow:${bossGlow(b)}">
    <header><h3>${b.name}</h3>${fightOutcome(f)}</header>
    ${statTiles(b,f.values)}
    ${reportDuo(f, sharedFight ? 'Your fighters' : 'Fighters')}
    <strong>${v3 ? f.cleared+' of 3 challenges cleared' : f.raw+' points · '+b.target+' needed'}</strong>
    ${f.effects.length ? '<p>'+f.effects.join(' · ')+'</p>' : ''}
    ${sharedFight ? `<div class="shared-fight">
      <div><strong>Shared fight</strong>${fightOutcome(sharedFight)}</div>
      ${reportDuo(sharedFight, 'Shared fighters')}
    </div>` : ''}</article>`;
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
    <header><h2 id="gauntlet-result-title">${state.wins===rounds?'Clean sweep!':'Gauntlet complete'}</h2>
    ${copyResultsButton('copy')}</header>
    <div class="draft-score-summary results-score-strip">
      <p class="draft-total"><span>Bosses cleared</span>${state.wins} <small>/ ${rounds}</small></p>
      <div class="draft-score-context">
        <p><strong>${state.total}/${rounds*15} points</strong> · Daily best ${best.wins}/${rounds} wins, ${best.total}/${rounds*15} points</p>
        <p class="gauntlet-rank draft-rank"><strong>${rank}</strong> of possible runs</p>
        <p class="gauntlet-rank-rule">Ranked by wins, then points.</p>
      </div>
    </div>
    ${sharedRun ? `<section class="gauntlet-comparison results-panel" aria-labelledby="gauntlet-comparison-title">
      <h3 id="gauntlet-comparison-title">Compare runs</h3>
      <div class="gauntlet-comparison-grid">
        ${[[state, 'Your run'], [sharedRun, 'Shared run']].map(([run, label]) => `<div>
          <h4>${label}</h4>
          <p><strong>${run.wins}/${rounds} wins · ${run.total}/${rounds*15} points</strong></p>
          <p>Recruit order</p>
          <ol>${run.roster.map(card => `<li>${escapeHTML(card.name)}</li>`).join('')}</ol>
        </div>`).join('')}
      </div>
    </section>` : ''}
    ${state.fights.map((fight, i) => report(fight, i, sharedRun?.fights[i])).join('')}
    <details class="gauntlet-best"><summary>Reveal a best run · spoilers</summary>
    <p>Recruit in order · ${best.roster.map(c=>c.name).join(' → ')}</p>${best.fights.map((fight, i) => report(fight, i)).join('')}</details>
    </section>`;
}
function render(animate=false) {
  closeFighterCard();
  const status = $('#gauntlet-share-status');
  status.textContent = sharedRun
    ? state.fights.length < rounds ? 'Finish this Gauntlet to compare with the shared run.' : ''
    : params.has('run') ? 'That shared run is invalid. You can still play this Gauntlet.' : '';
  status.hidden = !status.textContent;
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
            ${bossStatIcons(boss)}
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
  const picking=needsPick();
  const done=fights.length===rounds;
  const early=v3 && picking && roster.length===fights.length+2;
  const title=early?'Recruit early with Fourth Wall':roster.length?'Recruit your next hero':'Recruit your first hero';
  const packHint=early?'Select the pack to open it. You can use this recruit in the upcoming fight.':'Select the pack to open it.';
  const content=done?results():recap?report(fights.at(-1),fights.length-1)+`<button class="primary-button" id="next">${picking?'Next pack':'Next fight'}</button>`
    :picking&&!opened?`<h2>${title}</h2>
      <p>${packHint}</p>${pack(roster.length+1)}`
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
  const bench = game.querySelector('.bench');
  if (bench) showPortraitFallbacks(bench);
  for(const img of game.querySelectorAll('.shop-card .shop-portrait img')) {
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
  const picking=needsPick();
  if (btn.id==='start-run') {
    if (!saveProgress(actions)) return;
    started=true;
    render();
    game.focus({preventScroll:true});
  } else if (btn.hasAttribute('data-report-fighter')) {
    toggleFighterCard(btn);
  } else if (boss!==undefined) {
    scout=scout===Number(boss) && activeFight()<rounds ? activeFight() : Number(boss);
    game.querySelectorAll('[data-boss]').forEach((tab,i)=>tab.setAttribute('aria-pressed',i===scout));
    game.querySelectorAll('.opponent').forEach((panel,i)=>panel.setAttribute('aria-hidden',i!==scout));
    if (v3) game.querySelectorAll('.card-stats').forEach(row => {
      [...row.children].forEach((tile,i)=>{
        const order=day.bosses[scout].tests.indexOf(i);
        tile.classList.toggle('tested',order>=0);
        if (!picking) tile.style.order=order;
      });
    });
    if (state.fights.length===rounds) game.querySelectorAll('.report')[scout].scrollIntoView({block:'center'});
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
    if(v3 && !picking) $('.duo-preview').innerHTML=duoPreview();
    if(picking) $('#commit').textContent=selected.length?'Recruit '+day.packs[state.roster.length][i].name:'Select a hero';
  } else if(btn.id==='commit') {
    if(commit(picking?selected[0]:selected)&&!picking) movie();
  } else if(btn.id==='copy') {
    const url=new URL(location.pathname,location.origin);
    url.search=new URLSearchParams({day:date,v:version,run:encodeGauntletRun(actions)});
    const rank = gauntletRankLabel(solved, state);
    const text=`Outscale Gauntlet · ${date}\n${state.fights.map(f=>f.win?'🟩':'🟥').join('')} ${state.wins}/${rounds} wins · ${state.total}/${rounds*15} · ${rank} of possible runs\n${url}`;
    if (!await copyResults(btn, text)) window.prompt('Copy result',text);
  }
};
restore();
window.addEventListener('storage',e=>{if(e.key===key) restore();});
setInterval(()=>{if(!valid&&date!==dateKey()) location.reload();},30000);
