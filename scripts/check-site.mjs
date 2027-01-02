// Check the staged Pages artifact, including files reachable only by direct URL.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, posix } from 'node:path';

const site = process.argv[2];
const files = readdirSync(site, { recursive: true });
const allowed = new Set(['index.html', 'team-draft.html', 'gauntlet.html', '404.html',
  '_redirects', 'favicon.ico', 'robots.txt', 'sitemap.xml', 'outscale', 'src', 'pantheon', 'prototypes']);
for (const name of readdirSync(site)) assert.ok(allowed.has(name), 'Unexpected public path ' + name);

const seen = new Set();
function visit(file) {
  if (seen.has(file)) return;
  seen.add(file);
  const body = readFileSync(join(site, file), 'utf8');
  for (const [, ref] of body.matchAll(/(?:from\s+|import\(\s*|href=|src=)['"](\.{1,2}\/[^'"?]+\.(?:js|css))(?:\?[^'"]*)?['"]/g)) {
    visit(posix.join(posix.dirname(file), ref));
  }
}
for (const entry of ['index.html','team-draft.html','gauntlet.html','outscale/draft-preview/index.html','outscale/refined/index.html']) visit(entry);
for (const file of files.filter(path => path.startsWith('src/'))) {
  if (!['src/shared', 'src/gauntlet'].includes(file)) assert.ok(seen.has(file), 'Unreferenced source ' + file);
}
for (const file of ['outscale/refined/bit.woff', 'outscale/refined/book.woff', 'outscale/refined/motion-v4.webp',
  'outscale/draft-preview/fenrir.webp', 'outscale/draft-preview/Jersey10-Regular.ttf',
  'outscale/pantheon/motion/preview/art/motion.json', 'pantheon/index.html', 'outscale/balance/relics-v5.json',
  'outscale/balance/relics-v6.json', 'outscale/estimates/relics-6.json', 'outscale/gauntlet/legends-2.json']) {
  assert.ok(existsSync(join(site, file)), file);
}
console.log('Verified the public game entries and their dependencies.');
