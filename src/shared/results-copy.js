export function copyResultsButton(id) {
  return `<button id="${id}" class="results-copy" type="button" aria-live="polite">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <g class="results-copy-icon"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 4H6a2 2 0 0 0-2 2v10"/></g>
      <path class="results-copy-check" d="m5 12 4 4L19 6"/>
    </svg>
    <span>Copy results</span>
  </button>`;
}

export async function copyResults(button, text) {
  const label = button.querySelector('span');
  try {
    await navigator.clipboard.writeText(text);
    button.dataset.copied = '';
    label.textContent = 'COPIED';
    return true;
  } catch {
    delete button.dataset.copied;
    label.textContent = 'Copy results';
    return false;
  }
}
