// Compare the entire retained score distribution against independent, unpruned
// Team Draft calls. Include both openings even when one is strictly dominated.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { scoreTeam } from '../../src/team-draft/team.js';
import { tidesDraft } from '../harbor-tides.js';
import { createTrial } from '../relics/rules.js';
import { enumerate } from '../relics/solve.js';

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url)));
const calendar = read('tides-v2.json'), bosses = read('tides-encounters.json');
const roster = read('../roster-v6.json'), ratings = read('../ratings-v8.json');
let calls = 0;
for (let i = 0; i < 12; i++) {
  const day = new Date(Date.UTC(2026, 11, 23 + i)).toISOString().slice(0, 10);
  const game = createTrial(tidesDraft(day, calendar, roster, bosses), ratings);
  const [a,b,m,f] = game.encounter.phases.map(weights => ({ weights }));
  const draft = { version: '17', missions: [a,m,f], approaches: [a,b], budget: 14, shop: game.cards.slice() };
  const rows = [[], [], []], masks = [0, 0, 0];
  const key = (masks, item, wearer) => masks.join('/') + ':' + item + ':' + wearer;
  const pending = new Map(enumerate(game).map(x => [key(x.masks, x.item, x.wearer), x]));
  function check(left, item, wearer) {
    const first = scoreTeam(draft, rows, 0);
    const second = scoreTeam(draft, rows, 1);
    calls += 2;
    const a = Math.round(first.total * 10), b = Math.round(second.total * 10);
    if (Math.max(a, b) < 365) return;
    const id = key(masks, item, wearer);
    const x = pending.get(id);
    const green = (a >= b ? first : second).scores.every(s => s >= 12);
    assert.deepEqual([x.a, x.b, x.green, x.left], [a, b, green, left], day + ' ' + id);
    pending.delete(id);
  }
  function visit(start, money) {
    for (let j = start; j < 18; j++) {
      const left = money - game.cards[j].price;
      if (left < 0) continue;
      for (let slot = 0; slot < 3; slot++) {
        rows[slot].push(game.cards[j].id);
        masks[slot] |= 1 << j;
        check(left);
        // Enumerate every purchase affordable at $1. The $2 cases are a subset.
        if (left) {
          draft.budget = 13;
          for (let s = 0; s < 3; s++) {
            for (let bits = masks[s]; bits; bits &= bits - 1) {
              const k = 31 - Math.clz32(bits & -bits);
              for (let item = 0; item < 4; item++) {
                if ((item === 0 && s !== 0) || (item === 2 && s !== 2)
                  || (item === 3 && rows[s].length !== 1)) continue;
                draft.shop[k] = game.upgrades[item][k];
                check(left, item, k);
              }
              draft.shop[k] = game.cards[k];
            }
          }
          draft.budget = 14;
        }
        visit(j + 1, left);
        masks[slot] ^= 1 << j;
        rows[slot].pop();
      }
    }
  }
  visit(0, 14);
  assert.equal(pending.size, 0);
  console.log(day, calendar[i].boss, calendar[i].middle, calls, 'cumulative scoreTeam calls matched');
}
