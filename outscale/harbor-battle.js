// All motion is sampled from the phase clock, including the debris. A dropped
// frame or a skip should never leave a prop in the previous fight's state.
export const progress = (t, start, duration) => Math.max(0, Math.min(1, (t - start) / duration));
export const ease = u => 1 - (1 - u) ** 3;
export const arc = u => 4 * u * (1 - u);

const ink = '#100f28', light = '#fff6c5', gold = '#ffb837', ember = '#ed5132';

export function battleMotion(t, grade, assigned) {
  const won = grade === 'clear', lost = grade === 'failed';
  const strike = assigned ? arc(progress(t, .96, .33)) : 0;
  const counter = ease(progress(t, 1.29, .31));
  const repel = ease(progress(t, 1.49, .45));
  const recoil = ease(progress(t, 1.52, .4));
  return {
    strike, recoil,
    // The enemy rushes the line and recoils according to the block.
    advance: 40 * counter - 14 * strike - (won ? 83 : lost ? 0 : 32) * repel,
    push: won ? 3 * arc(recoil) : (lost ? 24 : 13) * recoil,
    fall: lost ? recoil : 0,
    sink: (won ? 1 : lost ? 0 : .42) * repel,
  };
}

function block(ctx, color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

// Shards fly out of the contact point, then fall under gravity.
export function burst(ctx, x, y, u, color = gold) {
  if (u <= 0 || u >= 1) return;
  for (let i = 0; i < 14; i++) {
    const angle = i * 2.4, speed = 30 + i % 5 * 12;
    const dx = x + Math.cos(angle) * speed * u;
    const dy = y + (Math.sin(angle) * speed - 33) * u + 78 * u * u;
    const size = Math.ceil((1 - u) * (3 + i % 3));
    block(ctx, ink, dx - 1, dy - 1, size + 2, size + 2);
    block(ctx, i % 3 ? color : light, dx, dy, size, size);
  }
}

function pin(ctx, x, y) {
  block(ctx, ink, x - 6, y - 5, 12, 10);
  block(ctx, gold, x - 5, y - 3, 10, 6);
  block(ctx, light, x - 3, y - 4, 6, 2);
  block(ctx, ink, x - 2, y - 2, 4, 4);
}

// The stakes stay in the ice. The other ends travel with the shoulder
// and collar, so the chains tighten as the wolf leaps.
export function bindings(ctx, link, t, grade, wolfX, wolfY) {
  for (const side of [0, 1]) {
    const cast = ease(progress(t, .94 + .12 * side, .32));
    if (!cast) continue;
    const stake = side ? 306 : 145;
    const collarX = wolfX + (side ? 64 : 111);
    const collarY = wolfY + (side ? 44 : 48);
    const release = progress(t, 1.47 + .06 * side, .39);
    const slip = grade === 'partial' && side === 1 ? release ** 2 : 0;
    const split = grade === 'failed' ? ease(release) : 0;
    const dx = (collarX - stake) * cast;
    const dy = (collarY - 122) * cast * (1 - slip);
    const sag = Math.max(0, 124 - Math.hypot(dx, dy)) * .24 * cast;
    const count = Math.ceil(Math.hypot(dx, dy) / 12);
    for (let i = 0; i < count; i++) {
      const f = i / count;
      const recoil = (f < .5 ? -1 : 1) * split;
      const x = stake + dx * (f + .38 * recoil);
      const y = 122 + dy * f + sag * arc(f) + 115 * release * split;
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y));
      ctx.rotate(Math.atan2(dy + 4 * sag * (1 - 2 * f), dx));
      ctx.drawImage(link, -1, -5, 15, 10);
      ctx.restore();
    }
    pin(ctx, stake, 122);
    if (!slip && !split) pin(ctx, stake + dx, 122 + dy);
    if (split) burst(ctx, stake + dx / 2, 122 + dy / 2, release, ember);
    if (slip) burst(ctx, collarX, collarY, release, ember);
  }
}

// The two halves of the seal only form a complete eye when both doors lock.
export function gate(ctx, t, grade) {
  for (const side of [0, 1]) {
    const holds = grade === 'clear' || (grade === 'partial' && side === 1);
    const close = ease(progress(t, 1.25 + .08 * side, .32));
    const open = holds ? 0 : ease(progress(t, 1.66, .29));
    const travel = Math.round(80 * close * (1 - open));
    if (!travel) continue;
    ctx.save();
    ctx.translate(228, 0);
    ctx.scale(side ? -1 : 1, 1);
    ctx.beginPath();
    ctx.rect(-80, 14, 80, 116);
    ctx.clip();
    ctx.translate(travel - 80, 0);
    block(ctx, ink, -80, 14, 80, 116);
    for (let j = 0; j < 7; j++) {
      const y = 16 + j * 17;
      block(ctx, '#204451', -77, y, 74, 15);
      block(ctx, '#396567', -77, y, 74, 3);
      block(ctx, ink, j % 2 ? -56 : -32, y, 2, 16);
    }
    for (const x of [-72, -10]) {
      block(ctx, '#112234', x, 15, 7, 115);
      block(ctx, '#65c7a6', x + 2, 15, 2, 115);
    }
    for (const y of [16, 116]) {
      block(ctx, ink, -80, y, 80, 12);
      for (let x = -76; x < 0; x += 16) {
        block(ctx, '#86b66b', x, y + 2, 12, 2);
        block(ctx, '#86b66b', x, y + 4, 2, 6);
        block(ctx, '#86b66b', x + 5, y + 6, 7, 2);
      }
    }
    for (let y = -31; y <= 31; y++) {
      const width = Math.round(Math.sqrt(31 ** 2 - y ** 2));
      block(ctx, ink, -width, 72 + y, width, 1);
      block(ctx, gold, -width + 2, 72 + y, 3, 1);
      const eye = Math.abs(y);
      if (eye < 12) {
        const lid = Math.round(23 - eye * eye / 6);
        block(ctx, light, -lid, 72 + y, lid, 1);
        block(ctx, '#14b798', -11 + Math.floor(eye / 2), 72 + y, 11, 1);
        block(ctx, ink, -5 + Math.floor(eye / 3), 72 + y, 5, 1);
      } else if (eye < 23) block(ctx, gold, -23 + eye, 72 + y, 23 - eye, 1);
    }
    block(ctx, light, -6, 65, 5, 5);
    ctx.restore();
  }
  burst(ctx, 228, 72, progress(t, 1.63, .45), grade === 'clear' ? gold : '#bf91ff');
}

