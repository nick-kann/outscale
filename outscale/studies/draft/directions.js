export const directions = [
  ['gazette', 'Gazette', 'Scan names, origins and prices in newspaper columns.'],
  ['playbill', 'Playbill', 'Cast each act by picking tickets that turn full color.'],
  ['bookplate', 'Bookplate', 'Choose a chapter and assemble a company of heroes.'],
  ['broadside', 'Broadside', 'The Kraken fills the sky above the crew.'],
  ['cartridge', 'Cartridge', 'Each pick joins the party on the pier.'],
  ['cardroom', 'Cardroom', 'Build three hands on a felt table.'],
  ['pocket', 'Pocket', 'Pick portrait tokens under a cartoon Kraken.'],
  ['pitwall', 'Pitwall', 'Check all three missions on one scoreboard.'],
  ['contact', 'Contact', 'Compare portraits edge to edge.'],
  ['strip', 'Splash Page', 'Tap a comic panel to change missions.'],
  ['hightide', 'High Tide', 'Three illustrated chapters sit below the Kraken.'],
  ['pulp', 'Pulp', 'The mission strip overlaps a full-color comic cover.'],
  ['astrolabe', 'Astrolabe', 'Follow the brass portholes from the harbor to the open sea.'],
  ['panorama', 'Panorama', 'The three missions form a single interactive skyline.'],
].map(([id, name, line], i) => ({id, name, line, number: String(i + 1).padStart(2, '0')}));

export const secondRound = directions.slice(10);
