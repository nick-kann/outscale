// Reproducible offline calendar search. The separate audit replays every
// accepted date with the playtest solver and checks the screen independently.
import { readFileSync, writeFileSync } from 'node:fs';
import { coverReturningRecruits } from './relic-coverage.mjs';
import { orderOffers } from './relic-order.mjs';
import { tidesDraft } from '../harbor-tides.js';
import { createTrial, relicsV2, relicsV4, unlockedRelics } from '../relics/rules.js';

if (!process.argv[2]) throw Error('Pass an output path for the new calendar');
const expanded = process.argv[3] === '--v5';
const triple = expanded || process.argv[3] === '--v4';
const catalog = !triple ? relicsV2 : process.argv[4] ? unlockedRelics(Number(process.argv[4])) : relicsV4;
const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url)));
const roster = read(expanded ? '../roster-v8.json' : '../roster-v6.json'), ratings = read(expanded ? '../ratings-v9.json' : '../ratings-v8.json');
const bosses = read('tides-encounters.json'), calendar = read('tides-v2.json');
const pool = Object.values(roster).filter(Array.isArray).flat().map(c => c.id);
const tiers = [8, 6, 4];
let seed = triple ? 20261227 : 20261226;
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}

// Precompute every fit once, including the Tides price overrides.
const lookup = new Map();
function profiles(entry) {
  const key = entry.boss + entry.middle;
  if (!lookup.has(key)) {
    const cards = [];
    for (let i = 0; i < pool.length; i += 18) {
      const draft = tidesDraft('2026-12-23', [{ ...entry, ids: pool.slice(i, i + 18) }], roster, bosses);
      const game = createTrial(draft, ratings, catalog);
      game.cards.forEach((card, j) => cards.push({
        price: card.price, fits: [card.fits, ...game.upgrades.map(group => group[j].fits)],
      }));
    }
    lookup.set(key, cards);
  }
  return lookup.get(key);
}

const all = profiles(calendar[0]);
const pools = tiers.map((_, t) => all.map((_, i) => i).filter(i => (all[i].price < 4 ? 0 : all[i].price < 6 ? 1 : 2) === t));
const pop = mask => 31 - Math.clz32(mask & -mask);
const makeRows = () => Array.from({ length: 11 }, () => []);
const rows = [makeRows(), makeRows(), makeRows()];
const upper = rows.map(() => new Int32Array(11));
const ranks = [4, 32, 256, 2048, 16384];
const fits = new Int32Array(5);
function points(cards, mask, phase, index, wearer) {
  let n = 0;
  for (let bits = mask; bits; bits &= bits - 1) {
    const i = pop(bits);
    const v = cards[i].fits[i === wearer ? index : 0][phase];
    let j = n++;
    while (j && fits[j - 1] < v) { fits[j] = fits[j - 1]; j--; }
    fits[j] = v;
  }
  let total = 0;
  for (let i = 0; i < n; i++) {
    const d = index === fleece && i === 1 ? 16 : ranks[i];
    total += Math.floor((fits[i] + d / 2) / d);
  }
  return Math.min(150, total);
}
const fleece = 1 + catalog.findIndex(r => r.id === 'fleece');

