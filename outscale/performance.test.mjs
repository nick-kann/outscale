import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { catalog, editions, tiers } from './gauntlet/rules.js';
import { variant, bossWidth, portraitWidths, scoutWidth, portraitSet } from './images.js';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const json = path => JSON.parse(read(path));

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
    const source = read(url);
    const refs = key.endsWith('.html')
      ? /(?:href="|src="|import\(')(\.[^"']+\.(?:css|js)(?:\?[^"']+)?)["']/g
      : /(?:from |import\()'(\.[^']+\.js(?:\?[^']+)?)'/g;
    for (const [, path] of source.matchAll(refs)) visit(new URL(path, url));
  }
  for (const file of ['../index.html', 'gauntlet/index.html']) visit(new URL(file, import.meta.url));
  assert.ok([...keys.keys()].some(path => path.endsWith('/relics/solve.js')));
  assert.ok([...keys.keys()].some(path => path.endsWith('/gauntlet/ui.js')));
});
