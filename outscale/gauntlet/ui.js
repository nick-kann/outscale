import { watchDaily } from '../brand/daily.js';
import { gameTheme, mountHeader } from '../brand/theme.js?v=2';
import { openPack, revealRecruit } from './open-pack.js?v=3';
import { cardTap, sound } from '../sounds.js';
import { accent, flyCard, takeCard } from '../card-motion.js?v=2';
import { portraitSources, bossWidth, scoutWidth, variant } from '../images.js';
import { statIcon } from '../../src/shared/stat-icons.js';
import { estimates } from '../estimates/index.js?v=5';
import { runResults } from './results.js?v=10';
import { challengeLabel, resultTitle, resultRankLine, shareResults } from '../results-share.js?v=6';
import { encodeGauntletRun, readGauntletRun } from '../../src/gauntlet/gauntlet-share.js?v=2';
import { setupHowToPlay } from '../../src/shared/how-to-play.js?v=4';
import { escapeHTML, resultCharacterCard, showPortraitFallbacks } from '../../src/shared/result-character-card.js?v=9';
import { newYorkDay as dateKey, dayLabel } from '../harbor-tides.js';
import { catalog, daily, editions, version as currentVersion, stats, remaining, fight, solve, nextPack, availableFighters, targetFor, replay, gauntletRankLabel } from './rules.js?v=9';
import { playDuel, prepareBattle } from '../harbor-playback.js?v=92';

const $ = selector => document.querySelector(selector);
const game = $('#game');
const ripPack = sound('foil-rip');
const params = new URLSearchParams(location.search);
const requested = params.get('day');
const valid = /^\d{4}-\d{2}-\d{2}$/.test(requested) && Number.isFinite(Date.parse(requested))
  && new Date(requested).toISOString().startsWith(requested);
const date = valid ? requested : dateKey();
const version = params.get('v') ?? currentVersion;
const edition = editions.get(version);
if (!edition) throw Error('Unknown Gauntlet version');
const {format, calendar:calendarVersion} = edition;
const isPreview = format?.preview;
const { layout, useAstrolabe, gameLink } = gameTheme();
const chart = useAstrolabe && !isPreview;
if (chart) mountHeader(dayLabel(date), challengeLabel(date), layout);
// Old preview links can still resume their separate saves.
const dailyKey = 'outscale:gauntlet:' + version + ':' + date;
let key = dailyKey;
$('#day').textContent = dayLabel(date) + (isPreview ? ' · ' + format.name + ' playtest' : '');
const recruitCount = format ? format.draws.reduce((sum,n) => sum + n) : 6;
const instructions = format
  ? 'Pick two of ' + (format.omit ? 'five' : 'six') + ' to start. ' +
    (format.draws[1] === 2 ? 'Take two more before fight two, then one per fight.' : 'Take one more before each later fight.')
  : 'Open two packs before the first fight, then one before each later fight.';
$('.game-summary').textContent = (chart ? '' : instructions + ' ') + 'Each fighter can fight twice.';

async function load(file) {
  const response = await fetch(new URL(file,import.meta.url));
  if (!response.ok) throw Error('Could not load ' + file);
  return response.json();
}
setupHowToPlay(() => [
  {
    title: 'Scout the bosses',
    caption: 'Tap a boss to see the three targets and the special rule. Check the finale before opening your first pack.',
    scene: 'showdown', actors: ['perseus','medusa'], dialogue: 'Who’s waiting at the end?',
  },
  {
    title: format ? 'Pick your opening pair' : 'Pick one card per pack',
    caption: instructions + ' Tap Story for the backstory. Recruiting reveals ratings.',
    scene: 'recruitment', actors: ['pegasus','mulan'], dialogue: 'Let’s open the packs!',
  },
  {
    title: 'Select two fighters',
    caption: 'Check their combined totals after abilities and the boss rule. Meet at least two of the three targets to win.',
    scene: 'duo', actors: ['zeus','puss','hook'], dialogue: 'Two targets. Let’s go!',
  },
  {
    title: 'Save a fighter for later',
    caption: 'Each recruit can fight twice. A loss still uses one fight. Keep going and save the fighters you’ll need for the finale.',
    scene: 'finale', actors: ['hermes','dracula'], dialogue: 'I’ve got one fight left.',
  },
], id => new URL('../art/sprites/' + id + '.png',import.meta.url).href);

