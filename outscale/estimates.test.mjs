import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { boardCounts, performanceRank, distribution, rankGuide, estimates } from './estimates/index.js';
import { simulate } from './balance/estimate-ranks.mjs';
import { gauntletRankLabel } from './gauntlet/rules.js';

const date = i => new Date(Date.UTC(2026,11,23+i)).toISOString().slice(0,10);
for (const [mode, days, size] of [['relics-6',504,451], ['relics-5',504,451], ['legends-2',28,456], ['reserve-2',28,456], ['reserve-4',28,456]]) {
  test(mode + ' has reproducible daily simulations on the same cycle as the board', () => {
    const rows = JSON.parse(readFileSync(new URL('./estimates/' + mode + '.json', import.meta.url)));
    assert.equal(rows.length,days);
    const ranks = new Set();
    for (let i=0;i<days;i++) {
      const counts = boardCounts(rows,date(i));
      assert.ok(counts.length <= size);
      assert.equal(counts.reduce((a,b) => a+b),10000);
      // A board can skip percentages, but the rotation should include intermediate ranks.
      for (let score=0; score<counts.length-1; score++) {
        if (counts[score]) ranks.add(performanceRank(counts,counts,score));
      }
      assert.deepEqual(boardCounts(rows,date(i-days)),counts);
      assert.deepEqual(boardCounts(rows,date(i+days)),counts);
    }
    for (let rank=1;rank<=6;rank++) assert.ok(ranks.has(`Est. Top ${rank}%`));
    const counts = boardCounts(rows,date(0));
    assert.deepEqual(counts.concat(Array(size-counts.length).fill(0)),simulate(mode,0));
  });
}
test('Estimated ranks round to whole percentages, exclude ties and reserve #1 for the true maximum', () => {
  const original = [1,1,1,1,1,1,1];
  const counts = [9040,810,40,60,50];
  const rank = score => performanceRank(counts,original,score);
  assert.equal(rank(0),'Est. Top 10%'); // 9.6%
  assert.equal(rank(1),'Est. Top 2%'); // 1.5%
  assert.equal(rank(2),'Est. Top 1%'); // 1.1%
  assert.equal(rank(3),'Est. Top 1%'); // 0.5%
  assert.equal(rank(4),'Est. Top 1%');
  assert.equal(rank(5),'Est. Top 1%');
  assert.equal(rank(6),'PERFECT · #1');
  assert.equal(performanceRank([9000,1000],[1,1],1),'PERFECT · #1');
});
test('Archived boards keep their published ranks and missing estimates never fall back to them', async () => {
  const counts = [9000,900,100];
  assert.equal(performanceRank(await estimates('relics-4',date(0)),counts,1),'Top 10%');
  assert.equal(performanceRank(null,counts,1),'');
  assert.equal(distribution(null,1),'');
  assert.throws(() => boardCounts([[0,99]],date(0)));
});
test('Gauntlet orders wins before points and recognizes a tied optimum', () => {
  const counts = Array(456).fill(0);
  counts[3*76+70]=6000;
  counts[4*76+63]=3000;
  counts[4*76+64]=1000;
  const rank = (wins,total) => gauntletRankLabel({counts,scores:counts},{wins,total});
  assert.equal(rank(3,70),'Est. Top 40%');
  assert.equal(rank(4,63),'Est. Top 10%');
  assert.equal(rank(4,64),'PERFECT · #1');
  assert.match(distribution(counts,4*76+63,true), /1000 runs beat your score and 3000 tied it/);
});
test('The scoring guide counts only better runs and omits unavailable estimates', () => {
  const counts = [1000, 8951, 49];
  const html = rankGuide(counts, 1, performanceRank(counts, counts, 1));
  assert.match(html, /49 of 10,000/);
  assert.match(html, /Est. Top 1%/);
  assert.equal(rankGuide(null, 1, ''), '');
});
