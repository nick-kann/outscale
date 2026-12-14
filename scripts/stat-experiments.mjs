// Balance experiments for candidate numerical stats. Read-only: nothing here changes the published game.
// Usage: node scripts/stat-experiments.mjs [singles|pairs|holdout|verify|audit] [--payout=direct] [--json=path]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { hashSeed } from '../game.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const internalsPath = path.join(root, `.team-internals-${process.pid}.mjs`);
fs.writeFileSync(internalsPath, `${fs.readFileSync(path.join(root, 'team.js'), 'utf8')}
export { bosses, bossRules, openings, openingApproaches, eliteCatalog, hardDraftBudget, techCatalog, techMissions, draftShop, techEncounters };\n`);
let T;
try { T = await import(pathToFileURL(internalsPath)); } finally { fs.unlinkSync(internalsPath); }

const BASE_STATS = ['Power', 'Speed', 'Defense', 'Tactics', 'Utility'];
export const CANDIDATES = {
  Tech: 'Gadgets, computers, and machines: building, hacking, or fixing them',
  Smarts: 'Knowledge and problem solving of any kind',
  Senses: 'Noticing hidden people, threats, and clues',
  Capture: 'Trapping, tying up, or pinning down a target instead of just hitting it',
  Stealth: 'Getting in and out without being seen',
};
const NAMES = Object.keys(CANDIDATES);

// [Tech, Smarts, Senses, Capture, Stealth] on the 1–7 draft scale. 6–7 marks a signature strength.
const ratings = {
  '70-batman': [6, 6, 5, 4, 6], '63-batgirl': [5, 5, 4, 3, 5], '298-green-arrow': [3, 3, 5, 3, 4],
  '201-daredevil': [1, 4, 7, 2, 5], '313-hawkeye': [3, 3, 5, 3, 3], '165-catwoman': [4, 4, 4, 2, 7],
  '370-joker': [3, 5, 2, 2, 2], '514-penguin': [3, 4, 2, 1, 1], '214-deadshot': [2, 3, 5, 1, 3],
  '216-deathstroke': [3, 5, 5, 3, 5], '60-bane': [2, 5, 3, 3, 2], '572-sandman': [1, 1, 1, 5, 4],
  '620-spider-man': [5, 5, 6, 7, 3], '717-wolverine': [1, 2, 6, 1, 4], '687-venom': [1, 2, 4, 5, 4],
  '149-captain-america': [2, 4, 3, 2, 2], '106-black-panther': [6, 5, 5, 2, 6], '194-cyborg': [7, 5, 5, 2, 1],
  '346-iron-man': [7, 6, 5, 3, 2], '638-storm': [1, 3, 3, 3, 1], '423-magneto': [5, 5, 3, 6, 1],
  '38-aquaman': [1, 3, 4, 2, 2], '522-poison-ivy': [1, 5, 3, 6, 3], '367-john-constantine': [1, 5, 5, 3, 4],
  '126-blue-beetle-iii': [6, 3, 5, 3, 3], '632-starfire': [2, 2, 3, 1, 1], '644-superman': [3, 4, 6, 2, 1],
  '720-wonder-woman': [1, 4, 3, 5, 1], '332-hulk': [1, 1, 2, 1, 1], '659-thor': [1, 2, 3, 2, 1],
  '204-darkseid': [5, 6, 4, 3, 1], '655-thanos': [4, 6, 3, 2, 1], '226-doctor-strange': [1, 6, 6, 5, 4],
  '730-zatanna': [1, 4, 4, 5, 4], '598-silver-surfer': [3, 4, 6, 2, 1], '542-raven': [1, 4, 5, 4, 5],
  '265-flash-ii': [4, 5, 3, 2, 2], '306-hal-jordan': [3, 3, 4, 5, 1], '253-faora': [2, 3, 5, 2, 1],
  '566-rocket-raccoon': [7, 5, 4, 2, 3], '444-mera': [1, 3, 3, 4, 2], '490-nightcrawler': [1, 3, 3, 1, 7],
  '107-black-widow': [4, 5, 5, 3, 7], '213-deadpool': [2, 2, 2, 1, 3], '112-blade': [3, 3, 5, 1, 4],
  '470-moon-knight': [3, 3, 3, 2, 5], '416-luke-cage': [1, 3, 2, 2, 1], '564-robin-v': [4, 5, 4, 2, 5],
  '546-red-hood': [3, 4, 4, 1, 4], '152-captain-cold': [4, 3, 2, 6, 2], '457-mister-freeze': [6, 6, 2, 6, 1],
  '480-mystique': [3, 4, 3, 1, 7], '653-taskmaster': [3, 4, 4, 2, 4], '185-colossus': [1, 2, 2, 2, 1],
  '196-cyclops': [2, 4, 3, 1, 1], '274-gambit': [2, 3, 3, 1, 5], '567-rogue': [1, 2, 2, 2, 2],
  '589-she-hulk': [1, 5, 2, 2, 1], '658-thing': [2, 2, 2, 2, 1], '344-invisible-woman': [3, 4, 3, 6, 7],
  '345-iron-fist': [1, 3, 4, 2, 3], '708-wasp': [4, 4, 3, 1, 6], '76-beast-boy': [1, 2, 5, 3, 5],
  '520-plastic-man': [1, 3, 3, 6, 6], '551-red-tornado': [4, 4, 4, 4, 1], '634-static': [6, 4, 3, 3, 2],
  '619-spider-gwen': [3, 3, 6, 5, 4], '299-green-goblin': [5, 5, 2, 2, 2], '405-lex-luthor': [7, 7, 2, 3, 1],
  '222-doctor-doom': [7, 7, 4, 4, 2], '374-juggernaut': [1, 1, 1, 1, 1], '432-martian-manhunter': [2, 5, 6, 3, 7],
  '157-captain-marvel': [3, 3, 4, 1, 1], '643-supergirl': [2, 3, 6, 1, 1], '156-captain-marvel': [1, 5, 3, 2, 1],
  '601-sinestro': [3, 5, 4, 5, 2], '645-swamp-thing': [1, 5, 5, 6, 5], 'squirrel-girl': [2, 5, 4, 3, 3],
  doorman: [1, 2, 1, 2, 6], robotman: [3, 2, 2, 2, 1], 'absolute-batman': [5, 5, 4, 3, 3],
  'absolute-wonder-woman': [1, 4, 4, 5, 2], 'shang-chi-mcu': [1, 3, 4, 3, 3], 'mister-terrific-dcu': [7, 7, 4, 2, 6],
  '491-nightwing': [3, 4, 4, 2, 5], '309-harley-quinn': [1, 3, 2, 1, 2], '303-groot': [1, 1, 2, 5, 1],
  '697-vision': [6, 6, 5, 2, 6], '579-scarlet-witch': [1, 4, 4, 6, 2],
};

