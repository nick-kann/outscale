// Share pack choices and roster positions so the URL contains no hero names or ratings.
export function encodeGauntletRun(actions) {
  return actions.map(action => Array.isArray(action) ? action.join('') : action).join('-');
}

export function readGauntletRun(encoded, day, replay, rosterSize = day.packs.length) {
  const actionCount = day.packs.length + day.bosses.length;
  const format = rosterSize === 7 ? /^[0-6]{1,2}(?:-[0-6]{1,2})*$/ : /^[0-5]{1,2}(?:-[0-5]{1,2})*$/;
  if (!encoded || encoded.length > actionCount * 3 - 1 || !format.test(encoded)) return null;
  const tokens = encoded.split('-');
  if (tokens.length !== actionCount) return null;
  const actions = tokens.map(token => token.length === 1 ? Number(token) : [...token].map(Number));
  try {
    const run = replay(day, actions);
    return run.fights.length === day.bosses.length && run.roster.length === rosterSize ? run : null;
  } catch {
    return null;
  }
}
