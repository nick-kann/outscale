import { CHARACTERS } from './characters.js';
import { hashSeed } from './game.js';

export const STATS = ['Power', 'Speed', 'Defense', 'Tactics', 'Utility'];
export const TEAM_VERSION = '7';
export const isHardDraft = version => version === '5' || version === '6' || version === '7';
export const draftRatingMax = version => version === '7' ? 7 : 5;
export const isModernDraft = version => version === '3' || version === '4' || isHardDraft(version);
export const STAT_GUIDE = [
  'Force and damage, including energy and weapons',
  'Movement and reaction, including flight and teleportation',
  'Protection, endurance, and shielding',
  'Planning and reading opponents, including enhanced senses',
  'Versatile tools, powers, and problem solving',
];

// [character ID, price, power, speed, defense, tactics, utility].
// A power counts toward every job it actually does, not only the body using it.
// Ratings are fixed game values. Price reflects the whole card, including specialties.
const cards = [
  ['70-batman',4,1,2,2,5,5], ['63-batgirl',3,1,3,2,4,4], ['298-green-arrow',2,2,2,1,4,4],
  ['201-daredevil',2,1,4,2,4,4], ['313-hawkeye',3,2,3,1,4,4], ['165-catwoman',2,1,4,1,4,4],
  ['370-joker',3,1,1,1,5,4], ['514-penguin',2,1,1,2,4,3], ['214-deadshot',3,3,3,1,4,2],
  ['216-deathstroke',4,4,4,3,5,3], ['60-bane',3,4,2,4,5,2], ['572-sandman',4,4,2,5,1,4],
  ['620-spider-man',5,4,5,4,4,5], ['717-wolverine',4,4,4,5,3,3], ['687-venom',4,4,3,5,2,4],
  ['149-captain-america',4,3,3,5,5,3], ['106-black-panther',5,3,4,5,5,5], ['194-cyborg',5,4,3,4,3,5],
  ['346-iron-man',6,5,4,5,5,5], ['638-storm',6,5,4,3,4,5], ['423-magneto',6,5,4,5,4,5],
  ['38-aquaman',5,4,3,4,3,4], ['522-poison-ivy',5,4,1,3,4,5], ['367-john-constantine',5,3,2,3,5,5],
  ['126-blue-beetle-iii',5,4,4,5,3,5], ['632-starfire',6,5,5,4,2,4], ['644-superman',8,5,5,5,3,5],
  ['720-wonder-woman',7,5,4,5,4,4], ['332-hulk',6,5,2,5,1,2], ['659-thor',7,5,4,5,3,4],
  ['204-darkseid',8,5,3,5,5,4], ['655-thanos',8,5,3,5,5,4], ['226-doctor-strange',7,5,4,5,5,5],
  ['730-zatanna',7,5,3,5,4,5], ['598-silver-surfer',8,5,5,5,3,5], ['542-raven',7,5,4,5,3,5],
  ['265-flash-ii',6,4,5,3,4,5], ['306-hal-jordan',7,5,4,5,3,5], ['253-faora',6,5,5,5,4,3],
  ['566-rocket-raccoon',4,3,2,2,5,4], ['444-mera',5,4,3,4,3,4], ['490-nightcrawler',4,2,5,3,3,5],
];
const heroes = new Map(CHARACTERS.map(hero => [hero.id, hero]));
const toCard = ([id, price, ...stats]) => ({ ...heroes.get(id), id, price, stats });
const catalog = cards.map(toCard);
const extraCards = [
  ['107-black-widow',3,1,3,2,5,4], ['213-deadpool',4,3,3,5,2,3], ['112-blade',4,3,4,3,4,3],
  ['470-moon-knight',3,3,2,3,3,3], ['416-luke-cage',4,4,2,5,2,1], ['564-robin-v',2,1,3,2,4,3],
  ['546-red-hood',3,3,2,2,4,3], ['152-captain-cold',3,3,1,4,4,4], ['457-mister-freeze',4,3,1,4,3,4],
  ['480-mystique',4,2,3,2,4,5], ['653-taskmaster',3,3,4,3,5,4],
  ['185-colossus',5,5,2,5,2,2], ['196-cyclops',5,5,2,2,4,2], ['274-gambit',4,4,3,3,4,4],
  ['567-rogue',6,5,4,4,3,4], ['589-she-hulk',5,5,3,5,4,2], ['658-thing',5,5,1,5,2,1],
  ['344-invisible-woman',6,5,3,5,4,5], ['345-iron-fist',4,4,4,4,4,3], ['708-wasp',4,2,5,2,3,5],
  ['76-beast-boy',5,4,4,4,2,5], ['520-plastic-man',5,4,3,5,3,5], ['551-red-tornado',5,4,4,4,3,4],
  ['634-static',4,4,4,4,4,4], ['619-spider-gwen',4,4,5,3,3,4], ['299-green-goblin',4,4,4,3,4,4],
  ['405-lex-luthor',5,4,3,4,5,5], ['222-doctor-doom',7,5,4,5,5,5], ['374-juggernaut',6,5,2,5,1,2],
  ['432-martian-manhunter',7,5,4,5,4,5], ['157-captain-marvel',7,5,5,5,4,4], ['643-supergirl',7,5,5,5,2,4],
  ['156-captain-marvel',7,5,5,5,4,5], ['601-sinestro',7,5,4,5,4,5], ['645-swamp-thing',7,5,3,5,3,5],
  ['squirrel-girl',3,3,3,2,4,5], ['doorman',2,1,3,3,2,5], ['robotman',4,4,2,5,2,2],
  ['absolute-batman',4,4,2,4,5,3], ['absolute-wonder-woman',7,5,4,5,3,5],
  ['shang-chi-mcu',5,4,4,4,5,4], ['mister-terrific-dcu',4,3,3,4,5,5],
];
// Version 3 keeps this pool so older challenge links still resolve.
const expandedCatalog = [...catalog, ...extraCards.map(toCard)];
const signatureCards = [
  ['491-nightwing',3,2,4,2,4,4], ['309-harley-quinn',2,2,3,1,3,3], ['303-groot',4,4,1,5,2,4],
  ['697-vision',6,5,4,5,4,5], ['579-scarlet-witch',8,5,4,5,5,5],
];
const currentCatalog = [...expandedCatalog, ...signatureCards.map(toCard)];
export const DRAFT_ROSTER_SIZE = currentCatalog.length;

