// Exercise the shared ratings with existing Legends 1 mechanics, without changing live packs.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { catalog, daily, eligible, remaining, replay, solve } from '../gauntlet/rules.js';
import { generateCalendar } from './gauntlet-calendar.mjs';

const read = path => JSON.parse(readFileSync(new URL('../' + path, import.meta.url)));
const original = catalog(read('roster-v6.json'), read('ratings-v8.json'));
const trial = read('balance/expansion-v3.json');
const provisional = {
  einstein: 'Eureka', tortoise: 'Momentum', aladdin: 'Quick Start', alexander: 'Strategist',
  ahab: 'Duelist', spartacus: 'Leadership', toothfairy: 'Burst Speed', bigfoot: 'Heavy Hitter',
  jekyll: 'Preparation', gilgamesh: 'Duelist', frost: 'Burst Speed', mummy: 'Armor',
  werewolf: 'Momentum', apollo: 'Duelist', baba: 'Preparation', heimdall: 'Leadership',
  ares: 'Heavy Hitter', genie: 'Quick Start',
};

export function trialCards({ initial = false } = {}) {
  const cards = new Map(original);
  const abilities = new Map([...original.values()].map(c => [c.ability, c]));
  for (const card of trial.recruits) {
    // Hold the screened offers fixed to isolate the benefit of Hyde's strength.
    const passive = !initial && card.id === 'jekyll' ? 'Heavy Hitter' : provisional[card.id];
    const { ability, bonus, affected, text } = abilities.get(passive);
    cards.set(card.id, { ...card, ability, bonus, affected, text, stats: card.ratings });
  }
  assert.equal(cards.size, 90);
  return cards;
}

// Count actual deployments, including alternatives beyond the highest-scoring sweep.
export function sweepDeployments(board, expected) {
  const used = new Set();
  let sweeps = 0;
  function walk(actions) {
    const { roster, fights, wins } = replay(board, actions);
    if (wins !== fights.length) return;
    if (wins === 5) {
      sweeps++;
      for (const f of fights) for (const c of f.duo) used.add(c.id);
      return;
    }
    if (roster.length < wins + 2) {
      for (let i = 0; i < 3; i++) walk([...actions, i]);
      return;
    }
    for (let i = 0; i < roster.length; i++) {
      if (!remaining(roster[i], fights)) continue;
      for (let j = i + 1; j < roster.length; j++) {
        if (remaining(roster[j], fights)) walk([...actions, [i, j]]);
      }
    }
  }
  walk([]);
  if (expected !== undefined) assert.equal(sweeps, expected);
  return used;
}

const dateAt = i => new Date(Date.UTC(2026, 11, 23 + i)).toISOString().slice(0, 10);

// A legal offer can still be unusable in every sweep. Replace one offer at a
// time, preserving every other recruit's last opportunity to fight in a sweep.
export function coverDeployments(calendar, cards) {
  const repairs = [];
  const used = calendar.map((_, i) => sweepDeployments(daily(dateAt(i), calendar, cards)));
  for (const [id, card] of cards) {
    if (used.some(set => set.has(id))) continue;
    const found = calendar.some((row, i) => {
      if (row.packs.flat().includes(id)) return false;
      const board = daily(dateAt(i), calendar, cards);
      const essential = [...used[i]].filter(key => !used.some((set, j) => j !== i && set.has(key)));
      for (const [p, pack] of board.packs.entries()) {
        if (!eligible(card, p, board.bosses)) continue;
        for (const [slot, old] of pack.entries()) {
          if (essential.includes(old.id)) continue;
          const candidate = { ...board, packs: board.packs.with(p, pack.with(slot, card)) };
          const result = solve(candidate, true);
          if (result.openings.size < 3 || result.pairs.size < 4 || result.probability > .0005) continue;
          const next = sweepDeployments(candidate, result.sweeps);
          if (!next.has(id) || !essential.every(key => next.has(key))) continue;
          repairs.push({ day: i + 1, pack: p + 1, from: old.id, to: id });
          row.packs[p][slot] = id;
          used[i] = next;
          return true;
        }
      }
      return false;
    });
    assert.ok(found, 'Missing deployment for ' + id);
  }
  return repairs;
}

export function audit(calendar, cards) {
  const counts = Object.fromEntries([...cards].map(([id, c]) => [id, { ability:c.ability, offers:0, used:0 }]));
  const days = calendar.map((row, i) => {
    const board = daily(dateAt(i), calendar, cards);
    const result = solve(board, true);
    assert.equal(result.openings.size, 3);
    assert.ok(result.pairs.size >= 4 && result.probability <= .0005);
    assert.equal(result.best.wins, 5);
    const used = sweepDeployments(board, result.sweeps);
    for (const id of row.packs.flat()) {
      counts[id].offers++;
      counts[id].used += Number(used.has(id));
    }
    return { finale: row.bosses.at(-1), pairs: result.pairs.size, sweeps: result.sweeps,
      best: result.best.total, probability: result.probability, greedy: result.greedySweep };
  });
  assert.equal(days.length, 28);
  assert.ok(Object.values(counts).every(c => c.offers));
  return { days, counts };
}

if (import.meta.main) {
  const cards = trialCards({ initial: true });
  const calendar = generateCalendar(cards);
  const repairs = coverDeployments(calendar, cards);
  const before = audit(calendar, cards);
  const trial = audit(calendar, trialCards());
  assert.ok(Object.values(trial.counts).every(c => c.used));
  console.log(JSON.stringify({ baseline: audit(read('gauntlet/legends-1.json'), original),
    before, trial, repairs, calendar }, null, 2));
}