// Build the affordable phase groups once. Combine by cost and decline any
// branch whose best possible completion falls short of the retained tail.
function groups(cards) {
  for (let s = 0; s < 3; s++) {
    upper[s].fill(0);
    for (const bucket of rows[s]) bucket.length = 0;
  }
  function visit(start, mask, cost, size) {
    for (let i = start; i < 18; i++) {
      const p = cost + cards[i].price;
      if (p > 10) continue;
      const m = mask | (1 << i);
      const a = points(cards, m, 0), b = points(cards, m, 1);
      for (let s = 0; s < 3; s++) {
        const score = s ? points(cards, m, s + 1) : Math.max(a, b);
        rows[s][p].push({ mask: m, score, diff: s ? 0 : a - b, size });
        upper[s][p] = Math.max(upper[s][p], score);
      }
      if (p <= 8) visit(i + 1, m, p, size + 1);
    }
  }
  visit(0, 0, 0, 1);
}
function combine(out, x, y, z, mask, score, diff) {
  // x is the changed phase, y and z are the other two. An empty
  // phase can never reach the minimum retained total of 36.5.
  for (let j = 2; j <= 12 - x; j++) {
    for (let k = 2; k <= 14 - x - j; k++) {
      if (score + upper[y][j] + upper[z][k] < 365) continue;
      for (const m of rows[y][j]) {
        if (m.mask & mask || score + m.score + upper[z][k] < 365) continue;
        for (const f of rows[z][k]) {
          const total = score + m.score + f.score;
          if (total < 365 || f.mask & (mask | m.mask)) continue;
          out.push({ total, mask: mask | m.mask | f.mask, diff: diff + m.diff + f.diff,
            green: Math.min(score, m.score, f.score) >= 120 });
        }
      }
    }
  }
}
function equipped(cards, item) {
  const r = catalog[item], out = [];
  for (let s = 0; s < 3; s++) {
    for (let p = 2; p <= 10 - r.price; p++) {
      for (const g of rows[s][p]) {
        if (!r.allows(s, g.size)) continue;
        for (let bits = g.mask; bits; bits &= bits - 1) {
          const i = pop(bits);
          const a = points(cards, g.mask, s ? s + 1 : 0, item + 1, i);
          const b = s ? a : points(cards, g.mask, 1, item + 1, i);
          combine(out, p + r.price, (s + 1) % 3, (s + 2) % 3, g.mask, Math.max(a, b), a - b);
        }
      }
    }
  }
  return out;
}
function inspect(cards, available) {
  groups(cards);
  const plain = [];
  for (let p = 2; p <= 10; p++) {
    for (const g of rows[0][p]) combine(plain, p, 1, 2, g.mask, g.score, g.diff);
  }
  let base = 0;
  for (const x of plain) base = Math.max(base, x.total);
  if (base < 380) return [];
  const teams = new Set();
  let near = 0;
  for (const x of plain) {
    if (x.total < base - 10) continue;
    // Generation preference only. The final equipped screen still caps
    // assignments at ten, even if a purchase changes the best score.
    if (++near > 12) return [];
    if (x.green) teams.add(x.mask);
  }
  if (!teams.size) return [];
  const viable = [];
  for (const item of available) {
    const options = equipped(cards, item);
    let best = base;
    for (const x of options) best = Math.max(best, x.total);
    if (best > base + 10) continue;
    if (options.some(x => x.green && x.total >= best - 10 && !teams.has(x.mask))) viable.push({ item, options, best });
  }
  const choices = [];
  for (let i = 0; i < viable.length; i++) for (let j = 0; j < i; j++) {
    if (triple) {
      for (let k = 0; k < j; k++) check([viable[i], viable[j], viable[k]]);
    } else check([viable[i], viable[j]]);
  }
  function check(bundle) {
    const best = Math.max(...bundle.map(v => v.best));
    const newSets = bundle.map(() => new Set());
    const winningItems = new Set();
    let near = 0, ties = 0, required = -1, routes = 0, winners = 0, hit = 0;
    for (const [k, group] of [plain, ...bundle.map(v => v.options)].entries()) {
      for (const x of group) {
        if (x.total >= best - 15) routes |= x.diff > 0 ? 1 : x.diff < 0 ? 2 : 0;
        if (x.green && x.total >= best - 13) required &= x.mask;
        if (x.total < best - 10) continue;
        if (++near > 10) return;
        if (x.green && (!k || !teams.has(x.mask))) {
          hit |= 1 << k;
          if (k) newSets[k - 1].add(x.mask);
        }
        if (x.total === best) {
          ties++;
          if (x.green) {
            winners |= x.mask;
            if (k) winningItems.add(bundle[k - 1].item);
          }
        }
      }
    }
    if (ties > 3 || required || !winners || routes !== 3 || !(hit & 1)) return;
    if (!newSets.every((set, i) => [...set].some(mask =>
      newSets.every((other, j) => i === j || !other.has(mask))))) return;
    choices.push({ items: bundle.map(v => v.item), winners, winningItems, equippedWin: winningItems.size > 0 });
  }
  return choices;
}

