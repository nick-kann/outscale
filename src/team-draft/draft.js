import { statIcon } from '../shared/stat-icons.js';
import { portraitSource, portraitCrop, bossPortraitPosition, bossPortraitSource, showBossAtmosphere } from '../shared/portraits.js?art=6';
import { dateKey } from '../shared/game.js';
import { affectedByBossRule, BOSS_PENALTY_POINTS, dailyDraft, DOOMSDAY_DAY, DOOMSDAY_VERSION, draftMissions, draftRatingMax, draftStatGuide, challengeTarget, draftShareText, draftStats, fitRating, hasTech, isBossCounter, isDoomsdayDraft, isHardDraft, isModernDraft, lineupRankLabel, missionOutcome, readChallenge, requiresFullBudget, scoreTeam, TEAM_VERSION, usesAllGreenScreen, weightedFitDivisor } from './team.js?v=21.1';
import { copyResults, copyResultsButton } from '../shared/results-copy.js';
import { setupHowToPlay, teamDraftGuide } from '../shared/how-to-play.js?v=2';
import { cardPortrait, escapeHTML, resultCharacterCard, showPortraitFallbacks } from '../shared/result-character-card.js?v=7';

const $ = selector => document.querySelector(selector);
let playback;
function loadPlayback() {
  return playback ??= import('../playback/draft-playback.js?v=2.8').catch(() => null);
}

const phoneLayout = matchMedia('(max-width: 700px)');
const draftBar = $('#draft-budget');
const stickyPhaseWeights = $('#sticky-phase-weights');
let displayedPhaseWeights = '';
const desktopBarPosition = document.createComment('Desktop draft controls');
draftBar.before(desktopBarPosition);

function placeDraftBar() {
  // A bottom-sticky control belongs after the page content it follows.
  if (phoneLayout.matches) document.body.append(draftBar);
  else desktopBarPosition.after(draftBar);
}

phoneLayout.addEventListener('change', placeDraftBar);
placeDraftBar();
new ResizeObserver(() => {
  if (phoneLayout.matches) document.documentElement.style.setProperty('--draft-bar-height', `${draftBar.offsetHeight}px`);
}).observe(draftBar);
const params = new URLSearchParams(location.search);
const target = challengeTarget(params);
const home = new URL('../../?og', import.meta.url);
const doomsdayMap = params.get('map') === 'doomsday' || isDoomsdayDraft(target?.version);
const pastChallenge = !doomsdayMap && target && target.day < dateKey() && Boolean(params.get('team'));
const offerReplay = pastChallenge && params.get('replay') !== '1';
let challenge = null;
let draft;
setupHowToPlay(() => {
  const finale = draft?.missions.at(-1);
  return teamDraftGuide({
    hasOpening: !draft || Boolean(draft.approaches),
    hasBossRule: !draft || Boolean(finale.rule || finale.twist || draft.alternateFinale),
    fullBudget: draft && requiresFullBudget(draft.version),
  });
});
let storageKey;
let groups;
let locked;
let activePhase;
let approach;
let stopPlayback;
let draggedPick;
let dropTarget;
const desktopDrag = matchMedia('(min-width: 701px) and (pointer: fine) and (hover: hover)');
const resultCard = document.createElement('div');
resultCard.id = 'result-card';
resultCard.className = 'result-card';
const resultPicks = [];
let expandedResultPick;

const patchNotes = $('#draft-patch-notes');
const patchKey = `super-scadle-draft-patch:${patchNotes.dataset.patch}`;
let patchDismissed = false;
try { patchDismissed = localStorage.getItem(patchKey) === 'dismissed'; } catch { /* Storage is optional. */ }

$('#dismiss-draft-patch').addEventListener('click', () => {
  patchDismissed = true;
  patchNotes.hidden = true;
  try { localStorage.setItem(patchKey, 'dismissed'); } catch { /* Storage is optional. */ }
  $('#shop-title').focus({ preventScroll: true });
});

const modern = () => isModernDraft(draft.version);
const stats = () => draftStats(draft.version);
const picks = () => modern() ? groups : groups.map(group => group[0] ?? null);
const selectedMissions = () => draftMissions(draft, approach);
const playerScore = () => scoreTeam(draft, picks(), approach);
const findCard = id => draft.shop.find(card => card.id === id);
const spent = () => groups.flat().reduce((sum, id) => sum + findCard(id).price, 0);
const groupNames = group => group.map(({ card }) => card.name).join(', ') || 'Unassigned';
function compareRow(label, phase, mission, path) {
  const bonus = bossBonusText(mission, phase);
  return `<div class="compare-row"><span class="compare-label">${label}${path ? `<small>${escapeHTML(path)}</small>` : ''}
    ${bonus ? `<small>${escapeHTML(bonus)}</small>` : ''}</span>
    <strong>${phase.score}/15</strong>${phasePicks(phase, mission)}</div>`;
}

