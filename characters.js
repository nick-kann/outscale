import { EXPANDED_ROSTER } from './roster-expansion.js';
import { RESEARCH_ROSTER } from './roster-research.js';
import { SPECIAL_CHARACTERS } from './roster-variants.js';
import { MULTIVERSE_ROSTER } from './roster-multiverse.js';

// This roster is versioned with the daily seed. Changing ranks changes the puzzle.
// These are deliberately simplified, editorial game tiers, not canonical rankings.
export const ROSTER_VERSION = '4';

export const TIERS = Object.freeze({
  1: { name: 'Street level', description: 'Elite human skill, training, and conventional weapons.' },
  2: { name: 'Enhanced', description: 'Superhuman abilities or equipment beyond an ordinary human.' },
  3: { name: 'Heavy hitter', description: 'Major destructive force, advanced armor, or powerful elemental abilities.' },
  4: { name: 'Titan', description: 'Immense strength and durability on a world-threatening scale.' },
  5: { name: 'Cosmic', description: 'Cosmic energy or abilities that reach beyond a single world.' },
  6: { name: 'Reality warper', description: 'Power that can rewrite reality itself.' },
});

// [image slug, name, publisher, identity, game tier, version, reveal note]
const roster = [
  ['70-batman', 'Batman', 'DC', 'Bruce Wayne', 1, 'Standard suit · no prep time', 'An extraordinary detective and martial artist, relying on training and his standard utility belt.'],
  ['63-batgirl', 'Batgirl', 'DC', 'Barbara Gordon', 1, 'Standard equipment', 'Elite martial arts, acrobatics, and detective work put her among Gotham’s best human fighters.'],
  ['107-black-widow', 'Black Widow', 'Marvel', 'Natasha Romanoff', 1, 'Standard equipment', 'A master spy and close-combat expert with conventional weapons and signature electric stingers.'],
  ['201-daredevil', 'Daredevil', 'Marvel', 'Matt Murdock', 1, 'Standard equipment', 'Radar senses and exceptional martial arts make him a formidable street-level defender.'],
  ['313-hawkeye', 'Hawkeye', 'Marvel', 'Clint Barton', 1, 'Standard trick arrows', 'Incredible aim and trick arrows make him dangerous, but his physical limits remain human.'],
  ['298-green-arrow', 'Green Arrow', 'DC', 'Oliver Queen', 1, 'Standard trick arrows', 'Expert archery, tactical skill, and a quiver of trick arrows define his street-level arsenal.'],
  ['491-nightwing', 'Nightwing', 'DC', 'Dick Grayson', 1, 'Standard equipment', 'An elite acrobat and martial artist whose greatest weapons are skill and ingenuity.'],
  ['530-punisher', 'Punisher', 'Marvel', 'Frank Castle', 1, 'Standard equipment', 'Military training and conventional firepower make him lethal without superhuman strength.'],
  ['165-catwoman', 'Catwoman', 'DC', 'Selina Kyle', 1, 'Standard equipment', 'Exceptional agility and stealth make her an elite human thief and fighter.'],
  ['309-harley-quinn', 'Harley Quinn', 'DC', 'Harleen Quinzel', 1, 'Standard equipment', 'An unpredictable acrobat and brawler, using conventional weapons rather than large-scale powers.'],
  ['149-captain-america', 'Captain America', 'Marvel', 'Steve Rogers', 2, 'Super-soldier · vibranium shield', 'The super-soldier serum and vibranium shield put his strength, stamina, and defense beyond ordinary humans.'],
  ['106-black-panther', 'Black Panther', 'Marvel', 'T’Challa', 2, 'Heart-shaped herb · standard suit', 'Enhanced senses and physical abilities combine with a vibranium suit and Wakandan technology.'],
  ['213-deadpool', 'Deadpool', 'Marvel', 'Wade Wilson', 2, 'Standard equipment', 'His extreme healing factor and enhanced endurance give him staying power far beyond a normal fighter.'],
  ['717-wolverine', 'Wolverine', 'Marvel', 'Logan', 2, 'Adamantium skeleton', 'Adamantium claws, heightened senses, and a powerful healing factor make him an enhanced close-range threat.'],
  ['620-spider-man', 'Spider-Man', 'Marvel', 'Peter Parker', 2, 'Classic suit · no symbiote', 'Superhuman strength, spider-sense, agility, and webbing elevate him well above human street fighters.'],
  ['216-deathstroke', 'Deathstroke', 'DC', 'Slade Wilson', 2, 'Standard equipment', 'Enhanced reflexes, strength, and healing combine with elite military training.'],
  ['60-bane', 'Bane', 'DC', 'Bane', 2, 'Venom-enhanced', 'Venom amplifies his physical strength and endurance beyond his already impressive human baseline.'],
  ['687-venom', 'Venom', 'Marvel', 'Eddie Brock', 2, 'Standard symbiote · no cosmic upgrades', 'The symbiote grants superhuman strength, resilience, and shape-shifting weaponry.'],
  ['346-iron-man', 'Iron Man', 'Marvel', 'Tony Stark', 3, 'Standard armor · no specialty suits', 'Powered armor provides flight, heavy weaponry, repulsors, and major defensive capability.'],
  ['638-storm', 'Storm', 'Marvel', 'Ororo Munroe', 3, 'Standard powers', 'Large-scale weather manipulation lets her command lightning, winds, and the atmosphere.'],
  ['194-cyborg', 'Cyborg', 'DC', 'Victor Stone', 3, 'Standard cybernetics', 'Advanced cybernetic weaponry, heavy armor, and energy projection give him formidable firepower.'],
  ['38-aquaman', 'Aquaman', 'DC', 'Arthur Curry', 3, 'Standard powers · trident', 'Atlantean strength and durability, his trident, and command of marine life make him a major powerhouse.'],
  ['423-magneto', 'Magneto', 'Marvel', 'Erik Lehnsherr', 3, 'Standard powers', 'Control over magnetic fields grants devastating large-scale offense and powerful protective fields.'],
  ['697-vision', 'Vision', 'Marvel', 'Vision', 3, 'Standard synthezoid body', 'Density manipulation, phasing, flight, and energy beams make him a versatile heavy hitter.'],
  ['644-superman', 'Superman', 'DC', 'Clark Kent', 4, 'Standard yellow-sun powers', 'Kryptonian strength, speed, durability, and heat vision put him among Earth’s greatest powerhouses.'],
  ['643-supergirl', 'Supergirl', 'DC', 'Kara Zor-El', 4, 'Standard yellow-sun powers', 'A yellow sun fuels her Kryptonian strength, speed, flight, and formidable resilience.'],
  ['720-wonder-woman', 'Wonder Woman', 'DC', 'Diana Prince', 4, 'Standard divine equipment', 'Divine strength, extraordinary speed, and magical equipment put her in the titan class.'],
  ['332-hulk', 'Hulk', 'Marvel', 'Bruce Banner', 4, 'Savage Hulk · no special transformations', 'Gamma-powered strength and regeneration make him an immense physical force.'],
  ['659-thor', 'Thor', 'Marvel', 'Thor Odinson', 4, 'Mjolnir · no Odinforce', 'Asgardian strength, control over storms, and Mjolnir give him immense destructive power.'],
  ['95-black-adam', 'Black Adam', 'DC', 'Teth-Adam', 4, 'Standard magical powers', 'Magical lightning and god-granted strength, speed, and durability make him a titan-class threat.'],
  ['230-doomsday', 'Doomsday', 'DC', 'Doomsday', 4, 'Standard incarnation', 'Immense strength, regeneration, and adaptive resilience make him a match for Kryptonian powerhouses.'],
  ['432-martian-manhunter', 'Martian Manhunter', 'DC', 'J’onn J’onzz', 4, 'Standard powers', 'Superhuman strength, telepathy, shape-shifting, and intangibility form an extraordinary power set.'],
  ['598-silver-surfer', 'Silver Surfer', 'Marvel', 'Norrin Radd', 5, 'Power Cosmic', 'The Power Cosmic enables vast energy manipulation, matter manipulation, and interstellar travel.'],
  ['655-thanos', 'Thanos', 'Marvel', 'Thanos', 5, 'Base form · no Infinity Stones', 'Titan physiology, cosmic energy, and formidable durability make him a cosmic threat even without the Stones.'],
  ['204-darkseid', 'Darkseid', 'DC', 'Uxas', 5, 'Standard avatar · no Anti-Life Equation', 'New God power and the Omega Effect place his standard avatar in the cosmic tier.'],
  ['226-doctor-strange', 'Doctor Strange', 'Marvel', 'Stephen Strange', 5, 'Standard sorcery · no borrowed omnipotence', 'Dimensional magic, mystical defenses, and powerful spells operate far beyond physical strength.'],
  ['730-zatanna', 'Zatanna', 'DC', 'Zatanna Zatara', 5, 'Standard spellcasting', 'Powerful spoken magic can manipulate matter, energy, and dimensions on a cosmic scale.'],
  ['542-raven', 'Raven', 'DC', 'Rachel Roth', 5, 'Controlled powers · no Unkindness form', 'Her demonic heritage, soul-self, and dimensional magic provide extraordinary mystical reach.'],
  ['579-scarlet-witch', 'Scarlet Witch', 'Marvel', 'Wanda Maximoff', 6, 'Reality-warping chaos magic', 'At this stated power level, chaos magic can reshape reality rather than merely overpower an opponent.'],
  ['517-phoenix', 'Phoenix', 'Marvel', 'Jean Grey', 6, 'Phoenix Force host', 'Bonded with the Phoenix Force, Jean commands cosmic life energy and reality-altering power.'],
];

const toCharacter = ([slug, name, publisher, identity, tier, version, note]) => Object.freeze({
  id: slug, name, publisher, identity, tier, version, note,
  image: `https://cdn.jsdelivr.net/gh/akabab/superhero-api@0.3.0/api/images/lg/${slug}.jpg`,
});

// Preserve the original puzzle pool for existing saved answers and historical stats.
export const LEGACY_CHARACTERS = Object.freeze(roster.map(toCharacter));
export const PREVIOUS_CHARACTERS = Object.freeze([...LEGACY_CHARACTERS, ...EXPANDED_ROSTER.map(toCharacter)]);
export const V3_CHARACTERS = Object.freeze([...PREVIOUS_CHARACTERS, ...RESEARCH_ROSTER.map(toCharacter), ...SPECIAL_CHARACTERS]);

export const CHARACTERS = Object.freeze([...V3_CHARACTERS, ...MULTIVERSE_ROSTER]);
