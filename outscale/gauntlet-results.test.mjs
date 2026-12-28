import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { catalog, daily, replay, solve } from './gauntlet/rules.js';
import { runResults } from './gauntlet/results.js';

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url)));
const date = '2026-12-28';
const board = daily(date, read('gauntlet/legends-2.json'), catalog(read('roster-v8.json'), read('ratings-v9.json')));
const solved = solve(board);
const run = replay(board, [0,0,[0,1],0,[0,2],0,[1,3],0,[2,4],0,[3,5]]);
const render = (own, other) => runResults(board, date, own, other, solved,
  (boss, fight) => `<p>${boss.name} · ${fight.values.join(',')}</p>`);

test('Gauntlet shows five fights with separate disclosures for the daily best', () => {
  const html = render(run);
  const [main, spoiler] = html.split('<details class="best-run">');
  assert.match(main, /Gauntlet &nbsp; #6/);
  assert.match(main, /3\/5 wins/);
  assert.equal(main.match(/class="fight-row"/g).length, 5);
  assert.equal(main.match(/class="tally-face price-tier"/g).length, 10);
  for (const [i, fight] of run.fights.entries()) {
    assert.ok(main.includes(`aria-controls="fight-${i+1}" aria-expanded="false"`));
    assert.ok(main.includes(`id="fight-${i+1}" class="fight-details" hidden`));
    assert.ok(main.includes(`${board.bosses[i].name} · ${fight.values.join(',')}`));
    assert.ok(spoiler.includes(`aria-controls="best-fight-${i+1}"`));
    for (const card of fight.duo) assert.ok(main.includes(`data-report-fighter="${card.id}"`));
  }
  assert.match(render(solved.best), /Clean sweep!/);
});

test('Gauntlet compares both duos and ranks wins before points', () => {
  const rival = replay(board, [2,2,[0,1],2,[0,2],2,[1,3],2,[2,4],2,[3,5]]);
  const html = render(run, rival).split('<details class="best-run">')[0];
  assert.equal(html.match(/class="match-side"/g).length, 10);
  assert.match(html, /You won!/);
  assert.match(render(rival, run), /They won/);
  assert.match(render(run, run), /It’s a tie/);
  assert.match(render(run, { ...run, total: run.total + 1 }), /They won/);
  assert.match(render(run, { ...rival, total: run.total + 1 }), /You won!/);
  for (const fight of rival.fights) assert.ok(html.includes(fight.values.join(',')));
});
