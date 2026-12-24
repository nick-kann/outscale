import { test } from 'node:test';
import assert from 'node:assert/strict';
import { affectedByBossRule, auditDraftLineups, dailyDraft, DOOMSDAY_DAY, DOOMSDAY_VERSION, draftMissions, draftRosterSize, draftShareText, draftStatGuide, draftStats, encodeLineup, isBossCounter, lineupTopPercent, missionOutcome, readChallenge, scoreTeam, TEAM_VERSION, usesAllGreenScreen } from '../src/team-draft/team.js';
import { cloudTeam, FOG_DOOMSDAY_VERSION, FULL_TEAM_DOOMSDAY_VERSION, ORIGINAL_DOOMSDAY_VERSION } from '../src/team-draft/doomsday-draft.js';
import { drawDraftSprite, hasDraftSprite, playDraft } from '../src/playback/draft-playback.js';
import { hasBitmapSprite } from '../src/playback/draft-bitmap-sprites.js';
import { draftEffect, hasDraftEffect, playbackAction } from '../src/playback/draft-effects.js';
import { CHARACTERS } from '../src/roster/characters.js';
import { v12Cards, v12DraftOnlyCharacters, v12ShopPortraits } from '../src/team-draft/draft-roster-v12.js';

function fullSpend(draft, start = 0, remaining = draft.budget) {
  if (remaining === 0) return [];
  for (let index = start; index < draft.shop.length; index++) {
    const card = draft.shop[index];
    if (card.price > remaining || card.price > 5) break;
    const rest = fullSpend(draft, index + 1, remaining - card.price);
    if (rest) return [card.id, ...rest];
  }
  return null;
}

test('version 10 shops cover the expanded roster and always offer an affordable three-phase draft', () => {
  const budgets = new Set();
  const seen = new Set();
  const encounters = new Set();
  const middles = new Set();
  const shops = new Set();
  let closest = 0;
  for (let i = 0; i < 365; i++) {
    const day = new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10);
    const draft = dailyDraft(day, '10');
    budgets.add(draft.budget);
    encounters.add(draft.missions[2].key);
    middles.add(draft.missions[1].name);
    assert.equal(new Set(draft.shop.map(card => card.id)).size, 18);
    assert.deepEqual([3, 5, Infinity].map((max, tier) => draft.shop.filter(card => card.price <= max && card.price > [0, 3, 5][tier]).length), [8, 6, 4]);
    shops.add(draft.shop.map(card => card.id).join());
    assert.equal(draft.missions.length, 3);
    assert.equal(draft.missions.filter(mission => mission.boss).length, 1);
    assert.equal(draft.missions.filter(mission => mission.rule).length, 1);
    assert.equal(draft.approaches.length, 2);
    assert.notDeepEqual(draft.approaches[0].weights, draft.approaches[1].weights);
    assert.ok([...draft.approaches, ...draft.missions].every(option => option.weights.length === 6
      && option.weights.reduce((sum, weight) => sum + weight, 0) === 6));
    assert.ok(draft.shop.filter(card => affectedByBossRule(draft.missions[2], card)).length >= 2);
    assert.ok(draft.benchmark.tiedBest >= 1 && draft.benchmark.nearBest >= draft.benchmark.tiedBest, day);
    // A day with no passing shop keeps the closest one it tried.
    if (draft.screened === false) closest++;
    else {
      assert.ok(draft.benchmark.tiedBest <= 3 && draft.benchmark.nearBest <= 10, day);
      assert.ok(draft.benchmark.best >= 38, day);
      assert.equal(draft.benchmark.coversAllPhases, true, day);
      assert.ok(draft.benchmark.approachBests.every(score => Math.round((draft.benchmark.best - score) * 10) <= 15), day);
    }
    assert.ok(!draft.shop.some(card => card.id === draft.missions[2].boss));
    assert.ok(hasDraftSprite(draft.missions[2].boss));
    assert.ok(hasDraftEffect(draft.missions[2].boss), `Missing boss effect for ${draft.missions[2].boss}`);
    for (const card of draft.shop) {
      assert.ok(card.name && hasDraftSprite(card.id));
      assert.equal(new URL(card.image).protocol, 'https:', card.id);
      assert.ok(hasBitmapSprite(card.id), `${card.name} is missing its bitmap sprite`);
      assert.ok(hasDraftEffect(card.id), `${card.name} is missing its playback effect`);
      assert.ok(card.stats.length === 6 && card.stats.every(value => Number.isInteger(value) && value >= 1 && value <= 7));
      seen.add(card.id);
    }
    const funded = fullSpend(draft);
    assert.ok(funded?.length >= 3, day);
    const [first, second, ...third] = funded;
    assert.equal(scoreTeam(draft, [[first], [second], third]).spent, draft.budget);
  }
  assert.deepEqual([...budgets].sort((a, b) => a - b), [12, 13, 14]);
  assert.equal(seen.size, draftRosterSize('10'));
  assert.equal(draftRosterSize('10'), 129);
  assert.equal(draftRosterSize('9'), 89);
  assert.equal(encounters.size, 12);
  assert.ok(middles.size >= 30, `only ${middles.size} phase-two variants appeared`);
  assert.equal(shops.size, 365);
  assert.ok(closest <= 36, `${closest} days kept the closest shop`);

  // Compare the drawing geometry with colors omitted. A recolored copy
  // alone would produce an identical trace.
  const footprints = new Set();
  for (const id of seen) {
    const footprint = [];
    const ctx = Object.fromEntries(['fillRect', 'save', 'restore', 'translate', 'scale', 'rotate', 'transform']
      .map(method => [method, (...args) => footprint.push([method, ...args])]));
    drawDraftSprite(ctx, id, 0, 0, 1, 'idle', 0);
    const trace = JSON.stringify(footprint);
    assert.ok(!footprints.has(trace), `${id} duplicates another draft sprite's geometry`);
    footprints.add(trace);
  }
});

