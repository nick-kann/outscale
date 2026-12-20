import { v16Catalog } from '../team-draft/team.js';

const power = 0, speed = 1, defense = 2, tactics = 3, utility = 4, tech = 5;

// Pack numbers are one-based. Bonuses are evaluated on printed ratings.
export const abilities = {
  'Heavy Hitter': {
    text: '+2 Power.',
    bonus: ({stat}) => stat === power ? 2 : 0,
  },
  'Burst Speed': {
    text: '+2 Speed on your first fight, +1 on your second.',
    bonus: ({stat, used}) => stat === speed ? 2 - used : 0,
  },
  Armor: {
    text: '+2 Defense.',
    bonus: ({stat}) => stat === defense ? 2 : 0,
  },
  Strategist: {
    text: '+3 Tactics when your partner fights for the first time.',
    bonus: ({stat, partnerUses}) => stat === tactics && partnerUses === 0 ? 3 : 0,
  },
  'Wild Card': {
    text: '+3 Utility.',
    bonus: ({stat}) => stat === utility ? 3 : 0,
  },
  Overclock: {
    text: '+4 Tech on your first fight.',
    bonus: ({stat, used}) => stat === tech && used === 0 ? 4 : 0,
  },
  Leadership: {
    text: '+1 Defense and +1 Tactics.',
    bonus: ({stat}) => stat === defense || stat === tactics ? 1 : 0,
  },
  Adaptation: {
    text: '+1 to each stat rated 3 or lower.',
    bonus: ({rating}) => rating <= 3 ? 1 : 0,
  },
  Mastery: {
    text: '+1 to each stat rated 5 or higher.',
    bonus: ({rating}) => rating >= 5 ? 1 : 0,
  },
  'Quick Start': {
    text: '+1 to all stats on your first fight.',
    bonus: ({used}) => used === 0 ? 1 : 0,
  },
  'Prep Time': {
    text: '+1 to all stats if you sat out the last fight.',
    lastPack: 5,
    bonus: ({rested}) => rested ? 1 : 0,
  },
  Momentum: {
    text: '+1 to all stats if you fought last time.',
    lastPack: 5,
    bonus: ({consecutive}) => consecutive ? 1 : 0,
  },
  Rage: {
    text: '+3 Power on your second fight.',
    lastPack: 5,
    bonus: ({stat, used}) => stat === power && used === 1 ? 3 : 0,
  },
  Regeneration: {
    text: 'Can fight three times.',
    lastPack: 4,
    stamina: 3,
  },
  'Fourth Wall': {
    text: 'Open the next pack early and use its recruit right away.',
    firstPack: 3,
    lastPack: 4,
    early: true,
  },
};

