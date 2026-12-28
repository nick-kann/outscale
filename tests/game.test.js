import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { CHARACTERS, LEGACY_CHARACTERS, V3_CHARACTERS, TIERS, ROSTER_VERSION } from '../src/roster/characters.js';
import { ROUND_COUNT, dateKey, issueNumber, dailyMatchups, winningSide, scoreAnswers, parseState, statistics, shareText, untilReset } from '../src/shared/game.js';

test('a daily issue is deterministic and changes with the date', () => {
  assert.deepEqual(dailyMatchups('2026-12-05'), dailyMatchups('2026-12-05'));
  assert.notDeepEqual(dailyMatchups('2026-12-05'), dailyMatchups('2026-12-06'));
  assert.equal(issueNumber('2026-01-01'), 1);
  assert.equal(issueNumber('2026-12-05'), 339);
});

test('a full year of issues has ten unique, untied pairs from a single mixed pool', () => {
  const pairTypes = new Set();
  let leftWins = 0;
  let rightWins = 0;
  for (let i = 0; i < 366; i++) {
    const day = dateKey(new Date(Date.UTC(2026, 0, 1 + i)));
    const pairs = dailyMatchups(day);
    assert.equal(pairs.length, ROUND_COUNT);
    assert.equal(new Set(pairs.flat().map(hero => hero.id)).size, ROUND_COUNT * 2);
    for (const pair of pairs) {
      assert.equal(Math.abs(pair[0].tier - pair[1].tier), 1);
      const winner = winningSide(pair);
      assert.ok(pair[winner].tier > pair[1 - winner].tier);
      if (winner === 0) leftWins++; else rightWins++;
      pairTypes.add(pair.map(hero => hero.publisher).sort().join('/'));
    }
  }
  assert.deepEqual([...pairTypes].sort(), ['DC/DC', 'DC/Marvel', 'Marvel/Marvel']);
  assert.ok(leftWins / (leftWins + rightWins) > 0.4);
  assert.ok(leftWins / (leftWins + rightWins) < 0.6);
});

test('daily issues roll over at midnight Eastern, including daylight saving changes', () => {
  assert.equal(dateKey(new Date('2026-12-05T23:30:00-05:00')), '2026-12-05');
  assert.equal(dateKey(new Date('2026-12-06T00:30:00-05:00')), '2026-12-06');
  assert.equal(dateKey(new Date('2026-12-06T02:00:00Z')), '2026-12-05');
  assert.equal(untilReset(new Date('2026-12-05T05:00:00Z')), '24:00:00');
  assert.equal(untilReset(new Date('2026-12-06T04:59:59Z')), '00:00:01');
  assert.equal(untilReset(new Date('2024-02-29T17:34:56Z')), '11:25:04');
  assert.equal(dateKey(new Date('2027-01-01T05:00:00Z')), '2027-01-01');
  assert.equal(dateKey(new Date('2027-07-01T03:59:59Z')), '2027-06-30');
  assert.equal(dateKey(new Date('2027-07-01T04:00:00Z')), '2027-07-01');
  assert.equal(untilReset(new Date('2027-03-14T05:00:00Z')), '23:00:00');
  assert.equal(untilReset(new Date('2027-11-07T04:00:00Z')), '25:00:00');
});

test('scoring counts only answered rounds and recognizes perfect and zero scores', () => {
  const pairs = dailyMatchups('2026-12-05');
  const winners = pairs.map(winningSide);
  assert.equal(scoreAnswers(pairs, []), 0);
  assert.equal(scoreAnswers(pairs, winners.slice(0, 4)), 4);
  assert.equal(scoreAnswers(pairs, winners), 10);
  assert.equal(scoreAnswers(pairs, winners.map(side => 1 - side)), 0);
});

test('save recovery handles corruption, wrong versions, invalid dates, and invalid answers', () => {
  for (const value of [null, '', 'broken', 'null', '[]', '{}', '{"version":"99","days":{}}', '{"version":"1","days":[]}']) {
    assert.deepEqual(parseState(value), { version: ROSTER_VERSION, days: {} });
  }
  const parsed = parseState(JSON.stringify({ version: '1', days: {
    '2026-12-05': { answers: [1, 0, 1], seen: true },
    '2026-12-06': { answers: Array(10).fill(0), seen: true },
    '2026-12-07': { answers: [2] },
    '2026-12-08': { answers: Array(11).fill(1) },
    '2026-02-30': { answers: [] },
    '2026-12-09': null,
    '__proto__': { answers: [] },
  } }));
  assert.deepEqual(Object.keys(parsed.days), ['2026-12-05', '2026-12-06']);
  assert.equal(parsed.days['2026-12-05'].seen, false);
  assert.equal(parsed.days['2026-12-06'].seen, true);
  assert.deepEqual(parsed.days['2026-12-05'].answers, [1, 0, 1]);
  assert.equal(parsed.version, ROSTER_VERSION);
  assert.equal(parsed.days['2026-12-05'].rosterVersion, '1');
});

