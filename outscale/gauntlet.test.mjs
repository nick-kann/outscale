import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { catalog, daily, opponentsFor, replay, solve, tiers } from './gauntlet/rules.js';
import { encodeGauntletRun, readGauntletRun } from '../src/gauntlet/gauntlet-share.js';

const read = file => JSON.parse(readFileSync(new URL(file,import.meta.url)));
const cards = catalog(read('roster-v6.json'),read('ratings-v8.json'));
const calendar = read('gauntlet/legends-1.json');
const day = i => daily(new Date(Date.UTC(2026,11,23+i)).toISOString().slice(0,10),calendar,cards);

test('Every recruit has a distinct identity and a short story on the back', () => {
  const stories = read('gauntlet/stories.json');
  const all = catalog(read('roster-v8.json'), read('ratings-v9.json'));
  assert.deepEqual(Object.keys(stories).sort(), [...all.keys()].sort());
  assert.equal(new Set(Object.values(stories).map(s => s.story)).size, all.size);
  for (const [id, {title, story}] of Object.entries(stories)) {
    assert.ok(title.trim() && title !== all.get(id).source, id);
    assert.ok(story.split(/(?<=[.!?])\s+/).length >= 2, id);
    assert.doesNotMatch(story, /[<>]|\d+\s*\/\s*7/, id);
  }
});

test('Every Gauntlet boss has a banner and keeps its collectible portrait when available', () => {
  const seen = new Set();
  for (const {bosses} of calendar) {
    for (const boss of opponentsFor(bosses, cards)) {
      if (seen.has(boss.id)) continue;
      seen.add(boss.id);
      assert.ok(readFileSync(new URL(boss.banner)).length, boss.id);
      const recruit = cards.get(boss.id);
      if (recruit) assert.notEqual(boss.banner, recruit.portrait);
      assert.equal(boss.portrait, recruit?.portrait ?? boss.banner);
    }
  }
  assert.deepEqual(seen, new Set(tiers.flat()));
});

test('Legends 1 reserves Cthulhu for fight five and screens all 28 boards', () => {
  assert.equal(calendar.length,28);
  assert.equal(cards.size,72);
  assert.deepEqual(new Set(calendar.flatMap(d=>d.packs.flat())),new Set(cards.keys()));
  assert.deepEqual(new Set(calendar.flatMap(d=>d.bosses)),new Set(tiers.flat()));
  assert.throws(()=>opponentsFor(['hook','witch','medusa','cthulhu','fenrir'],cards));
  assert.deepEqual(day(-1),day(27));
  for (let i=0;i<28;i++) {
    const board = day(i);
    assert.equal(board.bosses[4].id,i%2 ? 'cthulhu' : 'fenrir');
    assert.ok(board.bosses.slice(0,4).every(b=>b.id!=='cthulhu'));
    const result = solve(board,true);
    assert.equal(result.openings.size,3);
    assert.ok(result.pairs.size>=4 && result.probability<=.0005);
    const run = readGauntletRun(encodeGauntletRun(result.bestActions),board,replay);
    assert.equal(run.wins,5);
    assert.ok(run.total<=75);
  }
});

test('A resumed run rejects invalid recruits, duplicate fighters and exhausted pairs', () => {
  const board = day(1);
  assert.throws(()=>replay(board,[3]));
  assert.throws(()=>replay(board,[0,0,[1,1]]));
  const actions = [0,0,[0,1],0,[0,1],0];
  assert.throws(()=>replay(board,[...actions,[1,2]]));
  assert.equal(replay(board,[...actions,[2,3]]).fights.length,3);
});

test('Both finales match exhaustive replay for wins, points, ranks and random odds', () => {
  for (const index of [0,1]) {
    const board = day(index);
    const scores = Array(456).fill(0);
    let probability = 0;
    function walk(actions,weight) {
      const {roster,fights,wins,total} = replay(board,actions);
      if (fights.length===5) {
        scores[wins*76+total]++;
        if (wins===5) probability+=weight;
        return;
      }
      if (roster.length < fights.length+2) {
        for (let i=0;i<3;i++) walk([...actions,i],weight/3);
        return;
      }
      const available = roster.map((c,i)=>i).filter(i=>fights.filter(f=>f.duo.includes(roster[i])).length<2);
      const count = available.length*(available.length-1)/2;
      assert.ok(count);
      for (const i of available) for (const j of available) if (i<j) walk([...actions,[i,j]],weight/count);
    }
    walk([],1);
    const result = solve(board);
    assert.deepEqual(result.scores,scores);
    assert.equal(result.best.total,scores.findLastIndex(n=>n)-380);
    assert.ok(Math.abs(probability-result.probability)<1e-10);
  }
});