test('multiple picks contribute in one phase, other phases score zero, and over-budget or duplicate squads are rejected', () => {
  const shop = [
    { id: 'anchor', price: 8, stats: [5,5,5,5,5] },
    { id: 'specialist', price: 2, stats: [4,4,4,4,4] },
    { id: 'backup', price: 2, stats: [3,3,3,3,3] },
    { id: 'reserve', price: 2, stats: [1,1,1,1,1] },
  ];
  const draft = { version: '4', budget: 14, shop, missions: Array(3).fill({ primary: 0, secondary: 1 }) };
  const stacked = scoreTeam(draft, [['backup', 'anchor', 'specialist', 'reserve'], [], []]);
  assert.deepEqual(stacked.scores, [15, 0, 0]);
  assert.deepEqual(stacked.phases[0].contributions.map(({ card, points }) => [card.id, points]), [
    ['anchor', 15], ['specialist', 0], ['backup', 0], ['reserve', 0],
  ]);
  assert.equal(stacked.phases[0].contributions[1].capReduction, 6);
  const distributed = scoreTeam(draft, [['anchor'], ['specialist'], ['backup', 'reserve']]);
  assert.deepEqual(distributed.scores, [15, 12, 11]);
  assert.equal(distributed.total, 38);
  assert.equal(scoreTeam(draft, [[], [], []]), null);
  assert.equal(scoreTeam(draft, [['anchor'], ['anchor'], []]), null);
  assert.equal(scoreTeam({ ...draft, budget: 9 }, [['anchor'], ['specialist'], []]), null);
});

test('hard draft requires full funding and gives low-fit stacking a small payoff', () => {
  const shop = [
    { id: 'anchor', price: 6, stats: [5,5,5,5,5] },
    { id: 'specialist', price: 3, stats: [4,4,4,4,4] },
    { id: 'backup', price: 3, stats: [3,3,3,3,3] },
    { id: 'reserve', price: 2, stats: [1,1,1,1,1] },
  ];
  const draft = { version: '6', budget: 14, shop, missions: Array(3).fill({ weights: [3,2,1,0,0] }) };
  assert.equal(scoreTeam(draft, [['anchor'], ['specialist'], ['backup']]), null);
  assert.equal(scoreTeam({ ...draft, budget: 13 }, [['anchor'], ['specialist'], ['backup', 'reserve']]), null);
  const result = scoreTeam(draft, [['anchor'], ['specialist'], ['backup', 'reserve']]);
  assert.deepEqual(result.scores, [15, 10.8, 7.7]);
  assert.equal(result.total, 33.5);
  assert.deepEqual(result.phases[2].contributions.map(({ points }) => points), [7.2, 0.5]);
  assert.deepEqual(scoreTeam(draft, [['anchor'], ['specialist', 'backup', 'reserve'], []]).scores, [15, 12.7, 0]);
});

test('elite ratings distinguish speed specialists and keep a phase out of 15', () => {
  const cards = new Map();
  for (let i = 0; i < 31; i++) {
    const day = new Date(Date.UTC(2027, 0, i + 1)).toISOString().slice(0, 10);
    for (const card of dailyDraft(day, '11').shop) cards.set(card.id, card);
  }
  const flash = cards.get('265-flash-ii');
  const nightcrawler = cards.get('490-nightcrawler');
  assert.equal(flash.stats[1], 7);
  assert.equal(nightcrawler.stats[1], 5);
  const sprint = { version: '11', shop: [flash, nightcrawler], missions: [{ weights: [0,6,0,0,0] }] };
  assert.deepEqual(scoreTeam({ ...sprint, budget: flash.price }, [[flash.id]]).scores, [15]);
  assert.deepEqual(scoreTeam({ ...sprint, budget: nightcrawler.price }, [[nightcrawler.id]]).scores, [13.5]);
  assert.deepEqual(scoreTeam({ ...sprint, budget: flash.price + nightcrawler.price }, [[flash.id, nightcrawler.id]]).scores, [15]);
});

test('version 10 adds Tech, pays fit directly, and gives backups an eighth', () => {
  assert.deepEqual(draftStats(TEAM_VERSION), ['Power', 'Speed', 'Defense', 'Tactics', 'Utility', 'Tech']);
  assert.deepEqual(draftStats('9'), ['Power', 'Speed', 'Defense', 'Tactics', 'Utility']);
  assert.match(draftStatGuide(TEAM_VERSION)[5], /computers/);
  assert.doesNotMatch(draftStatGuide(TEAM_VERSION)[4], /tools/);
  const hacker = { id: 'hacker', price: 2, stats: [1,1,1,1,1,7] };
  const brawler = { id: 'brawler', price: 2, stats: [7,1,1,1,1,1] };
  const phase = { weights: [0,0,0,0,0,6] };
  const draft = { version: TEAM_VERSION, budget: 4, shop: [hacker, brawler], missions: [phase] };
  assert.deepEqual(scoreTeam(draft, [[hacker.id]]).scores, [15]);
  assert.deepEqual(scoreTeam(draft, [[brawler.id]]).scores, [3]);
  const pair = scoreTeam({ ...draft, missions: [{ weights: [3,0,0,0,0,3] }] }, [[hacker.id, brawler.id]]);
  assert.deepEqual(pair.phases[0].contributions.map(({ points }) => points), [9, 1.1]);
});

test('draft generation reports rising progress, and links can reuse a built draft', () => {
  const progress = [];
  const draft = dailyDraft('2026-12-14', TEAM_VERSION, undefined, value => progress.push(value));
  assert.ok(progress.length > 0 && progress.every((value, index) => value >= 0 && value < 1 && (index === 0 || value > progress[index - 1])));
  const params = new URLSearchParams({ day: draft.day, v: TEAM_VERSION, team: encodeLineup(draft, [[draft.shop[0].id], [], []]) });
  assert.deepEqual(readChallenge(params, draft), readChallenge(params));
});

