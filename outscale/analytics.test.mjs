import { test } from 'node:test';
import assert from 'node:assert/strict';
import { attributeDirectoryLinks, createMetrics } from './analytics.js';
import { shareResults } from './results-share.js';

const draft = { mode: 'draft', version: 'relics-5', day: '2026-12-26', boss: 'hydra', progress: 'new' };
const gauntlet = { ...draft, mode: 'gauntlet', version: 'legends-2', boss: 'fenrir' };
const preference = 'outscale:analytics:v1';
function browser(url = 'https://playoutscale.com/') {
  const data = new Map(), calls = [];
  const env = {
    navigator: { userAgent: 'Test browser' }, location: new URL(url),
    localStorage: {
      getItem: key => data.get(key) ?? null,
      setItem: (key, value) => data.set(key, value),
      removeItem: key => data.delete(key),
    },
    fetch: async (to, config) => { calls.push({ to, ...config, ...JSON.parse(config.body) }); },
  };
  return { env, data, calls };
}

test('Cookieless events use the PostHog sentinel and never persist gameplay or send challenge data', () => {
  const {env, data, calls} = browser('https://playoutscale.com/?team=raw-lineup&run=raw-run&invite=old-code');
  const a = createMetrics({ ...draft, shared:true }, env);
  a.open();
  a.track('first_pick', { recruit:'alice', name:'private', team:'raw-lineup' });
  a.track('unknown');
  a.track('game_completed', { score:35.7, relic:0, run:'raw-run' });
  assert.deepEqual(calls.map(c=>c.event), ['game_opened','challenge_opened','first_pick','game_completed']);
  assert.equal(data.size, 0);
  assert.equal(calls.at(-1).properties.relic,0);
  for (const call of calls) {
    assert.equal(call.to, 'https://us.i.posthog.com/i/v0/e/');
    assert.equal(call.credentials,'omit');
    assert.equal(call.referrerPolicy,'no-referrer');
    assert.equal(call.distinct_id, '$posthog_cookieless');
    assert.equal(call.properties.$cookieless_mode, true);
    assert.ok(Date.parse(call.timestamp));
    assert.equal(call.properties.$host, 'playoutscale.com');
    assert.equal(call.properties.$raw_user_agent, 'Test browser');
    assert.equal(call.properties.$process_person_profile,false);
    assert.equal(call.properties.$geoip_disable,true);
    assert.doesNotMatch(call.body, /private|raw-lineup|raw-run|old-code|https:|invitation_id|first_game|referred_by/);
  }
});

test('Arrival sources are fixed categories on opens and first picks across both games', () => {
  for (const [referrer, query, shared, expected] of [
    ['https://old.reddit.com/r/private-topic', '', false, 'Reddit'],
    ['https://www.google.co.uk/search?q=private-topic', '', false, 'Google'],
    ['https://mail.google.com/', '', false, 'Email'],
    ['https://notreddit.com/', '', false, 'Other website'],
    ['https://google.com.private-topic.test/', '', false, 'Other website'],
    ['https://playoutscale.com/?team=private-topic', '', false, 'Internal navigation'],
    ['https://www.google.com/', '?utm_source=Reddit', true, 'Reddit'],
    ['', '?utm_source=discord', false, 'Discord'],
    ['', '?utm_source=private-topic', false, 'Other campaign'],
    ['', '', true, 'Shared challenge'],
    ['', '', false, 'Direct / unknown'],
    ['malformed', '', false, 'Direct / unknown'],
  ]) {
    for (const game of [draft, gauntlet]) {
      const { env, data, calls } = browser('https://playoutscale.com/' + query);
      env.document = { referrer };
      const metrics = createMetrics({ ...game, shared }, env);
      metrics.open();
      metrics.track('first_pick', { traffic_source: 'private-topic' });
      metrics.track('game_completed');
      assert.equal(calls[0].properties.traffic_source, expected);
      assert.equal(calls.at(-2).properties.traffic_source, expected);
      assert.equal(calls.at(-1).properties.traffic_source, undefined);
      for (const call of calls) assert.doesNotMatch(call.body, /private-topic|utm_source|https:|notreddit/);
      assert.equal(data.size, 0);
    }
  }
});

