import { generate as candidate, solve } from './gauntlet-v3.js';

export { fight, gauntletRankLabel, picking, replay, solve } from './gauntlet-v3.js';
export const version = '4';

export function ratingBand(rating) {
  if (rating <= 3) return 0;
  if (rating <= 5) return 1;
  return 2;
}

export function generate(date, attempt, bossOverrides, packBands) {
  return candidate(date, attempt, [6,8,9,10,12], bossOverrides, packBands);
}

export function dailyGauntlet(date) {
  return selectDailyGauntlet(date, generate);
}

export function selectDailyGauntlet(date, generateCandidate) {
  let fallback;
  // Prefer days where a sweep requires giving up immediate fight points.
  for (const {day, result} of screenedCandidates(date, generateCandidate)) {
    if (!result.greedySweep) return day;
    fallback ??= day;
  }
  return fallback;
}

export function* screenedCandidates(date, generateCandidate) {
  let accepted = false;
  for (let attempt = 0; ; attempt++) {
    const day = generateCandidate(date, attempt);
    const result = solve(day, true);
    if (result.openings === 3 && result.openingDuos.size >= 4 &&
        result.sweepsWithoutFourthWall && result.probability <= 0.0005) {
      accepted = true;
      yield {day, result};
    }
    if (attempt >= 95 && accepted) return;
  }
}
