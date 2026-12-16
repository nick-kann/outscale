import { dateKey } from './game.js';
import { affectedByBossRule, ALL_GREEN_DRAFT_VERSION, BOSS_PENALTY_POINTS, dailyDraft, draftMissions, draftRatingMax, draftRosterSize, draftStatGuide, challengeTarget, draftShareText, draftStats, fitRating, hasTech, isBossCounter, isHardDraft, isModernDraft, lineupRank, missionOutcome, readChallenge, requiresFullBudget, scoreTeam, TEAM_VERSION } from './team.js';
import { playDraft } from './draft-playback.js';

const $ = selector => document.querySelector(selector);
const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const statIconPaths = {
  Power: 'M3 8v8m3-11v14m12-14v14m3-11v8M6 12h12',
  Speed: 'm13 2-9 12h7l-1 8 10-12h-7l1-8Z',
  Defense: 'M12 2 4 5v6c0 5 3 8 8 11 5-3 8-6 8-11V5l-8-3Z',
  Tactics: 'M12 2v5m0 10v5M2 12h5m10 0h5M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm0 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
  Utility: 'M3 8h18v12H3zM8 8V5h8v3M3 13h18m-9-1v3',
  Tech: 'M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3M5 5h14v14H5zm5 5h4v4h-4z',
};
const params = new URLSearchParams(location.search);
const target = challengeTarget(params);
let challenge = null;
let draft;
let storageKey;
let groups;
let locked;
let activePhase;
let approach;
let stopPlayback;

const modern = () => isModernDraft(draft.version);
const stats = () => draftStats(draft.version);
const picks = () => modern() ? groups : groups.map(group => group[0] ?? null);
const selectedMissions = () => draftMissions(draft, approach);
const playerScore = () => scoreTeam(draft, picks(), approach);
const findCard = id => draft.shop.find(card => card.id === id);
const spent = () => groups.flat().reduce((sum, id) => sum + findCard(id).price, 0);
const groupNames = group => group.map(({ card }) => card.name).join(', ') || 'Unassigned';
// A character chip that opens a small card with their ratings and how they scored in this phase.
const pickChip = ({ card, fit, points, penalty }, mission) => `<details class="pick"><summary>${card.image
  ? `<img src="${escapeHTML(card.image)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}${escapeHTML(card.name)}</summary>
  <div class="pick-card"><strong>${escapeHTML(card.name)} · $${card.price}</strong>
  <span>${fitText(card, mission, fit)} → +${points}${penalty ? ` · Boss rule −${penalty}` : ''}</span>
  <span class="pick-stats">${stats().map((stat, index) => `<span>${stat} <b>${card.stats[index]}</b></span>`).join('')}</span></div></details>`;
const compareRow = (label, phase, mission, path) => `<div class="compare-row"><span class="compare-label">${label}${path ? `<small>${escapeHTML(path)}</small>` : ''}
  ${phase.bossBonus || phase.contributions.some(pick => pick.backupBonus) ? `<small>${escapeHTML(bossBonusText(mission, phase))}</small>` : ''}</span>
  <strong>${phase.score}/15</strong><div class="compare-picks">
  ${phase.contributions.length ? phase.contributions.map(pick => pickChip(pick, mission)).join('') : '<span class="compare-pick">Unassigned</span>'}</div></div>`;

// Screening runs in a worker so the page can show a moving progress bar. Fast days finish before
// the bar appears, and browsers without module workers build the draft directly.
function generate(day, version) {
  return new Promise(resolve => {
    const loader = $('#draft-loading');
    const fill = loader.querySelector('span');
    let worker;
    try { worker = new Worker(new URL('./draft-worker.js', import.meta.url), { type: 'module' }); }
    catch { resolve(dailyDraft(day, version)); return; }
    const reveal = setTimeout(() => { loader.hidden = false; }, 150);
    const finish = built => {
      clearTimeout(reveal);
      worker.terminate();
      loader.hidden = true;
      resolve(built);
    };
    worker.addEventListener('message', ({ data }) => {
      if (data.draft) return finish(data.draft);
      fill.style.width = `${Math.round(8 + data.progress * 92)}%`;
      loader.setAttribute('aria-valuenow', Math.round(data.progress * 100));
    });
    worker.addEventListener('error', () => finish(dailyDraft(day, version)));
    worker.postMessage({ day, version });
  });
}

async function fetchPublishedDraft(day, version) {
  try {
    const url = new URL(`./assets/drafts/${version}/${day}.json`, import.meta.url);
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
  if (version === ALL_GREEN_DRAFT_VERSION) {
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
  stopPlayback?.();
  stopPlayback = undefined;
  draft = built;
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

function save() {
  try { localStorage.setItem(storageKey, JSON.stringify({ picks: picks(), locked, approach })); }
  catch { /* The current lineup remains playable. */ }
}

function assignment(id, phase) {
  const card = findCard(id);
  const label = escapeHTML(card.name);
  const move = modern() ? `<select data-move="${id}" aria-label="Move ${label} to another phase">
    <option value="">Move to…</option>
    ${draft.missions.map((mission, index) => index === phase ? '' : `<option value="${index}">Phase ${index + 1}</option>`).join('')}
    </select>` : '';
  return `<li><span>${label} <small>$${card.price}</small></span>${locked ? '' :
    `<div class="assignment-controls">${move}<button type="button" class="secondary-button" data-remove="${id}" aria-label="Remove ${label}">Remove</button></div>`}</li>`;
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
    return `<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
      stroke-linejoin="round" aria-hidden="true"><path d="${statIconPaths[stat]}"/></svg>${stat}${showWeights && mission.weights
        ? `<span class="stat-weight" aria-hidden="true">${'•'.repeat(mission.weights[index])}</span><span class="sr-only"> weight ${mission.weights[index]}</span>` : ''}</li>`;
  }).join('')}</ul>`;
}