test('a recorded attempt rebuilds the same daily draft', () => {
  for (const day of ['2027-02-01', '2027-06-15']) {
    const draft = dailyDraft(day);
    assert.ok(Number.isInteger(draft.attempt));
    assert.deepEqual(dailyDraft(day, TEAM_VERSION, draft.attempt), draft);
  }
});

test('shared results show phase squares and the daily best, and the link replays the lineup without naming it', () => {
  const draft = dailyDraft('2027-02-01');
  const picks = [[draft.shop[0].id], [draft.shop[1].id, draft.shop[2].id], [draft.shop[9].id]];
  const result = scoreTeam(draft, picks, 1);
  const lines = draftShareText(draft, result, picks, 1, 'https://example.github.io/outscale/').split('\n');
  assert.equal(lines[0], 'OUTSCALE');
  assert.equal(lines[1], `2027-02-01 · ${result.total}/${draft.benchmark.best} daily best · Top ${lineupTopPercent(draft, result.total)}% of three-phase lineups`);
  const legacyText = draftShareText({ ...draft, benchmark: undefined }, result, picks, 1, 'https://example.github.io/outscale/');
  assert.equal(legacyText.split('\n')[1], `2027-02-01 · ${result.total}/45`);
  assert.match(lines[2], /^(🟩|🟨|🟥){3}$/u);
  assert.ok(picks.flat().every(id => !lines[3].includes(id)));
  for (const approach of [0, 1]) {
    const original = scoreTeam(draft, picks, approach);
    const text = draftShareText(draft, original, picks, approach, 'https://example.github.io/outscale/');
    const link = new URL(text.split('\n').at(-1));
    assert.equal(link.pathname, '/outscale/');
    assert.ok(link.searchParams.has('og'));
    assert.equal(link.searchParams.has('approach'), false);
    assert.match(link.searchParams.get('team'), /^\.[A-Za-z0-9_-]+$/);
    const challenge = readChallenge(link.searchParams, draft);
    assert.deepEqual(challenge, { day: draft.day, ids: picks, version: TEAM_VERSION, ...(approach ? { approach } : {}) });
    assert.deepEqual(scoreTeam(draft, challenge.ids, challenge.approach), original);
  }
  const invalid = new URL(lines[3]).searchParams;
  invalid.set('approach', '1');
  assert.equal(readChallenge(invalid, draft), null);
  invalid.delete('approach');
  invalid.set('team', '.A');
  assert.equal(readChallenge(invalid, draft), null);
});

test('the top percentage includes ties and rounds up', () => {
  const draft = { benchmark: { threePhaseScores: [[30, 88], [35, 10], [40, 3]] } };
  assert.equal(lineupTopPercent(draft, 30), 100);
  assert.equal(lineupTopPercent(draft, 35), 13);
  assert.equal(lineupTopPercent(draft, 37), 3);
  assert.equal(lineupTopPercent(draft, 40), 3);
  assert.equal(lineupTopPercent(draft, 41), 0.1);
  assert.equal(lineupTopPercent({}, 40), null);
});

test('ranks in the top 1% include ties and round up to tenths in shared results', () => {
  const draft = dailyDraft('2027-02-01');
  const picks = [[draft.shop[0].id], [draft.shop[1].id], [draft.shop[2].id]];
  const result = scoreTeam(draft, picks);
  const score = result.total;
  for (const [count, expected] of [[1, '0.1'], [40, '0.4'], [41, '0.5'], [100, '1.0'], [101, '2']]) {
    const threePhaseScores = [[score - 1, 10000 - count], [score, count]];
    const ranked = { ...draft, benchmark: { ...draft.benchmark, threePhaseScores } };
    assert.equal(lineupTopPercent(ranked, score), Number(expected));
    const text = draftShareText(ranked, result, picks, 0, 'https://example.com/');
    assert.ok(text.includes(`Top ${expected}% of three-phase lineups`));
  }
});

test('friend links preserve grouped phase assignments and reject invalid lineups', () => {
  const day = '2026-12-12';
  const draft = dailyDraft(day);
  assert.deepEqual(dailyDraft(day), draft);
  const [a, b, ...rest] = fullSpend(draft);
  const ids = [[a, b], [], rest];
  const params = new URLSearchParams({ day, v: TEAM_VERSION, team: encodeLineup(draft, ids) });
  assert.deepEqual(readChallenge(params), { day, ids, version: TEAM_VERSION });
  params.set('team', `${a};${a};${rest.join(',')}`);
  assert.equal(readChallenge(params), null);
  params.set('team', `${a},invalid-id;;${b}`);
  assert.equal(readChallenge(params), null);
  params.set('team', [a, b, ...rest].join(','));
  assert.equal(readChallenge(params), null);
  params.set('team', ';;');
  assert.equal(readChallenge(params), null);
  const underspent = [[a], [], []];
  params.set('team', encodeLineup(draft, underspent));
  assert.deepEqual(readChallenge(params), { day, ids: underspent, version: TEAM_VERSION });
  params.set('approach', '1');
  assert.deepEqual(readChallenge(params), { day, ids: underspent, version: TEAM_VERSION, approach: 1 });
  params.set('approach', '2');
  assert.equal(readChallenge(params), null);
});

test('the budget is a ceiling for current drafts and an exact spend for v7', () => {
  const draft = dailyDraft('2026-12-12');
  const card = draft.shop[0];
  const lineup = [[], [card.id], []];
  assert.equal(scoreTeam(draft, lineup).spent, card.price);
  assert.equal(scoreTeam({ ...draft, budget: card.price - 1 }, lineup), null);
  assert.equal(scoreTeam({ ...draft, version: '7' }, lineup), null);
});

test('boss penalties apply only to marked picks in the finale', () => {
  const marked = { id: '70-example', price: 6, stats: [4,4,4,4,4] };
  const clean = { id: 'other', price: 6, stats: [4,4,4,4,4] };
  const phase = { weights: [3,2,1,0,0] };
  const finale = { ...phase, rule: { ids: new Set(['70']) } };
  const draft = { version: TEAM_VERSION, budget: 12, shop: [marked, clean], missions: [phase, phase, finale] };
  const result = scoreTeam(draft, [[clean.id], [], [marked.id]]);
  assert.deepEqual(result.scores, [12, 0, 10]);
  assert.equal(result.phases[2].contributions[0].penalty, 2);
  assert.equal(scoreTeam(draft, [[marked.id], [], [clean.id]]).total, 24);
});

