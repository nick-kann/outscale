// Run with node outscale/balance/estimate-ranks.mjs. Only the resulting counts ship.
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { budget, fitRating, versionV5 } from '../harbor.js';
import { tidesDraft } from '../harbor-tides.js';
import { createTrial, dailyOffers, relicsV4 } from '../relics/rules.js';
import { catalog, daily, fight, remaining, version, points } from '../gauntlet/rules.js';

const read = path => JSON.parse(readFileSync(new URL('../' + path + '.json', import.meta.url)));
const roster = read('roster-v8'), ratings = read('ratings-v9');
const encounters = read('balance/tides-encounters'), recruits = catalog(roster, ratings);
const draftCalendar = read('balance/relics-v5'), runCalendar = read('gauntlet/legends-2');

// An explicit, hypothetical mix. Each block of 100 trials has the same proportions.
// Noise models how well a player can guess unrevealed stats. More deliberate
// runs compare more trios and plan for a later boss when choosing fighters.
const styles = [
  { share: 20, error: 3, trios: 1, spend: .55, preview: .55, reserve: 0 },
  { share: 50, error: 2, trios: 4, spend: .85, preview: .85, reserve: 0 },
  { share: 25, error: 1.5, trios: 12, spend: .98, preview: 1, reserve: .6 },
  { share: 5, error: 1, trios: 32, spend: 1, preview: 1, reserve: 1.2 },
];
const mix = styles.flatMap(style => Array(style.share).fill(style));
const clamp = x => Math.min(7, Math.max(1, x));
function randomSource(seed) {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
}
const pick = (list, random) => list[Math.floor(random() * list.length)];
const guess = (value, style, random) => clamp(value + Math.round((random() * 2 - 1) * style.error));

function draftSimulator(index, date, random) {
  const draft = tidesDraft(date, draftCalendar, roster, encounters);
  const game = createTrial(draft, ratings, relicsV4);
  const offers = dailyOffers(draftCalendar[index], relicsV4);
  const { cards, encounter: { phases } } = game;
  const trios = [];
  for (const a of cards) for (const b of cards) for (const c of cards) {
    if (a.index >= b.index || b.index >= c.index) continue;
    const left = budget - a.price - b.price - c.price;
    if (left >= 0 && left <= 3) trios.push([a.index, b.index, c.index, left]);
  }
  const weights = phases.map(row => row.flatMap((w,i) => w ? [[i,w]] : []));
  const fit = (stats, mission) => weights[mission].reduce((v,[i,w]) => v + fitRating(stats[i]) * w, 0);
  return style => {
    const stats = cards.map(c => c.stats.map(v => guess(v, style, random)));
    const fits = stats.map(row => phases.map((_,m) => fit(row,m)));
    let best = -1, state, spare;
    // Compare the six assignments and two opening routes using guesses only.
    for (let n = 0; n < style.trios; n++) {
      const trio = pick(trios, random);
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (i !== j) {
        const a = trio[i], b = trio[j], c = trio[3-i-j];
        const route = Number(fits[a][1] > fits[a][0]);
        const value = fits[a][route] + fits[b][2] + fits[c][3];
        if (value > best) {
          best = value;
          state = { route, picks: [[a],[b],[c]] };
          spare = trio[3];
        }
      }
    }
    // Spend remaining dollars on a backup, a relic, or both when affordable.
    if (spare && random() < style.spend) {
      const missions = [state.route,2,3];
      const used = new Set(state.picks.flat());
      let gain = 0, backup, slot;
      for (const card of cards) if (!used.has(card.index) && card.price <= spare) {
        missions.forEach((m,s) => {
          const lead = fits[state.picks[s][0]][m], other = fits[card.index][m];
          const bonus = Math.max(lead,other) + Math.min(lead,other) / 8 - lead;
          if (bonus > gain) { gain = bonus; backup = card; slot = s; }
        });
      }
      if (backup) {
        state.picks[slot].push(backup.index);
        spare -= backup.price;
      }
      let improvement = 0;
      for (const {item,price} of offers) if (price <= spare) {
        const relic = relicsV4[item];
        state.picks.forEach((row,s) => {
          if (!relic.allows(s,row.length)) return;
          const m = missions[s];
          for (const wearer of row) {
            const before = stats[wearer];
            const upgraded = before.map((v,i) => clamp(v + (relic.id === 'stone' && v === Math.min(...before)
              ? 2 : relic.changes[ratings.stats[i]] ?? 0)));
            const bonus = relic.id === 'fleece' ? Math.min(...row.map(i => fits[i][m])) / 8
              : fit(upgraded,m) - fits[wearer][m];
            if (bonus > improvement) { improvement = bonus; state.purchase = {item,wearer}; }
          }
        });
      }
    }
    return game.score(state, offers, state.purchase).total;
  };
}

function gauntletSimulator(date, random) {
  const { packs, bosses } = daily(date, runCalendar, recruits);
  const strength = (card, boss, stats) => boss.tests.reduce((sum,s) =>
    sum + stats[s] + (card.affected.includes(s) ? 1 : 0), 0);
  return style => {
    const roster = [], fights = [];
    let total = 0, wins = 0;
    for (const [round,boss] of bosses.entries()) {
      const next = bosses[round + 1];
      while (roster.length < round + 2) {
        // Only the current pack and the boss schedule are visible at recruitment.
        const pack = packs[roster.length];
        let best = -1, recruit;
        for (const card of pack) {
          const stats = card.stats.map(v => guess(v,style,random));
          const value = strength(card,boss,stats) + (next ? style.reserve * strength(card,next,stats) : 0);
          if (value > best) { best = value; recruit = card; }
        }
        roster.push(recruit);
      }
      const available = roster.filter(c => remaining(c,fights) > 0);
      const preview = random() < style.preview;
      let best = -Infinity, chosen;
      for (const a of available) for (const b of available) {
        if (a.id >= b.id) continue;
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
  const random = randomSource((index+1)*7919 + (mode === version ? 1 : 0));
  const play = mode === version ? gauntletSimulator(date,random) : draftSimulator(index,date,random);
  const counts = Array(mode === version ? 456 : 451).fill(0);
  for (let n = 0; n < runs; n++) counts[play(mix[n % mix.length])]++;
  return counts;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const [mode, calendar] of [[version, runCalendar], [versionV5, draftCalendar]]) {
    const rows = calendar.map((_, i) => {
      const counts = simulate(mode, i);
      const start = counts.findIndex(Boolean);
      return JSON.stringify([start, ...counts.slice(start,counts.findLastIndex(Boolean)+1)]);
    });
    writeFileSync(new URL('../estimates/' + mode + '.json',import.meta.url), '[\n' + rows.join(',\n') + '\n]\n');
    console.log(mode, rows.length, 'boards');
  }
}
