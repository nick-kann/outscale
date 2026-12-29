import { harborCoast } from './harbor-coast.js';
import { progress, ease, arc, battleMotion, burst, bindings, gate, cauterize, guard, counterattack } from './harbor-battle.js';

// Match Team Draft's action and outcome hold. The harbor uses its own cast and objectives.
const actionMs = 2160;
const holdMs = 1200;
const ink = '#151220', paper = '#ffefd2';
const clamp = n => Math.max(0, Math.min(1, n));
export const effects = {
  holmes: 'signal', medusa: 'ray', santa: 'signal', dracula: 'mist', hercules: 'impact',
  wukong: 'impact', zeus: 'bolt', anubis: 'ray', houdini: 'mist', puss: 'signal',
  alice: 'impact', robin: 'arrow', mulan: 'slash', blackbeard: 'impact', tesla: 'bolt',
  arthur: 'slash', monster: 'impact', horseman: 'mist',
  piper: 'signal', mermaid: 'mist', joan: 'slash', leonardo: 'signal', achilles: 'slash',
  peter: 'slash', invisible: 'mist', poseidon: 'bolt', merlin: 'ray',
  david: 'impact', zorro: 'slash', odysseus: 'arrow', earhart: 'signal', nemo: 'impact',
  midas: 'ray', wolf: 'mist', thor: 'bolt', ra: 'ray',
  gingerbread: 'mist', pigs: 'impact', helsing: 'ray', napoleon: 'signal', shere: 'slash',
  bunyan: 'slash', cyclops: 'impact', reaper: 'slash', michael: 'ray',
  nightingale: 'signal', sandman: 'mist', suntzu: 'signal', genghis: 'arrow', snowqueen: 'bolt',
  pegasus: 'mist', cerberus: 'slash', odin: 'bolt', hades: 'mist',
  tinker: 'signal', musashi: 'slash', billy: 'impact', leonidas: 'impact', cheshire: 'mist',
  minotaur: 'impact', perseus: 'slash', loki: 'mist', buddha: 'ray',
  mowgli: 'signal', hannibal: 'impact', hook: 'slash', lupin: 'mist', tin: 'slash',
  witch: 'bolt', beowulf: 'impact', athena: 'signal', hermes: 'mist',
  einstein: 'signal', tortoise: 'impact', aladdin: 'signal', alexander: 'impact', ahab: 'arrow',
  spartacus: 'slash', toothfairy: 'ray', bigfoot: 'impact', jekyll: 'mist', gilgamesh: 'slash',
  frost: 'bolt', mummy: 'mist', werewolf: 'slash', apollo: 'arrow', baba: 'mist',
  heimdall: 'signal', ares: 'impact', genie: 'ray',
};

export function outcome(points) {
  if (points >= 120) return { grade: 'clear', text: 'Mission cleared', color: '#244f3d' };
  if (points >= 80) return { grade: 'partial', text: 'Partial success', color: '#80441f' };
  return { grade: 'failed', text: 'Mission failed', color: '#793344' };
}

// Keep decoded art and in-flight requests together for this page's draft or run.
const images = new Map();
function image(path, background = false) {
  if (!images.has(path)) {
    const img = new Image();
    img.decoding = 'async';
    if (background) img.fetchPriority = 'low';
    img.src = new URL('art/' + path + '.png', import.meta.url);
    images.set(path, img.decode().then(() => img, error => {
      images.delete(path); // A failed warm-up must not poison the next attempt.
      throw error;
    }));
  }
  return images.get(path);
}

async function scene(boss, crew, duel, background = false) {
  const names = ['arrow', 'slash', 'impact', 'spray'];
  const rival = duel && effects[boss];
  if (boss === 'kraken') {
    names.push('kraken');
    if (!duel) names.push('boat', 'arm');
  } else if (!rival) {
    names.push(boss, boss + '-coast');
    if (boss === 'fenrir') names.push('chain');
  }
  const art = { boss }, sprites = new Map();
  const ids = new Set(crew.map(card => card.id));
  if (rival) ids.add(boss);
  await Promise.all([
    ...names.map(async name => { art[name] = await image('harbor/' + name, background); }),
    ...Array.from(ids, async id => { sprites.set(id, await image('sprites/' + id, background)); }),
  ]);
  if (rival) art.rival = sprites.get(boss);
  else if (boss !== 'kraken') art.adversary = art[boss];
  return { art, sprites };
}