test('the chosen route changes phase one without moving characters or changing later scores', () => {
  const card = { id: 'specialist', price: 4, stats: [1,7,1,1,1] };
  const phase = { weights: [0,6,0,0,0] };
  const alternate = { weights: [3,0,3,0,0] };
  const draft = { version: TEAM_VERSION, budget: 12, shop: [card],
    missions: [phase, phase, phase], approaches: [phase, alternate] };
  const lineup = [[card.id], [], []];
  assert.deepEqual(scoreTeam(draft, lineup, 0).scores, [15, 0, 0]);
  assert.deepEqual(scoreTeam(draft, lineup, 1).scores, [3, 0, 0]);
  assert.equal(scoreTeam(draft, lineup, 2), null);
});

for (const [version, day, boss] of [
  ['11', '2027-01-08', 'Green Goblin'], ['11', '2027-01-10', 'Ultron'],
  ['11', '2027-01-11', 'Kingpin'], ['11', '2027-01-13', 'Loki'],
  ['12', '2027-01-10', 'Ultron'], ['12', '2027-01-13', 'Loki'],
  ['13', '2027-01-08', 'Green Goblin'], ['13', '2027-01-10', 'Ultron'],
  ['13', '2027-01-11', 'Kingpin'], ['13', '2027-01-13', 'Loki'],
  ['14', '2027-01-13', 'Loki'],
  ['15', '2027-01-02', 'Magneto'],
  ['16', '2027-01-04', 'Carnage'],
  ['16', '2027-01-09', 'Poison Ivy'],
  ['17', '2027-01-02', 'Magneto'], ['17', '2027-01-06', 'Darkseid'],
  ['17', '2027-01-07', 'Doctor Doom'], ['17', '2027-01-10', 'Ultron'],
  ['17', '2027-01-15', 'Thanos'], ['17', '2027-01-21', 'Bane'],
  ['17', '2027-01-29', 'Loki'],
  [ORIGINAL_DOOMSDAY_VERSION, DOOMSDAY_DAY, 'Doctor Doom'],
]) test(`v${version} benchmark matches exhaustive scoring for ${boss}`, () => {
  const draft = dailyDraft(day, version);
  assert.equal(draft.boss, boss);
  assert.ok(hasDraftSprite(draft.missions[2].boss));
  assert.ok(hasDraftEffect(draft.missions[2].boss));
  assert.ok(!draft.shop.some(card => card.id === draft.missions[2].boss));
  const scores = [];
  const groups = [[], [], []];
  const approachBests = [0, 0];
  const nearLineups = [];
  const threePhase = new Map();
  function enumerate(start, money) {
    if (money < draft.budget) {
      const totals = [0, 1].map(approach => Math.round(scoreTeam(draft, groups, approach).total * 10));
      scores.push(Math.max(...totals));
      if (Number(version) >= 14 && Math.max(...totals) >= Math.round(draft.benchmark.best * 10) - 10) {
        nearLineups.push({ total: Math.max(...totals), ids: groups.flat() });
      }
      if (groups.every(group => group.length)) threePhase.set(Math.max(...totals), (threePhase.get(Math.max(...totals)) ?? 0) + 1);
      for (const approach of [0, 1]) {
        if (totals[approach] > totals[1 - approach]) approachBests[approach] = Math.max(approachBests[approach], totals[approach]);
      }
    }
    for (let index = start; index < draft.shop.length; index++) {
      const { id, price } = draft.shop[index];
      if (price > money) break;
      for (const group of groups) {
        group.push(id);
        enumerate(index + 1, money - price);
        group.pop();
      }
    }
  }
  enumerate(0, draft.budget);
  const best = scores.reduce((highest, score) => Math.max(highest, score), 0);
  const { bestLineup, bestIsGreen, threePhaseScores, ...summary } = draft.benchmark;
  assert.deepEqual(summary, {
    best: best / 10,
    tiedBest: scores.filter(score => score === best).length,
    nearBest: scores.filter(score => score >= best - 10).length,
    approachBests: approachBests.map(score => score / 10),
    coversAllPhases: threePhase.has(best),
  });
  const revealed = scoreTeam(draft, bestLineup.picks, bestLineup.approach);
  assert.equal(Math.round(revealed.total * 10), best);
  if (usesAllGreenScreen(version)) {
    assert.equal(bestIsGreen, true);
    assert.ok(revealed.scores.every(score => missionOutcome(score).grade === 'clear'));
    const params = new URLSearchParams({ day, v: version, team: encodeLineup(draft, bestLineup.picks), approach: bestLineup.approach });
    assert.deepEqual(readChallenge(params, draft)?.ids, bestLineup.picks);
  }
  if (Number(version) >= 14) {
    const premium = new Set(draft.shop.filter(card => card.price >= 6).map(card => card.id));
    const ids = draft.shop.map(card => card.id);
    assert.deepEqual(auditDraftLineups(draft), {
      optimal: ids.filter(id => nearLineups.some(lineup => lineup.total === best && lineup.ids.includes(id))),
      nearBest: ids.filter(id => nearLineups.some(lineup => lineup.ids.includes(id))),
      mustPick: ids.filter(id => nearLineups.every(lineup => lineup.ids.includes(id))),
      affordable: nearLineups.some(lineup => !lineup.ids.some(id => premium.has(id))),
      premium: nearLineups.some(lineup => lineup.ids.some(id => premium.has(id))),
    });
  }
  assert.deepEqual(threePhaseScores, [...threePhase].sort((a, b) => a[0] - b[0]).map(([score, count]) => [score / 10, count]));
});

