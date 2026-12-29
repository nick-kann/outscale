import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { availableFighters, catalog, daily, nextPack, replay, solve, formats, fight, targetFor, version } from './gauntlet/rules.js';
import { encodeGauntletRun, readGauntletRun } from '../src/gauntlet/gauntlet-share.js';
import { runResults } from './gauntlet/results.js';

const read = file => JSON.parse(readFileSync(new URL(file,import.meta.url)));
const cards = catalog(read('roster-v8.json'), read('ratings-v9.json'));
const calendar = read('gauntlet/legends-2.json');
const date = '2026-12-29';
const published = daily(date,calendar,cards);

test('A booster accepts two distinct choices in one action and leaves the daily edition unchanged', () => {
  const board = daily(date,calendar,cards,formats.get('booster-1'));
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
  for (const id of ['reserve-1','reserve-2','reserve-3','reserve-4']) {
    const board = daily(date,calendar,cards,formats.get(id));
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
    if (id === 'reserve-2' || id === 'reserve-4') {
      assert.doesNotMatch(html,/Playtest/);
    } else {
      assert.match(html,/Playtest/);
      assert.doesNotMatch(html,/Top |simulated runs|Rank unavailable/);
    }
  }
});

test('Reserve Five keeps regular Kraken, Plus Hydra and Plus finales on all 28 boards', () => {
  assert.equal(version,'reserve-4');
  assert.ok(!formats.get(version).preview);
  assert.ok(formats.get('reserve-3').preview);
  const viable = [0,0,0];
  for (let i=0; i<calendar.length; i++) {
    const date = new Date(Date.UTC(2026,11,23+i)).toISOString().slice(0,10);
    const regular = daily(date,calendar,cards,formats.get('reserve-2'));
    const plus = daily(date,calendar,cards,formats.get('reserve-3'));
    const revised = daily(date,calendar,cards,formats.get(version));
    assert.deepEqual(regular.packs,revised.packs);
    assert.deepEqual(regular.format.draws,revised.format.draws);
    assert.deepEqual(regular.packs,plus.packs);
    assert.deepEqual(regular.bosses.slice(0,3),plus.bosses.slice(0,3));
    assert.deepEqual(regular.format.draws,plus.format.draws);
    for (const [round,boss] of regular.bosses.entries()) {
      assert.equal(boss.id,plus.bosses[round].id);
      assert.deepEqual(revised.bosses[round],boss.id === 'kraken' ? boss : plus.bosses[round]);
      if (boss.id === 'hydra') assert.equal(targetFor(revised.bosses[round],boss.hit),11);
      assert.equal(boss.target,[6,8,9,10,12][round]);
      const increase = boss.tests.map(stat => targetFor(plus.bosses[round],stat) - targetFor(boss,stat));
      assert.deepEqual(increase.sort(),[0,0,Number(round>=3)]);
    }
    for (const [variant,day] of [regular,plus,revised].entries()) {
      assert.equal(day.packs[0].length,5);
      const solved = solve(day,true);
      assert.equal(solved.openings.size,5);
      assert.equal(solved.best.wins,5);
      viable[variant] += solved.pairs.size;
      assert.deepEqual(readGauntletRun(encodeGauntletRun(solved.bestActions),day,replay,7),solved.best);
    }
  }
  assert.deepEqual(viable,[247,239,243]);
});

test('A 10 Power finish against Kraken still wins and earns regular credit', () => {
  const fourth = id => daily('2026-12-31',calendar,cards,formats.get(id)).bosses[3];
  const boss = fourth(version);
  assert.equal(boss.id,'kraken');
  // Power and Tactics reach 10, Defense falls short.
  const duo = [0,1].map(() => ({ stats:[5,1,4,1,1,5], affected:[] }));
  const result = fight(boss,duo,[]);
  assert.equal(result.win,true);
  assert.equal(result.score,14);
  assert.deepEqual(result,fight(fourth('reserve-2'),duo,[]));
  assert.equal(fight(fourth('reserve-3'),duo,[]).win,false);
});

test('Boosted thresholds apply to wins, partial credit and the stat that triggers a penalty', () => {
  const board = daily(date,calendar,cards,formats.get('reserve-3'));
  const boss = board.bosses[4];
  const duo = [0,1].map(() => ({ stats:Array(6).fill(6), affected:[] }));
  const result = fight(boss,duo,[]);
  assert.equal(result.cleared,2);
  assert.equal(result.score,14);
  assert.equal(result.penalty,false);
  const other = boss.tests.find(s => s !== boss.trigger && s !== boss.hit);
  duo[0].stats[other]--;
  assert.equal(fight(boss,duo,[]).win,false);
  assert.equal(fight({...boss,boost:undefined},duo,[]).win,true);
  const triggered = fight({...boss,boost:boss.trigger},duo,[]);
  assert.equal(triggered.penalty,true);
  assert.equal(triggered.values[boss.tests.indexOf(boss.hit)],10);
});

test('Every booster solver matches uncached replay of the winning paths', () => {
  const pairs = items => items.flatMap((a,i) => items.slice(i+1).map(b => [a,b]));
  for (const trial of formats.values()) {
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
