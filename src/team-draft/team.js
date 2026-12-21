import { CHARACTERS } from '../roster/characters.js';
import { hashSeed } from '../shared/game.js';
import { encounterVariants, marvelEncounters } from './draft-encounters.js?v=17';
import { v12CardAdjustments, v12Cards, v12DraftOnlyCharacters, v12ShopPortraits } from './draft-roster-v12.js';
import { DOOMSDAY_DAY, DOOMSDAY_VERSION, FOG_DOOMSDAY_VERSION, FULL_TEAM_DOOMSDAY_VERSION, ORIGINAL_DOOMSDAY_VERSION, currentDoomsdayShop, doomsdayShop, doomsdayOpenings, doomsdayEvacuation, doomsdayFinale, fogShop, cloudMission, cloudTeam } from './doomsday-draft.js';

export { DOOMSDAY_DAY, DOOMSDAY_VERSION };
export const isDoomsdayDraft = version => [ORIGINAL_DOOMSDAY_VERSION, FOG_DOOMSDAY_VERSION, FULL_TEAM_DOOMSDAY_VERSION, DOOMSDAY_VERSION].includes(version);

export const STATS = ['Power', 'Speed', 'Defense', 'Tactics', 'Utility'];
const expandedDraftVersion = '12';
export const ALL_GREEN_DRAFT_VERSION = '13';
const variantDraftVersion = '14';
const baneDraftVersion = '15';
const premiumDraftVersion = '16';
const rotatingDraftVersion = '17';
export const TEAM_VERSION = rotatingDraftVersion;
export const usesAllGreenScreen = version => [ALL_GREEN_DRAFT_VERSION, variantDraftVersion, baneDraftVersion, premiumDraftVersion, rotatingDraftVersion, ORIGINAL_DOOMSDAY_VERSION].includes(version);
const usesExpandedRoster = version => version === expandedDraftVersion || usesAllGreenScreen(version);
const usesBossCycle = version => version === '11' || usesExpandedRoster(version);
export const hasTech = version => version === '10' || isDoomsdayDraft(version) || usesBossCycle(version);
export const isHardDraft = version => hasTech(version) || ['5', '6', '7', '8', '9'].includes(version);
export const requiresFullBudget = version => version === '5' || version === '6' || version === '7';
export const draftRatingMax = version => hasTech(version) || ['7', '8', '9'].includes(version) ? 7 : 5;
export const isModernDraft = version => version === '3' || version === '4' || isHardDraft(version);
export const STAT_GUIDE = [
  'Force and damage, including energy and weapons',
  'Movement and reaction, including flight and teleportation',
  'Protection, endurance, and shielding',
  'Planning and reading opponents, including enhanced senses',
  'Versatile tools, powers, and problem solving',
];
const TECH_STAT_GUIDE = [...STAT_GUIDE.slice(0, 4), 'Versatile powers and improvising with whatever is at hand',
  'Gadgets, computers, and machines: building, hacking, or fixing them'];
export const draftStats = version => hasTech(version) ? [...STATS, 'Tech'] : STATS;
export const draftStatGuide = version => hasTech(version) ? TECH_STAT_GUIDE : STAT_GUIDE;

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
const heroes = new Map([...CHARACTERS, ...v12DraftOnlyCharacters].map(hero => [hero.id, hero]));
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

