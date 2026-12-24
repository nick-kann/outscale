import { copyResults, copyResultsButton } from '../src/shared/results-copy.js';

export function resultButtons(copyId) {
  const copy = copyResultsButton(copyId);
  if (typeof navigator.share !== 'function') return copy;
  return `<div class="results-sharing">
    ${copy}
    <button type="button" class="results-copy results-share" aria-label="Share results" title="Share results">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 15V2m-4 4 4-4 4 4M6 10H4v11h16V10h-2"/>
      </svg>
    </button>
  </div>`;
}

export async function shareResults(button, text) {
  if (!button.classList.contains('results-share')) return copyResults(button, text);
  try {
    // The existing result text already includes the challenge URL.
    await navigator.share({ text });
    return true;
  } catch (error) {
    // Only offer the manual copy fallback when sharing actually failed.
    return error?.name === 'AbortError';
  }
}
