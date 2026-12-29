import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { availableFighters, catalog, daily, nextPack, replay, solve, trials } from './gauntlet/rules.js';
import { encodeGauntletRun, readGauntletRun } from '../src/gauntlet/gauntlet-share.js';
import { runResults } from './gauntlet/results.js';

const read = file => JSON.parse(readFileSync(new URL(file,import.meta.url)));
const cards = catalog(read('roster-v8.json'), read('ratings-v9.json'));
const calendar = read('gauntlet/legends-2.json');
const date = '2026-12-29';
const published = daily(date,calendar,cards);

test('A booster accepts two distinct choices in one action and leaves the daily edition unchanged', () => {
  const board = daily(date,calendar,cards,trials.get('booster-1'));
  assert.deepEqual(board.packs[0], published.packs[0].concat(published.packs[1]));
  for (const bad of [1, [1], [1,1], [0,6], [0,'2'], [-1,0]]) {
    assert.throws(() => replay(board,[bad]), /Invalid pick/);
  }
  assert.throws(() => replay(published,[[0,1]]), /Invalid pick/);
  const state = replay(board,[[5,3]]);
  assert.deepEqual(state.roster,[published.packs[1][2],published.packs[1][0]]);
  assert.equal(nextPack(board,state),null);
  assert.deepEqual(availableFighters(state),[0,1]);
  assert.equal(nextPack(board,replay(board,[[5,3],[0,1]])).index,1);
  assert.deepEqual(daily(date,calendar,cards), published);
});

test('Reserve preserves bench choices and the seventh fighter survives sharing', () => {
  for (const id of ['reserve-1','reserve-2']) {
    const board = daily(date,calendar,cards,trials.get(id));
    const start = [[4,0],[0,1]];
    assert.throws(() => replay(board,[...start,0]), /Invalid pick/);
    const actions = [...start,[0,2],[0,1],0,[2,3],1,[2,3],0,[4,6]];
    for (const [i,n] of [2,4,3,4,3].entries()) {
      const state = replay(board,actions.slice(0,2*i+1));
      assert.equal(availableFighters(state).length,n);
      assert.equal(nextPack(board,state),null);
    }
    const text = encodeGauntletRun(actions);
    const run = readGauntletRun(text,board,replay,7);
    assert.deepEqual(run, replay(board,actions));
    assert.equal(run.fights[4].duo[1], run.roster[6]);
    assert.equal(readGauntletRun(text,published,replay),null);
    assert.equal(readGauntletRun(text.replace(/46$/, '06'),board,replay,7),null);
    const html = runResults(board,date,run,null,solve(board,true),()=> '');
    assert.match(html,/Playtest/);
    assert.doesNotMatch(html,/Top |simulated runs|Rank unavailable/);
  }
});

test('All 28 five-card boosters preserve a sweep from every recruit and valid best results', () => {
  const trial = trials.get('reserve-2');
  for (let i=0; i<calendar.length; i++) {
    const day = daily(new Date(Date.UTC(2026,11,23+i)).toISOString().slice(0,10),calendar,cards,trial);
    assert.equal(day.packs[0].length,5);
    const solved = solve(day,true);
    assert.equal(solved.openings.size,5);
    assert.equal(solved.best.wins,5);
    assert.deepEqual(replay(day,solved.bestActions),solved.best);
  }
});

test('Every booster solver matches uncached replay of the winning paths', () => {
  const pairs = items => items.flatMap((a,i) => items.slice(i+1).map(b => [a,b]));
  for (const trial of trials.values()) {
    const board = daily(date,calendar,cards,trial);
    let best = -1, sweeps = 0, probability = 0;
    function walk(actions,round,weight) {
      if (round === 5) {
        best = Math.max(best, replay(board,actions).total);
        sweeps++;
        probability += weight;
        return;
      }
      const options = board.packs[round].map((_,i) => i);
      const draws = trial.draws[round] === 1 ? options : pairs(options);
      for (const pick of draws) {
        const recruited = [...actions,pick];
        const duos = pairs(availableFighters(replay(board,recruited)));
        assert.ok(duos.length >= (trial.draws[1] === 2 && round > 0 ? 3 : 1));
        for (const duo of duos) {
          const next = [...recruited,duo];
          if (replay(board,next).wins === round+1) walk(next,round+1,weight/draws.length/duos.length);
        }
      }
    }
    walk([],0,1);
    const result = solve(board,true);
    assert.equal(result.best.total,best);
    assert.equal(result.sweeps,sweeps);
    assert.ok(Math.abs(result.probability-probability) < 1e-10);
  }
});