// Only promote the abilities that stand out for each character.
const eliteRatings = new Map([
  ['70-batman', { 3: 6 }],
  ['196-cyclops', { 0: 6 }],
  ['226-doctor-strange', { 4: 7 }],
  ['265-flash-ii', { 1: 7 }],
  ['306-hal-jordan', { 2: 6, 4: 6 }],
  ['332-hulk', { 0: 7, 2: 6 }],
  ['344-invisible-woman', { 2: 7 }],
  ['346-iron-man', { 4: 6 }],
  ['367-john-constantine', { 4: 6 }],
  ['374-juggernaut', { 2: 7 }],
  ['405-lex-luthor', { 3: 6 }],
  ['423-magneto', { 0: 6, 4: 6 }],
  ['432-martian-manhunter', { 4: 6 }],
  ['598-silver-surfer', { 0: 7, 1: 6 }],
  ['638-storm', { 0: 6 }],
  ['644-superman', { 0: 6, 1: 6, 2: 7 }],
  ['655-thanos', { 0: 6, 2: 6, 3: 6 }],
  ['659-thor', { 0: 7 }],
  ['697-vision', { 2: 6 }],
  ['720-wonder-woman', { 2: 6, 3: 6 }],
  ['730-zatanna', { 4: 7 }],
  ['157-captain-marvel', { 0: 6 }],
  ['156-captain-marvel', { 0: 6 }],
  ['204-darkseid', { 0: 7, 2: 6 }],
  ['222-doctor-doom', { 3: 7 }],
  ['579-scarlet-witch', { 0: 6, 4: 7 }],
  ['mister-terrific-dcu', { 3: 6 }],
]);
const eliteCatalog = currentCatalog.map(card => ({
  ...card, stats: card.stats.map((rating, index) => eliteRatings.get(card.id)?.[index] ?? rating),
}));

