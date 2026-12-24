// Dates identify saves and links even when the screened calendar wraps.
export function newYorkDay(now = new Date()) {
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(now);
}

export function dayLabel(day) {
  return new Date(day + 'T12:00:00Z').toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
  });
}

export function dayOffset(day) {
  const time = Date.parse(day + 'T00:00:00Z');
  if (!Number.isFinite(time) || new Date(time).toISOString().slice(0, 10) !== day) {
    throw Error('Invalid challenge date');
  }
  return (time - Date.UTC(2026, 11, 23)) / 86400000;
}

export function tidesDraft(day, calendar, roster, bosses) {
  const offset = dayOffset(day);
  const entry = calendar[((offset % calendar.length) + calendar.length) % calendar.length];
  const { version, ...groups } = roster;
  const pool = new Map(Object.values(groups).flat().map(card => [card.id, card]));
  const first = entry.ids.map(id => {
    const card = pool.get(id);
    if (!card?.portrait) throw Error('Unknown recruit ' + id);
    return id === 'anubis' || id === 'ra' ? { ...card, price: 6 } : card;
  });
  const boss = bosses.find(b => b.id === entry.boss);
  const missions = [...boss.openings, boss.middles[entry.middle], boss.finale];
  return {
    roster: { version, first },
    encounter: {
      id: boss.id, name: boss.name, opening: boss.opening,
      jobs: missions.map(m => m.name),
      briefs: missions.map(m => m.brief),
      phases: missions.map(m => m.weights),
    },
  };
}
