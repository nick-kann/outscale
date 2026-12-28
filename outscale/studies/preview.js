import { originals, refinements } from "./themes.js";

// Run the real game in a disposable document. Every comparison starts on the
// same shop or pack, even when the player already finished that day locally.
const url = new URL(location.href);
const theme = url.searchParams.get('theme');
const mode = url.searchParams.get('mode');
const draft = mode === 'draft' || mode === 'shop';
if (![...originals, ...refinements].some(([id]) => id === theme) ||
    !['draft','shop','gauntlet','pack'].includes(mode)) throw Error('Unknown study');
url.searchParams.set('day', '2026-12-27');
url.searchParams.set('v', draft ? 'relics-5' : 'legends-2');
history.replaceState(null, '', url);

const data = new Map([['outscale:sound', 'off']]);
Object.defineProperty(window, 'localStorage', { value: {
  getItem: key => data.get(key) ?? null,
  setItem: (key, value) => data.set(key, String(value)),
  removeItem: key => data.delete(key)
}});

async function preview() {
  const base = new URL(draft ? '../../team-draft' : '../../gauntlet', url);
  const response = await fetch(base);
  if (!response.ok) throw Error('Could not load the game');
  const css = theme === 'current' ? '' :
    '<link rel="stylesheet" href="' + new URL(theme + '.css', url).href + '">';
  const js = new URL(theme + '.js', url);
  // Keep the alternate studies independent of the commercial Crest palette.
  const html = await response.text();
  const layout = theme === 'current' ? html : html.replace(/<link rel="stylesheet" href="[^"]*brand\/crest\.css">/, '');
  const markup = layout
    .replace('<head>', '<head><base href="' + base.href + '">')
    .replace('</head>', css +
      '<style>html:not([data-ready]) body { visibility:hidden }</style></head>');
  document.open();
  document.write(markup);
  document.close();
  if (theme === 'arcade' || theme === 'ember') {
    const mark = document.querySelector('.wordmark');
    mark.innerHTML = '<img alt="" src="' + new URL('pixel-kraken.png', url) + '">' +
      '<img alt="OUTSCALE" src="' + new URL('pixel-wordmark.png', url) + '">';
  }
  document.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link) return;
    if (link.matches('.mode-link, .wordmark')) {
      event.preventDefault();
      const mode = link.href.endsWith('/gauntlet') ? 'gauntlet' : 'draft';
      if (parent !== window) parent.postMessage({mode}, location.origin);
      else {
        url.searchParams.set('mode', mode);
        location.assign(url);
      }
    } else if (link.getAttribute('href')?.startsWith('#')) {
      event.preventDefault();
      const target = document.getElementById(link.hash.slice(1));
      target?.focus({ preventScroll:true });
      target?.scrollIntoView();
    }
  }, true);

  const ready = draft ? '#cards [data-card]' : '#start-run';
  const deadline = performance.now() + 15000;
  while (!document.querySelector(ready)) {
    if (performance.now() > deadline) throw Error('Game did not finish loading');
    await new Promise(resolve => setTimeout(resolve, 30));
  }
  if (theme !== 'current') {
    const script = document.createElement('script');
    script.src = js;
    await new Promise((resolve, reject) => {
      script.onload = resolve;
      script.onerror = () => reject(Error('Could not open ' + theme));
      document.head.append(script);
    });
  }
  if (mode === 'pack') {
    document.getElementById('start-run').click();
    document.getElementById('open').click();
  }
  await document.fonts.ready;
  if (mode === 'shop') {
    const bar = document.querySelector('#draft-budget');
    const shop = document.querySelector('#shop-section');
    const offset = innerWidth <= 700 ? 0 : bar.offsetHeight + 12;
    window.scrollTo({ top:shop.getBoundingClientRect().top + scrollY - offset, behavior:'instant' });
  }
  document.documentElement.dataset.ready = theme;
}
preview().catch(error => {
  document.documentElement.dataset.ready = 'error';
  document.body.textContent = error.message;
  console.error(error);
});
