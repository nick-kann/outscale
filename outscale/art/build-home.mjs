// Homepage banner derivatives. Requires ImageMagick 7 with AVIF support.
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const cwd = new URL('./', import.meta.url);
mkdirSync(new URL('sizes/home/', cwd), { recursive: true });

function exportBanner(source, name, width, crop) {
  const args = ['generated/' + source + '.webp', '-resize', width + 'x'];
  if (crop) args.push('-gravity', 'North', '-crop', crop, '+repage');
  args.push('-strip', '-quality');
  const target = 'sizes/home/' + name;
  execFileSync('magick', [...args, '64', target + '.avif'], { cwd });
  // Regular portraits can reuse the games' 384px WebP fallback.
  if (source === 'cthulhu') {
    execFileSync('magick', [...args, '83', '-define', 'webp:method=6', target + '.webp'], { cwd });
  }
}

for (const id of ['wukong', 'athena', 'zeus', 'hook', 'dracula']) {
  const source = 'scene-' + id;
  exportBanner(source, id, 384);
  // Allow the mobile frame to show the full face and shoulders. Keep the
  // same vertical anchor as the WebP fallback in home.css.
  const top = id === 'zeus' ? 0 : Math.round((512 - 432) * 0.2);
  exportBanner(source, id + '-wide', 384, '384x432+0+' + top);
}

// Keep the top two thirds of the panorama. Moving the center up 81px
// under the banner's 8 degree skew shifts it sideways by 81 * tan(8°).
exportBanner('cthulhu', 'cthulhu', 864, '360x324+11+0');
