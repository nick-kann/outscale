import { dayOffset } from './harbor-tides.js';
import { copyResults, copyResultsButton } from '../src/shared/results-copy.js';

export function challengeLabel(day) {
  if (!day) return '';
  const number = dayOffset(day) + 1;
  return number > 0 ? '#' + number : day;
}

export function resultTitle(day, label) {
  return `OUTSCALE${day ? ' ' + challengeLabel(day) : ''} · ${label}`;
}

export function resultRankLine(rank) {
  return rank ? '🏆 ' + rank.replace(/^Est\. /, '') + '\n' : '';
}

export function resultButtons(copyId) {
  const hint = '<p class="challenge-note"><b>Challenge a friend</b> · Your results include a link to play the same board.</p>';
  const copy = copyResultsButton(copyId);
  const reset = '<small class="challenge-note reset-note">New game at midnight Eastern</small>';
  if (typeof navigator.share !== 'function') return hint + copy + reset;
  return `${hint}<div class="results-sharing">
    ${copy}
    <button type="button" class="results-copy results-share" aria-label="Share results" title="Share results">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 15V2m-4 4 4-4 4 4M6 10H4v11h16V10h-2"/>
      </svg>
    </button>
  </div>${reset}`;
}

export async function shareResults(button, text, onSuccess) {
  if (!button.classList.contains('results-share')) {
    const copied = await copyResults(button, text);
    if (copied) onSuccess?.('result_copied');
    return copied;
  }
  try {
    // The existing result text already includes the challenge URL.
    await navigator.share({ text });
  } catch (error) {
    // Only offer the manual copy fallback when sharing actually failed.
    return error?.name === 'AbortError';
  }
  onSuccess?.('result_shared');
  return true;
}
