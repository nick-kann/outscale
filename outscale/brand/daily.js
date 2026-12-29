import { newYorkDay, dayLabel } from '../harbor-tides.js';

// Never switch boards in the middle of a pick, battle, or shared challenge.
export function watchDaily(day, game, path) {
  const banner = document.createElement('div');
  banner.className = 'day-switch';
  banner.setAttribute('role', 'status');
  document.querySelector('main').prepend(banner);
  function update() {
    const today = newYorkDay();
    banner.hidden = today === day;
    if (banner.hidden || banner.dataset.today === today) return;
    banner.dataset.today = today;
    const link = document.createElement('a');
    link.href = path;
    link.textContent = 'Play today’s ' + game + ' →';
    banner.replaceChildren('Viewing ' + dayLabel(day), link);
    // Make Reload and Back resume yesterday's run. A dated link is already pinned.
    const url = new URL(location.href);
    if (!url.searchParams.has('day')) {
      url.searchParams.set('day', day);
      history.replaceState(history.state, '', url);
    }
  }
  update();
  setInterval(update, 30000);
  document.addEventListener('visibilitychange', update);
  window.addEventListener('pageshow', update);
}