// Keep screening off the main thread so the loading indicator can report real progress.
function generate(day, version) {
  return new Promise((resolve, reject) => {
    const progress = $('#draft-load-progress');
    const fill = progress.firstElementChild;
    progress.removeAttribute('aria-valuenow');
    fill.style.removeProperty('width');
    $('#draft-loading').hidden = false;
    let worker;
    try { worker = new Worker(new URL('./draft-worker.js?v=21.1', import.meta.url), { type: 'module' }); }
    catch { resolve(dailyDraft(day, version)); return; }
    worker.addEventListener('message', ({ data }) => {
      if (data.draft) {
        worker.terminate();
        resolve(data.draft);
        return;
      }
      const percent = Math.round(data.progress * 100);
      fill.style.width = `${percent}%`;
      progress.setAttribute('aria-valuenow', percent);
    });
    worker.addEventListener('error', () => {
      worker.terminate();
      try { resolve(dailyDraft(day, version)); }
      catch (error) { reject(error); }
    });
    worker.postMessage({ day, version });
  });
}

async function fetchPublishedDraft(day, version) {
  try {
    const url = new URL(`../../assets/drafts/${version}/${day}.json`, import.meta.url);
    const response = await fetch(url, { signal: AbortSignal.timeout(3000) });
    if (!response.ok) return null;
    const built = await response.json();
    if (built.day !== day || built.version !== version || built.benchmark?.bestIsGreen !== true) return null;
    for (const mission of built.missions) {
      if (mission.rule) mission.rule.ids = new Set(mission.rule.ids);
    }
    return built;
  } catch {
    return null;
  }
}

async function buildDraft(day, version) {
  if (usesAllGreenScreen(version)) {
    const published = await fetchPublishedDraft(day, version);
    if (published) return published;
  }
  // A cached attempt skips the shop search if it still produces the same card list.
  const key = `super-scadle-draft-shop-${version}:${day}`;
  const ids = shop => shop.map(card => card.id).join(',');
  let saved;
  try { saved = JSON.parse(localStorage.getItem(key)); } catch { /* Storage is optional. */ }
  const hinted = Number.isInteger(saved?.attempt) ? dailyDraft(day, version, saved.attempt) : null;
  if (hinted && ids(hinted.shop) === saved.shop) return hinted;
  const fresh = await generate(day, version);
  if (Number.isInteger(fresh.attempt)) {
    try { localStorage.setItem(key, JSON.stringify({ attempt: fresh.attempt, shop: ids(fresh.shop) })); }
    catch { /* Storage is optional. */ }
  }
  return fresh;
}

function useDraft(built) {
  closeResultCard();
  stopPlayback?.();
  stopPlayback = undefined;
  draft = built;
  renderBossBanner(built);
  const { day } = built;
  storageKey = `super-scadle-draft-${draft.version}:${day}`;
  groups = draft.missions.map(() => []);
  locked = false;
  activePhase = 0;
  approach = 0;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (!Array.isArray(saved?.picks) || saved.picks.length !== groups.length) return;
    const seen = new Set();
    let left = draft.budget;
    groups = saved.picks.map(group => {
      const ids = modern() ? Array.isArray(group) ? group : [] : [group];
      return ids.filter(id => {
        const card = findCard(id);
        if (!card || seen.has(id) || card.price > left) return false;
        seen.add(id);
        left -= card.price;
        return true;
      });
    });
    if (draft.approaches && saved.approach === 1) approach = 1;
    locked = saved.locked === true && Boolean(playerScore());
  } catch { /* Storage is optional. */ }
}

function renderBossBanner({ boss, missions }) {
  const bossId = missions.at(-1)?.boss;
  showBossAtmosphere($('#atmosphere'), bossId);
  const banner = $('#draft-boss');
  banner.classList.remove('has-portrait');
  if (!boss) {
    banner.textContent = 'Classic Team Draft';
    return;
  }

  banner.innerHTML = `<span class="draft-boss-copy"><span>Boss encounter</span><strong>${escapeHTML(boss)}</strong></span>`;
  if (!bossId) return;

  const portrait = new Image();
  portrait.className = 'draft-boss-art';
  portrait.alt = '';
  if (Object.hasOwn(bossPortraitPosition, bossId)) portrait.style.objectPosition = bossPortraitPosition[bossId];
  portrait.addEventListener('error', () => {
    if (!banner.contains(portrait)) return;
    portrait.remove();
    banner.classList.remove('has-portrait');
  }, { once: true });
  banner.append(portrait);
  banner.classList.add('has-portrait');
  portrait.src = bossPortraitSource(bossId);
}

function save() {
  try { localStorage.setItem(storageKey, JSON.stringify({ picks: picks(), locked, approach })); }
  catch { /* The current lineup remains playable. */ }
}

function assignment(id, phase) {
  const card = findCard(id);
  const label = escapeHTML(card.name);
  const move = modern() ? `<details class="assignment-move">
    <summary data-move-picker="${id}" aria-label="Move ${label}">Move <span aria-hidden="true">↗</span></summary>
    <div class="assignment-destinations">
      ${draft.missions.map((mission, index) => index === phase ? '' : `<button type="button" data-move="${id}" data-destination="${index}" aria-label="Move ${label} to Phase ${index + 1}">Phase ${index + 1}</button>`).join('')}
    </div>
  </details>` : '';
  return `<li data-assigned-card="${id}"><span class="assignment-name"${modern() ? ` data-drag-card="${id}" data-source-phase="${phase}"` : ''}>
    <span class="assignment-portrait" aria-hidden="true">${cardPortrait(card)}</span>
    <span>${label} <small>$${card.price}</small></span></span>
    <div class="assignment-controls">${move}<button type="button" data-remove="${id}" aria-label="Remove ${label}">Remove</button></div></li>`;
}

