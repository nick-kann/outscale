import { CHARACTERS, TIERS, ROSTER_VERSION } from './characters.js';
import { ROUND_COUNT, STORAGE_KEY, dateKey, issueNumber, dailyMatchups, winningSide, scoreAnswers, parseState, statistics, shareText, untilReset } from './game.js';

const $ = selector => document.querySelector(selector);
const escapeHTML = text => String(text).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const pad = value => String(value).padStart(2, '0');
let day = dateKey();
let state;
let storageAvailable = true;
let toastTimeout;
let revealPending = false;
let revealTimer;
const REVEAL_DELAY_MS = 950;
try { state = parseState(localStorage.getItem(STORAGE_KEY)); }
catch { state = parseState(null); storageAvailable = false; }
// One replay of the Dec 12 issue after the roster rework. Later visits keep the new run.
const REPLAY_DAY = '2026-12-12';
const REPLAY_FLAG = 'super-scadle-replay-2026-12-12';
try {
  if (storageAvailable && !localStorage.getItem(REPLAY_FLAG) && state.days[REPLAY_DAY]) {
    delete state.days[REPLAY_DAY];
    localStorage.setItem(REPLAY_FLAG, '1');
    save();
  }
} catch { /* leave the saved day alone if the flag cannot be stored */ }
let record = getRecord();
let rounds = dailyMatchups(day, record.rosterVersion);
let roundIndex = Math.max(0, record.answers.length - 1);

function getRecord() {
  state.days[day] ??= { answers: [], seen: false, rosterVersion: ROSTER_VERSION };
  return state.days[day];
}

function save() {
  if (!storageAvailable) return;
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  catch {
    storageAvailable = false;
    toast('Progress can’t be saved in this browser. Keep this tab open to finish.');
  }
}

function toast(message) {
  clearTimeout(toastTimeout);
  $('#toast').textContent = message;
  $('#toast').hidden = false;
  toastTimeout = setTimeout(() => { $('#toast').hidden = true; }, 5000);
}

