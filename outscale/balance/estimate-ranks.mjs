// Run with node outscale/balance/estimate-ranks.mjs. Only the resulting counts ship.
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { expandedCalendars, rotation } from '../harbor.js';
import { tidesDraft } from '../harbor-tides.js';
import { createTrial, dailyOffers, relicsV4 } from '../relics/rules.js';
import { catalog, daily, fight, remaining, version, formats, nextPack, points } from '../gauntlet/rules.js';

const read = path => JSON.parse(readFileSync(new URL('../' + path, import.meta.url)));
const roster = read('roster-v8.json'), ratings = read('ratings-v9.json');
const encounters = read('balance/tides-encounters.json'), recruits = catalog(roster, ratings);
const draftCalendars = new Map([...expandedCalendars].map(([mode, path]) => [mode, read(path)]));
const runCalendar = read('gauntlet/legends-2.json');

// An explicit, hypothetical mix. Each block of 100 trials has the same proportions.
// Noise models how well a player can guess unrevealed stats. More deliberate
// runs compare more candidates and plan for a later boss when choosing fighters.
const styles = [
  { share: 40, error: 3, choices: 2, familiarity: .25, spend: .55, preview: .55, duos: 2, reserve: 0 },
  { share: 45, error: 2, choices: 3, familiarity: .4, spend: .85, preview: .75, duos: 2, reserve: 0 },
  { share: 12, error: 1.5, choices: 5, familiarity: .7, spend: .98, preview: 1, duos: 3, reserve: .6 },
  { share: 3, error: 1, choices: 8, familiarity: .9, spend: 1, preview: 1, duos: 3, reserve: 1.2 },
];
const mix = styles.flatMap(style => Array(style.share).fill(style));
const clamp = x => Math.min(7, Math.max(1, x));
function randomSource(seed) {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
}
const pick = (list, random) => list[Math.floor(random() * list.length)];
const guess = (value, style, random) => clamp(value + Math.round((random() * 2 - 1) * style.error));

function draftSimulator(mode, index, date, random) {
  const draftCalendar = draftCalendars.get(mode);
  const draft = tidesDraft(date, draftCalendar, roster, encounters);
  const game = createTrial(draft, ratings, relicsV4, mode);
  const offers = dailyOffers(draftCalendar[index], relicsV4);
  const { cards, encounter: { phases } } = game;

  // Consider the most heavily weighted stats first and commit to one
  // assignment at a time. Unfamiliar recruits are judged by price.
  const missions = phases.map(weights => weights.flatMap((w,i) => w ? [i] : [])
    .sort((a,b) => weights[b] - weights[a]));
  const byPrice = cards.slice().sort((a,b) => a.price - b.price);
  const draw = options => options.splice(Math.floor(random() * options.length), 1)[0];
  return style => {
    const level = styles.indexOf(style);
    const state = {route: random() < .5 ? 0 : 1, picks: [[],[],[]]};
    const spareCards = byPrice.slice();
    let spare = game.budget;
    const rows = [0,1,2];
    const order = [draw(rows), draw(rows), rows[0]];
    for (const [turn,slot] of order.entries()) {
      // Reserve enough for the cheapest remaining leads.
      const reserve = spareCards.slice(0, 2-turn).reduce((sum,c) => sum + c.price, 0);
      const options = spareCards.filter(c => c.price <= spare - reserve);
      let top = -1, choice;
      const tries = Math.min(options.length, style.choices);
      for (let n = 0; n < tries; n++) {
        const card = draw(options);
        const familiar = random() < style.familiarity;
        const stats = card.stats.map(v => guess(familiar ? v : 2 + card.price * .55, style, random));
        const evaluate = m => missions[m].slice(0,level+1).reduce((v,i) => v + phases[m][i] * stats[i], 0);
        const mission = slot ? slot+1 : level >= 2 ? Number(evaluate(1) > evaluate(0)) : state.route;
        const value = evaluate(mission);
        if (value > top) {
          top = value;
          choice = card;
          if (!slot) state.route = mission;
        }
      }
      state.picks[slot].push(choice.index);
      spare -= choice.price;
      spareCards.splice(spareCards.indexOf(choice),1);
    }
    if (spare && random() < style.spend) {
      const affordable = spareCards.filter(c => c.price <= spare);
      if (affordable.length && random() < .65) {
        const backup = pick(affordable,random);
        pick(state.picks,random).push(backup.index);
        spare -= backup.price;
      }
      const equip = [];
      for (const {item,price} of offers) if (price <= spare) {
        const relic = relicsV4[item];
        state.picks.forEach((row,s) => {
          if (!relic.allows(s,row.length)) return;
          const phase = phases[s ? s+1 : state.route];
          const gain = phase.reduce((a,w,i) => a + w * (relic.changes[ratings.stats[i]] || 0), 0);
          if (gain > 0 || ['stone','fleece'].includes(relic.id)) equip.push({item, wearer:row[0]});
        });
      }
      if (equip.length) state.purchase = pick(equip,random);
    }
    return game.score(state, offers, state.purchase).total;
  };
}

