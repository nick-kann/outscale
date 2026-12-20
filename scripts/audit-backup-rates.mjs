import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import * as baseline from '../src/team-draft/team.js';

const [rate = '8', mode = 'regenerate', start = '2027-01-01', days = '365'] = process.argv.slice(2);
const version = '15';
const denominator = Number(rate);
const count = Number(days);
const startTime = Date.parse(start);
assert.ok([6, 8, 10].includes(denominator) && ['matched', 'regenerate', 'verify', 'cards'].includes(mode)
  && /^\d{4}-\d{2}-\d{2}$/.test(start) && Number.isFinite(startTime) && Number.isSafeInteger(count) && count > 0,
'Usage: node scripts/audit-backup-rates.mjs [6|8|10] [matched|regenerate|verify|cards] [YYYY-MM-DD] [days]');

// Load a private copy of the production engine with one scoring change. Keep
// Green Goblin's explicit first-backup boost at 1/4 in every experiment.
const teamUrl = new URL('../src/team-draft/team.js', import.meta.url);
let engine = await readFile(teamUrl, 'utf8');
function replaceOnce(before, after) {
  assert.equal(engine.split(before).length, 2, `Expected exactly one match for ${before}`);
  engine = engine.replace(before, after);
}
replaceOnce('firstBackupBoost && rank === 1 ? 4 : 8 ** rank', `firstBackupBoost && rank === 1 ? 4 : ${denominator} ** rank`);
replaceOnce('onLineup?.(total, a | b | c)', 'onLineup?.(total, a | b | c, a, b, c)');
engine = engine.replace(/from '(\.{1,2}\/[^']+)'/g, (_, relative) => `from '${new URL(relative, teamUrl).href}'`);
const { dailyDraft, lineupScores, scoreTeam } = await import('data:text/javascript;base64,'
  + Buffer.from(engine + '\nexport { lineupScores };').toString('base64'));

const atDay = offset => new Date(startTime + offset * 86_400_000).toISOString().slice(0, 10);
const split = (shop, priceTest) => shop.reduce((mask, card, index) => priceTest(card.price) ? mask | (1 << index) : mask, 0);
const multiple = mask => Boolean(mask & (mask - 1));

function benchmark(draft, onLineup) {
  const { shop, missions, budget, version, approaches, alternateFinale } = draft;
  return lineupScores(shop, missions, budget, version, approaches, alternateFinale, onLineup);
}

function verify(draft) {
  const { shop, budget, approaches } = draft;
  const scores = new Uint32Array(451);
  const covered = new Uint32Array(451);
  const groups = [[], [], []];
  const approachBests = [0, 0];
  let best = 0;
  let bestIsGreen = false;
  function visit(startIndex, money) {
    if (money < budget) {
      const lineups = approaches.map((_, index) => scoreTeam(draft, groups, index));
      const totals = lineups.map(lineup => Math.round(lineup.total * 10));
      const total = Math.max(...totals);
      scores[total]++;
      if (groups.every(group => group.length)) covered[total]++;
      for (let i = 0; i < totals.length; i++) {
        if (totals[i] > totals[1 - i]) approachBests[i] = Math.max(approachBests[i], totals[i]);
      }
      const green = lineups.some((lineup, index) => totals[index] === total && lineup.scores.every(score => score >= 12));
      if (total > best) bestIsGreen = green;
      else if (total === best) bestIsGreen ||= green;
      best = Math.max(best, total);
    }
    for (let i = startIndex; i < shop.length && shop[i].price <= money; i++) {
      for (const group of groups) {
        group.push(shop[i].id);
        visit(i + 1, money - shop[i].price);
        group.pop();
      }
    }
  }
  visit(0, budget);
  const b = benchmark(draft);
  assert.equal(b.best, best / 10, draft.day);
  assert.equal(b.tiedBest, scores[best], draft.day);
  assert.equal(b.nearBest, scores.slice(best - 10, best + 1).reduce((sum, item) => sum + item, 0), draft.day);
  assert.equal(b.bestIsGreen, bestIsGreen, draft.day);
  assert.deepEqual(b.approachBests, approachBests.map(score => score / 10), draft.day);
  assert.deepEqual(b.threePhaseScores, [...covered.entries()].filter(([, n]) => n).map(([score, n]) => [score / 10, n]));
  const revealed = scoreTeam(draft, b.bestLineup.picks, b.bestLineup.approach);
  assert.equal(revealed.total, b.best);
}

