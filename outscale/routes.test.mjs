import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { gameTheme } from './brand/theme.js';

test('The daily games can switch layouts without passing challenge or save data across modes', () => {
  const home = 'https://playoutscale.com/';
  const links = [{ href: './' }, { href: './gauntlet' }];
  const page = {
    URL: home + 'team-draft?ui=classic&v=relics-5&day=2026-12-29&team=0a-b-c',
    body: { dataset: {} }, querySelectorAll: () => links,
  };
  const classic = gameTheme(page);
  assert.equal(classic.layout, 'classic');
  assert.equal(classic.useAstrolabe, false);
  assert.deepEqual(links.map(link => link.href), [home + '?ui=classic', home + 'gauntlet?ui=classic']);
  assert.equal(classic.gameLink('./gauntlet?v=reserve-1'), home + 'gauntlet?v=reserve-1&ui=classic');
  page.body.dataset.draftUi = 'classic';
  page.URL = home + 'team-draft?ui=astrolabe';
  assert.equal(gameTheme(page).layout, 'astrolabe');
  assert.equal(gameTheme(page).useAstrolabe, true);
  assert.equal(gameTheme(page).gameLink('./gauntlet'), home + 'gauntlet?ui=astrolabe');
  page.URL = home + 'gauntlet?ui=revised&run=example';
  const revised = gameTheme(page);
  assert.equal(revised.layout, 'revised');
  assert.equal(revised.useAstrolabe, true);
  assert.equal(revised.gameLink('./team-draft'), home + 'team-draft?ui=revised');
  page.URL = home + 'team-draft?ui=unknown';
  assert.equal(gameTheme(page).useAstrolabe, false);
  assert.equal(gameTheme(page).gameLink('./team-draft'), './team-draft');
});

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

test('The picker stays at the root and challenge links open Team Draft', () => {
  const root = 'https://example.org/outscale/';
  for (const suffix of ['', '?v=relics-5&day=2026-12-23&team=0a-b-c', '?v=relics-4&day=2026-12-29&team=0a-b-c~ea', '?v=tides-2&day=2026-12-24&team=1n-i-j', '?v=tides-1&day=2026-12-23&team=0a-b-c', '?v=harbor-3&team=0a-b-c']) {
    assert.equal(route('index.html', root + suffix), root + (suffix ? 'team-draft' : '') + suffix);
  }
  const old = '?prototype&v=harbor-2&team=1a-b-c#draft-game';
  const redirect = route('prototypes/outscale/shop.html', root + 'prototypes/outscale/shop.html' + old);
  assert.equal(route('index.html', redirect), root + 'team-draft?v=harbor-2&team=1a-b-c#draft-game');
});