export function prepareBattle(boss, crew, { duel = false } = {}) {
  function prepare() {
    if (document.hidden || navigator.connection?.saveData ||
        matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    scene(boss, crew, duel, true).catch(() => {}); // Playback retries on demand.
  }
  if (window.requestIdleCallback) window.requestIdleCallback(prepare);
  else setTimeout(prepare, 150);
}


function blit(ctx, img, x, y, width, height, opacity = 1) {
  if (opacity <= 0) return;
  ctx.save();
  ctx.globalAlpha *= clamp(opacity);
  ctx.drawImage(img, Math.round(x), Math.round(y), width, height);
  ctx.restore();
}

// Animated crests hide the waterline as the hull or creature submerges.
function surf(ctx, art, x, y, t, strength) {
  for (let i = 0; i < 5; i++) {
    const u = (t * 1.6 + i * .37) % 1;
    const h = Math.round(7 + strength * (8 + i * 3) * Math.sin(Math.PI * u));
    blit(ctx, art.spray, x + (i - 2) * 17 - 23 + 6 * u, y - h, 47, h,
      .85 * Math.sin(Math.PI * u));
  }
}

function lureKraken(ctx, art, t, assigned, breach, bob, { advance, sink }) {
  // The flare burns offshore. Once the surge breaks, show the distance
  // gained by moving the Kraken toward the horizon and shrinking its wake.
  const scale = 1 - .49 * sink;
  const x = Math.round(140 - advance * .45 + 58 * sink);
  const waterline = Math.round(130 - 22 * sink);
  const y = Math.round(waterline - 123 * scale + 130 * (1 - breach) + bob);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  blit(ctx, art.kraken, 0, 0, 177, 117);
  ctx.fillStyle = '#ff9021';
  ctx.fillRect(96, 45, 7, 3);
  ctx.fillRect(100, 42, 5, 4);
  ctx.fillStyle = '#fff195';
  ctx.fillRect(100, 44, 3, 2);
  ctx.restore();
  surf(ctx, art, x + 53 * scale, waterline, t, 2 * scale);
  surf(ctx, art, x + 128 * scale, waterline, t + .21, 1.5 * scale);
  if (!assigned) return;
  if (t >= .93) {
    const flicker = Math.round(2 * Math.sin(t * 23));
    blit(ctx, art.impact, 286, 98 + flicker, 20, 18 - flicker);
    ctx.fillStyle = '#ffb837';
    ctx.fillRect(290 + flicker, 117, 12, 1);
    ctx.fillRect(292 - flicker, 120, 7, 1);
    return;
  }
  for (let i = 9; i >= 0; i--) {
    const u = clamp(t / .8 - i * .017);
    const size = 19 - i * 1.6;
    blit(ctx, art.impact, 116 + 180 * u - size / 2, 94 + 14 * u - 325 * u * (1 - u), size, size, 1 - i / 10);
  }
}

function objective(ctx, art, phase, t, grade, motion) {
  const { mission, crew } = phase;
  const { strike, advance, sink } = motion;
  const finale = mission === 3;
  const bob = 2 * Math.sin(t * 5);
  const breach = ease(progress(t, .22, .63));
  const assigned = crew.length > 0;
  const won = grade === 'clear', lost = grade === 'failed';
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 320, 130);
  ctx.clip();
  if (art.adversary) {
    const width = finale ? 174 : mission === 2 ? 144 : 128;
    const height = Math.round(width * art.adversary.naturalHeight / art.adversary.naturalWidth);
    const wolf = art.boss === 'fenrir';
    const x = 314 - width + 46 * (1 - breach) - advance * (finale ? .7 : 1);
    const y = 130 - height + (wolf ? -14 * arc(breach) - 10 * arc(progress(t, 1.24, .36))
      : bob + 64 * (1 - breach) + (finale ? 78 : 34) * sink);
    blit(ctx, art.adversary, x, y, width, height);
    if (wolf) {
      burst(ctx, x + 42, 127, progress(t, .72, .4), '#a3eaff');
      burst(ctx, x + 42, 127, progress(t, 1.51, .46), '#a3eaff');
    } else {
      surf(ctx, art, x + width / 2, 130, t, .7 + sink);
    }
    if (assigned && finale) {
      if (wolf) bindings(ctx, art.chain, t, grade, Math.round(x), Math.round(y));
      if (art.boss === 'cthulhu') gate(ctx, t, grade);
      if (art.boss === 'hydra') cauterize(ctx, x, y, t, grade);
    }
  } else if (mission < 2) {
    const settle = ease(progress(t, 1.23, .75));
    const loss = (won ? 0 : lost ? 1 : .27) * settle;
    const x = 245 - (mission ? 10 : 55) * (settle - loss);
    ctx.save();
    ctx.translate(Math.round(x), Math.round(126 + bob + 84 * loss));
    ctx.rotate(.035 * Math.sin(t * 5) + .98 * loss);
    blit(ctx, art.boat, -53, -78, 106, 80);
    ctx.restore();
    surf(ctx, art, x, 130, t, .22 + loss);
    surf(ctx, art, 340 - 77 * settle, 130, t, 3.4 * arc(settle));
    if (mission && assigned) guard(ctx, x + 55, 89, t, grade);
  } else if (mission === 2) {
    const x = 149 - advance;
    const depth = 84 * (1 - breach) + 108 * sink;
    blit(ctx, art.arm, x, 31 + bob + depth, 139, 105);
    surf(ctx, art, x + 94, 130, t, 1.4);
  } else {
    lureKraken(ctx, art, t, assigned, breach, bob, motion);
  }
  ctx.restore();
  if (art.adversary || mission >= 2) {
    if (assigned && !finale) guard(ctx, 137 - motion.push, 88, t, grade);
    counterattack(ctx, art.boss, t, grade, finale, art.spray);
    if (strike) blit(ctx, art.impact, 180, finale ? 34 : 55, 55, 43, strike);
  }
}