test('Each directory is credited on direct visits and through the picker without storing a source', () => {
  for (const [domain, tag, label] of [
    ['dles.gg', 'dlesgg', 'DLES.gg'],
    ['dles.io', 'dlesio', 'DLEs.io'],
    ['alldle.net', 'alldle', 'Alldle'],
    ['wordleverse.net', 'wordleverse', 'Wordleverse'],
    ['dles.aukspot.com', 'aukspot', 'The DLES'],
    ['dailydles.com', 'dailydles', 'Dailydles'],
    ['dailygameshub.com', 'dailygameshub', 'Daily Games Hub'],
    ['dailygameslist.com', 'dailygameslist', 'Daily Games List'],
    ['dailywebgames.com', 'dailywebgames', 'Daily Web Games'],
    ['dailygamesatlas.com', 'dailygamesatlas', 'Daily Games Atlas'],
    ['dailygamehub.com', 'dailygamehub', 'Daily Game Hub'],
    ['', 'daily-directory', 'Other daily game directory'],
  ]) {
    const referrer = `https://www.${domain}/private-topic?invite=private-code`;
    for (const [query, from] of [['', referrer], [`?utm_source=${tag}&extra=private-code`, '']]) {
      if (!domain && !query) continue;
      const home = browser('https://playoutscale.com/' + query);
      const links = ['/team-draft', '/gauntlet'].map(path => ({ href: 'https://playoutscale.com' + path }));
      home.env.document = { referrer: from, querySelectorAll: () => links };
      attributeDirectoryLinks(home.env);
      assert.equal(home.calls.length, 0);
      assert.equal(home.data.size, 0);
      for (const [i, game] of [draft, gauntlet].entries()) {
        const path = i ? '/gauntlet' : '/team-draft';
        assert.equal(links[i].href, `https://playoutscale.com${path}?utm_source=${tag}`);
        for (const [url, origin] of [[links[i].href, home.env.location.href], ['https://playoutscale.com' + path + query, from]]) {
          const { env, calls, data } = browser(url);
          env.document = { referrer: origin };
          const metrics = createMetrics(game, env);
          metrics.open();
          metrics.track('first_pick');
          assert.deepEqual(calls.map(c => c.properties.traffic_source), [label, label]);
          for (const call of calls) assert.doesNotMatch(call.body, /private-|utm_source|https:|dailygame/i);
          assert.equal(data.size, 0);
        }
      }
    }
  }
});

test('The picker leaves unrelated sources alone and honors privacy controls before reading referrers', () => {
  for (const referrer of ['https://notdailygamehub.com/', 'https://dailygamesatlas.com.example.org/', 'https://reddit.com/']) {
    const { env } = browser('https://playoutscale.com/?utm_source=private-code');
    env.document = { referrer, querySelectorAll: () => assert.fail('unrelated visit') };
    attributeDirectoryLinks(env);
  }
  for (const block of ['off', 'globalPrivacyControl', 'doNotTrack', 'unavailable']) {
    const { env, data } = browser('https://playoutscale.com/?utm_source=dailygamehub');
    if (block === 'off') data.set(preference, 'false');
    else if (block === 'unavailable') delete env.localStorage;
    else env.navigator[block] = '1';
    env.document = { get referrer() { assert.fail('blocked visit'); } };
    attributeDirectoryLinks(env);
  }
});

test('Opted-out browsers never read the referring page', () => {
  const { env, calls, data } = browser();
  data.set(preference, 'false');
  let reads = 0;
  env.document = { get referrer() { reads++; return 'https://reddit.com/'; } };
  const metrics = createMetrics(draft, env);
  metrics.open();
  metrics.track('first_pick');
  assert.equal(reads, 0);
  assert.equal(calls.length, 0);
});

