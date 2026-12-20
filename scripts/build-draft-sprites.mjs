import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const sourceDir = new URL('../art/sprites/', import.meta.url).pathname;
const outFile = new URL('../src/playback/draft-sprite-bitmaps.js', import.meta.url).pathname;
const work = mkdtempSync(join(tmpdir(), 'draft-sprites-'));
const tall = { 'absolute-batman': 118 };
// Sue's suit overlaps the blue key range. The flood fill already isolates the backdrop.
const floodFillOnly = new Set(['344-invisible-woman']);
// Sprites with background showing through enclosed gaps (chains, loops) and no cobalt in the costume.
const keyAll = new Set(['165-catwoman', '414-loki', '680-ultron', '280-ghost-rider', '314-hawkeye-ii', '240-elongated-man', '699-vixen', 'miles-morales', '517-phoenix',
  '527-professor-x', '261-firestorm', '333-human-torch', '630-star-lord', '251-falcon', '635-steel', '315-hawkgirl', '275-gamora',
  '714-winter-soldier', '234-drax-the-destroyer', '481-namor', '99-black-cat', '31-ant-man-ii', '97-black-canary', '549-red-robin',
  '536-quicksilver', '586-shadowcat', '530-punisher', '238-elektra', '361-jessica-jones']);

const ids = execFileSync('ls', [sourceDir], { encoding: 'utf8' })
  .trim().split('\n').filter(name => name.endsWith('.jpg')).map(name => name.slice(0, -4)).sort();

function prepare(id) {
  const input = join(sourceDir, `${id}.jpg`);
  const png = join(work, `${id}.png`);
  const size = execFileSync('magick', ['identify', '-format', '%w %h', input], { encoding: 'utf8' }).trim().split(' ').map(Number);
  const [width, height] = size;
  const heightTarget = tall[id] ?? 78;
  execFileSync('magick', [
    input, '-alpha', 'set', '-fuzz', '11%', '-fill', 'none',
    '-draw', `alpha 0,0 floodfill`,
    '-draw', `alpha ${width - 1},0 floodfill`,
    '-draw', `alpha 0,${height - 1} floodfill`,
    '-draw', `alpha ${width - 1},${height - 1} floodfill`,
    '-trim', '+repage', '-filter', 'point', '-resize', `x${heightTarget}`,
    `PNG32:${png}`,
  ]);
  const trimmed = execFileSync('magick', ['identify', '-format', '%w %h', png], { encoding: 'utf8' }).trim().split(' ').map(Number);
  const raw = execFileSync('magick', [png, 'rgba:-'], { maxBuffer: 8_000_000 });
  const corner = execFileSync('magick', [input, '-format', '%[fx:int(255*p{4,4}.r)] %[fx:int(255*p{4,4}.g)] %[fx:int(255*p{4,4}.b)]', 'info:'], { encoding: 'utf8' });
  const [r, g, b] = corner.trim().split(' ').map(Number);
  return { w: trimmed[0], h: trimmed[1], raw, green: g > 120 && g > r + 60 && g > b + 60 };
}

function closeToBackdrop(r, g, b) {
  return r < 30 && g > 48 && g < 112 && b > 145 && b < 205 && b > r + 50;
}

// Characters in blue costumes are generated on green so the cutout keeps their suit.
function closeToGreen(r, g, b) {
  return g > 110 && g > r + 50 && g > b + 50;
}

function pack(id) {
  const { w, h, raw, green } = prepare(id);
  const nearBackdrop = green ? closeToGreen : closeToBackdrop;
  const pixels = new Uint8Array(w * h * 4);
  pixels.set(raw);
  const clear = (x, y) => {
    const i = (y * w + x) * 4;
    pixels[i + 3] = 0;
  };
  const cleanupPasses = floodFillOnly.has(id) ? 0 : 2;
  for (let pass = 0; pass < cleanupPasses; pass++) {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        if (pixels[i + 3] < 128) continue;
        if (!nearBackdrop(pixels[i], pixels[i + 1], pixels[i + 2])) continue;
        const edge = x === 0 || y === 0 || x === w - 1 || y === h - 1
          || pixels[((y * w + x - 1) * 4) + 3] < 128
          || pixels[((y * w + x + 1) * 4) + 3] < 128
          || pixels[(((y - 1) * w + x) * 4) + 3] < 128
          || pixels[(((y + 1) * w + x) * 4) + 3] < 128;
        if (edge || green || keyAll.has(id)) clear(x, y);
      }
    }
  }
  const opaque = (x, y) => pixels[(y * w + x) * 4 + 3] >= 128;
  let low = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) if (opaque(x, y)) low = y;
  }
  const feet = [];
  for (let y = low; y >= Math.max(0, low - 2); y--) {
    for (let x = 0; x < w; x++) if (opaque(x, y)) feet.push(x);
  }
  const ax = feet.length ? Math.round(feet.reduce((sum, x) => sum + x, 0) / feet.length) : Math.floor(w / 2);
  const palette = new Map();
  const runs = [];
  for (let y = 0; y < h; y++) {
    let x = 0;
    while (x < w) {
      if (!opaque(x, y)) { x++; continue; }
      const i = (y * w + x) * 4;
      const color = `#${[pixels[i], pixels[i + 1], pixels[i + 2]].map(channel => channel.toString(16).padStart(2, '0')).join('')}`;
      let length = 1;
      while (x + length < w && opaque(x + length, y)) {
        const j = (y * w + x + length) * 4;
        const next = `#${[pixels[j], pixels[j + 1], pixels[j + 2]].map(channel => channel.toString(16).padStart(2, '0')).join('')}`;
        if (next !== color) break;
        length++;
      }
      if (!palette.has(color)) palette.set(color, palette.size);
      runs.push([y, x, palette.get(color), length]);
      x += length;
    }
  }
  return [ax, low + 1, [...palette.keys()].join(','), runs.map(run => run.join(',')).join(';')];
}

const entries = ids.map(id => {
  const packed = pack(id);
  process.stdout.write(`${id} ${packed[3].split(';').length}\n`);
  return `  ${JSON.stringify(id)}: ${JSON.stringify(packed)}`;
});

writeFileSync(outFile, `// Generated from art/sprites. Each value is [footX, footY, palette, runs].\nexport const draftBitmaps = {\n${entries.join(',\n')}\n};\n`);
console.log(`wrote ${ids.length} sprites`);