function effect(ctx, art, kind, x, target, y, u) {
  if (u <= 0 || u >= 1) return;
  const flight = clamp(u / .75);
  const end = x + (target - x) * flight;
  const height = 98 + (y - 98) * flight;
  const fade = Math.sin(Math.PI * u);
  ctx.save();
  if (kind === 'arrow') {
    // Rotate the shaft to the tangent of the arrow's ballistic path.
    ctx.translate(end, height - 45 * flight * (1 - flight));
    ctx.rotate(Math.atan2(y - 98 + 45 * (2 * flight - 1), target - x));
    blit(ctx, art.arrow, -49, -5, 52, 10, (1 - u) * 6);
    ctx.restore();
    return;
  }
  if (kind === 'slash') {
    blit(ctx, art.slash, end - 31, height - 35, 77, 48, fade);
  } else if (kind === 'impact') {
    blit(ctx, art.impact, end - 33, height - 31, 73, 55, fade);
  } else if (kind === 'bolt') {
    ctx.globalAlpha = fade;

    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(target + 24 * (i-1), 0);
      for (let n = 1; n < 16; n++) {
        const dx = Math.sin(n * 71 + i * 4 + Math.floor(u * 13)) * (17 - n);
        ctx.lineTo(Math.round(target + dx), Math.round(y * n / 16));
      }
      ctx.strokeStyle = i ? '#95dfff' : paper;
      ctx.lineWidth = i ? 1 : 2;
      ctx.stroke();
    }
    blit(ctx, art.spray, target - 23, y - 18, 46, 30);
  } else {
    // A trail of ember, vapor or petrifying sparks, sampled along the flight path.
    ctx.filter = kind === 'mist' ? 'hue-rotate(84deg)' : kind === 'ray' ? 'hue-rotate(115deg)' : 'none';
    for (let i = 0; i < 9; i++) {
      const size = kind === 'mist' ? 29 : 16 - i;
      const offset = Math.sin(i * 1.1 + u * 13) * (kind === 'ray' ? 2 : 8);
      blit(ctx, kind === 'mist' ? art.spray : art.impact, end - size / 2 - i * 5,
        height + offset - size / 2, size, size, fade * (1 - i / 10));
    }
  }
  ctx.restore();
}


