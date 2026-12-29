import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { boardCounts, performanceRank, distribution, estimates } from './estimates/index.js';
import { simulate } from './balance/estimate-ranks.mjs';
import { gauntletRankLabel } from './gauntlet/rules.js';

const date = i => new Date(Date.UTC(2026,11,23+i)).toISOString().slice(0,10);
for (const [mode, days, size] of [['relics-5',504,451], ['legends-2',28,456]]) {
  test(mode + ' has reproducible daily simulations on the same cycle as the board', () => {
    const rows = JSON.parse(readFileSync(new URL('./estimates/' + mode + '.json', import.meta.url)));
    assert.equal(rows.length,days);
    for (let i=0;i<days;i++) {
      const counts = boardCounts(rows,date(i));
      assert.ok(counts.length <= size);
      assert.equal(counts.reduce((a,b) => a+b),10000);
      assert.deepEqual(boardCounts(rows,date(i-days)),counts);
      assert.deepEqual(boardCounts(rows,date(i+days)),counts);
    }
    const counts = boardCounts(rows,date(0));
    assert.deepEqual(counts.concat(Array(size-counts.length).fill(0)),simulate(mode,0));
  });
}
test('Estimates include ties, preserve the old labels on archived challenges and tolerate a missing file', async () => {
  const counts = [9000,900,100];
  assert.equal(performanceRank(counts,[],1),'Est. Top 10%');
  assert.equal(performanceRank(counts,[],2),'Est. Top 1.0%');
  assert.equal(performanceRank(counts,[],3),'Est. Top 0.1%');
  assert.equal(performanceRank(await estimates('relics-4',date(0)),counts,1),'Top 10%');
  assert.equal(performanceRank(null,counts,1),'');
  assert.equal(distribution(null,1),'');
  assert.throws(() => boardCounts([[0,99]],date(0)));
});
test('Gauntlet breaks ties by points and keeps wins more important than points', () => {
  const counts = Array(456).fill(0);
  counts[3*76+70]=6000;
  counts[4*76+63]=3000;
  counts[4*76+64]=1000;
  const rank = (wins,total) => gauntletRankLabel({counts},{wins,total});
  assert.equal(rank(3,70),'Est. Top 100%');
  assert.equal(rank(4,63),'Est. Top 40%');
  assert.equal(rank(4,64),'Est. Top 10%');
  assert.match(distribution(counts,4*76+63,true), /1000 runs beat your score and 3000 tied it/);
});
