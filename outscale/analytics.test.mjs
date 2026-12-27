import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createMetrics } from './analytics.js';
import { shareResults } from './results-share.js';

const draft = { mode: 'draft', version: 'relics-5', day: '2026-12-26', boss: 'hydra', progress: 'new' };
const gauntlet = { ...draft, mode: 'gauntlet', version: 'legends-2', boss: 'fenrir' };
function browser(url = 'https://playoutscale.com/') {
  const data = new Map(), calls = [];
  const env = {
    crypto, location: new URL(url),
    localStorage: { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) },
    fetch: async (to, config) => { calls.push({ to, ...config, ...JSON.parse(config.body) }); },
  };
  return { env, data, calls };
}

test('No requests or identifiers before opt-in, after refusal, on the OG route or on previews', () => {
  const { env, data, calls } = browser();
  const a = createMetrics(draft, env);
  const url = new URL('https://playoutscale.com/?team=0jc-g-f');
  a.open();
  a.track('first_pick', { recruit: 'alice' });
  a.invite(url);
  assert.equal(data.size, 0);
  a.choose(false);
  a.track('game_completed');
  a.invite(url);
  assert.equal(url.search, '?team=0jc-g-f');
  assert.deepEqual([...data.values()], ['false']);
  assert.equal(calls.length, 0);
  for (const origin of ['https://outscale.pages.dev/', 'https://playoutscale.com/?og','https://playoutscale.com/?map=mega','http://localhost:4173/']) {
    assert.equal(createMetrics(draft, browser(origin).env), undefined);
  }
  const local = browser('http://127.0.0.1:4173/?analytics-preview');
  createMetrics(draft, local.env).choose(true);
  assert.equal(local.calls.length, 0);
});

test('Only allowlisted gameplay fields go to the US project without a referrer or profile', () => {
  const {env, calls} = browser('https://playoutscale.com/?team=raw-lineup&run=raw-run&invite=invalid');
  const a = createMetrics({ ...draft, shared:true }, env);
  assert.ok(a.choose(true));
  a.track('first_pick', { recruit:'alice', name:'private', team:'raw-lineup' });
  a.track('unknown');
  a.track('game_completed', { score:35.7, relic:0, run:'raw-run' });
  assert.deepEqual(calls.map(c=>c.event), ['game_opened','challenge_opened','first_pick','game_completed']);
  assert.equal(calls.at(-1).properties.relic,0);
  for (const call of calls) {
    assert.equal(call.to, 'https://us.i.posthog.com/i/v0/e/');
    assert.equal(call.credentials,'omit');
    assert.equal(call.referrerPolicy,'no-referrer');
    assert.equal(call.properties.$process_person_profile,false);
    assert.equal(call.properties.$geoip_disable,true);
    assert.doesNotMatch(call.body, /private|raw-lineup|raw-run|invalid|https:/);
  }
});

test('First picks, fights and finishes survive reloads without duplication and share a browser ID across modes', () => {
  const {env, calls} = browser();
  const a = createMetrics(draft, env);
  a.choose(true);
  a.track('first_pick');
  a.track('game_completed');
  const again = createMetrics(draft, env);
  again.open();
  again.track('first_pick');
  again.track('game_completed');
  const b = createMetrics(gauntlet, env);
  b.open();
  b.track('first_pick');
  for (const fight of [1,1,2,3,4,5]) b.track('fight_completed', { fight });
  b.track('game_completed');
  assert.equal(calls.filter(c=>c.event==='fight_completed').length,5);
  assert.equal(calls.filter(c=>c.event==='first_pick').length,2);
  assert.equal(calls.filter(c=>c.event==='game_completed').length,2);
  assert.equal(new Set(calls.map(c=>c.distinct_id)).size,1);
  assert.equal(calls.at(-1).properties.first_game,false);
  b.choose(false);
  assert.equal(a.read(),false);
  a.track('results_viewed');
  assert.equal(calls.at(-1).event,'game_completed');
  a.choose(true);
  assert.notEqual(calls.at(-1).distinct_id,calls[0].distinct_id);
});

test('Invitation codes connect successful shares to a new browser, without exposing player IDs or counting cancellation', async t => {
  const {env, calls} = browser();
  const sender = createMetrics(draft, env);
  sender.choose(true);
  const url = new URL('https://playoutscale.com/?team=0jc-g-f');
  const native = {classList:{contains:()=>true}};
  const copy = {classList:{contains:()=>false},dataset:{},querySelector:()=>({})};
  t.after(()=>{ delete navigator.share; delete navigator.clipboard; });
  navigator.share = async()=>{throw new DOMException('Canceled','AbortError')};
  const canceled = sender.invite(url);
  assert.ok(await shareResults(native, url.href, canceled));
  assert.equal(calls.length,1);
  navigator.share = async()=>{};
  const shared = sender.invite(url);
  await shareResults(native,url.href,shared);
  const copied = sender.invite(url);
  navigator.clipboard = {writeText:async()=>{}};
  await shareResults(copy,url.href,copied);
  assert.deepEqual(calls.map(c=>c.event),['game_opened','result_shared','result_copied']);
  assert.notEqual(calls[1].properties.invitation_id,calls[2].properties.invitation_id);
  assert.ok(!url.href.includes(calls[0].distinct_id));
  const recipient = browser(url.href);
  createMetrics({...draft,shared:true},recipient.env).choose(true);
  createMetrics({...draft,progress:'resumed'},recipient.env).track('game_completed');
  const finish=recipient.calls.at(-1);
  assert.ok(finish.properties.first_game);
  assert.equal(finish.properties.referred_by,calls[2].properties.invitation_id);
  assert.notEqual(finish.distinct_id,calls[0].distinct_id);
  assert.ok(!finish.body.includes('0jc-g-f'));
});

test('Missing storage, a blocked endpoint and withdrawing in another tab never block gameplay', async () => {
  const {env, calls} = browser();
  const a = createMetrics(draft, env);
  a.choose(true);
  const callback=a.invite(new URL(env.location));
  createMetrics(gauntlet, env).choose(false);
  callback('result_shared');
  assert.equal(calls.length,1);
  env.fetch=async()=>{throw Error('blocked')};
  assert.ok(a.choose(true));
  assert.doesNotThrow(()=>a.track('game_completed'));
  Object.defineProperty(env,'localStorage',{get(){throw Error('blocked')}});
  assert.equal(a.choose(true),false);
  assert.equal(a.invite(new URL(env.location)),undefined);
  assert.doesNotThrow(()=>a.open());
});
