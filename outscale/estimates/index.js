import { dayOffset } from '../harbor-tides.js';
import { rankLabel } from '../harbor.js?v=relics-5';

// Old challenge versions keep their published comparison. A missing file on
// a current board must never silently swap the comparison back to all lineups.
const sizes = { 'relics-5': 504, 'legends-2': 28 };
export function boardCounts(rows, day) {
  const offset = dayOffset(day);
  const [start, ...counts] = rows[((offset % rows.length) + rows.length) % rows.length];
  if (!Number.isInteger(start) || start < 0 || !counts.every(n => Number.isInteger(n) && n >= 0)
      || counts.reduce((sum,n) => sum + n, 0) !== 10000) throw Error('Invalid simulation counts');
  return Array(start).fill(0).concat(counts);
}

export async function estimates(version, day) {
  if (!Object.hasOwn(sizes, version)) return undefined;
  try {
    const response = await fetch(new URL(version + '.json?v=1', import.meta.url));
    if (!response.ok) return null;
    const rows = await response.json();
    if (rows.length !== sizes[version]) return null;
    return boardCounts(rows, day);
  } catch { return null; }
}

export function performanceRank(counts, original, score) {
  if (counts === undefined) return rankLabel(original, score);
  if (!counts) return '';
  return 'Est. ' + rankLabel(counts, score);
}

export function distribution(counts, score, gauntlet = false) {
  if (!counts) return '';
  // Show whole points or wins for readability. Rank uses the full resolution.
  const bucket = n => gauntlet ? Math.floor(n / 76) : Math.max(0, Math.floor(n / 10) - 20);
  const bins = Array(gauntlet ? 6 : 26).fill(0);
  counts.forEach((n, i) => { bins[bucket(i)] += n; });
  const peak = Math.max(...bins);
  const highlight = bucket(score);
  const marks = bins.map((n,i) => {
    const tick = gauntlet ? i + 'W' : !i ? '&lt;21' : i % 5 === 0 ? i + 20 : '';
    return `<span class="${i === highlight ? 'your-bin' : ''}">
      <i style="height:${100 * n / peak}%"></i><small>${tick}</small></span>`;
  }).join('');
  const result = gauntlet ? Math.floor(score / 76) + 'W · ' + score % 76 + ' pts' : (score / 10).toFixed(1);
  const tied = counts[score] || 0;
  const ahead = counts.slice(score + 1).reduce((a,b) => a+b, 0);
  return `<figure class="rank-chart">
    <figcaption>10,000 simulated runs <strong>You · ${result}</strong></figcaption>
    <div aria-hidden="true">${marks}</div>
    <span class="sr-only">${ahead} runs beat your score and ${tied} tied it.</span>
  </figure>`;
}

export const explanation = 'Estimated rank compares your score with 10,000 simulated runs on this board. Each run uses one of four strategies with different levels of planning and knowledge of recruit ratings. Top % includes ties.';