function stamp(ctx, phase, sheet) {
  const { text, grade } = phase.verdict ?? outcome(phase.points);
  // Center the lettering on the painted stripe in each atlas row.
  const [row, baseline] = {clear:[0,42], failed:[1,34], partial:[2,29]}[grade];
  ctx.save();
  if (sheet) ctx.drawImage(sheet, 0, row * 140, 420, 140, 108, 110, 210, 70);
  else {
    // A slow or missing stamp must never hide the verdict or delay playback.
    ctx.fillStyle = ink;
    ctx.fillRect(168, 96 + baseline, 144, 28);
  }
  ctx.fillStyle = paper;
  ctx.shadowColor = ink;
  ctx.shadowOffsetY = 2;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = phase.verdict ? '21px Bangers, Impact, sans-serif' : '16px Bangers, Impact, sans-serif';
  ctx.fillText(text.toUpperCase(), 215, 110 + baseline, 81);
  ctx.font = '900 13px Nunito, sans-serif';
  ctx.fillText(phase.points / 10 + '/15', 281, 110 + baseline, 42);
  ctx.restore();
}

// Pivot at the feet so a wind-up, lunge and landing keep contact with the deck.
function fighter(ctx, sprite, x, size, attack, push, fall, leap) {
  ctx.save();
  ctx.translate(Math.round(x + 12 * attack - push), Math.round(134 - 5 * attack - 15 * leap));
  ctx.rotate(.12 * attack - .2 * leap - .74 * fall);
  ctx.shadowColor = paper;
  ctx.shadowOffsetX = 2;
  blit(ctx, sprite, -size / 2, -size * 9 / 8, size, size * 9 / 8);
  ctx.restore();
}