// Matched missions: each entry moves [from stat index, amount] of existing weight into the candidate.
// Phase keys are `${encounter}:${A|alt|B|boss}`. Smarts competes for the same slot as Tech.
const techMoves = {
  '0:A': [[4, 1]], '1:B': [[4, 2]], '4:B': [[4, 2]], '5:A': [[4, 1]], '6:A': [[4, 2]], '7:A': [[4, 1]],
  '8:B': [[4, 2]], '9:B': [[4, 2]], '1:boss': [[4, 1]], '6:boss': [[4, 1]],
};
const moves = {
  Tech: techMoves,
  Smarts: techMoves,
  Senses: { '2:alt': [[3, 1]], '3:A': [[3, 1]], '5:A': [[3, 1]], '10:A': [[3, 2]], '5:boss': [[3, 1]], '10:boss': [[3, 1]] },
  Capture: { '6:alt': [[0, 1]], '7:B': [[0, 1]], '2:boss': [[0, 1]], '7:boss': [[0, 1], [4, 1]], '10:boss': [[0, 1]] },
  Stealth: { '8:A': [[4, 1], [1, 1]], '1:boss': [[4, 1]], '3:boss': [[1, 1]], '6:boss': [[1, 1]] },
  // Tech with the same total weight as the other candidates, to separate stat quality from coverage.
  TechLite: { '1:B': [[4, 1]], '4:B': [[4, 1]], '6:A': [[4, 1]], '8:B': [[4, 1]], '9:B': [[4, 1]], '6:boss': [[4, 1]] },
};
const ratingStat = stat => stat.replace(/Lite$/, '');

// Levers for structural tests. Defaults reproduce the published scoring.
const FIT_SCALES = { v9: [0, 20, 40, 60, 80, 90, 95, 100], v8: [0, 20, 40, 60, 76, 86, 93, 100], linear: [0, 15, 30, 45, 60, 75, 90, 100] };
const levers = { backup: 4, units: FIT_SCALES.v9 };
// Unrounded share in tenths. Operation order matches hardShare so rounding ties agree with team.js.
export const PAYOUTS = {
  current: (fit, rank) => 10 * fit * (1 + fit / 15) / 2 / (levers.backup ** rank),
  milder: (fit, rank) => 10 * fit * (45 + fit) / 60 / (levers.backup ** rank),
  direct: (fit, rank) => 10 * fit / (levers.backup ** rank),
};

const baseCards = T.eliteCatalog.map(card => {
  if (!ratings[card.id]) throw new Error(`Missing candidate ratings for ${card.id}`);
  return { ...card, extra: Object.fromEntries(NAMES.map((name, index) => [name, ratings[card.id][index]])) };
});
if (Object.keys(ratings).length !== baseCards.length) throw new Error('Ratings table has unknown cards');

function phaseWeights(weights, key, schema) {
  const result = [...weights, ...schema.map(() => 0)];
  schema.forEach((stat, offset) => {
    for (const [from, amount] of moves[stat][key] ?? []) {
      result[from] -= amount;
      result[5 + offset] += amount;
    }
  });
  if (result.some(weight => weight < 0)) throw new Error(`Negative weight at ${key} for ${schema}`);
  if (result.reduce((sum, weight) => sum + weight, 0) !== 6) throw new Error(`Weights must sum to 6 at ${key}`);
  return result;
}

function encounter(index, schema) {
  const boss = T.bosses[index];
  const [openA, openB] = T.openings[index];
  const alt = T.openingApproaches[index][3];
  const rule = T.bossRules[index];
  const phase = (mission, key, weights = mission.weights) => ({ name: mission.name, weights: phaseWeights(weights, key, schema), key });
  return {
    index, boss,
    phases: [phase(openA, `${index}:A`), phase(openB, `${index}:B`), { ...phase(boss, `${index}:boss`), rule }],
    alt: phase(openA, `${index}:alt`, alt),
  };
}

const statsFor = (card, schema) => [...card.stats, ...schema.map(stat => card.extra[ratingStat(stat)])];
const fitOf = (card, phase, schema) => {
  const stats = statsFor(card, schema);
  return phase.weights.reduce((sum, weight, stat) => sum + weight * levers.units[stats[stat]], 0) / 40;
};
const affected = (phase, card) => Boolean(phase.rule && (phase.rule.ids.has(card.id) || phase.rule.ids.has(card.id.match(/^\d+(?=-)/)?.[0])));

// Mirrors scoreTeam for one phase, in tenths.
function phaseScore(cards, phase, schema, payout) {
  const ranked = cards.map(card => ({ card, fit: fitOf(card, phase, schema) }))
    .sort((a, b) => b.fit - a.fit || a.card.id.localeCompare(b.card.id, 'en'));
  let score = 0;
  ranked.forEach(({ card, fit }, rank) => {
    const base = Math.round(PAYOUTS[payout](fit, rank));
    const share = affected(phase, card) ? Math.max(0, base - 20) : base;
    score += Math.min(150 - score, share);
  });
  return score;
}

export function scoreLineup(setup, picks, approach = 0) {
  const phases = setup.phases.map((phase, index) => index === 0 && approach === 1 ? setup.alt : phase);
  return phases.reduce((sum, phase, index) => sum + phaseScore(picks[index], phase, setup.schema, setup.payout), 0);
}

const popcount = new Uint8Array(1 << 16);
for (let mask = 1; mask < popcount.length; mask++) popcount[mask] = popcount[mask >> 1] + (mask & 1);

