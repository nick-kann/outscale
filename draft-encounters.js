// v11 encounter content. Weights are Power, Speed, Defense, Tactics, Utility, and Tech.
export const marvelEncounters = [
  {
    id: '680-ultron',
    openings: [
      ['Trace the drone network', 'Find the relay coordinating the attacks.', 'device', [0, 1, 0, 2, 0, 3]],
      ['Shield the evacuation route', 'Hold the streets while civilians get clear of the drones.', 'rescue', [2, 0, 3, 0, 1, 0]],
    ],
    middles: [
      ['Cut the assembly line', 'Shut down the machines building replacement drones.', 'device', [1, 0, 0, 1, 1, 3]],
      ['Intercept the drone swarm', 'Reach the swarm before it surrounds the evacuation convoy.', 'rescue', [1, 3, 2, 0, 0, 0]],
      ['Recover the command key', 'Extract a working key from a damaged drone.', 'device', [0, 1, 0, 2, 1, 2]],
    ],
    finale: ['Disable Ultron', 'Open a gap in his armor before he restores the network.', 'boss', [2, 0, 1, 1, 0, 2]],
    twist: {
      kind: 'override', label: 'Network Override',
      description: 'Assign a tagged Hacker to the finale to score +2 team points once, up to the phase cap.',
      ids: ['194-cyborg', '346-iron-man', '566-rocket-raccoon', 'mister-terrific-dcu', 'moon-girl', '456-mister-fantastic', '222-doctor-doom', '635-steel', '549-red-robin'],
    },
  },
  {
    id: '299-green-goblin',
    openings: [
      ['Track the glider', 'Stay with the Goblin as he takes the chase over the rooftops.', 'rescue', [1, 3, 0, 1, 1, 0]],
      ['Clear the drop zone', 'Move people off the street before the first bombs land.', 'rescue', [0, 1, 3, 0, 2, 0]],
    ],
    middles: [
      ['Disarm the decoys', 'Find which devices are airborne hazards and render them safe.', 'device', [0, 0, 1, 2, 1, 2]],
      ['Hold the bridge', 'Keep the crossing open while the evacuation finishes.', 'rescue', [2, 1, 2, 0, 1, 0]],
      ['Catch the falling tram', 'Reach a runaway tram and stop it before the tracks end.', 'rescue', [2, 3, 1, 0, 0, 0]],
    ],
    finale: ['Ground the Green Goblin', 'Chase the glider while a teammate covers the people below.', 'boss', [1, 3, 1, 0, 1, 0]],
    twist: {
      kind: 'backup', label: 'Two Fronts',
      description: 'The first backup in the finale scores one quarter of its fit instead of one eighth. Later backups use the usual rates.',
    },
  },
  {
    id: '414-loki',
    openings: [
      ['Read the illusion', 'Follow contradictions in Loki’s copies. The finale favors Tactics and Utility.', 'device', [0, 1, 0, 3, 2, 0]],
      ['Break through the copies', 'Force a path through the false army. The finale favors Defense and Power.', 'device', [2, 1, 3, 0, 0, 0]],
    ],
    middles: [
      ['Guide the crowd through the mirage', 'Lead people out while the streets appear to change around them.', 'rescue', [0, 1, 1, 2, 2, 0]],
      ['Untangle the false paths', 'Work out which passages lead out of the looping chamber.', 'device', [0, 1, 0, 2, 3, 0]],
      ['Hold the real doorway', 'Keep one safe exit open against the advancing copies.', 'rescue', [2, 0, 3, 1, 0, 0]],
    ],
    finale: ['Expose the real Loki', 'Use what you learned about the illusion to isolate its source.', 'boss', [0, 0, 1, 3, 2, 0]],
    alternateFinale: ['Break Loki’s illusion', 'Hold your ground against the copies and push through to Loki.', 'boss', [3, 0, 3, 0, 0, 0]],
    twist: {
      kind: 'approach', label: 'Shifting Illusions',
      description: 'Your opening approach changes the finale. Read the illusion to prioritize Tactics and Utility, or break through the copies to prioritize Defense and Power.',
    },
  },
  {
    id: '391-kingpin',
    openings: [
      ['Follow the money', 'Trace the shell companies paying for Fisk’s protection.', 'device', [0, 0, 0, 3, 1, 2]],
      ['Get the witness out', 'Carry the witness past Fisk’s crew and into safe custody.', 'rescue', [1, 2, 3, 0, 0, 0]],
    ],
    middles: [
      ['Secure the evidence', 'Recover the ledgers before the operation can erase them.', 'device', [0, 0, 0, 2, 2, 2]],
      ['Protect the courthouse', 'Hold the entrance while the witness testifies.', 'rescue', [2, 0, 3, 1, 0, 0]],
      ['Intercept the payoff', 'Reach the exchange before Fisk’s couriers get away.', 'rescue', [0, 3, 0, 2, 1, 0]],
    ],
    finale: ['Take down Kingpin’s operation', 'Use your reserves to secure the scene and close the case.', 'boss', [1, 0, 1, 3, 1, 0]],
    twist: {
      kind: 'reserve', label: 'Cash in Reserve',
      description: 'Each unspent dollar adds 1 point to a staffed finale, up to +2 points and the phase cap.',
    },
  },
];
