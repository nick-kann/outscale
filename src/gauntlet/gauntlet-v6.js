import { generate as generateV4, selectDailyGauntlet } from './gauntlet-v4.js';

export { fight, gauntletRankLabel, picking, replay, solve } from './gauntlet-v3.js';

export const version = '6';
export const bossOverrides = {
  '204-darkseid': { tests: [1, 2, 4], challengeTargets: { 1: 10 } },
};

export function generate(date, attempt, packBands) {
  return generateV4(date, attempt, bossOverrides, packBands);
}

export function dailyGauntlet(date) {
  return selectDailyGauntlet(date, generate);
}