// Every boss gets a full wind-up. A clear breaks the attack at the
// edge of the pier, a partial clips the lead, a failure hits the line.
export function counterattack(ctx, boss, t, grade, finale, spray) {
  const flight = progress(t, 1.14, .38);
  const blocked = grade === 'clear';
  const reach = blocked ? 137 : grade === 'partial' ? 116 : 94;
  const color = { fenrir: '#9adfff', hydra: '#c0f448', cthulhu: '#d38eff', kraken: '#5fe8ed' }[boss];
  if (blocked && finale) burst(ctx, reach, 86, progress(t, 1.49, .34), color);
  if (!flight || flight === 1) return;
  for (let i = 0; i < 3; i++) {
    const u = progress(flight, .085 * i, 1 - .085 * i);
    if (!u) continue;
    const x = 199 + (reach - 199) * u;
    const y = 56 + i * 14 + 14 * u - 11 * arc(u);
    const tail = Math.round(arc(u) * 21);
    if (boss === 'kraken') {
      // A breaking wave races across the surface toward the pier.
      const h = Math.round((48 - i * 9) * arc(u) + 14 * u);
      ctx.drawImage(spray, Math.round(x - 16 + i * 10), 130 - h, 56, h);
    } else if (boss === 'fenrir') {
      // Three ice shards with bright leading edges.
      for (let j = -3; j <= 3; j++) {
        const inset = Math.abs(j) * 3;
        block(ctx, ink, x + inset, y + j, 15 + tail - inset, 1);
        if (Math.abs(j) < 3) block(ctx, j < 0 ? light : color, x + inset + 3, y + j, 9 + tail - inset, 1);
      }
    } else {
      const spin = boss === 'cthulhu' ? Math.sin(u * 9 + i * 2) * 9 : 0;
      const cy = y + spin;
      block(ctx, color, x + 5, cy - 1, tail, 2);
      block(ctx, ink, x - 1, cy - 4, 12, 9);
      block(ctx, color, x, cy - 3, 10, 7);
      block(ctx, color, x + 2, cy - 5, 6, 11);
      block(ctx, light, x + 2, cy - 2, 4, 3);
    }
  }
}

// A wave of burning cuts travels up the Hydra's necks. A partial
// leaves one fire burning. On a miss the sparks die in the marsh.
export function cauterize(ctx, x, y, t, grade) {
  for (let i = 0; i < 3; i++) {
    const u = progress(t, 1.23 + .11 * i, .36);
    const stays = grade === 'clear' || (grade === 'partial' && i === 0);
    const flame = stays ? ease(u) : arc(u);
    if (!flame) continue;
    const base = Math.min(129, y + 77 - i * 17);
    for (let j = -6; j <= 6; j++) {
      const dx = x + 55 + i * 18 + j * 3;
      const h = Math.round(flame * (8 + (6 - Math.abs(j)) * 3 + 6 * Math.sin(j * 23 + t * 24)));
      block(ctx, ember, dx, base - h, 4, h);
      block(ctx, gold, dx, base - Math.round(h * .7), 3, Math.round(h * .7));
      block(ctx, light, dx, base - Math.round(h * .3), 3, Math.round(h * .3));
    }
  }
}

// A stepped shield catches the charge at the front of the formation.
export function guard(ctx, x, y, t, grade) {
  const raised = ease(progress(t, 1.03, .31));
  if (!raised) return;
  const hit = progress(t, 1.44, .48);
  const missing = grade === 'failed' ? ease(hit) : grade === 'partial' ? .51 * ease(hit) : 0;
  const edge = missing ? gold : '#6cf3ed';
  for (let i = -18; i <= 18; i++) {
    if (Math.abs(i) > 18 * raised || (i + 18) / 36 < missing || missing === 1) continue;
    const dx = x - i * i / 16, dy = y + i * 2;
    block(ctx, ink, dx - 4, dy, 9, 2);
    block(ctx, edge, dx - 3, dy, 7, 2);
    block(ctx, light, dx, dy, 2, 2);
  }
  burst(ctx, x, y, hit, edge);
}