const estimatePromise = estimates(version, date);
const [roster, ratings, calendar, stories] = await Promise.all([
  '../' + edition.roster, '../' + edition.ratings, calendarVersion + '.json', 'stories.json?v=90',
].map(load));
const day = daily(date,calendar,catalog(roster,ratings),format);
if (chart) document.body.style.setProperty('--finale', 'url("' + day.bosses.at(-1).banner + '")');
watchDaily(date, 'Gauntlet', gameLink(isPreview ? './gauntlet?v=' + version : './gauntlet'));
const sharedRun = valid && params.has('v') ? readGauntletRun(params.get('run'), day, replay, recruitCount) : null;
const fighterDialog = $('#fighter-detail');
fighterDialog.addEventListener('click', e => {
  if (e.target === fighterDialog) fighterDialog.close();
});
const rounds = day.bosses.length;
const packCount = day.packs.length;

const counts = await estimatePromise;
let solved;
let actions=[], started=false, selected=[], scout, recap=false, stored=null;
let state=replay(day,actions);
let metrics;
const warning=()=>$('#warning').textContent='Progress cannot be saved in this browser.';
function restore() {
  try {
    if (params.get('stats') === '1' && localStorage.getItem(dailyKey + ':stats') !== null) {
      key = dailyKey + ':stats';
    }
    stored=localStorage.getItem(key);
    const saved=JSON.parse(stored)||[];
    state=replay(day,saved);
    actions=saved;
    started=stored!==null;
  } catch { warning(); }
  reset();
}
function reset() {
  const ready = availableFighters(state);
  selected = !nextPack(day,state) && ready.length === 2 ? ready : [];
  recap=state.fights.length > 0 && state.fights.length<rounds && !!nextPack(day,state);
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
  const battling = !nextPack(day, state);
  const next=[...actions,action];
  const result=replay(day,next);
  if (!saveProgress(next)) return false;
  actions=next;
  state=result;
  if (actions.length === 1) metrics?.track('first_pick', { recruit: state.roster[0].id });
  if (battling) {
    const fight = state.fights.length;
    metrics?.track('fight_completed', { fight, opponent: day.bosses[fight-1].id, won: state.fights.at(-1).win });
    if (fight === rounds) metrics?.track('game_completed', { score: state.total, wins: state.wins });
  }
  reset();
  game.focus({preventScroll:true});
  if (battling) {
    // Keep the report and Next pack together. Include the boss grid when it fits.
    const next = $('#next');
    if (next) {
      const bottom = next.getBoundingClientRect().bottom;
      const grid = $('.bosses');
      const start = bottom - grid.getBoundingClientRect().top + 32 <= innerHeight ? grid : $('.gauntlet-arena');
      start.scrollIntoView({block:'start', behavior:'instant'});
      next.scrollIntoView({block:'nearest', behavior:'instant'});
    } else window.scrollTo(0,0);
  }
  return true;
}
function activeFight() {
  return state.fights.length - (recap ? 1 : 0);
}

const crop = { kraken:'72% 44%', hydra:'64% 26%', fenrir:'59% 18%', cthulhu:'50% 0%' };
const bannerCrop = { ...crop, fenrir:'52% 18%', dracula:'87% 40%', snowqueen:'83% 40%' };
const position = b => crop[b.id] ?? '50% 23%';

function bossArt(src, focus, sources = '', priority = 'auto') {
  return `<img ${sources} fetchpriority="${priority}" src="${src}" alt="" style="object-position:${focus}"><span class="boss-grain" aria-hidden="true"></span>`;
}

// Size for the taller of the lobby and scouting slots. This keeps the same
// image warm when starting a run. The current boss doubles as full-bleed scenery.
function scoutSources(boss) {
  const src = boss.portrait;
  if (boss === day.bosses[activeFight()]) return '';
  if (src !== boss.banner) {
    return `sizes="(max-width: 850px) max(140px, 38vw), 330px"
      srcset="${variant(src, scoutWidth)} ${scoutWidth}w, ${src} 672w"`;
  }
  const wide = boss.id === 'fenrir';
  const sizes = wide ? '(max-width: 850px) 540px, 915px'
    : '(max-width: 480px) 288px, (max-width: 850px) 330px, 545px';
  return `sizes="${sizes}" srcset="${variant(src, bossWidth)} ${bossWidth}w, ${src} ${wide ? 2172 : 1672}w"`;
}