// Weights are [power, speed, defense, tactics, utility] and always sum to 6.
// Older drafts still score from primary (counted twice) and secondary.
const weighted = (primary, secondary, weights, scene) => ({ primary, secondary, weights, scene });
const missions = [
  ['Evacuate the skyline', 'Reach stranded civilians and get them to safety.', 1, 2, [0,2,2,0,2]],
  ['Contain the breach', 'Hold the line while a dimensional portal closes.', 2, 0, [2,0,3,1,0]],
  ['Recover the artifact', 'Find and extract a relic from a shifting vault.', 4, 3, [0,2,0,2,2]],
  ['Outrun the time loop', 'Get through a repeating district before it resets.', 1, 4, [0,3,0,1,2]],
  ['Break the blockade', 'Clear a path through an armored alien fleet.', 0, 2, [3,1,2,0,0]],
  ['Decode the signal', 'Pinpoint the source of a fake distress call.', 3, 4, [0,1,0,3,2]],
  ['Stabilize the reactor', 'Keep an unstable reactor contained while it shuts down.', 2, 4, [1,0,2,1,2]],
  ['Intercept the courier', 'Cut off a courier before they cross the city.', 1, 3, [0,3,0,2,1]],
  ['Stop the war machine', 'Disable a giant robot without letting it escape.', 0, 3, [2,1,1,2,0]],
  ['Map the labyrinth', 'Find a safe path through a maze that keeps moving.', 4, 1, [0,2,0,2,2]],
  ['Spot the double', 'Identify an impostor before the council votes.', 3, 1, [0,1,0,3,2]],
  ['Hold the bridge', 'Keep the crossing open until reinforcements arrive.', 2, 3, [1,0,3,2,0]],
].map(([name, description, primary, secondary, weights]) => ({ name, description, ...weighted(primary, secondary, weights) }));

const operations = [
  ['Rescue the subway', 'Reach a stalled train before floodwater fills the tunnel.', 1, 0, 'rescue', [1,3,1,0,1]],
  ['Escort the witness', 'Get a witness across the city while their pursuers close in.', 2, 1, 'rescue', [0,2,2,2,0]],
  ['Catch the falling shuttle', 'Slow a damaged shuttle and guide it to a safe landing.', 0, 4, 'rescue', [2,2,0,0,2]],
  ['Clear the ice bridge', 'Move evacuees across a rapidly cracking bridge.', 1, 3, 'rescue', [0,2,1,2,1]],
  ['Search the blackout', 'Find survivors in a district with no lights or comms.', 4, 1, 'rescue', [0,2,0,2,2]],
  ['Breach the vault', 'Get through a shifting series of locks before the vault seals.', 3, 0, 'device', [1,0,0,3,2]],
  ['Disarm the drone network', 'Find the control node and prevent a citywide drone launch.', 3, 4, 'device', [0,1,0,3,2]],
  ['Restart the shield grid', 'Restore the city’s shields before debris hits.', 4, 2, 'device', [0,0,2,2,2]],
  ['Contain the gravity well', 'Anchor the unstable device before it pulls in the block.', 2, 4, 'device', [1,0,2,1,2]],
  ['Stop the runaway reactor', 'Break through its casing and shut down the core.', 0, 3, 'device', [2,0,2,2,0]],
  ['Reboot the orbital elevator', 'Repair the braking system before the cables give way.', 4, 3, 'device', [0,0,1,2,3]],
  ['Stabilize the shrinking lab', 'Reach the controls and reverse the lab’s shrinking field.', 3, 1, 'device', [0,2,0,2,2]],
  ['Seal the mirror portal', 'Make it through the mirror maze and close the breach.', 4, 3, 'device', [0,0,1,2,3]],
  ['Intercept the falling satellite', 'Reach the satellite and redirect it over the ocean.', 1, 0, 'rescue', [2,3,0,0,1]],
  ['Save the hospital wing', 'Hold up the structure while the last patients get out.', 2, 0, 'rescue', [2,0,3,1,0]],
  ['Cross the antimatter storm', 'Protect a convoy as it crosses a volatile corridor.', 2, 1, 'rescue', [0,2,3,0,1]],
  ['Recover the stolen prototype', 'Retrieve the prototype before it leaves the station.', 1, 4, 'device', [0,2,0,2,2]],
  ['Crack the false briefing', 'Identify the planted instructions before the squad deploys.', 3, 2, 'device', [0,0,1,3,2]],
].map(([name, description, primary, secondary, scene, weights]) => ({ name, description, ...weighted(primary, secondary, weights, scene) }));

