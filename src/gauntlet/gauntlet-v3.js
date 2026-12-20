import { hashSeed } from '../shared/game.js';
import { lineupRankLabel } from '../team-draft/team.js';
import { remaining, stats, summary, usesSpent } from './gauntlet.js';
import { abilities, eligible, heroes } from './gauntlet-abilities.js';

export const version = '3';
const bands = [[2,4], [3,5], [3,5], [4,6], [4,7], [6,7]];

// Each rule changes one challenge after both heroes contribute.
export const tiers = [
  [
    ['391-kingpin','Kingpin','#ffad41',[0,2,3],'Ambush','Lose 2 Defense unless you clear Tactics.', 2, ctx => ctx.miss(3)],
    ['370-joker','Joker','#97ee63',[1,3,4],'Laughing gas','Lose 2 Speed unless you clear Utility.', 1, ctx => ctx.miss(4)],
    ['60-bane','Bane','#ff994f',[0,1,2],'Venom rush','Lose 2 Power unless you clear Speed.', 0, ctx => ctx.miss(1)],
  ],
  [
    ['299-green-goblin','Green Goblin','#a7df76',[1,2,5],'Pumpkin bombs','Lose 2 Defense unless you clear Tech.', 2, ctx => ctx.miss(5)],
    ['522-poison-ivy','Poison Ivy','#82dd8d',[0,3,4],'Entangle','Lose 2 Power if both heroes fought last time.', 0, ctx => ctx.returning === 2],
    ['216-deathstroke','Deathstroke','#ff8749',[1,2,3],'Dead aim','Lose 2 Defense unless you clear Speed.', 2, ctx => ctx.miss(1)],
  ],
  [
    ['423-magneto','Magneto','#e183ff',[1,4,3],'Magnetic field','Lose 2 Speed if either hero has 5+ base Tech.', 1, ctx => ctx.duo.some(c => c.stats[5] >= 5)],
    ['414-loki','Loki','#9bde52',[0,3,4],'Mirror image','Lose 2 Tactics unless you clear Utility.', 3, ctx => ctx.miss(4)],
    ['162-carnage','Carnage','#ff5d68',[0,1,2],'Frenzy','Lose 2 Speed if neither hero is making their debut.', 1, ctx => ctx.debuts === 0],
  ],
  [
    ['222-doctor-doom','Doctor Doom','#9bce89',[0,3,5],'Force field','Lose 2 Power unless you clear Tech.', 0, ctx => ctx.miss(5)],
    ['95-black-adam','Black Adam','#ffca64',[0,1,4],'Lightning','Lose 2 Utility unless you clear Speed.', 4, ctx => ctx.miss(1)],
    ['230-doomsday','Doomsday','#b49b9e',[0,2,3],'Adaptation','Lose 2 Power if either hero fought last time.', 0, ctx => ctx.returning > 0],
  ],
  [
    ['680-ultron','Ultron','#ff535f',[0,2,5],'Adamantium shell','Lose 2 Power unless you clear Tech.', 0, ctx => ctx.miss(5)],
    ['204-darkseid','Darkseid','#ff6943',[0,2,4],'Omega beams','Lose 2 Utility unless you clear Defense.', 4, ctx => ctx.miss(2)],
    ['655-thanos','Thanos','#b296ff',[0,3,2],'Infinity crush','Lose 2 Power unless you clear Tactics.', 0, ctx => ctx.miss(3)],
  ],
].map((tier, round) => tier.map(([id,name,color,tests,title,rule,hit,trigger]) =>
  ({id,name,color,tests,title,rule,hit,trigger,target:[6,8,9,10,11][round]})));

