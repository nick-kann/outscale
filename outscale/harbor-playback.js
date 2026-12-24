import { harborCoast } from './harbor-coast.js';
// Match Team Draft's action and outcome hold. The harbor uses its own cast and objectives.
const actionMs = 2160;
const holdMs = 1200;
const ink = '#151220', paper = '#ffefd2';
const clamp = n => Math.max(0, Math.min(1, n));
const effects = {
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
};

export function outcome(points) {
  if (points >= 120) return { grade: 'clear', text: 'Mission cleared', color: '#244f3d' };
  if (points >= 80) return { grade: 'partial', text: 'Partial success', color: '#80441f' };
  return { grade: 'failed', text: 'Mission failed', color: '#793344' };
}

const sharedArt = ['arrow', 'slash', 'impact', 'spray', 'outcomes'];
const scenery = ['chain', 'boat', 'arm', 'kraken', ...sharedArt];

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

function objective(ctx, art, mission, t, success, bait) {
  const bob = 2 * Math.sin(t * 5);
  const settle = clamp((t - 1.14) / .84);
  const breach = 1 - (1 - clamp((t - .36) / .62)) ** 3;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 320, 130);
  ctx.clip();
  if (art.adversary) {
    const finale = mission === 3;
    const width = finale ? 174 : mission === 2 ? 144 : 116;
    const height = Math.min(116, width * art.adversary.naturalHeight / art.adversary.naturalWidth);
    const advance = 34 * breach - (finale ? 64 : 32) * success * settle;
    const x = 320 - width + 28 - advance;
    const y = 130 - height + bob + (finale ? 48 : 12) * settle * success;
    blit(ctx, art.adversary, x, y, width, height);
    surf(ctx, art, x + width / 2, 130, t, 1 + settle * success);
  } else if (mission < 2) {
    const loss = (1 - success) * settle;
    const x = 245 - (mission ? 10 : 55) * success * settle;
    ctx.save();
    ctx.translate(x, 126 + bob + 56 * loss);
    ctx.rotate(.035 * Math.sin(t * 5) + .55 * loss);
    blit(ctx, art.boat, -53, -78, 106, 80);
    ctx.restore();
    surf(ctx, art, x, 130, t, .22 + loss);
    if (mission && success) {
      for (let i = 0; i < 17; i++) {
        const angle = Math.PI * (1 + i / 16);
        const a = clamp((t - .95) * 4 - i / 8) * success;
        blit(ctx, art.impact, x + Math.cos(angle) * 58 - 5, 119 + Math.sin(angle) * 81, 10, 8, a);
      }
    }
  } else if (mission === 2) {
    const x = 150 - 35 * (1 - success) * settle;
    const depth = 54 * (1 - breach) + 99 * settle * success;
    blit(ctx, art.arm, x, 31 + bob + depth, 139, 105);
    surf(ctx, art, x + 94, 130, t, 1.4);
  } else {
    const x = 141 + (bait ? 1 : -18) - (1 - success) * settle * 38;
    const y = 7 + 130 * (1 - breach) + bob + 9 * settle * success;
    blit(ctx, art.kraken, x, y, 177, 117);
    // A tiny amber eye glints as the boss breaks the surface.
    ctx.fillStyle = '#ff9021';
    ctx.fillRect(Math.round(x) + 96, Math.round(y) + 45, 7, 3);
    ctx.fillRect(Math.round(x) + 100, Math.round(y) + 42, 5, 4);
    ctx.fillStyle = '#fff195';
    ctx.fillRect(Math.round(x) + 100, Math.round(y) + 44, 3, 2);
    surf(ctx, art, x + 53, 130, t, 2 - settle);
    surf(ctx, art, x + 128, 130, t + .21, 1.5 - settle);
    if (bait && t < .8) {
      for (let i = 9; i >= 0; i--) {
        const u = clamp(t / .8 - i * .017);
        const size = 19 - i * 1.6;
        blit(ctx, art.impact, 116 + 112 * u - size / 2, 94 + 16 * u - 325 * u * (1 - u), size, size, 1 - i / 10);
      }
    }
    // Lay two lengths of the pier's iron chain across the lower arms.
    for (let side = 0; side < success * 2; side++) {
      const caught = clamp((t - 1.23 - side * .27) / .37);
      ctx.save();
      ctx.translate(x + 91, y + 85);
      ctx.rotate(side ? .31 : -.31);
      if (side) ctx.scale(-1, 1);
      for (let i = 0; i < Math.floor(19 * caught); i++) {
        ctx.drawImage(art.chain, i * 8 - 76, 0, 9, 6);
      }
      ctx.restore();
    }
  }
  ctx.restore();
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
    blit(ctx, art.arrow, -24, -5, 56, 10, (1 - u) * 6);
    ctx.restore();
    if (u > .75) blit(ctx, art.impact, target + 9, y - 16, 34, 28, Math.sin((u - .75) * Math.PI * 4));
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
  ctx.drawImage(sheet, 0, row * 140, 420, 140, 108, 110, 210, 70);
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