function openingArt(boss, i) {
  if (boss.id === 'fenrir') {
    return bossArt(new URL('../art/generated/banner-fenrir-portrait.webp', import.meta.url), '50% 18%');
  }
  return bossArt(boss.portrait, position(boss), scoutSources(boss), i === 0 ? 'high' : 'auto');
}

function opponentPrint(boss, i, fight) {
  const marker = fight ? (fight.win ? '✓' : '✕') : ['I','II','III','IV','V'][i];
  return `<span class="boss-print" aria-hidden="true">${openingArt(boss, i)}<i>${marker}</i></span>`;
}

function bossStatIcons(boss) {
  const names = boss.tests.map(index => stats[index]);
  return `<span class="boss-stat-icons"><span class="sr-only">Tests ${names.join(', ')}</span>${names.map(name => `<span title="${name}">${statIcon(name)}</span>`).join('')}</span>`;
}

function banners() {
  return `<div class="bosses">${day.bosses.map((boss,i)=>{
    const f=state.fights[i];
    const outcome = f ? (f.win ? ' data-outcome="win"' : ' data-outcome="loss"') : '';
    const status = i===activeFight() ? 'Now' : i===rounds-1 ? 'Finale' : 'Next';
    const label = chart
      ? `<span class="sr-only">Fight ${i+1} ${f ? (f.win ? 'win' : 'loss') : ''}</span>${f ? f.score+'/15' : status}`
      : f ? `<span aria-hidden="true">${f.win?'✓':'✕'}</span> ${f.win?'Win':'Loss'} · ${f.score}/15` : '0'+(i+1)+' / '+status;
    return `<button type="button" data-boss="${i}"${outcome} aria-current="${i===activeFight()}" aria-pressed="${i===scout}" style="--glow:${boss.color}">
      ${chart ? opponentPrint(boss,i,f) : bossArt(boss.banner, bannerCrop[boss.id] ?? '74% 40%', boss.banner === boss.portrait ? scoutSources(boss) : '')}
      <small>${label}</small>
      <span class="boss-banner-label"><b>${escapeHTML(boss.name)}</b>${bossStatIcons(boss)}</span></button>`;
  }).join('')}</div>`;
}

function statTiles(boss,values) {
  return `<div class="stat-tiles">${boss.tests.map((index,i)=>{
    const target = targetFor(boss,index);
    const met = values && values[i] >= target;
    const value = values ? values[i] + '/' + target : target;
    return `<span${values ? ` class="${met ? 'target-met' : 'target-missed'}"` : ''}>${statIcon(stats[index])}${stats[index]}<b>${value}</b>${values ? `<small class="sr-only">${met ? 'Target met' : 'Target missed'}</small>` : ''}</span>`;
  }).join('')}</div>`;
}

function opponent() {
  const current=activeFight();
  if (current===rounds) return '';
  // Stack the previews in one grid cell so the tallest rule sets a stable height.
  return `<div class="opponents" aria-live="polite">${day.bosses.map((b,i)=>{
    const label=i===current ? (recap?'Fight result':'Current boss') : i<current ? 'Past fight' : 'Scouting';
    return `<section class="opponent" style="--glow:${b.color}" aria-hidden="${i!==scout}">
      <div class="villain">
        ${bossArt(b.portrait, position(b), scoutSources(b), i === scout ? 'high' : 'low')}
        <small>${label} · 0${i+1}</small>
        <h2>${b.name}</h2>
      </div>
      <div class="challenge">
        <div class="target">Meet 2 of 3 targets</div>
        ${statTiles(b)}
        <div class="signature"><b>${b.title}</b> ${b.rule}</div>
      </div>
    </section>`;
  }).join('')}</div>`;
}

function setAtmosphere() {
  const boss=day.bosses[Math.min(rounds-1,activeFight())];
  const backdrop = $('#atmosphere');
  backdrop.dataset.boss = boss.id;
  document.body.style.setProperty('--aura',boss.color);
  backdrop.style.setProperty('--crop',position(boss));
  backdrop.style.setProperty('--portrait','url("' + boss.portrait + '")');
  backdrop.style.setProperty('--landscape','url("' + boss.banner + '")');
}

