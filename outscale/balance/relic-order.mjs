// Each day needs three different positions. Group each relic's appearances
// in threes so each group also gets one of every position. Pad partial groups
// with temporary dates, then find one perfect matching per position.
export function orderOffers(entries) {
  const groups = [];
  const byDay = entries.map(() => []);
  const last = new Map();
  entries.forEach(({ relics }, day) => {
    for (const id of relics) {
      let group = last.get(id);
      if (!group || group.count === 3) {
        group = { id, count: 0 };
        groups.push(group);
        last.set(id, group);
      }
      group.count++;
      byDay[day].push(group);
    }
  });
  const padding = groups.flatMap(group => Array(3 - group.count).fill(group));
  while (padding.length) byDay.push(padding.splice(0, 3));
  const ordered = entries.map(() => []);
  for (let slot = 0; slot < 3; slot++) {
    const assignment = new Map();
    function match(day, seen) {
      for (const group of byDay[day]) {
        if (seen.has(group)) continue;
        seen.add(group);
        if (!assignment.has(group) || match(assignment.get(group), seen)) {
          assignment.set(group, day);
          return true;
        }
      }
      return false;
    }
    for (let day = 0; day < byDay.length; day++) {
      if (!match(day, new Set())) throw Error('Invalid offer schedule');
    }
    for (const [group, day] of assignment) {
      byDay[day].splice(byDay[day].indexOf(group), 1);
      ordered[day]?.push(group.id);
    }
  }
  return entries.map((entry, day) => ({ ...entry, relics: ordered[day] }));
}