function openingChoices() {
  return `<div class="draft-approaches" role="group" aria-label="Phase one approach">
    ${draft.approaches.map((option, index) => `<div class="draft-approach">
      <button class="secondary-button" data-approach="${index}" aria-pressed="${index === approach}">${escapeHTML(option.name)}</button>
      <p>${escapeHTML(option.description)}</p>
      ${phaseHints(option, true)}
      ${draft.alternateFinale ? `<p><strong>Finale</strong> · ${escapeHTML(draftMissions(draft, index).at(-1).name)}</p>
      ${phaseHints(draftMissions(draft, index).at(-1), true)}` : ''}
    </div>`).join('')}
  </div>`;
}

function render() {
  const result = playerScore();
  const missions = selectedMissions();
  const showingResults = locked && !stopPlayback;
  const remaining = draft.budget - spent();
  const empty = groups.filter(group => !group.length).length;
  const finale = missions.at(-1);
  $('#draft-date').textContent = draft.day;
  $('#draft-boss').textContent = draft.boss ? `Boss encounter: ${draft.boss}` : 'Classic Team Draft';
  $('#draft-instructions').textContent = modern()
    ? `${draft.approaches ? 'Choose an approach for phase one. ' : ''}Pick a phase, then draft into it. Ratings appear after you lock in.`
    : 'Draft one character for each of the three missions.';
  $('#challenge-status').textContent = challenge && !locked ? 'A shared draft is attached. Lock your lineup to see it next to yours.' :
    !challenge && params.has('team') ? 'That challenge link is invalid. You can play today’s draft below.' : '';
  $('#budget').innerHTML = `$${remaining} left<span class="budget-detail"> of $${draft.budget} · ${groups.flat().length} drafted</span>`;
  $('#draft-budget').classList.toggle('locked', locked);
  $('#phase-tabs').innerHTML = modern() && !locked ? draft.missions.map((mission, index) =>
    `<button class="secondary-button" data-phase-tab="${index}" aria-pressed="${index === activePhase}"
      aria-label="Draft into phase ${index + 1}, ${groups[index].length} assigned">P${index + 1}<span aria-hidden="true"> · ${groups[index].length}</span></button>`).join('') : '';
  $('#lock-team').disabled = locked || !result;
  $('#lock-team').textContent = locked ? 'Lineup locked' : 'Lock lineup';
  const phaseRule = empty && !locked
    ? `${empty} unassigned ${empty === 1 ? 'phase scores' : 'phases score'} zero if left empty.`
    : 'Three phases, up to 15 points each.';
  const budgetRule = requiresFullBudget(draft.version) && remaining > 0
    ? remaining === 1 ? 'Swap a pick to spend the final $1.' : 'Spend the full budget to lock your lineup.'
    : '';
  $('#draft-rule').textContent = modern() ? [budgetRule, phaseRule].filter(Boolean).join(' ') : '';
  $('#missions').innerHTML = missions.map((mission, index) => {
    const twist = mission.twist;
    const outcome = showingResults ? missionOutcome(result.scores[index]) : null;
    return `<article class="draft-mission ${!locked && index === activePhase ? 'active' : ''}">
      ${modern() ? `<span class="phase-label">Phase ${index + 1}</span>` : ''}
      <h2>${escapeHTML(index === 0 && draft.approaches ? draft.missions[0].name : mission.name)}</h2>
      ${index === 0 && draft.approaches && !locked ? openingChoices() : `
        <p>${index === 0 && draft.approaches ? `<strong>${escapeHTML(missions[0].name)}.</strong> ` : ''}${escapeHTML(missions[index].description)}</p>
        ${phaseHints(missions[index], Boolean(draft.approaches))}
      `}
      ${mission.rule ? `<p class="boss-rule"><strong>${escapeHTML(mission.rule.description)}.</strong> ${escapeHTML(mission.rule.label)} picks lose up to ${BOSS_PENALTY_POINTS} points each in this phase.</p>` : ''}
      ${twist ? `<p class="boss-rule"><strong>${escapeHTML(twist.label)}.</strong> ${escapeHTML(twist.description)}</p>` : ''}
      ${groups[index].length ? `<ul class="phase-lineup">${groups[index].map(id => assignment(id, index)).join('')}</ul>` : '<p class="phase-empty">No characters assigned.</p>'}
      ${outcome ? `<strong class="mission-outcome ${outcome.grade}">${outcome.label} · ${result.scores[index]}/15</strong>` : ''}
      ${locked ? '' : `<button class="secondary-button phase-select" data-phase="${index}" aria-pressed="${index === activePhase}">
        ${index === activePhase ? 'Drafting here' : 'Draft here'}</button>`}
    </article>`;
  }).join('');
  $('#shop-section').hidden = locked;
  $('#draft-playback').hidden = !stopPlayback;
  $('#draft-results').hidden = !showingResults;
  if (locked) {
    if (showingResults) renderResults(result);
    return;
  }
  $('#shop-instruction').textContent = `Choosing for ${missions[activePhase].name}. ${modern() ? `${draft.shop.length} of ${draftRosterSize(draft.version)} cards in today’s shop.` : ''}`;
  const spendable = remaining + (modern() ? 0 : findCard(groups[activePhase][0])?.price ?? 0);
  const selected = new Set(groups.flat());
  $('#shop').innerHTML = draft.shop.map(card => {
    const name = escapeHTML(card.name);
    const initials = escapeHTML(card.name.split(/\W+/).filter(Boolean).slice(0, 2).map(word => word[0]).join(''));
    const onTeam = selected.has(card.id);
    return `<article class="shop-card">
      <div class="shop-portrait"><span aria-hidden="true">${initials}</span>${card.image ? `<img src="${escapeHTML(card.image)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}</div>
      <div class="shop-content"><div class="shop-title"><h3>${name}</h3><strong>$${card.price}</strong></div>
      <p>${card.publisher} ${affectedByBossRule(finale, card) ? `<span class="boss-tag" title="Loses up to ${BOSS_PENALTY_POINTS} points in the boss phase">${escapeHTML(finale.rule.label)}</span>` : ''}
      ${isBossCounter(finale, card) ? '<span class="boss-tag boss-counter" title="Assign to the finale to trigger Network Override">Hacker</span>' : ''}</p>
      <button class="secondary-button" data-card="${card.id}" ${onTeam || card.price > spendable ? 'disabled' : ''}>
      ${onTeam ? 'Drafted' : card.price > spendable ? 'Over budget' : 'Draft'}<span class="sr-only"> ${name}</span></button></div>
    </article>`;
  }).join('');
  $('#shop').querySelectorAll('img').forEach(img => {
    const initials = img.previousElementSibling;
    const showPortrait = () => { initials.hidden = true; };
    const showInitials = () => {
      img.hidden = true;
      initials.hidden = false;
    };
    if (img.complete) {
      if (img.naturalWidth) showPortrait();
      else showInitials();
      return;
    }
    img.addEventListener('load', showPortrait, { once: true });
    img.addEventListener('error', showInitials, { once: true });
  });
}

function formulaText(mission) {
  if (!mission.weights) return `${stats()[mission.primary]} ×2 + ${stats()[mission.secondary]} = fit out of 15`;
  const parts = mission.weights.map((weight, index) => weight ? `${stats()[index]}${weight > 1 ? ` ×${weight}` : ''}` : null).filter(Boolean);
  return `${parts.join(' + ')}, halved, = fit out of 15`;
}

function fitText(card, mission, fit) {
  if (!mission.weights) return `${card.stats[mission.primary]} ×2 + ${card.stats[mission.secondary]} = ${fit} fit`;
  const parts = mission.weights.map((weight, index) => {
    const rating = fitRating(card.stats[index], draft.version);
    return weight ? `${rating}${weight > 1 ? `×${weight}` : ''}` : null;
  }).filter(Boolean);
  return `(${parts.join(' + ')}) ÷ 2 = ${fit} fit`;
}

function bossBonusText(mission, phase) {
  const bonus = phase.bossBonus ?? phase.contributions.find(pick => pick.backupBonus)?.backupBonus;
  return bonus ? `${mission.twist.label} +${bonus}` : '';
}

function renderResults(result) {
  const ratingMax = draftRatingMax(draft.version);
  const fitScale = Array.from({ length: ratingMax }, (_, index) => `${index + 1} → ${fitRating(index + 1, draft.version)}`).join(' · ');
  const rival = challenge && scoreTeam(draft, challenge.ids, challenge.approach ?? 0);
  const missions = selectedMissions();
  const rivalMissions = rival ? draftMissions(draft, challenge.approach ?? 0) : missions;
  const rank = lineupRank(draft, result.total);
  const best = draft.benchmark?.bestLineup;
  const bestResult = best && scoreTeam(draft, best.picks, best.approach);
  const bestMissions = best ? draftMissions(draft, best.approach) : missions;
  $('#draft-results').innerHTML = `<h2 tabindex="-1" id="draft-result-title">Encounter results</h2><div class="draft-scores">
    <p class="draft-total">${rival ? '<span>You</span>' : ''}${result.total}/45</p>
    ${rival ? `<p class="draft-total rival-total"><span>Them</span>${rival.total}/45</p>` : ''}</div>
    ${draft.benchmark ? `<p>Today’s best possible score: <strong>${draft.benchmark.best}/45</strong></p>` : ''}
    ${rank === null ? '' : result.total >= draft.benchmark.best ? '<p class="draft-rank">You matched today’s best possible score.</p>'
      : `<p class="draft-rank">Your lineup beat <strong>${Math.floor(rank * 100)}%</strong> of possible lineups that use all three phases.</p>`}
    <ol class="draft-breakdown">${result.phases.map((phase, index) => {
      const { contributions, score } = phase;
      const mission = missions[index];
      const bonus = bossBonusText(mission, phase);
      const showPath = index === 0 && draft.approaches || index === missions.length - 1 && draft.alternateFinale;
      return `<li><h3>${escapeHTML(mission.name)} · ${score}/15</h3>
      <p>${formulaText(mission)}${ratingMax === 7 ? ' using the fit scale' : ''}</p>
      ${bonus ? `<p class="draft-boss-bonus">${escapeHTML(bonus)}</p>` : ''}
      ${rival ? `<div class="draft-compare">${compareRow('You', phase, mission, showPath ? mission.name : '')}${
        compareRow('Them', rival.phases[index], rivalMissions[index], showPath ? rivalMissions[index].name : '')}</div>` : ''}
      ${contributions.length ? `<ul>${contributions.map(({ card, fit, points, penalty }) => `<li>
        <strong>${escapeHTML(card.name)} +${points}</strong>
        <span>${fitText(card, mission, fit)}${penalty ? ` · Boss rule −${penalty}` : ''}</span>
        <small>${stats().map((stat, statIndex) => `${stat} ${card.stats[statIndex]}/${ratingMax}`).join(' · ')}</small></li>`).join('')}</ul>` : '<p>No characters assigned.</p>'}</li>`;
    }).join('')}</ol>
    ${bestResult ? `<details class="draft-best"><summary>Show today’s best lineup (spoiler)</summary><p>${bestResult.total}/45</p>
      <div class="draft-compare">${bestResult.phases.map((phase, index) => compareRow(`P${index + 1}`, phase, bestMissions[index],
        index === 0 && draft.approaches ? bestMissions[0].name : bestMissions[index].name)).join('')}</div></details>` : ''}
    <details class="draft-score-rules"><summary>How scoring works</summary>
    <p>${hasTech(draft.version)
      ? 'Each phase weights the ratings it needs. The lead earns its fit as points, so a 12 fit earns 12. Backups earn one eighth, then one sixty-fourth, and so on, of their own fit. Points round to the nearest tenth. A phase caps at 15 points and clears at 12.'
      : isHardDraft(draft.version)
      ? 'Each phase weights the ratings it needs. The lead earns fit × (1 + fit ÷ 15) ÷ 2. For example, a 12 fit earns 10.8 points. Backups earn one quarter, then one sixteenth, and so on, of what their own fit would earn as lead. Points round to the nearest tenth. A phase caps at 15 points and clears at 12.'
      : modern() ? 'Each phase leans on the stats the situation needs, and a 15 fit is a perfect match. The best pick scores that full fit. Later picks add half, then a quarter, and so on, up to 15. 12 or more clears the phase.' : 'Each mission takes its assigned character’s fit directly as points.'}</p>
    ${ratingMax === 7 ? `<p>Ratings use a 1–7 scale. The fit calculation uses these adjusted values to keep each phase out of 15.</p><p>${fitScale}</p>` : ''}
    <dl>${stats().map((stat, index) => `<div><dt>${stat}</dt><dd>${draftStatGuide(draft.version)[index]}</dd></div>`).join('')}</dl></details>
    <button id="share-team" class="primary-button">Copy results</button>
    <input id="team-link" class="manual-share" aria-label="Your results. Select and copy this text to share." readonly hidden>
    <p id="draft-share-status" role="status"></p>`;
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
  const remove = event.target.closest('[data-remove]');
  const select = event.target.closest('[data-phase]');
  if (!select && !remove) return;
  if (remove) {
    const id = remove.dataset.remove;
    activePhase = groups.findIndex(group => group.includes(id));
    if (activePhase < 0) return;
    groups[activePhase] = groups[activePhase].filter(pick => pick !== id);
    save();
  } else activePhase = Number(select.dataset.phase);
  render();
  focusPhase();
});

// The compact phase switcher stays on screen while browsing the shop, so switching keeps the scroll position.
$('#phase-tabs').addEventListener('click', event => {
  const tab = event.target.closest('[data-phase-tab]');
  if (locked || !tab) return;
  activePhase = Number(tab.dataset.phaseTab);
  render();
  $('#phase-tabs').querySelector(`[data-phase-tab="${activePhase}"]`)?.focus({ preventScroll: true });
});

$('#missions').addEventListener('change', event => {
  const control = event.target.closest('[data-move]');
  if (locked || !modern() || !control || control.value === '') return;
  const id = control.dataset.move;
  const previous = groups.findIndex(group => group.includes(id));
  const destination = Number(control.value);
  if (previous < 0 || !groups[destination] || previous === destination) return;
  groups[previous] = groups[previous].filter(pick => pick !== id);
  groups[destination].push(id);
  activePhase = destination;
  save();
  render();
  $('#missions').querySelector(`[data-move="${id}"]`)?.focus({ preventScroll: true });
});

$('#shop').addEventListener('click', event => {
  const button = event.target.closest('[data-card]');
  if (locked || !button || button.disabled || groups.flat().includes(button.dataset.card)) return;
  const card = findCard(button.dataset.card);
  const replacement = modern() ? 0 : findCard(groups[activePhase][0])?.price ?? 0;
  if (!card || spent() - replacement + card.price > draft.budget) return;
  if (modern()) groups[activePhase].push(card.id);
  else {
    groups[activePhase] = [card.id];
    const open = groups.findIndex(group => !group.length);
    if (open !== -1) activePhase = open;
  }
  save();
  render();
  const nextCard = [...$('#shop').querySelectorAll('[data-card]:not(:disabled)')][0];
  (nextCard ?? ($('#lock-team').disabled ? $('#missions').querySelector(`[data-remove="${card.id}"]`) : $('#lock-team')))?.focus({ preventScroll: true });
});

$('#lock-team').addEventListener('click', () => {
  const result = playerScore();
  if (locked || !result) return;
  locked = true;
  save();
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const missions = selectedMissions();
    $('#playback-encounter').textContent = draft.boss ?? '';
    $('#playback-cue').textContent = 'Sending in your lineup…';
    renderPlaybackPhases(missions, result);
    stopPlayback = () => {};
    render();
    $('#playback-title').focus();
    const cancel = playDraft($('#mission-screen'), { ...draft, missions }, result, (index, outcome) => {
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
  if (!event.target.closest('#share-team')) return;
  const result = playerScore();
  if (!result) return;
  const text = draftShareText(draft, result, picks(), approach, new URL('./draft/', import.meta.url).href);
  try {
    await navigator.clipboard.writeText(text);
    if ($('#draft-share-status')) $('#draft-share-status').textContent = 'Results copied. Paste them anywhere to share.';
  } catch {
    const field = $('#team-link');
    if (!field) return;
    field.hidden = false;
    field.value = text;
    field.focus();
    field.select();
    $('#draft-share-status').textContent = 'Select and copy your results below.';
  }
});

async function start() {
  let built;
  if (target) {
    built = await buildDraft(target.day, target.version);
    challenge = readChallenge(params, built);
  }
  if (!challenge) built = await buildDraft(dateKey(), TEAM_VERSION);
  useDraft(built);
  $('.draft-page').classList.remove('is-loading');
  render();
  let rolling = false;
  setInterval(async () => {
    const today = dateKey();
    if (challenge || rolling || today === draft.day) return;
    rolling = true;
    useDraft(await buildDraft(today, TEAM_VERSION));
    rolling = false;
    render();
  }, 1000);
}

start();
