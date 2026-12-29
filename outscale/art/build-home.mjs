// Homepage banner derivatives. Requires ImageMagick 7 with AVIF support.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { editions, version } from '../gauntlet/rules.js';

const cwd = new URL('./', import.meta.url);
// Decoder-only installs can otherwise put WebP bytes in a file named .avif.
const formats = execFileSync('magick', ['-list', 'format'], { encoding: 'utf8' });
if (!/^\s*AVIF\*?\s+\S+\s+\S*w/m.test(formats)) throw Error('ImageMagick needs an AVIF encoder');
mkdirSync(new URL('sizes/home/', cwd), { recursive: true });

function exportBanner(source, name, width, crop) {
  const args = [source, '-resize', width + 'x'];
  if (crop) args.push('-gravity', 'North', '-crop', crop, '+repage');
  args.push('-strip', '-quality');
  const target = 'sizes/home/' + name;
  execFileSync('magick', [...args, '64', target + '.avif'], { cwd });
  // Regular portraits can reuse the games' 384px WebP fallback.
  if (name === 'cthulhu') {
    execFileSync('magick', [...args, '83', '-define', 'webp:method=6', target + '.webp'], { cwd });
  }
}

const { version: proposal, ...groups } = JSON.parse(readFileSync(new URL('../' + editions.get(version).roster, cwd)));
const portraits = new Map(Object.values(groups).flat().map(card => [card.id, card.portrait]));
for (const id of ['wukong', 'athena', 'zeus', 'hook', 'dracula']) {
  const source = '../' + portraits.get(id);
  exportBanner(source, id, 384);
  // Allow the mobile frame to show the full face and shoulders. Keep the
  // same vertical anchor as the WebP fallback in home.css.
  const top = id === 'zeus' ? 0 : Math.round((512 - 432) * 0.2);
  exportBanner(source, id + '-wide', 384, '384x432+0+' + top);
}

// Keep the top two thirds of the panorama. Moving the center up 81px
// under the banner's 8 degree skew shifts it sideways by 81 * tan(8°).
exportBanner('generated/cthulhu.webp', 'cthulhu', 864, '360x324+11+0');
