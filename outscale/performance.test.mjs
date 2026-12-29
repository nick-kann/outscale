import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { catalog, editions, tiers } from './gauntlet/rules.js';
import { variant, bossWidth, portraitWidths, scoutWidth, portraitSet } from './images.js';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const json = path => JSON.parse(read(path));

test('Homepage banners stay under 200 KB of AVIF art with WebP fallbacks', () => {
  const home = new URL('../index.html', import.meta.url);
  const { version, ...groups } = json('roster-v8.json');
  const portraits = new Map(Object.values(groups).flat().map(c => [c.id, c.portrait]));
  const pictures = [...read(home).matchAll(/<picture>([\s\S]*?)<\/picture>/g)];
  assert.equal(pictures.length, 6);
  let desktop = 0, mobile = 0;
  for (const [, picture] of pictures) {
    const sources = [...picture.matchAll(/<source type="image\/avif"[^>]*srcset="([^"]+)"/g)];
    const sizes = sources.map(([, path]) => {
      const data = readFileSync(new URL(path, home));
      assert.equal(data.toString('ascii', 4, 12), 'ftypavif', path);
      return data.length;
    });
    assert.ok(sizes.length > 0);
    mobile += sizes[0];
    desktop += sizes.at(-1);
    const fallback = picture.match(/<img [^>]*src="([^"]+\.webp)"/)[1];
    const id = sources.at(-1)[1].split('/').pop().replace('.avif', '');
    if (id !== 'cthulhu') assert.equal(fallback, variant('./outscale/' + portraits.get(id), 384));
    const webp = readFileSync(new URL(fallback, home));
    assert.equal(webp.toString('ascii', 8, 12), 'WEBP');
    assert.ok(sizes.every(size => size < webp.length), fallback);
  }
  assert.ok(mobile < desktop && desktop < 200_000, JSON.stringify({ mobile, desktop }));
});

test('The homepage uses one lossless sheet with a tile for each recruit', () => {
  const { version, ...groups } = json('roster-v8.json');
  const sheet = readFileSync(new URL('brand/sprites.webp', import.meta.url));
  assert.equal(sheet.toString('ascii', 8, 16), 'WEBPVP8L');
  // VP8L stores each dimension minus one in a 14-bit field after the signature.
  const dimensions = sheet.readUInt32LE(21);
  const width = (dimensions & 0x3fff) + 1;
  const height = ((dimensions >> 14) & 0x3fff) + 1;
  assert.deepEqual([width / 68, height / 76], [10, 9]);
  assert.equal(Object.values(groups).flat().length, 10 * 9);
  assert.match(read('brand/home.css'), /url\("sprites\.webp"\)/);
  assert.doesNotMatch(read('brand/float.js'), /roster-v8\.json|art\/sprites\//);
});

test('Each Team Draft print covers its opening, every middle mission and the finale', () => {
  for (const { id, middles } of json('balance/tides-encounters.json')) {
    const print = readFileSync(new URL('brand/phases-' + id + '.webp', import.meta.url));
    assert.equal(print.toString('ascii', 8, 16), 'WEBPVP8 ', id);
    const width = print.readUInt16LE(26), height = print.readUInt16LE(28);
    assert.equal(width, (middles.length + 2) * height, id);
    assert.ok(height >= 232, id + ' needs two pixels per CSS pixel at the widest crop');
  }
});

test('Responsive images cover all published recruits and bosses without replacing full art', () => {
  function check(src, width, ratio) {
    const url = variant(src, width);
    assert.notEqual(url, src);
    const data = readFileSync(new URL(url));
    // The build script produces opaque lossy WebP files with a VP8 frame header.
    assert.equal(data.toString('ascii', 8, 16), 'WEBPVP8 ', url);
    assert.equal(data.readUInt16LE(26), width, url);
    assert.equal(data.readUInt16LE(28), Math.round(width * ratio), url);
    assert.ok(data.length < readFileSync(new URL(src)).length, url);
  }
  const scouts = new Set(tiers.slice(0, 3).flat());
  for (const { roster, ratings } of editions.values()) {
    for (const { id, portrait } of catalog(json(roster), json(ratings)).values()) {
      const candidates = portraitSet(portrait);
      assert.ok(candidates.endsWith(portrait + ' 672w'));
      for (const width of portraitWidths) {
        check(portrait, width, 4 / 3);
        assert.ok(candidates.includes(variant(portrait, width) + ' ' + width + 'w'));
      }
      if (scouts.has(id)) check(portrait, scoutWidth, 4 / 3);
    }
  }
  for (const id of tiers.slice(3).flat()) {
    check(new URL('art/generated/' + id + '.webp', import.meta.url).href, bossWidth, id === 'fenrir' ? 1/3 : 941/1672);
  }
});

test('The two games use a single URL for each shared script and stylesheet', () => {
  const seen = new Set(), keys = new Map();
  function visit(url) {
    const key = url.pathname;
    if (keys.has(key)) assert.equal(url.href, keys.get(key), 'duplicate cache key for ' + key);
    keys.set(key, url.href);
    if (seen.has(key)) return;
    seen.add(key);
    // The Pages build serves both HTML entries at the site root.
    const source = read(key.endsWith('.html') ? new URL(key.split('/').pop(), import.meta.url) : url);
    const refs = key.endsWith('.html')
      ? /(?:href="|src="|import\(')(\.[^"']+\.(?:css|js)(?:\?[^"']+)?)["']/g
      : /(?:from |import\()'(\.[^']+\.js(?:\?[^']+)?)'/g;
    for (const [, path] of source.matchAll(refs)) visit(new URL(path, url));
  }
  for (const file of ['../team-draft.html', '../gauntlet.html']) visit(new URL(file, import.meta.url));
  assert.ok([...keys.keys()].some(path => path.endsWith('/relics/solve.js')));
  assert.ok([...keys.keys()].some(path => path.endsWith('/gauntlet/ui.js')));
});