function weightDots(weight) {
  return `<span class="stat-weight" aria-hidden="true">${'•'.repeat(weight)}</span><span class="sr-only"> weight ${weight}</span>`;
}

function phaseHints(mission, showWeights = false) {
  let shown = [mission.primary, mission.secondary];
  if (modern() && mission.weights) {
    // Prefer the encounter's named stats when weights tie.
    shown = [...new Set([...shown, ...stats().keys()])]
      .filter(index => mission.weights[index] > 0)
      .sort((a, b) => mission.weights[b] - mission.weights[a]);
    if (!showWeights) shown = shown.slice(0, 2);
  }
  return `<ul class="phase-stat-hints" aria-label="Key stats">${shown.map(index => {
    const stat = stats()[index];
    return `<li>${statIcon(stat)}${stat}${showWeights && mission.weights
        ? weightDots(mission.weights[index]) : ''}</li>`;
  }).join('')}</ul>`;
}

function openingChoices() {
  return `<div class="draft-approaches" role="group" aria-label="Phase 1 approach">
    ${draft.approaches.map((option, index) => `<div class="draft-approach">
      <label class="draft-approach-option">
        <input type="radio" name="draft-approach" data-approach="${index}" ${index === approach ? 'checked' : ''}>
        <span>${escapeHTML(option.name)}</span>
      </label>
      <p>${escapeHTML(option.description)}</p>
      ${phaseHints(option, true)}
      ${draft.alternateFinale ? `<p><strong>Finale</strong> · ${escapeHTML(draftMissions(draft, index).at(-1).name)}</p>
      ${phaseHints(draftMissions(draft, index).at(-1), true)}` : ''}
    </div>`).join('')}
  </div>`;
}

