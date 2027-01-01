// The ordered shop in each version determines save and share codes, independent of display sort.
export const challenge = 'harbor-3';
export const versionV5 = 'relics-5';
export const versionV6 = 'relics-6';
export const rotation = versionV6;
export const expandedCalendars = new Map([
  [versionV5, 'balance/relics-v5.json'],
  [versionV6, 'balance/relics-v6.json'],
]);
export const tideCalendars = new Map([
  ['tides-1', 'balance/tides-v1.json'],
  ['tides-2', 'balance/tides-v2.json'],
]);
export const tidesRules = { ratings: 'ratings-v8.json', encounters: 'balance/tides-encounters.json', count: 6 };
export const expansionRules = { ...tidesRules, ratings: 'ratings-v9.json' };
export const challenges = new Map([
  ['harbor-1', { ratings: 'ratings-v5.json', encounters: 'balance/encounters.json', count: 7 }],
  ['harbor-2', { ratings: 'ratings-v6.json', encounters: 'balance/encounters-v6.json', count: 6 }],
  [challenge, { ratings: 'ratings-v7.json', encounters: 'balance/encounters-v7.json', count: 6 }],
]);
// Harbor, Tides and the earlier Relics calendars keep their original limit.
export const budget = 14;
export const budgetFor = version => version === versionV6 ? 15 : budget;
export const slots = 18;
const fitUnits = [0, 20, 40, 60, 80, 90, 95, 100];

export const fitRating = rating => fitUnits[rating] / 20;

export function rankLabel(threePhase, total) {
  const all = threePhase.reduce((a, b) => a + b, 0);
  const aheadOrTied = threePhase.slice(total).reduce((a, b) => a + b, 0);
  if (!all) return '';
  const tenth = Math.max(1, Math.ceil(1000 * aheadOrTied / all));
  return 'Top ' + (tenth <= 10 ? (tenth / 10).toFixed(1) : Math.ceil(tenth / 10)) + '%';
}

export function createGame(roster, ratings, encounter, version = challenge) {
  const budget = budgetFor(version);
  const expanded = expandedCalendars.has(version);
  const rotating = expanded || tideCalendars.has(version);
  const rules = expanded ? expansionRules : rotating ? tidesRules : challenges.get(version);
  if (roster.version !== (expanded ? 'proposal-8' : rotating ? 'proposal-6' : 'proposal-5') || !rules || ratings.rosterVersion !== roster.version
    || ratings.version !== 'outscale-' + rules.ratings.slice(0, -5)
    || ratings.stats.length !== rules.count || encounter.phases.length !== 4
    || encounter.phases.some(weights => weights.length !== rules.count)
    || roster.first.some(card => ratings.ratings[card.id]?.length !== rules.count)
    || (!rotating && encounter.id !== 'kraken') || roster.first.length !== slots
    || new Set(roster.first.map(card => card.id)).size !== slots
    || roster.first.some(card => card.id === encounter.id)) throw Error('Unexpected challenge version');
  const cards = roster.first.map((card, index) => {
    const stats = ratings.ratings[card.id];
    const fits = encounter.phases.map(weights =>
      weights.reduce((sum, weight, i) => sum + weight * fitUnits[stats[i]], 0));
    return { ...card, stats, index, fits };
  });
  const cost = picks => picks.flat().reduce((sum, i) => sum + cards[i].price, 0);
  function valid(value) {
    if (!value || ![0, 1].includes(value.route) || !Array.isArray(value.picks)
      || value.picks.length !== 3 || !value.picks.every(Array.isArray)) return false;
    const flat = value.picks.flat();
    return flat.every(i => Number.isInteger(i) && i >= 0 && i < slots)
      && new Set(flat).size === flat.length && cost(value.picks) <= budget;
  }
  function encode(value) {
    return value.route + value.picks.map(row => row.map(i => String.fromCharCode(97 + i)).join('')).join('-');
  }
  function decode(code) {
    if (!/^[01][a-r]*-[a-r]*-[a-r]*$/.test(code)) return null;
    const value = { route: Number(code[0]), picks: code.slice(1).split('-').map(s => [...s].map(c => c.charCodeAt(0) - 97)) };
    return valid(value) && cost(value.picks) ? value : null;
  }

  // All scoring uses integer tenths. Keep the lead's unrounded fit for tie ordering.
  function contributions(row, phase) {
    const order = [...row].sort((a, b) => cards[b].fits[phase] - cards[a].fits[phase]
      || cards[a].id.localeCompare(cards[b].id, 'en'));
    let remaining = 150;
    return order.map((i, rank) => {
      const points = Math.min(remaining, Math.round(cards[i].fits[phase] / (4 * 8 ** rank)));
      remaining -= points;
      return { index: i, points };
    });
  }
  function score(state) {
    const parts = state.picks.map((row, i) => contributions(row, i ? i + 1 : state.route));
    const scores = parts.map(group => group.reduce((sum, pick) => sum + pick.points, 0));
    return { parts, scores, total: scores.reduce((sum, points) => sum + points, 0) };
  }

  // Small fixed shop. Enumerate once after lock, memoizing each phase by the set of cards.
  let benchmark;
  function solve() {
    if (benchmark) return benchmark;
    const histogram = Array(451).fill(0);
    const threePhase = Array(451).fill(0);
    const cache = encounter.phases.map(() => new Map([[0, 0]]));
    const masks = [0, 0, 0];
    const picks = [[], [], []];
    let best = -1, winner, green = false;
    const openings = [0, 0];
    function phaseScore(slot, phase) {
      const map = cache[phase];
      if (!map.has(masks[slot])) map.set(masks[slot], contributions(picks[slot], phase).reduce((s, x) => s + x.points, 0));
      return map.get(masks[slot]);
    }
    function visit(start, left) {
      for (let i = start; i < slots; i++) {
        if (cards[i].price > left) continue;
        for (let slot = 0; slot < 3; slot++) {
          picks[slot].push(i);
          masks[slot] |= 1 << i;
          const a = phaseScore(0, 0), b = phaseScore(0, 1);
          const middle = phaseScore(1, 2), last = phaseScore(2, 3);
          const total = Math.max(a, b) + middle + last;
          openings[0] = Math.max(openings[0], a + middle + last);
          openings[1] = Math.max(openings[1], b + middle + last);
          histogram[total]++;
          if (masks.every(Boolean)) threePhase[total]++;
          const clears = Math.min(Math.max(a, b), middle, last) >= 120;
          if (total > best || (total === best && clears && !green)) {
            best = total;
            green = clears;
            winner = { route: Number(b > a), picks: picks.map(row => [...row]) };
          }
          visit(i + 1, left - cards[i].price);
          masks[slot] ^= 1 << i;
          picks[slot].pop();
        }
      }
    }
    visit(0, budget);
    benchmark = { best, winner, green, openings, histogram, threePhase };
    return benchmark;
  }
  return { budget, cards, valid, cost, score, solve, encode, decode };
}
