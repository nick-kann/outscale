import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { dateKey } from '../game.js';
import { ALL_GREEN_DRAFT_VERSION, dailyDraft, missionOutcome, scoreTeam } from '../team.js';

const [site, start = dateKey(), days = '120'] = process.argv.slice(2);
const first = new Date(`${start}T00:00:00Z`);
const count = Number(days);
if (!site || !/^\d{4}-\d{2}-\d{2}$/.test(start) || !Number.isFinite(first.getTime())
  || first.toISOString().slice(0, 10) !== start || !Number.isSafeInteger(count) || count < 1) {
  throw new Error('Usage: node scripts/precompute-drafts.mjs <site directory> [YYYY-MM-DD] [number of days]');
}

const directory = join(site, 'assets', 'drafts', ALL_GREEN_DRAFT_VERSION);
mkdirSync(directory, { recursive: true });
for (let offset = 0; offset < count; offset++) {
  const day = new Date(first.getTime() + offset * 86400000).toISOString().slice(0, 10);
  const draft = dailyDraft(day, ALL_GREEN_DRAFT_VERSION);
  const { picks, approach } = draft.benchmark.bestLineup;
  const result = scoreTeam(draft, picks, approach);
  if (result?.total !== draft.benchmark.best || result.scores.some(score => missionOutcome(score).grade !== 'clear')) {
    throw new Error(`No all-green optimal lineup for ${day}`);
  }
  const json = JSON.stringify(draft, (_, value) => value instanceof Set ? [...value] : value);
  writeFileSync(join(directory, `${day}.json`), json);
}
console.log(`Precomputed ${count} Team Draft puzzles starting ${start}`);
