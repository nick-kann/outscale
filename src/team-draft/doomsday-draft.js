export const DOOMSDAY_DAY = '2026-12-21';
export const ORIGINAL_DOOMSDAY_VERSION = '18';
export const FOG_DOOMSDAY_VERSION = '19';
export const FULL_TEAM_DOOMSDAY_VERSION = '20';
export const DOOMSDAY_VERSION = '21';

// Shop order is kept fixed because shared lineups refer to positions.
export const doomsdayShop = [
  '31-ant-man-ii', '251-falcon', '480-mystique', '149-captain-america', '196-cyclops', '274-gambit',
  '490-nightcrawler', '717-wolverine', '75-beast', 'reed-first-steps', 'johnny-first-steps',
  'ben-first-steps', 'shang-chi-mcu', 'shuri', '423-magneto', '481-namor', 'sue-first-steps', '659-thor',
];

// Weights follow the six-stat Team Draft order.
export const doomsdayOpenings = [
  ['Disarm the cannon', 'Get through the cannon’s blast and shut it down before it fires again.', 'device', [0,0,4,1,0,1]],
  ['Flood the cannon', 'Break the supports and sink the cannon before it can fire.', 'device', [2,0,2,0,2,0]],
];
export const doomsdayEvacuation = ['Evacuate the X-Mansion', 'Get the X-Men to the jet while Doom’s Sentinels close in.', 'rescue', [0,2,1,0,3,0]];
export const doomsdayFinale = ['Fight Doctor Doom', 'Break Doom’s spell before he can remake reality.', 'boss', [1,0,0,3,1,1]];

export const cloudTeam = [
  '251-falcon', 'johnny-first-steps', 'ben-first-steps', '714-winter-soldier', 'shuri',
];
export const fogShop = [...new Set(['31-ant-man-ii', ...cloudTeam, '659-thor', ...doomsdayShop])];
const retiredPicks = new Set(['490-nightcrawler', '481-namor', '480-mystique']);
export const currentDoomsdayShop = fogShop.filter(id => !retiredPicks.has(id));
export const cloudMission = ['Enter the mysterious cloud', 'The first hero vanished. Send in the next one to see what happened.', 'device', [0,2,2,0,2,0]];
