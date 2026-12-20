import { CHARACTERS, LEGACY_CHARACTERS, PREVIOUS_CHARACTERS, V3_CHARACTERS, ROSTER_VERSION } from '../roster/characters.js';

export const ROUND_COUNT = 10;
export const EPOCH = '2026-01-01';
export const STORAGE_KEY = 'super-scadle-v1';
export const REPEAT_COOLDOWN_DAYS = 7;
const SAVE_VERSIONS = new Set(['1', '2', '3', ROSTER_VERSION]);

// Daily issues roll over at midnight in New York, following daylight saving time.
export const RESET_TIME_ZONE = 'America/New_York';
const zoneClock = new Intl.DateTimeFormat('en-US', {
  timeZone: RESET_TIME_ZONE, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', second: '2-digit',
});
const zoneParts = time => Object.fromEntries(zoneClock.formatToParts(time).map(({ type, value }) => [type, value]));
// Milliseconds the reset time zone's wall clock runs ahead of UTC at a given instant.
const zoneOffset = time => {
  const p = zoneParts(time);
  return Date.UTC(+p.year, p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - Math.floor(time / 1000) * 1000;
};

export function dateKey(date = new Date()) {
  const { year, month, day } = zoneParts(date);
  return `${year}-${month}-${day}`;
}

// Calendar arithmetic on day keys stays in UTC so every day is exactly 24 hours apart.
const calendarDay = time => new Date(time).toISOString().slice(0, 10);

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
  if (schedules.has(rosterVersion)) return scheduledMatchups(day, schedules.get(rosterVersion));
  const random = randomGenerator(hashSeed(`super-scadle:${rosterVersion}:${day}`));
  const pool = shuffle(rosterVersion === '1' ? LEGACY_CHARACTERS : PREVIOUS_CHARACTERS, random);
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

// Reconstruct the same global schedule for every player. Oldest-used characters
// get priority; a date-seeded tie break keeps the order varied and reproducible.
// The cache only avoids recomputation and never affects the generated result.
const schedules = new Map([
  ['3', makeSchedule('3', V3_CHARACTERS)],
  ['4', makeSchedule('4', CHARACTERS)],
]);

function makeSchedule(version, roster) {
  return { version, roster, cache: new Map(), appearances: new Map(), entries: new Map(), through: -1 };
}

const familyById = { '70-batman': 'DC:batman', '644-superman': 'DC:superman', '659-thor': 'Marvel:thor' };
const rotationKeys = new Map(CHARACTERS.map(hero => [hero, hero.family ?? familyById[hero.id] ?? `${hero.publisher}:${hero.identity.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g, '')}`]));
function rotationKey(hero) { return rotationKeys.get(hero); }

function createScheduledDay(dayIndex, { version, roster, appearances, entries }) {
  const eligible = roster.filter(hero => (appearances.get(rotationKey(hero)) ?? -Infinity) < dayIndex - REPEAT_COOLDOWN_DAYS);
  const tieBreaks = new Map(eligible.map(hero => [hero, hashSeed(`${dayIndex}:${hero.id}`)]));
  eligible.sort((a, b) => {
    const lastA = appearances.get(rotationKey(a)) ?? -1000000;
    const lastB = appearances.get(rotationKey(b)) ?? -1000000;
    // Favor the least recently seen incarnation without bypassing the family cooldown.
    const entryGap = version === '4' ? (entries.get(a.id) ?? -1000000) - (entries.get(b.id) ?? -1000000) : 0;
    return entryGap || lastA - lastB || tieBreaks.get(a) - tieBreaks.get(b) || a.id.localeCompare(b.id);
  });
  const rounds = [];
  const random = randomGenerator(hashSeed(`super-scadle:${version}:${dayIndex}:sides`));
  while (rounds.length < ROUND_COUNT) {
    const leftIndex = eligible.findIndex(left => eligible.some(right => Math.abs(left.tier - right.tier) === 1 && rotationKey(left) !== rotationKey(right)));
    if (leftIndex < 0) throw new Error('Roster cannot satisfy the seven-day cooldown and close-matchup rules.');
    const [left] = eligible.splice(leftIndex, 1);
    const rightIndex = eligible.findIndex(right => Math.abs(left.tier - right.tier) === 1 && rotationKey(left) !== rotationKey(right));
    const [right] = eligible.splice(rightIndex, 1);
    const keys = [rotationKey(left), rotationKey(right)];
    for (const key of keys) appearances.set(key, dayIndex);
    entries.set(left.id, dayIndex);
    entries.set(right.id, dayIndex);
    // Different incarnations of the same identity share the cooldown.
    for (let i = eligible.length - 1; i >= 0; i--) {
      if (keys.includes(rotationKey(eligible[i]))) eligible.splice(i, 1);
    }
    rounds.push(Object.freeze(random() < 0.5 ? [left, right] : [right, left]));
  }
  return Object.freeze(shuffle(rounds, random));
}

function scheduledMatchups(day, schedule) {
  const dayIndex = issueNumber(day) - 1;
  if (dayIndex < 0) return createScheduledDay(dayIndex, makeSchedule(schedule.version, schedule.roster));
  for (let index = schedule.through + 1; index <= dayIndex; index++) {
    schedule.cache.set(index, createScheduledDay(index, schedule));
    schedule.through = index;
  }
  return schedule.cache.get(dayIndex);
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
    if (!state || !SAVE_VERSIONS.has(state.version) || typeof state.days !== 'object' || !state.days || Array.isArray(state.days)) return emptyState();
    const days = {};
    // Validate stored data rather than trusting a malformed or older save.
    for (const [day, record] of Object.entries(state.days)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !Number.isFinite(Date.parse(`${day}T00:00:00Z`)) || calendarDay(Date.parse(`${day}T00:00:00Z`)) !== day) continue;
      if (!record || !Array.isArray(record.answers) || record.answers.length > ROUND_COUNT || !record.answers.every(side => side === 0 || side === 1)) continue;
      const rosterVersion = record.rosterVersion ?? state.version;
      if (!SAVE_VERSIONS.has(rosterVersion)) continue;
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
  while (state.days[calendarDay(checkDay)]?.answers.length === ROUND_COUNT) {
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
  return `OUTSCALE #${issueNumber(day)}\n${day} · ${scoreAnswers(rounds, answers)}/${ROUND_COUNT}\n${grid.slice(0, 5).join('')}\n${grid.slice(5).join('')}\nTwo characters. One stronger.`;
}

export function untilReset(date = new Date()) {
  const [year, month, day] = dateKey(date).split('-').map(Number);
  const midnight = Date.UTC(year, month - 1, day + 1);
  // Resolve the next local midnight twice so a daylight saving change that night is accounted for.
  const next = midnight - zoneOffset(midnight - zoneOffset(midnight));
  const seconds = Math.max(0, Math.ceil((next - date.getTime()) / 1000));
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map(value => String(value).padStart(2, '0')).join(':');
}
