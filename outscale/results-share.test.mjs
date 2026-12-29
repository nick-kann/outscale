import assert from 'node:assert/strict';
import { test } from 'node:test';
import { copyResultsButton } from '../src/shared/results-copy.js';
import { resultButtons, resultTitle, resultRankLine, shareResults } from './results-share.js';

const native = { classList: { contains: name => name === 'results-share' } };
const text = resultTitle('2026-12-25', 'The Hydra') + '\n🟩🟩🟩  38.1 / 41.7\n\n🏆 Top 2%\nhttps://playoutscale.com/team-draft?v=tides-1&day=2026-12-25&team=0jc-g-f';

test('Both modes number shares from the same daily calendar', () => {
  assert.equal(resultTitle('2026-12-23', 'Fenrir'), 'OUTSCALE #1 · Fenrir');
  assert.equal(resultTitle('2026-12-28', 'Cthulhu'), 'OUTSCALE #6 · Cthulhu');
  assert.equal(resultTitle('2026-12-28', 'Gauntlet'), 'OUTSCALE #6 · Gauntlet');
  assert.equal(resultTitle('2026-12-22', 'Gauntlet'), 'OUTSCALE 2026-12-22 · Gauntlet');
  assert.equal(resultTitle(null, 'The Kraken'), 'OUTSCALE · The Kraken');
});

test('Both modes keep Copy results and offer native sharing only when supported', async t => {
  for (const id of ['share', 'copy']) {
    assert.ok(resultButtons(id).includes(copyResultsButton(id)));
    assert.match(resultButtons(id), /Challenge a friend/);
    assert.doesNotMatch(resultButtons(id), /results-share"/);
  }
  const share = t.mock.fn();
  const writeText = t.mock.fn();
  Object.assign(navigator, { share, clipboard: { writeText } });
  t.after(() => { delete navigator.share; delete navigator.clipboard; });

  for (const id of ['share', 'copy']) {
    const buttons = resultButtons(id);
    assert.ok(buttons.includes(copyResultsButton(id)));
    assert.match(buttons, /aria-label="Share results"/);
  }
  assert.equal(await shareResults(native, text), true);
  assert.deepEqual(share.mock.calls[0].arguments, [{ text }]);
  assert.equal(writeText.mock.callCount(), 0);

  const label = {};
  const copy = { classList: { contains: () => false }, dataset: {}, querySelector: () => label };
  assert.equal(await shareResults(copy, text), true);
  assert.deepEqual(writeText.mock.calls[0].arguments, [text]);
  assert.equal(label.textContent, 'COPIED');
  assert.equal(share.mock.callCount(), 1);
});

test('Canceling the share sheet is quiet and other failures allow manual copy', async t => {
  t.after(() => { delete navigator.share; });
  navigator.share = async () => { throw new DOMException('Canceled', 'AbortError'); };
  assert.equal(await shareResults(native, text), true);
  navigator.share = async () => { throw new DOMException('Blocked', 'NotAllowedError'); };
  assert.equal(await shareResults(native, text), false);
});

test('Shared ranks omit the estimate prefix and preserve perfect and missing ranks', () => {
  assert.equal(resultRankLine('Est. Top 18%'), '🏆 Top 18%\n');
  assert.equal(resultRankLine('Top 2%'), '🏆 Top 2%\n');
  assert.equal(resultRankLine('PERFECT · #1'), '🏆 PERFECT · #1\n');
  assert.equal(resultRankLine(''), '');
});