function renderEdition() {
  $('#edition-number').textContent = `DAILY ISSUE #${issueNumber(day)}`;
  const time = $('#edition-date');
  time.dateTime = day;
  time.textContent = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${day}T00:00:00Z`)).toUpperCase();
}

function cardHTML(hero, side, answered) {
  const winner = winningSide(rounds[roundIndex]) === side;
  const picked = record.answers[roundIndex] === side;
  const classes = ['character-card', answered ? 'revealed' : '', revealPending ? 'deciding' : '', revealPending && picked ? 'locked-pick' : '', answered && winner ? 'winner' : '', answered && picked && !winner ? 'wrong-pick' : ''].filter(Boolean).join(' ');
  const initials = hero.name.split(/[ -]/).filter(Boolean).map(word => word[0]).slice(0, 2).join('');
  return `<article class="${classes}" data-publisher="${hero.publisher}">
    <div class="character-visual">
      <div class="image-fallback" aria-hidden="true"><span class="fallback-monogram">${initials}</span><span class="fallback-label">${hero.publisher.toUpperCase()} COMICS</span></div>
      ${hero.image ? `<img class="character-image" src="${hero.image}" alt="${escapeHTML(hero.name)} comic artwork" decoding="async" referrerpolicy="no-referrer">` : ''}
      <span class="universe-badge ${hero.publisher.toLowerCase()}" aria-label="${hero.publisher} Comics">${hero.publisher === 'Marvel' ? 'MARVEL' : 'DC'}</span>
      <span class="card-number" aria-hidden="true">CONTENDER ${pad(side + 1)}</span>
      <div class="character-caption">${answered ? `<span class="character-identity">${escapeHTML(hero.identity)}</span>` : ''}<h2 class="character-name">${escapeHTML(hero.name)}</h2>${answered ? `<p class="character-version">${escapeHTML(hero.version)}</p>` : ''}</div>
    </div>
    <div class="card-action">${answered
      ? `<div class="tier-reveal"><div><span class="tier-label">POWER TIER ${hero.tier} / 6</span><span class="tier-name">${TIERS[hero.tier].name}</span></div><span class="pick-status">${winner ? '✦ STRONGER' : picked ? '× YOUR PICK' : 'LOWER TIER'}${winner && picked ? '<br>YOUR PICK' : ''}</span></div>`
      : revealPending
        ? `<div class="pick-pending">${picked ? 'YOUR PICK IS LOCKED' : 'THE VERDICT IS COMING'}<span class="suspense-dots" aria-hidden="true"><i></i><i></i><i></i></span></div>`
        : `<button class="pick-button" data-pick="${side}" aria-label="Pick ${escapeHTML(hero.name)} as the more powerful character"><span class="card-hit-target" aria-hidden="true"></span><span class="bolt" aria-hidden="true">ϟ</span> THE STRONGER ONE <span class="key-hint" aria-hidden="true">${side + 1}</span></button>`}
    </div>
  </article>`;
}

function render() {
  renderEdition();
  const completed = record.seen;
  const answered = !revealPending && record.answers.length > roundIndex;
  const visibleAnswers = revealPending ? record.answers.slice(0, roundIndex) : record.answers;
  const score = scoreAnswers(rounds, visibleAnswers);
  $('#score').textContent = score;
  $('#round-label').innerHTML = completed ? 'DAILY ISSUE <strong>COMPLETE</strong>' : `ROUND <strong>${pad(roundIndex + 1)}</strong><span> / ${ROUND_COUNT}</span>`;
  $('#arena').hidden = completed;
  $('#feedback').hidden = completed;
  $('#completion').hidden = !completed;

  if (!completed) {
    $('#arena').setAttribute('aria-busy', String(revealPending));
    $('#arena').innerHTML = rounds[roundIndex].map((hero, side) => cardHTML(hero, side, answered)).join('') + `<div class="versus ${revealPending ? 'suspense' : ''}" aria-hidden="true">VS</div>`;
    for (const img of document.querySelectorAll('.character-image')) {
      img.addEventListener('error', () => {
        // Artwork is optional: the daily game never depends on an image API.
        img.hidden = true;
      }, { once: true });
    }
    if (revealPending) {
      $('#feedback').className = 'feedback pending-feedback';
      $('#feedback').innerHTML = '<p class="feedback-prompt">Pick locked. <strong>Here comes the verdict…</strong></p>';
    } else if (answered) renderFeedback();
    else {
      $('#feedback').className = 'feedback';
      $('#feedback').innerHTML = '<p class="feedback-prompt"><span class="spark" aria-hidden="true">✦</span> Who’s more powerful? <strong>Make your pick.</strong></p>';
    }
    if (roundIndex < ROUND_COUNT - 1) {
      for (const hero of rounds[roundIndex + 1]) {
        if (!hero.image) continue;
        const image = new Image();
        image.referrerPolicy = 'no-referrer';
        image.src = hero.image;
      }
    }
  } else renderCompletion();

  $('#progress').innerHTML = rounds.map((pair, index) => {
    const guessed = index < visibleAnswers.length;
    const correct = guessed && visibleAnswers[index] === winningSide(pair);
    const status = guessed ? correct ? 'correct' : 'incorrect' : index === roundIndex ? 'current' : '';
    return `<span class="progress-item ${status}" role="listitem" aria-label="Round ${index + 1}: ${guessed ? correct ? 'correct' : 'incorrect' : index === roundIndex ? 'current' : 'not played'}"></span>`;
  }).join('');
  $('#progress-caption').textContent = visibleAnswers.length ? `${visibleAnswers.length} of ${ROUND_COUNT} matchups decided.` : 'Trust your comic instincts.';
}

function renderFeedback() {
  const pair = rounds[roundIndex];
  const winner = pair[winningSide(pair)];
  const correct = record.answers[roundIndex] === winningSide(pair);
  $('#feedback').className = `feedback answered ${correct ? '' : 'incorrect'}`;
  $('#feedback').innerHTML = `<div class="feedback-message"><span class="feedback-symbol" aria-hidden="true">${correct ? '✓' : '×'}</span><div class="feedback-text"><h3>${correct ? 'You called it.' : 'Not this time.'} ${escapeHTML(winner.name)} takes it.</h3><p>${escapeHTML(winner.note)}${winner.source ? ` <a href="${escapeHTML(winner.source)}" target="_blank" rel="noopener noreferrer">Character reference</a>` : ''}</p></div></div><button class="next-button" id="next-button">${roundIndex === ROUND_COUNT - 1 ? 'See results' : 'Next matchup'}</button>`;
}

function synchronize() {
  if (!storageAvailable) return false;
  let latest;
  try { latest = parseState(localStorage.getItem(STORAGE_KEY)); }
  catch { return false; }
  const latestRecord = latest.days[day];
  if (latestRecord && (latestRecord.answers.length > record.answers.length || latestRecord.seen && !record.seen)) {
    state = latest;
    clearTimeout(revealTimer);
    revealPending = false;
    record = getRecord();
    rounds = dailyMatchups(day, record.rosterVersion);
    roundIndex = Math.max(0, record.answers.length - 1);
    render();
    return true;
  }
  // Merge other days so a long-open tab does not overwrite another tab's history.
  state.days = { ...latest.days, ...state.days };
  return false;
}

function guess(side) {
  if (revealPending) return;
  if (checkDay() || synchronize()) return;
  if (record.seen || record.answers.length !== roundIndex || (side !== 0 && side !== 1)) return;
  record.answers.push(side);
  save();
  revealPending = true;
  render();
  revealTimer = setTimeout(() => {
    revealPending = false;
    if (checkDay()) return;
    synchronize();
    render();
    $('#next-button')?.focus({ preventScroll: true });
  }, REVEAL_DELAY_MS);
}

function next() {
  if (revealPending) return;
  if (checkDay() || synchronize()) return;
  if (record.answers.length <= roundIndex || record.seen) return;
  if (roundIndex === ROUND_COUNT - 1) {
    record.seen = true;
    save();
    render();
    $('#completion').focus({ preventScroll: true });
    $('#completion').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'center' });
  } else {
    roundIndex++;
    render();
    $('#arena').classList.remove('fade-in');
    void $('#arena').offsetWidth;
    $('#arena').classList.add('fade-in');
    $('[data-pick="0"]').focus({ preventScroll: true });
  }
}

function renderCompletion() {
  const score = scoreAnswers(rounds, record.answers);
  const title = score === 10 ? 'Multiverse mastermind.' : score >= 8 ? 'You know your powerhouses.' : score >= 6 ? 'Hero material.' : score >= 3 ? 'A worthy contender.' : 'Your origin story starts here.';
  const description = score === 10 ? 'Ten matchups. Ten perfect calls. Somewhere, the Watcher is impressed.' : 'The multiverse has spoken. A fresh set of ten matchups lands tomorrow—bring your best comic instincts.';
  $('#completion').innerHTML = `<div class="eyebrow">ISSUE #${issueNumber(day)} IN THE BOOKS</div><h2>${title}</h2><div class="result-score">${score}<span> / ${ROUND_COUNT}</span></div><p>${description}</p>
    <div class="result-grid" aria-label="${score} out of ${ROUND_COUNT} correct">${record.answers.map((side, index) => `<span class="result-square ${side === winningSide(rounds[index]) ? 'correct' : ''}" aria-hidden="true">${side === winningSide(rounds[index]) ? '✓' : '×'}</span>`).join('')}</div>
    <div class="result-actions"><button class="primary-button" id="share-button">Copy results</button><button class="secondary-button" id="result-stats-button">Your stats</button></div>
    <p class="next-issue">Next issue in <span class="result-countdown">${untilReset()}</span> · resets at midnight ET</p>
    <details class="review"><summary>Review today’s matchups</summary><ol>${rounds.map((pair, index) => {
      const winner = winningSide(pair);
      const correct = record.answers[index] === winner;
      return `<li><div class="review-matchup"><span class="${correct ? 'correct' : ''}" aria-label="${correct ? 'Correct' : 'Incorrect'}">${correct ? '✓' : '×'}</span><span>${index + 1}. <strong>${escapeHTML(pair[winner].name)}</strong> beats ${escapeHTML(pair[1 - winner].name)}</span></div><p>${TIERS[pair[winner].tier].name} vs. ${TIERS[pair[1 - winner].tier].name}. Your pick: ${escapeHTML(pair[record.answers[index]].name)}.<br>${escapeHTML(pair[winner].note)}</p></li>`;
    }).join('')}</ol></details>`;
}

const helpHTML = `<div class="eyebrow" style="justify-content:flex-start">WELCOME TO SUPER SCADLE</div><h2 id="dialog-title">Power is the question.</h2><p>Ten matchups. A roster of <strong>${CHARACTERS.length} Marvel and DC characters</strong>. One fresh challenge every day.</p><ol><li><strong>Pick the more powerful character.</strong> Matchups can be Marvel vs. Marvel, DC vs. DC, or one of each.</li><li><strong>The power tiers are revealed.</strong> A higher game tier wins. Every matchup has a clear tier difference.</li><li><strong>Finish all ten and share your score.</strong> Everyone gets the same matchups, in the same order. No spoilers in your share grid.</li></ol><p class="rule-note">Your place is saved on this device. Come back to finish, or wait for the next daily issue at <strong>midnight Eastern</strong>.</p><p>On a keyboard: press <span class="key">1</span> or <span class="key">2</span> to pick, then <span class="key">Enter</span> for the next matchup.</p><button class="primary-button" data-close>Let’s do this</button>`;

function tiersHTML() {
  return `<div class="eyebrow" style="justify-content:flex-start">THE HOUSE RULES</div><h2 id="dialog-title">A little power context.</h2><p>This game uses <strong>six simplified, editorial power tiers</strong>. The character with the higher tier wins. This measures overall power, including magic and abilities—not just physical strength.</p><div class="tier-list">${Object.entries(TIERS).reverse().map(([rank, tier]) => `<div class="tier-row"><span class="tier-rank">${rank}</span><div><h3>${tier.name}</h3><p>${tier.description}</p></div></div>`).join('')}</div><p class="rule-note">Named incarnations appear on the cards. The exact equipment and abilities are revealed after your pick. New issues pair characters one tier apart.</p><p>Comics change across writers and continuities. These are fixed game rules, not official Marvel, DC, or VS Battles rankings, and not a simulation of every possible fight.</p><p>Artwork: <a href="https://github.com/akabab/superhero-api" target="_blank" rel="noopener noreferrer">akabab’s Superhero API</a>. Character names and artwork belong to their respective owners. This is an unofficial, unaffiliated fan project.</p>`;
}

function statsHTML() {
  const stats = statistics(state, day);
  const max = Math.max(1, ...stats.distribution);
  const currentScore = record.answers.length === ROUND_COUNT ? scoreAnswers(rounds, record.answers) : -1;
  return `<div class="eyebrow" style="justify-content:flex-start">YOUR MULTIVERSE RECORD</div><h2 id="dialog-title">The numbers don’t lie.</h2><div class="stats-grid"><div><span class="stat-value">${stats.played}</span><span class="stat-label">Issues played</span></div><div><span class="stat-value">${stats.average}</span><span class="stat-label">Avg. / 10</span></div><div><span class="stat-value">${stats.streak}</span><span class="stat-label">Day streak</span></div><div><span class="stat-value">${stats.perfect}</span><span class="stat-label">Perfect scores</span></div></div>${stats.played ? `<h3>Score distribution</h3><div class="distribution">${stats.distribution.map((count, score) => `<div class="distribution-row"><span class="distribution-label">${score}</span><span class="distribution-bar ${currentScore === score ? 'highlight' : ''}" style="width:${Math.max(6, count / max * 86)}%" aria-label="${count} ${count === 1 ? 'issue' : 'issues'} with ${score} correct">${count}</span></div>`).join('')}</div><p>Best streak: <strong>${stats.bestStreak} ${stats.bestStreak === 1 ? 'day' : 'days'}</strong>. Complete a daily issue to keep your streak going.</p>` : '<p class="empty-stats">Your origin story is still being written.<br>Finish today’s ten matchups to start your record.</p>'}<p>Stats are stored in this browser on this device.${storageAvailable ? '' : ' Browser storage is unavailable; this session’s progress will be lost when you close the tab.'}</p>`;
}

function openDialog(content) {
  $('#dialog-content').innerHTML = content;
  if (!$('#info-dialog').open) $('#info-dialog').showModal();
  $('#info-dialog').scrollTop = 0;
}

async function copyResults() {
  const url = `${location.origin}${location.pathname}`;
  const text = `${shareText(day, rounds, record.answers)}\n${url}`;
  try {
    await navigator.clipboard.writeText(text);
    toast('Results copied. Go claim your bragging rights.');
  } catch {
    let textarea = $('#manual-share');
    if (!textarea) {
      textarea = document.createElement('textarea');
      textarea.id = 'manual-share';
      textarea.className = 'manual-share';
      textarea.readOnly = true;
      textarea.setAttribute('aria-label', 'Your results. Select and copy this text to share.');
      $('.result-actions').after(textarea);
    }
    textarea.value = text;
    textarea.focus();
    textarea.select();
    toast('Select and copy your results below.');
  }
}

function checkDay() {
  const nextDay = dateKey();
  if (nextDay === day) return false;
  // Reload persisted history first, then start the new daily issue.
  synchronize();
  day = nextDay;
  clearTimeout(revealTimer);
  revealPending = false;
  record = getRecord();
  rounds = dailyMatchups(day, record.rosterVersion);
  roundIndex = Math.max(0, record.answers.length - 1);
  render();
  toast('A new daily issue just landed. Ten fresh matchups await.');
  return true;
}

function tick() {
  checkDay();
  const remaining = untilReset();
  $('#countdown').textContent = remaining;
  const resultCountdown = $('.result-countdown');
  if (resultCountdown) resultCountdown.textContent = remaining;
}

$('#arena').addEventListener('click', event => {
  const button = event.target.closest('[data-pick]');
  if (button) guess(Number(button.dataset.pick));
});
$('#feedback').addEventListener('click', event => { if (event.target.closest('#next-button')) next(); });
$('#help-button').addEventListener('click', () => openDialog(helpHTML));
$('#stats-button').addEventListener('click', () => openDialog(statsHTML()));
$('#tiers-button').addEventListener('click', () => openDialog(tiersHTML()));
$('#completion').addEventListener('click', event => {
  if (event.target.closest('#share-button')) copyResults();
  if (event.target.closest('#result-stats-button')) openDialog(statsHTML());
});
$('.dialog-close').addEventListener('click', () => $('#info-dialog').close());
$('#dialog-content').addEventListener('click', event => { if (event.target.closest('[data-close]')) $('#info-dialog').close(); });
$('#info-dialog').addEventListener('click', event => { if (event.target === $('#info-dialog') && (event.clientX < event.target.getBoundingClientRect().left || event.clientX > event.target.getBoundingClientRect().right || event.clientY < event.target.getBoundingClientRect().top || event.clientY > event.target.getBoundingClientRect().bottom)) event.target.close(); });
document.addEventListener('keydown', event => {
  if ($('#info-dialog').open || event.repeat || event.metaKey || event.ctrlKey || event.altKey || /INPUT|TEXTAREA|SELECT/.test(event.target.tagName)) return;
  if (event.key === '1' || event.key === '2') {
    event.preventDefault();
    guess(Number(event.key) - 1);
  } else if (event.key === 'Enter' && !record.seen && record.answers.length > roundIndex && !event.target.closest('button, a, summary')) {
    event.preventDefault();
    next();
  }
});
window.addEventListener('storage', event => { if (event.key === STORAGE_KEY) synchronize(); });
window.addEventListener('pageshow', () => { checkDay(); synchronize(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { tick(); synchronize(); } });

render();
tick();
setInterval(tick, 1000);
if (!storageAvailable) toast('Browser storage is unavailable. Keep this tab open to preserve today’s progress.');