const bosses = [
  ['655-thanos', 'Stop his advance before he reaches the vault. No Infinity Stones.', 0, 2, [2,2,2,0,0]],
  ['204-darkseid', 'Get past his defenses and shut down the Boom Tube.', 4, 0, [2,0,1,1,2]],
  ['230-doomsday', 'Keep him occupied until the evacuation finishes.', 2, 1, [2,2,2,0,0]],
  ['423-magneto', 'Outmaneuver him before he locks down the city’s metal infrastructure.', 3, 1, [1,2,1,2,0]],
  ['95-black-adam', 'Survive his first strike and drive him away from the city.', 2, 0, [2,2,2,0,0]],
  ['222-doctor-doom', 'Get through his defenses before the decoys overwhelm you.', 3, 4, [1,0,1,2,2]],
  ['370-joker', 'Reach his control panel before the timer runs out.', 1, 3, [0,2,0,2,2]],
  ['162-carnage', 'Force the symbiote away from civilians and contain him.', 0, 4, [2,1,2,0,1]],
  ['60-bane', 'Hold your ground against his Venom-enhanced assault.', 2, 3, [2,2,2,0,0]],
  ['204-darkseid', 'Find a route through his Omega Beams to reach the gate.', 1, 2, [2,2,2,0,0]],
  ['216-deathstroke', 'Anticipate his route and cut off his escape.', 3, 1, [2,2,0,2,0]],
  ['522-poison-ivy', 'Reach her through the overgrowth and free the trapped crowd.', 4, 2, [2,1,2,0,1]],
].map(([boss, description, primary, secondary, weights], index) => ({
  name: `Fight ${heroes.get(boss).name}`, boss, description, ...weighted(primary, secondary, weights, 'boss'), key: `boss-${index}`,
}));

// These are encounter-specific game rules. Each card listed here gets the same boss-phase penalty.
const bossRules = [
  ['Thanos picks off ranged attackers', 'Ranged',
    '298 313 214 346 638 196 566 632 634 306 601 457'],
  ['Darkseid jams advanced tech', 'Tech',
    '346 194 126 566 405 222 299 551 697 robotman mister-terrific-dcu'],
  ['Doomsday overwhelms close-range brawlers', 'Brawler',
    '60 717 687 332 416 185 589 658 374 345 720 567 absolute-batman shang-chi-mcu'],
  ['Magneto turns metal gear against its users', 'Metal',
    '346 717 185 194 222 405 149 720 38 659 213 112 216 653 robotman'],
  ['Black Adam targets airborne fighters', 'Flight',
    '644 643 253 632 638 542 432 157 156 598 306 601 551 126 708'],
  ['Doom scrambles spells near his decoys', 'Magic',
    '226 367 730 542 579 659 645 absolute-wonder-woman'],
  ['Joker disables electronic gear at the control panel', 'Tech',
    '346 194 126 566 405 222 299 551 697 robotman mister-terrific-dcu'],
  ['Carnage slips past slow heavy hitters', 'Heavy',
    '332 416 185 589 658 374 572 60 204 655 robotman 645'],
  ['Bane closes in on ranged attackers', 'Ranged',
    '298 313 214 346 196 566 632 634 306 601 457 152'],
  ['Darkseid tracks flyers with his Omega Beams', 'Flight',
    '644 643 253 632 638 542 432 157 156 598 306 601 551 126 708'],
  ['Deathstroke disrupts tech-dependent plans', 'Tech',
    '346 194 126 566 405 222 299 551 697 robotman mister-terrific-dcu'],
  ['Poison Ivy tangles close-range fighters in vines', 'Brawler',
    '60 717 687 332 416 185 589 658 374 345 720 567 absolute-batman shang-chi-mcu'],
].map(([description, label, ids]) => ({ description, label, ids: new Set(ids.split(' ')) }));

export function affectedByBossRule(mission, card) {
  return Boolean(mission.rule?.ids.has(card.id) || mission.rule?.ids.has(card.id.match(/^\d+(?=-)/)?.[0]));
}