test('roster expansion preserves saved original puzzles and historical scores', () => {
  const day = '2026-12-05';
  const legacyRounds = dailyMatchups(day, '1');
  assert.ok(legacyRounds.flat().every(hero => LEGACY_CHARACTERS.includes(hero)));
  assert.notDeepEqual(legacyRounds, dailyMatchups(day));
  const migrated = parseState(JSON.stringify({ version: '1', days: {
    [day]: { answers: legacyRounds.map(winningSide), seen: true },
  } }));
  assert.equal(migrated.days[day].rosterVersion, '1');
  assert.equal(statistics(migrated, day).average, '10.0');
  assert.equal(statistics(migrated, day).perfect, 1);
  const roundTrip = parseState(JSON.stringify(migrated));
  assert.deepEqual(roundTrip, migrated);
});

test('a v3 save keeps its original matchup pool and score after the multiverse expansion', () => {
  const day = '2026-12-12';
  const oldRounds = dailyMatchups(day, '3');
  assert.ok(oldRounds.flat().every(hero => V3_CHARACTERS.includes(hero)));
  const save = parseState(JSON.stringify({ version: '3', days: {
    [day]: { answers: oldRounds.map(winningSide), seen: true },
  } }));
  assert.equal(save.days[day].rosterVersion, '3');
  assert.equal(statistics(save, day).average, '10.0');
  assert.notDeepEqual(dailyMatchups(day), oldRounds);
});

test('stats distinguish completed issues, score distribution, current and best day streaks', () => {
  const state = { version: '1', days: {} };
  for (const day of ['2026-12-01', '2026-12-02', '2026-12-04', '2026-12-05']) {
    state.days[day] = { answers: dailyMatchups(day).map(winningSide), seen: true };
  }
  state.days['2026-12-06'] = { answers: [1, 0], seen: false };
  let stats = statistics(state, '2026-12-06');
  assert.equal(stats.played, 4);
  assert.equal(stats.average, '10.0');
  assert.equal(stats.perfect, 4);
  assert.equal(stats.streak, 2);
  assert.equal(stats.bestStreak, 2);
  assert.equal(stats.distribution[10], 4);
  stats = statistics(state, '2026-12-07');
  assert.equal(stats.streak, 0);
  assert.equal(statistics(state, '2026-12-02').played, 2);
  assert.equal(statistics({ days: {} }, '2026-12-06').average, '—');
});

test('share results have two rows of five spoiler-free squares', () => {
  const day = '2026-12-05';
  const pairs = dailyMatchups(day);
  const answers = pairs.map((pair, index) => index < 7 ? winningSide(pair) : 1 - winningSide(pair));
  const shared = shareText(day, pairs, answers);
  assert.ok(shared.includes('7/10'));
  assert.equal((shared.match(/🟩/g) || []).length, 7);
  assert.equal((shared.match(/🟥/g) || []).length, 3);
  for (const hero of pairs.flat()) assert.equal(shared.includes(hero.name), false);
  assert.equal(Array.from(shared.split('\n')[2]).length, 5);
  assert.equal(Array.from(shared.split('\n')[3]).length, 5);
});

test('roster entries have distinct IDs and complete playable metadata', () => {
  assert.ok(CHARACTERS.length >= 520);
  for (const publisher of ['Marvel', 'DC']) assert.ok(CHARACTERS.filter(hero => hero.publisher === publisher).length >= 100);
  assert.equal(new Set(CHARACTERS.map(hero => hero.id)).size, CHARACTERS.length);
  for (const hero of CHARACTERS) {
    assert.ok(TIERS[hero.tier]);
    assert.ok(['Marvel', 'DC'].includes(hero.publisher));
    assert.ok(hero.name && hero.identity && hero.version && hero.note);
    assert.ok(hero.image?.startsWith('https://') || hero.source?.startsWith('https://'));
  }
});