// Keep the full attribution in expanded fight reports.
const origins = {
  bunyan:'Lumberjack folklore', mermaid:'Andersen', snowqueen:'Andersen', sandman:'Andersen',
  pigs:'The Three Little Pigs', shere:'The Jungle Book', mowgli:'The Jungle Book',
  reaper:'Folklore', michael:'Revelation 12', tinker:'Peter and Wendy', david:'1 Samuel 17',
  leonidas:'Ancient Sparta', hannibal:'Carthage', minotaur:'Greek myth', perseus:'Greek myth',
  tortoise:'Aesop', aladdin:'Arabian Nights', genie:'Arabian Nights', jekyll:'Stevenson', mummy:'Conan Doyle',
  werewolf:'Ovid', einstein:'Physicist', alexander:'Macedon', ahab:'Moby-Dick', toothfairy:'Folklore',
  hermes:'Greek myth', tin:'The Wizard of Oz', witch:'The Wizard of Oz',
};

// Keep the front in the grid so turning a card never moves its neighbors.
function storyCard(card, front) {
  const {title, story} = stories[card.id];
  const name = escapeHTML(card.name);
  return `<div class="story-card">
    <div class="story-turn">
      ${front}
      <div class="story-back" tabindex="0" role="group" aria-label="${name} story" inert>
        <strong>${name}</strong><em>${escapeHTML(title)}</em>
        <p>${escapeHTML(story)}</p>
      </div>
    </div>
    <button type="button" class="story-flip" aria-expanded="false">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11a8 8 0 0 1 14-4l2 3m0-6v6h-6M20 13a8 8 0 0 1-14 4l-2-3m0 6v-6h6"/></svg>
      <span>Story</span><span class="sr-only"> ${name}</span>
    </button>
  </div>`;
}

function flipStory(event) {
  const button = event.target.closest('.story-flip');
  if (!button) return;
  const turn = button.previousElementSibling;
  const [front,back] = turn.children;
  if (back.inert && matchMedia('(max-width:700px), (max-height:500px)').matches) {
    return showStory(front,back,button,event.detail === 0);
  }
  const reading = back.inert;
  front.inert = reading;
  back.inert = !reading;
  turn.classList.toggle('reading',reading);
  button.setAttribute('aria-expanded', String(reading));
  button.querySelector('span').textContent = reading ? 'Front' : 'Story';
  if (reading) back.scrollTop = 0;
  const updateCue = () => button.parentElement.classList.toggle('more-story',
    !back.inert && back.scrollHeight - back.clientHeight - back.scrollTop > 2);
  back.onscroll = updateCue;
  updateCue();
}

// The phone reader borrows the two faces without moving the original grid slot.
function showStory(front,back,button,keyboard) {
  const portrait = front.querySelector('img');
  const origin = portrait.getBoundingClientRect();
  const dialog = document.createElement('dialog');
  dialog.className = 'story-reader';
  dialog.setAttribute('aria-label',back.getAttribute('aria-label'));
  const turn = document.createElement('div');
  turn.className = 'story-turn reading';
  const art = portrait.cloneNode();
  // Keep the decoded face available while the larger reader image loads.
  if (art.srcset) {
    art.sizes = 'min(330px, 88vw)';
    if (portrait.currentSrc) art.style.background = `center / cover url("${portrait.currentSrc}")`;
  }
  const story = back.cloneNode(true);
  story.inert = false;
  story.prepend(portrait.cloneNode());
  turn.append(art,story);
  const close = document.createElement('button');
  close.className = 'story-hint';
  close.textContent = 'Tap anywhere to flip back';
  dialog.autofocus = !keyboard;
  close.autofocus = keyboard;
  dialog.append(turn,close);
  document.body.append(dialog);
  button.setAttribute('aria-expanded','true');
  dialog.showModal();

  let animation;
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && turn.animate) {
    const box = turn.getBoundingClientRect();
    const x = origin.left + origin.width/2 - box.left - box.width/2;
    const y = origin.top + origin.height/2 - box.top - box.height/2;
    const scale = Math.min(origin.width/box.width,origin.height/box.height);
    animation = turn.animate([
      {transform:`translate(${x}px,${y}px) scale(${scale}) rotateY(0deg)`},
      {transform:'translate(0,0) scale(1) rotateY(-180deg)'},
    ], {duration:420,easing:'cubic-bezier(.4,.12,.25,1)',fill:'both'});
  }
  function finish() {
    button.setAttribute('aria-expanded','false');
    dialog.close();
    dialog.remove();
  }
  dialog.oncancel = dialog.onclick = event => {
    event.preventDefault();
    if (!animation) return finish();
    if (animation.playbackRate < 0) return;
    dialog.classList.add('closing');
    animation.onfinish = finish;
    animation.reverse();
  };
}
game.addEventListener('click',flipStory);
fighterDialog.addEventListener('click',flipStory);