test('Former analytics IDs disappear, but saves and opt-outs persist across games and tabs', () => {
  const {env, data, calls} = browser();
  data.set(preference, JSON.stringify({id:'old-player', games:[{key:'old-history'}]}));
  data.set('outscale:prototype:relics-5:2026-12-26', 'save');
  const a = createMetrics(draft, env);
  a.open();
  assert.equal(data.size,1);
  assert.doesNotMatch(calls[0].body,/old-player|old-history/);
  data.set(preference,'false');
  const b = createMetrics(gauntlet,env);
  b.open();
  a.track('first_pick');
  assert.equal(calls.length,1);
  assert.equal(b.status(),'off');
  assert.ok(b.setEnabled(true));
  a.track('first_pick');
  assert.equal(calls.length,2);
  a.setEnabled(false);
  b.track('game_completed');
  assert.equal(calls.length,2);
  assert.deepEqual([...data.values()],['save','false']);
});

test('Privacy signals, original games, bonus maps and previews never send events', () => {
  for (const signal of [{globalPrivacyControl:true},{doNotTrack:'1'}]) {
    const {env, calls} = browser();
    Object.assign(env.navigator,signal);
    const a = createMetrics(draft, env);
    assert.equal(a.status(),'blocked');
    a.open();
    assert.equal(calls.length,0);
  }
  for (const origin of ['https://outscale.pages.dev/', 'https://playoutscale.com/?og','https://playoutscale.com/?map=mega','http://localhost:4173/']) {
    assert.equal(createMetrics(draft, browser(origin).env), undefined);
  }
  const local = browser('http://127.0.0.1:4173/?analytics-preview');
  createMetrics(draft, local.env).open();
  assert.equal(local.calls.length, 0);
});

test('Duplicate renders and fight events count once per page', () => {
  const {env, calls} = browser();
  const a = createMetrics(gauntlet, env);
  a.open();
  a.open();
  for (const fight of [1,1,2,3,4,5]) a.track('fight_completed', { fight });
  a.track('game_completed');
  a.track('game_completed');
  assert.equal(calls.filter(c=>c.event==='fight_completed').length,5);
  assert.equal(calls.length,7);
});

test('Only successful shares and copies count, without IDs on the links or in properties', async t => {
  const {env, calls} = browser();
  const sender = createMetrics(draft, env);
  const url = 'https://playoutscale.com/?team=0jc-g-f';
  const native = {classList:{contains:()=>true}};
  const copy = {classList:{contains:()=>false},dataset:{},querySelector:()=>({})};
  t.after(()=>{ delete navigator.share; delete navigator.clipboard; });
  navigator.share = async()=>{throw new DOMException('Canceled','AbortError')};
  assert.ok(await shareResults(native, url, sender.track));
  navigator.share = async({text})=>assert.equal(text,url);
  await shareResults(native,url,sender.track);
  navigator.clipboard = {writeText:async text=>assert.equal(text,url)};
  await shareResults(copy,url,sender.track);
  assert.deepEqual(calls.map(c=>c.event),['result_shared','result_copied']);
  for (const call of calls) assert.doesNotMatch(call.body,/invite|invitation_id|0jc-g-f/);
});

test('Storage failures and blocked requests leave gameplay usable', () => {
  const {env, calls} = browser();
  const a = createMetrics(draft, env);
  env.fetch=async()=>{throw Error('blocked')};
  assert.doesNotThrow(()=>a.track('game_completed'));
  Object.defineProperty(env,'localStorage',{get(){throw Error('blocked')}});
  assert.equal(a.setEnabled(false),false);
  assert.equal(a.status(),'unavailable');
  env.fetch=()=>calls.push('unexpected');
  assert.doesNotThrow(()=>a.open());
  assert.equal(calls.length,0);
});