test('The Pantheon Beta link and old practice bookmarks open the shared board after challenge routes', () => {
  const root = 'https://playoutscale.com/';
  const practice = root + 'outscale/pantheon/';
  const flag = '?pantheon=1';
  assert.equal(route('index.html', root + flag), root + 'pantheon/');
  assert.equal(route('outscale/pantheon/index.html', practice + flag), root + 'pantheon/');
  for (const off of ['', '?pantheon', '?pantheon=0', '?other=1']) {
    assert.equal(route('index.html', root + off), root + off);
    assert.equal(route('outscale/pantheon/index.html', practice + off), root);
  }
  for (const [query, target] of [['&og', 'og.html'], ['&day=2026-12-23&v=relics-5', 'team-draft']]) {
    assert.equal(route('index.html', root + flag + query), root + target + flag + query);
  }
  const html = readFileSync(new URL('pantheon/index.html', import.meta.url), 'utf8');
  assert.match(html, /<meta name="robots" content="noindex">/);
  assert.doesNotMatch(html, /practice\.js/);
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

test('Only the picker and the two commercial games are advertised for search and sharing', () => {
  const root = 'https://playoutscale.com/';
  const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
  const pages = [root, root + 'team-draft', root + 'gauntlet'];
  assert.ok(read('robots.txt').includes('Sitemap: ' + root + 'sitemap.xml'));
  assert.deepEqual([...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]), pages);
  for (const url of pages) {
    const html = read(url === root ? '../index.html' : url.slice(root.length) + '.html');
    assert.match(html, /href="\.\/team-draft"/);
    assert.match(html, /href="\.\/gauntlet"/);
    if (url === root) {
      assert.equal(html.match(/<a class="game\b/g).length, 3);
      const beta = html.match(/<a class="game pantheon" href="([^"]+)">([\s\S]*?)<\/a>/);
      assert.match(beta[2], /Pantheon <small>Beta<\/small>[\s\S]*alt="NEW"[\s\S]*Play/);
      const stamp = beta[2].match(/<img [^>]*src="([^"]+)"[^>]*alt="NEW"/)[1];
      assert.match(read('../' + stamp), /<svg\b/);
      assert.equal(new URL(beta[1],root).href, root + '?pantheon=1');
      assert.equal(route('index.html', new URL(beta[1],root).href), root + 'pantheon/');
    } else {
      assert.doesNotMatch(html, /pantheon/i);
    }
    assert.ok(html.includes('<link rel="canonical" href="' + url + '">'));
    assert.ok(html.includes('<meta property="og:url" content="' + url + '">'));
    assert.doesNotMatch(html, /noindex|wordmark-out|assets\/favicon/);
    const image = html.match(/property="og:image" content="([^"]+)"/)[1];
    const icon = html.match(/rel="icon"[^>]+href="([^"]+)"/)[1];
    const touch = html.match(/rel="apple-touch-icon"[^>]+href="([^"]+)"/)[1];
    const mark = html.match(/<img (?:class="brand" )?src="([^"]+)"/)[1];
    const theme = html.match(/href="([^"]*brand\/crest\.css)(?:\?v=\d+)?"/)[1];
    for (const [src, name] of [[mark, 'wordmark.svg'], [theme, 'crest.css'], [icon, 'kraken.png'], [touch, 'touch.png']]) {
      assert.equal(new URL(src, url).href, root + 'outscale/brand/' + name);
    }
    assert.doesNotMatch(html, /studies\//);
    for (const [src, width, height] of [[image, 1200, 630], [icon, 192, 192], [touch, 180, 180]]) {
      const path = new URL(src, url);
      assert.ok(path.href.startsWith(root + 'outscale/brand/'));
      const png = readFileSync(new URL('..' + path.pathname, import.meta.url));
      assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [width, height]);
    }
  }
  for (const path of ['og.html', 'og-gauntlet.html', 'draft.html', 'draft/index.html']) {
    assert.match(read('../' + path), /<meta name="robots" content="noindex">/);
  }
});

test('Crest uses the Wildcard emblem on the header and alternate wrapper', () => {
  const brand = file => readFileSync(new URL('brand/' + file, import.meta.url), 'utf8');
  const logo = brand('wordmark.svg');
  const card = logo.match(/<g id="wildcard">[\s\S]+?(?=<g id="letters")/)[0];
  assert.ok(brand('pack.svg').includes(card));
  const ico = readFileSync(new URL('brand/favicon.ico', import.meta.url));
  const sizes = Array.from({ length: ico.readUInt16LE(4) }, (_, i) => ico[6 + i * 16]);
  assert.ok(sizes.includes(16) && sizes.includes(32));
});

test('Gauntlet recruitment and its guide keep the pixel Kraken pack under Crest', () => {
  const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
  assert.match(read('gauntlet/style.css'), /\.guide-packs span, \.booster\s*\{[^}]*url\("\.\.\/art\/harbor\/pack\.png"\)[^}]*image-rendering:pixelated/);
  assert.doesNotMatch(read('brand/crest.css'), /\.booster|\.guide-packs/);
  const pack = readFileSync(new URL('art/harbor/pack.png', import.meta.url));
  assert.deepEqual([pack.readUInt32BE(16), pack.readUInt32BE(20)], [72, 126]);
});
