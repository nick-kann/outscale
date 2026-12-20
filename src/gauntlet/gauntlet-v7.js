import { hashSeed } from '../shared/game.js';
import { tiers } from './gauntlet-v3.js';
import { generate as generateV4, screenedCandidates } from './gauntlet-v4.js';
import { bossOverrides as v6Overrides } from './gauntlet-v6.js';

export { fight, gauntletRankLabel, picking, replay, solve } from './gauntlet-v3.js';
export const version = '7';

const finaleRound = tiers.length - 1;
const finales = tiers[finaleRound];
const overrides = finales.map(boss => {
  const finale = { ...boss, target: 12, ...v6Overrides[boss.id] };
  return Object.fromEntries(finales.map(candidate => [candidate.id, finale]));
});

function finaleIndex(date) {
  const slot = Date.parse(`${date}T00:00:00Z`) / 86400000 + finaleRound;
  const block = Math.floor(slot / finales.length);
  const position = slot - block * finales.length;
  // Darkseid starts each block. Shuffling the other slots keeps the finale
  // varied without repeating a boss across consecutive blocks.
  const order = hashSeed(`gauntlet/rotation/${finaleRound}/${block}`) % 2 ? [1, 0, 2] : [1, 2, 0];
  return order[position];
}

export function generate(date, attempt) {
  return generateV4(date, attempt, overrides[finaleIndex(date)]);
}

export function dailyGauntlet(date) {
  let best, bestRank = Infinity;
  for (const candidate of screenedCandidates(date, generate)) {
    const {result} = candidate;
    // Prefer days that require a points trade, then the widest opening.
    const rank = 6 * Number(result.greedySweep) + 9 - result.openingDuos.size;
    if (rank === 0) return candidate.day;
    if (rank >= bestRank) continue;
    best = candidate.day;
    bestRank = rank;
  }
  return best;
}