// The two opening phases set up the same adversary featured in the finale.
const openings = [
  [['Evacuate the vault', 'Get civilians through the closing gates and around blocked exits.', 1, 4, 'rescue', [0,2,2,0,2]], ['Hold the outer doors', 'Brace the vault defenses against a sustained assault.', 2, 0, 'device', [2,0,3,1,0]]],
  [['Clear the drop zone', 'Extract civilians before the next wave of Parademons arrives.', 1, 4, 'rescue', [0,2,2,0,2]], ['Find the gate controls', 'Decode the alien controls and cut power to the portal.', 3, 4, 'device', [1,1,0,2,2]]],
  [['Empty the district', 'Carry stranded residents clear while streets collapse.', 1, 0, 'rescue', [1,3,2,0,0]], ['Brace the shelters', 'Hold the damaged structures up long enough for everyone to escape.', 2, 0, 'device', [2,0,3,1,0]]],
  [['Get civilians clear', 'Reach people cut off by twisted metal and find a way around the wreckage.', 1, 4, 'rescue', [0,2,1,1,2]], ['Survive the debris', 'Shield the evacuees and knock heavy debris out of their path.', 2, 0, 'device', [2,1,3,0,0]]],
  [['Clear the square', 'Get through rubble and make a safe route for the crowd.', 1, 4, 'rescue', [0,2,2,0,2]], ['Ground the lightning', 'Rig a way to divert the lightning away from the city.', 4, 3, 'device', [0,0,1,2,3]]],
  [['Find the real transmission', 'Pick out Doom’s signal from a network of false broadcasts.', 3, 4, 'device', [0,1,1,2,2]], ['Break the armor line', 'Push through the Doombots while withstanding their barrage.', 0, 2, 'device', [2,1,3,0,0]]],
  [['Trace the trap', 'Work out which relay controls the whole network before tampering with it.', 3, 4, 'device', [0,1,1,2,2]], ['Shelter the crowd', 'Protect civilians from the hazards as they reach cover.', 2, 1, 'rescue', [0,2,3,0,1]]],
  [['Find a way out', 'Guide trapped civilians through sealed doors and blocked passages.', 4, 1, 'rescue', [0,2,0,1,3]], ['Hold the perimeter', 'Keep the symbiote at bay while the barriers deploy.', 2, 0, 'device', [2,0,3,1,0]]],
  [['Reach the Venom supply', 'Slip past Bane’s guards before they can move the shipment.', 1, 3, 'device', [0,2,0,2,2]], ['Cut off the supply', 'Find and disable the delivery system without triggering its safeguards.', 4, 3, 'device', [1,0,0,2,3]]],
  [['Raise a shield', 'Keep the drop zone protected from incoming fire and debris.', 2, 0, 'rescue', [1,1,3,0,1]], ['Decode the gate', 'Find a workaround and open a route through the alien machinery.', 4, 3, 'device', [0,1,0,2,3]]],
  [['Decode the ambush', 'Spot the false routes and work out where the next attack is coming from.', 3, 4, 'device', [0,1,0,3,2]], ['Protect the target', 'Get the target to cover under fire.', 2, 1, 'rescue', [1,2,3,0,0]]],
  [['Clear the greenhouse', 'Reach people trapped beyond the fast-growing vines.', 1, 4, 'rescue', [0,2,1,0,3]], ['Break the root barrier', 'Tear through the thick roots while shielding the evacuees.', 0, 2, 'device', [3,0,2,0,1]]],
].map(pair => pair.map(([name, description, primary, secondary, scene, weights]) => ({ name, description, ...weighted(primary, secondary, weights, scene) })));

function encounterPhases(boss) {
  const index = bosses.indexOf(boss);
  return [...openings[index], boss];
}

export function missionOutcome(score) {
  if (score >= 12) return { grade: 'clear', label: 'Mission cleared' };
  if (score >= 8) return { grade: 'partial', label: 'Partial success' };
  return { grade: 'failed', label: 'Mission failed' };
}

function hardDraftBudget(shop, seed) {
  // Check the low and mid-price cards so players can fund all three phases without a marquee pick.
  const reachable = new Set([0]);
  for (const { price } of shop.filter(card => card.price <= 5)) {
    for (const sum of [...reachable]) {
      if (sum + price <= 14) reachable.add(sum + price);
    }
  }
  const budgets = [12, 13, 14];
  const preferred = budgets[seed % budgets.length];
  return reachable.has(preferred) ? preferred : budgets.find(budget => reachable.has(budget));
}

function draftShop(eligible, seed) {
  const rank = cards => cards.map(card => ({ card, seed: seed(card.id) })).sort((a, b) => a.seed - b.seed)
    .slice(0, 5).map(({ card }) => card);
  return [
    ...rank(eligible.filter(card => card.price <= 3)),
    ...rank(eligible.filter(card => card.price >= 4 && card.price <= 5)),
    ...rank(eligible.filter(card => card.price >= 6)),
  ].sort((a, b) => a.price - b.price || a.name.localeCompare(b.name, 'en'));
}

