import { test } from 'node:test';
import assert from 'node:assert/strict';
import { affectedByBossRule, dailyDraft, DRAFT_ROSTER_SIZE, encodeLineup, missionOutcome, readChallenge, scoreTeam, TEAM_VERSION } from '../team.js';
import { drawDraftSprite, hasDraftSprite, playDraft } from '../draft-playback.js';
import { hasBitmapSprite } from '../draft-bitmap-sprites.js';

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

test('rotating shops cover the expanded roster and always offer an affordable three-phase draft', () => {
  const budgets = new Set();
  const seen = new Set();
  const encounters = new Set();
  for (let i = 0; i < 365; i++) {
    const day = new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10);
    const draft = dailyDraft(day);
    budgets.add(draft.budget);
    encounters.add(draft.missions[2].key);
    assert.equal(new Set(draft.shop.map(card => card.id)).size, 15);
    assert.equal(draft.missions.length, 3);
    assert.equal(draft.missions.filter(mission => mission.boss).length, 1);
    assert.equal(draft.missions.filter(mission => mission.rule).length, 1);
    assert.ok(draft.shop.filter(card => affectedByBossRule(draft.missions[2], card)).length >= 2);
    assert.ok(draft.benchmark.tiedBest >= 1 && draft.benchmark.tiedBest <= 3, day);
    assert.ok(draft.benchmark.nearBest >= draft.benchmark.tiedBest && draft.benchmark.nearBest <= 10, day);
    assert.ok(!draft.shop.some(card => card.id === draft.missions[2].boss));
    assert.ok(hasDraftSprite(draft.missions[2].boss));
    for (const card of draft.shop) {
      assert.ok(card.name && hasDraftSprite(card.id));
      assert.ok(hasBitmapSprite(card.id), `${card.name} is missing its bitmap sprite`);
      assert.ok(card.stats.length === 5 && card.stats.every(value => Number.isInteger(value) && value >= 1 && value <= 7));
      seen.add(card.id);
    }
    const funded = fullSpend(draft);
    assert.ok(funded?.length >= 3, day);
    const [first, second, ...third] = funded;
    assert.equal(scoreTeam(draft, [[first], [second], third]).spent, draft.budget);
  }
  assert.deepEqual([...budgets].sort((a, b) => a - b), [12, 13, 14]);
  assert.equal(seen.size, DRAFT_ROSTER_SIZE);
  assert.equal(encounters.size, 12);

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
    for (const card of dailyDraft(day).shop) cards.set(card.id, card);
  }
  const flash = cards.get('265-flash-ii');
  const nightcrawler = cards.get('490-nightcrawler');
  assert.equal(flash.stats[1], 7);
  assert.equal(nightcrawler.stats[1], 5);
  const sprint = { version: TEAM_VERSION, shop: [flash, nightcrawler], missions: [{ weights: [0,6,0,0,0] }] };
  assert.deepEqual(scoreTeam({ ...sprint, budget: flash.price }, [[flash.id]]).scores, [15]);
  assert.deepEqual(scoreTeam({ ...sprint, budget: nightcrawler.price }, [[nightcrawler.id]]).scores, [12]);
  assert.deepEqual(scoreTeam({ ...sprint, budget: flash.price + nightcrawler.price }, [[flash.id, nightcrawler.id]]).scores, [15]);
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
  params.set('team', `${a};${b};`);
  assert.equal(readChallenge(params), null);
});

test('boss penalties apply only to marked picks in the finale', () => {
  const marked = { id: '70-example', price: 6, stats: [4,4,4,4,4] };
  const clean = { id: 'other', price: 6, stats: [4,4,4,4,4] };
  const phase = { weights: [3,2,1,0,0] };
  const finale = { ...phase, rule: { ids: new Set(['70']) } };
  const draft = { version: TEAM_VERSION, budget: 12, shop: [marked, clean], missions: [phase, phase, finale] };
  const result = scoreTeam(draft, [[clean.id], [], [marked.id]]);
  assert.deepEqual(result.scores, [10, 0, 8]);
  assert.equal(result.phases[2].contributions[0].penalty, 2);
  assert.equal(scoreTeam(draft, [[marked.id], [], [clean.id]]).total, 20);
});

test('the daily benchmark matches exhaustive scoring of the actual lineups', () => {
  const draft = dailyDraft('2026-12-13');
  const scores = [];
  const groups = [[], [], []];
  function enumerate(start, money) {
    if (money === 0) {
      scores.push(Math.round(scoreTeam(draft, groups).total * 10));
      return;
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
  const best = Math.max(...scores);
  assert.deepEqual(draft.benchmark, {
    best: best / 10,
    tiedBest: scores.filter(score => score === best).length,
    nearBest: scores.filter(score => score >= best - 10).length,
  });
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
  assert.deepEqual(readChallenge(new URLSearchParams({ day, v: '1', team: ids.join(',') })), { day, ids, version: '1' });
  assert.deepEqual([0, 7, 8, 11, 12, 15].map(score => missionOutcome(score).grade),
    ['failed', 'failed', 'partial', 'partial', 'clear', 'clear']);
});

test('playback freezes each phase with its centered outcome for 1.5 seconds', t => {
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
    const start = index * 4200;
    drawCalls = [];
    callback(start + 2699);
    assert.ok(!drawCalls.some(call => call[0] === label));
    drawCalls = [];
    callback(start + 2700);
    assert.deepEqual(drawCalls.at(-1), [label, 160, 90]);
    const frozen = drawCalls;
    drawCalls = [];
    callback(start + 4199);
    assert.deepEqual(drawCalls, frozen);
  }
  assert.equal(finished, false);
  assert.deepEqual(cues, [[0, undefined], [0, 'failed'], [1, undefined], [1, 'partial'], [2, undefined], [2, 'clear']]);
  callback(12600);
  assert.equal(finished, true);
  stop();
  assert.equal(callback, undefined);
});