function render() {
  if (draggedPick) clearDraftDrag();
  const result = playerScore();
  const missions = selectedMissions();
  const showingResults = locked && !stopPlayback;
  const remaining = draft.budget - spent();
  const empty = groups.filter(group => !group.length).length;
  const finale = missions.at(-1);
  $('#draft-date').textContent = draft.event ? 'Bonus Team Draft' : draft.day;
  $('#draft-instructions').textContent = locked || modern() ? '' : 'Draft one character for each of the three missions.';
  $('#challenge-status').textContent = challenge && !locked ? 'A shared draft is attached. Lock your lineup to see it next to yours.' :
    !offerReplay && !challenge && params.has('team') ? 'That shared lineup is invalid. You can still play this draft.' : '';
  $('#budget').innerHTML = `$${remaining}<span class="budget-left"> left</span><span class="budget-detail"> of $${draft.budget} · ${groups.flat().length} drafted</span>`;
  draftBar.classList.toggle('locked', locked);
  draftBar.hidden = locked;
  $('#jump-to-shop').hidden = locked;
  $('#phase-tabs').innerHTML = modern() && !locked ? draft.missions.map((mission, index) =>
    `<button class="secondary-button" data-phase-tab="${index}" data-phase-drop="${index}" aria-pressed="${index === activePhase}"
      title="${escapeHTML(missions[index].name)}" aria-label="Draft into phase ${index + 1}, ${groups[index].length} assigned">
      <span class="phase-tab-label">Phase </span><span class="phase-tab-short">P</span>${index + 1}<span class="phase-tab-count" aria-hidden="true"> · ${groups[index].length}</span></button>`).join('') : '';
  const weights = locked ? '' : compactPhaseWeights(missions[activePhase], activePhase + 1);
  if (weights !== displayedPhaseWeights) {
    displayedPhaseWeights = weights;
    stickyPhaseWeights.innerHTML = weights;
  }
  $('#lock-team').disabled = locked || !result;
  $('#draft-workspace').hidden = locked;
  $('#draft-playback').hidden = !stopPlayback;
  $('#draft-results').hidden = !showingResults;
  if (locked) {
    if (showingResults) renderResults(result);
    return;
  }
  const phaseRule = empty && !locked
    ? `${empty} unassigned ${empty === 1 ? 'phase scores' : 'phases score'} zero if left empty.`
    : 'Three phases, up to 15 points each.';
  const budgetRule = requiresFullBudget(draft.version) && remaining > 0
    ? remaining === 1 ? 'Swap a pick to spend the final $1.' : 'Spend the full budget to lock your lineup.'
    : '';
  $('#draft-rule').textContent = modern() ? [budgetRule, phaseRule].filter(Boolean).join(' ') : '';
  $('#missions').innerHTML = missions.map((mission, index) => {
    const twist = mission.twist;
    return `<article class="draft-mission ${index === activePhase ? 'active' : ''}" data-phase-drop="${index}">
      ${modern() ? `<span class="phase-label">Phase ${index + 1}</span>` : ''}
      <h2>${escapeHTML(index === 0 && draft.approaches ? draft.missions[0].name : mission.name)}</h2>
      ${index === 0 && draft.approaches ? openingChoices() : `
        <p>${escapeHTML(mission.description)}</p>
        ${phaseHints(missions[index], Boolean(draft.approaches))}
      `}
      ${mission.rule && !twist ? `<p class="boss-rule"><strong>${escapeHTML(mission.rule.description)}.</strong> ${escapeHTML(mission.rule.label)} picks lose up to ${BOSS_PENALTY_POINTS} points each in this phase.</p>` : ''}
      ${twist ? `<p class="boss-rule"><strong>${escapeHTML(twist.label)}.</strong> ${escapeHTML(twist.description)}</p>` : ''}
      ${groups[index].length ? `<ul class="phase-lineup">${groups[index].map(id => assignment(id, index)).join('')}</ul>` : '<p class="phase-empty">No characters assigned.</p>'}
      <button class="secondary-button phase-select" data-phase="${index}" aria-pressed="${index === activePhase}">
        ${index === activePhase ? 'Drafting here' : 'Draft here'}</button>
    </article>`;
  }).join('');
  patchNotes.hidden = Boolean(challenge) || patchDismissed || draft.version !== patchNotes.dataset.version;
  $('#shop-instruction').textContent = `Drafting for ${missions[activePhase].name}`;
  const spendable = remaining + (modern() ? 0 : findCard(groups[activePhase][0])?.price ?? 0);
  const assignments = new Map(groups.flatMap((group, index) => group.map(id => [id, index])));
  $('#shop').innerHTML = draft.shop.map(card => {
    const name = escapeHTML(card.name);
    const phase = assignments.get(card.id);
    const onTeam = phase !== undefined;
    const available = !onTeam && card.price <= spendable;
    return `<article class="shop-card price-tier" data-price="${card.price}"${modern() && available ? ` data-drag-card="${card.id}"` : ''}>
      <div class="shop-portrait">${cardPortrait(card, 'lazy')}
      <div class="shop-tags">
      ${affectedByBossRule(finale, card) ? `<span class="boss-tag" title="Loses up to ${BOSS_PENALTY_POINTS} points in the boss phase"><span class="sr-only">Finale penalty: </span>${escapeHTML(finale.rule.label)}</span>` : ''}
      ${isBossCounter(finale, card) ? `<span class="boss-tag boss-counter" title="Assign to the finale to trigger ${escapeHTML(finale.twist.label)}"><span class="sr-only">Finale bonus: </span>${escapeHTML(finale.twist.tag ?? 'Hacker')}</span>` : ''}
      </div></div>
      <div class="shop-content"><div class="shop-title"><h3>${name}</h3>
      <p class="shop-meta">${escapeHTML(card.publisher)}</p>
      <strong>$${card.price}</strong></div>
      <button class="secondary-button" data-card="${card.id}" ${available ? '' : 'disabled'}${onTeam ? ' data-drafted' : ''}>
      ${onTeam ? `<span aria-hidden="true">✓</span> In Phase ${phase + 1}` : card.price > spendable ? 'Over budget' : '<span aria-hidden="true">+</span> Draft'}<span class="sr-only"> ${name}</span></button></div>
    </article>`;
  }).join('');
  showPortraitFallbacks($('#shop'));
  showPortraitFallbacks($('#missions'));
  syncDesktopDrag();
}

const formatFit = value => Number(value.toFixed(3));

function phaseStatWeights(mission) {
  const weights = modern() && mission.weights;
  return stats().map((stat, index) => ({
    stat,
    index,
    weight: weights ? weights[index] : (index === mission.primary ? 2 : 0) + (index === mission.secondary ? 1 : 0),
  })).filter(({ weight }) => weight > 0).sort((a, b) => b.weight - a.weight);
}

function compactPhaseWeights(mission, phaseNumber) {
  const weights = phaseStatWeights(mission).map(({ stat, weight }) =>
    `<li title="${stat} weight ${weight}">${statIcon(stat)}<span class="stat-weight" aria-hidden="true">${'<span></span>'.repeat(weight)}</span><span class="sr-only">${stat} weight ${weight}</span></li>`).join('');
  return `<ul aria-label="Phase ${phaseNumber} stat weights">${weights}</ul>`;
}

function weightedStatHints(mission) {
  const weights = phaseStatWeights(mission).map(({ stat, weight }) =>
    `<li>${statIcon(stat)}${stat}${weightDots(weight)}</li>`).join('');
  return `<ul class="phase-stat-hints" aria-label="Phase stat weights">${weights}</ul>`;
}