function gauntletSimulator(mode, date, random) {
  const board = daily(date, runCalendar, recruits, formats.get(mode));
  const { bosses } = board;
  const strength = (card, boss, stats) => boss.tests.reduce((sum,s) =>
    sum + stats[s] + (card.affected.includes(s) ? 1 : 0), 0);
  return style => {
    const roster = [], fights = [];
    let total = 0, wins = 0;
    for (const [round,boss] of bosses.entries()) {
      const next = bosses[round + 1];
      let pack;
      while ((pack = nextPack(board, {roster, fights}))) {
        // Make both picks with the same noisy information. Do not reveal the
        // first recruit's ratings before deciding on a partner in the same pack.
        const choices = pack.cards.map(card => {
          // Unfamiliar recruits are judged on their visible ability. Until
          // recruitment, assume a neutral rating of 4 with the usual noise.
          const familiar = random() < style.familiarity;
          const stats = card.stats.map(v => guess(familiar ? v : 4,style,random));
          const value = strength(card,boss,stats) + (next ? style.reserve * strength(card,next,stats) : 0);
          return {card, value};
        });
        if (style !== styles[0]) choices.sort((a,b) => b.value - a.value);
        for (let n=0; n<pack.take; n++) {
          const index = style === styles[0] ? Math.floor(random()*choices.length) : 0;
          roster.push(choices.splice(index,1)[0].card);
        }
      }
      const available = roster.filter(c => remaining(c,fights) > 0);
      const preview = random() < style.preview;
      const pairs = [];
      for (const a of available) for (const b of available) {
        if (a.id >= b.id) continue;
        pairs.push([a,b]);
      }
      // A player may try just one duo or preview a shortlist without repeats.
      const tries = preview ? Math.min(pairs.length,style.duos) : 1;
      let best = -Infinity, chosen;
      for (let n = 0; n < tries; n++) {
        const [a,b] = pairs.splice(Math.floor(random() * pairs.length),1)[0];
        const result = fight(boss,[a,b],fights);
        // Current fight previews are exact. Save a strong last use for the next boss.
        const cost = c => next && remaining(c,fights) === 1 ? Math.max(0,strength(c,next,c.stats)-12) : 0;
        const value = random() + (preview ? 16 * Number(result.win) + result.score - style.reserve * (cost(a) + cost(b)) : 0);
        if (value > best) { best = value; chosen = result; }
      }
      fights.push({...chosen, roster:roster.slice()});
      wins += Number(chosen.win);
      total += chosen.score;
    }
    return points({wins, total});
  };
}

export function simulate(mode, index, runs = 10000) {
  const date = new Date(Date.UTC(2026,11,23+index)).toISOString().slice(0,10);
  const gauntlet = mode === 'legends-2' || formats.has(mode);
  if (!gauntlet && !draftCalendars.has(mode)) throw Error('Unsupported simulation mode');
  const random = randomSource((index+1)*7919 + Number(gauntlet));
  const play = gauntlet ? gauntletSimulator(mode,date,random) : draftSimulator(mode,index,date,random);
  const counts = Array(gauntlet ? 456 : 451).fill(0);
  for (let n = 0; n < runs; n++) counts[play(mix[n % mix.length])]++;
  return counts;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const [mode, calendar] of [[version, runCalendar], [rotation, draftCalendars.get(rotation)]]) {
    if (process.argv[2] && mode !== process.argv[2]) continue;
    const rows = calendar.map((_, i) => {
      const counts = simulate(mode, i);
      const start = counts.findIndex(Boolean);
      return JSON.stringify([start, ...counts.slice(start,counts.findLastIndex(Boolean)+1)]);
    });
    writeFileSync(new URL('../estimates/' + mode + '.json',import.meta.url), '[\n' + rows.join(',\n') + '\n]\n');
    console.log(mode, rows.length, 'boards');
  }
}