if (mode === 'verify') {
  // One complete rotation covers the reserve, first-backup boost, and alternate-finale rules.
  const fallbackFailures = [];
  for (let i = 0; i < 16; i++) {
    const day = atDay(i);
    const draft = baseline.dailyDraft(day, version);
    if (denominator === 8) assert.deepEqual(benchmark(draft), draft.benchmark);
    verify(draft);
    try { dailyDraft(day, draft.version, 576); }
    catch (error) {
      if (!error.message.startsWith('Invalid all-green fallback shop')) throw error;
      fallbackFailures.push(draft.missions[2].key);
    }
  }
  console.log(JSON.stringify({ version, denominator, verified: 16, fallbackFailures }));
  process.exit(0);
}

if (mode === 'cards') {
  const candidates = {
    '35-apocalypse': { price: 6, signature: { stat: 0, rating: 7 } },
    '397-kyle-rayner': { price: 6, signature: { stat: 2, rating: 6 } },
    '527-professor-x': { price: 4, signature: { stat: 4, rating: 6 } },
  };
  const results = {};
  for (let offset = 0; offset < count; offset++) {
    const draft = baseline.dailyDraft(atDay(offset), version);
    for (const [id, { price, signature }] of Object.entries(candidates)) {
      const card = draft.shop.find(pick => pick.id === id);
      if (!card) continue;
      const stats = card.stats.map((rating, i) => i === signature.stat ? signature.rating : rating);
      const variants = { control: card, price: { ...card, price }, signature: { ...card, stats } };
      const comparisons = results[id] ??= { original: card.stats, signature, oldPrice: card.price, trialPrice: price, variants: {} };
      for (const [label, variant] of Object.entries(variants)) {
        // The solver assumes price order whenever it stops at an unaffordable card.
        const shop = draft.shop.map(pick => pick.id === id ? variant : pick)
          .sort((a, b) => a.price - b.price || a.name.localeCompare(b.name, 'en'));
        const bit = 1 << shop.indexOf(variant);
        let included = 0;
        let excluded = 0;
        const b = benchmark({ ...draft, shop }, (total, mask) => {
          if (mask & bit) included = Math.max(included, total);
          else excluded = Math.max(excluded, total);
        });
        const best = Math.round(b.best * 10);
        const totals = comparisons.variants[label] ??= { seen: 0, nearBest: 0, optimal: 0, mustPick: 0, allGreen: 0 };
        totals.seen++;
        totals.nearBest += Number(included >= best - 10);
        totals.optimal += Number(included === best);
        totals.mustPick += Number(excluded < best - 10);
        totals.allGreen += Number(b.bestIsGreen);
      }
    }
  }
  console.log(JSON.stringify({ version, denominator, start, days: count, candidates: results }, null, 2));
  process.exit(0);
}

