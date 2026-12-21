import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { abilities, eligible, heroes } from '../src/gauntlet/gauntlet-abilities.js';
import { dailyGauntlet, generate, replay, solve, fight, tiers } from '../src/gauntlet/gauntlet-v3.js';
import { remaining, usesSpent } from '../src/gauntlet/gauntlet.js';
import { encodeGauntletRun, readGauntletRun } from '../src/gauntlet/gauntlet-share.js';

test('v3 assigns all heroes one shared passive and has art for every boss', () => {
  assert.equal(heroes.length, 265);
  for (const name of Object.keys(abilities)) {
    assert.ok(heroes.filter(c => c.ability === name).length >= 2, name);
  }
  assert.equal(new Set(tiers.flat().map(b => b.id)).size, 15);
  for (const boss of tiers.flat()) {
    assert.ok(existsSync(new URL('../assets/bosses/' + boss.id + '.webp', import.meta.url)));
    assert.equal(new Set(boss.tests).size, 3);
    assert.ok(boss.tests.includes(boss.hit));
  }
  for (const hero of heroes.filter(c => c.ability === 'Fourth Wall')) {
    assert.deepEqual([1,2,3,4,5,6].filter(n => eligible(hero,n,[])), [3,4]);
  }
});

test('Fourth Wall moves one manual pick forward and preserves saves and stamina', () => {
  const day = dailyGauntlet('2027-01-14');
  const wall = day.packs[2].findIndex(c => c.ability === 'Fourth Wall');
  const before = [0,0,[0,1],wall];
  assert.throws(() => replay(day,[...before,[1,2]]), /Invalid pick/);
  const actions = [...before,0,[2,3]];
  const state = replay(day,actions);
  assert.equal(state.fights[1].duo[1], day.packs[3][0]);
  assert.equal(remaining(state.roster[3], state.fights), state.roster[3].stamina - 1);
  assert.throws(() => replay(day,[...actions,0]), /Invalid duo/);
  const full = [...actions,[0,1],0,[2,3],0,[4,5]];
  const end = replay(day,JSON.parse(JSON.stringify(full)));
  assert.equal(end.fights.length, 5);
  assert.equal(end.roster.length, 6);
  assert.throws(() => replay(day,[...full,0]), /finished/);
  assert.deepEqual(readGauntletRun(encodeGauntletRun(full), day, replay), end);
  assert.equal(readGauntletRun(encodeGauntletRun(full.slice(0, -1)), day, replay), null);
  assert.equal(readGauntletRun(encodeGauntletRun([...full.slice(0, -1), [0, 0]]), day, replay), null);
});

test('v3 checks rest, deployment and stacked bonuses before boss rules', () => {
  const boss = tiers[0][0];
  const hero = ability => ({ability, stamina:2, stats:[3,3,2,3,3,3]});
  const prep = hero('Prep Time'), rage = hero('Rage');
  const previous = [{duo:[rage,hero('Armor')], roster:[prep,rage]}];
  assert.deepEqual(fight(boss,[prep,rage],[]).values,[6,4,6]);
  assert.deepEqual(fight(boss,[prep,rage],previous).values,[10,5,7]);
  assert.equal(fight(boss,[hero('Armor'),hero('Armor')],[]).score,15);
  const penalized = fight({...boss,target:7},[prep,rage],[]);
  assert.deepEqual(penalized.values,[6,2,6]);
  assert.equal(penalized.win,false);
});

test('a reduced rest penalty requires a recruit who sat out the previous fight', () => {
  const boss = {...tiers[4][0], target:12};
  const fighter = power => ({ability:'Armor', stamina:2, stats:[power,3,4,3,3,3]});
  const [a, b, c] = [fighter(7), fighter(6), fighter(5)];
  const rested = [{duo:[b,c], roster:[a,b,c]}];
  const justRecruited = [{duo:[b,c], roster:[b,c]}];
  const trial = {...boss, restedPenalty:1};
  assert.equal(fight(boss,[a,b],rested).win,false);
  assert.equal(fight(trial,[a,b],justRecruited).win,false);
  assert.equal(fight(trial,[a,b],rested).win,true);
  assert.ok(fight(trial,[a,b],rested).effects.includes('Adamantium shell −1 Power'));
});

test('individual challenge targets apply to boss triggers, wins, and partial points', () => {
  const boss = {...tiers[4][2], target:12, challengeTargets:{0:11,3:10}};
  const fighter = () => ({ability:'Armor', stamina:2, stats:[6,3,4,5,3,3]});
  const duo = [fighter(), fighter()];
  assert.equal(fight(boss,duo,[]).score,15);
  const result = fight({...boss,challengeTargets:{0:11,3:11}},duo,[]);
  assert.deepEqual(result.values,[10,10,12]);
  assert.equal(result.score,13);
  assert.equal(result.win,false);
});

function exhaustiveResults(day) {
  const scores = new Map();
  let probability = 0;
  function walk(actions, weight) {
    const state = replay(day,actions);
    const {roster, fights, wins, total} = state;
    if (fights.length === 5) {
      const score = 76 * wins + total;
      scores.set(score, (scores.get(score) ?? 0) + 1);
      if (wins === 5) probability += weight;
      return;
    }
    const due = fights.length + 2;
    if (roster.length < due || (roster.length === due && roster.at(-1).ability === 'Fourth Wall')) {
      for (let i=0; i<3; i++) walk([...actions,i], weight/3);
      return;
    }
    const pairs = [];
    roster.forEach((a,i) => roster.forEach((b,j) => {
      if (i < j && remaining(a,fights) && remaining(b,fights)) pairs.push([i,j]);
    }));
    assert.ok(pairs.length);
    for (const pair of pairs) walk([...actions,pair], weight/pairs.length);
  }
  walk([],1);
  return {scores, probability};
}

