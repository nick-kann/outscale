import { auditDraftLineups, challengeTarget, dailyDraft, missionOutcome, scoreTeam, TEAM_VERSION } from '../src/team-draft/team.js';

const [version = TEAM_VERSION, start = '2027-01-01', days = '365'] = process.argv.slice(2);
const count = Number(days);
if (!challengeTarget(new URLSearchParams({ day: start, v: version })) || Number(version) < 13
  || !Number.isSafeInteger(count) || count < 1) {
  throw new Error('Usage: node scripts/audit-draft-calendar.mjs [version >= 13] [YYYY-MM-DD] [number of days]');
}

const report = {
  version, start, days: count, allGreen: 0, closestShop: 0, backupShop: 0,
  misses: { score: 0, approach: 0, ties: 0, nearBest: 0 },
  affordable: 0, premium: 0, cards: {}, encounters: {},
};
const scores = [];
const startTime = Date.parse(start);
for (let offset = 0; offset < count; offset++) {
  const day = new Date(startTime + offset * 86400000).toISOString().slice(0, 10);
  const draft = dailyDraft(day, version);
  const { benchmark } = draft;
  const { picks, approach } = benchmark.bestLineup;
  const best = scoreTeam(draft, picks, approach);
  if (best.total !== benchmark.best || !best.scores.every(score => missionOutcome(score).grade === 'clear')) {
    throw new Error(`Invalid all-green optimum on ${day}`);
  }
  report.allGreen++;
  scores.push(best.total);
  const key = draft.missions[2].key;
  const encounter = report.encounters[key] ??= {
    days: 0, openingWins: [0, 0], gapOverLimit: 0, screenedExample: null,
  };
  encounter.days++;
  const [primary, alternate] = benchmark.approachBests;
  encounter.openingWins[0] += Number(primary > alternate);
  encounter.openingWins[1] += Number(alternate > primary);
  const gap = Math.round((benchmark.best - Math.min(primary, alternate)) * 10) > 15;
  encounter.gapOverLimit += Number(gap);
  if (draft.attempt === 576) report.backupShop++;
  else if (draft.screened !== false) encounter.screenedExample ??= `${day}:${draft.attempt}`;
  if (draft.screened === false) {
    report.closestShop++;
    report.misses.score += Number(benchmark.best < 38);
    report.misses.approach += Number(gap);
    report.misses.ties += Number(benchmark.tiedBest > 3);
    report.misses.nearBest += Number(benchmark.nearBest > 10);
  }
  const audit = auditDraftLineups(draft);
  report.affordable += Number(audit.affordable);
  report.premium += Number(audit.premium);
  for (const { id } of draft.shop) {
    const card = report.cards[id] ??= { seen: 0, optimal: 0, nearBest: 0, mustPick: 0 };
    card.seen++;
    card.optimal += Number(audit.optimal.includes(id));
    card.nearBest += Number(audit.nearBest.includes(id));
    card.mustPick += Number(audit.mustPick.includes(id));
  }
}
scores.sort((a, b) => a - b);
report.best = { min: scores[0], median: (scores[Math.floor((count - 1) / 2)] + scores[Math.floor(count / 2)]) / 2, max: scores.at(-1) };
console.log(JSON.stringify(report, null, 2));