test('Doomsday promo picks fail all three phases and share a versioned lineup', () => {
  const draft = dailyDraft(DOOMSDAY_DAY, ORIGINAL_DOOMSDAY_VERSION);
  const picks = [['31-ant-man-ii'], ['196-cyclops'], ['659-thor']];
  const result = scoreTeam(draft, picks, 0);
  assert.equal(draft.shop.length, 18);
  assert.ok(draft.shop.every(card => hasDraftSprite(card.id) && hasDraftEffect(card.id)));
  assert.deepEqual(result.scores, [7.8, 6, 7.5]);
  assert.equal(result.spent, draft.budget);
  assert.deepEqual(result.scores.map(score => missionOutcome(score).grade), ['failed', 'failed', 'failed']);
  const text = draftShareText(draft, result, picks, 0, 'https://playoutscale.com/');
  assert.match(text, /Doomsday · 21\.3\/38\.1 challenge best/);
  assert.ok(text.includes('🟥🟥🟥'));
  const url = new URL(text.split('\n').at(-1));
  assert.deepEqual(readChallenge(url.searchParams)?.ids, picks);
  url.searchParams.set('day', '2026-12-22');
  assert.equal(readChallenge(url.searchParams), null);
});

test('the Doomsday cloud run fits the available cast and no lineup can clear a phase', () => {
  const draft = dailyDraft(DOOMSDAY_DAY, DOOMSDAY_VERSION);
  const picks = [['31-ant-man-ii'], cloudTeam, ['149-captain-america', '659-thor', 'sue-first-steps', '423-magneto']];
  const result = scoreTeam(draft, picks);
  assert.deepEqual(cloudTeam, ['251-falcon', 'johnny-first-steps', 'ben-first-steps', '714-winter-soldier', 'shuri']);
  assert.ok(draft.shop.every(card => hasDraftSprite(card.id) && hasDraftEffect(card.id)));
  assert.equal(result.spent, 48);
  assert.deepEqual(result.scores, [0, 3.5, 5.3]);
  assert.deepEqual(draft.missions[2].weights, [3, 3, 3, 3, 3, 3]);
  assert.ok(draft.shop.every((card, index) => !index || card.price >= draft.shop[index - 1].price));
  assert.equal(draft.shop.at(-1).id, '659-thor');
  assert.equal(draft.shop.length, 16);
  const removed = [['490-nightcrawler'], ['481-namor'], ['480-mystique']];
  assert.ok(removed.flat().every(id => !draft.shop.some(card => card.id === id)));
  const oldShop = dailyDraft(DOOMSDAY_DAY, FULL_TEAM_DOOMSDAY_VERSION);
  const oldLink = new URLSearchParams({ day: DOOMSDAY_DAY, v: FULL_TEAM_DOOMSDAY_VERSION, team: encodeLineup(oldShop, removed) });
  assert.deepEqual(readChallenge(oldLink)?.ids, removed);
  assert.equal(draft.benchmark, undefined);
  const fullShop = { ...draft, budget: draft.shop.reduce((sum, card) => sum + card.price, 0) };
  for (const approach of [0, 1]) {
    for (const phase of [0, 1, 2]) {
      // With this budget any legal assignment is a subset of the full shop in that phase.
      const assigned = [[], [], []];
      assigned[phase] = draft.shop.map(card => card.id);
      assert.equal(missionOutcome(scoreTeam(fullShop, assigned, approach).scores[phase]).grade, 'failed');
    }
  }
  const text = draftShareText(draft, result, picks, 0, 'https://playoutscale.com/');
  assert.match(text, /Doomsday · 8\.8\/45\n🟥🟥🟥/);
  assert.deepEqual(readChallenge(new URL(text.split('\n').at(-1)).searchParams)?.ids, picks);

  const previous = dailyDraft(DOOMSDAY_DAY, FOG_DOOMSDAY_VERSION);
  const previousPicks = [picks[0], cloudTeam, ['659-thor']];
  const previousResult = scoreTeam(previous, previousPicks);
  assert.deepEqual(previousResult.scores, [0, 3.5, 1.5]);
  const previousText = draftShareText(previous, previousResult, previousPicks, 0, 'https://playoutscale.com/');
  assert.deepEqual(readChallenge(new URL(previousText.split('\n').at(-1)).searchParams)?.ids, previousPicks);
});

for (const version of ['13', '14', '15', '16', '17']) test(`v${version} can rebuild a verified all-green backup shop for every encounter`, () => {
  const encounters = new Set();
  for (let index = 0; index < 16; index++) {
    const day = new Date(Date.UTC(2027, 0, index + 1)).toISOString().slice(0, 10);
    const draft = dailyDraft(day, version, 576);
    encounters.add(draft.missions[2].key);
    const { picks, approach } = draft.benchmark.bestLineup;
    const result = scoreTeam(draft, picks, approach);
    assert.equal(draft.screened, undefined);
    assert.equal(result.total, draft.benchmark.best);
    assert.ok(result.scores.every(score => missionOutcome(score).grade === 'clear'), day);
  }
  assert.equal(encounters.size, 16);
});

test('v15 rebalances Absolute Bane while the published v14 Ultron challenge retains its scoring', () => {
  const rebalance = dailyDraft('2027-01-02', '15');
  const currentBane = rebalance.shop.find(card => card.id === 'absolute-bane');
  assert.equal(currentBane.price, 5);
  assert.deepEqual(currentBane.stats, [5, 3, 6, 5, 2, 1]);

  const original = dailyDraft('2026-12-06', '14');
  const link = new URLSearchParams('day=2026-12-06&v=14&team=o--');
  const challenge = readChallenge(link, original);
  assert.deepEqual(challenge.ids, [['absolute-bane'], [], []]);
  const originalBane = original.shop.find(card => card.id === 'absolute-bane');
  assert.equal(originalBane.price, 6);
  assert.deepEqual(originalBane.stats, [6, 3, 6, 5, 2, 1]);
  assert.equal(scoreTeam(original, challenge.ids).total, 7.5);
});

