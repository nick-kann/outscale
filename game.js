import { CHARACTERS, LEGACY_CHARACTERS, ROSTER_VERSION } from './characters.js';

export const ROUND_COUNT = 10;
export const EPOCH = '2026-01-01';
export const STORAGE_KEY = 'super-scadle-v1';

export function dateKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

export function issueNumber(day) {
  return Math.floor((Date.parse(`${day}T00:00:00Z`) - Date.parse(`${EPOCH}T00:00:00Z`)) / 86400000) + 1;
}

export function hashSeed(value) {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function randomGenerator(seed) {
  return () => {
    seed += 0x6d2b79f5;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(values, random) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// A single mixed pool: Marvel/Marvel, DC/DC, and cross-universe pairs are all valid.
// No character repeats in an issue. Same-tier pairs are excluded to avoid ties.
export function dailyMatchups(day, rosterVersion = ROSTER_VERSION) {
  const random = randomGenerator(hashSeed(`super-scadle:${rosterVersion}:${day}`));
  const pool = shuffle(rosterVersion === '1' ? LEGACY_CHARACTERS : CHARACTERS, random);
  const rounds = [];
  while (rounds.length < ROUND_COUNT) {
    // Pick from characters which still have at least one different-tier opponent.
    const leftIndex = pool.findIndex(hero => pool.some(other => other.tier !== hero.tier));
    if (leftIndex < 0) throw new Error('Roster cannot produce ten unique, untied matchups.');
    const [left] = pool.splice(leftIndex, 1);
    const candidates = pool.map((hero, index) => ({ hero, index })).filter(({ hero }) => hero.tier !== left.tier);
    const { index } = candidates[Math.floor(random() * candidates.length)];
    const [right] = pool.splice(index, 1);
    rounds.push([left, right]);
  }
  return rounds;
}

export function winningSide(pair) {
  return pair[0].tier > pair[1].tier ? 0 : 1;
}

export function scoreAnswers(rounds, answers) {
  return answers.reduce((score, side, index) => score + Number(side === winningSide(rounds[index])), 0);
}

export function emptyState() {
  return { version: ROSTER_VERSION, days: {} };
}

export function parseState(raw) {
  try {
    const state = JSON.parse(raw);
    if (!state || !['1', ROSTER_VERSION].includes(state.version) || typeof state.days !== 'object' || !state.days || Array.isArray(state.days)) return emptyState();
    const days = {};
    // Validate stored data rather than trusting a malformed or older save.
    for (const [day, record] of Object.entries(state.days)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !Number.isFinite(Date.parse(`${day}T00:00:00Z`)) || dateKey(new Date(`${day}T00:00:00Z`)) !== day) continue;
      if (!record || !Array.isArray(record.answers) || record.answers.length > ROUND_COUNT || !record.answers.every(side => side === 0 || side === 1)) continue;
      const rosterVersion = record.rosterVersion ?? state.version;
      if (!['1', ROSTER_VERSION].includes(rosterVersion)) continue;
      days[day] = { answers: [...record.answers], seen: record.seen === true && record.answers.length === ROUND_COUNT, rosterVersion };
    }
    return { version: ROSTER_VERSION, days };
  } catch {
    return emptyState();
  }
}

export function statistics(state, today) {
  const completed = Object.entries(state.days).filter(([day, record]) => day <= today && record.answers.length === ROUND_COUNT).sort(([a], [b]) => a.localeCompare(b));
  const scores = completed.map(([day, record]) => scoreAnswers(dailyMatchups(day, record.rosterVersion), record.answers));
  let bestStreak = 0;
  let run = 0;
  let previousDay;
  for (const [day] of completed) {
    const timestamp = Date.parse(`${day}T00:00:00Z`);
    run = previousDay === timestamp - 86400000 ? run + 1 : 1;
    bestStreak = Math.max(bestStreak, run);
    previousDay = timestamp;
  }
  let streak = 0;
  let checkDay = Date.parse(`${today}T00:00:00Z`);
  if (!state.days[today] || state.days[today].answers.length !== ROUND_COUNT) checkDay -= 86400000;
  while (state.days[dateKey(new Date(checkDay))]?.answers.length === ROUND_COUNT) {
    streak++;
    checkDay -= 86400000;
  }
  return {
    played: scores.length,
    average: scores.length ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1) : '—',
    perfect: scores.filter(score => score === ROUND_COUNT).length,
    streak,
    bestStreak,
    distribution: Array.from({ length: 11 }, (_, i) => scores.filter(score => score === i).length),
  };
}

export function shareText(day, rounds, answers) {
  const grid = answers.map((side, index) => side === winningSide(rounds[index]) ? '🟩' : '🟥');
  return `SUPER SCADLE #${issueNumber(day)}\n${day} · ${scoreAnswers(rounds, answers)}/${ROUND_COUNT}\n${grid.slice(0, 5).join('')}\n${grid.slice(5).join('')}\nTwo characters. One stronger.`;
}

export function untilReset(date = new Date()) {
  const next = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + 1);
  const seconds = Math.max(0, Math.ceil((next - date.getTime()) / 1000));
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map(value => String(value).padStart(2, '0')).join(':');
}
