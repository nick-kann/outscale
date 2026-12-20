// Isolated v3 design experiment. Use one passive per six-recruit lineup.
import { draftStats, v16Catalog } from '../src/team-draft/team.js';

const stats = draftStats('16');
const specialties = ['Heavy Hitter', 'Burst Speed', 'Armor', 'Field Tactics', 'Wild Card', 'Overclock'];
const boosts = [2, 2, 2, 2, 3, 3];
const bands = [[2,4], [3,5], [3,5], [4,6], [4,6], [6,7]];
const pools = bands.map(([low, high]) =>
  v16Catalog.filter(card => card.price >= low && card.price <= high));
const targets = [6,7,8,9,10];
const initialSeed = Number(process.argv[2] ?? 301);
let seed = initialSeed;
function pick(pool) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return pool[Math.floor(seed / 4294967296 * pool.length)];
}

function draw(pool, excluded) {
  let card;
  do { card = pick(pool); } while (excluded.includes(card));
  return card;
}

function fights() {
  return targets.map(target => {
    const tests = [];
    while (tests.length < 3) tests.push(draw([0,1,2,3,4,5], tests));
    return { tests, target };
  });
}

function pairs(round, uses, regen) {
  const available = [];
  for (let i = 0; i < round + 2; i++) {
    if (uses[i] < (i === regen ? 3 : 2)) available.push(i);
  }
  return available.flatMap((a, index) => available.slice(index + 1).map(b => [a,b]));
}

function deploy(uses, [a,b]) {
  const next = uses.slice();
  next[a]++;
  next[b]++;
  return next;
}

function ratingBonus(name, matches) {
  return {
    name,
    eligible: (remaining, card) => remaining.some(fight =>
      fight.tests.some(stat => matches(card.stats[stat]))),
    bonus: ({rating}) => matches(rating) ? 1 : 0,
  };
}

const candidates = [
  ...stats.map((name, i) => ({
    name: specialties[i],
    eligible: remaining => remaining.some(f => f.tests.includes(i)),
    bonus: ({stat, used}) => {
      if (stat !== i) return 0;
      if (name === 'Speed' && used) return 1;
      return boosts[i];
    },
  })),
  {name: 'Quick Start', bonus: ({used}) => used === 0 ? 1 : 0},
  {name: 'Prep Time', lastPack: 5, bonus: ({rested}) => rested ? 1 : 0},
  {name: 'Momentum', lastPack: 5, bonus: ({consecutive}) => consecutive ? 1 : 0},
  {
    name: 'Leadership',
    eligible: remaining => remaining.some(f => f.tests.includes(2) || f.tests.includes(3)),
    bonus: ({stat}) => stat === 2 || stat === 3 ? 1 : 0,
  },
  {name: 'Fourth Wall', firstPack: 3, lastPack: 5, bonus: ({afterPreview}) => afterPreview ? 1 : 0},
  ratingBonus('Adaptation', rating => rating <= 3),
  ratingBonus('Mastery', rating => rating >= 5),
  {name: 'Regeneration', lastPack: 4},
];

function wins(fight, cards, pair, bonus) {
  const [a,b] = pair;
  let cleared = 0;
  for (const stat of fight.tests) {
    const total = cards[a].stats[stat] + cards[b].stats[stat] + (bonus?.(stat) ?? 0);
    if (total >= fight.target) cleared++;
  }
  return cleared >= 2;
}

const fresh = [0,0,0,0,0,0];
function sweep(day, cards, hero = -1, ability) {
  const regen = ability?.name === 'Regeneration' ? hero : -1;
  const joined = Math.max(0, hero - 1);
  function visit(round, uses, last) {
    if (round === day.length) return true;
    for (const pair of pairs(round, uses, regen)) {
      const fielded = pair.includes(hero);
      let bonus;
      if (fielded && ability?.bonus) {
        bonus = stat => ability.bonus({
          stat, used: uses[hero],
          rested: round > joined && !last.includes(hero),
          consecutive: last.includes(hero), afterPreview: round === joined + 1, rating: cards[hero].stats[stat],
        });
      }
      if (!wins(day[round], cards, pair, bonus)) continue;
      if (visit(round + 1, deploy(uses, pair), pair)) return true;
    }
    return false;
  }
  return visit(0, fresh, []);
}

// At an undefeated prefix, sample three possible next packs. With a preview
// the player can choose a different winning duo now for each possible pack.
function preview(day, cards, round) {
  let uses = fresh;
  for (let i = 0; i < round; i++) {
    const options = pairs(i, uses).filter(pair => wins(day[i], cards, pair));
    if (!options.length) return;
    uses = deploy(uses, pick(options));
  }
  const choices = pairs(round, uses).filter(pair => wins(day[round], cards, pair));
  if (choices.length < 2) return;
  const roster = cards.slice(0, round + 2);
  const packs = Array.from({length: 3}, () => {
    const pack = [];
    while (pack.length < 3) pack.push(draw(pools[round + 2], roster.concat(pack)));
    return pack;
  });
  const options = choices.map(pair => {
    const next = pairs(round + 1, deploy(uses, pair));
    return packs.map(pack => pack.some(card =>
      next.some(duo => wins(day[round + 1], roster.concat(card), duo))));
  });
  const informed = packs.filter((_, i) => options.some(row => row[i])).length;
  const blind = Math.max(...options.map(row => row.filter(Boolean).length));
  return (informed - blind) / packs.length;
}

const results = candidates.map(() => ({eligible: 0, added: 0}));
const previews = [1,2,3].map(() => ({decisions: 0, gain: 0}));
const samples = 50000;
let baseline = 0;
for (let i = 0; i < samples; i++) {
  const cards = [];
  for (const pool of pools) cards.push(draw(pool, cards));
  const day = fights();
  const hero = i % cards.length;
  const cleared = sweep(day, cards);
  if (cleared) baseline++;
  const remaining = day.slice(Math.max(0, hero - 1));
  candidates.forEach((ability, index) => {
    if (hero + 1 < (ability.firstPack ?? 1) || hero + 1 > (ability.lastPack ?? 6)) return;
    if (ability.eligible && !ability.eligible(remaining, cards[hero])) return;
    results[index].eligible++;
    if (!cleared && sweep(day, cards, hero, ability)) results[index].added++;
  });
  previews.forEach((result, index) => {
    const gain = preview(day, cards, index + 1);
    if (gain === undefined) return;
    result.decisions++;
    result.gain += gain;
  });
}
console.log({initialSeed, samples, baseline});
console.table(results.map(({eligible, added}, i) => ({
  ability: candidates[i].name, eligible, added, lift: (100 * added / eligible).toFixed(2),
})));
console.table(previews.map(({decisions, gain}, i) => ({
  pack: i + 3, decisions, lift: (100 * gain / decisions).toFixed(2),
})));
