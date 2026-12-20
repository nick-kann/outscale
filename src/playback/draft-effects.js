import { v12Cards } from '../team-draft/draft-roster-v12.js';

// Playback art only. These assignments have no effect on ratings or scoring.
// Characters in the same group share a shape and color palette.
const groups = [
  ['impact', '#e5a957', [
    '60-bane', '185-colossus', '234-drax-the-destroyer', '253-faora', '332-hulk', '361-jessica-jones',
    '374-juggernaut', '416-luke-cage', '589-she-hulk', '658-thing', '655-thanos', 'big-bertha',
    'mister-immortal', 'robotman', '230-doomsday', '391-kingpin',
  ]],
  ['impact', '#f7d884', [
    '201-daredevil', '491-nightwing', '564-robin-v', '345-iron-fist', '567-rogue', '76-beast-boy',
    '28-animal-man', '699-vixen', 'squirrel-girl', '75-beast', 'shang-chi-mcu',
  ]],
  ['slash', '#e9e3d3', [
    '106-black-panther', '112-blade', '216-deathstroke', '238-elektra', '275-gamora', '309-harley-quinn',
    '315-hawkgirl', '470-moon-knight', '653-taskmaster', '717-wolverine', 'absolute-batman', 'absolute-wonder-woman',
  ]],
  ['burst', '#f8ce75', [
    '214-deadshot', '298-green-arrow', '313-hawkeye', '314-hawkeye-ii', '514-penguin', '530-punisher',
    '546-red-hood', '566-rocket-raccoon', '714-winter-soldier', 'peacemaker-dceu', '630-star-lord', '299-green-goblin',
  ]],
  ['burst', '#ff8c83', ['196-cyclops', '204-darkseid', '644-superman', '643-supergirl', '680-ultron']],
  ['burst', '#ffc68d', ['157-captain-marvel', '346-iron-man', '697-vision', '708-wasp']],
  ['burst', '#a8dcfb', ['126-blue-beetle-iii']],
  ['burst', '#bce882', ['405-lex-luthor', '632-starfire']],
  ['burst', '#eeb2e0', ['274-gambit']],
  ['field', '#a8ecf5', ['344-invisible-woman', 'booster-gold']],
  ['field', '#a6eab1', ['306-hal-jordan']],
  ['field', '#f4d67e', ['601-sinestro', '149-captain-america']],
  ['tether', '#e7e5fb', ['620-spider-man', '619-spider-gwen', 'miles-morales']],
  ['tether', '#dec09b', ['165-catwoman', '720-wonder-woman']],
  ['tether', '#acdb96', ['303-groot', '522-poison-ivy', '645-swamp-thing']],
  ['tether', '#9cd7ef', ['520-plastic-man', '456-mister-fantastic', '240-elongated-man', 'flatman', 'ms-marvel-kamala']],
  ['tether', '#faa1ad', ['687-venom', '162-carnage']],
  ['tech', '#a8e4d6', [
    '70-batman', '63-batgirl', '107-black-widow', '194-cyborg', '370-joker', '535-question', '549-red-robin',
    '635-steel', 'moon-girl', 'mister-terrific-dcu', '222-doctor-doom',
  ]],
  ['dash', '#f9d575', ['265-flash-ii', '536-quicksilver']],
  ['dash', '#a5cfe9', ['213-deadpool', '251-falcon', '31-ant-man-ii', '53-atom-ii', '598-silver-surfer']],
  ['dash', '#cfb3ef', ['99-black-cat', '480-mystique', '432-martian-manhunter', '586-shadowcat']],
  ['element', '#9ae1ee', ['38-aquaman', '444-mera', '481-namor', '638-storm', '551-red-tornado', '152-captain-cold', '457-mister-freeze']],
  ['element', '#ffad76', ['261-firestorm', '333-human-torch', '517-phoenix', '280-ghost-rider']],
  ['element', '#ffe38b', ['103-black-lightning', '156-captain-marvel', '634-static', '659-thor', '95-black-adam']],
  ['element', '#fff0b6', ['97-black-canary']],
  ['element', '#e9c99b', ['572-sandman']],
  ['arcane', '#d2a9ed', ['226-doctor-strange', '367-john-constantine', '490-nightcrawler', '527-professor-x', '542-raven', '730-zatanna', 'doorman']],
  ['arcane', '#f6a4b4', ['423-magneto', '579-scarlet-witch']],
  ['arcane', '#f9d477', ['224-doctor-fate', '414-loki']],
];

const effects = new Map();
for (const [kind, color, ids] of groups) {
  for (const id of ids) {
    if (effects.has(id)) throw new Error(`Duplicate playback effect for ${id}`);
    effects.set(id, { kind, color });
  }
}
for (const [id, , , , , , , , kind, color] of v12Cards) {
  if (!effects.has(id)) effects.set(id, { kind, color });
}

export const hasDraftEffect = id => effects.has(id);
const fallback = { kind: 'impact', color: '#e5a957' };
export const draftEffect = id => effects.get(id) ?? fallback;

const statActions = ['attack', 'pursue', 'protect', 'operate', 'contain', 'operate'];

export function playbackAction(mission) {
  if (mission.boss || mission.scene === 'boss') return 'attack';
  const strongest = mission.weights
    ? mission.weights.indexOf(Math.max(...mission.weights))
    : mission.primary;
  if (mission.scene === 'rescue') return strongest === 1 ? 'pursue' : 'protect';
  return statActions[strongest] ?? 'operate';
}