function draw(ctx, art, sprites, phase, elapsed) {
  const { mission, crew, points } = phase;
  const t = Math.min(actionMs, elapsed) / 1000;

  const success = phase.verdict ? Number(phase.verdict.win) : points >= 120 ? 1 : points >= 80 ? .5 : 0;
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(art.coast, 0, 0, 320, 180);
  if (art.rival) {
    // A second stretch of dock for the opposing fighter.
    ctx.save();
    ctx.translate(320,0);
    ctx.scale(-1,1);
    ctx.drawImage(art.coast,0,125,135,55,0,125,135,55);
    const recoil = clamp((t - 1.12) / .42);
    const x = 42 + 26 * Math.sin(Math.PI * clamp((t - .3) / .9)) - 27 * success * recoil;
    blit(ctx,art.rival,x,44,80,90);
    ctx.restore();
    effect(ctx,art,effects[phase.rival],210,103,87,(t-.12)/1.2);
  } else objective(ctx, art, mission, t, success, crew.length > 0);

  // Static bitmap cast. The lead stands closest to the objective.
  for (let i = crew.length - 1; i >= 0; i--) {
    const size = i ? 48 : 64;
    const x = 104 - i * Math.min(51, 86 / Math.max(1, crew.length - 1));
    const sprite = sprites.get(crew[i].id);
    if (sprite.naturalWidth) {
      ctx.save();
      ctx.shadowColor = paper;
      ctx.shadowOffsetX = 2;
      ctx.drawImage(sprite, Math.round(x - size / 2), 134 - size * 9 / 8, size, size * 9 / 8);
      ctx.restore();
    }
    effect(ctx, art, effects[crew[i].id], x + 18, art.rival ? 223 : mission < 2 ? 217 : 194,
      mission === 3 ? 61 : 81, (t - .29 - i * .12) / 1.15);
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
  const art = {};
  const assets = boss === 'kraken' ? scenery : [boss, boss + '-coast', ...sharedArt];
  for (const name of assets) {
    art[name] = new Image();
    art[name].src = new URL('art/harbor/' + name + '.png', import.meta.url);
  }
  if (boss !== 'kraken') art.adversary = art[boss];
  const sprites = new Map();
  for (const { crew } of phases) for (const { id } of crew) {
    const sprite = new Image();
    sprite.src = new URL('art/sprites/' + id + '.png', import.meta.url);
    sprites.set(id, sprite);
  }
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
  Promise.all([...assets.map(name => art[name].decode()),
    ...Array.from(sprites.values(), image => image.decode())]).then(() => {
    if (stopped) return;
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
  const image = path => {
    const img = new Image();
    img.src = new URL('art/'+path+'.png',import.meta.url);
    return img;
  };
  const sprites = new Map(crew.map(c => [c.id,image('sprites/'+c.id)]));
  const art = {};
  for (const name of scenery) art[name] = image('harbor/'+name);
  if (effects[boss.id]) art.rival = image('sprites/'+boss.id);
  else if (boss.id !== 'kraken') {
    art.adversary = image('harbor/'+boss.id);
    art.backdrop = image('harbor/'+boss.id+'-coast');
  }
  let frame, start, stopped = false;
  function step(now) {
    start ??= now;
    const elapsed = now-start;
    if (elapsed >= actionMs+holdMs) return finish();
    draw(ctx,art,sprites,phase,elapsed);
    frame = requestAnimationFrame(step);
  }
  ctx.clearRect(0,0,canvas.width,canvas.height);
  Promise.all([...sprites.values(),...Object.values(art)].map(img => img.decode())).then(() => {
    if (stopped) return;
    art.coast = harborCoast(art.backdrop);
    frame = requestAnimationFrame(step);
  }).catch(() => { if (!stopped) finish(); });
  return () => { stopped = true; cancelAnimationFrame(frame); };
}
