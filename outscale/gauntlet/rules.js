import { dayOffset } from '../harbor-tides.js';
import { performanceRank } from '../estimates/index.js?v=4';

export const version = 'reserve-4';
// Each format has its own save key and challenge links. The opening indices
// were screened against the frozen Legends 2 boards by balance/booster.mjs.
const reserveFive = {
  name:'Reserve Five', draws:[2,2,1,1,1],
  omit:[3,1,4,0,2,4,0,0,0,4,2,5,0,3,0,1,2,3,0,0,2,0,2,1,0,0,3,1],
};
export const formats = new Map([
  ['booster-1', { name:'Booster', draws:[2,1,1,1,1], preview:true }],
  ['reserve-1', { name:'Reserve', draws:[2,2,1,1,1], preview:true }],
  ['reserve-2', reserveFive],
  ['reserve-3', { ...reserveFive, name:'Reserve Five Plus', preview:true, lateTargets:true }],
  ['reserve-4', { ...reserveFive, name:'Reserve Five Revised', lateTargets:true, regularKraken:true }],
]);
const legends = { calendar:'legends-2', roster:'roster-v8.json', ratings:'ratings-v9.json' };
export const editions = new Map([
  ['legends-1', { calendar:'legends-1', roster:'roster-v6.json', ratings:'ratings-v8.json' }],
  ['legends-2', legends],
  ...Array.from(formats, ([id,format]) => [id, { ...legends, format }]),
]);
export const stats = ['Power', 'Speed', 'Defense', 'Combat', 'Intelligence', 'Tactics'];
const [P,S,D,C,I,T] = stats.map((_,i) => i);
export const tiers = [
  ['hook','wolf','shere'], ['witch','minotaur','horseman'], ['medusa','dracula','snowqueen'],
  ['kraken','hydra'], ['fenrir','cthulhu'],
];
const opponents = {
  hook: ['Captain Hook','#ffac75',[S,C,T],'Dirty tricks',C,T],
  wolf: ['Big Bad Wolf','#ecc16b',[P,D,I],'Disguise',D,I],
  shere: ['Shere Khan','#ff994f',[S,D,C],'Pounce',D,S],
  witch: ['Wicked Witch','#adcc75',[S,T,I],'Flying monkeys',S,I],
  minotaur: ['Minotaur','#ffa663',[P,C,T],'Labyrinth',P,T],
  horseman: ['Headless Horseman','#e99852',[S,D,C],'Midnight ride',C,S],
  medusa: ['Medusa','#a9df81',[C,D,I],'Stone gaze',C,I],
  dracula: ['Dracula','#ff7181',[S,C,T],'Blood thirst',S,'veterans'],
  snowqueen: ['Snow Queen','#9ee2ff',[P,D,I],'Ice storm',D,'repeat'],
  kraken: ['Kraken','#ff8965',[P,D,T],'Crushing grip',P,T],
  hydra: ['Hydra','#ffcb57',[P,C,I],'Regrowth',C,I],
  fenrir: ['Fenrir','#92ceff',[S,D,C],'Wolf chase',D,S],
  cthulhu: ['Cthulhu','#e5a0ff',[D,T,I],'Seal the gate',T,I],
};
const abilities = {
  'Heavy Hitter': ['+2 Power.', P, () => 2],
  'Burst Speed': ['+2 Speed on debut, +1 next time.', S, h => h.used ? 1 : 2],
  Armor: ['+2 Defense.', D, () => 2],
  Strategist: ['+3 Tactics when your partner makes their debut.', T, (_,partner) => partner.used ? 0 : 3],
  Duelist: ['+3 Combat.', C, () => 3],
  Eureka: ['+4 Intelligence on debut.', I, h => h.used ? 0 : 4],
  Leadership: ['+1 Defense and +1 Tactics.', [D,T], () => 1],
  'Quick Start': ['+1 to all stats on debut.', stats.map((_,i) => i), h => h.used ? 0 : 1],
  Preparation: ['+1 to all stats after sitting out the last fight.', stats.map((_,i) => i), h => h.rested ? 1 : 0],
  Momentum: ['+1 to all stats if deployed last fight.', stats.map((_,i) => i), h => h.returning ? 1 : 0],
};
const assignments = {
  'Heavy Hitter': 'hercules zeus blackbeard monster poseidon wolf bunyan cyclops minotaur thor bigfoot jekyll ares',
  'Burst Speed': 'santa horseman peter earhart gingerbread pegasus tinker hermes toothfairy frost',
  Armor: 'medusa pigs leonidas tin cerberus buddha anubis mummy',
  Strategist: 'piper odysseus napoleon suntzu genghis hannibal loki alexander',
  Duelist: 'robin mulan achilles david zorro shere musashi billy perseus hook beowulf ahab gilgamesh apollo',
  Eureka: 'holmes houdini tesla leonardo nemo helsing nightingale einstein',
  Leadership: 'arthur joan michael athena odin spartacus heimdall',
  'Quick Start': 'alice puss mermaid invisible mowgli lupin cheshire aladdin genie',
  Preparation: 'sandman merlin snowqueen hades witch baba',
  Momentum: 'dracula wukong midas ra reaper tortoise werewolf',
};
export const bands = [[2,4],[3,5],[3,5],[4,6],[4,7],[6,7]];
export function catalog({version: rosterVersion, ...groups}, ratings) {
  const expected = { 'proposal-6': 'outscale-ratings-v8', 'proposal-8': 'outscale-ratings-v9' }[rosterVersion];
  if (!expected || ratings.rosterVersion !== rosterVersion || ratings.version !== expected ||
      ratings.stats.join() !== stats.join()) throw Error('Incompatible Gauntlet roster');
  const cards = Object.values(groups).flat().map(card => {
    const ability = Object.keys(assignments).find(key => assignments[key].split(' ').includes(card.id));
    const [text, affected, bonus] = abilities[ability];
    return {...card, ability, text, affected: [affected].flat(), bonus, stats: ratings.ratings[card.id],
      price: ['ra','anubis'].includes(card.id) ? 6 : card.price,
      portrait: new URL('../' + card.portrait, import.meta.url).href};
  });
  return new Map(cards.map(c => [c.id,c]));
}

