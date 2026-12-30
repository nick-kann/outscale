// Local shared-board experiment. The published pantheon-1 referee is independent.
import { readFileSync } from 'node:fs';

const sheet = readFileSync(new URL('../board-abilities.md', import.meta.url), 'utf8');
export const cards = new Map();
for (const row of sheet.split('\n')) {
  const [, name, cost, hp, attack, range] = row.split('|').map(s => s.trim());
  if (Number(cost) > 0) cards.set(name, { name, cost: +cost, hp: +hp, attack: +attack, range: +range });
}

export const column = p => p % 7;
export const row = p => Math.floor(p / 7);
export const forward = side => side ? -7 : 7;
export const remaining = f => f.side ? row(f.p) : 6 - row(f.p);
export const distance = (a, b) => (column(a) - column(b)) ** 2 + (row(a) - row(b)) ** 2;
export const cells = Array.from({ length: 49 }, (_, i) => i);
export const adjacent = cells.map(p => cells.filter(q => distance(p, q) === 1));

// For the tested ranges (<= 3), only straight, diagonal and knight offsets occur.
// A (2,1) segment crosses both inner cells. A diagonal touches neither corner neighbor.
const between = cells.map(p => cells.map(q => {
  if (distance(p, q) > 9 || distance(p, q) <= 2) return [];
  const dx = column(q) - column(p), dy = row(q) - row(p);
  const step = Math.abs(dx) === Math.abs(dy) ? (q - p) / 2 :
    Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) : 7 * Math.sign(dy);
  return p + step === q - step ? [p + step] : [p + step, q - step];
}));
export function clear(board, p, q, range) {
  return distance(p, q) <= range ** 2 && between[p][q].every(cell => !board[cell]);
}

export function recruit(name, side, p, born = 0) {
  const card = cards.get(name);
  if (!card) throw Error('Unknown trial fighter: ' + name);
  return { ...card, side, p, born, max: card.hp, ready: true, aegis: 0, palm: 0 };
}

function shield(f, damage) {
  const absorbed = Math.min(f.aegis, damage);
  f.aegis -= absorbed;
  const wall = Math.min(f.wall, damage - absorbed);
  f.wall -= wall;
  return damage - absorbed - wall;
}

function armor(f, ranged) {
  if (!ranged || f.name !== 'Tin Woodman' || !f.ready) return;
  f.ready = false;
  f.plate = 2;
}

function reduce(f, amount) {
  const saved = Math.min(f.plate, amount);
  f.plate -= saved;
  return amount - saved;
}

function rescue(active) {
  for (const ra of active) {
    if (ra.name !== 'Ra' || ra.hp <= 0 || !ra.ready) continue;
    const target = active.filter(f => f.side === ra.side && f.hp <= 0 && distance(f.p, ra.p) <= 4)
      .sort((a, b) => remaining(a) - remaining(b) || column(a.p) - column(b.p))[0];
    if (target) {
      target.hp = 3;
      target.stopped = true;
      ra.ready = false;
    }
  }
}

// Plans are committed before either side sees the other. Resolve one exchange in place.
// Orders use object references so a target keeps its identity through movement.
export function resolve(state, round, orders) {
  const { units, marks, stats } = state;
  const active = units.filter(f => f.born < round);
  const hold = { type: 'hold' };
  for (const f of active) {
    f.order = orders.get(f) ?? hold;
    f.stopped = f.stone = f.sealed = false;
    f.wall = f.plate = f.damage = f.piercing = 0;
    if (!['move', 'basic', 'hold'].includes(f.order.type)) f.ready = false;
  }
  for (const f of active) if (f.order.type === 'stone') f.order.target.stone = true;
  for (const f of active) if (!f.stone && f.order.type === 'seal') f.order.target.sealed = true;
  const protectedFromHit = f => f.stone || f.sealed;
  for (const f of active) {
    if (f.stone) continue;
    const { type, target } = f.order;
    switch (type) {
      case 'palm':
        if (round >= 20) throw Error('No impact round left');
        f.palm = round + 1;
        stats.cast++;
        break;
      case 'heal': target.hp = Math.min(target.max, target.hp + 3); break;
      case 'aegis': target.aegis = 3; target.expires = round + 1; break;
      case 'wall':
        for (const ally of active) {
          if (ally.side === f.side && distance(ally.p, f.p) <= 1) ally.wall = ally === f ? 3 : 2;
        }
        break;
      case 'spear': marks.push({ due: round + 1, side: f.side, file: column(target.p) }); break;
    }
  }
  for (const f of active) {
    if (protectedFromHit(f)) continue;
    for (const [target, amount] of f.order.hits ?? []) {
      if (protectedFromHit(target)) continue;
      armor(target, distance(f.p, target.p) > 1);
      if (f.order.type === 'execute') target.piercing += amount;
      else target.damage += amount;
    }
  }
  for (const f of active) {
    f.hp -= reduce(f, f.piercing) + shield(f, reduce(f, f.damage));
    if (f.hp <= 0) f.palm = 0; // A later rescue does not undo the knockout.
  }
  rescue(active);
  for (const f of active) {
    if (f.hp <= 0 || f.name !== 'Werewolf' || !f.ready || f.order.type !== 'basic') continue;
    const victim = f.order.hits[0][0];
    if (!protectedFromHit(f) && victim.hp <= 0) {
      f.hp = Math.min(f.max, f.hp + 2);
      f.ready = false;
    }
  }

  const movers = active.filter(f => f.hp > 0 && !f.stopped && !protectedFromHit(f) && f.order.to != null);
  const arrivals = units.filter(f => f.born === round);
  for (const f of movers) {
    const to = f.order.to;
    if (!arrivals.some(a => a.p === to) && !movers.some(g => g !== f && g.order.to === to)) f.p = to;
  }
  for (const mark of marks) {
    if (mark.due !== round) continue;
    for (const f of active) {
      if (f.side !== mark.side && column(f.p) === mark.file && !protectedFromHit(f)) f.hp -= 3;
    }
  }
  state.marks = marks.filter(m => m.due > round);

  // Lock both casters' survival before either Palm can land in a mirror.
  const due = active.filter(f => f.palm === round && f.hp > 0);
  for (const caster of due) {
    caster.palm = 0;
    stats.landed++;
    for (const f of active) {
      if (f.side === caster.side || f.hp <= 0 || protectedFromHit(f)) continue;
      const braced = f.order.type === 'hold';
      stats.targets++;
      stats.braced += Number(braced);
      armor(f, distance(caster.p, f.p) > 1);
      const hit = shield(f, reduce(f, braced ? 1 : 3));
      stats.damage += Math.min(f.hp, hit);
      f.hp -= hit;
      if (f.hp <= 0) {
        stats.kills++;
        if (remaining(f) === 0) stats.denied++;
      }
    }
  }
  const goals = [0, 0];
  state.units = units.filter(f => {
    if (f.expires === round) f.aegis = 0;
    if (f.hp <= 0) return false;
    if (remaining(f) !== 0) return true;
    goals[f.side]++;
    return false;
  });
  return Math.sign(goals[0] - goals[1]);
}

export function newState(units = []) {
  return { units, marks: [], stats: { cast: 0, warned: 0, inRange: 0, landed: 0, targets: 0, braced: 0, damage: 0, kills: 0, denied: 0 } };
}
