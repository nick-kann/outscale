// pantheon-1. New editions should retain this table for replays.
export const VERSION = 'pantheon-1';

function card(name, gain, hp, atk, cost, skill, text) {
  return Object.freeze({ name, gain, hp, atk, cost, skill, text });
}

export const cards = Object.freeze({
  david: card('David', 5, 5, 2, 2, 'Sling', 'Hit an enemy with printed gain +0 to +2 for 3.'),
  nightingale: card('Florence', 5, 5, 1, 3, 'Treatment', 'Heal another wounded ally for 3. Once per duel.'),
  leonidas: card('Leonidas', 4, 7, 2, 2, 'Brace', 'Shield yourself for 2 while in front.'),
  mulan: card('Mulan', 4, 6, 2, 2, 'Strike', 'Hit a front enemy for 2.'),
  robin: card('Robin Hood', 4, 5, 2, 4, 'Long shot', 'Hit a wounded enemy in either rank for 3.'),
  blackbeard: card('Blackbeard', 3, 6, 2, 4, 'Broadside', 'Hit every enemy in one lane for 2 each.'),
  tin: card('Tin Woodman', 3, 8, 2, 0, 'Passive', 'Take 1 less total skill damage per round.'),
  athena: card('Athena', 2, 8, 2, 2, 'Aegis', 'Shield another ally for 3.'),
  medusa: card('Medusa', 2, 6, 3, 3, 'Petrify', 'Stop one enemy basic attack. Their skill still works.'),
  werewolf: card('Werewolf', 2, 7, 2, 0, 'Passive', 'Gain 1 attack once if you survive and your basic hits a fighter who falls.'),
  hercules: card('Hercules', 1, 8, 3, 3, 'Smash', 'Hit your basic target for 2 more if they’re in your lane.'),
  odin: card('Odin', 1, 8, 2, 2, 'Gungnir', 'Mark an enemy cell. Next round its occupant takes 4.'),
  ra: card('Ra', 1, 7, 2, 0, 'Sunrise', 'On arrival, revive your wounded lane partner if they fall this turn. Pay 3 HP to return them on 3. You must have 4 HP left to pay.'),
  buddha: card('Buddha', 0, 8, 2, 4, 'Five Elements Mountain', 'Seal another fighter on either side. They deal and take no attack or skill damage this round.'),
  zeus: card('Zeus', 0, 7, 2, 4, 'Chain Lightning', 'Hit for 3, then 2 and 1 along the same rank. Stop at a gap.'),
  reaper: card('Reaper', 0, 7, 3, 3, 'Last Hour', 'Hit an enemy on 3 HP or less for 3 through shields.'),
  wukong: card('Wukong', 0, 8, 3, 3, 'Monkey Army', 'Hit the rearmost enemy in each other lane for 2 each. Keep your basic attack.'),
});

export const presets = [
  { name: 'Giant killers', tip: 'Take down powerful foes with David’s sling and Medusa’s gaze.',
    deck: ['david', 'mulan', 'tin', 'medusa', 'hercules', 'robin', 'athena', 'blackbeard'] },
  { name: 'Hold the line', tip: 'Guard your back line with Leonidas. Bring Ra in to revive a wounded ally.',
    deck: ['leonidas', 'werewolf', 'athena', 'nightingale', 'tin', 'robin', 'wukong', 'ra'] },
  { name: 'Six Mythics', tip: 'Use Mulan’s energy to call Wukong’s clones or mark a cell with Odin.',
    deck: ['odin', 'buddha', 'reaper', 'mulan', 'wukong', 'ra', 'zeus', 'nightingale'] },
];