test('static entry files resolve under a GitHub Pages project path', () => {
  const index = readFileSync(new URL('../og.html', import.meta.url), 'utf8');
  const localRefs = [...index.matchAll(/(?:href|src)="(\.\/[^\"]+)"/g)].map(match => match[1]);
  const draftModule = 'src/team-draft/draft.js';
  assert.ok(localRefs.some(ref => ref.startsWith(`./${draftModule}?v=`)));
  assert.match(index, /<title>Outscale/);
  assert.doesNotMatch(index, /Power Matchup|app\.js/);
  assert.ok(localRefs.includes('./og-gauntlet'));
  for (const ref of localRefs) {
    const file = ref === './og-gauntlet' ? './og-gauntlet.html' : ref;
    assert.ok(existsSync(new URL(`../${file}`, import.meta.url)), ref);
  }
  assert.ok(existsSync(new URL('../.nojekyll', import.meta.url)));
  assert.ok(!/(?:href|src)="\/(?!\/)/.test(index));
  // Every application module must be included in the deployed site, including
  // transitive roster imports which the HTML entry point does not reference.
  const root = new URL('../', import.meta.url);
  const workflow = readFileSync(new URL('.github/workflows/pages.yml', root), 'utf8');
  assert.match(workflow, /\bgauntlet\.html\b/);
  const copiedDirectories = workflow.match(/^\s*cp -R (.+) _site\/$/m)[1].split(/\s+/);
  const visited = new Set();
  function checkImports(url) {
    const file = decodeURIComponent(url.pathname.slice(root.pathname.length));
    if (visited.has(file)) return;
    visited.add(file);
    assert.ok(copiedDirectories.includes(file.split('/')[0]), `Deployment must copy ${file}`);
    const content = readFileSync(url, 'utf8');
    for (const [, specifier] of content.matchAll(/(?:from\s+|import\()['"](\.{1,2}\/[^'"]+)['"]/g)) {
      checkImports(new URL(specifier, url));
    }
  }
  assert.doesNotMatch(workflow, /\bapp\.js\b|\barchive\//);
  const draftWorker = 'src/team-draft/draft-worker.js';
  const gauntletModule = 'src/gauntlet/gauntlet-ui.js';
  for (const file of [draftModule, draftWorker, gauntletModule]) checkImports(new URL(file, root));
  const gauntlet = readFileSync(new URL('../og-gauntlet.html', import.meta.url), 'utf8');
  const { imports } = JSON.parse(gauntlet.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
  // Workers don't inherit a document's import map. Both contexts must request
  // the same version of the rules and bypass the old unversioned encounters.
  const sourceText = file => readFileSync(new URL(file, root), 'utf8');
  const teamPath = './src/team-draft/team.js';
  for (const file of [draftModule, draftWorker, 'src/playback/draft-playback.js']) {
    const importsInFile = [...sourceText(file).matchAll(/from '([^']+)'/g)];
    const targets = importsInFile.map(([, specifier]) => new URL(specifier, new URL(file, root)).href);
    assert.ok(targets.includes(new URL(imports[teamPath], root).href), file);
  }
  assert.match(sourceText(draftModule), /new Worker\(new URL\('\.\/draft-worker\.js\?v=/);
  assert.match(sourceText(teamPath), /from '\.\/draft-encounters\.js\?v=/);
  for (const [source, target] of Object.entries(imports)) {
    const file = source.slice(2);
    assert.ok(visited.has(file), file);
    assert.equal(target.split('?')[0], source);
    assert.ok(new URL(target, import.meta.url).searchParams.has('v'));
  }
});

test('Outscale redirects legacy Team Draft links to the site root with the challenge intact', () => {
  const challenge = '?day=2027-02-01&v=10&team=a-b-c&approach=1#draft-game';
  for (const prefix of ['https://example.github.io/super-scadle/', 'https://example.com/']) {
    for (const [route, file] of [
      ['draft.html', 'draft.html'], ['draft/', 'draft/index.html'],
      ['draft/index.html', 'draft/index.html'], ['draft', 'draft/index.html'],
    ]) {
      const legacyPage = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
      const redirect = legacyPage.match(/<script>([\s\S]*?)<\/script>/)[1];
      const { href, pathname, search, hash } = new URL(route + challenge, prefix);
      let redirected;
      runInNewContext(redirect, {
        URL,
        location: { href, pathname, search, hash, replace: url => { redirected = url; } },
      });
      assert.equal(redirected, prefix + challenge);
    }
  }
});