function collectible(card, fightsLeft) {
  const source = fightsLeft === undefined ? card.source : origins[card.id] ?? card.source;
  return storyCard(card, resultCharacterCard({...card, publisher:source, image:card.portrait}, stats,
    {showAbility:true, fightsLeft}));
}

function lineup(roster,fights) {
  if (!roster.length) return '';
  const active = roster.filter(c => remaining(c,fights));
  const spent = roster.filter(c => !remaining(c,fights));
  const chips = spent.map(c => `<button type="button" data-report-fighter="${c.id}" aria-haspopup="dialog">
    <img src="${c.portrait}" alt="">${escapeHTML(c.name)}</button>`).join('');
  return `<aside class="lineup"><small>Your team · ${roster.length}/${recruitCount}</small>
    ${spent.length ? `<div class="spent"><small>Exhausted</small>${chips}</div>` : ''}
    <div class="bench">${active.map(c => collectible(c,remaining(c,fights))).join('')}</div></aside>`;
}

function cardStats(c) {
  return `<span class="card-stats">${stats.map((name,i) =>
    `<span class="${day.bosses[scout].tests.includes(i)?'tested':''}" style="order:${day.bosses[scout].tests.indexOf(i)}">${statIcon(name)}<span>${name}</span><b>${c.stats[i]}</b></span>`).join('')}</span>`;
}

function duoPreview() {
  if (selected.length !== 2) return 'Select two fighters to see their combined stats.';
  const duo = selected.map(i => state.roster[i]);
  const exhausted = duo.filter(c => remaining(c,state.fights) === 1);
  const lastUse = exhausted.length ? '<strong>Last use · '+exhausted.map(c=>c.name).join(', ')+'</strong>' : '';
  const boss = day.bosses[state.fights.length];
  const result = fight(boss, duo, state.fights);
  return `<b>${boss.name} · ${result.cleared}/3 met · ${result.score}/15 points</b>
    ${statTiles(boss,result.values)}${fightEffects(boss,result,'preview')}
    ${lastUse}`;
}

function card(c,i,picking) {
  const left=remaining(c,state.fights);
  return storyCard(c, `<button class="shop-card price-tier" data-card="${i}" data-price="${c.price}" aria-pressed="${selected.includes(i)}" ${!left?'disabled':''}>
    <span class="shop-portrait"><img ${portraitSources(c.portrait, 'min(calc(33.34vw - 12px), 228px)')} src="${c.portrait}" alt=""></span>
    <span class="shop-content"><b>${c.name}</b>${picking?'':cardStats(c)}<span class="card-ability"><strong>${c.ability}</strong>${c.text}</span>
    ${picking?'':`<em>${left?left+' fight'+(left===1?'':'s')+' left':'Exhausted'}</em>`}</span></button>`);
}
function pack(n) {
  return `<div class="stage"><button type="button" id="open" class="booster" aria-label="Open pack ${n} of ${packCount}"></button></div>`;
}
function recruitLabel(pack) {
  if (pack.take === 2) return ['Pick two cards', 'Pick one more', 'Recruit both'][selected.length];
  return selected.length ? 'Recruit ' + pack.cards[selected[0]].name : 'Select a card';
}

