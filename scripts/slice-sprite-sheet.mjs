// Split a generated 2x2 sprite sheet into art/sprites sources, in reading order.
// Usage: node scripts/slice-sprite-sheet.mjs sheet.jpg top-left-id top-right-id bottom-left-id bottom-right-id
// Use "-" to skip a quadrant. Run scripts/build-draft-sprites.mjs afterwards.
import { execFileSync } from 'node:child_process';

const [sheet, ...ids] = process.argv.slice(2);
if (!sheet || ids.length !== 4) throw new Error('Pass a sheet and four character IDs');
const outDir = new URL('../art/sprites/', import.meta.url).pathname;
const [width, height] = execFileSync('magick', ['identify', '-format', '%w %h', sheet], { encoding: 'utf8' }).trim().split(' ').map(Number);
const cellW = Math.floor(width / 2);
const cellH = Math.floor(height / 2);

ids.forEach((id, index) => {
  if (id === '-') return;
  const x = (index % 2) * cellW;
  const y = Math.floor(index / 2) * cellH;
  const crop = [sheet, '-crop', `${cellW}x${cellH}+${x}+${y}`, '+repage'];
  const backdrop = execFileSync('magick', [...crop, '-format', '%[pixel:p{6,6}]', 'info:'], { encoding: 'utf8' }).trim();
  // Paint a border in the backdrop color so a neighbor's wingtip or flame cannot leak into this sprite.
  const edge = Math.round(cellW * 0.035);
  // Upscale with nearest-neighbor so the builder sees the same blocky pixels as a full-size source.
  execFileSync('magick', [...crop, '-fill', backdrop,
    '-draw', `rectangle 0,0 ${cellW},${edge}`, '-draw', `rectangle 0,${cellH - edge} ${cellW},${cellH}`,
    '-draw', `rectangle 0,0 ${edge},${cellH}`, '-draw', `rectangle ${cellW - edge},0 ${cellW},${cellH}`,
    '-filter', 'point', '-resize', '1024x1024', '-quality', '95', `${outDir}${id}.jpg`]);
  console.log(`wrote art/sprites/${id}.jpg`);
});