test('v3 cached ranks, best and sweep odds agree with exhaustive replay', () => {
  const day = dailyGauntlet('2027-01-14');
  assert.deepEqual(generate(day.date,day.attempt),day);
  const result = solve(day);
  const {scores, probability} = exhaustiveResults(day);
  assert.deepEqual(new Map(result.scores), scores);
  assert.equal(result.best.total + 76 * 5, Math.max(...scores.keys()));
  assert.ok(Math.abs(result.probability - probability) < 1e-10);
  assert.ok(result.openings >= 2 && result.probability <= 0.00025);
});

test('a finale with a rest penalty and individual target agrees with exhaustive replay', async () => {
  const balanced = await import('../src/gauntlet/gauntlet-v4.js');
  const day = balanced.dailyGauntlet('2027-01-14');
  const finale = day.bosses.at(-1);
  const bosses = [...day.bosses.slice(0, -1), {...finale, restedPenalty:0, challengeTargets:{[finale.tests[0]]:11}}];
  const variant = {...day, bosses};
  const {scores, probability} = exhaustiveResults(variant);
  const result = solve(variant);
  assert.deepEqual(new Map(result.scores), scores);
  assert.ok(Math.abs(result.probability - probability) < 1e-10);
  assert.deepEqual(solve(variant,true).finaleChoices, result.finaleChoices);
});

test('a reserved finale use opens only after the qualifying rest and preserves use counts', async () => {
  const speed = await import('../src/gauntlet/gauntlet-v6.js');
  const day = speed.dailyGauntlet('2027-01-02');
  const [first, ...later] = day.packs;
  const starter = {...first[0], stamina:2, restForFinale:2};
  const variant = {...day, packs:[[starter, ...first.slice(1)], ...later]};
  const prefix = [0,2,[0,1],1,[1,2],2,[0,3],0];
  const beforeFinale = replay(variant,prefix);
  assert.equal(remaining(starter,beforeFinale.fights),0);
  assert.throws(() => replay(variant,[...prefix,[0,2]]), /Unavailable/);
  const finale = [...prefix,[2,4],2];
  const ready = replay(variant,finale);
  assert.equal(remaining(starter,ready.fights),1);
  assert.equal(usesSpent(starter,ready.fights),2);
  assert.equal(remaining(starter,replay(variant,[...finale,[0,5]]).fights),0);
  const spentEarly = replay(variant,[0,2,[0,1],1,[0,2],2,[1,3],0,[2,4],2]);
  assert.equal(remaining(starter,spentEarly.fights),0);
  const {scores, probability} = exhaustiveResults(variant);
  const result = solve(variant);
  assert.deepEqual(new Map(result.scores),scores);
  assert.ok(Math.abs(result.probability - probability) < 1e-10);
});


test('v4 supports all first picks and a sweep without early recruitment', async () => {
  const balanced = await import('../src/gauntlet/gauntlet-v4.js');
  const day = balanced.dailyGauntlet('2027-01-14');
  assert.deepEqual(balanced.generate(day.date, day.attempt), day);
  assert.equal(day.bosses.at(-1).target, 12);
  const result = balanced.solve(day, true);
  const full = balanced.solve(day);
  assert.equal(result.openings, 3);
  assert.ok(result.openingDuos.size >= 4);
  assert.ok(result.sweepsWithoutFourthWall);
  assert.equal(result.best.total, full.best.total);
  assert.equal(result.best.wins, 5);
  assert.equal(full.greedySweep, result.greedySweep);
  assert.equal(dailyGauntlet(day.date).bosses.at(-1).target, 11);
});

test('v6 rebuilds the Speed finale and offers usable passives while v4 retains its published rules', async () => {
  const balanced = await import('../src/gauntlet/gauntlet-v4.js');
  const speed = await import('../src/gauntlet/gauntlet-v6.js');
  const date = '2027-01-02';
  const day = speed.dailyGauntlet(date);
  assert.deepEqual(speed.generate(date,day.attempt),day);
  const boss = day.bosses.at(-1);
  assert.equal(boss.id,'204-darkseid');
  assert.deepEqual(boss.tests,[1,2,4]);
  assert.deepEqual(boss.challengeTargets,{1:10});
  const original = balanced.generate(date,day.attempt).bosses.at(-1);
  assert.deepEqual(original.tests,[0,2,4]);
  assert.equal(original.challengeTargets,undefined);
  day.packs.forEach((pack,i) => pack.forEach(card => assert.ok(eligible(card,i+1,day.bosses))));
  const result = speed.solve(day,true);
  assert.ok(result.openings === 3 && result.openingDuos.size >= 4 && result.sweepsWithoutFourthWall);
  assert.ok(result.probability <= 0.0005);
});

test('v7 rotates finale bosses across years while rebuilding each screened day', async () => {
  const rotation = await import('../src/gauntlet/gauntlet-v7.js');
  const finales = [];
  for (let i = 0; i < 9; i++) {
    const date = new Date(Date.UTC(2026,11,28+i)).toISOString().slice(0,10);
    const day = rotation.dailyGauntlet(date);
    const finale = day.bosses.at(-1);
    assert.notEqual(finale.id,finales.at(-1));
    finales.push(finale.id);
    assert.deepEqual(rotation.generate(date,day.attempt),day);
    assert.equal(finale.target,12);
    if (finale.id === '204-darkseid') assert.deepEqual(finale.challengeTargets,{1:10});
    const result = rotation.solve(day,true);
    assert.ok(result.openings === 3 && result.openingDuos.size >= 4 && result.sweepsWithoutFourthWall);
    assert.ok(result.probability <= 0.0005);
  }
  assert.equal(new Set(finales).size,3);
});
