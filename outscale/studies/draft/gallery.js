import { directions, secondRound } from './directions.js';
const original = {id:'baseline', name:'Current game', number:'00', line:'Screenshot of the current game on the same day.'};
const choices = [original, ...directions];
const get = id => choices.find(d => d.id === id);
const main = document.querySelector('#main');
const storeKey = 'outscale:studies:draft';
const saved = new Set();
let size = 'phone';
try {
  const data = JSON.parse(localStorage.getItem(storeKey));
  if (data?.desktop) size = 'desktop';
  for (const id of data?.saved ?? []) if (get(id) && id !== original.id) saved.add(id);
} catch { /* The shortlist can also live in memory. */ }
const paths = {
  save:'M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4Z',
  open:'M6 18 18 6M7 6h11v11',
  reset:'M4 11a8 8 0 1 1 1 5M4 4v7h7',
  back:'M20 12H4l7-7M4 12l7 7', next:'M4 12h16l-7-7m7 7-7 7',
};
const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
const bookmark = d => d === original ? '' :
  `<button data-save="${d.id}" aria-pressed="${saved.has(d.id)}" aria-label="Save ${d.name}" title="Save ${d.name}">${icon('save')}</button>`;
const src = d => `shots/${d.id}-${size}.webp`;
const sample = d => 'sample.html?style=' + d.id;

// The review session is in memory only. Only bookmarks and the viewport
// preference survive a reload.
let snapshot = null;
function restore(frame) {
  frame.dispatchEvent(new CustomEvent('draft-restore', {detail:snapshot}));
}
function sync(value, source) {
  snapshot = value;
  for (const frame of main.querySelectorAll('iframe')) {
    if (frame !== source) restore(frame);
  }
}
main.addEventListener('draft-change', event => sync(event.detail, event.target));
main.addEventListener('draft-ready', event => {
  if (snapshot) restore(event.target);
});

function gallery(items) {
  const intro = items === secondRound
    ? 'Four new takes on <a href="#broadside">04 Broadside</a> and <a href="#strip">10 Splash Page</a>.'
    : items === directions ? 'Try any design. Bookmark a few to compare.' : 'Your shortlist on this device.';
  return `<div class="top"><p>${intro}</p>
      <a href="#baseline">Current game ${icon('open')}</a></div>
    ${items.length ? `<div class="grid">${items.map(d =>
      `<section class="tile">
        <a class="thumb" href="#${d.id}"><img src="${src(d)}" width="${size === 'phone' ? 390 : 1440}" height="${size === 'phone' ? 844 : 940}" alt="Try ${d.name}"></a>
        <div class="caption"><a href="#${d.id}"><span class="num">${d.number}</span> ${d.name}</a>${bookmark(d)}</div>
      </section>`).join('')}</div>` :
    `<div class="empty"><h2>No saved studies yet</h2>Use the bookmark beside any design to keep it here.<br><a href="#all">Browse all studies</a></div>`}`;
}