export function solve(setup) {
  const { shop, budget, schema, payout } = setup;
  const evaluators = [...setup.phases, setup.alt].map(phase => {
    const cache = new Int16Array(1 << shop.length).fill(-1);
    cache[0] = 0;
    return mask => cache[mask] >= 0 ? cache[mask]
      : cache[mask] = phaseScore(shop.filter((_, index) => mask & (1 << index)), phase, schema, payout);
  });
  const cheapMask = shop.reduce((mask, card, index) => card.price <= 3 ? mask | (1 << index) : mask, 0);
  const premiumMask = shop.reduce((mask, card, index) => card.price >= 6 ? mask | (1 << index) : mask, 0);
  const histogram = new Uint32Array(451);
  const best = { primary: 0, alternate: 0, solo: 0, cheapPair: 0, noPremium: 0, covered: 0 };
  let running = 0;
  let near = [];
  function leaf(a, b, c) {
    const opening = evaluators[0](a);
    const alternative = evaluators[3](a);
    const total = Math.max(opening, alternative) + evaluators[1](b) + evaluators[2](c);
    histogram[total]++;
    if (opening > alternative) best.primary = Math.max(best.primary, total);
    if (alternative > opening) best.alternate = Math.max(best.alternate, total);
    if (popcount[a] === 1 && popcount[b] === 1 && popcount[c] === 1) best.solo = Math.max(best.solo, total);
    if (popcount[a & cheapMask] >= 2 || popcount[b & cheapMask] >= 2 || popcount[c & cheapMask] >= 2) best.cheapPair = Math.max(best.cheapPair, total);
    if (!((a | b | c) & premiumMask)) best.noPremium = Math.max(best.noPremium, total);
    if (a && b && c) best.covered = Math.max(best.covered, total);
    if (total > running) {
      running = total;
      if (near.length > 50000) near = near.filter(([score]) => score >= running - 10);
    }
    if (total >= running - 10) near.push([total, a | b | c]);
  }
  function visit(first, remaining, a, b, c) {
    if (a || b || c) leaf(a, b, c);
    for (let index = first; index < shop.length; index++) {
      const cost = shop[index].price;
      if (cost > remaining) break;
      const bit = 1 << index;
      visit(index + 1, remaining - cost, a | bit, b, c);
      visit(index + 1, remaining - cost, a, b | bit, c);
      visit(index + 1, remaining - cost, a, b, c | bit);
    }
  }
  visit(0, budget, 0, 0, 0);
  let top = histogram.length - 1;
  while (top > 0 && !histogram[top]) top--;
  near = near.filter(([score]) => score >= top - 10);
  const optimal = near.filter(([score]) => score === top);
  const used = optimal.reduce((mask, [, cards]) => mask | cards, 0);
  const mustPick = near.reduce((mask, [, cards]) => mask & cards, (1 << shop.length) - 1);
  return {
    best: top, tiedBest: histogram[top], nearBest: near.length, ...best,
    optimalIds: shop.filter((_, index) => used & (1 << index)).map(card => card.id),
    mustPickIds: shop.filter((_, index) => mustPick & (1 << index)).map(card => card.id),
  };
}

const MIXES = { '5/5/5': [5, 5, 5], '6/6/4': [6, 6, 4], '7/5/4': [7, 5, 4] };
function buildShop(day, key, bossCard, mix) {
  const seed = value => hashSeed(`draft:9:${key}:${value}`);
  const eligible = baseCards.filter(card => card.id !== bossCard);
  const [cheap, mid, premium] = MIXES[mix];
  const rank = (cards, count) => cards.map(card => ({ card, seed: seed(card.id) })).sort((a, b) => a.seed - b.seed)
    .slice(0, count).map(({ card }) => card);
  const shop = [
    ...rank(eligible.filter(card => card.price <= 3), cheap),
    ...rank(eligible.filter(card => card.price >= 4 && card.price <= 5), mid),
    ...rank(eligible.filter(card => card.price >= 6), premium),
  ].sort((a, b) => a.price - b.price || a.name.localeCompare(b.name, 'en'));
  return { shop, budget: T.hardDraftBudget(shop, seed('budget')) };
}

const bossIndexFor = day => {
  const seed = key => hashSeed(`draft:1:${day}:${key}`);
  return T.bosses.indexOf([...T.bosses].sort((a, b) => seed(a.key) - seed(b.key))[0]);
};

export function setupFor(day, { schema = [], payout = 'direct', mix = '6/6/4', attempt = 0, budgetBonus = 0 } = {}) {
  const index = bossIndexFor(day);
  const game = encounter(index, schema);
  const { shop, budget } = buildShop(day, `${day}:${attempt}`, game.boss.boss, mix);
  return { day, schema, payout, shop, budget: budget + budgetBonus, ...game };
}

