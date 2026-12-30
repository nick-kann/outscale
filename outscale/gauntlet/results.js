import { escapeHTML } from '../../src/shared/result-character-card.js?v=8';
import { portraitSources } from '../images.js';
import { challengeLabel, resultButtons } from '../results-share.js?v=6';
import { distribution, rankGuide } from '../estimates/index.js?v=4';
import { gauntletRankLabel, points } from './rules.js?v=8';

function banner(day, date, run, rival, solved) {
  const rounds = day.bosses.length;
  const points = rounds * 15;
  const rank = day.format?.preview ? day.format.name + ' · Playtest' : gauntletRankLabel(solved, run);
  let title = `${run.wins}/${rounds} wins`;
  let score = `<div class="tally-score">${run.total} <small>/ ${points} points</small></div>`;
  if (rival) {
    const lead = run.wins - rival.wins || run.total - rival.total;
    title = lead > 0 ? 'You won!' : lead < 0 ? 'They won' : 'It’s a tie';
    const side = (team, label, won) => `<div${won ? ' class="winner"' : ''}><small>${label}</small>${team.wins}/${rounds} <span>wins</span>
      <strong>${team.total}/${points} pts</strong></div>`;
    score = `<div class="versus-score">${side(run, 'You', lead > 0)}<em>vs</em>${side(rival, 'Them', lead < 0)}</div>`;
  }
  return `<header class="tally-banner">
    <img src="${day.bosses.at(-1).banner}" alt="">
    <div class="tally-kicker">Gauntlet &nbsp; ${challengeLabel(date)}${run.wins === rounds ? ' · Clean sweep!' : ''}</div>
    <h1 id="gauntlet-result-title">${title}</h1>${score}
    <div class="tally-rank">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v5c0 5-2 8-6 8s-6-3-6-8V3zm0 2H2c0 4 1 6 5 7m11-7h4c0 4-1 6-5 7m-5 4v5m-4 0h8" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>
      ${rival && !day.format?.preview ? 'Your rank · ' : ''}${rank || 'Rank unavailable'}
    </div>
  </header>`;
}

function fighterButton(card, portrait = false) {
  const name = escapeHTML(card.name);
  const control = `type="button" data-report-fighter="${escapeHTML(card.id)}" aria-haspopup="dialog" aria-controls="fighter-detail"`;
  if (!portrait) return `<button class="tally-name" ${control}><span>${name}</span></button>`;
  return `<button class="tally-face price-tier" data-price="${card.price}" ${control} aria-label="View stats for ${name}">
    <img ${portraitSources(card.portrait, '64px')} src="${card.portrait}" alt="" loading="lazy"></button>`;
}

function team(fight, label, heading = '') {
  const outcome = fight.win ? 'Victory' : 'Defeat';
  return `<div class="tally-faces">${fight.duo.map(card => fighterButton(card, true)).join('')}</div>
    <div class="tally-info">
      <div class="tally-stage ${fight.win ? 'clear' : 'failed'}"><span>${label}</span> · ${outcome}</div>
      ${heading || score(fight)}
      ${fight.duo.map(card => fighterButton(card)).join('')}
    </div>`;
}

function score(fight) {
  return `<span class="phase-total">${fight.score}<small>/15</small></span>`;
}

function recruitOrder(run, label) {
  return `<div><h3>${label}</h3><ol>${run.roster.map(card => `<li>${fighterButton(card)}</li>`).join('')}</ol></div>`;
}

export function runResults(day, date, run, rival, solved, fightDetails) {
  const { best } = solved;
  const rounds = day.bosses.length;
  function rows(teamRun, other, prefix) {
    return `<ol class="tally-list">${teamRun.fights.map((fight, index) => {
      const boss = day.bosses[index];
      const name = escapeHTML(boss.name);
      const number = index + 1;
      const id = prefix + number;
      const toggle = `type="button" class="fight-toggle" aria-controls="${id}" aria-expanded="false"`;
      const art = `<img class="fight-art" src="${boss.banner}" alt="">`;
      const match = other?.fights[index];
      const row = match ? `<div class="tally-match">
        <div class="match-mission">${art}
          <h2><button ${toggle}><span>0${number}</span>${name}<span class="sr-only"> fight details</span></button></h2>
        </div>
        <div class="match-side">${team(fight, 'You')}</div>
        <div class="match-side">${team(match, 'Them')}</div>
      </div>` : `<div class="fight-row">
        ${team(fight, 'Fight ' + number, `<h2>${name}</h2>`)}
        <button ${toggle}>${art}${score(fight)}
          <span class="target-count">${fight.cleared}/3 targets</span><span class="sr-only"> · ${name} fight details</span></button>
      </div>`;
      return `<li style="--glow:${boss.color}">${row}
        <div id="${id}" class="fight-details" hidden>
          ${match ? `<section><h3>You</h3>${fightDetails(boss, fight)}</section>
            <section><h3>Them</h3>${fightDetails(boss, match)}</section>` : fightDetails(boss, fight)}
        </div></li>`;
    }).join('')}</ol>`;
  }

  return `<section id="results" class="run-results" aria-labelledby="gauntlet-result-title">
    ${banner(day, date, run, rival, solved)}
    ${distribution(solved.counts, points(run), true)}
    ${rows(run, rival, 'fight-')}
    <div class="tally-actions">${resultButtons('copy')}</div>
    <details><summary>Recruit order</summary>
      <div class="recruit-order">${recruitOrder(run, 'You')}${rival ? recruitOrder(rival, 'Them') : ''}</div>
    </details>
    <details class="best-run"><summary>Daily best <b>${best.wins}/${rounds} wins · ${best.total}/${rounds * 15} pts</b> <small>Spoiler</small></summary>
      <div class="recruit-order">${recruitOrder(best, 'Recruit order')}</div>
      ${rows(best, null, 'best-fight-')}
    </details>
    <details><summary>How scoring works</summary>
      <div class="score-guide">
        <section><h3>Your run <strong>${run.wins}/${rounds} wins · ${run.total} pts</strong></h3>
          <p>Wins come first. If two runs have the same number of wins, <b>total points</b> break the tie.</p>
          <div class="score-sum">${run.fights.map(f => f.score).join(' + ')} = <b>${run.total}</b></div>
        </section>
        <section><h3>Winning a fight</h3>
          <p>Meet <b>2 of 3 targets</b> to win. Each target you meet earns <b>5 points</b>, up to 15 per fight.</p>
          <p>Miss a target and you still earn partial credit. Multiply your stat by 5, divide by the target and round down.</p>
          <div class="score-example"><b>Example · 7 out of 10</b><span>7 × 5 ÷ 10 = 3.5 → <b>3 pts</b></span></div>
          <p>Open a fight to see how fighter abilities and the boss changed your stats.</p>
        </section>
        ${day.format?.preview ? '' : rankGuide(solved.counts, points(run), gauntletRankLabel(solved, run))}
      </div>
    </details>
  </section>`;
}