const report = {
  version, denominator, mode, start, days: count, allGreen: 0, closest: 0, fallback: 0, failed: [],
  approachGap: 0, manyNear: 0, manyTies: 0, below38: 0, mustPickInstances: 0,
  affordable: 0, premium: 0, stack: 0, cheapStack: 0, solo: 0, soloAndStack: 0, stackOptimal: 0,
  cards: {}, encounters: {},
};
const bestScores = [];
const attempts = [];
for (let offset = 0; offset < count; offset++) {
  const day = atDay(offset);
  let draft;
  try { draft = mode === 'matched' ? baseline.dailyDraft(day, version) : dailyDraft(day, version); }
  catch (error) {
    if (!error.message.startsWith('Invalid all-green fallback shop')) throw error;
    report.failed.push({ day, error: error.message });
    continue;
  }
  const { shop } = draft;
  const b = mode === 'matched' && denominator !== 8 ? benchmark(draft) : draft.benchmark;
  const best = Math.round(b.best * 10);
  const revealed = scoreTeam(draft, b.bestLineup.picks, b.bestLineup.approach);
  assert.equal(revealed.total, b.best, day);
  assert.equal(revealed.scores.every(score => score >= 12), b.bestIsGreen, day);
  if (mode === 'regenerate') {
    assert.ok(b.bestIsGreen, day);
    report.closest += Number(draft.screened === false);
    report.fallback += Number(draft.attempt === 576);
    attempts.push(draft.attempt);
  }
  report.allGreen += Number(b.bestIsGreen);
  bestScores.push(b.best);
  const gap = Math.round((b.best - Math.min(...b.approachBests)) * 10) > 15;
  report.approachGap += Number(gap);
  report.manyNear += Number(b.nearBest > 10);
  report.manyTies += Number(b.tiedBest > 3);
  report.below38 += Number(b.best < 38);
  const encounter = report.encounters[draft.missions[2].key] ??= { days: 0, approachGap: 0, wins: [0, 0] };
  encounter.days++;
  encounter.approachGap += Number(gap);
  encounter.wins[0] += Number(b.approachBests[0] > b.approachBests[1]);
  encounter.wins[1] += Number(b.approachBests[1] > b.approachBests[0]);
  const premiumMask = split(shop, price => price >= 6);
  const cheapMask = split(shop, price => price <= 3);
  let optimal = 0;
  let nearBest = 0;
  let mustPick = (1 << shop.length) - 1;
  let affordable = false;
  let premium = false;
  let stack = false;
  let cheapStack = false;
  let solo = false;
  let stackOptimal = false;
  const bestByCard = new Int16Array(shop.length);
  benchmark(draft, (total, mask, a, b, c) => {
    for (let bits = mask; bits; bits &= bits - 1) {
      const index = 31 - Math.clz32(bits & -bits);
      bestByCard[index] = Math.max(bestByCard[index], total);
    }
    if (total < best - 10) return;
    const stacked = multiple(a) || multiple(b) || multiple(c);
    if (total === best) {
      optimal |= mask;
      stackOptimal ||= stacked;
    }
    mustPick &= mask;
    nearBest |= mask;
    premium ||= Boolean(mask & premiumMask);
    affordable ||= !(mask & premiumMask);
    if (a && b && c) {
      stack ||= stacked;
      solo ||= !stacked;
      cheapStack ||= (multiple(a) && !(a & ~cheapMask)) || (multiple(b) && !(b & ~cheapMask)) || (multiple(c) && !(c & ~cheapMask));
    }
  });
  for (const [key, value] of Object.entries({ affordable, premium, stack, cheapStack, solo, stackOptimal, soloAndStack: solo && stack })) {
    report[key] += Number(value);
  }
  shop.forEach(({ id, price, name }, index) => {
    const card = report.cards[id] ??= { name, price, seen: 0, nearBest: 0, optimal: 0, mustPick: 0, gaps: [] };
    card.seen++;
    card.nearBest += Number(Boolean(nearBest & (1 << index)));
    card.optimal += Number(Boolean(optimal & (1 << index)));
    const mandatory = Number(Boolean(mustPick & (1 << index)));
    card.mustPick += mandatory;
    report.mustPickInstances += mandatory;
    card.gaps.push((best - bestByCard[index]) / 10);
  });
}
function distribution(samples) {
  samples.sort((a, b) => a - b);
  const n = samples.length;
  return n ? { min: samples[0], median: (samples[Math.floor((n - 1) / 2)] + samples[Math.floor(n / 2)]) / 2, max: samples.at(-1) } : null;
}
report.best = distribution(bestScores);
report.attempts = distribution(attempts);
for (const card of Object.values(report.cards)) card.gaps = distribution(card.gaps);
console.log(JSON.stringify(report, null, 2));
