import assert from 'node:assert/strict';
import { test } from 'node:test';
import { copyResultsButton } from '../src/shared/results-copy.js';
import { resultButtons, shareResults } from './results-share.js';

const native = { classList: { contains: name => name === 'results-share' } };
const text = 'OUTSCALE · The Hydra\n🟩🟩🟩 38.1/41.7 challenge best · Top 2% of three-phase lineups\nhttps://playoutscale.com/?v=tides-1&day=2026-12-25&team=0jc-g-f';

test('Both modes keep Copy results and offer native sharing only when supported', async t => {
  for (const id of ['share', 'copy']) assert.equal(resultButtons(id), copyResultsButton(id));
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
