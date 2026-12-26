import { budget } from '../harbor.js?v=relics-5';

// The frozen shops all have a best of at least 38 and a strict win for each
// opening within 1.5. Empty phases cap at 30. Keep the entire relevant tail.
export function enumerate({ cards, upgrades, catalog }, offers = catalog.map((_, item) => ({ item, price: 1 })), threePhase) {
  const options = [];
  const rows = [[], [], []];
  const masks = [0, 0, 0];
  const cache = rows.map(() => new Map());
  function group(slot) {
    const memo = cache[slot], key = masks[slot];
    if (memo.has(key)) return memo.get(key);
    const row = rows[slot];
    function points(phase, wearer, replacement, fleece) {
      const fits = row.map(i => (i === wearer ? replacement : cards[i]).fits[phase]).sort((a, b) => b - a);
      return Math.min(150, fits.reduce((sum, fit, rank) => sum + Math.round(fit / (fleece && rank === 1 ? 16 : 4 * 8 ** rank)), 0));
    }
    function entry(item, wearer, replacement) {
      const fleece = catalog[item]?.id === 'fleece';
      const a = points(slot ? slot + 1 : 0, wearer, replacement, fleece);
      const b = slot ? a : points(1, wearer, replacement, fleece);
      return { a, b, item, wearer };
    }
    const plain = entry();
    const changes = [];
    offers.forEach(({ item: j, price }) => {
      if (catalog[j].allows(slot, row.length)) {
        for (const i of row) changes.push({ ...entry(j, i, upgrades[j][i]), price });
      }
    });
    const result = { plain, changes };
    memo.set(key, result);
    return result;
  }
  function record(first, middle, last, change, left, mask) {
    const opening = Math.max(first.a, first.b);
    const total = opening + middle.a + last.a;
    if (change && change.price > left) return;
    // The results screen ranks all three-phase assignments, including the
    // scores below the cutoff used by the calendar audit.
    if (threePhase) threePhase[total]++;
    if (total < 365) return;
    options.push({ total, a: first.a + middle.a + last.a, b: first.b + middle.a + last.a,
      green: Math.min(opening, middle.a, last.a) >= 120, mask, left, masks: masks.slice(),
      item: change?.item, wearer: change?.wearer });
  }
  function visit(start, left, mask) {
    for (let i = start; i < cards.length; i++) {
      const spare = left - cards[i].price;
      if (spare < 0) continue;
      const bit = 1 << i;
      for (let slot = 0; slot < 3; slot++) {
        rows[slot].push(i);
        masks[slot] |= bit;
        if (masks.every(Boolean)) {
          const f = group(0), m = group(1), l = group(2);
          record(f.plain, m.plain, l.plain, null, spare, mask | bit);
          if (spare) {
            for (const x of f.changes) record(x, m.plain, l.plain, x, spare, mask | bit);
            for (const x of m.changes) record(f.plain, x, l.plain, x, spare, mask | bit);
            for (const x of l.changes) record(f.plain, m.plain, x, x, spare, mask | bit);
          }
        }
        if (spare >= 2) visit(i + 1, spare, mask | bit);
        masks[slot] ^= bit;
        rows[slot].pop();
      }
    }
  }
  visit(0, budget, 0);
  return options;
}

export function solve(options, offers) {
  const prices = new Map(offers.map(o => [o.item, o.price]));
  const valid = options.filter(x => x.item === undefined || x.left >= (prices.get(x.item) ?? Infinity));
  const best = Math.max(...valid.map(x => x.total));
  const strict = [0, 0];
  let ties = 0, near = 0, winner, required = -1;
  const teams = new Set(), plain = new Set();
  for (const x of valid) {
    if (x.a !== x.b) {
      const route = Number(x.b > x.a);
      strict[route] = Math.max(strict[route], x.total);
    }
    if (x.total === best) {
      ties++;
      if (!winner || x.green) winner = x;
    }
    if (x.green && x.total >= best - 13) required &= x.mask;
    if (x.total < best - 10) continue;
    near++;
    if (!x.green) continue;
    teams.add(x.mask);
    if (x.item === undefined) plain.add(x.mask);
  }
  const gap = best - Math.min(...strict);
  const pass = best >= 380 && winner.green && gap <= 15 && ties <= 3 && near <= 10 && !required;
  return { best, winner, gap, ties, near, required, teams, plain, pass };
}

// Offer up to two relics. Each must open up a different competitive roster
// from the unequipped control, and the original screen must still pass.
export function selectOffers(options, prices = [2, 2, 2, 2]) {
  const base = solve(options, []);
  const items = prices.map((price, item) => ({ item, price }));
  let selected = [], count = 0;
  function consider(offers) {
    const result = solve(options, offers);
    if (!result.pass || !result.plain.size) return;
    const newTeams = new Set();
    const useful = new Set();
    for (const x of options) {
      if (x.green && x.total >= result.best - 10 && !base.teams.has(x.mask)
        && offers.some(o => o.item === x.item && x.left >= o.price)) {
        newTeams.add(x.mask);
        useful.add(x.item);
      }
    }
    if (useful.size !== offers.length) return;
    if (newTeams.size > count || (newTeams.size === count && offers.length > selected.length)) {
      selected = offers;
      count = newTeams.size;
    }
  }
  for (const item of items) {
    consider([item]);
    for (const other of items.slice(item.item + 1)) consider([item, other]);
  }
  return selected;
}
