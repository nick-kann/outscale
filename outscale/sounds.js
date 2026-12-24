const preference = 'outscale:sound';
const button = document.querySelector('.sound-toggle');
button.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M3 9h4l5-4v14l-5-4H3z"/>
  <path class="waves" d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>
  <path class="mute" d="m16 10 5 5m0-5-5 5"/>
</svg>`;

let context, active;
let enabled = true;
function setSound(on) {
  enabled = on;
  if (!on) active?.stop();
  button.setAttribute('aria-pressed', String(on));
  button.title = on ? 'Mute sound effects' : 'Enable sound effects';
}

try { enabled = localStorage.getItem(preference) !== 'off'; } catch {}
setSound(enabled);
button.onclick = () => {
  setSound(!enabled);
  try { localStorage.setItem(preference, enabled ? 'on' : 'off'); } catch {}
};
window.addEventListener('storage', e => {
  if (e.key === preference) setSound(e.newValue !== 'off');
});

// Fetch the small clips ahead of time, but unlock playback only on an action.
export function sound(name) {
  const bytes = fetch(new URL('./sounds/' + name + '.mp3', import.meta.url))
    .then(response => response.ok ? response.arrayBuffer() : null).catch(() => null);
  let sample;
  return async (delay = 0) => {
    if (!enabled || document.hidden || !window.AudioContext) return;
    try {
      context ??= new AudioContext();
      const start = context.currentTime + delay / 1000;
      if (context.state !== 'running') await context.resume();
      sample ??= bytes.then(data => data && context.decodeAudioData(data));
      const buffer = await sample;
      if (!buffer || !enabled || document.hidden || context.currentTime > start + .12) return;
      active?.stop();
      active = context.createBufferSource();
      active.buffer = buffer;
      active.connect(context.destination);
      active.start(start);
    } catch {
      // Blocked audio must never interrupt a pick.
    }
  };
}

export const cardTap = sound('card-tap');