test('v16 discounts Apocalypse and Kyle Rayner while v15 challenges retain their original prices', () => {
  for (const { id, stats, oldLink, newLink, oldTotal } of [
    {
      id: '35-apocalypse', stats: [6, 3, 6, 4, 5, 5],
      oldLink: 'day=2027-01-04&v=15&team=q--', newLink: 'day=2027-01-22&v=16&team=o--', oldTotal: 11.8,
    },
    {
      id: '397-kyle-rayner', stats: [5, 4, 5, 3, 7, 3],
      oldLink: 'day=2027-02-10&v=15&team=r--', newLink: 'day=2027-01-09&v=16&team=o--', oldTotal: 13.8,
    },
  ]) {
    for (const [query, price] of [[oldLink, 7], [newLink, 6]]) {
      const params = new URLSearchParams(query);
      const draft = dailyDraft(params.get('day'), params.get('v'));
      const challenge = readChallenge(params, draft);
      assert.deepEqual(challenge.ids, [[id], [], []]);
      const result = scoreTeam(draft, challenge.ids);
      assert.equal(result.spent, price);
      assert.deepEqual(result.team[0].stats, stats);
      if (price === 7) assert.equal(result.total, oldTotal);
    }
  }
});

test('v12 adds the expanded roster while preserving v11 challenge links', () => {
  const day = '2027-01-10';
  const original = dailyDraft(day, '11');
  const expanded = dailyDraft(day, '12');
  const additions = new Set(v12Cards.map(([id]) => id));
  assert.equal(additions.size, v12Cards.length);
  assert.equal(draftRosterSize('11'), 129);
  assert.equal(draftRosterSize('12'), 265);
  assert.ok(original.shop.every(card => !additions.has(card.id)));
  assert.ok(expanded.shop.some(card => additions.has(card.id)));
  const characters = new Map([...CHARACTERS, ...v12DraftOnlyCharacters].map(card => [card.id, card]));
  const portraits = new Set();
  for (const [id] of v12Cards) {
    assert.ok(hasDraftEffect(id), id);
    assert.ok(hasBitmapSprite(id), `${id} is missing its bitmap sprite`);
    const portrait = new URL(v12ShopPortraits[id] ?? characters.get(id)?.image);
    assert.equal(portrait.protocol, 'https:', id);
    assert.ok(!portraits.has(portrait.href), `${id} duplicates a shop portrait`);
    portraits.add(portrait.href);
  }
  for (const card of expanded.shop.filter(card => additions.has(card.id))) {
    assert.equal(card.image, v12ShopPortraits[card.id] ?? characters.get(card.id).image);
  }
  for (const draft of [original, expanded]) {
    const { picks, approach } = draft.benchmark.bestLineup;
    const params = new URLSearchParams({ day, v: draft.version, team: encodeLineup(draft, picks), approach });
    assert.deepEqual(readChallenge(params), { day, ids: picks, version: draft.version, ...(approach ? { approach } : {}) });
    assert.deepEqual(dailyDraft(day, draft.version, draft.attempt), draft);
  }
});

test('v11 boss rules change the rewards for assignments, approach and spending', () => {
  const hacker = { id: 'hacker', price: 4, stats: [4, 4, 4, 4, 4, 4] };
  const ally = { ...hacker, id: 'ally' };
  const runner = { id: 'runner', price: 3, stats: [1, 7, 1, 1, 1, 1] };
  const phase = { weights: [6, 0, 0, 0, 0, 0] };
  const draft = { version: '11', budget: 12, shop: [hacker, ally, runner], missions: [phase, phase, phase], approaches: [phase, phase] };
  const withTwist = twist => ({ ...draft, missions: [phase, phase, { ...phase, twist }] });
  const ultron = withTwist({ kind: 'override', ids: [hacker.id, ally.id] });
  assert.ok(isBossCounter(ultron.missions[2], hacker));
  assert.equal(scoreTeam(ultron, [[], [], [hacker.id, ally.id]]).phases[2].bossBonus, 1.5);
  assert.equal(scoreTeam(ultron, [[hacker.id], [], [runner.id]]).scores[2], 3);
  const goblin = scoreTeam(withTwist({ kind: 'backup' }), [[], [], [hacker.id, runner.id]]);
  assert.equal(goblin.phases[2].contributions[1].points, .8);
  assert.equal(goblin.phases[2].contributions[1].backupBonus, .4);
  const kingpin = withTwist({ kind: 'reserve' });
  assert.equal(scoreTeam(kingpin, [[hacker.id], [], []]).scores[2], 0);
  assert.equal(scoreTeam(kingpin, [[hacker.id], [ally.id], [runner.id]]).phases[2].bossBonus, 1);
  assert.equal(scoreTeam(kingpin, [[hacker.id], [], [runner.id]]).phases[2].bossBonus, 2);
  const loki = { ...draft, alternateFinale: { weights: [0, 6, 0, 0, 0, 0] } };
  assert.deepEqual(draftMissions(loki, 1).at(-1).weights, [0, 6, 0, 0, 0, 0]);
  assert.equal(scoreTeam(loki, [[], [], [runner.id]], 0).scores[2], 3);
  assert.equal(scoreTeam(loki, [[], [], [runner.id]], 1).scores[2], 15);
});

test('both Loki routes win on different shops and stay within the screening gap', () => {
  const winners = new Set();
  for (const day of ['2027-01-13', '2027-01-29', '2027-02-13', '2027-03-02']) {
    const draft = dailyDraft(day, '11');
    assert.equal(draft.boss, 'Loki');
    const { best, bestLineup, approachBests } = draft.benchmark;
    assert.ok(Math.round((best - Math.min(...approachBests)) * 10) <= 15, day);
    winners.add(bestLineup.approach);
  }
  assert.deepEqual(winners, new Set([0, 1]));
});

