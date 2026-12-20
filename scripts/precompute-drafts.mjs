import { dailyGauntlet as rotationGauntlet, version as rotationVersion } from '../src/gauntlet/gauntlet-v7.js';
import { dailyGauntlet as speedGauntlet, version as speedVersion } from '../src/gauntlet/gauntlet-v6.js';
import { dailyGauntlet as balancedGauntlet, version as balancedVersion } from '../src/gauntlet/gauntlet-v4.js';
import { dailyGauntlet as previewGauntlet, version as previewVersion } from '../src/gauntlet/gauntlet-v3.js';
import { dailyGauntlet, version as gauntletVersion } from '../src/gauntlet/gauntlet.js';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { dateKey } from '../src/shared/game.js';
import { TEAM_VERSION, dailyDraft, missionOutcome, scoreTeam } from '../src/team-draft/team.js';

const [site, start = dateKey(), days = '120'] = process.argv.slice(2);
const first = new Date(`${start}T00:00:00Z`);
const count = Number(days);
if (!site || !/^\d{4}-\d{2}-\d{2}$/.test(start) || !Number.isFinite(first.getTime())
  || first.toISOString().slice(0, 10) !== start || !Number.isSafeInteger(count) || count < 1) {
  throw new Error('Usage: node scripts/precompute-drafts.mjs <site directory> [YYYY-MM-DD] [number of days]');
}

const directory = join(site, 'assets', 'drafts', TEAM_VERSION);
const gauntletDirectory = join(site, 'assets', 'gauntlet', gauntletVersion);
const previewDirectory = join(site, 'assets', 'gauntlet', previewVersion);
const balancedDirectory = join(site, 'assets', 'gauntlet', balancedVersion);
const speedDirectory = join(site, 'assets', 'gauntlet', speedVersion);
const rotationDirectory = join(site, 'assets', 'gauntlet', rotationVersion);
mkdirSync(rotationDirectory, { recursive: true });
mkdirSync(speedDirectory, { recursive: true });
mkdirSync(balancedDirectory, { recursive: true });
mkdirSync(previewDirectory, { recursive: true });
mkdirSync(gauntletDirectory, { recursive: true });
mkdirSync(directory, { recursive: true });
for (let offset = 0; offset < count; offset++) {
  const day = new Date(first.getTime() + offset * 86400000).toISOString().slice(0, 10);
  writeFileSync(join(gauntletDirectory, day + '.json'), JSON.stringify(dailyGauntlet(day).attempt));
  writeFileSync(join(previewDirectory, day + '.json'), JSON.stringify(previewGauntlet(day).attempt));
  writeFileSync(join(balancedDirectory, day + '.json'), JSON.stringify(balancedGauntlet(day).attempt));
  writeFileSync(join(speedDirectory, day + '.json'), JSON.stringify(speedGauntlet(day).attempt));
  writeFileSync(join(rotationDirectory, day + '.json'), JSON.stringify(rotationGauntlet(day).attempt));
  const draft = dailyDraft(day, TEAM_VERSION);
  const { picks, approach } = draft.benchmark.bestLineup;
  const result = scoreTeam(draft, picks, approach);
  if (result?.total !== draft.benchmark.best || result.scores.some(score => missionOutcome(score).grade !== 'clear')) {
    throw new Error(`No all-green optimal lineup for ${day}`);
  }
  const json = JSON.stringify(draft, (_, value) => value instanceof Set ? [...value] : value);
  writeFileSync(join(directory, `${day}.json`), json);
}
console.log(`Precomputed ${count} Team Draft puzzles starting ${start}`);