function arena(pack) {
  const {roster,fights}=state;
  const indices = pack ? pack.cards.map((_,i) => i) : availableFighters(state);
  const ready = selected.length === (pack ? pack.take : 2);
  const boss = day.bosses[fights.length];
  const title = pack ? 'Pack '+(pack.index+1)+' of '+packCount+' · Pick '+(pack.take===2?'two':'one')
    : 'Fight '+(fights.length+1)+' · '+boss.name;
  const hint = pack ? 'Recruit to reveal ratings. Tap a boss to scout.'
    : indices.length === 2 ? 'Only pair available · Check the preview below.' : 'Select two fighters. Each can fight twice.';
  const cards = indices.map(i => card(pack ? pack.cards[i] : roster[i],i,!!pack)).join('');
  return `<div class="target-strip" aria-hidden="true"></div><h2 tabindex="-1">${title}</h2><p>${hint}</p>
    <div class="cards ${pack ? 'recruit-cards' : 'fighters'} size-${indices.length}">${cards}</div>
    <div class="controls">${pack ? '' : '<div class="duo-preview" aria-live="polite">'+duoPreview()+'</div>'}
      <button class="primary-button" id="commit" ${ready?'':'disabled'}>${pack ? recruitLabel(pack) : 'Fight '+boss.name}</button>
    </div>`;
}

// Keep a fully visible panel still. After a long recap, restore the next
// opponent and its targets above the pack without shifting the pack on open.
function frameBoss() {
  const panel = $('.opponents');
  if (!panel) return;
  const rect = panel.getBoundingClientRect();
  if (rect.top < 0 || rect.bottom > innerHeight) panel.scrollIntoView({block:'start',behavior:'instant'});
}

function updateTargets() {
  const strip = game.querySelector('.target-strip');
  if (!strip) return;
  const boss = day.bosses[scout];
  const tiles = boss.tests.map(i => `<span>${statIcon(stats[i])}${targetFor(boss,i)}</span>`);
  strip.innerHTML = `<div><b>${boss.name}</b>${tiles.join('')}</div>`;
}

const panelObserver = new IntersectionObserver(([entry]) => {
  game.classList.toggle('past-targets', entry.boundingClientRect.bottom <= 0);
}, {threshold:0});

function fightOutcome(fight) {
  return `<span class="results-outcome ${fight.win?'won':'lost'}">${fight.win?'Victory':'Defeat'} <strong>${fight.score}/15</strong></span>`;
}

