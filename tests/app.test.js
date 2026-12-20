// Minimal DOM harness: exercises the real application event handlers and storage.
// This is not a substitute for visual/browser QA.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dailyMatchups, winningSide, STORAGE_KEY } from '../src/shared/game.js';

class Element {
  constructor(document, tag = 'div', attributes = '', owner = null) {
    this.document = document;
    this.tagName = tag.toUpperCase();
    this.owner = owner;
    this.attributes = Object.fromEntries([...attributes.matchAll(/([\w-]+)="([^"]*)"/g)].map(match => [match[1], match[2]]));
    this.id = this.attributes.id || '';
    this.dataset = { pick: this.attributes['data-pick'] };
    this.hidden = false;
    this.open = false;
    this.handlers = {};
    this.classList = { add() {}, remove() {} };
    this.textContent = '';
    this.html = '';
  }
  set innerHTML(value) {
    this.html = value;
    this.document.nodes = this.document.nodes.filter(node => node.owner !== this);
    this.document.parse(value, this);
  }
  get innerHTML() { return this.html; }
  addEventListener(type, handler) { (this.handlers[type] ??= []).push(handler); }
  dispatch(type, target = this, extra = {}) { for (const handler of this.handlers[type] || []) handler({ target, ...extra }); }
  matches(selector) {
    if (selector.startsWith('#')) return this.id === selector.slice(1);
    if (selector.startsWith('.')) return (this.attributes.class || '').split(' ').includes(selector.slice(1));
    if (selector.startsWith('[data-pick=')) return this.dataset.pick === selector.match(/"(\d)"/)[1];
    if (selector === '[data-pick]') return this.dataset.pick !== undefined;
    return this.tagName.toLowerCase() === selector;
  }
  closest(selectors) { return selectors.split(',').some(selector => this.matches(selector.trim())) ? this : null; }
  focus() { this.document.activeElement = this; }
  scrollIntoView() {}
  showModal() { this.open = true; }
  close() { this.open = false; }
  setAttribute(key, value) { this.attributes[key] = value; }
  after() {}
  select() { this.selected = true; }
}

class Document {
  constructor() { this.nodes = []; this.handlers = {}; this.hidden = false; }
  parse(html, owner = null) {
    for (const match of html.matchAll(/<([a-z][\w-]*)\b([^>]*)>/gi)) this.nodes.push(new Element(this, match[1], match[2], owner));
  }
  querySelector(selector) { return this.nodes.find(node => node.matches(selector)) || null; }
  querySelectorAll(selector) { return this.nodes.filter(node => node.matches(selector)); }
  addEventListener(type, handler) { (this.handlers[type] ??= []).push(handler); }
  createElement(tag) { const node = new Element(this, tag); this.nodes.push(node); return node; }
  dispatch(type, event) { for (const handler of this.handlers[type] || []) handler(event); }
}

test('application completes ten rounds, prevents repeat guesses, resumes saves, shares and resets at midnight Eastern', async () => {
  const originals = {};
  const originalDate = Date;
  let currentTime = '2026-12-05T18:00:00Z';
  const storage = new Map();
  const timers = [];
  const reveals = [];
  const copied = [];
  let bootCount = 0;
  const setGlobal = (key, value) => {
    if (!(key in originals)) originals[key] = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
  };
  async function boot({ blockedStorage = false, clipboardWorks = true } = {}) {
    const document = new Document();
    document.parse(readFileSync(new URL('../archive/power-matchup.html', import.meta.url), 'utf8'));
    const window = new Element(document);
    setGlobal('document', document);
    setGlobal('window', window);
    setGlobal('Date', class extends originalDate { constructor(...args) { super(...(args.length ? args : [currentTime])); } });
    setGlobal('localStorage', {
      getItem(key) { if (blockedStorage) throw new Error('Storage blocked'); return storage.get(key) ?? null; },
      setItem(key, value) { if (blockedStorage) throw new Error('Storage blocked'); storage.set(key, value); },
    });
    setGlobal('navigator', { clipboard: { async writeText(value) { if (!clipboardWorks) throw new Error('Clipboard blocked'); copied.push(value); } } });
    setGlobal('Image', class {});
    setGlobal('matchMedia', () => ({ matches: true }));
    setGlobal('location', { origin: 'https://example.github.io', pathname: '/outscale/' });
    setGlobal('setInterval', handler => { timers.push(handler); return timers.length; });
    setGlobal('setTimeout', (handler, delay) => {
      if (delay < 2000) reveals.push(handler);
      return reveals.length;
    });
    setGlobal('clearTimeout', () => {});
    await import(`../archive/power-matchup.js?test=${bootCount++}`);
    return { document, window, $: selector => document.querySelector(selector) };
  }
  try {
    let app = await boot();
    const winners = dailyMatchups('2026-12-05').map(winningSide);
    const pick = side => app.$('#arena').dispatch('click', app.$(`[data-pick="${side}"]`));
    const next = () => app.$('#feedback').dispatch('click', app.$('#next-button'));
    assert.match(app.$('#round-label').innerHTML, /01/);
    assert.equal(app.$('#score').textContent, 0);
    assert.doesNotMatch(app.$('#arena').innerHTML, /character-version|POWER TIER/);
    pick(winners[0]);
    assert.match(app.$('#feedback').innerHTML, /Pick locked/);
    assert.equal(app.$('#score').textContent, 0);
    assert.doesNotMatch(app.$('#arena').innerHTML, /character-version|POWER TIER/);
    assert.equal(JSON.parse(storage.get(STORAGE_KEY)).days['2026-12-05'].answers.length, 1);
    // The keyboard guard ignores a second answer while the tier reveal is open.
    app.document.dispatch('keydown', { key: '2', target: app.$('#game'), preventDefault() {} });
    assert.equal(JSON.parse(storage.get(STORAGE_KEY)).days['2026-12-05'].answers.length, 1);
    app = await boot();
    assert.match(app.$('#feedback').innerHTML, /You called it/);
    assert.equal(app.$('#score').textContent, 1);
    next();
    assert.match(app.$('#round-label').innerHTML, /02/);
    for (let i = 1; i < 10; i++) {
      // Mix correct and incorrect guesses so both reveal paths execute.
      pick(i % 2 ? 1 - winners[i] : winners[i]);
      reveals.pop()();
      assert.match(app.$('#feedback').innerHTML, i % 2 ? /Not this time/ : /You called it/);
      next();
    }
    assert.equal(app.$('#score').textContent, 5);
    assert.equal(app.$('#completion').hidden, false);
    assert.equal(app.$('#arena').hidden, true);
    assert.match(app.$('#completion').innerHTML, /Review today’s matchups/);
    app.$('#completion').dispatch('click', app.$('#share-button'));
    await Promise.resolve();
    assert.match(copied[0], /5\/10/);
    assert.ok(copied[0].endsWith('https://example.github.io/outscale/'));
    app = await boot({ clipboardWorks: false });
    assert.equal(app.$('#completion').hidden, false);
    app.$('#completion').dispatch('click', app.$('#share-button'));
    await Promise.resolve();
    assert.equal(app.$('#manual-share').selected, true);
    app.$('#stats-button').dispatch('click');
    assert.equal(app.$('#info-dialog').open, true);
    assert.match(app.$('#dialog-content').innerHTML, /5.0/);
    app.$('.dialog-close').dispatch('click');
    assert.equal(app.$('#info-dialog').open, false);
    // The timer starts a new issue in an already-open tab, preserving history.
    currentTime = '2026-12-06T04:59:59Z';
    timers.at(-1)();
    assert.equal(app.$('#arena').hidden, true);
    currentTime = '2026-12-06T05:00:00Z';
    timers.at(-1)();
    assert.equal(app.$('#arena').hidden, false);
    assert.match(app.$('#round-label').innerHTML, /01/);
    assert.equal(app.$('#score').textContent, 0);
    assert.equal(app.$('#countdown').textContent, '24:00:00');
    assert.equal(JSON.parse(storage.get(STORAGE_KEY)).days['2026-12-05'].answers.length, 10);
    app = await boot({ blockedStorage: true });
    pick(0);
    reveals.pop()();
    assert.ok(app.$('#next-button'));
    assert.match(app.$('#toast').textContent, /storage is unavailable/);
    // Existing players keep their original issue rather than having answers
    // silently rescored against the larger roster.
    currentTime = '2026-12-05T18:00:00Z';
    const legacyWinners = dailyMatchups('2026-12-05', '1').map(winningSide);
    storage.set(STORAGE_KEY, JSON.stringify({ version: '1', days: {
      '2026-12-05': { answers: legacyWinners.slice(0, 2), seen: false },
    } }));
    app = await boot();
    assert.equal(app.$('#score').textContent, 2);
    assert.match(app.$('#feedback').innerHTML, /You called it/);
    next();
    pick(legacyWinners[2]);
    reveals.pop()();
    assert.equal(app.$('#score').textContent, 3);
    assert.equal(JSON.parse(storage.get(STORAGE_KEY)).days['2026-12-05'].rosterVersion, '1');
  } finally {
    for (const [key, descriptor] of Object.entries(originals)) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }
});