test('v11 cycles through all 16 encounters without consecutive repeats of a boss', () => {
  const date = Date.UTC(2027, 0, 1);
  const firstDay = date - (date / 86400000 % 16) * 86400000;
  let priorBoss;
  for (let cycle = 0; cycle < 2; cycle++) {
    const encounters = new Set();
    for (let slot = 0; slot < 16; slot++) {
      const day = new Date(firstDay + (cycle * 16 + slot) * 86400000).toISOString().slice(0, 10);
      const draft = dailyDraft(day, '11', 0);
      const boss = draft.missions[2];
      assert.notEqual(boss.boss, priorBoss, day);
      encounters.add(boss.key);
      priorBoss = boss.boss;
      assert.ok([...draftMissions(draft, 1), ...draft.approaches].every(phase => phase.weights.reduce((sum, w) => sum + w, 0) === 6));
    }
    assert.equal(encounters.size, 16);
  }
});

test('old challenges still use their original missions and outcome labels use the displayed score', () => {
  const day = '2026-12-12';
  const old = dailyDraft(day, '1');
  const ids = old.shop.slice(0, 3).map(card => card.id);
  assert.ok(old.missions.every(mission => !mission.boss));
  const previous = dailyDraft('2026-12-11', '2');
  const previousIds = ['60-bane', '717-wolverine', '38-aquaman'];
  assert.deepEqual(scoreTeam(previous, previousIds).scores, [10, 9, 12]);
  assert.deepEqual(readChallenge(new URLSearchParams({ day: previous.day, v: '2', team: previousIds.join(',') })),
    { day: previous.day, ids: previousIds, version: '2' });
  // This date's v4 shop contains new cards, so it catches accidental use of
  // the current pool when reading a v3 link.
  const legacy = dailyDraft('2026-12-15', '3');
  const legacyGroups = [['165-catwoman'], ['470-moon-knight'], ['squirrel-girl', '416-luke-cage']];
  assert.deepEqual(scoreTeam(legacy, legacyGroups).scores, [9, 9, 15]);
  assert.deepEqual(readChallenge(new URLSearchParams({
    day: legacy.day, v: '3', team: encodeLineup(legacy, legacyGroups),
  })), { day: legacy.day, ids: legacyGroups, version: '3' });
  const v4 = dailyDraft(day, '4');
  const v4Groups = [['doorman'], ['309-harley-quinn'], ['564-robin-v']];
  assert.deepEqual(scoreTeam(v4, v4Groups).scores, [10, 6, 8]);
  assert.deepEqual(readChallenge(new URLSearchParams({ day, v: '4', team: encodeLineup(v4, v4Groups) })),
    { day, ids: v4Groups, version: '4' });
  const v5 = dailyDraft(day, '5');
  const v5Groups = [['70-batman'], ['213-deadpool'], ['490-nightcrawler']];
  assert.deepEqual(scoreTeam(v5, v5Groups).scores, [12.8, 10.8, 8.3]);
  assert.deepEqual(readChallenge(new URLSearchParams({ day, v: '5', team: encodeLineup(v5, v5Groups) })),
    { day, ids: v5Groups, version: '5' });
  const v6 = dailyDraft('2026-12-13', '6');
  const v6Groups = [['165-catwoman', '491-nightwing', '546-red-hood'], ['309-harley-quinn'], ['514-penguin']];
  assert.deepEqual(scoreTeam(v6, v6Groups).scores, [14, 6.7, 2.5]);
  assert.deepEqual(readChallenge(new URLSearchParams({ day: v6.day, v: '6', team: encodeLineup(v6, v6Groups) })),
    { day: v6.day, ids: v6Groups, version: '6' });
  const v7 = dailyDraft('2026-12-13', '7');
  const v7Groups = [['201-daredevil'], ['514-penguin'], ['63-batgirl', '152-captain-cold', 'squirrel-girl']];
  assert.deepEqual(scoreTeam(v7, v7Groups).scores, [10, 7, 6.4]);
  assert.deepEqual(readChallenge(new URLSearchParams({ day: v7.day, v: '7', team: encodeLineup(v7, v7Groups) })),
    { day: v7.day, ids: v7Groups, version: '7' });
  const v8 = dailyDraft('2026-12-13', '8');
  const v8Groups = [['doorman'], ['214-deadshot'], ['313-hawkeye']];
  assert.deepEqual(scoreTeam(v8, v8Groups).scores, [7.5, 6.4, 2.2]);
  assert.deepEqual(readChallenge(new URLSearchParams({ day: v8.day, v: '8', team: encodeLineup(v8, v8Groups) })),
    { day: v8.day, ids: v8Groups, version: '8' });
  const v9 = dailyDraft('2026-12-13', '9');
  const v9Groups = [['653-taskmaster'], ['717-wolverine'], ['423-magneto']];
  assert.equal(v9.shop.length, 15);
  assert.ok(v9.shop.every(card => card.stats.length === 5));
  assert.deepEqual(v9.benchmark, { best: 36.8, tiedBest: 1, nearBest: 10, approachBests: [36.8, 35.7] });
  assert.deepEqual(scoreTeam(v9, v9Groups).scores, [11.5, 7.8, 12.5]);
  assert.deepEqual(readChallenge(new URLSearchParams({ day: v9.day, v: '9', team: encodeLineup(v9, v9Groups) })),
    { day: v9.day, ids: v9Groups, version: '9' });
  const v10 = dailyDraft('2026-12-14', '10');
  const v10Groups = [['299-green-goblin'], ['549-red-robin'], ['156-captain-marvel']];
  assert.equal(v10.boss, 'Deathstroke');
  assert.equal(v10.attempt, 181);
  assert.deepEqual(v10.benchmark.bestLineup, { picks: v10Groups, approach: 1 });
  assert.equal(scoreTeam(v10, v10Groups, 1).total, 38.1);
  assert.deepEqual(readChallenge(new URLSearchParams({ day: v10.day, v: '10', team: encodeLineup(v10, v10Groups), approach: '1' })),
    { day: v10.day, ids: v10Groups, approach: 1, version: '10' });
  assert.deepEqual(readChallenge(new URLSearchParams({ day, v: '1', team: ids.join(',') })), { day, ids, version: '1' });
  assert.deepEqual([0, 7, 8, 11, 12, 15].map(score => missionOutcome(score).grade),
    ['failed', 'failed', 'partial', 'partial', 'clear', 'clear']);
});