function phasePicks(phase, mission) {
  const chips = phase.contributions.map((pick, rank) => {
    const index = resultPicks.push({ pick, rank, mission }) - 1;
    const { card, points } = pick;
    const image = portraitSource(card);
    return `<button type="button" class="pick result-pick" data-result-pick="${index}" aria-expanded="false">${image
      ? `<img src="${escapeHTML(image)}"${portraitCrop(card)} alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}
      ${escapeHTML(card.name)} <b class="pick-points">+${points}<span class="sr-only"> points</span></b></button>`;
  });
  return `<div class="compare-picks">${weightedStatHints(mission)}
    <div class="compare-pick-buttons">${chips.join('') || '<span class="compare-pick">Unassigned</span>'}</div></div>`;
}

function closeResultCard() {
  expandedResultPick?.setAttribute('aria-expanded', 'false');
  expandedResultPick?.removeAttribute('aria-controls');
  expandedResultPick = undefined;
  resultCard.remove();
}

function toggleResultCard(button) {
  const wasExpanded = button === expandedResultPick;
  closeResultCard();
  if (wasExpanded) return;

  const { pick, rank, mission } = resultPicks[button.dataset.resultPick];
  const { card, fit, points, penalty, capReduction } = pick;
  const names = stats();
  const weighted = modern() && Boolean(mission.weights);
  const fitDivisor = weighted ? weightedFitDivisor(mission) : 1;
  const terms = phaseStatWeights(mission).map(({ stat, index, weight }) => {
    const rating = card.stats[index];
    const value = weighted ? fitRating(rating, draft.version) : rating;
    return { stat, rating, value, weight, subtotal: value * weight / fitDivisor };
  });
  const roundedFit = formatFit(terms.reduce((sum, term) => sum + term.subtotal, 0)) !== fit;
  const tech = hasTech(draft.version);
  const hard = isHardDraft(draft.version);
  const boosted = mission.twist?.kind === 'backup' && rank === 1;
  const divisor = tech ? (boosted ? 4 : 8 ** rank) : (hard ? 4 ** rank : 2 ** rank);
  const notes = [
    hard && !tech && 'This draft uses a scoring curve before awarding points.',
    rank > 0 && `Backup share · 1/${divisor}${boosted ? ` with ${mission.twist.label}` : ''}`,
    penalty && `${mission.setback?.label ?? 'Boss rule'} · −${penalty} points`,
    capReduction && `Phase cap · −${capReduction} points`,
  ].filter(Boolean);
  resultCard.innerHTML = `${resultCharacterCard(card, names)}
    <section class="result-card-phase" aria-labelledby="result-card-phase">
      <p class="result-card-role">${rank === 0 ? 'Lead pick' : 'Backup pick'}</p>
      <h3 id="result-card-phase">${escapeHTML(mission.name)}</h3>
      <p class="result-card-points"><strong>+${points}</strong> points added</p>
      <table class="result-card-math">
        <thead><tr><th scope="col">Stat</th><th scope="col">Calculation</th><th scope="col">Subtotal</th></tr></thead>
        <tbody>${terms.map(({ stat, value, weight, subtotal }) =>
          `<tr><th scope="row">${stat}</th><td>${value} × <strong class="stat-weight" title="Stat weight">${weight}</strong>${weighted ? ` ÷ ${fitDivisor}` : ''}</td><td>${formatFit(subtotal)}</td></tr>`).join('')}</tbody>
        <tfoot><tr><th scope="row" colspan="2">Stat total${roundedFit ? ' (rounded)' : ''}</th><td>${formatFit(fit)}</td></tr></tfoot>
      </table>
      ${terms.some(({ rating, value }) => rating !== value)
        ? `<p>Curved ratings · ${terms.filter(({ rating, value }) => rating !== value).map(({ stat, rating, value }) => `${stat} ${rating} → ${value}`).join(' · ')}</p>` : ''}
      ${notes.length ? `<ul class="result-card-adjustments">${notes.map(note => `<li>${escapeHTML(note)}</li>`).join('')}</ul>` : ''}
    </section>`;
  const picks = button.closest('.compare-picks');
  picks.append(resultCard);
  showPortraitFallbacks(resultCard);
  button.setAttribute('aria-expanded', 'true');
  button.setAttribute('aria-controls', resultCard.id);
  expandedResultPick = button;
}

function bossBonusText(mission, phase) {
  const bonus = phase.bossBonus ?? phase.contributions.find(pick => pick.backupBonus)?.backupBonus;
  return bonus ? `${mission.twist.label} +${bonus}` : '';
}

function renderResults(result) {
  closeResultCard();
  resultPicks.length = 0;
  const ratingMax = draftRatingMax(draft.version);
  const fitScale = Array.from({ length: ratingMax }, (_, index) => `${index + 1} → ${fitRating(index + 1, draft.version)}`).join(' · ');
  const rival = challenge && scoreTeam(draft, challenge.ids, challenge.approach ?? 0);
  const missions = selectedMissions();
  const rivalMissions = rival ? draftMissions(draft, challenge.approach ?? 0) : missions;
  const top = lineupRankLabel(draft, result.total);
  const best = draft.benchmark?.bestLineup;
  const bestResult = best && scoreTeam(draft, best.picks, best.approach);
  const bestMissions = best ? draftMissions(draft, best.approach) : missions;
  const dailyBest = draft.benchmark?.best;
  const bestLabel = draft.event ? 'Challenge best' : 'Daily best';
  const scoreLimit = dailyBest ?? 45;
  $('#draft-results').innerHTML = `<header class="draft-result-header">
    <h2 tabindex="-1" id="draft-result-title">Encounter results</h2>
    ${copyResultsButton('share-team')}
  </header><div class="draft-score-summary results-score-strip"><div class="draft-scores">
    <p class="draft-total"><span>${rival ? 'You' : 'Your score'}</span>${result.total} <small>/ ${scoreLimit}</small></p>
    ${rival ? `<p class="draft-total rival-total"><span>Them</span>${rival.total} <small>/ ${scoreLimit}</small></p>` : ''}</div>
    <div class="draft-score-context">
    ${dailyBest == null ? '' : `<p class="draft-score-caption">${result.total >= dailyBest ? bestLabel + ' matched' : `${bestLabel} <strong>${dailyBest}</strong>`}</p>`}
    ${top == null ? '' : `<p class="draft-rank"><strong>${top}</strong> of possible three-phase lineups.</p>`}
    </div></div>
    <input id="team-link" class="manual-share" aria-label="Your results. Select and copy this text to share." readonly hidden>
    <p id="draft-share-status" role="status"></p>
    <ol class="draft-breakdown">${result.phases.map((phase, index) => {
      const { score } = phase;
      const mission = missions[index];
      const bonus = bossBonusText(mission, phase);
      const rivalMission = rivalMissions[index];
      const showPaths = rival && mission.name !== rivalMission.name;
      const heading = showPaths ? `Phase ${index + 1}` : escapeHTML(mission.name);
      const outcome = missionOutcome(score);
      return `<li class="results-panel"><header class="draft-phase-result"><h3>${heading}</h3>
      ${rival ? '' : `<span class="mission-outcome ${outcome.grade}">${outcome.label} <strong>${score}/15</strong></span>`}</header>
      ${mission.setback ? `<p class="draft-boss-bonus"><strong>${escapeHTML(mission.setback.label)}.</strong> Each pick loses up to ${mission.setback.points} points.</p>` : ''}
      ${rival ? `<div class="draft-compare">${compareRow('You', phase, mission, showPaths ? mission.name : '')}${
        compareRow('Them', rival.phases[index], rivalMission, showPaths ? rivalMission.name : '')}</div>`
        : `${bonus ? `<p class="draft-boss-bonus">${escapeHTML(bonus)}</p>` : ''}${phasePicks(phase, mission)}`}</li>`;
    }).join('')}</ol>
    ${bestResult ? `<details class="draft-best"><summary>Show the ${bestLabel.toLowerCase()} lineup (spoiler)</summary>
      <div class="draft-compare">${bestResult.phases.map((phase, index) => compareRow(`P${index + 1}`, phase, bestMissions[index],
        index === 0 && draft.approaches ? bestMissions[0].name : bestMissions[index].name)).join('')}</div></details>` : ''}
    <details class="draft-score-rules"><summary>How scoring works</summary>
    <p>Each phase is worth up to 15 points. The encounter ceiling is 45.</p>
    <p>${hasTech(draft.version)
      ? 'Each phase weights the ratings it needs. The lead earns its fit as points, so a 12 fit earns 12. Backups earn one eighth, then one sixty-fourth, and so on, of their own fit. Points round to the nearest tenth. A phase caps at 15 points and clears at 12.'
      : isHardDraft(draft.version)
      ? 'Each phase weights the ratings it needs. The lead earns fit × (1 + fit ÷ 15) ÷ 2. For example, a 12 fit earns 10.8 points. Backups earn one quarter, then one sixteenth, and so on, of what their own fit would earn as lead. Points round to the nearest tenth. A phase caps at 15 points and clears at 12.'
      : modern() ? 'Each phase leans on the stats the situation needs, and a 15 fit is a perfect match. The best pick scores that full fit. Later picks add half, then a quarter, and so on, up to 15. 12 or more clears the phase.' : 'Each mission takes its assigned character’s fit directly as points.'}</p>
    ${ratingMax === 7 ? `<p>Ratings use a 1–7 scale. The fit calculation uses these adjusted values to keep each phase out of 15.</p><p>${fitScale}</p>` : ''}
    <dl>${stats().map((stat, index) => `<div><dt>${stat}</dt><dd>${draftStatGuide(draft.version)[index]}</dd></div>`).join('')}</dl></details>`;
}

function focusPhase() {
  $('#missions').querySelector(`[data-phase="${activePhase}"]`)?.focus({ preventScroll: true });
}

$('#missions').addEventListener('click', event => {
  if (locked) return;
  const control = event.target.closest('[data-approach]');
  if (control && draft.approaches) {
    approach = Number(control.dataset.approach);
    activePhase = 0;
    save();
    render();
    $('#missions').querySelector(`[data-approach="${approach}"]`)?.focus({ preventScroll: true });
    return;
  }
  const move = event.target.closest('[data-move]');
  if (move && movePick(move.dataset.move, Number(move.dataset.destination))) {
    $('#missions').querySelector(`[data-move-picker="${move.dataset.move}"]`)?.focus();
    return;
  }
  const remove = event.target.closest('[data-remove]');
  const select = event.target.closest('[data-phase]');
  if (!select && !remove) return;
  if (remove) {
    if (!removePick(remove.dataset.remove)) return;
  } else {
    activePhase = Number(select.dataset.phase);
    render();
  }
  focusPhase();
});

// The compact phase switcher stays on screen while browsing the shop, so switching keeps the scroll position.
$('#phase-tabs').addEventListener('click', event => {
  const tab = event.target.closest('[data-phase-tab]');
  if (locked || !tab) return;
  const shop = $('#shop');
  const shopTop = shop.getBoundingClientRect().top;
  activePhase = Number(tab.dataset.phaseTab);
  render();
  if (shopTop < innerHeight && window.scrollY > 0) {
    window.scrollBy(0, shop.getBoundingClientRect().top - shopTop);
  }
  $('#phase-tabs').querySelector(`[data-phase-tab="${activePhase}"]`)?.focus({ preventScroll: true });
});

function removePick(id) {
  if (locked) return false;
  const phase = groups.findIndex(group => group.includes(id));
  if (phase < 0) return false;
  groups[phase] = groups[phase].filter(pick => pick !== id);
  activePhase = phase;
  save();
  render();
  $('#draft-feedback').textContent = `Removed ${findCard(id).name} from Phase ${phase + 1}.`;
  return true;
}

function movePick(id, destination) {
  if (locked || !modern()) return false;
  const previous = groups.findIndex(group => group.includes(id));
  if (previous < 0 || !groups[destination] || previous === destination) return false;
  groups[previous] = groups[previous].filter(pick => pick !== id);
  groups[destination].push(id);
  activePhase = destination;
  save();
  render();
  confirmAssignment(id, destination, 'Moved');
  return true;
}

function draftPick(id, phase) {
  if (locked || !groups[phase] || groups.some(group => group.includes(id))) return false;
  const card = findCard(id);
  const replacement = modern() ? 0 : findCard(groups[phase][0])?.price ?? 0;
  if (!card || spent() - replacement + card.price > draft.budget) return false;
  activePhase = phase;
  if (modern()) groups[phase].push(id);
  else {
    groups[phase] = [id];
    const open = groups.findIndex(group => !group.length);
    if (open !== -1) activePhase = open;
  }
  save();
  render();
  confirmAssignment(id, phase, 'Drafted');
  return true;
}

function confirmAssignment(id, phase, action) {
  $('#missions').querySelector(`[data-assigned-card="${id}"]`)?.classList.add('assignment-confirmed');
  $('#draft-feedback').textContent = `${action} ${findCard(id).name} to Phase ${phase + 1}.`;
}

$('#shop').addEventListener('click', event => {
  const button = event.target.closest('[data-card]');
  if (!button || button.disabled || !draftPick(button.dataset.card, activePhase)) return;
  const nextCard = [...$('#shop').querySelectorAll('[data-card]:not(:disabled)')][0];
  (nextCard ?? ($('#lock-team').disabled ? $('#missions').querySelector(`[data-remove="${button.dataset.card}"]`) : $('#lock-team')))?.focus({ preventScroll: true });
});

function syncDesktopDrag() {
  $('#draft-workspace').querySelectorAll('[data-drag-card]').forEach(card => {
    card.draggable = desktopDrag.matches;
  });
  if (!desktopDrag.matches) clearDraftDrag();
}

function clearDraftDrag() {
  draggedPick?.source.classList.remove('dragging-card');
  draggedPick = null;
  dropTarget = null;
  $('#draft-game').querySelectorAll('.can-drop, .drop-target').forEach(target => target.classList.remove('can-drop', 'drop-target'));
}

desktopDrag.addEventListener('change', syncDesktopDrag);
$('#draft-workspace').addEventListener('dragstart', event => {
  const source = event.target.closest('[data-drag-card]');
  if (!source?.draggable || !desktopDrag.matches || locked || !event.dataTransfer) return;
  const from = source.dataset.sourcePhase;
  draggedPick = { source, id: source.dataset.dragCard, moving: from !== undefined };
  event.dataTransfer.effectAllowed = draggedPick.moving ? 'move' : 'copy';
  event.dataTransfer.setData('text/plain', findCard(draggedPick.id).name);
  source.classList.add('dragging-card');
  $('#draft-game').querySelectorAll('[data-phase-drop]').forEach(phase => {
    phase.classList.toggle('can-drop', phase.dataset.phaseDrop !== from);
  });
  $('#shop-section').classList.toggle('can-drop', draggedPick.moving);
});

$('#draft-workspace').addEventListener('dragend', clearDraftDrag);
$('#draft-game').addEventListener('dragover', event => {
  if (!draggedPick) return;
  const target = event.target.closest('.can-drop');
  if (dropTarget !== target) {
    dropTarget?.classList.remove('drop-target');
    target?.classList.add('drop-target');
    dropTarget = target;
  }
  if (!target) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = draggedPick.moving ? 'move' : 'copy';
});

$('#draft-game').addEventListener('dragleave', event => {
  if (!dropTarget || dropTarget.contains(event.relatedTarget)) return;
  dropTarget.classList.remove('drop-target');
  dropTarget = null;
});

$('#draft-game').addEventListener('drop', event => {
  const target = event.target.closest('.can-drop');
  if (!draggedPick || !target) return;
  event.preventDefault();
  const { id, moving } = draggedPick;
  clearDraftDrag();
  if (target.id === 'shop-section') removePick(id);
  else if (moving) movePick(id, Number(target.dataset.phaseDrop));
  else draftPick(id, Number(target.dataset.phaseDrop));
});

$('#lock-team').addEventListener('click', async () => {
  const result = playerScore();
  if (locked || !result) return;
  locked = true;
  save();
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const missions = selectedMissions();
    $('#playback-encounter').textContent = draft.boss ?? '';
    $('#playback-cue').textContent = 'Preparing mission playback…';
    renderPlaybackPhases(missions, result);
    const pending = () => {};
    stopPlayback = pending;
    render();
    $('#playback-title').focus();
    const renderer = await loadPlayback();
    if (stopPlayback !== pending) return;
    if (!renderer) {
      finishPlayback();
      return;
    }
    $('#playback-cue').textContent = 'Sending in your lineup…';
    const cancel = renderer.playDraft($('#mission-screen'), { ...draft, missions }, result, (index, outcome) => {
      renderPlaybackPhases(missions, result, index, Boolean(outcome));
      const bonus = outcome && bossBonusText(missions[index], result.phases[index]);
      $('#playback-cue').textContent = outcome
        ? `${missions[index].name} · ${outcome.label} · ${result.scores[index]}/15${bonus ? ` · ${bonus}` : ''}`
        : `${missions[index].name} · ${groupNames(result.phases[index].contributions)}`;
    }, finishPlayback);
    if (stopPlayback) stopPlayback = cancel;
    return;
  }
  render();
  $('#draft-result-title').focus();
});

function renderPlaybackPhases(missions, result, active = -1, revealed = false) {
  $('#playback-phases').innerHTML = missions.map((mission, index) => {
    const score = result.scores[index];
    const outcome = index < active || index === active && revealed ? missionOutcome(score) : null;
    const status = outcome?.label ?? (index === active ? 'In progress' : 'Awaiting phase');
    return `<li${index === active ? ' aria-current="step"' : ''}>
      <span class="playback-phase-number">Phase ${index + 1}</span>
      <strong>${escapeHTML(mission.name)}</strong>
      <span class="playback-phase-status${outcome ? ` ${outcome.grade}` : ''}">${status}${outcome ? ` · ${score}/15` : ''}</span>
    </li>`;
  }).join('');
}

function finishPlayback() {
  stopPlayback?.();
  stopPlayback = undefined;
  render();
  $('#draft-result-title')?.focus();
}
$('#skip-playback').addEventListener('click', finishPlayback);

$('#draft-results').addEventListener('click', async event => {
  const resultPick = event.target.closest('[data-result-pick]');
  if (resultPick) {
    toggleResultCard(resultPick);
    return;
  }
  const shareButton = event.target.closest('#share-team');
  if (!shareButton) return;
  const result = playerScore();
  if (!result) return;
  const text = draftShareText(draft, result, picks(), approach, home.href);
  const field = $('#team-link');
  const status = $('#draft-share-status');
  if (await copyResults(shareButton, text)) {
    field.hidden = true;
    status.textContent = '';
  } else {
    field.hidden = false;
    field.value = text;
    field.focus();
    field.select();
    status.textContent = 'Select and copy your results below.';
  }
});

async function start() {
  let built;
  if (doomsdayMap) {
    const version = isDoomsdayDraft(target?.version) ? target.version : DOOMSDAY_VERSION;
    built = dailyDraft(DOOMSDAY_DAY, version);
    if (target?.version === version) challenge = readChallenge(params, built);
    document.title = 'Outscale — Doomsday Team Draft';
    $('.draft-intro h1').innerHTML = 'DOOMS<span>DAY</span>';
    const link = $('#challenge-navigation');
    link.href = home.href;
    link.textContent = 'Play today’s Team Draft';
    link.hidden = false;
  } else if (offerReplay) {
    const replay = new URL(location.href);
    replay.searchParams.set('replay', '1');
    const link = $('#challenge-navigation');
    link.href = replay.href;
    link.textContent = `Replay original challenge · ${target.day}`;
    link.hidden = false;
  } else if (target) {
    built = await buildDraft(target.day, target.version);
    challenge = readChallenge(params, built);
    if (pastChallenge && challenge) {
      const link = $('#challenge-navigation');
      link.href = home.href;
      link.textContent = 'Play today’s Team Draft';
      link.hidden = false;
    }
  }
  if (!challenge && !doomsdayMap) built = await buildDraft(dateKey(), TEAM_VERSION);
  useDraft(built);
  $('#draft-loading').hidden = true;
  $('.draft-page').classList.remove('is-loading');
  render();
  if (!locked && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const warmPlayback = () => { void loadPlayback().then(renderer => renderer?.preloadDraftObjectives(built.missions)); };
    if ('requestIdleCallback' in window) window.requestIdleCallback(warmPlayback, { timeout: 1000 });
    else requestAnimationFrame(() => setTimeout(warmPlayback, 0));
  }
  if (doomsdayMap) return;
  let rolling = false;
  setInterval(async () => {
    const today = dateKey();
    if (challenge || rolling || today === draft.day) return;
    rolling = true;
    try {
      useDraft(await buildDraft(today, TEAM_VERSION));
      render();
    } catch (error) {
      console.error(error);
    } finally {
      $('#draft-loading').hidden = true;
      rolling = false;
    }
  }, 1000);
}

start().catch(error => {
  console.error(error);
  $('#draft-loading').hidden = true;
  $('#draft-start-error').hidden = false;
});