export function generate(date, attempt, targets, bossOverrides, packBands) {
  let seed = hashSeed('gauntlet/3/' + date + '/' + attempt);
  function pick(pool) {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
    return pool[Math.floor(seed / 4294967296 * pool.length)];
  }
  const bosses = tiers.map(pick).map((boss, i) => {
    const targeted = targets ? {...boss, target:targets[i]} : boss;
    const override = bossOverrides?.[boss.id];
    return override ? {...targeted, ...override} : targeted;
  });
  const used = new Set(bosses.map(b => b.id));
  let earlyOffered = false;
  const packs = bands.map((band, i) => {
    const [low, high] = packBands?.[i] ?? band;
    const pool = heroes.filter(c => !used.has(c.id) && c.price >= low && c.price <= high &&
      eligible(c, i + 1, bosses));
    const pack = [];
    while (pack.length < 3) {
      const card = pick(pool);
      if (used.has(card.id) || (earlyOffered && abilities[card.ability].early)) continue;
      if (abilities[card.ability].early) earlyOffered = true;
      used.add(card.id);
      pack.push(card);
    }
    return pack;
  });
  return {date, attempt, bosses, packs};
}

export function picking({roster, fights}) {
  if (fights.length === 5) return false;
  const due = fights.length + 2;
  return roster.length < due ||
    (roster.length === due && abilities[roster.at(-1).ability].early === true);
}

function history(card, fights) {
  const last = fights.at(-1);
  const consecutive = !!last?.duo.includes(card);
  const rested = !consecutive && !!last?.roster.includes(card);
  return {used: usesSpent(card, fights), consecutive, rested};
}

export function challengeTarget(boss, stat) {
  return boss.challengeTargets?.[stat] ?? boss.target;
}

export function fight(boss, duo, fights) {
  const context = duo.map(card => history(card, fights));
  const effects = [];
  const contributions = duo.map((card, i) => {
    const {bonus} = abilities[card.ability];
    const changes = [];
    const values = boss.tests.map(stat => {
      const rating = card.stats[stat];
      const amount = bonus?.({...context[i], stat, rating, partnerUses: context[1-i].used}) ?? 0;
      if (amount) changes.push('+' + amount + ' ' + stats[stat]);
      return rating + amount;
    });
    if (changes.length) effects.push(card.name + ' · ' + card.ability + ' ' + changes.join(', '));
    return values;
  });
  const values = contributions[0].map((value, i) => value + contributions[1][i]);
  const hit = boss.trigger({
    duo,
    returning: context.filter(c => c.consecutive).length,
    debuts: context.filter(c => !c.used).length,
    miss: stat => values[boss.tests.indexOf(stat)] < challengeTarget(boss, stat),
  });
  const index = boss.tests.indexOf(boss.hit);
  let penalty = 0;
  if (hit) {
    penalty = boss.penalty ?? 2;
    if (boss.restedPenalty !== undefined && context.some(hero => hero.rested)) penalty = boss.restedPenalty;
    values[index] = Math.max(0, values[index] - penalty);
  }
  effects.push(boss.title + (penalty ? ' −' + penalty + ' ' + stats[boss.hit] : ' avoided'));
  let cleared = 0, score = 0;
  boss.tests.forEach((stat, i) => {
    const target = challengeTarget(boss, stat);
    cleared += Number(values[i] >= target);
    score += Math.min(5, Math.floor(5 * values[i] / target));
  });
  return {duo, values, effects, cleared, score, win: cleared >= 2};
}

export function replay(day, actions) {
  if (!Array.isArray(actions)) throw Error('Invalid run');
  const roster = [], fights = [];
  for (const action of actions) {
    if (fights.length === 5) throw Error('Run finished');
    if (picking({roster, fights})) {
      if (![0,1,2].includes(action)) throw Error('Invalid pick');
      roster.push(day.packs[roster.length][action]);
    } else {
      if (!Array.isArray(action) || action.length !== 2 || action[0] === action[1]) throw Error('Invalid duo');
      const duo = action.map(i => Number.isInteger(i) && roster[i]);
      if (!duo.every(c => c && remaining(c, fights) > 0)) throw Error('Unavailable');
      fights.push({...fight(day.bosses[fights.length], duo, fights), roster: roster.slice()});
    }
  }
  return {roster, fights, ...summary(fights)};
}

