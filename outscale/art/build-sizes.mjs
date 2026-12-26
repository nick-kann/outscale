// Run from any directory with ImageMagick 7. Only resize shipping art, never studies.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { bossWidth, portraitWidths, scoutWidth, variant } from '../images.js';
import { editions, tiers, version } from '../gauntlet/rules.js';

const root = new URL('../', import.meta.url);
const { version: proposal, ...groups } = JSON.parse(readFileSync(new URL(editions.get(version).roster, root)));
const cards = Object.values(groups).flat();
const portraits = cards.map(c => c.portrait);
const scouts = cards.filter(c => tiers.slice(0, 3).flat().includes(c.id)).map(c => c.portrait);
const bosses = tiers.slice(3).flat().map(id => 'art/generated/' + id + '.webp');

for (const [width, sources] of [...portraitWidths.map(w => [w, portraits]), [scoutWidth, scouts], [bossWidth, bosses]]) {
  mkdirSync(new URL('sizes/' + width + '/', import.meta.url), { recursive: true });
  for (const path of sources) {
    const source = fileURLToPath(new URL(path, root));
    const target = variant(source, width);
    if (source === target) throw Error('Expected generated artwork for ' + path);
    execFileSync('magick', [source, '-resize', width + 'x', '-quality', '93', '-define', 'webp:method=6', target]);
  }
}
console.log('Built responsive WebPs for', proposal, portraits.length, 'recruits and', bosses.length, 'bosses');