function draw(ctx, art, sprites, phase, elapsed) {
  // Wait past immediate skips. The stamp isn't used until 2160 ms.
  if (elapsed >= 250 && !art.stampRequested) {
    art.stampRequested = true;
    image('harbor/outcomes', true).then(sheet => { art.outcomes = sheet; }, () => {});
  }
  const { mission, crew, points } = phase;
  const t = Math.min(actionMs, elapsed) / 1000;
  const { grade } = phase.verdict ?? outcome(points);
  const motion = battleMotion(t, grade, crew.length > 0);
  const won = grade === 'clear';
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(art.coast, 0, 0, 320, 180);
  if (art.rival) {
    ctx.save();
    ctx.translate(320, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(art.coast, 0, 125, 135, 55, 0, 125, 135, 55);
    const hit = won ? ease(progress(t, 1.02, .52)) : 0;
    fighter(ctx, art.rival, 91, 72, arc(progress(t, .48, .94)), 24 * hit, hit * .8, arc(hit));
    effect(ctx, art, effects[phase.rival], 107, won ? 155 : 212, 83, (t - .5) / (won ? .7 : 1.34));
    ctx.restore();
    burst(ctx, won ? 216 : 103, 85, progress(t, won ? 1.02 : 1.52, .5), won ? '#ffb837' : '#ff6742');
  } else objective(ctx, art, phase, t, grade, motion);

  const boat = art.boss === 'kraken' && mission < 2;
  const target = art.rival ? 216 : boat ? 237 : 205;
  const height = boat ? 40 : art.rival || mission !== 3 ? 81 : 57;
  for (let i = crew.length - 1; i >= 0; i--) {
    const size = i && !phase.verdict ? 48 : 64;
    const x = 106 - i * Math.min(64, 82 / Math.max(1, crew.length - 1));
    const delay = i * .06;
    const windup = arc(progress(t, .08 + delay, .3));
    const attack = arc(progress(t, .38 + delay, .74)) - .5 * windup;
    const push = boat ? 0 : motion.push * x / (crew.length > 1 ? 210 : 106);
    const fall = boat ? 0 : motion.fall * Math.min(1, x / 78);
    const leap = boat || won ? 0 : arc(motion.recoil) * (grade === 'partial' ? .45 : 1);
    fighter(ctx, sprites.get(crew[i].id), x, size, attack, push, fall, leap);
    effect(ctx, art, boat ? 'signal' : effects[crew[i].id], x + 18, target, height + i * 6, (t - .36 - delay) / .84);
  }
  if (!boat && !won && crew.length && !art.rival) {
    burst(ctx, 104, 85, progress(t, 1.52, .48), '#ff6742');
  }
  if (elapsed >= actionMs) stamp(ctx, phase, art.outcomes);
}

export function playHarbor(root, phases, finish, boss = 'kraken') {
  const ctx = root.querySelector('canvas').getContext('2d');
  if (!ctx) return finish();
  const list = root.querySelector('ol');
  const cue = root.querySelector('#playback-cue');
  const skip = root.querySelector('#skip-playback');
  const next = root.querySelector('#next');
  let art, sprites;
  let slot = 0, start, frame, stopped = false;
  function update(revealed) {
    list.innerHTML = phases.map(({ name, points }, i) => {
      const result = i < slot || (i === slot && revealed) ? outcome(points) : null;
      return `<li${i === slot ? ' aria-current="step"' : ''}><span class="playback-phase-number">Phase ${i + 1}</span>
        <strong>${name}</strong><span class="playback-phase-status ${result?.grade ?? ''}">
        ${result ? result.text + ' · ' + points / 10 + '/15' : i === slot ? 'In progress' : 'Awaiting phase'}</span></li>`;
    }).join('');
    const { name, crew, points } = phases[slot];
    const cast = crew.map(c => c.name).join(', ') || 'Unassigned';
    cue.textContent = name + ' · ' + (revealed ? outcome(points).text + ' · ' + points / 10 + '/15' : cast);
    next.hidden = slot === phases.length - 1;
    skip.textContent = next.hidden && revealed ? 'See results' : 'Skip to results';
  }
  function stop() {
    stopped = true;
    cancelAnimationFrame(frame);
    next.onclick = skip.onclick = null;
    finish();
  }
  function advance() {
    cancelAnimationFrame(frame);
    if (++slot === phases.length) return stop();
    start = undefined;
    frame = requestAnimationFrame(step);
  }
  function step(now) {
    if (stopped) return;
    if (start == null) {
      start = now;
      update(false);
      if (slot === 0) root.scrollIntoView({ block: 'nearest' });
    }
    const elapsed = now - start;
    if (elapsed >= actionMs + holdMs) return advance();
    draw(ctx, art, sprites, phases[slot], elapsed);
    if (elapsed >= actionMs) {
      update(true);
      frame = requestAnimationFrame(hold);
    } else frame = requestAnimationFrame(step);
  }
  function hold(now) {
    if (now - start >= actionMs + holdMs) advance();
    else frame = requestAnimationFrame(hold);
  }
  skip.textContent = 'Skip to results';
  skip.onclick = stop;
  next.hidden = true;
  cue.textContent = 'Preparing mission playback…';
  list.replaceChildren();
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  scene(boss, phases.flatMap(phase => phase.crew), false).then(loaded => {
    if (stopped) return;
    ({ art, sprites } = loaded);
    art.coast = harborCoast(art[boss + '-coast']);
    next.onclick = advance;
    frame = requestAnimationFrame(step);
  }).catch(() => { if (!stopped) stop(); });
}

// A Gauntlet win depends on targets met, independent of Team Draft thresholds.
export function playDuel(canvas, boss, result, finish) {
  const ctx = canvas.getContext('2d');
  const {duo:crew,win,score} = result;
  const verdict = {win, text:win ? 'Victory' : 'Defeat', grade:win ? 'clear' : 'failed'};
  const phase = {crew, points:score*10, mission:3, verdict, rival:boss.id};
  let art, sprites;
  let frame, start, stopped = false, stamped = false;
  function step(now) {
    start ??= now;
    const elapsed = now-start;
    if (elapsed >= actionMs+holdMs) return finish();
    // The verdict stays still for the hold. Keep the same clock and skip handling.
    if (!stamped) {
      draw(ctx,art,sprites,phase,elapsed);
      stamped = elapsed >= actionMs;
    }
    frame = requestAnimationFrame(step);
  }
  ctx.clearRect(0,0,canvas.width,canvas.height);
  scene(boss.id, crew, true).then(loaded => {
    if (stopped) return;
    ({ art, sprites } = loaded);
    art.coast = harborCoast(art[boss.id + '-coast']);
    frame = requestAnimationFrame(step);
  }).catch(() => { if (!stopped) finish(); });
  return () => { stopped = true; cancelAnimationFrame(frame); };
}