export function dailyDraft(day, version = TEAM_VERSION) {
  const seed = key => hashSeed(`draft:1:${day}:${key}`);
  const rank = (items, key) => [...items].sort((a, b) => seed(key(a)) - seed(key(b)));
  const modern = isModernDraft(version);
  const hard = isHardDraft(version);
  const poolCards = version === '7' ? eliteCatalog
    : hard || version === '4' ? currentCatalog : version === '3' ? expandedCatalog : catalog;
  const boss = modern ? rank(bosses, mission => mission.key)[0] : null;
  const eligible = poolCards.filter(card => card.id !== boss?.boss);
  if (version === '6' || version === '7') return screenedDraft(day, version, boss, eligible);
  const shop = draftShop(eligible, seed);
  const budget = hard ? hardDraftBudget(shop, seed('budget')) : 12 + seed('budget') % 9;
  if (modern) return { day, version, budget, missions: encounterPhases(boss), boss: heroes.get(boss.boss).name, shop };
  const chosenMissions = version === '1' ? [] : rank(bosses, mission => mission.key).filter(mission => shop.every(card => card.id !== mission.boss)).slice(0, 1);
  // Several bosses are outside the shop catalog, so a candidate always exists.
  const primaries = new Set();
  for (const mission of chosenMissions) primaries.add(mission.primary);
  const pool = version === '1' ? missions : [...missions, ...operations];
  for (const mission of rank(pool, mission => mission.name)) {
    if (primaries.has(mission.primary)) continue;
    chosenMissions.push(mission);
    primaries.add(mission.primary);
    if (chosenMissions.length === 3) break;
  }
  if (version !== '1') chosenMissions.push(chosenMissions.shift());
  return { day, version, budget, missions: chosenMissions, shop };
}

// Express normalized ratings in twentieths so tied fits stay exactly tied.
const fitUnits = [0, 20, 40, 60, 76, 86, 93, 100];
export const fitRating = (rating, version) => version === '7' ? fitUnits[rating] / 20 : rating;

function phaseFit(card, mission, version, modern, hard) {
  if (version === '7' && mission.weights) {
    return mission.weights.reduce((sum, weight, stat) => sum + weight * fitUnits[card.stats[stat]], 0) / 40;
  }
  const fit = modern && mission.weights
    ? mission.weights.reduce((sum, weight, stat) => sum + weight * card.stats[stat], 0) / 2
    : 2 * card.stats[mission.primary] + card.stats[mission.secondary];
  return hard ? fit : Math.round(fit);
}

function hardShare(fit, rank) {
  return Math.round(10 * fit * (1 + fit / 15) / 2 / (4 ** rank));
}

export const BOSS_PENALTY_POINTS = 2;
const afterBossPenalty = (share, affected) => affected ? Math.max(0, share - 10 * BOSS_PENALTY_POINTS) : share;

function lineupScores(shop, missions, budget, version) {
  const histogram = new Uint32Array(451);
  const values = missions.map(mission => {
    const ranked = shop.map((card, index) => ({
      bit: 1 << index, fit: phaseFit(card, mission, version, true, true), affected: affectedByBossRule(mission, card), id: card.id,
    })).sort((a, b) => b.fit - a.fit || a.id.localeCompare(b.id, 'en'));
    const cache = new Int16Array(1 << shop.length).fill(-1);
    cache[0] = 0;
    return mask => {
      if (cache[mask] >= 0) return cache[mask];
      let score = 0;
      let rank = 0;
      for (const card of ranked) {
        if (mask & card.bit) score += afterBossPenalty(hardShare(card.fit, rank++), card.affected);
      }
      return cache[mask] = Math.min(150, score);
    };
  });

  function visit(first, remaining, a, b, c) {
    if (remaining === 0) {
      histogram[values[0](a) + values[1](b) + values[2](c)]++;
      return;
    }
    for (let index = first; index < shop.length; index++) {
      const cost = shop[index].price;
      if (cost > remaining) break;
      const bit = 1 << index;
      visit(index + 1, remaining - cost, a | bit, b, c);
      visit(index + 1, remaining - cost, a, b | bit, c);
      visit(index + 1, remaining - cost, a, b, c | bit);
    }
  }

  visit(0, budget, 0, 0, 0);
  let best = histogram.length - 1;
  while (best > 0 && !histogram[best]) best--;
  const nearBest = histogram.slice(Math.max(0, best - 10)).reduce((sum, count) => sum + count, 0);
  return { best: best / 10, tiedBest: histogram[best], nearBest };
}