export function opponentsFor(ids, cards) {
  return ids.map((id, i) => {
    if (!tiers[i].includes(id)) throw Error('Invalid boss tier');
    const [name,color,tests,title,hit,trigger] = opponents[id];
    const rule = trigger === 'repeat' ? 'Lose 2 Defense if both fought last time.'
      : trigger === 'veterans' ? 'Lose 2 Speed unless a fighter makes their debut.'
      : 'Lose 2 ' + stats[hit] + ' unless you meet ' + stats[trigger] + '.';
    // Bosses who double as recruits keep their original card portrait.
    const recruit = cards.get(id);
    const banner = new URL('../art/generated/' + (recruit ? 'banner-' : '') + id + '.webp', import.meta.url).href;
    const portrait = recruit?.portrait ?? banner;
    return {id,name,color,tests,title,hit,trigger,rule,portrait,banner,target:[6,8,9,10,12][i]};
  });
}

export function eligible(card, pack, bosses) {
  const [min,max] = bands[pack];
  if (card.price < min || card.price > max || bosses.some(b => b.id === card.id)) return false;
  if (pack === 5 && ['Momentum','Preparation'].includes(card.ability)) return false;
  return bosses.slice(Math.max(0,pack-1)).some(b => b.tests.some(s => card.affected.includes(s)));
}

export function daily(date, calendar, cards, format) {
  const n = calendar.length;
  const index = (dayOffset(date) % n + n) % n;
  const entry = calendar[index];
  const bosses = opponentsFor(entry.bosses, cards);
  const packs = entry.packs.map(pack => pack.map(id => cards.get(id)));
  if (bosses.length !== 5 || packs.length !== 6 || new Set(packs.flat()).size !== 18 ||
      packs.some((pack,i) => pack.length !== 3 || pack.some(c => !c || !eligible(c,i,bosses)))) throw Error('Invalid Gauntlet');
  if (format?.lateTargets) {
    // Raise the stat affected by each late boss's penalty. On boards 13, 18
    // and 27 that would prevent a sweep, so raise the finale trigger instead.
    const fourth = bosses[3];
    if (fourth.id !== 'kraken' || !format.regularKraken) fourth.boost = fourth.hit;
    bosses[4].boost = [12,17,26].includes(index) ? bosses[4].trigger : bosses[4].hit;
  }
  if (format) {
    const opening = packs[0].concat(packs[1]).filter((_,i) => i !== format.omit?.[index]);
    return {bosses, packs:[opening, ...packs.slice(2)], format};
  }
  return {bosses,packs};
}

export const remaining = (card, fights) => 2 - fights.filter(f => f.duo.includes(card)).length;
// One action per pack, even when the player drafts two cards together.
export function nextPack(day, {roster, fights}) {
  const round = fights.length;
  if (round >= day.bosses.length) return null;
  const draws = day.format?.draws;
  const index = draws ? round : roster.length;
  const target = draws ? draws.slice(0, round + 1).reduce((a,b) => a+b) : round + 2;
  return roster.length < target ? { index, cards:day.packs[index], take:draws?.[index] ?? 1 } : null;
}

export function availableFighters({roster, fights}) {
  return roster.flatMap((card,i) => remaining(card,fights) ? [i] : []);
}

// Use the same per-stat threshold in scouting, combat, and the score breakdown.
export const targetFor = (boss, stat) => boss.target + Number(boss.boost === stat);