const days = (start, count, step = 1) => Array.from({ length: count }, (_, offset) => {
  const date = new Date(`${start}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + offset * step);
  return date.toISOString().slice(0, 10);
});

const median = values => {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = sorted.length >> 1;
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};
const touched = schema => new Set(schema.flatMap(stat => Object.keys(moves[stat]).map(key => Number(key.split(':')[0]))));

function runCalendar(dates, config) {
  return dates.map(day => {
    const setup = setupFor(day, config);
    return { day, encounter: setup.index, shop: setup.shop.map(card => card.id), ...solve(setup) };
  });
}

function summarize(results) {
  const rows = results.map(result => ({
    ...result,
    approachesClose: result.primary && result.alternate && result.best - Math.min(result.primary, result.alternate) <= 15,
    soloClose: result.best - result.solo <= 15,
    pairClose: result.best - result.cheapPair <= 15,
    premiumEssential: result.best - result.noPremium > 15,
    coversAll: result.covered === result.best,
    rarity: result.tiedBest <= 3 && result.nearBest <= 10,
  }));
  const count = key => rows.filter(row => row[key]).length;
  return {
    days: rows.length,
    medianBest: median(rows.map(row => row.best)) / 10,
    lowBest: Math.min(...rows.map(row => row.best)) / 10,
    highBest: Math.max(...rows.map(row => row.best)) / 10,
    medianTied: median(rows.map(row => row.tiedBest)),
    medianNear: median(rows.map(row => row.nearBest)),
    rarity: count('rarity'),
    approachesClose: count('approachesClose'),
    soloClose: count('soloClose'),
    pairClose: count('pairClose'),
    bothClose: rows.filter(row => row.soloClose && row.pairClose).length,
    premiumEssential: count('premiumEssential'),
    coversAll: count('coversAll'),
  };
}

function cardUsage(results) {
  const usage = new Map();
  for (const result of results) {
    for (const id of result.shop) {
      const entry = usage.get(id) ?? { shown: 0, optimal: 0, must: 0 };
      entry.shown++;
      if (result.optimalIds.includes(id)) entry.optimal++;
      if (result.mustPickIds.includes(id)) entry.must++;
      usage.set(id, entry);
    }
  }
  return usage;
}

const nameOf = new Map(baseCards.map(card => [card.id, card.name]));
const priceOf = new Map(baseCards.map(card => [card.id, card.price]));

function compareUsage(control, candidate, schema) {
  const encounters = touched(schema);
  const pick = results => results.filter(result => encounters.has(result.encounter));
  const before = cardUsage(pick(control));
  const after = cardUsage(pick(candidate));
  const changes = [...after].filter(([, entry]) => entry.shown >= 8).map(([id, entry]) => {
    const old = before.get(id);
    return { id, name: nameOf.get(id), price: priceOf.get(id), shown: entry.shown,
      before: old.optimal / old.shown, after: entry.optimal / entry.shown,
      mustBefore: old.must / old.shown, mustAfter: entry.must / entry.shown };
  });
  changes.sort((a, b) => (b.after - b.before) - (a.after - a.before));
  return { gainers: changes.slice(0, 5), losers: changes.slice(-5).reverse(),
    obvious: changes.filter(change => change.mustAfter >= 0.5).sort((a, b) => b.mustAfter - a.mustAfter) };
}

function changedDays(control, candidate) {
  return candidate.filter((result, index) => result.best !== control[index].best || result.optimalIds.join() !== control[index].optimalIds.join()).length;
}

const pct = value => `${Math.round(value * 100)}%`;
function printTable(rows) {
  const headers = ['Setup', 'Median', 'Low', 'High', 'Tied', 'Near', 'Rarity', 'Appr', 'Solo', 'Pair', 'Both', 'Prem', 'Changed'];
  console.log(headers.join('\t'));
  for (const row of rows) {
    const s = row.summary;
    console.log([row.label, s.medianBest.toFixed(1), s.lowBest.toFixed(1), s.highBest.toFixed(1), s.medianTied, s.medianNear,
      s.rarity, s.approachesClose, s.soloClose, s.pairClose, s.bothClose, s.premiumEssential, row.changed ?? '-'].join('\t'));
  }
}

function audit() {
  const pearson = (xs, ys) => {
    const mx = xs.reduce((a, b) => a + b) / xs.length;
    const my = ys.reduce((a, b) => a + b) / ys.length;
    let num = 0, dx = 0, dy = 0;
    xs.forEach((x, index) => { num += (x - mx) * (ys[index] - my); dx += (x - mx) ** 2; dy += (ys[index] - my) ** 2; });
    return num / Math.sqrt(dx * dy);
  };
  const tiers = [['$2–3', card => card.price <= 3], ['$4–5', card => card.price >= 4 && card.price <= 5], ['$6–8', card => card.price >= 6]];
  const rows = NAMES.map(stat => {
    const values = baseCards.map(card => card.extra[stat]);
    const correlations = Object.fromEntries([...BASE_STATS.map((base, index) => [base, pearson(values, baseCards.map(card => card.stats[index]))]),
      ...NAMES.filter(other => other !== stat).map(other => [other, pearson(values, baseCards.map(card => card.extra[other]))]),
      ['Price', pearson(values, baseCards.map(card => card.price))]]);
    const byTier = Object.fromEntries(tiers.map(([label, test]) => {
      const group = baseCards.filter(test);
      return [label, { mean: group.reduce((sum, card) => sum + card.extra[stat], 0) / group.length, strong: group.filter(card => card.extra[stat] >= 5).length, size: group.length }];
    }));
    const byPublisher = Object.fromEntries(['Marvel', 'DC'].map(publisher => {
      const group = baseCards.filter(card => card.publisher === publisher);
      return [publisher, { mean: group.reduce((sum, card) => sum + card.extra[stat], 0) / group.length, strong: group.filter(card => card.extra[stat] >= 5).length }];
    }));
    const phases = Object.values(moves[stat]);
    return { stat, correlations, byTier, byPublisher, phases: phases.length, weight: phases.flat().reduce((sum, [, amount]) => sum + amount, 0), encounters: touched([stat]).size };
  });
  for (const row of rows) {
    console.log(`\n${row.stat}: ${row.phases} phases in ${row.encounters}/12 encounters, ${row.weight} weight moved`);
    console.log('  correlation', Object.entries(row.correlations).map(([key, value]) => `${key} ${value.toFixed(2)}`).join(', '));
    console.log('  tiers', Object.entries(row.byTier).map(([key, value]) => `${key} mean ${value.mean.toFixed(1)}, ${value.strong}/${value.size} at 5+`).join('; '));
    console.log('  publishers', Object.entries(row.byPublisher).map(([key, value]) => `${key} mean ${value.mean.toFixed(1)}, ${value.strong} at 5+`).join('; '));
  }
  return rows;
}

function verify() {
  // 1. With no candidate stats and the current payout on a 5/5/5 shop, this scorer must match the published v9 scoreTeam.
  let checked = 0;
  for (const day of days('2027-01-01', 6, 61)) {
    const draft = T.dailyDraft(day, '9');
    const index = T.bosses.findIndex(boss => `Fight ${draft.boss}` === boss.name && draft.missions[2].description === boss.description);
    const setup = { ...encounter(index, []), schema: [], payout: 'current', shop: draft.shop.map(card => baseCards.find(base => base.id === card.id)), budget: draft.budget };
    const random = (seed => () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648)(hashSeed(day));
    for (let trial = 0; trial < 400; trial++) {
      const picks = [[], [], []];
      let spent = 0;
      for (const card of draft.shop) {
        if (random() < 0.25 && spent + card.price <= draft.budget) { picks[Math.floor(random() * 3)].push(card.id); spent += card.price; }
      }
      if (!picks.flat().length) continue;
      for (const approach of [0, 1]) {
        const official = T.scoreTeam(draft, picks, approach).total * 10;
        const mine = scoreLineup(setup, picks.map(ids => ids.map(id => setup.shop.find(card => card.id === id))), approach);
        if (Math.round(official) !== mine) throw new Error(`Scorer mismatch on ${day}: ${official} vs ${mine}`);
        checked++;
      }
    }
    const solved = solve(setup);
    if (solved.best !== Math.round(draft.benchmark.best * 10) || solved.tiedBest !== draft.benchmark.tiedBest || solved.nearBest !== draft.benchmark.nearBest) {
      throw new Error(`Solver disagrees with published benchmark on ${day}`);
    }
  }
  console.log(`Scorer matches scoreTeam on ${checked} random v9 lineups; solver matches 6 published v9 benchmarks.`);

  // 2. The optimized solver must agree with brute-force calls to scoreLineup for each schema and payout.
  for (const day of ['2027-02-03', '2027-07-19']) {
    for (const schema of [[], ['Tech'], ['Senses'], ['Capture'], ['Stealth'], ['Tech', 'Senses']]) {
      for (const payout of Object.keys(PAYOUTS)) {
        const setup = setupFor(day, { schema, payout, mix: '5/5/5' });
        setup.shop = setup.shop.slice(0, 10);
        setup.budget = Math.min(setup.budget, 10);
        let best = 0;
        const recurse = (index, remaining, picks) => {
          if (index === setup.shop.length) {
            if (picks.some(phase => phase.length)) best = Math.max(best, scoreLineup(setup, picks, 0), scoreLineup(setup, picks, 1));
            return;
          }
          recurse(index + 1, remaining, picks);
          const card = setup.shop[index];
          if (card.price <= remaining) {
            for (let phase = 0; phase < 3; phase++) recurse(index + 1, remaining - card.price, picks.map((ids, slot) => slot === phase ? [...ids, card] : ids));
          }
        };
        recurse(0, setup.budget, [[], [], []]);
        if (solve(setup).best !== best) throw new Error(`Solver mismatch ${day} ${schema} ${payout}`);
      }
    }
  }
  console.log('Optimized solver matches brute force for 6 schemas x 3 payouts on 2 reduced shops.');

  // 3. A stat with no weight in an encounter leaves every score unchanged.
  for (const day of days('2027-01-01', 60)) {
    for (const stat of NAMES) {
      if (touched([stat]).has(bossIndexFor(day))) continue;
      const a = solve(setupFor(day, { schema: [], mix: '5/5/5' }));
      const b = solve(setupFor(day, { schema: [stat], mix: '5/5/5' }));
      if (a.best !== b.best || a.tiedBest !== b.tiedBest || a.nearBest !== b.nearBest) throw new Error(`Unused ${stat} changed ${day}`);
    }
  }
  console.log('Unused stats have no effect, and every phase keeps a weight total of 6.');
}

// Version 10: Tech as a sixth stat, direct fit, 16-card 6/6/4 shops, and three phase-two options per encounter.
// The control folds Tech weight back into Utility on the same phases and shops.
function v10Setup(day, attempt, { tech = true } = {}) {
  const index = bossIndexFor(day);
  const seed = value => hashSeed(`draft:10:${day}:${attempt}:${value}`);
  const middle = seed('middle') % 3;
  const { missions, approaches } = T.techMissions(index, middle);
  const fold = weights => tech ? weights : [...weights.slice(0, 4), weights[4] + weights[5]];
  const cards = T.techCatalog.filter(card => card.id !== T.bosses[index].boss)
    .map(card => ({ ...card, price: priceOverride(card) }))
    .map(card => tech ? card : { ...card, stats: card.stats.slice(0, 5) });
  const shop = T.draftShop(cards, seed, [6, 6, 4]);
  const phase = mission => ({ name: mission.name, weights: fold(mission.weights), ...(mission.rule ? { rule: mission.rule } : {}) });
  return { day, attempt, index, middle, schema: [], payout: leverArgs.payout ?? 'direct', shop, budget: T.hardDraftBudget(shop, seed('budget')),
    phases: [phase(approaches[0]), phase(missions[1]), phase(missions[2])], alt: phase(approaches[1]) };
}

const leverArgs = Object.fromEntries(process.argv.slice(3).map(arg => arg.replace(/^--/, '').split('=')));
levers.backup = Number(leverArgs.backup ?? (process.argv[2]?.startsWith('v10') ? 8 : 4));
if (leverArgs.fit) levers.units = FIT_SCALES[leverArgs.fit];
// --prices=premium-1 lowers every $6+ card by $1; --prices=file.json applies an id -> price map.
const priceMap = leverArgs.prices?.endsWith('.json') ? JSON.parse(fs.readFileSync(leverArgs.prices, 'utf8')) : {};
const priceOverride = card => priceMap[card.id] ?? (leverArgs.prices === 'premium-1' && card.price >= 6 ? card.price - 1 : card.price);

function v10Screen(setup) {
  if (setup.shop.filter(card => affected(setup.phases[2], card)).length < 2) return { reasons: ['bossCards'] };
  const result = solve(setup);
  const reasons = [];
  const gap = result.primary && result.alternate ? result.best - Math.min(result.primary, result.alternate) : Infinity;
  if (result.tiedBest > 3 || result.nearBest > 10) reasons.push('rarity');
  if (result.best < Number(leverArgs.min ?? 380)) reasons.push('below38');
  if (gap > 15) reasons.push('approachGap');
  if (result.covered !== result.best) reasons.push('uncovered');
  return { result, reasons };
}

function v10Published(day, options) {
  for (let attempt = 0; attempt < Number(leverArgs.attempts ?? 288); attempt++) {
    const setup = v10Setup(day, attempt, options);
    const { result, reasons } = v10Screen(setup);
    if (!reasons.length) return { setup, result, attempt };
  }
  return { setup: null, result: null, attempt: null };
}

function repetition(entries) {
  const usage = new Map();
  const cheapLeads = new Map();
  for (const { setup, result } of entries) {
    for (const card of setup.shop) {
      const entry = usage.get(card.id) ?? { name: card.name, price: card.price, shown: 0, optimal: 0, must: 0 };
      entry.shown++;
      if (result.optimalIds.includes(card.id)) entry.optimal++;
      if (result.mustPickIds.includes(card.id)) entry.must++;
      usage.set(card.id, entry);
    }
    for (const card of setup.shop.filter(card => card.price <= 3 && result.optimalIds.includes(card.id))) {
      cheapLeads.set(card.name, (cheapLeads.get(card.name) ?? 0) + 1);
    }
  }
  return { usage: [...usage.values()], cheapLeads: [...cheapLeads].map(([name, days]) => ({ name, days })).sort((a, b) => b.days - a.days) };
}

function v10Report(label, entries, total) {
  const rows = entries.map(({ result }) => result);
  const summary = summarize(rows);
  const { usage, cheapLeads } = repetition(entries);
  const shown = usage.filter(entry => entry.shown >= 10);
  const mustRate = entry => entry.must / entry.shown;
  const optimalRate = entry => entry.optimal / entry.shown;
  console.log(`\n${label}: ${entries.length}/${total} days screened without fallback`);
  printTable([{ label, summary }]);
  console.log(`  must-pick above 25% of shown days: ${shown.filter(entry => mustRate(entry) > 0.25).sort((a, b) => mustRate(b) - mustRate(a))
    .map(entry => `${entry.name} $${entry.price} ${pct(mustRate(entry))} (${entry.shown})`).join(', ') || 'none'}`);
  console.log(`  optimal above 60% of shown days: ${shown.filter(entry => optimalRate(entry) > 0.6).sort((a, b) => optimalRate(b) - optimalRate(a))
    .map(entry => `${entry.name} $${entry.price} ${pct(optimalRate(entry))} (${entry.shown})`).join(', ') || 'none'}`);
  console.log(`  rarely optimal (under 10%, shown 10+): ${shown.filter(entry => optimalRate(entry) < 0.1).sort((a, b) => optimalRate(a) - optimalRate(b))
    .map(entry => `${entry.name} $${entry.price} ${pct(optimalRate(entry))}`).join(', ') || 'none'}`);
  const tiers = [['$2–3', price => price <= 3], ['$4–5', price => price >= 4 && price <= 5], ['$6–8', price => price >= 6]];
  console.log(`  days a tier appears in an optimal lineup: ${tiers.map(([label, test]) => `${label} ${entries.filter(({ setup, result }) =>
    setup.shop.some(card => test(card.price) && result.optimalIds.includes(card.id))).length}`).join(', ')}`);
  const rates = shown.map(optimalRate).sort((a, b) => b - a);
  console.log(`  spread: ${shown.filter(entry => optimalRate(entry) >= 0.1).length}/${shown.length} cards optimal on 10%+ of shown days, ` +
    `${shown.filter(entry => mustRate(entry) > 0.25).length} cards must-pick above 25%, top-10 average optimal rate ${pct(rates.slice(0, 10).reduce((a, b) => a + b, 0) / 10)}`);
  console.log(`  cheap cards in optimal lineups most often: ${cheapLeads.slice(0, 6).map(entry => `${entry.name} ${entry.days}`).join(', ')}`);
  return { label, summary, usage, cheapLeads };
}

const args = Object.fromEntries(process.argv.slice(3).map(arg => arg.replace(/^--/, '').split('=')));
const mode = process.argv[2] ?? 'singles';
const output = {};
const calendar = days('2027-01-01', 365);

if (mode === 'verify') verify();
if (mode === 'audit') output.audit = audit();

if (mode === 'singles' || mode === 'pairs') {
  const payouts = args.payout ? args.payout.split(',') : Object.keys(PAYOUTS);
  const schemas = mode === 'singles' ? [[], ...NAMES.map(name => [name])]
    : [[], ...(args.schemas ? args.schemas.split(';').map(item => item.split(',')) : [])];
  const mix = args.mix ?? '6/6/4';
  output.rows = [];
  for (const payout of payouts) {
    const control = runCalendar(calendar, { schema: [], payout, mix });
    for (const schema of schemas) {
      const results = schema.length ? runCalendar(calendar, { schema, payout, mix }) : control;
      const row = { label: `${payout} ${schema.join('+') || 'control'}`, payout, schema, summary: summarize(results),
        changed: schema.length ? changedDays(control, results) : undefined };
      if (schema.length) row.usage = compareUsage(control, results, schema);
      const encounters = touched(schema);
      if (schema.length) row.affectedSummary = { control: summarize(control.filter(r => encounters.has(r.encounter))), candidate: summarize(results.filter(r => encounters.has(r.encounter))) };
      output.rows.push(row);
      process.stderr.write(`done ${row.label}\n`);
    }
  }
  printTable(output.rows);
  console.log('\nOnly the encounters each stat touches:');
  printTable(output.rows.filter(row => row.affectedSummary).flatMap(row => [
    { label: `${row.label} (ctl)`, summary: row.affectedSummary.control }, { label: row.label, summary: row.affectedSummary.candidate }]));
  for (const row of output.rows.filter(row => row.usage && row.payout === (args.usage ?? 'direct'))) {
    console.log(`\n${row.label}: biggest movers in optimal lineups (touched encounters only)`);
    for (const change of [...row.usage.gainers, ...row.usage.losers]) {
      console.log(`  ${change.name} ($${change.price}, shown ${change.shown}): optimal ${pct(change.before)} -> ${pct(change.after)}, must-pick ${pct(change.mustBefore)} -> ${pct(change.mustAfter)}`);
    }
    if (row.usage.obvious.length) console.log(`  must-pick in half or more of shown days: ${row.usage.obvious.map(change => `${change.name} ${pct(change.mustAfter)}`).join(', ')}`);
  }
}

if (mode === 'holdout') {
  const payouts = args.payout ? args.payout.split(',') : ['direct'];
  const schemas = [[], ...(args.schemas ? args.schemas.split(';').map(item => item.split(',')) : [])];
  const dates = days('2028-01-01', 120, 3);
  const tries = Number(args.tries ?? 24);
  output.holdout = [];
  for (const payout of payouts) {
    for (const schema of schemas) {
      const accepted = [];
      const failures = { shops: 0, bossCards: 0, below38: 0, approachGap: 0, uncovered: 0, rarity: 0 };
      for (const day of dates) {
        for (let attempt = 0; attempt < tries; attempt++) {
          const setup = setupFor(day, { schema, payout, mix: args.mix ?? '6/6/4', attempt });
          failures.shops++;
          if (setup.shop.filter(card => affected(setup.phases[2], card)).length < 2) { failures.bossCards++; continue; }
          const result = solve(setup);
          const approachGap = result.primary && result.alternate ? result.best - Math.min(result.primary, result.alternate) : Infinity;
          if (result.best < 380) failures.below38++;
          if (approachGap > 15) failures.approachGap++;
          if (result.covered !== result.best) failures.uncovered++;
          if (result.tiedBest > 3 || result.nearBest > 10) failures.rarity++;
          if (result.best < 380 || approachGap > 15 || result.covered !== result.best || result.tiedBest > 3 || result.nearBest > 10) continue;
          accepted.push({ day, attempt, ...result });
          break;
        }
      }
      const row = { label: `${payout} ${schema.join('+') || 'control'}`, passed: accepted.length, of: dates.length,
        medianBest: accepted.length ? median(accepted.map(r => r.best)) / 10 : null,
        medianAttempt: accepted.length ? median(accepted.map(r => r.attempt)) : null,
        bothClose: accepted.filter(r => r.best - r.solo <= 15 && r.best - r.cheapPair <= 15).length,
        premiumEssential: accepted.filter(r => r.best - r.noPremium > 15).length, failures };
      output.holdout.push(row);
      console.log(`${row.label}\tpassed ${row.passed}/${row.of}\tmedian best ${row.medianBest}\tmedian attempt ${row.medianAttempt}\tboth close ${row.bothClose}/${row.passed}\tpremium essential ${row.premiumEssential}\tfailures ${JSON.stringify(failures)}`);
    }
  }
}

if (mode === 'v10diag') {
  const dates = days(args.start ?? '2027-01-01', Number(args.days ?? 122), 3);
  const tries = Number(args.tries ?? 24);
  for (const tech of [false, true]) {
    const byEncounter = new Map();
    for (const day of dates) {
      for (let attempt = 0; attempt < tries; attempt++) {
        const setup = v10Setup(day, attempt, { tech });
        const key = `${setup.index}:${setup.middle}`;
        const entry = byEncounter.get(key) ?? { shops: 0, pass: 0, bossCards: 0, rarity: 0, below38: 0, approachGap: 0, uncovered: 0 };
        const { reasons } = v10Screen(setup);
        entry.shops++;
        if (!reasons.length) entry.pass++;
        for (const reason of reasons) entry[reason]++;
        byEncounter.set(key, entry);
      }
    }
    console.log(`\n${tech ? 'Tech' : 'Control (Tech folded into Utility)'}: pass rate per encounter and phase-two option`);
    for (const [key, entry] of [...byEncounter].sort((a, b) => a[0].localeCompare(b[0], 'en', { numeric: true }))) {
      const [index, middle] = key.split(':').map(Number);
      const name = T.techEncounters[index].middles[middle].name;
      const solved = entry.shops - entry.bossCards;
      console.log(`  ${T.bosses[index].name.padEnd(20)} ${name.padEnd(30)} pass ${pct(entry.pass / entry.shops).padStart(4)} of ${entry.shops}` +
        ` | of solved: rarity ${pct(entry.rarity / solved)}, <38 ${pct(entry.below38 / solved)}, approach ${pct(entry.approachGap / solved)}, uncovered ${pct(entry.uncovered / solved)}`);
    }
  }
}

if (mode === 'v10levers') {
  const dates = days('2027-01-01', Number(args.days ?? 122), 3);
  const tries = Number(args.tries ?? 24);
  const rules = {
    'as planned': r => r.tiedBest <= 3 && r.nearBest <= 10 && r.best >= 380,
    'best 37+': r => r.tiedBest <= 3 && r.nearBest <= 10 && r.best >= 370,
    'near 15': r => r.tiedBest <= 3 && r.nearBest <= 15 && r.best >= 380,
    'near 15, best 37+': r => r.tiedBest <= 3 && r.nearBest <= 15 && r.best >= 370,
    'near 20, best 37+': r => r.tiedBest <= 3 && r.nearBest <= 20 && r.best >= 370,
  };
  const stats = new Map();
  for (const day of dates) {
    for (let attempt = 0; attempt < tries; attempt++) {
      const setup = v10Setup(day, attempt);
      if (setup.shop.filter(card => affected(setup.phases[2], card)).length < 2) continue;
      const r = solve(setup);
      const entry = stats.get(setup.index) ?? { solved: 0, primaryWins: 0, alternateWins: 0, ties: 0, near: [], tied: [], pass: Object.fromEntries(Object.keys(rules).map(k => [k, 0])) };
      entry.solved++;
      if (r.primary > r.alternate) entry.primaryWins++; else if (r.alternate > r.primary) entry.alternateWins++; else entry.ties++;
      entry.near.push(r.nearBest);
      entry.tied.push(r.tiedBest);
      const gapOk = r.primary && r.alternate && r.best - Math.min(r.primary, r.alternate) <= 15 && r.covered === r.best;
      for (const [name, rule] of Object.entries(rules)) if (gapOk && rule(r)) entry.pass[name]++;
      stats.set(setup.index, entry);
    }
  }
  console.log(`Encounter            solved  primary/alt wins  median near  median tied | pass rate: ${Object.keys(rules).join(' | ')}`);
  for (const [index, entry] of [...stats].sort((a, b) => a[0] - b[0])) {
    console.log(`${T.bosses[index].name.padEnd(20)} ${String(entry.solved).padStart(6)}  ${entry.primaryWins}/${entry.alternateWins}`.padEnd(46) +
      `${median(entry.near)}`.padEnd(13) + `${median(entry.tied)}`.padEnd(12) + '| ' +
      Object.values(entry.pass).map(count => pct(count / entry.solved)).join(' | '));
  }
}

// Search one opening approach's weights for an encounter. --require lists stat:minimum pairs the story needs.
if (mode === 'v10tune') {
  const index = Number(args.encounter);
  const slot = Number(args.slot ?? 1);
  const require = (args.require ?? '').split(',').filter(Boolean).map(pair => pair.split(':').map(Number));
  const dates = days('2027-01-01', 730).filter(day => bossIndexFor(day) === index).slice(0, Number(args.days ?? 40));
  const tries = Number(args.tries ?? 6);
  const vectors = [];
  const build = (prefix, left) => {
    if (prefix.length === 5) { if (left <= 1) vectors.push([...prefix, left]); return; }
    for (let weight = 0; weight <= Math.min(3, left); weight++) build([...prefix, weight], left - weight);
  };
  build([], 6);
  const candidates = vectors.filter(vector => vector.filter(Boolean).length <= 4 && require.every(([stat, min]) => vector[stat] >= min));
  const original = T.techEncounters[index].opening[slot];
  const rows = [];
  for (const vector of [original, ...candidates]) {
    T.techEncounters[index].opening[slot] = vector;
    let solved = 0, pass = 0, primaryWins = 0, alternateWins = 0;
    for (const day of dates) {
      for (let attempt = 0; attempt < tries; attempt++) {
        const setup = v10Setup(day, attempt);
        const { result, reasons } = v10Screen(setup);
        if (!result) continue;
        solved++;
        if (!reasons.length) pass++;
        if (result.primary > result.alternate) primaryWins++; else if (result.alternate > result.primary) alternateWins++;
      }
    }
    rows.push({ vector, pass: pass / solved, balance: Math.min(primaryWins, alternateWins) / solved, primaryWins, alternateWins });
  }
  T.techEncounters[index].opening[slot] = original;
  const [baseline, ...rest] = rows;
  rest.sort((a, b) => b.pass - a.pass || b.balance - a.balance);
  console.log(`current ${JSON.stringify(baseline.vector)} pass ${pct(baseline.pass)} wins ${baseline.primaryWins}/${baseline.alternateWins}`);
  for (const row of rest.slice(0, 10)) console.log(`${JSON.stringify(row.vector)} pass ${pct(row.pass)} wins ${row.primaryWins}/${row.alternateWins}`);
}

if (mode === 'v10compare') {
  const attempts = Number(args.attempts ?? 2);
  const control = [];
  const tech = [];
  for (const day of calendar) {
    for (let attempt = 0; attempt < attempts; attempt++) {
      const a = v10Setup(day, attempt, { tech: false });
      const b = v10Setup(day, attempt, { tech: true });
      control.push({ setup: a, result: solve(a) });
      tech.push({ setup: b, result: solve(b) });
    }
  }
  const changed = tech.filter((entry, index) => entry.result.best !== control[index].result.best
    || entry.result.optimalIds.join() !== control[index].result.optimalIds.join()).length;
  output.compare = [v10Report('Control on v10 phases, unscreened', control, control.length), v10Report('Tech on v10 phases, unscreened', tech, tech.length)];
  console.log(`\nTech changed the best score or optimal cards on ${changed}/${tech.length} shops.`);
}

if (mode === 'v10calendar') {
  const dates = args.holdout ? days('2028-01-01', 120, 3) : calendar;
  const entries = [];
  const attempts = [];
  for (const day of dates) {
    const published = v10Published(day);
    if (published.result) { entries.push(published); attempts.push(published.attempt); }
  }
  const leversChanged = ['backup', 'fit', 'prices', 'payout', 'min'].some(key => key in leverArgs);
  if (!args.holdout && !leversChanged) {
    for (const day of dates.slice(0, 20)) {
      const published = v10Published(day);
      if (!published.result) continue;
      const draft = T.dailyDraft(day, '10');
      if (draft.shop.map(card => card.id).join() !== published.setup.shop.map(card => card.id).join()
        || Math.round(draft.benchmark.best * 10) !== published.result.best) throw new Error(`Harness disagrees with dailyDraft on ${day}`);
    }
  }
  output.calendar = v10Report(args.holdout ? 'Published v10, 2028 holdout' : 'Published v10, 2027', entries, dates.length);
  console.log(`  median screening attempt ${median(attempts)}, distinct shops ${new Set(entries.map(({ setup }) => setup.shop.map(card => card.id).join())).size}`);
}

if (mode === 'v10fallbacks') {
  // The first fallback key per encounter that passes the full screen, matching team.js's fallback seeds.
  const found = T.bosses.map((boss, index) => {
    for (let attempt = 0; attempt < 2000; attempt++) {
      const day = days('2027-01-01', 730).find(date => bossIndexFor(date) === index);
      const setup = v10Setup(day, attempt);
      const seed = value => hashSeed(`draft:10:fallback:${index}:${attempt}:${value}`);
      const middle = seed('middle') % 3;
      const { missions, approaches } = T.techMissions(index, middle);
      const cards = T.techCatalog.filter(card => card.id !== boss.boss);
      const shop = T.draftShop(cards, seed, [6, 6, 4]);
      const phase = mission => ({ name: mission.name, weights: mission.weights, ...(mission.rule ? { rule: mission.rule } : {}) });
      const candidate = { ...setup, shop, budget: T.hardDraftBudget(shop, seed('budget')),
        phases: [phase(approaches[0]), phase(missions[1]), phase(missions[2])], alt: phase(approaches[1]) };
      if (!v10Screen(candidate).reasons.length) return attempt;
    }
    return null;
  });
  console.log(JSON.stringify(found));
}

if (mode === 'v9calendar') {
  const entries = calendar.map(day => {
    const draft = T.dailyDraft(day, '9');
    const setup = { ...encounter(bossIndexFor(day), []), schema: [], payout: 'current', budget: draft.budget,
      shop: draft.shop.map(card => baseCards.find(base => base.id === card.id)) };
    return { setup, result: solve(setup) };
  });
  output.v9 = v10Report('Published v9, 2027', entries, calendar.length);
}

if (args.json) fs.writeFileSync(args.json, JSON.stringify(output, (key, value) => typeof value === 'function' ? undefined : value, 2));