const assignments = {
  'Heavy Hitter': [
    '632-starfire','659-thor','204-darkseid','333-human-torch','103-black-lightning',
    '311-havok','96-black-bolt','325-hercules','79-beta-ray-bill','mighty-thor-jane',
    '524-power-girl','150-captain-atom','95-black-adam','absolute-superman',
    '320-heat-wave','591-shocker','259-firestar','237-electro','ben-first-steps',
    '658-thing','643-supergirl','157-captain-marvel','156-captain-marvel',
  ],
  'Burst Speed': [
    '265-flash-ii','536-quicksilver','384-kid-flash','266-flash-iii','528-professor-zoom',
    'absolute-flash','174-cheetah-iii','dinah-soar','595-silk','619-spider-gwen',
    '496-nova','598-silver-surfer','shalla-bal-first-steps',
  ],
  Armor: [
    '416-luke-cage','185-colossus','robotman','big-bertha','344-invisible-woman',
    '635-steel','703-war-machine','202-darkhawk','81-big-barda','445-metallo',
    'sue-first-steps','superman-dcu','697-vision','360-jessica-cruz','719-wonder-man',
  ],
  Strategist: [
    '298-green-arrow','313-hawkeye','514-penguin','216-deathstroke','564-robin-v',
    '535-question','314-hawkeye-ii','489-nick-fury','391-kingpin','550-red-skull',
    'black-mask','detective-chimp','538-ras-al-ghul','379-kang','655-thanos','136-brainiac',
    '241-emma-frost','222-doctor-doom','678-two-face',
  ],
  'Wild Card': [
    '370-joker','522-poison-ivy','367-john-constantine','730-zatanna','542-raven',
    '306-hal-jordan','76-beast-boy','520-plastic-man','squirrel-girl','doorman',
    '309-harley-quinn','579-scarlet-witch','227-domino','692-vibe','ambush-bug',
    'polka-dot-man-dceu','ratcatcher-2-dceu','180-cloak','198-dagger','211-dazzler',
    '212-deadman','397-kyle-rayner','414-loki','242-enchantress','crazy-jane-tv',
  ],
  Overclock: [
    '63-batgirl','194-cyborg','346-iron-man','126-blue-beetle-iii','566-rocket-raccoon',
    '457-mister-freeze','634-static','299-green-goblin','moon-girl','booster-gold',
    '53-atom-ii','31-ant-man-ii','75-beast','701-vulture','142-bumblebee','215-deathlok',
    '225-doctor-octopus','463-modok','69-batman','105-black-manta','680-ultron','shuri',
  ],
  Leadership: [
    '149-captain-america','106-black-panther','638-storm','38-aquaman','644-superman',
    '720-wonder-woman','196-cyclops','601-sinestro','491-nightwing','251-falcon',
    '630-star-lord','527-professor-x','557-rick-flag','145-cable','278-general-zod',
    '637-steppenwolf','john-stewart','valkyrie','hawkman',
  ],
  Adaptation: [
    '572-sandman','480-mystique','653-taskmaster','567-rogue','551-red-tornado',
    '432-martian-manhunter','645-swamp-thing','flatman','240-elongated-man','28-animal-man',
    '699-vixen','ms-marvel-kamala','586-shadowcat','261-firestorm','478-multiple-man',
    '339-iceman','92-bishop','487-nebula','455-miss-martian','clayface','35-apocalypse',
    '230-doomsday','elasti-woman-tv','705-warlock','mister-miracle',
  ],
  Mastery: [
    '423-magneto','226-doctor-strange','253-faora','absolute-wonder-woman','shang-chi-mcu',
    '517-phoenix','280-ghost-rider','224-doctor-fate','141-bullseye','lady-shiva',
    '529-psylocke','431-mantis','594-sif','321-hela','583-sentry','430-mandarin',
    '413-lobo','246-etrigan','mister-terrific-dcu',
  ],
  'Quick Start': [
    '201-daredevil','165-catwoman','214-deadshot','620-spider-man','490-nightcrawler',
    '107-black-widow','112-blade','546-red-hood','274-gambit','708-wasp','238-elektra',
    '99-black-cat','peacemaker-dceu','714-winter-soldier','miles-morales','275-gamora',
    '462-mockingbird','323-hellcat','372-jubilee','batroc','grasshopper','68-batgirl-vi',
    '565-robin-vi','545-red-arrow','521-plastique','623-spider-woman','115-blink',
    '387-killer-frost','catwoman-reeves','bloodsport-dceu','negative-man-tv',
    'absolute-catwoman','huntress',
  ],
  'Prep Time': [
    '70-batman','152-captain-cold','405-lex-luthor','absolute-batman','530-punisher',
    '549-red-robin','456-mister-fantastic','395-kraven-the-hunter','73-batwoman-v',
    '569-rorschach','558-riddler','576-scarecrow','batman-reeves','riddler-reeves',
    'reed-first-steps',
  ],
  Momentum: [
    '444-mera','345-iron-fist','374-juggernaut','97-black-canary','315-hawkgirl',
    'frog-man','556-rhino','633-stargirl','718-wonder-girl','58-azrael','641-superboy',
    '305-guy-gardner','johnny-first-steps','absolute-black-canary',
  ],
  Rage: [
    '60-bane','687-venom','332-hulk','470-moon-knight','361-jessica-jones',
    '234-drax-the-destroyer','481-namor','386-killer-croc','390-king-shark','547-red-hulk',
    '4-abomination','93-bizarro','king-shark-dceu','absolute-bane',
  ],
  Regeneration: [
    '717-wolverine','303-groot','mister-immortal','723-x-23','570-sabretooth',
    '412-lizard','609-solomon-grundy',
  ],
  'Fourth Wall': ['213-deadpool','589-she-hulk'],
};

const byId = new Map();
for (const [ability, ids] of Object.entries(assignments)) {
  for (const id of ids) {
    if (byId.has(id)) throw Error('Duplicate passive for ' + id);
    byId.set(id, ability);
  }
}

export const heroes = v16Catalog.map(card => {
  const ability = byId.get(card.id);
  if (!abilities[ability]) throw Error('Missing passive for ' + card.id);
  const { text, stamina = 2 } = abilities[ability];
  return { ...card, ability, text, stamina };
});
if (heroes.length !== byId.size) throw Error('Unknown hero in passive assignments');

export function eligible(card, pack, bosses) {
  const {firstPack = 1, lastPack = 6, bonus} = abilities[card.ability];
  if (pack < firstPack || pack > lastPack) return false;
  if (!bonus) return true;
  const start = Math.max(0, pack - 2);
  return bosses.slice(start).some((boss, offset) => boss.tests.some(stat => {
    const context = {stat, rating: card.stats[stat], partnerUses: 0};
    return bonus({...context, used: 0, rested: offset > 0}) ||
      (offset > 0 && bonus({...context, used: 1, consecutive: true}));
  }));
}
