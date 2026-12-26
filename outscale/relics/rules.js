import { budget, createGame, fitRating, versionV5 } from '../harbor.js?v=relics-5';

// This local ruleset uses frozen Tides 2 shops. No extra recruits or separate currency.
export const version = 'relics-1';
export const relics = [
  { id: 'wings', name: 'Icarus’s Wings', lore: 'Fly before the sun melts the wax.',
    effect: '+2 Speed · Opening only', changes: { Speed: 2 }, allows: slot => slot === 0 },
  { id: 'well', name: 'Mímir’s Draught', lore: 'Odin paid an eye for a drink from the well of wisdom.',
    effect: '+2 Intelligence, −1 Combat', changes: { Intelligence: 2, Combat: -1 }, allows: () => true },
  { id: 'pelt', name: 'Nemean Lion’s Hide', lore: 'Save the hide that turned Heracles’ arrows for the last stand.',
    effect: '+2 Defense · Finale only', changes: { Defense: 2 }, allows: slot => slot === 2 },
  { id: 'spear', name: 'Gungnir', lore: 'Give Odin’s unerring spear to a lone fighter.',
    effect: '+2 Combat · Fight alone', changes: { Combat: 2 }, allows: (_, size) => size === 1 },
];

export const versionV2 = 'relics-2';
export const relicsV2 = [
  ...relics,
  { id: 'thread', name: 'Ariadne’s Thread', price: 1, lore: 'Leave a trail through the labyrinth to guide your team back.',
    effect: '+2 Tactics · Middle only', changes: { Tactics: 2 }, allows: slot => slot === 1 },
  { id: 'excalibur', name: 'Excalibur', lore: 'Draw Arthur’s blade and strike with a king’s strength.',
    effect: '+1 Power, +1 Combat', changes: { Power: 1, Combat: 1 } },
  { id: 'armor', name: 'Achilles’ Armor', lore: 'Stand behind the great shield Hephaestus forged for Achilles.',
    effect: '+2 Defense, −1 Speed', changes: { Defense: 2, Speed: -1 } },
  { id: 'helm', name: 'Helm of Hades', lore: 'Vanish from sight and slip behind enemy lines.',
    effect: '+2 Tactics, −1 Defense', changes: { Tactics: 2, Defense: -1 } },
  { id: 'fleece', name: 'Golden Fleece', price: 1, lore: 'Rally a fellow Argonaut for the voyage home.',
    effect: 'Double the first backup’s share · Team up', changes: {}, allows: (_, size) => size >= 2 },
  { id: 'belt', name: 'Megingjörð', lore: 'Fasten Thor’s belt of strength before lifting the hammer.',
    effect: '+2 Power', changes: { Power: 2 } },
  { id: 'box', name: 'Pandora’s Box', lore: 'Break the seal. Chaos follows the first burst of power.',
    effect: '+3 Power, −2 Intelligence', changes: { Power: 3, Intelligence: -2 } },
  { id: 'stone', name: 'Philosopher’s Stone', price: 1, lore: 'Turn the lead in a recruit’s talents into gold.',
    effect: '+2 to every stat tied for lowest', changes: {} },
].map(item => ({ price: 2, allows: () => true, ...item }));

export const versionV4 = 'relics-4';
export function unlockedRelics(threadPrice) {
  if (![1, 2].includes(threadPrice)) throw Error('Unknown Thread variant');
  const changes = {
    wings: { lore: 'Take to the sky on wings of wax and feathers.', effect: '+2 Speed' },
    pelt: { lore: 'Wear the hide that turned Heracles’ arrows.', effect: '+2 Defense' },
    thread: { price: threadPrice, changes: { Tactics: threadPrice }, effect: `+${threadPrice} Tactics` },
  };
  return relicsV2.map(r => changes[r.id] ? { ...r, ...changes[r.id], allows: () => true } : r);
}
export const relicsV4 = unlockedRelics(1);

export function dailyOffers(entry, catalog = relicsV2) {
  return entry.relics.map(id => {
    const item = catalog.findIndex(r => r.id === id);
    if (item < 0) throw Error('Unknown relic ' + id);
    return { item, price: catalog[item].price };
  });
}

export function createTrial({ roster, encounter }, ratings, catalog = relics) {
  const baseVersion = roster.version === 'proposal-8' ? versionV5 : 'tides-2';
  const game = createGame(roster, ratings, encounter, baseVersion);
  const upgrades = catalog.map(item => game.cards.map(card => {
    const stats = card.stats.map((value, i) =>
      Math.max(1, Math.min(7, value + (item.id === 'stone' && value === Math.min(...card.stats) ? 2 : item.changes[ratings.stats[i]] ?? 0))));
    const fits = encounter.phases.map(weights =>
      weights.reduce((sum, w, i) => sum + w * fitRating(stats[i]) * 20, 0));
    return { ...card, stats, fits };
  }));

  function eligible(item, picks, wearer) {
    const slot = picks.findIndex(row => row.includes(wearer));
    return slot >= 0 && catalog[item].allows(slot, picks[slot].length);
  }

  function validPurchase(state, offers, { item, wearer }) {
    const offer = offers.find(o => o.item === item);
    return !!offer && eligible(item, state.picks, wearer) && game.cost(state.picks) + offer.price <= budget;
  }

  // Use the actual Tides scorer for the reveal, including sorting again after a change of lead.
  function score(state, offers, purchase) {
    if (!game.valid(state)) throw Error('Invalid lineup');
    if (purchase == null) return game.score(state);
    if (!validPurchase(state, offers, purchase)) throw Error('Invalid purchase');
    const { item, wearer } = purchase;
    const slot = state.picks.findIndex(row => row.includes(wearer));
    if (catalog[item].id === 'fleece') {
      const result = game.score(state);
      const phase = slot ? slot + 1 : state.route;
      const [lead, backup] = result.parts[slot];
      const extra = Math.min(150 - lead.points, Math.round(game.cards[backup.index].fits[phase] / 16)) - backup.points;
      backup.points += extra;
      let remaining = 150;
      for (const part of result.parts[slot]) {
        part.points = Math.min(remaining, part.points);
        remaining -= part.points;
      }
      result.scores[slot] = 150 - remaining;
      result.total = result.scores.reduce((a, b) => a + b);
      return result;
    }
    const card = upgrades[item][wearer];
    const adjusted = { ...ratings, ratings: { ...ratings.ratings, [card.id]: card.stats } };
    return createGame(roster, adjusted, encounter, baseVersion).score(state);
  }
  return { ...game, eligible, validPurchase, score, upgrades, encounter, catalog };
}

// Each ID occurs an even number of times. Follow the randomly scheduled
// pairs in closed walks so each relic appears first as often as second.
// Reordering a pair for display leaves its item IDs and scores intact.
export function displayPairs(calendar) {
  const dates = new Map();
  calendar.forEach(({ relics }, day) => {
    for (const id of relics) {
      if (!dates.has(id)) dates.set(id, []);
      dates.get(id).push(day);
    }
  });
  const pairs = [];
  for (const start of dates.keys()) {
    let id = start;
    while (dates.get(id).length) {
      const day = dates.get(id).pop();
      if (pairs[day]) continue;
      const [a, b] = calendar[day].relics;
      const other = id === a ? b : a;
      pairs[day] = [id, other];
      id = other;
    }
  }
  return pairs;
}
