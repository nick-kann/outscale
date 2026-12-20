import { remaining } from '../src/gauntlet/gauntlet.js';
import { heroes } from '../src/gauntlet/gauntlet-abilities.js';
import { fight, picking, replay } from '../src/gauntlet/gauntlet-v3.js';
import { ratingBand } from '../src/gauntlet/gauntlet-v4.js';

function ratingAverages(keyFor) {
  const peersByKey = new Map();
  for (const hero of heroes) {
    const key = keyFor(hero);
    if (!peersByKey.has(key)) peersByKey.set(key, []);
    peersByKey.get(key).push(hero);
  }
  return new Map([...peersByKey].map(([key, peers]) => [key,
    peers[0].stats.map((_, stat) => Math.round(peers.reduce((total, hero) => total + hero.stats[stat], 0) / peers.length)),
  ]));
}

function strengths({stats}) {
  const top = stats.map((_, stat) => stat).sort((a,b) => stats[b] - stats[a]).slice(0, 2);
  return top.sort((a,b) => a - b).join(',');
}

const ratingsByAbility = ratingAverages(hero => hero.ability);
const ratingsByStrengths = ratingAverages(strengths);

function choices(roster, fights, boss) {
  const pairs = [];
  roster.forEach((a, i) => roster.forEach((b, j) => {
    if (i >= j || !remaining(a, fights) || !remaining(b, fights)) return;
    const result = fight(boss, [a,b], fights);
    pairs.push({action:[i,j], win:result.win, value:result.score + (result.win ? 16 : 0)});
  }));
  return pairs;
}

// Both policies see only opened packs. The planner also values future uses.
// The hidden-rating policy uses an ability-wide estimate until a hero fights.
export function play(day, policy, { hiddenRatings = false, clues } = {}) {
  const plan = policy === 'planner';
  const actions = [];
  let forced = false;
  let finaleAlternatives = false;
  for (;;) {
    const state = replay(day, actions);
    const {fights, roster} = state;
    if (fights.length === 5) {
      return {wins: state.wins, forced, finaleAlternatives, actions, opening: 3 * actions[0] + actions[1],
        firstLoss: fights.findIndex(result => !result.win) + 1};
    }
    const boss = day.bosses[fights.length];
    const future = day.bosses.slice(fights.length + 1);
    const revealed = hiddenRatings && new Set(fights.flatMap(entry => entry.duo));
    const estimates = new Map();
    function project(card) {
      if (!revealed || revealed.has(card)) return card;
      if (!estimates.has(card)) {
        let stats = ratingsByAbility.get(card.ability);
        if (clues === 'strengths') stats = ratingsByStrengths.get(strengths(card));
        if (clues === 'bands') stats = card.stats.map(value => [2, 5, 6][ratingBand(value)]);
        estimates.set(card, { ...card, stats });
      }
      return estimates.get(card);
    }
    const projectedFights = hiddenRatings ? fights.map(entry => ({ ...entry, roster: entry.roster.map(project) })) : fights;
    function coverage(card, uses, reserve = false) {
      const {stats} = project(card);
      const estimate = b => b.tests.reduce((sum, stat) => sum + stats[stat], 0);
      const available = reserve ? future.slice(0, -1) : future;
      return available.map(estimate)
        .sort((a,b) => b-a).slice(0, uses).reduce((sum, value) => sum + value, reserve ? estimate(future.at(-1)) : 0);
    }
    function options(cards) {
      const pairs = choices(cards.map(project), projectedFights, boss);
      if (plan) for (const pair of pairs) {
        const reserve = cards.reduce((value, card, i) => {
          const selected = pair.action.includes(i);
          const left = remaining(card, fights) - Number(selected);
          const restRound = card.restForFinale;
          const previous = fights[restRound - 1];
          const earned = restRound && future.length && (restRound === fights.length + 1 && !selected ||
            previous && !previous.duo.includes(card));
          return value + coverage(card, left, Boolean(earned));
        }, 0);
        pair.value += 0.3 * reserve;
      }
      return pairs.sort((a,b) => b.value - a.value);
    }
    if (picking(state)) {
      const offers = day.packs[roster.length].map((card, action) => {
        const {stats} = project(card);
        if (policy === 'strongest') return {action, value: stats.reduce((a,b) => a+b)};
        let value = boss.tests.reduce((sum, stat) => sum + stats[stat], 0);
        if (roster.length) value = options([...roster,card])[0].value;
        else if (plan) value += 0.3 * coverage(card, card.stamina-1);
        return {action, value};
      });
      actions.push(offers.sort((a,b) => b.value - a.value)[0].action);
    } else {
      const pairs = options(roster);
      if (fights.length === 4) {
        forced = pairs.length === 1;
        finaleAlternatives = state.wins === 4 && choices(roster, fights, boss).filter(pair => pair.win).length > 1;
      }
      actions.push(pairs[0].action);
    }
  }
}