// Version 10 Tech ratings: building, hacking, or fixing machines. Suits and gadgets count; raw powers do not.
const techRatings = {
  '70-batman': 6, '63-batgirl': 5, '298-green-arrow': 3, '201-daredevil': 1, '313-hawkeye': 3, '165-catwoman': 4,
  '370-joker': 3, '514-penguin': 3, '214-deadshot': 2, '216-deathstroke': 3, '60-bane': 2, '572-sandman': 1,
  '620-spider-man': 5, '717-wolverine': 1, '687-venom': 1, '149-captain-america': 2, '106-black-panther': 6,
  '194-cyborg': 7, '346-iron-man': 7, '638-storm': 1, '423-magneto': 5, '38-aquaman': 1, '522-poison-ivy': 1,
  '367-john-constantine': 1, '126-blue-beetle-iii': 6, '632-starfire': 2, '644-superman': 3, '720-wonder-woman': 1,
  '332-hulk': 1, '659-thor': 1, '204-darkseid': 5, '655-thanos': 4, '226-doctor-strange': 1, '730-zatanna': 1,
  '598-silver-surfer': 3, '542-raven': 1, '265-flash-ii': 4, '306-hal-jordan': 3, '253-faora': 2,
  '566-rocket-raccoon': 7, '444-mera': 1, '490-nightcrawler': 1, '107-black-widow': 4, '213-deadpool': 2,
  '112-blade': 3, '470-moon-knight': 3, '416-luke-cage': 1, '564-robin-v': 4, '546-red-hood': 3,
  '152-captain-cold': 4, '457-mister-freeze': 6, '480-mystique': 3, '653-taskmaster': 3, '185-colossus': 1,
  '196-cyclops': 2, '274-gambit': 2, '567-rogue': 1, '589-she-hulk': 1, '658-thing': 2, '344-invisible-woman': 3,
  '345-iron-fist': 1, '708-wasp': 4, '76-beast-boy': 1, '520-plastic-man': 1, '551-red-tornado': 4, '634-static': 6,
  '619-spider-gwen': 3, '299-green-goblin': 5, '405-lex-luthor': 7, '222-doctor-doom': 7, '374-juggernaut': 1,
  '432-martian-manhunter': 2, '157-captain-marvel': 3, '643-supergirl': 2, '156-captain-marvel': 1,
  '601-sinestro': 3, '645-swamp-thing': 1, 'squirrel-girl': 4, doorman: 1, robotman: 3, 'absolute-batman': 5,
  'absolute-wonder-woman': 1, 'shang-chi-mcu': 1, 'mister-terrific-dcu': 7, '491-nightwing': 3,
  '309-harley-quinn': 1, '303-groot': 1, '697-vision': 6, '579-scarlet-witch': 1,
};
// Version 10 prices. Each stays inside the character's natural tier: street-level humans $2–$4,
// enhanced or heavily equipped heroes $4–$6, and cosmic or godlike powers $6–$8.
const techPrices = {
  'mister-terrific-dcu': 5, '634-static': 5, '165-catwoman': 3, 'squirrel-girl': 4,
  '644-superman': 7, '655-thanos': 7, '204-darkseid': 7, '579-scarlet-witch': 7, '598-silver-surfer': 7, '697-vision': 7,
};
// Version 10 corrections to earlier ratings. Wolverine is tough and Taskmaster is skilled, but neither is fast.
// Squirrel Girl's squirrel army and talent for talking villains down make her far more versatile than her old line.
const techStatOverrides = { '717-wolverine': { 1: 3 }, '653-taskmaster': { 1: 3 }, 'squirrel-girl': { 2: 3, 3: 5, 4: 7 } };
// Version 10 additions: [character ID, price, power, speed, defense, tactics, utility, tech].
const expansionCards = [
  ['361-jessica-jones',3,4,3,4,4,3,2], ['530-punisher',3,3,2,2,4,3,3], ['238-elektra',2,2,4,2,4,3,1],
  ['314-hawkeye-ii',2,2,3,1,4,4,3], ['99-black-cat',2,1,4,1,3,4,3], ['moon-girl',3,2,2,2,4,4,7],
  ['251-falcon',3,2,4,2,4,3,4], ['31-ant-man-ii',3,2,3,2,3,5,5], ['mister-immortal',2,1,2,5,1,2,1],
  ['flatman',2,1,2,2,2,4,1], ['big-bertha',3,4,1,4,2,3,1], ['97-black-canary',3,4,3,2,4,3,1],
  ['535-question',2,1,3,2,5,3,3], ['549-red-robin',3,1,3,2,5,4,5], ['booster-gold',3,3,4,3,2,4,5],
  ['240-elongated-man',3,2,3,3,4,4,1], ['53-atom-ii',3,2,3,1,4,4,6], ['28-animal-man',3,3,3,3,2,5,1],
  ['699-vixen',3,3,4,3,3,4,1], ['peacemaker-dceu',2,3,2,2,3,2,3], ['630-star-lord',3,2,4,2,3,4,5],
  ['456-mister-fantastic',5,3,2,4,5,5,7], ['333-human-torch',5,5,5,3,2,3,1], ['ms-marvel-kamala',4,4,3,4,3,4,1],
  ['586-shadowcat',4,1,3,5,4,4,5], ['75-beast',5,4,4,3,4,3,6], ['714-winter-soldier',4,4,3,3,4,3,3],
  ['miles-morales',5,4,5,3,3,5,4], ['635-steel',5,4,3,5,3,3,6], ['103-black-lightning',4,5,3,3,3,4,3],
  ['315-hawkgirl',5,4,5,4,3,3,1], ['275-gamora',4,3,4,3,4,2,1], ['234-drax-the-destroyer',4,4,2,5,2,1,1],
  ['536-quicksilver',5,3,6,2,3,4,1], ['527-professor-x',5,1,1,2,7,5,3],
  ['261-firestorm',6,5,4,4,3,6,2], ['517-phoenix',7,6,4,5,4,6,1], ['481-namor',6,6,4,6,3,2,1],
  ['280-ghost-rider',7,6,5,5,2,3,1], ['224-doctor-fate',7,5,4,5,4,6,1],
];
const techCatalog = [
  ...eliteCatalog.map(card => ({
    ...card, price: techPrices[card.id] ?? card.price,
    stats: [...card.stats.map((rating, stat) => techStatOverrides[card.id]?.[stat] ?? rating), techRatings[card.id]],
  })),
  ...expansionCards.map(toCard),
];
const v12Catalog = [...techCatalog.map(card => {
  const adjustment = v12CardAdjustments[card.id];
  if (!adjustment) return card;
  return {
    ...card, price: adjustment.price ?? card.price,
    stats: draftStats(expandedDraftVersion).map((stat, index) => adjustment[stat] ?? card.stats[index]),
  };
}), ...v12Cards.map(row => {
  const card = toCard(row.slice(0, 8));
  return { ...card, image: v12ShopPortraits[card.id] ?? card.image };
})];
const allGreenAdjustments = {
  '60-bane': { price: 4 },
  '361-jessica-jones': { price: 4 },
  '530-punisher': { price: 2 },
  '444-mera': { price: 4 },
  'bloodsport-dceu': { price: 3, stats: [4, 3, 2, 4, 3, 4] },
  'absolute-wonder-woman': { price: 6 },
  '58-azrael': { price: 3 },
  '391-kingpin': { price: 2 },
  '591-shocker': { price: 2 },
  '478-multiple-man': { price: 2 },
  '480-mystique': { price: 3 },
  '692-vibe': { stats: [5, 3, 3, 2, 6, 1] },
  '211-dazzler': { price: 3 },
  '306-hal-jordan': { price: 6 },
};
const v13Catalog = v12Catalog.map(card => ({ ...card, ...allGreenAdjustments[card.id] }));
const variantAdjustments = {
  '644-superman': { stats: [7, 6, 7, 3, 5, 3] },
  'superman-dcu': { price: 6, stats: [5, 5, 5, 3, 4, 2] },
  'batman-reeves': { price: 3 },
  'absolute-batman': { stats: [3, 2, 4, 5, 3, 5] },
  'absolute-flash': { stats: [3, 6, 3, 2, 5, 1] },
  'absolute-catwoman': { stats: [2, 4, 3, 4, 3, 5] },
  'absolute-wonder-woman': { stats: [5, 4, 5, 3, 6, 1] },
  'absolute-bane': { price: 6, stats: [6, 3, 6, 5, 2, 1] },
  'absolute-black-canary': { price: 3, stats: [3, 3, 3, 4, 3, 1] },
  '390-king-shark': { price: 6, stats: [6, 4, 6, 2, 2, 1] },
  '333-human-torch': { stats: [6, 5, 3, 2, 3, 1] },
  'johnny-first-steps': { stats: [5, 5, 3, 3, 4, 1] },
  '658-thing': { stats: [6, 1, 5, 2, 1, 2] },
  'shalla-bal-first-steps': { price: 6 },
};
const v14Catalog = v13Catalog.map(card => ({ ...card, ...variantAdjustments[card.id] }));
const v15Catalog = v14Catalog.map(card => card.id === 'absolute-bane'
  ? { ...card, price: 5, stats: [5, 3, 6, 5, 2, 1] }
  : card);
export const v16Catalog = v15Catalog.map(card => card.id === '35-apocalypse' || card.id === '397-kyle-rayner'
  ? { ...card, price: 6 }
  : card);
export const draftRosterSize = version => usesExpandedRoster(version) ? v12Catalog.length
  : hasTech(version) ? techCatalog.length : currentCatalog.length;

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
// Version 10 additions never appear in earlier shops, so tagging them leaves older encounters unchanged.
const expansionRuleTags = {
  Ranged: '530 314 630 peacemaker-dceu 103 333', Tech: '635 booster-gold 53 31 630 251 moon-girl',
  Brawler: '361 234 big-bertha 714 275 ms-marvel-kamala', Metal: '714 635 530 251 315 booster-gold',
  Flight: '333 315 251 261 517 booster-gold 635 630 224 481', Magic: '224 280', Heavy: '234 big-bertha',
};
for (const rule of bossRules) for (const id of expansionRuleTags[rule.label].split(' ')) rule.ids.add(id);