function reportDuo(fight) {
  return `<ul class="report-duo" aria-label="Fighters">${fight.duo.map(card => {
    const image = card.portrait;
    return `<li><button type="button" class="result-pick" data-report-fighter="${escapeHTML(card.id)}" aria-haspopup="dialog" aria-controls="fighter-detail">${image
      ? `<img src="${escapeHTML(image)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}${escapeHTML(card.name)}</button></li>`;
  }).join('')}</ul>`;
}

function fightEffects(boss, result, view = 'recap') {
  const {penalty, effects} = result;
  const status = penalty ? '−2 ' + stats[boss.hit] : 'Avoided';
  let reason;
  if (boss.trigger === 'veterans') reason = penalty ? 'Both fighters had fought before' : 'At least one fighter made their debut';
  else if (boss.trigger === 'repeat') reason = penalty ? 'Both fighters returned' : 'The pair changed';
  else reason = stats[boss.trigger] + ' target ' + (penalty ? 'missed' : 'met');
  return `<div class="fight-effects">
    <div class="boss-effect ${penalty ? 'triggered' : 'avoided'}">
      ${view !== 'recap' ? '' : `<img src="${boss.portrait}" style="object-position:${position(boss)}" alt="">`}
      <div><b>${boss.title}</b>${view === 'preview' ? '' : `<span>${reason}</span>`}</div>
      <strong>${penalty ? statIcon(stats[boss.hit]) : statIcon('Defense')}${status}</strong>
    </div>
    ${effects.length ? `<div class="fighter-bonuses">${effects.map(effect => `<span>${escapeHTML(effect)}</span>`).join('')}</div>` : ''}
  </div>`;
}

function report(f,i) {
  const b=day.bosses[i];
  return `<article class="report results-panel" style="--glow:${b.color}">
    <header><h3>${b.name}</h3>${fightOutcome(f)}</header>
    ${statTiles(b,f.values)}
    ${reportDuo(f)}
    <strong>${f.cleared+' of 3 challenges cleared'}</strong>
    ${fightEffects(b,f)}</article>`;
}

function showFighterCard(button) {
  const card = day.packs.flat().find(c => c.id === button.dataset.reportFighter);
  $('#fighter-content').innerHTML = collectible(card);
  showPortraitFallbacks(fighterDialog);
  fighterDialog.setAttribute('aria-label',card.name);
  fighterDialog.showModal();
  fighterDialog.scrollTop = 0;
}

function render() {
  panelObserver.disconnect();
  game.classList.remove('past-targets');
  if (fighterDialog.open) fighterDialog.close();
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
        <li data-opponent="${boss.id}" style="--glow:${boss.color}">
          ${chart ? opponentPrint(boss,i) : openingArt(boss, i)}
          <div class="gauntlet-start-boss-label">
            <small>${i+1===rounds ? 'Finale' : 'Fight '+(i+1)}</small>
            <strong>${escapeHTML(boss.name)}</strong>
            ${bossStatIcons(boss)}
          </div>
        </li>`).join('')}</ol>
      <div class="gauntlet-start-controls">
        <p>${format ? instructions : 'Pick one card from each pack and send two fighters into each battle.'}</p>
        <button type="button" class="primary-button" id="start-run">Start Gauntlet</button>
      </div>
    </section>`;
    return;
  }
  const {roster,fights}=state;
  const picking=nextPack(day,state);
  const done=fights.length===rounds;
  setAtmosphere();
  if (done) {
    metrics?.track('results_viewed', { comparison: !!sharedRun });
    // All booster boards have a sweep. Search winning paths only and never
    // present a percentile from another edition's simulations.
    solved ??= { ...solve(day, !!format), counts };
    game.innerHTML = runResults(day, date, state, sharedRun, solved, (boss, result) =>
      statTiles(boss, result.values) + fightEffects(boss, result, 'results'));
    return;
  }
  const title = picking?.take === 2 ? (roster.length ? 'Choose two reinforcements' : 'Choose your opening pair')
    : roster.length ? 'Choose your next recruit' : 'Choose your first recruit';
  const packHint = picking && `Pack ${picking.index+1} of ${packCount} · Select to open`;
  const content=recap?report(fights.at(-1),fights.length-1)+`<button class="primary-button" id="next">${picking?'Next pack':'Next fight'}</button>`
    :picking?`<div class="sealed-pack"><h2>${title}</h2>
      <p>${packHint}</p>${pack(picking.index+1)}</div>
      <div class="pack-preview" inert>${arena(picking)}</div>`
    :arena(false);
  game.innerHTML=banners()+`<div class="gauntlet-arena">${opponent()}<section class="tabletop">${content}</section></div>`+lineup(roster,fights);
  panelObserver.observe(game.querySelector('.opponents'));
  updateTargets();
  const bench = game.querySelector('.bench');
  if (bench) showPortraitFallbacks(bench);
}

let consecutiveSkips = 0;
function prepareFight() {
  const boss = day.bosses[state.fights.length];
  if (boss && consecutiveSkips < 2) prepareBattle(boss.id, state.roster, { duel: true });
}

function movie() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const dialog = $('#movie');
  dialog.showModal();
  const index = state.fights.length - 1;
  let completed = false;
  const stop = playDuel(dialog.querySelector('canvas'), day.bosses[index], state.fights[index], () => {
    completed = true;
    dialog.close();
  });
  dialog.querySelector('button').onclick = () => dialog.close();
  dialog.onclose = () => {
    consecutiveSkips = completed ? 0 : consecutiveSkips + 1;
    stop();
    accent(game.querySelector('.report:last-of-type .boss-effect strong'));
  };
}

game.onclick=async event=>{
  const btn=event.target.closest('button');
  if (!btn||btn.disabled) return;
  const {boss,card}=btn.dataset;
  const picking=nextPack(day,state);
  if (btn.id==='start-run') {
    if (!saveProgress(actions)) return;
    started=true;
    render();
    frameBoss();
    prepareFight();
    game.focus({preventScroll:true});
  } else if (btn.hasAttribute('data-report-fighter')) {
    showFighterCard(btn);
  } else if (btn.classList.contains('fight-toggle')) {
    const details = document.getElementById(btn.getAttribute('aria-controls'));
    details.hidden = !details.hidden;
    btn.setAttribute('aria-expanded', String(!details.hidden));
  } else if (boss!==undefined) {
    if (scout === Number(boss)) return;
    scout=Number(boss);
    updateTargets();
    game.querySelectorAll('[data-boss]').forEach((tab,i)=>tab.setAttribute('aria-pressed',i===scout));
    game.querySelectorAll('.opponent').forEach((panel,i)=>panel.setAttribute('aria-hidden',i!==scout));
    game.querySelectorAll('.card-stats').forEach(row => {
      [...row.children].forEach((tile,i)=>{
        const order=day.bosses[scout].tests.indexOf(i);
        tile.classList.toggle('tested',order>=0);
        if (!picking) tile.style.order=order;
      });
    });
    accent(game.querySelector('.opponent[aria-hidden=false] .villain img'));
  } else if(btn.id==='next') {
    recap=false; scout=state.fights.length; render();
    prepareFight();
    frameBoss();
    $('.gauntlet-arena').classList.add('advancing');
    $(picking ? '#open' : '.tabletop > h2').focus({preventScroll:true});
  } else if(btn.id==='open') {
    const origin = btn.getBoundingClientRect();
    ripPack();
    // Reuse the loaded cards and keep the arena and bench in place.
    const preview = $('.pack-preview');
    preview.parentElement.replaceChildren(...preview.children);
    $('.tabletop > h2').focus({preventScroll:true});
    openPack(btn, origin, game.querySelectorAll('.recruit-cards .story-card'));
  } else if(card!==undefined) {
    const i=Number(card);
    const take = picking ? picking.take : 2;
    selected = selected.includes(i) ? selected.filter(x => x !== i) : [...selected, i].slice(-take);
    for(const item of game.querySelectorAll('[data-card]')) {
      item.setAttribute('aria-pressed',String(selected.includes(Number(item.dataset.card))));
    }
    if (selected.includes(i)) accent(btn);
    $('#commit').disabled = selected.length !== take;
    if(!picking) $('.duo-preview').innerHTML=duoPreview();
    if(picking) $('#commit').textContent=recruitLabel(picking);
  } else if(btn.id==='commit') {
    if (!picking) {
      if (commit(selected)) movie();
      return;
    }
    const picks = selected.map(index => {
      const face = game.querySelector(`.recruit-cards [data-card="${index}"] img`);
      return { origin:face.getBoundingClientRect(), preview:face.currentSrc, card:picking.cards[index] };
    });
    if (!commit(picking.take === 1 ? selected[0] : selected)) return;
    prepareFight();
    const recruits = [...game.querySelectorAll('.bench article')].slice(-picks.length);
    function reveal(i) {
      const {origin,preview,card} = picks[i];
      const recruit = recruits[i];
      const another = i+1 < picks.length;
      revealRecruit(origin, recruit, portrait => {
        if (!recruit.isConnected) return;
        const landing = flyCard(takeCard(portrait), recruit.querySelector('.result-card-art img'), {
          name:card.name, count:(state.roster.length-picks.length+i+1)+'/'+recruitCount,
        });
        cardTap(landing);
        return another ? () => reveal(i+1) : frameBoss;
      }, preview, another ? 'Reveal next' : 'Continue');
    }
    reveal(0);
  } else if(btn.classList.contains('results-copy')) {
    const url=new URL(location.pathname,location.origin);
    url.search=new URLSearchParams({day:date,v:version,run:encodeGauntletRun(actions)});
    const rank = isPreview ? '' : gauntletRankLabel(solved, state);
    const fights = state.fights.map(f => f.win ? '🟩' : '🟥').join('');
    const text = `${resultTitle(date, isPreview ? 'Gauntlet · ' + format.name + ' playtest' : 'Gauntlet')}\n${fights}  ${state.wins}/${rounds} wins\n⚔️ ${state.total} / ${rounds * 15}\n\n${resultRankLine(rank)}${url}`;
    if (!await shareResults(btn, text, metrics?.track)) window.prompt('Copy result',text);
  }
};
restore();
if (!isPreview && key === dailyKey) import('../analytics.js?v=4').then(({ setupAnalytics }) => {
  const done = state.fights.length === rounds;
  metrics = setupAnalytics({
    mode: 'gauntlet', version, day: date, boss: day.bosses.at(-1).id, shared: !!sharedRun,
    progress: done ? 'finished' : actions.length ? 'resumed' : 'new',
  });
  if (done) metrics?.track('results_viewed', { comparison: !!sharedRun });
}).catch(() => {});
window.addEventListener('storage',e=>{if(e.key===key) restore();});
