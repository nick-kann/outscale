import { originals, refinements } from "./themes.js";
let themes = refinements;
const $ = selector => document.querySelector(selector);
const overview = $('#overview');
const stage = $('#stage');
const nav = $('#themes');
const grid = $('#grid');
const modeButtons = [...document.querySelectorAll('[data-mode]')];
const sizeButtons = [...document.querySelectorAll('[data-size]')];
let mode = 'draft', size = innerWidth <= 700 ? 'phone' : 'wide';
let active = '', scroll = 0;

function url(id = '', nextMode = mode) {
  return '#' + [id || (themes === originals ? 'all' : 'dark'), nextMode, size].join('/');
}
function switchScreen(nextMode, nextSize) {
  mode = nextMode;
  size = nextSize;
  history.replaceState(null, '', url(active));
  render();
}
function render() {
  const [id, nextMode, nextSize] = location.hash.slice(1).split('/');
  const last = active;
  const dark = id !== 'all' && !originals.some(([key]) => key === id);
  themes = dark ? refinements : originals;
  active = themes.some(([key]) => key === id) ? id : '';
  const brand = dark && !active && (!id || nextMode === 'brand');
  mode = brand ? 'brand' : ['draft','shop','gauntlet','pack'].includes(nextMode) ? nextMode : 'draft';
  if (sizeButtons.some(button => button.dataset.size === nextSize)) size = nextSize;
  const phone = size === 'phone';
  const number = i => dark && i === 0 ? '–' : String(dark ? i + 5 : i + 1).padStart(2, '0');
  if (!last && active) scroll = window.scrollY;
  document.body.classList.toggle('phone', phone);
  document.body.classList.toggle('brand', brand);
  document.body.classList.toggle('refining', dark);
  document.body.classList.toggle('playing', !!active);
  $('[data-mode=brand]').hidden = !dark || !!active;
  $('#sizes').hidden = brand;
  nav.hidden = stage.hidden = !active;
  overview.hidden = !!active;
  $('.home').href = url();
  for (const button of modeButtons) button.setAttribute('aria-pressed', button.dataset.mode === mode);
  for (const button of sizeButtons) button.setAttribute('aria-pressed', button.dataset.size === size);
  nav.innerHTML = themes.map(([key, label, color], i) =>
    `<a href="${url(key)}" style="--chip:${color}" title="${label}" aria-label="${label}" ${key === active ? 'aria-current="page"' : ''}>
       <i></i><b>${i === 0 && dark ? 'Now' : number(i)}</b><span>${label}</span></a>`).join('');
  if (!active) {
    stage.replaceChildren();
    document.title = 'OUTSCALE • Interface studies';
    $('h1').textContent = dark ? 'Five takes on the dark theme' : 'Five directions for OUTSCALE';
    $('#all').setAttribute('aria-current', !dark ? 'page' : 'false');
    $('#dark').setAttribute('aria-current', dark ? 'page' : 'false');
    const file = brand ? 'brand' : mode + '-' + (phone ? 390 : 1440);
    grid.innerHTML = themes.map(([key, label, color], i) =>
      `<a href="${url(key, brand ? 'draft' : mode)}" style="--chip:${color}">
         <img src="shots/${key}-${file}.webp" width="${brand ? 495 : phone ? 390 : 1440}" height="${brand ? 224 : phone ? 844 : 930}" alt="">
         <div><b>${number(i)}</b>${label}<span aria-hidden="true">↗</span></div>
       </a>`).join('');
    if (last) window.scrollTo(0, scroll);
    return;
  }
  const name = themes.find(([key]) => key === active)[1];
  document.title = name + ' • OUTSCALE';
  const src = 'preview.html?theme=' + active + '&mode=' + mode;
  if (stage.firstChild?.getAttribute('src') === src) return;
  // Replacing the frame keeps Back tied to choices in the gallery.
  const frame = document.createElement('iframe');
  frame.title = name + ' playable preview';
  frame.src = src;
  stage.replaceChildren(frame);
}

for (const button of modeButtons) button.onclick = () => switchScreen(button.dataset.mode, size);
for (const button of sizeButtons) button.onclick = () => switchScreen(mode, button.dataset.size);
window.addEventListener('message', e => {
  if (e.origin !== location.origin || e.source !== stage.firstChild?.contentWindow) return;
  if (['gauntlet','draft'].includes(e.data?.mode)) switchScreen(e.data.mode, size);
});
window.addEventListener('hashchange', render);
window.addEventListener('keydown', event => {
  if (!active || event.altKey || event.metaKey || event.ctrlKey) return;
  if (event.key === 'Escape') location.hash = url();
  if (/^Digit[1-6]$/.test(event.code)) {
    const choice = themes[Number(event.code.at(-1))-1];
    if (choice) location.hash = url(choice[0]);
  }
});
render();