const v12RuleTags = {
  Metal: '591-shocker 701-vulture 703-war-machine 215-deathlok 225-doctor-octopus 105-black-manta 445-metallo 680-ultron 379-kang 637-steppenwolf bloodsport-dceu hawkman',
  Flight: 'dinah-soar 701-vulture 142-bumblebee 703-war-machine 496-nova 259-firestar 487-nebula 202-darkhawk 455-miss-martian 360-jessica-cruz 397-kyle-rayner 96-black-bolt 79-beta-ray-bill 705-warlock 583-sentry mighty-thor-jane 719-wonder-man 680-ultron 524-power-girl 150-captain-atom 641-superboy 278-general-zod 93-bizarro 95-black-adam 305-guy-gardner superman-dcu hawkman john-stewart mister-miracle valkyrie johnny-first-steps shalla-bal-first-steps absolute-superman',
  Magic: '594-sif 414-loki 321-hela mighty-thor-jane 246-etrigan 242-enchantress 95-black-adam 79-beta-ray-bill',
  Tech: '591-shocker 701-vulture 320-heat-wave 142-bumblebee 145-cable 703-war-machine 215-deathlok 487-nebula 225-doctor-octopus 463-modok 69-batman 105-black-manta 445-metallo 680-ultron 379-kang 136-brainiac bloodsport-dceu mister-miracle shuri',
  Heavy: '391-kingpin 556-rhino 386-killer-croc 390-king-shark 325-hercules 547-red-hulk 4-abomination 609-solomon-grundy 230-doomsday ben-first-steps king-shark-dceu absolute-bane',
  Ranged: '141-bullseye 545-red-arrow 591-shocker 320-heat-wave polka-dot-man-dceu 92-bishop 703-war-machine 311-havok 198-dagger 237-electro 463-modok 633-stargirl 105-black-manta 96-black-bolt 680-ultron bloodsport-dceu huntress',
  Brawler: 'batroc lady-shiva 569-rorschach 723-x-23 570-sabretooth 556-rhino 412-lizard 386-killer-croc 390-king-shark 174-cheetah-iii 325-hercules 719-wonder-man 547-red-hulk 4-abomination 413-lobo 609-solomon-grundy 230-doomsday ben-first-steps king-shark-dceu absolute-bane hawkman valkyrie',
};
const v12BossRules = bossRules.map(rule => ({ ...rule, ids: new Set([...rule.ids, ...v12RuleTags[rule.label].split(' ')]) }));
const v12Hackers = ['215-deathlok', '225-doctor-octopus', '463-modok', '445-metallo', '379-kang', '136-brainiac', 'reed-first-steps', 'shuri'];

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

const openingApproaches = [
  ['Guide people through the vault', 'Open a new exit', 'Force open a blocked exit and shield the crowd as it leaves.', [3,0,2,0,1]],
  ['Evacuate ahead of the wave', 'Hold an evacuation corridor', 'Shield the drop zone while civilians cross to cover.', [2,0,3,1,0]],
  ['Carry residents to safety', 'Coordinate the evacuation', 'Find safe exits and guide residents around the collapsing streets.', [0,1,0,3,2]],
  ['Find a route through the wreckage', 'Clear a path', 'Move the wreckage and shield the people it cuts off.', [3,0,2,1,0]],
  ['Find a safe route', 'Brace the escape route', 'Hold up damaged structures while the crowd crosses the square.', [2,0,3,1,0]],
  ['Analyze the broadcasts', 'Intercept a relay', 'Reach a moving relay before it disconnects and hold it against the Doombots.', [1,2,3,0,0]],
  ['Trace the trigger', 'Catch the signal runner', 'Reach the runner before they activate the relay and get clear of the trap.', [2,3,1,0,0]],
  ['Bypass the sealed doors', 'Break an escape route', 'Force a passage through the barriers and shield the civilians as they leave.', [3,0,3,0,0]],
  ['Slip past the guards', 'Force a path to the supply', 'Break through the guard line before the convoy can leave.', [3,1,2,0,0]],
  ['Shield the drop zone', 'Move the landing crew', 'Clear the crew from the impact zone before the incoming debris lands.', [0,3,0,1,2]],
  ['Read Deathstroke’s ambush', 'Get ahead of the ambush', 'Race to the threatened route and shield the people along it.', [1,3,2,0,0]],
  ['Find a way through the vines', 'Clear a protected corridor', 'Push back the vines and protect the people cut off by them.', [3,0,3,0,0]],
];

// Version 10 encounters. Weights are [power, speed, defense, tactics, utility, tech] and sum to 6.
// Phase two is drawn from three options so the same boss plays differently on different days.
const techPhase = ([name, description, scene, weights]) => {
  const [primary, secondary] = weights.map((weight, stat) => [weight, stat]).sort((a, b) => b[0] - a[0]).map(([, stat]) => stat);
  return { name, description, scene, weights, primary, secondary };
};
const techEncounters = [
  { opening: [[0,2,2,0,1,1], [3,0,2,0,1,0]], finale: [2,2,2,0,0,0], middles: [
    ['Hold the outer doors', 'Brace the vault defenses against a sustained assault.', 'device', [2,0,3,1,0,0]],
    ['Reseal the vault locks', 'Repair the jammed locking system before the Black Order reaches the inner vault.', 'device', [1,0,2,0,1,2]],
    ['Catch the vault thief', 'Run down the Black Order agent escaping with the vault codes.', 'rescue', [1,3,0,2,0,0]],
  ] },
  { opening: [[0,2,2,0,2,0], [2,0,3,1,0,0]], finale: [2,0,1,1,1,1], middles: [
    ['Find the gate controls', 'Decode the alien controls and cut power to the portal.', 'device', [1,1,0,2,0,2]],
    ['Chase the Parademon carrier', 'Catch a carrier hauling captives toward the gate.', 'rescue', [2,3,1,0,0,0]],
    ['Contain the fire pits', 'Keep the Apokolips fire pits from spreading through the block.', 'device', [1,0,3,0,2,0]],
  ] },
  { opening: [[0,3,1,1,1,0], [0,1,1,3,1,0]], finale: [2,2,2,0,0,0], middles: [
    ['Brace the shelters', 'Hold the damaged structures up long enough for everyone to escape.', 'device', [2,0,3,1,0,0]],
    ['Restore the warning sirens', 'Repair the damaged alert network so the outer districts evacuate in time.', 'device', [0,0,1,0,2,3]],
    ['Track the rampage', 'Predict where Doomsday will break through next and clear the way.', 'rescue', [1,3,0,2,0,0]],
  ] },
  { opening: [[0,2,1,1,2,0], [3,0,2,1,0,0]], finale: [1,2,1,2,0,0], middles: [
    ['Survive the debris', 'Shield the evacuees and knock heavy debris out of their path.', 'device', [2,1,3,0,0,0]],
    ['Restart the rail line', 'Repair the magnetized tracks so the last trains can carry people out.', 'device', [1,0,2,0,1,2]],
    ['Unmask the Acolyte', 'Find the saboteur hiding among the rescue crews.', 'device', [0,0,0,3,2,1]],
  ] },
  { opening: [[0,2,2,0,2,0], [2,0,3,1,0,0]], finale: [2,2,2,0,0,0], middles: [
    ['Ground the lightning', 'Rig a way to divert the lightning away from the city.', 'device', [0,0,1,2,1,2]],
    ['Intercept the loyalists', 'Stop Black Adam’s followers from cutting off the evacuation.', 'rescue', [1,1,2,2,0,0]],
    ['Trace his power source', 'Work out what is feeding his strength before he returns.', 'device', [0,0,0,3,2,1]],
  ] },
  { opening: [[0,1,1,2,1,1], [1,2,3,0,0,0]], finale: [1,0,1,2,2,0], middles: [
    ['Break the armor line', 'Push through the Doombots while withstanding their barrage.', 'device', [2,1,3,0,0,0]],
    ['Hack a Doombot', 'Turn a damaged Doombot against the rest of its squad.', 'device', [0,1,0,2,0,3]],
    ['Search the embassy', 'Find the real Doom among his decoys before the summit begins.', 'device', [0,0,0,3,2,1]],
  ] },
  { opening: [[0,1,1,2,0,2], [1,3,1,1,0,0]], finale: [0,2,0,2,1,1], middles: [
    ['Shelter the crowd', 'Protect civilians from the hazards as they reach cover.', 'rescue', [0,2,3,0,1,0]],
    ['Defuse the gas canisters', 'Disarm the laughing gas rigged around the funhouse.', 'device', [0,0,1,0,2,3]],
    ['Chase the getaway van', 'Catch the van carrying the detonator before it reaches the bridge.', 'rescue', [1,3,0,2,0,0]],
  ] },
  { opening: [[0,2,0,1,2,1], [3,0,3,0,0,0]], finale: [2,1,2,0,1,0], middles: [
    ['Hold the perimeter', 'Keep the symbiote at bay while the barriers deploy.', 'device', [2,0,3,1,0,0]],
    ['Power the sonic emitters', 'Get the damaged sonic cannons running before Carnage breaks through.', 'device', [1,0,2,0,1,2]],
    ['Survive the ambush', 'Hold together when Carnage strikes from the air vents.', 'rescue', [1,1,2,2,0,0]],
  ] },
  { opening: [[0,3,0,2,1,0], [3,0,3,0,0,0]], finale: [2,2,2,0,0,0], middles: [
    ['Cut off the supply', 'Find and disable the delivery system without triggering its safeguards.', 'device', [1,0,0,2,1,2]],
    ['Find the hidden lab', 'Work out where the Venom is being made from the shipping records.', 'device', [0,0,0,3,2,1]],
    ['Stop the convoy', 'Catch the trucks before they leave the city.', 'rescue', [1,3,0,2,0,0]],
  ] },
  { opening: [[1,1,3,1,0,0], [0,3,1,1,1,0]], finale: [2,2,2,0,0,0], middles: [
    ['Decode the gate', 'Find a workaround and open a route through the alien machinery.', 'device', [0,1,0,2,1,2]],
    ['Jam the targeting array', 'Scramble the machinery that aims the Omega Beams.', 'device', [0,1,0,2,0,3]],
    ['Contain the backlash', 'Hold back the energy surge from a collapsing Boom Tube.', 'device', [1,0,3,0,2,0]],
  ] },
  { opening: [[0,1,1,3,1,0], [1,3,0,0,2,0]], finale: [2,2,0,2,0,0], middles: [
    ['Protect the target', 'Get the target to cover under fire.', 'rescue', [1,2,3,0,0,0]],
    ['Scramble his comms', 'Cut Deathstroke off from his spotters before he resets the trap.', 'device', [0,1,0,2,0,3]],
    ['Spring the counter-ambush', 'Turn his trap around and hold the ground you take.', 'rescue', [1,1,2,2,0,0]],
  ] },
  { opening: [[0,2,1,0,3,0], [3,0,3,0,0,0]], finale: [2,1,2,0,1,0], middles: [
    ['Break the root barrier', 'Tear through the thick roots while shielding the evacuees.', 'device', [3,0,2,0,1,0]],
    ['Restore the climate controls', 'Repair the greenhouse systems that are feeding the growth.', 'device', [0,0,1,0,2,3]],
    ['Contain the spores', 'Seal off the toxic spores before they reach the street.', 'device', [1,0,3,0,2,0]],
  ] },
].map(({ opening, finale, middles }) => ({ opening, finale, middles: middles.map(techPhase) }));

