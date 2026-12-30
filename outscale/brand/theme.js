// Change to 'astrolabe' or 'classic' to roll back all three pages.
// The URL override is only for navigation. Saves and share codes stay independent.
const defaultUI = 'revised';

export function gameTheme(page = document) {
  const ui = new URL(page.URL).searchParams.get('ui');
  const override = ['classic', 'astrolabe', 'revised'].includes(ui);
  const pageUI = page.body.dataset.draftUi === 'classic' ? 'classic' : defaultUI;
  const layout = override ? ui : pageUI;
  function gameLink(path) {
    if (!override) return path;
    const url = new URL(path, page.URL);
    url.searchParams.set('ui', ui);
    return url.href;
  }

  if (override) {
    for (const link of page.querySelectorAll('.site-header a, .game.draft, .game.gauntlet')) {
      link.href = gameLink(link.href);
    }
  }
  return { layout, useAstrolabe: layout !== 'classic', gameLink };
}

export function mountHeader(date, label, layout) {
  document.body.classList.add('astrolabe');
  document.body.classList.toggle('revised', layout === 'revised');
  const header = document.querySelector('.site-header');
  const mark = header.querySelector('.wordmark');
  const modes = header.querySelector('.mode-nav');
  const mode = modes.querySelector('[aria-current="page"]').textContent;

  // Keep the home link and the original sound and help buttons intact.
  if (layout === 'astrolabe') {
    mark.innerHTML = '<img src="./outscale/brand/kraken.png" width="36" height="36" alt="">OUTSCALE';
  }
  const games = document.createElement('details');
  games.className = 'chart-games';
  games.innerHTML = `<summary>${mode} ${label.startsWith('#') ? '<span>№ ' + label.slice(1) + '</span>' : ''}</summary>
    <div><time>${date}</time></div>`;
  modes.before(games);
  games.lastElementChild.append(modes);
  games.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      games.open = false;
      games.firstElementChild.focus();
    }
  });
  function dismiss(event) {
    if (!games.contains(event.target)) games.open = false;
  }
  document.addEventListener('click', dismiss);
  games.addEventListener('focusout', event => {
    if (event.relatedTarget && !games.contains(event.relatedTarget)) games.open = false;
  });
}