const runScore = ({wins, total}) => 76 * wins + total;
export function gauntletRankLabel({scores}, result) {
  return lineupRankLabel({benchmark: {threePhaseScores: scores}}, runScore(result));
}

// Traverse the same decisions as replay. Cache pair outcomes using both heroes'
// usage and previous-fight status, independent of the other recruits.
export function solve(day, screening = false) {
  const roster = [], fights = [], actions = [];
  const scores = new Map(), openings = new Set(), openingDuos = new Set(), cache = new Map();
  const ids = new Map(day.packs.flat().map((card, index) => [card, index]));
  // Each card has three playable use counts and three previous-fight states.
  const keyCount = ids.size * 3 * 3;
  const finaleChoices = { sweepable: 0, alternatives: 0, forced: 0 };
  let greedySweep = false;
  let bestActions, bestScore = -1, probability = 0, runs = 0, sweeps = 0, sweepsWithoutFourthWall = 0;
  function visit(wins, total, weight, greedy) {
    const round = fights.length;
    if (round === 5) {
      runs++;
      if (wins === 5) {
        probability += weight;
        openings.add(actions[0]);
        openingDuos.add(3 * actions[0] + actions[1]);
        sweeps++;
        greedySweep ||= greedy;
        if (!roster.some(card => abilities[card.ability].early)) sweepsWithoutFourthWall++;
      }
      const score = runScore({wins, total});
      if (score > bestScore) {
        bestScore = score;
        bestActions = actions.slice();
      }
      if (!screening) scores.set(score, (scores.get(score) ?? 0) + 1);
      return;
    }
    if (picking({roster, fights})) {
      day.packs[roster.length].forEach((card, i) => {
        roster.push(card);
        actions.push(i);
        visit(wins, total, weight / 3, greedy);
        actions.pop();
        roster.pop();
      });
      return;
    }
    const available = [];
    const keys = roster.map((card, i) => {
      const {used, rested, consecutive} = history(card, fights);
      if (remaining(card, fights, used) > 0) available.push(i);
      return ids.get(card) * 9 + used * 3 + (rested ? 1 : consecutive ? 2 : 0);
    });
    const pairs = available.length * (available.length - 1) / 2;
    if (!pairs) throw Error('No available duo');
    const lineup = roster.slice();
    const outcomes = [];
    let winningPairs = 0;
    for (const i of available) for (const j of available) {
      if (i >= j) continue;
      const key = (round * keyCount + keys[i]) * keyCount + keys[j];
      let result = cache.get(key);
      if (!result) {
        result = fight(day.bosses[round], [roster[i], roster[j]], fights);
        cache.set(key, result);
      }
      if (screening && !result.win) continue;
      outcomes.push({i,j,result});
      winningPairs += Number(result.win);
    }
    if (round === 4 && wins === 4 && winningPairs > 0) {
      finaleChoices.sweepable++;
      finaleChoices.alternatives += Number(winningPairs > 1);
      finaleChoices.forced += Number(pairs === 1);
    }
    const bestPair = greedy ? Math.max(...outcomes.map(({result}) => result.score + 16 * Number(result.win))) : 0;
    for (const {i,j,result} of outcomes) {
      actions.push([i,j]);
      fights.push({duo: result.duo, roster: lineup});
      visit(wins + Number(result.win), total + result.score, weight / pairs, greedy && result.score + 16 * Number(result.win) === bestPair);
      fights.pop();
      actions.pop();
    }
  }
  visit(0, 0, 1, true);
  return {best: bestActions && replay(day, bestActions), bestActions, runs, sweeps,
    probability, openings: openings.size, openingDuos, sweepsWithoutFourthWall, greedySweep, finaleChoices, scores: [...scores]};
}

export function dailyGauntlet(date) {
  for (let attempt = 0; ; attempt++) {
    const day = generate(date, attempt);
    const result = solve(day, true);
    if (result.openings >= 2 && result.probability <= 0.00025) return day;
  }
}