// A verified shop for each encounter if the daily candidates miss the screening criteria.
const fallbackAttempts = {
  '6': [1, 0, 0, 0, 0, 0, 3, 2, 0, 0, 0, 0],
  '7': [2, 12, 0, 2, 4, 7, 0, 0, 3, 2, 2, 0],
};

function screenedDraft(day, version, boss, eligible) {
  const index = bosses.indexOf(boss);
  const finale = { ...boss, rule: bossRules[index] };
  const missions = [...openings[index], finale];
  const candidate = key => {
    const seed = value => hashSeed(`draft:${version}:${key}:${value}`);
    const shop = draftShop(eligible, seed);
    if (shop.filter(card => affectedByBossRule(finale, card)).length < 2) return null;
    const budget = hardDraftBudget(shop, seed('budget'));
    const benchmark = lineupScores(shop, missions, budget, version);
    if (benchmark.tiedBest > 3 || benchmark.nearBest > 10) return null;
    return { day, version, budget, missions, boss: heroes.get(boss.boss).name, shop, benchmark };
  };
  for (let attempt = 0; attempt < 16; attempt++) {
    const draft = candidate(`${day}:${attempt}`);
    if (draft) return draft;
  }
  const fallback = candidate(`fallback:${index}:${fallbackAttempts[version][index]}`);
  if (!fallback) throw new Error(`Invalid fallback shop for ${boss.key}`);
  return fallback;
}

export function scoreTeam(draft, picks) {
  const hard = isHardDraft(draft.version);
  const modern = isModernDraft(draft.version);
  if (!Array.isArray(picks) || picks.length !== draft.missions.length) return null;
  if (modern && !picks.every(Array.isArray)) return null;
  const assignments = modern ? picks : picks.map(id => [id]);
  const ids = assignments.flat();
  if (!ids.length || new Set(ids).size !== ids.length) return null;
  const team = ids.map(id => draft.shop.find(card => card.id === id));
  if (team.some(card => !card)) return null;
  const spent = team.reduce((sum, card) => sum + card.price, 0);
  if (hard ? spent !== draft.budget : spent > draft.budget) return null;
  const scale = hard ? 10 : 1;
  const cards = new Map(team.map(card => [card.id, card]));
  const phases = draft.missions.map((mission, index) => {
    const fits = assignments[index].map(id => {
      const card = cards.get(id);
      return { card, fit: phaseFit(card, mission, draft.version, modern, hard) };
    }).sort((a, b) => b.fit - a.fit || a.card.id.localeCompare(b.card.id, 'en'));
    let score = 0;
    const contributions = fits.map(({ card, fit }, rank) => {
      // Hard draft rewards strong fits and discounts each additional pick to a quarter of the prior rate.
      const baseShare = hard ? hardShare(fit, rank) : Math.ceil(fit / (2 ** rank));
      const share = afterBossPenalty(baseShare, affectedByBossRule(mission, card));
      const points = modern ? Math.min(15 * scale - score, share) : fit;
      score += points;
      const penalty = (baseShare - share) / scale;
      return { card, fit, points: points / scale, ...(penalty ? { penalty } : {}) };
    });
    return { contributions, score: score / scale };
  });
  const scores = phases.map(phase => phase.score);
  const total = scores.reduce((sum, score) => sum + Math.round(score * scale), 0) / scale;
  return { team, spent, phases, scores, total };
}

export function encodeLineup(draft, picks) {
  return isModernDraft(draft.version) ? picks.map(ids => ids.join(',')).join(';') : picks.join(',');
}

export function readChallenge(params) {
  const day = params.get('day');
  const version = params.get('v');
  if (!['1', '2', '3', '4', '5', '6', TEAM_VERSION].includes(version) || !/^\d{4}-\d{2}-\d{2}$/.test(day ?? '')) return null;
  const date = new Date(`${day}T00:00:00Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== day) return null;
  const lineup = params.get('team') ?? '';
  if (lineup.length > 512) return null;
  const ids = isModernDraft(version) ? lineup.split(';').map(phase => phase ? phase.split(',') : []) : lineup.split(',');
  return scoreTeam(dailyDraft(day, version), ids) ? { day, ids, version } : null;
}