const history = pool.map(() => []), counts = catalog.map(() => 0), wins = pool.map(() => 0);
const result = [];
let tries = 0, equippedWins = 0;
const missions = [...new Map(calendar.map(e => [e.boss + e.middle, e])).values()];
const used = missions.map(() => 0);
function draw(day) {
  const mandatory = new Set();
  const priorities = pool.map((_, i) => {
    const seen = history[i], last = seen.at(-1) ?? -1, next = calendar.length + (seen[0] ?? 0);
    // A recruit appearing on day zero cannot play the final day.
    if (expanded && day === calendar.length - 2 && next === calendar.length && next - last > 7) mandatory.add(i);
    // A day-six debut must play on the last day, leaving the day
    // before it unavailable for a return that would otherwise be due.
    if (expanded && day === limit - 3 && next === limit + 6 && day - last >= 6) mandatory.add(i);
    if (day - last >= 7 || (day === calendar.length - 1 && next - last > 7)) mandatory.add(i);
    if ((last === day - 1 && seen.length) || next === day + 1 || (day === calendar.length - 2 && next === calendar.length + 6)) return -Infinity;
    if (expanded && day >= limit - 14) {
      // Fit each return into the seven days before its next appearance.
      const gap = next - day > 7 ? 14 : 7;
      return (next - last > gap && next - day <= gap ? .45 : 0) + (day - last) * .04;
    }
    return (next - last > 7 && next - day <= 7 ? 0.5 : 0) + (day - last) * .04 - seen.length * .09;
  });
  const available = catalog.map((_, i) => i).filter(i => !result.at(-1)?.items.includes(i)
    && (day !== calendar.length - 1 || !result[0].items.includes(i)));
  const variants = missions.map((e, i) => i).filter(i => missions[i].boss !== result.at(-1)?.mission.boss
    && (day < calendar.length - 1 || missions[i].boss !== result[0].mission.boss));
  variants.sort((a,b) => used[a] - used[b]);
  let chosen, high = -Infinity;
  // Favor an equipped maximum while running below the 50% target.
  // Break ties with a seeded draw and prefer less frequent offers.
  const target = random() < (equippedWins < day * .5 ? .98 : .25);
  for (let attempt = 0; attempt < (triple ? 2600 : 2500); attempt++) {
    const score = priorities.map((v, i) => v + random() + (mandatory.has(i) ? 2 : 0));
    const ids = pools.flatMap((group, t) => [...group].sort((a,b) => score[b] - score[a]).slice(0, tiers[t]));
    if ([...mandatory].some(i => !ids.includes(i)) || ids.some(i => !Number.isFinite(score[i]))) break;
    // Keep enough slots tomorrow for every recruit due to return.
    if (expanded && pools.some((group, t) => group.filter(i =>
      day - (history[i].at(-1) ?? -1) >= 6 && !ids.includes(i)).length > tiers[t])) continue;
    if (expanded && day >= limit - 7 && pools.some((group, t) => {
      const remaining = group.filter(i => limit + history[i][0] - (ids.includes(i) ? day : history[i].at(-1)) > 7);
      return remaining.length > (limit - day - 1) * tiers[t];
    })) continue;
    const idx = triple ? variants[Math.floor(random() ** 2.2 * variants.length)] : 0;
    const mission = triple ? missions[idx] : calendar[day];
    const profilesToday = profiles(mission);
    tries++;
    for (const choice of inspect(ids.map(i => profilesToday[i]), available)) {
      const value = random() - (triple ? used[idx] * 1.5 : 0) - choice.items.reduce((sum, i) => sum + counts[i], 0) * .35
        + (choice.equippedWin === target ? 5 : 0)
        + ids.filter((id, i) => !wins[id] && (choice.winners & (1 << i))).length * 2;
      if (value > high) { high = value; chosen = { ...choice, ids, mission, idx }; }
    }
    if (chosen && attempt >= (expanded ? 70 : triple ? 410 : 350)) break;
  }
  return chosen;
}
function update(row, day, delta) {
  for (const [i, id] of row.ids.entries()) {
    if (delta === 1) history[id].push(day);
    else history[id].pop();
    if (row.winners & (1 << i)) wins[id] += delta;
  }
  used[row.idx] += delta;
  for (const item of row.items) counts[item] += delta;
  if (row.equippedWin) equippedWins += delta;
}
const limit = calendar.length;
// The first shop has no predecessor. Discard it as a warm-up so its
// unconstrained picks don't force a whole tier on the last day.
let warmed = false;
while (result.length < limit) {
  if (expanded && !warmed && result.length === limit - 14) {
    const keep = result.slice(1);
    while (result.length) update(result.pop(), result.length, -1);
    for (const row of keep) {
      update(row, result.length, 1);
      result.push(row);
    }
    warmed = true;
  }
  const day = result.length;
  const row = draw(day);
  if (row) {
    result.push(row);
    update(row, day, 1);
    if (result.length % (triple ? 12 : 24) === 0) console.error(result.length, tries, equippedWins, counts.join(','), wins.filter(Boolean).length);
  } else {
    if (!day || tries > 4000000) throw Error('Search stalled at ' + day);
    for (let i = 0; i < Math.min(day, expanded && day >= limit - 6 ? 3 : triple ? 1 : 2); i++) update(result.pop(), result.length, -1);
  }
}
// One same-tier change per shop can restore rare winning recruits and
// spread offers across the catalog. Never remove a recruit's last first-year
// win or break a seven-day window, including those crossing the wrap.
function refine(polish = false) {
  const firstYear = pool.map(() => 0), best = counts.map(() => 0);
  const appearances = pool.map(() => 0);
  for (const row of result) for (const i of row.ids) appearances[i]++;
  const byDay = (day, step) => result[(day + step + limit) % limit];
  const winners = row => row.ids.filter((id, i) => row.winners & (1 << i));
  function track(row, day, delta) {
    if (day < 365) for (const id of winners(row)) firstYear[id] += delta;
    for (const i of row.winningItems) best[i] += delta;
  }
  result.forEach((row, day) => track(row, day, 1));
  const target = limit * 3 / catalog.length;
  let equipped = result.filter(row => row.equippedWin).length;
  // Penalize changes that push any one relic or recruit further above its
  // target. Measure frequencies before adding back today's candidate.
  const pressure = (n, goal) => n - goal + Math.sign(n + .5 - goal) * 3;

  for (let day = 0; day < limit; day++) {
    const row = result[day], previous = byDay(day, -1), following = byDay(day, 1);
    const neighbors = new Set([...previous.ids, ...following.ids, ...row.ids]);
    const items = catalog.map((_, i) => i).filter(i => !previous.items.includes(i) && !following.items.includes(i));
    const profilesToday = profiles(row.mission);
    const current = winners(row);
    const keep = day < 365 ? current.filter(id => firstYear[id] === 1) : [];
    let selected = row;
    // Prioritize first-year coverage, then preserve the mix of equipped
    // and plain optima. Favor rare winners and less frequent offers.
    function value(candidate) {
      const winning = winners(candidate);
      if (keep.some(id => !winning.includes(id))) return -Infinity;
      const missing = day < 365 && winning.some(id => !firstYear[id]);
      if (polish) {
        const demand = candidate.items.reduce((v, i) =>
          v + pressure(counts[i] - Number(row.items.includes(i)), target), 0);
        const usage = candidate.ids.reduce((v, i) =>
          v + pressure(appearances[i] - Number(row.ids.includes(i)), limit * 18 / pool.length), 0);
        const reward = [...candidate.winningItems].reduce((v, i) =>
          v + Math.max(-6, 12 - best[i]), 0);
        const goal = Math.abs(equipped - Number(row.equippedWin) + Number(candidate.equippedWin) - limit / 2);
        return Number(missing) * 10000 - demand - .35 * usage + 2 * reward - 25 * goal;
      }
      const frequency = candidate.items.reduce((v, i) => v + counts[i] - Number(row.items.includes(i)), 0);
      const rare = [...candidate.winningItems].reduce((v, i) => v + Math.max(-10, 15 - best[i]), 0);
      return Number(missing) * 1000 - frequency + 3 * rare
        + (candidate.equippedWin === row.equippedWin ? 200 : 0);
    }
    let high = value(row);
    function consider(ids) {
      for (const choice of inspect(ids.map(i => profilesToday[i]), items)) {
        const candidate = { ...choice, ids, mission:row.mission };
        const v = value(candidate);
        if (v > high) { high = v; selected = candidate; }
      }
    }
    consider(row.ids);
    for (const [pos, old] of row.ids.entries()) {
      let prior = 1, next = 1;
      while (!byDay(day, -prior).ids.includes(old)) prior++;
      while (!byDay(day, next).ids.includes(old)) next++;
      if (prior + next > 7 || appearances[old] <= (expanded ? 96 : 122)) continue;
      for (const id of pools.find(p => p.includes(old))) {
        if (neighbors.has(id) || appearances[id] >= (expanded ? 107 : 130)) continue;
        const ids = row.ids.slice();
        ids[pos] = id;
        consider(ids);
      }
    }
    if (selected !== row) {
      equipped += Number(selected.equippedWin) - Number(row.equippedWin);
      track(row, day, -1);
      track(selected, day, 1);
      for (const i of row.items) counts[i]--;
      for (const i of selected.items) counts[i]++;
      for (const i of row.ids) appearances[i]--;
      for (const i of selected.ids) appearances[i]++;
      result[day] = selected;
    }
  }
  console.error('Equipped', equipped, 'missing', pool.filter((_, i) => !firstYear[i]), 'wins', best.join(','), 'offers', counts.join(','));
}
// Some recruits need more than a single substitution to lead a winning
// lineup. Try bounded same-tier redraws on dates that favor their skills.
// Adjacent shops and every rolling seven-day window stay intact.
function coverRareWinners() {
  const wins = pool.map(() => 0), relicWins = catalog.map(() => 0);
  const around = (day, n) => result[(day + n + limit) % limit];
  const winning = row => row.ids.filter((_, i) => row.winners & (1 << i));
  function track(row, day, delta) {
    if (day < 365) for (const id of winning(row)) wins[id] += delta;
    for (const item of row.winningItems) relicWins[item] += delta;
  }
  result.forEach((r, d) => track(r, d, 1));
  let state = 78101;
  const pick = list => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return list[Math.floor((state / 4294967296) * list.length)];
  };
  function cover(id, item) {
    const missing = id !== undefined;
    const candidates = [];
    for (let d = 0; d < (missing ? 365 : limit); d++) {
      const row = result[d], cards = profiles(row.mission);
      const prev = around(d, -1), next = around(d, 1);
      const items = catalog.map((_,i) => i).filter(i => !prev.items.includes(i) && !next.items.includes(i));
      const banned = new Set([...prev.ids, ...next.ids]);
      if (missing ? banned.has(id) || Math.max(...cards[id].fits) < 480 : !items.includes(item)) continue;
      const free = [];
      for (const [i, old] of row.ids.entries()) {
        let before = 1, after = 1;
        while (!around(d, -before).ids.includes(old)) before++;
        while (!around(d, after).ids.includes(old)) after++;
        if (before + after <= 7 && old !== id) free.push(i);
      }
      const slots = free.filter(i => missing && pools.some(p => p.includes(id) && p.includes(row.ids[i])));
      if (missing && !row.ids.includes(id) && !slots.length) continue;
      if (free.length < 2) continue;
      const replacements = row.ids.map(old => pools.find(p => p.includes(old)).filter(i => !banned.has(i) && !row.ids.includes(i)));
      const keep = d < 365 ? winning(row).filter(i => wins[i] === 1) : [];
      candidates.push({ d, row, items, cards, free, slots, replacements, keep });
    }
    for (let attempt = 0; candidates.length && attempt < 40000; attempt++) {
      const { d, row, items, cards, free, slots, replacements, keep } = pick(candidates);
      const ids = row.ids.slice();
      if (missing && !ids.includes(id)) ids[pick(slots)] = id;
      const changes = 2 + attempt % 4;
      for (let n = 0; n < changes; n++) {
        const pos = pick(free), fresh = pick(replacements[pos]);
        if (ids[pos] !== id && fresh !== undefined && !ids.includes(fresh)) ids[pos] = fresh;
      }
      if (keep.some(i => !ids.includes(i))) continue;
      for (const choice of inspect(ids.map(i => cards[i]), items)) {
        if (missing ? !(choice.winners & (1 << ids.indexOf(id))) : !choice.winningItems.has(item)) continue;
        const candidate = { ...choice, ids, mission: row.mission };
        if (keep.some(i => !winning(candidate).includes(i))) continue;
        if ([...row.winningItems].some(i => relicWins[i] === 1 && !choice.winningItems.has(i))) continue;
        track(row, d, -1);
        result[d] = candidate;
        track(candidate, d, 1);
        console.error('Covered', pool[id] ?? catalog[item].id, d, attempt);
        return;
      }
    }
    console.error('Missing', pool[id] ?? catalog[item].id);
  }
  for (const [id,n] of wins.entries()) if (!n) cover(id);
  for (const [item,n] of relicWins.entries()) if (!n) cover(undefined, item);
}
console.error("missions",used);
refine();
if (triple) {
  refine(true);
  refine(true);
  coverRareWinners();
  if (expanded) coverReturningRecruits(result, read('relics-v4.json'), pool, pools, catalog, profiles, inspect);
}
const entries = result.map(({ ids, items, mission }) => ({
  boss: mission.boss, middle: mission.middle, ids: ids.map(i => pool[i]), relics: items.map(i => catalog[i].id),
}));
const ordered = triple ? orderOffers(entries) : entries;
writeFileSync(process.argv[2], '[\n' + ordered.map(e => '  ' + JSON.stringify(e)).join(',\n') + '\n]\n');
