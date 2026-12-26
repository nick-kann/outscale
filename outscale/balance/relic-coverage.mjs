// When a returning recruit still lacks a first-year win, start from one
// of their old winning shops and fit it into the new weekly rotation.
// Every substitution goes back through the same three-relic screen.
const winners = row => row.ids.filter((_, i) => row.winners & (1 << i));
const gap = (rows, day, id) => {
  let left = 1, right = 1;
  while (left <= 7 && !rows[day - left].ids.includes(id)) left++;
  while (right <= 7 && !rows[day + right].ids.includes(id)) right++;
  return [left, right];
};
function due(rows, day, id) {
  const [left, right] = gap(rows, day, id);
  return left + right > 7;
}

export function coverReturningRecruits(rows, previous, pool, tiers, catalog, profiles, inspect) {
  const tier = id => tiers.find(group => group.includes(id));
  const available = (rows, day) => catalog.map((_, i) => i).filter(i =>
    !rows[day - 1].items.includes(i) && !rows[day + 1].items.includes(i));
  const screen = (mission, ids, items) => inspect(ids.map(i => profiles(mission)[i]), items);
  const templates = previous.map(mission => {
    const ids = mission.ids.map(id => pool.indexOf(id));
    const items = mission.relics.map(id => catalog.findIndex(c => c.id === id));
    const [choice] = screen(mission, ids, items);
    return { ...choice, ids, mission };
  });

  function fit(id, { day, template, banned, required, cost }) {
    const { mission } = template;
    const offers = available(rows, day);
    function check(ids) {
      const choice = screen(mission, ids, offers).find(o => o.winners & (1 << ids.indexOf(id)));
      if (choice) return { ...choice, mission, ids };
    }
    let row = check(template.ids);
    if (!row) return;
    // First remove conflicts inside the proposed shop.
    improve: while (cost(row.ids)) {
      const missing = required.filter(i => !row.ids.includes(i));
      const remove = row.ids.filter(i => i !== id && !required.includes(i));
      remove.sort((a, b) => Number(banned.has(b)) - Number(banned.has(a)));
      for (const old of remove) {
        const group = tier(old);
        for (const fresh of [...missing, ...group]) {
          if (!group.includes(fresh) || banned.has(fresh) || row.ids.includes(fresh)) continue;
          const ids = row.ids.map(i => i === old ? fresh : i);
          if (cost(ids) >= cost(row.ids)) continue;
          const improved = check(ids);
          if (improved) {
            row = improved;
            continue improve;
          }
        }
      }
      break;
    }

    // Stage neighboring edits together. Preserve all their existing wins.
    const trial = rows.slice();
    trial[day] = row;
    function replace(d, old, fresh) {
      const current = trial[d];
      if ([d - 1, d, d + 1].some(n => trial[n].ids.includes(fresh))) return false;
      const ids = current.ids.map(i => i === old ? fresh : i);
      for (const choice of screen(current.mission, ids, available(trial, d))) {
        const next = { ...choice, ids, mission: current.mission };
        if (!winners(current).every(i => winners(next).includes(i))) continue;
        if (![...current.winningItems].every(i => next.winningItems.has(i))) continue;
        trial[d] = next;
        return true;
      }
      return false;
    }
    for (const d of [day - 1, day + 1]) {
      for (const old of trial[d].ids.filter(i => row.ids.includes(i))) {
        if (due(trial, d, old)) return;
        const group = tier(old);
        if (![...required, ...group].some(i => group.includes(i) && replace(d, old, i))) return;
      }
    }
    // Relocate a displaced recruit between their preceding and next offers.
    function move(i) {
      const [left, right] = gap(trial, day, i);
      if (left + right <= 7) return true;
      for (let offset = right - 7; offset <= 7 - left; offset++) {
        if (!offset || offset + left < 2 || right - offset < 2) continue;
        const d = day + offset;
        for (const old of trial[d].ids) {
          if (tier(i).includes(old) && !due(trial, d, old) && replace(d, old, i)) return true;
        }
      }
      return false;
    }
    if (!required.filter(i => !row.ids.includes(i)).every(move)) return;
    rows.splice(0, rows.length, ...trial);
    return true;
  }

  for (const [id, name] of pool.entries()) {
    const wins = rows.slice(0, 365).flatMap(winners);
    if (wins.includes(id)) continue;
    const candidates = [];
    for (const template of templates.filter(row => winners(row).includes(id))) {
      // Keep repairs in the first year and clear of the calendar boundary.
      for (let day = 16; day < 365 - 7; day++) {
        const current = rows[day];
        if (winners(current).some(i => wins.indexOf(i) === wins.lastIndexOf(i))) continue;
        const neighbors = [rows[day - 1], rows[day + 1]];
        if (neighbors.some(r => r.mission.boss === template.mission.boss)) continue;
        const banned = new Set(neighbors.flatMap(r => r.ids));
        const required = current.ids.filter(i => due(rows, day, i));
        const cost = ids => ids.filter(i => banned.has(i)).length + required.filter(i => !ids.includes(i)).length;
        candidates.push({ day, template, banned, required, cost, start: cost(template.ids) });
      }
    }
    candidates.sort((a, b) => a.start - b.start);
    if (!candidates.some(candidate => fit(id, candidate))) throw Error('No first-year win for ' + name);
  }
}