function encounterPhases(boss) {
  const index = bosses.indexOf(boss);
  return [...openings[index], boss];
}

const marvelBosses = marvelEncounters.map(({ id, finale, twist }) => ({
  ...techPhase(finale), boss: id, twist, key: `marvel-${id}`,
}));
const bossCalendar = [...bosses, ...marvelBosses];

function bossCycle(cycle) {
  return bossCalendar.map(boss => ({ boss, seed: hashSeed(`draft:11:cycle:${boss.key}:${cycle}`) }))
    .sort((a, b) => a.seed - b.seed).map(entry => entry.boss);
}

function rotatingBoss(day) {
  const size = bossCalendar.length;
  const offset = Math.floor(Date.parse(day) / 86400000);
  const cycle = Math.floor(offset / size);
  const slot = offset - cycle * size;
  const order = bossCycle(cycle);
  // Only swap the first two entries, leaving the previous cycle's last entry predictable.
  if (order[0].boss === bossCycle(cycle - 1).at(-1).boss) {
    const swap = order.findIndex((entry, index) => index > 0 && index < size - 1 && entry.boss !== order[0].boss);
    [order[0], order[swap]] = [order[swap], order[0]];
  }
  // Darkseid has two encounters. Keep them apart within a cycle as well.
  const duplicate = order.findIndex((entry, index) => index > 0 && entry.boss === order[index - 1].boss);
  if (duplicate !== -1) {
    const moved = duplicate === size - 1 ? duplicate - 1 : duplicate;
    const swap = duplicate === size - 1 ? duplicate - 2 : duplicate + 1;
    [order[moved], order[swap]] = [order[swap], order[moved]];
  }
  return order[slot];
}

export function draftMissions(draft, approach = 0) {
  const missions = [...draft.missions];
  if (draft.approaches) missions[0] = draft.approaches[approach] ?? missions[0];
  if (approach === 1 && draft.alternateFinale) missions[missions.length - 1] = draft.alternateFinale;
  return missions;
}

export function isBossCounter(mission, card) {
  return mission.twist?.kind === 'override' && mission.twist.ids.includes(card.id);
}

const clearPhaseScore = 12;

