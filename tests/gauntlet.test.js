import test from 'node:test';
import assert from 'node:assert/strict';
import {dailyGauntlet,generate,replay,remaining,solve,fight,gauntletRankLabel} from '../src/gauntlet/gauntlet.js';

test('daily Gauntlet matches the precomputed seed and exhaustive legal runs',()=>{
  for(const date of ['2026-12-17','2027-01-01','2028-02-29']) {
    const day=dailyGauntlet(date);
    assert.deepEqual(generate(date,day.attempt),day);
    assert.equal(new Set(day.packs.flat().map(c=>c.name)).size,12);
    const result=solve(day);
    let best=0, runs=0, atOrAbove=0;
    for(let n=0;n<81;n++) {
      const [a,b,c,d]=day.packs.map((_,i)=>Math.floor(n/3**i)%3);
      for(const mid of [[0,1],[0,2],[1,2]]) {
        for(const end of [[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]]) {
          const actions=[a,b,[0,1],c,mid,d,end];
          const unavailable=mid.some(i=>i<2&&end.includes(i)&&day.packs[i][actions[i]].stamina===2);
          if(unavailable) {assert.throws(()=>replay(day,actions),/Unavailable/);continue;}
          const state=replay(day,actions);
          runs++;
          if (state.wins>2 || (state.wins===2 && state.total>=38)) atOrAbove++;
          assert.ok(state.total<=45);
          if(state.wins===3) best=Math.max(best,state.total);
        }
      }
    }
    assert.equal(result.runs,runs);
    assert.equal(
      gauntletRankLabel(result,{wins:2,total:38}),
      `Top ${Math.ceil(100*atOrAbove/runs)}%`,
    );
    assert.equal(result.best.wins,3);
    assert.equal(result.best.total,best);
    assert.ok(result.openings>=2);
  }
});

test('Gauntlet enforces commitments and resumes from JSON',()=>{
  const day=dailyGauntlet('2027-01-01');
  const actions=[1,2,[0,1],0];
  assert.deepEqual(replay(day,JSON.parse(JSON.stringify(actions))),replay(day,actions));
  assert.throws(()=>replay(day,[0,1,2]));
  assert.throws(()=>replay(day,[...actions,[1,1]]));
  assert.throws(()=>replay(day,[...actions,[0,1],0,[2,3],0]));
});

test('passives, boss checks, stamina and weakest stat scoring',()=>{
  const boss={tests:[0,1,2],check:3,limit:5,hit:1,target:30,invert:false};
  const a={stats:[4,3,3,4,2,2],stamina:3,ability:'Heavy hitter',compare:1};
  const b={stats:[2,4,3,2,1,1],ability:'Leadership'};
  const first=fight(boss,[a,b],[]);
  assert.deepEqual(first.values,[6,4,7]);
  assert.equal(first.raw,28);
  assert.equal(first.score,11);
  assert.equal(first.win,false);
  b.stats[3]=5;
  const second=fight(boss,[a,b],[first]);
  assert.equal(second.raw,35);
  assert.equal(second.score,14);
  assert.equal(remaining(a,[first,second]),1);
});

test('v2 keeps viable openings and screens by decision probability while v1 stays reproducible',()=>{
  const date='2026-12-17';
  const original=dailyGauntlet(date,'1');
  assert.equal(original.attempt,0);
  assert.equal(original.packs[0][1].name,'Multiple Man');
  assert.ok(Math.abs(solve(original).probability-0.22770919067215392)<1e-10);
  const current=dailyGauntlet(date);
  assert.ok(current.attempt>0);
  assert.deepEqual(current,dailyGauntlet(date,'2'));
  for(let i=0;i<=current.attempt;i++) {
    const result=solve(generate(date,i));
    assert.equal(result.openings>=2 && result.probability<=0.10,i===current.attempt);
  }
  assert.throws(()=>dailyGauntlet(date,'3'));
});