export function fight(boss, duo, fights) {
  const last = fights.at(-1);
  const history = duo.map(c => ({
    used: 2 - remaining(c, fights),
    returning: last?.duo.includes(c),
    rested: last?.roster.includes(c) && !last.duo.includes(c),
  }));
  const effects = [];
  const values = boss.tests.map(s => duo.reduce((sum,c,i) => {
    const bonus = c.affected.includes(s) ? c.bonus(history[i], history[1-i]) : 0;
    if (bonus) effects.push(c.name + ' +' + bonus + ' ' + stats[s]);
    return sum + c.stats[s] + bonus;
  },0));
  const penalty = boss.trigger === 'repeat' ? history.every(h => h.returning)
    : boss.trigger === 'veterans' ? history.every(h => h.used)
    : values[boss.tests.indexOf(boss.trigger)] < targetFor(boss,boss.trigger);
  const index = boss.tests.indexOf(boss.hit);
  if (penalty) values[index] = Math.max(0, values[index] - 2);
  const cleared = values.filter((v,i) => v >= targetFor(boss,boss.tests[i])).length;
  const score = values.reduce((total,v,i) => total + Math.min(5,Math.floor(5*v/targetFor(boss,boss.tests[i]))),0);
  return {duo, values, effects, penalty, cleared, score, win:cleared >= 2};
}

export function replay(day, actions) {
  if (!Array.isArray(actions)) throw Error('Invalid run');
  const roster = [], fights = [];
  let total = 0, wins = 0;
  for (const action of actions) {
    if (fights.length === 5) throw Error('Run complete');
    const pack = nextPack(day, {roster,fights});
    if (pack) {
      const picks = pack.take === 1 ? [action] : action;
      if (!Array.isArray(picks) || picks.length !== pack.take || new Set(picks).size !== pack.take ||
          !picks.every(i => Number.isInteger(i) && pack.cards[i])) throw Error('Invalid pick');
      roster.push(...picks.map(i => pack.cards[i]));
    } else {
      if (!Array.isArray(action) || action.length !== 2 || action[0] === action[1] ||
          !action.every(i => Number.isInteger(i) && roster[i] && remaining(roster[i],fights))) throw Error('Invalid pair');
      const result = fight(day.bosses[fights.length],action.map(i => roster[i]),fights);
      fights.push({...result, roster:roster.slice()});
      total += result.score;
      wins += Number(result.win);
    }
  }
  return {roster,fights,wins,total};
}

export const points = run => 76 * run.wins + run.total;
export const gauntletRankLabel = ({scores, counts}, run) => performanceRank(counts, scores, points(run));

// Only the last deployment and each partner's remaining uses affect a fight.
// The same card always arrives in the same round, so its rest status is fixed
// by the round and previous deployment.
export function solve(day, screen = false) {
  const roster = [], fights = [], actions = [], scores = Array(456).fill(0);
  const openings = new Set(), pairs = new Set(), cache = new Map();
  let bestScore = -1, bestActions, probability = 0, greedySweep = false, sweeps = 0;
  function visit(wins,total,weight,greedy) {
    const round = fights.length;
    if (round === 5) {
      if (wins === 5) {
        if (day.format) {
          const [a,b] = actions[0];
          openings.add(a).add(b);
          pairs.add(6 * a + b);
        } else {
          openings.add(actions[0]);
          pairs.add(3 * actions[0] + actions[1]);
        }
        probability += weight;
        greedySweep ||= greedy;
        sweeps++;
      }
      const score = points({wins,total});
      scores[score]++;
      if (score > bestScore) { bestScore = score; bestActions = actions.slice(); }
      return;
    }
    const pack = nextPack(day, {roster,fights});
    if (pack) {
      const {cards, take} = pack;
      const choices = take === 1 ? cards.length : cards.length * (cards.length - 1) / 2;
      for (let i=0; i<cards.length; i++) {
        roster.push(cards[i]);
        if (take === 1) {
          actions.push(i);
          visit(wins,total,weight/choices,greedy);
          actions.pop();
        } else {
          for (let j=i+1; j<cards.length; j++) {
            roster.push(cards[j]); actions.push([i,j]);
            visit(wins,total,weight/choices,greedy);
            roster.pop(); actions.pop();
          }
        }
        roster.pop();
      }
      return;
    }
    const left = roster.map(c => remaining(c,fights));
    const keys = roster.map((c,i) => c.id + left[i] + Number(!!fights.at(-1)?.duo.includes(c)));
    const options = [];
    let count = 0, high = -1;
    for (let i=0; i<roster.length; i++) for (let j=i+1; j<roster.length; j++) {
      if (!left[i] || !left[j]) continue;
      count++;
      const key = round + '/' + keys[i] + '/' + keys[j];
      if (!cache.has(key)) cache.set(key, fight(day.bosses[round],[roster[i],roster[j]],fights));
      const f = cache.get(key);
      if (screen && !f.win) continue;
      const value = f.score + 16 * Number(f.win);
      high = Math.max(high,value);
      options.push({i,j,f,value});
    }
    const lineup = roster.slice();
    for (const {i,j,f,value} of options) {
      actions.push([i,j]); fights.push({duo:f.duo,roster:lineup});
      visit(wins+Number(f.win),total+f.score,weight/count,greedy && value === high);
      fights.pop(); actions.pop();
    }
  }
  visit(0,0,1,true);
  return {best:bestActions && replay(day,bestActions), bestActions, scores, probability, greedySweep, sweeps, openings, pairs};
}