export function missionOutcome(score) {
  if (score >= clearPhaseScore) return { grade: 'clear', label: 'Mission cleared' };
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

function draftShop(eligible, seed, [cheap, mid, premium] = [5, 5, 5]) {
  const rank = (cards, count) => cards.map(card => ({ card, seed: seed(card.id) })).sort((a, b) => a.seed - b.seed)
    .slice(0, count).map(({ card }) => card);
  return [
    ...rank(eligible.filter(card => card.price <= 3), cheap),
    ...rank(eligible.filter(card => card.price >= 4 && card.price <= 5), mid),
    ...rank(eligible.filter(card => card.price >= 6), premium),
  ].sort((a, b) => a.price - b.price || a.name.localeCompare(b.name, 'en'));
}

// onProgress, if given, receives the share of screening attempts completed so far, from 0 to 1.
export function dailyDraft(day, version = TEAM_VERSION, attemptHint, onProgress) {
  if (isDoomsdayDraft(version)) return buildDoomsdayDraft(version);
  const seed = key => hashSeed(`draft:1:${day}:${key}`);
  const rank = (items, key) => [...items].sort((a, b) => seed(key(a)) - seed(key(b)));
  const modern = isModernDraft(version);
  const hard = isHardDraft(version);
  const poolCards = version === rotatingDraftVersion || version === premiumDraftVersion ? v16Catalog : version === baneDraftVersion ? v15Catalog
    : version === variantDraftVersion ? v14Catalog : version === ALL_GREEN_DRAFT_VERSION ? v13Catalog
    : version === expandedDraftVersion ? v12Catalog : hasTech(version) ? techCatalog : draftRatingMax(version) === 7 ? eliteCatalog
    : hard || version === '4' ? currentCatalog : version === '3' ? expandedCatalog : catalog;
  const boss = usesBossCycle(version) ? rotatingBoss(day) : modern ? rank(bosses, mission => mission.key)[0] : null;
  const eligible = poolCards.filter(card => card.id !== boss?.boss);
  if (version === '6' || draftRatingMax(version) === 7) return screenedDraft(day, version, boss, eligible, attemptHint, onProgress);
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

function buildDoomsdayDraft(version) {
  const approaches = doomsdayOpenings.map(opening => ({ ...techPhase(opening), objective: 'cannon' }));
  const draft = { day: DOOMSDAY_DAY, version, event: 'Doomsday', boss: 'Doctor Doom', approaches };
  if (version !== ORIGINAL_DOOMSDAY_VERSION) {
    const expandedFinale = version !== FOG_DOOMSDAY_VERSION;
    const shopIds = version === DOOMSDAY_VERSION ? currentDoomsdayShop : fogShop;
    const shop = shopIds.map(id => {
      const card = v16Catalog.find(entry => entry.id === id);
      return id === '251-falcon' ? { ...card, name: 'Captain America (Sam Wilson)' } : card;
    });
    if (expandedFinale) shop.sort((a, b) => a.price - b.price);
    // Every lead gets at most 15 fit and every backup gets less than 2 points before the setback.
    const setback = { label: 'Doom was ready', points: 8 };
    const routes = approaches.map(opening => ({ ...opening, setback }));
    const cloud = { ...techPhase(cloudMission), objective: 'cloud', entryOrder: cloudTeam, setback: { ...setback, label: 'Nobody comes back' } };
    const finale = { ...techPhase(doomsdayFinale), boss: '222-doctor-doom', setback: { ...setback, label: 'Doom’s last word' } };
    if (expandedFinale) {
      finale.weights = [3,3,3,3,3,3];
      // Normalize the six equal weights to keep fit out of 15.
      finale.fitDivisor = 6;
    }
    const budget = expandedFinale ? 48 : 32;
    return { ...draft, budget, shop, approaches: routes, missions: [routes[0], cloud, finale] };
  }

  const budget = 14;
  const shop = doomsdayShop.map(id => v16Catalog.find(card => card.id === id));
  const finale = {
    ...techPhase(doomsdayFinale),
    boss: '222-doctor-doom',
    rule: {
      label: 'Direct assault',
      description: 'Doom’s wards punish a direct assault. Tagged picks lose up to 2 points in the finale.',
      ids: new Set(['423-magneto', '481-namor', '659-thor']),
    },
  };
  const missions = [approaches[0], techPhase(doomsdayEvacuation), finale];
  const benchmark = lineupScores(shop, missions, budget, version, approaches);
  return { ...draft, budget, missions, shop, benchmark };
}

// Express normalized ratings in twentieths so tied fits stay exactly tied.
const fitUnits = [0, 20, 40, 60, 76, 86, 93, 100];
const approachFitUnits = [0, 20, 40, 60, 80, 90, 95, 100];
const fitScale = version => version === '9' || hasTech(version) ? approachFitUnits : fitUnits;
export const fitRating = (rating, version) => draftRatingMax(version) === 7 ? fitScale(version)[rating] / 20 : rating;
export const weightedFitDivisor = mission => mission.fitDivisor ?? 2;

function phaseFit(card, mission, version, modern, hard) {
  if (draftRatingMax(version) === 7 && mission.weights) {
    const scale = fitScale(version);
    return mission.weights.reduce((sum, weight, stat) => sum + weight * scale[card.stats[stat]], 0) / (20 * weightedFitDivisor(mission));
  }
  const fit = modern && mission.weights
    ? mission.weights.reduce((sum, weight, stat) => sum + weight * card.stats[stat], 0) / 2
    : 2 * card.stats[mission.primary] + card.stats[mission.secondary];
  return hard ? fit : Math.round(fit);
}

// Version 10 pays the lead its fit directly and each backup an eighth of the prior rate, so cheap
// pairs cannot reach the phase cap for less than one strong lead. Earlier hard drafts use a curve.
function hardShare(fit, rank, version, firstBackupBoost = false) {
  if (hasTech(version)) return Math.round(10 * fit / (firstBackupBoost && rank === 1 ? 4 : 8 ** rank));
  return Math.round(10 * fit * (1 + fit / 15) / 2 / (4 ** rank));
}

export const BOSS_PENALTY_POINTS = 2;
const penaltyForPick = (mission, card) => mission.setback?.points ?? (affectedByBossRule(mission, card) ? BOSS_PENALTY_POINTS : 0);
const afterBossPenalty = (share, penalty) => Math.max(0, share - 10 * penalty);
const overrideBonus = 20;
const reserveBonus = remaining => Math.min(20, remaining * 10);

// Bonuses use tenths of a point. Evaluate finale-only conditions once per cached group.
function finaleBonus(twist, count, cost, mixed, counter) {
  if (!count) return 0;
  switch (twist?.kind) {
    case 'override': return counter ? (twist.points ?? overrideBonus) : 0;
    case 'pair': return count === 2 ? 10 : 0;
    case 'solo': return count === 1 ? 10 : 0;
    case 'mixed': return mixed ? 10 : 0;
    case 'budget': return cost <= 4 ? 15 : 0;
    default: return 0;
  }
}

function lineupScores(shop, missions, budget, version, approaches, alternateFinale, onLineup) {
  const fullBudget = requiresFullBudget(version);
  const requireGreen = usesAllGreenScreen(version);
  const green = 10 * clearPhaseScore;
  const histogram = new Uint32Array(451);
  const values = [...missions, ...approaches.slice(1), ...(alternateFinale ? [alternateFinale] : [])].map(mission => {
    const backupBoost = mission.twist?.kind === 'backup';
    const ranked = shop.map((card, index) => ({
      bit: 1 << index, fit: phaseFit(card, mission, version, true, true), penalty: penaltyForPick(mission, card),
      counter: isBossCounter(mission, card), id: card.id, price: card.price, publisher: card.publisher,
    })).sort((a, b) => b.fit - a.fit || a.id.localeCompare(b.id, 'en'));
    const cache = new Int16Array(1 << shop.length).fill(-1);
    cache[0] = 0;
    return mask => {
      if (cache[mask] >= 0) return cache[mask];
      let score = 0;
      let rank = 0;
      let counter = false;
      let cost = 0;
      let publisher;
      let mixed = false;
      for (const card of ranked) {
        if (mask & card.bit) {
          score += afterBossPenalty(hardShare(card.fit, rank++, version, backupBoost), card.penalty);
          counter ||= card.counter;
          cost += card.price;
          publisher ??= card.publisher;
          mixed ||= publisher !== card.publisher;
        }
      }
      return cache[mask] = Math.min(150, score + finaleBonus(mission.twist, rank, cost, mixed, counter));
    };
  });

  let bestPrimary = 0;
  let bestAlternate = 0;
  let bestCovered = 0;
  // Version 10 keeps one best assignment to reveal after lock-in, and how three-phase lineups scored.
  let bestSeen = -1;
  let bestIsGreen = false;
  let bestAssignment;
  const threePhase = new Uint32Array(451);
  const reserves = missions[2].twist?.kind === 'reserve';
  const balanced = missions[2].twist?.kind === 'balanced';
  // At the $2 minimum, any pair already spends at least $4.
  const cheapSingles = balanced && new Set(shop.flatMap((card, i) => card.price < 4 ? [1 << i] : []));
  const spendsFour = mask => mask && !cheapSingles.has(mask);
  function visit(first, remaining, a, b, c) {
    if (remaining === 0 || (!fullBudget && (a || b || c))) {
      const opening = values[0](a);
      const middle = values[1](b);
      const bonus = reserves && c ? reserveBonus(remaining)
        : balanced && spendsFour(a) && spendsFour(b) && spendsFour(c) ? 15 : 0;
      const finale = Math.min(150, values[2](c) + bonus);
      const primary = opening + middle + finale;
      const alternateOpening = values[3]?.(a) ?? opening;
      const alternateEnding = values[4]?.(c) ?? finale;
      const alternative = alternateOpening + middle + alternateEnding;
      // Count the assignment once even if both approaches achieve the same score.
      const total = Math.max(primary, alternative);
      histogram[total]++;
      onLineup?.(total, a | b | c);
      if (primary > alternative) bestPrimary = Math.max(bestPrimary, primary);
      if (alternative > primary) bestAlternate = Math.max(bestAlternate, alternative);
      if (a && b && c) {
        bestCovered = Math.max(bestCovered, total);
        threePhase[total]++;
      }
      const primaryGreen = requireGreen && primary === total && middle >= green && opening >= green && finale >= green;
      const alternateGreen = requireGreen && alternative === total && middle >= green && alternateOpening >= green && alternateEnding >= green;
      const allGreen = primaryGreen || alternateGreen;
      if (total > bestSeen || (total === bestSeen && allGreen && !bestIsGreen)) {
        const approach = alternative > primary || (alternateGreen && !primaryGreen) ? 1 : 0;
        bestSeen = total;
        bestIsGreen = allGreen;
        bestAssignment = { masks: [a, b, c], approach };
      }
    }
    if (remaining === 0) return;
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
  return { best: best / 10, tiedBest: histogram[best], nearBest,
    ...(requireGreen ? { bestIsGreen } : {}),
    ...(approaches.length ? { approachBests: [bestPrimary / 10, bestAlternate / 10] } : {}),
    ...(hasTech(version) ? {
      coversAllPhases: bestCovered === best,
      bestLineup: { picks: bestAssignment.masks.map(mask => shop.filter((_, index) => mask & (1 << index)).map(card => card.id)), approach: bestAssignment.approach },
      threePhaseScores: [...threePhase.entries()].filter(([, count]) => count).map(([score, count]) => [score / 10, count]),
    } : {}) };
}

// Audit the accepted shop once, using the same legal lineups as screening.
export function auditDraftLineups(draft) {
  const { shop, missions, budget, version, approaches, alternateFinale, benchmark } = draft;
  const best = Math.round(benchmark.best * 10);
  const premiumMask = shop.reduce((mask, card, index) => card.price >= 6 ? mask | (1 << index) : mask, 0);
  let optimal = 0;
  let nearBest = 0;
  let mustPick = (1 << shop.length) - 1;
  let affordable = false;
  let premium = false;
  lineupScores(shop, missions, budget, version, approaches, alternateFinale, (total, mask) => {
    if (total < best - 10) return;
    if (total === best) optimal |= mask;
    nearBest |= mask;
    mustPick &= mask;
    if (mask & premiumMask) premium = true;
    else affordable = true;
  });
  const idsFor = mask => shop.filter((_, index) => mask & (1 << index)).map(card => card.id);
  return { optimal: idsFor(optimal), nearBest: idsFor(nearBest), mustPick: idsFor(mustPick), affordable, premium };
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

// A verified shop for each encounter if the daily candidates miss the screening criteria.
const fallbackAttempts = {
  '6': [1, 0, 0, 0, 0, 0, 3, 2, 0, 0, 0, 0],
  '7': [2, 12, 0, 2, 4, 7, 0, 0, 3, 2, 2, 0],
  '8': [0, 0, 0, 0, 0, 12, 13, 2, 0, 0, 14, 0],
  '9': [2, 4, 22, 4, 3, 15, 9, 7, 16, 2, 154, 0],
};

// Fully screened v13 shops, one per encounter, for dates with zero all-green candidates.
const allGreenFallbackSeeds = {
  'boss-0': '2027-01-15:337',
  'boss-1': '2027-01-06:199',
  'boss-2': '2027-01-03:240',
  'boss-3': '2027-01-02:54',
  'boss-4': '2027-01-12:127',
  'boss-5': '2027-01-07:204',
  'boss-6': '2027-01-16:236',
  'boss-7': '2027-01-04:43',
  'boss-8': '2027-01-05:49',
  'boss-9': '2027-01-01:468',
  'boss-10': '2027-01-14:546',
  'boss-11': '2027-01-09:37',
  'marvel-299-green-goblin': '2027-01-08:521',
  'marvel-391-kingpin': '2027-01-11:104',
  'marvel-414-loki': '2027-01-13:121',
  'marvel-680-ultron': '2027-01-10:5',
};

// Recheck the backup shops whenever a version changes a price or rating.
const variantFallbackSeeds = {
  'boss-0': '2027-01-31:260',
  'boss-1': '2027-03-26:417',
  'boss-2': '2027-01-03:542',
  'boss-3': '2027-01-02:190',
  'boss-4': '2027-01-12:151',
  'boss-5': '2027-01-07:204',
  'boss-6': '2027-01-16:236',
  'boss-7': '2027-01-04:43',
  'boss-8': '2027-01-05:16',
  'boss-9': '2027-01-17:200',
  'boss-10': '2027-01-14:546',
  'boss-11': '2027-01-09:37',
  'marvel-299-green-goblin': '2027-01-08:120',
  'marvel-391-kingpin': '2027-01-11:104',
  'marvel-414-loki': '2027-01-13:65',
  'marvel-680-ultron': '2027-01-10:45',
};
const premiumFallbackSeeds = { ...variantFallbackSeeds, 'boss-7': '2027-01-04:169' };

function techMissions(index, middle, rule = bossRules[index]) {
  const boss = bosses[index];
  const plan = techEncounters[index];
  const [opening] = openings[index];
  const [primaryName, alternateName, description] = openingApproaches[index];
  const first = { ...opening, weights: plan.opening[0] };
  const missions = [first, plan.middles[middle], { ...boss, weights: plan.finale, rule }];
  const approaches = [
    { ...first, name: primaryName },
    { ...first, name: alternateName, description, weights: plan.opening[1] },
  ];
  return { missions, approaches };
}

const counterTags = {
  Telepath: '432-martian-manhunter 455-miss-martian 527-professor-x 517-phoenix 529-psylocke 241-emma-frost 145-cable 463-modok'.split(' '),
  Detective: '70-batman batman-reeves absolute-batman 63-batgirl 491-nightwing 549-red-robin 361-jessica-jones 535-question 240-elongated-man detective-chimp 569-rorschach 73-batwoman-v 564-robin-v 565-robin-vi'.split(' '),
  Sonic: '97-black-canary absolute-black-canary 96-black-bolt 692-vibe 591-shocker'.split(' '),
};
for (const rule of v12BossRules) {
  counterTags[rule.label] ??= v16Catalog.filter(card => affectedByBossRule({ rule }, card)).map(card => card.id);
}

function rotatingEncounter(day, boss, base, alternateFinale) {
  const cycle = Math.floor(Date.parse(day) / (86400000 * bossCalendar.length));
  const variants = encounterVariants[boss.key];
  const opening = (cycle + hashSeed(boss.key)) % 3;
  const secondRule = (cycle + hashSeed('rule:' + boss.key)) % 2 === 1;
  const { missions, approaches } = base;
  if (opening) {
    const [title, first, second] = variants.openings[opening - 1];
    base.approaches = [techPhase(first), techPhase(second)];
    missions[0] = { ...base.approaches[0], name: title };
  }
  if (secondRule) {
    const finale = { ...missions[2] };
    missions[2] = finale;
    // Magneto's magnetic field is the one double-sided matchup.
    if (boss.boss !== '423-magneto') delete finale.rule;
    if (variants.counter) {
      const [tag, label, flavor] = variants.counter;
      finale.twist = { kind: 'override', tag, label, ids: counterTags[tag], points: 10,
        description: finale.rule ? 'Metal picks lose up to 2 each. A Telepath breaks his focus for +1 team point, once.'
          : `${flavor} ${tag} earns +1 team point in the finale, once.` };
    } else {
      finale.twist = variants.twist;
    }
    if (alternateFinale) {
      // Loki's original route hints describe only the Shifting Illusions rule.
      if (!opening) base.approaches = approaches.map(route => ({ ...route, description: route.description.split('. ')[0] + '.' }));
      alternateFinale = undefined;
    }
  } else if (alternateFinale && opening) {
    missions[2] = { ...missions[2], twist: { ...missions[2].twist,
      description: 'The first opening favors Tactics and Utility in the finale. The second favors Power and Defense.' } };
    alternateFinale = { ...alternateFinale, twist: missions[2].twist };
  }
  return { ...base, alternateFinale };
}

function screenedDraft(day, version, boss, eligible, attemptHint, onProgress) {
  const index = bosses.indexOf(boss);
  const tech = hasTech(version);
  const expanded = usesExpandedRoster(version);
  const requireGreen = usesAllGreenScreen(version);
  const rule = (expanded ? v12BossRules : bossRules)[index];
  const twist = boss.twist?.kind === 'override' && expanded
    ? { ...boss.twist, ids: [...boss.twist.ids, ...v12Hackers] } : boss.twist;
  const finale = { ...boss, rule, ...(twist ? { twist } : {}) };
  const [primaryName, alternateName, description, weights] = openingApproaches[index] ?? [];
  const original = [...(openings[index] ?? []), finale];
  const newEncounter = marvelEncounters[marvelBosses.indexOf(boss)];
  const newOpenings = newEncounter?.openings.map(techPhase);
  const newMiddles = newEncounter?.middles.map(techPhase);
  const alternateFinale = newEncounter?.alternateFinale && {
    ...boss, ...techPhase(newEncounter.alternateFinale),
  };
  const rotating = version === rotatingDraftVersion;
  // The opening and rule belong to the calendar. Only the middle and shop vary by attempt.
  const plans = rotating ? Array.from({ length: 5 }, (_, middle) => {
    const base = newEncounter
      ? { missions: [newOpenings[0], newMiddles[middle], finale], approaches: newOpenings }
      : techMissions(index, middle, rule);
    if (middle >= 3) base.missions[1] = techPhase(encounterVariants[boss.key].middles[middle - 3]);
    return rotatingEncounter(day, boss, base, alternateFinale);
  }) : null;
  const candidate = (key, backup = false) => {
    const seedVersion = requireGreen ? ALL_GREEN_DRAFT_VERSION : version;
    const seed = value => hashSeed(`draft:${seedVersion}:${key}:${value}`);
    const vary = rotating && !backup;
    const middle = seed('middle') % (vary ? 5 : 3);
    const base = vary ? plans[middle] : newEncounter ? {
      missions: [newOpenings[0], newMiddles[middle], expanded && twist !== boss.twist ? finale : boss], approaches: newOpenings,
    } : tech ? techMissions(index, middle, rule) : {
      missions: original,
      approaches: version === '9' ? [
        { ...original[0], name: primaryName },
        { ...original[0], name: alternateName, description, weights },
      ] : [],
    };
    const { missions, approaches } = base;
    const ending = vary ? base.alternateFinale : alternateFinale;
    const activeBoss = missions[2];
    const shop = draftShop(eligible, seed, tech ? [8, 6, 4] : undefined);
    if (activeBoss.rule && shop.filter(card => affectedByBossRule(activeBoss, card)).length < (activeBoss.twist ? 1 : 2)) return null;
    if (activeBoss.twist?.kind === 'override' && !shop.some(card => isBossCounter(activeBoss, card))) return null;
    const budget = hardDraftBudget(shop, seed('budget'));
    // Intersect lineups by score so we can spot shops dominated by a single card.
    const common = vary ? new Int32Array(451).fill(-1) : null;
    const track = common ? (score, mask) => { common[score] &= mask; } : undefined;
    const benchmark = lineupScores(shop, missions, budget, version, approaches, ending, track);
    if (requireGreen && !benchmark.bestIsGreen) return null;
    const best = Math.round(benchmark.best * 10);
    // Prefer a substitute within 1.3 points for every pick. Green always takes priority.
    const required = common?.subarray(best - 13, best + 1).reduce((mask, group) => mask & group, -1);
    const gap = approaches.length ? Math.round((benchmark.best - Math.min(...benchmark.approachBests)) * 10) : 0;
    // Tenths of a point by which the shop misses each screening rule. Zero means it passes.
    const shortfall = 10 * Math.max(0, benchmark.tiedBest - 3) + Math.max(0, benchmark.nearBest - 10)
      + (approaches.length ? Math.max(0, (tech ? 380 : 335) - Math.round(benchmark.best * 10)) + Math.max(0, gap - 15) : 0)
      + (tech && !benchmark.coversAllPhases ? 1000 : 0)
      + (required ? 1 : 0);
    const draft = { day, version, budget, missions, boss: heroes.get(boss.boss).name, shop, benchmark,
      ...(approaches.length ? { approaches } : {}), ...(ending ? { alternateFinale: ending } : {}) };
    return { draft, shortfall };
  };
  const attempts = requireGreen ? 576 : tech ? 288 : version === '9' ? 144 : 16;
  // Version 10 records which attempt it used, so a browser can rebuild the day from that attempt alone.
  const recorded = (result, attempt) => ({ ...result.draft, attempt, ...(result.shortfall ? { screened: false } : {}) });
  const greenFallback = () => {
    const seeds = rotating || version === premiumDraftVersion ? premiumFallbackSeeds
      : version === ALL_GREEN_DRAFT_VERSION ? allGreenFallbackSeeds : variantFallbackSeeds;
    const result = candidate(seeds[boss.key], true);
    if (!result || result.shortfall) throw new Error(`Invalid all-green fallback shop for ${boss.key}`);
    return recorded(result, attempts);
  };
  if (requireGreen && attemptHint === attempts) return greenFallback();
  if (tech && Number.isInteger(attemptHint) && attemptHint >= 0 && attemptHint < attempts) {
    const result = candidate(`${day}:${attemptHint}`);
    if (result) return recorded(result, attemptHint);
  }
  let closest = null;
  for (let attempt = 0; attempt < attempts; attempt++) {
    onProgress?.(attempt / attempts);
    const result = candidate(`${day}:${attempt}`);
    if (!result) continue;
    if (!result.shortfall) return tech ? recorded(result, attempt) : result.draft;
    if (!closest || result.shortfall < closest.result.shortfall) closest = { result, attempt };
  }
  // Version 10 keeps the closest shop it tried, so a hard day still gets its own shop.
  if (tech && closest) return recorded(closest.result, closest.attempt);
  if (requireGreen) return greenFallback();
  const fallback = candidate(`fallback:${index}:${fallbackAttempts[version][index]}`);
  if (!fallback || fallback.shortfall) throw new Error(`Invalid fallback shop for ${boss.key}`);
  return fallback.draft;
}

export function scoreTeam(draft, picks, approach = 0) {
  if (!Number.isInteger(approach) || approach < 0 || approach >= (draft.approaches?.length ?? 1)) return null;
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
  if (spent > draft.budget || (requiresFullBudget(draft.version) && spent !== draft.budget)) return null;
  const scale = hard ? 10 : 1;
  const cards = new Map(team.map(card => [card.id, card]));
  const phases = draftMissions(draft, approach).map((mission, index) => {
    const fits = assignments[index].map(id => {
      const card = cards.get(id);
      return { card, fit: phaseFit(card, mission, draft.version, modern, hard) };
    }).sort((a, b) => b.fit - a.fit || a.card.id.localeCompare(b.card.id, 'en'));
    let score = 0;
    const contributions = fits.map(({ card, fit }, rank) => {
      const boosted = mission.twist?.kind === 'backup' && rank === 1;
      const baseShare = hard ? hardShare(fit, rank, draft.version, boosted) : Math.ceil(fit / (2 ** rank));
      const share = afterBossPenalty(baseShare, penaltyForPick(mission, card));
      const points = modern ? Math.min(15 * scale - score, share) : fit;
      score += points;
      const penalty = (baseShare - share) / scale;
      const capReduction = (share - points) / scale;
      const backupBonus = boosted ? Math.max(0, points - hardShare(fit, rank, draft.version)) / scale : 0;
      return { card, fit, points: points / scale, ...(penalty ? { penalty } : {}),
        ...(capReduction > 0 ? { capReduction } : {}), ...(backupBonus ? { backupBonus } : {}) };
    });
    let availableBonus = 0;
    if (mission.twist && fits.length) {
      const cost = group => group.reduce((sum, id) => sum + cards.get(id).price, 0);
      if (mission.twist.kind === 'reserve') availableBonus = reserveBonus(draft.budget - spent);
      else if (mission.twist.kind === 'balanced') availableBonus = assignments.every(group => cost(group) >= 4) ? 15 : 0;
      else {
        const mixed = fits.some(({ card }) => card.publisher !== fits[0].card.publisher);
        const counter = fits.some(({ card }) => isBossCounter(mission, card));
        availableBonus = finaleBonus(mission.twist, fits.length, cost(assignments[index]), mixed, counter);
      }
    }
    const bonus = Math.min(15 * scale - score, availableBonus);
    return { contributions, score: (score + bonus) / scale, ...(bonus > 0 ? { bossBonus: bonus / scale } : {}) };
  });
  const scores = phases.map(phase => phase.score);
  const total = scores.reduce((sum, score) => sum + Math.round(score * scale), 0) / scale;
  return { team, spent, phases, scores, total };
}

const SHOP_LETTERS = 'abcdefghijklmnopqrstuvwxyz';

// Version 10 links name shop positions instead of characters, so a shared URL does not spoil the picks.
export function encodeLineup(draft, picks) {
  if (hasTech(draft.version)) {
    return picks.map(ids => ids.map(id => SHOP_LETTERS[draft.shop.findIndex(card => card.id === id)]).join('')).join('-');
  }
  return isModernDraft(draft.version) ? picks.map(ids => ids.join(',')).join(';') : picks.join(',');
}

// The day and version a challenge link points to, checked for format only.
export function challengeTarget(params) {
  const day = params.get('day');
  const version = params.get('v');
  if (!['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', expandedDraftVersion].includes(version) && !usesAllGreenScreen(version) && !isDoomsdayDraft(version)) return null;
  if (isDoomsdayDraft(version) && day !== DOOMSDAY_DAY) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day ?? '')) return null;
  const date = new Date(`${day}T00:00:00Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== day) return null;
  return { day, version };
}

// Pass the linked day's draft when it is already built to skip generating it again.
export function readChallenge(params, built) {
  const target = challengeTarget(params);
  if (!target) return null;
  const { day, version } = target;
  let lineup = params.get('team') ?? '';
  if (lineup.length > 512) return null;
  let approach = params.get('approach');
  // A leading dot marks an encoded lineup with its approach in the last byte.
  if (lineup.startsWith('.')) {
    const payload = lineup.slice(1);
    if (approach !== null || !/^[A-Za-z0-9_-]+$/.test(payload)) return null;
    try { lineup = atob(payload.replaceAll('-', '+').replaceAll('_', '/')); }
    catch { return null; }
    approach = lineup.slice(-1);
    lineup = lineup.slice(0, -1);
  }
  if (approach !== null && approach !== '0' && approach !== '1') return null;
  if (hasTech(version) && !/^[a-z]*-[a-z]*-[a-z]*$/.test(lineup)) return null;
  const draft = built?.day === day && built.version === version ? built : dailyDraft(day, version);
  const ids = hasTech(version) ? lineup.split('-').map(phase => [...phase].map(letter => draft.shop[SHOP_LETTERS.indexOf(letter)]?.id))
    : isModernDraft(version) ? lineup.split(';').map(phase => phase ? phase.split(',') : []) : lineup.split(',');
  return scoreTeam(draft, ids, Number(approach))
    ? { day, ids, version, ...(approach === '1' ? { approach: 1 } : {}) } : null;
}

const OUTCOME_SQUARES = { clear: '🟩', partial: '🟨', failed: '🟥' };

// Spoiler-free results include the score, rank, phase outcomes, and a replay link.
export function draftShareText(draft, result, picks, approach, pageUrl) {
  const url = new URL(pageUrl);
  const payload = btoa(encodeLineup(draft, picks) + (approach ?? 0))
    .replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
  url.search = new URLSearchParams({ day: draft.day, v: draft.version, team: `.${payload}` }).toString();
  const best = draft.benchmark?.best;
  const score = `${result.total}/${best ?? 45}${best == null ? '' : draft.event ? ' challenge best' : ' daily best'}`;
  const top = lineupRankLabel(draft, result.total);
  const rank = top == null ? '' : ` · ${top} of three-phase lineups`;
  const squares = result.scores.map(score => OUTCOME_SQUARES[missionOutcome(score).grade]).join('');
  return `OUTSCALE\n${draft.event ?? draft.day} · ${score}${rank}\n${squares}\n${url.href}`;
}
