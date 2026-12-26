import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

function route(page, href) {
  const html = readFileSync(new URL('../' + page, import.meta.url), 'utf8');
  const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
  let destination = href;
  const location = new URL(href);
  location.replace = target => { destination = new URL(target, href).href; };
  const history = { replaceState: (_, __, target) => location.replace(target) };
  runInNewContext(script, { location, history, URL, URLSearchParams });
  return destination;
}

test('Commercial drafts stay at the root and old prototype links retain the lineup', () => {
  const root = 'https://example.org/outscale/';
  for (const suffix of ['', '?v=relics-5&day=2026-12-23&team=0a-b-c', '?v=relics-4&day=2026-12-29&team=0a-b-c~ea', '?v=tides-2&day=2026-12-24&team=1n-i-j', '?v=tides-1&day=2026-12-23&team=0a-b-c', '?v=harbor-3&team=0a-b-c']) {
    assert.equal(route('index.html', root + suffix), root + suffix);
  }
  const old = '?prototype&v=harbor-2&team=1a-b-c#draft-game';
  const redirect = route('prototypes/outscale/shop.html', root + 'prototypes/outscale/shop.html' + old);
  assert.equal(route('index.html', redirect), root + '?v=harbor-2&team=1a-b-c#draft-game');
});

test('Original game links resolve to the OG page and keep the root flag after refresh', () => {
  const root = 'https://playoutscale.com/';
  for (const query of ['?og', '?map=doomsday', '?day=2027-02-01&v=10&team=a-b-c#draft-game']) {
    const og = route('index.html', root + query);
    assert.equal(og, root + 'og.html' + query);
    const canonical = route('og.html', og);
    assert.equal(canonical, root + (query === '?og' ? query : '?og&' + query.slice(1)));
    assert.equal(route('og.html', route('index.html', canonical)), canonical);
  }
});