test('playback combines character effects with the phase objective', () => {
  assert.equal(draftEffect('344-invisible-woman').kind, 'field');
  assert.equal(draftEffect('346-iron-man').kind, 'burst');
  assert.equal(draftEffect('196-cyclops').kind, 'burst');
  assert.notEqual(draftEffect('346-iron-man').color, draftEffect('196-cyclops').color);
  assert.equal(playbackAction({ scene: 'rescue', weights: [0, 1, 4, 0, 1, 0] }), 'protect');
  assert.equal(playbackAction({ scene: 'rescue', weights: [0, 4, 1, 0, 1, 0] }), 'pursue');
  assert.equal(playbackAction({ scene: 'device', weights: [0, 0, 1, 1, 1, 3] }), 'operate');
  assert.equal(playbackAction({ scene: 'device', weights: [0, 0, 1, 1, 4, 0] }), 'contain');
  assert.equal(playbackAction({ scene: 'boss', boss: '60-bane', weights: [0, 0, 4, 1, 1, 0] }), 'attack');
  assert.equal(playbackAction({ primary: 1 }), 'pursue');
});

test('1.25x playback runs each phase for 2.16 seconds and holds its outcome for 1.2 seconds', t => {
  let callback;
  const previousRequest = globalThis.requestAnimationFrame;
  const previousCancel = globalThis.cancelAnimationFrame;
  globalThis.requestAnimationFrame = next => { callback = next; return 1; };
  globalThis.cancelAnimationFrame = () => { callback = undefined; };
  t.after(() => {
    if (previousRequest) globalThis.requestAnimationFrame = previousRequest;
    else delete globalThis.requestAnimationFrame;
    if (previousCancel) globalThis.cancelAnimationFrame = previousCancel;
    else delete globalThis.cancelAnimationFrame;
  });
  let drawCalls = [];
  const ctx = {
    fillRect(...args) { drawCalls.push(args); },
    fillText(...args) { drawCalls.push(args); },
    save() {}, restore() {}, translate() {}, scale() {}, rotate() {}, transform() {},
    beginPath() {}, moveTo() {}, lineTo() {}, stroke() {}, ellipse() {}, fill() {},
  };
  const draft = dailyDraft('2026-12-12');
  const [a, b, ...rest] = fullSpend(draft);
  const result = scoreTeam(draft, [[], [a, b], rest]);
  result.scores = [0, 10, 12];
  const cues = [];
  let finished = false;
  const stop = playDraft({ width: 320, height: 180, getContext: () => ctx }, draft, result, (index, outcome) => {
    cues.push([index, outcome?.grade]);
  }, () => { finished = true; });
  callback(0);
  for (const [index, label] of ['MISSION FAILED', 'PARTIAL SUCCESS', 'MISSION CLEARED'].entries()) {
    const start = index * 3360;
    drawCalls = [];
    callback(start + 2159);
    assert.ok(!drawCalls.some(call => call[0] === label));
    drawCalls = [];
    callback(start + 2160);
    assert.deepEqual(drawCalls.at(-1), [label, 230, 146]);
    const frozen = drawCalls;
    drawCalls = [];
    callback(start + 3359);
    assert.deepEqual(drawCalls, frozen);
  }
  assert.equal(finished, false);
  assert.deepEqual(cues, [[0, undefined], [0, 'failed'], [1, undefined], [1, 'partial'], [2, undefined], [2, 'clear']]);
  callback(10080);
  assert.equal(finished, true);
  stop();
  assert.equal(callback, undefined);
});

test('v17 rewards the stated finale condition once and respects the phase cap', () => {
  const shop = [2, 2, 4, 4, 5].map((price, i) => ({
    id: String(i), price, publisher: i === 1 ? 'DC' : 'Marvel', stats: [3,3,3,3,3,3],
  }));
  const phase = { weights: [2,2,2,0,0,0] };
  function bonus(kind, finale, opening = [], middle = []) {
    const twist = { kind, ids: ['0', '1'], points: 10 };
    const draft = { version: '17', budget: 14, shop, missions: [phase, phase, { ...phase, twist }] };
    return scoreTeam(draft, [opening, middle, finale]).phases[2].bossBonus ?? 0;
  }
  assert.equal(bonus('balanced', ['0','1'], ['2'], ['3']), 1.5);
  assert.equal(bonus('balanced', ['2'], ['0'], ['3']), 0);
  assert.equal(bonus('budget', ['0','1']), 1.5);
  assert.equal(bonus('budget', ['4']), 0);
  assert.equal(bonus('budget', [], ['1']), 0);
  assert.equal(bonus('solo', ['0']), 1);
  assert.equal(bonus('solo', ['0','1']), 0);
  assert.equal(bonus('pair', ['0','1']), 1);
  assert.equal(bonus('pair', ['0','1','2']), 0);
  assert.equal(bonus('mixed', ['0','1']), 1);
  assert.equal(bonus('mixed', ['0','2']), 0);
  assert.equal(bonus('override', ['0','1']), 1);
  assert.equal(bonus('override', ['2'], ['1']), 0);
  shop[0].stats.fill(7);
  assert.equal(bonus('override', ['0']), 0);
});

test('v17 rotates the opening and active rule when Magneto returns', () => {
  const first = dailyDraft('2027-01-02', '17');
  const next = dailyDraft('2027-01-18', '17');
  const finale = first.missions[2];
  assert.equal(finale.boss, next.missions[2].boss);
  assert.notEqual(first.missions[0].name, next.missions[0].name);
  assert.equal(finale.twist.tag, 'Telepath');
  assert.ok(first.shop.some(card => isBossCounter(finale, card)));
  assert.ok(first.shop.some(card => affectedByBossRule(finale, card)));
  assert.equal(next.missions[2].twist, undefined);
  assert.equal(next.missions[2].rule.label, 'Metal');
});
