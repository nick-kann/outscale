// Independent v17 scoring reference for the commercial fixtures only.
// The balance checks enumerate legal lineups and supply ordered opening choices.
const units = [0, 20, 40, 60, 80, 90, 95, 100];

export function scoreTeam(draft, picks, approach = 0) {
  const missions = [draft.approaches[approach], ...draft.missions.slice(1)];
  const tenths = missions.map(({ weights, twist }, phase) => {
    const fits = picks[phase].map(id => {
      const card = draft.shop.find(c => c.id === id);
      return weights.reduce((sum, weight, i) => sum + weight * units[card.stats[i]], 0) / 40;
    }).sort((a, b) => b - a);
    return Math.min(150, fits.reduce((score, fit, rank) => {
      const divisor = twist?.kind === 'backup' && rank === 1 ? 4 : 8 ** rank;
      return score + Math.round(10 * fit / divisor);
    }, 0));
  });
  return { scores: tenths.map(n => n / 10), total: tenths.reduce((a, b) => a + b, 0) / 10 };
}

// Include ties and round up so the displayed percentile never overstates the rank.
export function lineupTopPercent(draft, total) {
  const scores = draft.benchmark?.threePhaseScores;
  if (!scores) return null;
  const all = scores.reduce((sum, [, count]) => sum + count, 0);
  const atOrAbove = scores.reduce((sum, [score, count]) => score >= total ? sum + count : sum, 0);
  if (!all) return null;
  if (100 * atOrAbove <= all) return Math.max(1, Math.ceil(1000 * atOrAbove / all)) / 10;
  return Math.ceil(100 * atOrAbove / all);
}

export function lineupRankLabel(draft, total) {
  const percent = lineupTopPercent(draft, total);
  return percent == null ? null : `Top ${percent.toFixed(percent <= 1 ? 1 : 0)}%`;
}
