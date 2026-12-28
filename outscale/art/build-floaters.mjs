// Regenerate the homepage sheet with ImageMagick 7 after changing playback sprites.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const cwd = new URL('../', import.meta.url);
const { version, ...groups } = JSON.parse(readFileSync(new URL('roster-v8.json', cwd)));
const files = Object.values(groups).flat().map(card => 'art/sprites/' + card.id + '.png');
if (files.length !== 90) throw Error('Update the 10 × 9 grid in float.js and home.css for this roster.');

// Two transparent pixels around each tile keep neighbors out when scaled and tilted.
execFileSync('magick', ['montage', '-background', 'none', '-tile', '10x9', '-geometry', '+2+2',
  ...files, '-define', 'webp:lossless=true', '-quality', '100', '-define', 'webp:method=6',
  'brand/sprites.webp'], { cwd });