function viewer(d) {
  return `<section class="viewer" data-id="${d.id}">
    <div class="tools">
      <select aria-label="Design">${choices.map(item => `<option value="${item.id}" ${item === d ? 'selected' : ''}>${item.number}  ${item.name}${saved.has(item.id) ? ' ◆' : ''}</option>`).join('')}</select>
      <span class="spacer"></span>
      ${d === original ? '' : `${bookmark(d)}
        <button data-reset title="Restart draft" aria-label="Restart draft">${icon('reset')}</button>
        <a href="${sample(d)}" target="_blank" rel="noopener" aria-label="Open ${d.name} full size" title="Open full size">${icon('open')}</a>`}
    </div>
    <div class="stage">${d === original ? `<img src="${src(d)}" alt="Current Team Draft">` :
      `<iframe title="${d.name} draft" src="${sample(d)}"></iframe>`}</div>
    <p>${d.line}</p></section>`;
}
const resize = new ResizeObserver(entries => {
  const [w,h] = size === 'phone' ? [390,844] : [1440,940];
  for (const {target,contentRect} of entries) {
    const frame = target.querySelector('iframe');
    if (!frame) continue;
    frame.width = w;
    frame.height = h;
    frame.style.transform = `scale(${contentRect.width / w})`;
    target.style.height = contentRect.width * h / w + 'px';
  }
});
let mode, pair, lastGrid = 'round2', gridY = 0;
function updateNav() {
  document.querySelector('#count').textContent = saved.size;
  const ids = [...saved];
  if (get(mode) && !ids.includes(mode)) ids.unshift(mode);
  if (!ids.length) ids.push('hightide', 'pulp');
  if (ids.length === 1) ids.push(ids[0] === 'baseline' ? 'strip' : 'baseline');
  document.querySelector('#compare').href = '#compare/' + ids.slice(0,2).join('/');
  for (const nav of document.querySelectorAll('nav a')) {
    if (nav.hash.split('/')[0] === '#' + mode) nav.setAttribute('aria-current', 'page');
    else nav.removeAttribute('aria-current');
  }
}
function render() {
  resize.disconnect();
  const [hash, left, right] = location.hash.slice(1).split('/');
  const previous = mode;
  mode = get(hash) || ['all','compare','saved'].includes(hash) ? hash : 'round2';
  if (['all','saved','round2'].includes(previous)) {
    lastGrid = previous;
    gridY = scrollY;
  }
  document.body.dataset.mode = mode;
  document.body.dataset.size = size;
  for (const button of document.querySelectorAll('button[data-size]')) button.setAttribute('aria-pressed',button.dataset.size === size);
  updateNav();
  if (get(mode) || mode === 'compare') {
    pair = mode === 'compare' ? [get(left) || get('strip'), get(right) || original] : [get(mode)];
    const hint = pair.length === 2 && !pair.includes(original)
      ? 'Draft on either side. Picks stay in sync.' : 'Draft #13 · The Kraken';
    main.innerHTML = `<div class="bar"><button data-back>${icon('back')} Gallery</button>
        <span>${hint}</span>
        <button data-next>${pair.length > 1 ? 'Next pair' : 'Next design'} ${icon('next')}</button></div>
      <div class="sides ${pair.length > 1 ? 'pair' : ''}">${pair.map(viewer).join('')}</div>`;
    main.querySelectorAll('.stage').forEach(el => resize.observe(el));
  } else main.innerHTML = gallery(mode === 'saved' ? [...saved].map(get) : mode === 'round2' ? secondRound : directions);
  window.scrollTo(0, mode === lastGrid ? gridY : 0);
}
function step(n) {
  if (!get(mode) && mode !== 'compare') return;
  const list = mode === 'compare' && saved.size >= 3 && pair.every(d => saved.has(d.id))
    ? [...saved].map(get) : lastGrid === 'round2' && pair.every(d => d === original || secondRound.includes(d)) ? secondRound : directions;
  const next = d => list[(list.indexOf(d) + n + list.length) % list.length];
  if (mode !== 'compare') location.hash = next(pair[0]).id;
  else location.hash = 'compare/' + pair.map(d => d === original ? d.id : next(d).id).join('/');
}
document.addEventListener('click', e => {
  const button = e.target.closest('button');
  if (!button) return;
  const d = button.dataset;
  if (d.size) {
    if (size === d.size) return;
    size = d.size;
    if (main.querySelector('.viewer')) {
      document.body.dataset.size = size;
      const base = main.querySelector('[data-id=baseline] img');
      if (base) base.src = src(original);
      resize.disconnect();
      main.querySelectorAll('.stage').forEach(el => resize.observe(el));
      for (const b of document.querySelectorAll('button[data-size]')) b.setAttribute('aria-pressed',b === button);
    } else render();
  } else if (d.save) {
    if (saved.has(d.save)) saved.delete(d.save);
    else saved.add(d.save);
    if (mode === 'saved') render();
    else {
      for (const b of document.querySelectorAll(`[data-save="${d.save}"]`)) b.setAttribute('aria-pressed',saved.has(d.save));
      for (const option of main.querySelectorAll(`option[value="${d.save}"]`)) option.textContent = option.textContent.replace(' ◆','') + (saved.has(d.save) ? ' ◆' : '');
      updateNav();
    }
  } else if ('reset' in d) sync(null);
  else if ('back' in d) location.hash = lastGrid;
  else if ('next' in d) step(1);
  try { localStorage.setItem(storeKey, JSON.stringify({saved:[...saved],desktop:size === 'desktop'})); } catch {}
});
main.addEventListener('change',e => {
  if (!e.target.matches('select')) return;
  const ids = [...main.querySelectorAll('select')].map(el => el.value);
  location.hash = ids.length === 1 ? ids[0] : 'compare/' + ids.join('/');
});
document.addEventListener('keydown',e => {
  if (e.target.matches('select') || e.metaKey || e.altKey || e.ctrlKey) return;
  if (e.key === 'Escape') location.hash = lastGrid;
  if (e.key === 'ArrowRight') step(1);
  if (e.key === 'ArrowLeft') step(-1);
});
history.scrollRestoration = 'manual';
window.addEventListener('hashchange',render);
render();
document.documentElement.dataset.ready = 'gallery';
