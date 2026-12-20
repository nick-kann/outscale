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

// V17 adds two openings and two middle phases to each existing encounter.
// Each route uses the same six-stat order as the original missions.
const rescue = (name, description, weights) => [name, description, 'rescue', weights];
const device = (name, description, weights) => [name, description, 'device', weights];
const rush = [1,3,1,0,1,0];
const shield = [2,0,3,1,0,0];
const breach = [3,1,2,0,0,0];
const track = [0,2,0,3,1,0];
const adapt = [0,1,0,2,3,0];
const hack = [0,0,0,2,1,3];
const repair = [0,0,1,0,3,2];
const escort = [0,2,2,0,2,0];

export const encounterVariants = {
  'boss-0': {
    openings: [
      ['Save the vault keys', rescue('Run the keys underground', 'Outrun the Black Order through the tunnels.', rush), device('Forge decoy keys', 'Make the scanners accept a fake set.', hack)],
      ['Stop the siege engines', device('Smash the cannons', 'Break through the armor before the next volley.', breach), device('Turn the guns around', 'Trick the gunners into firing on their own blockade.', adapt)],
    ],
    middles: [rescue('Shield the archivists', 'Keep the last vault keepers alive under fire.', shield), device('Hide the relic', 'Leave a false trail through the vault.', adapt)],
    twist: { kind: 'balanced', label: 'Perfect Balance', description: 'Spend at least $4 in each phase for +1.5 in the finale.' },
  },
  'boss-1': {
    openings: [
      ['Blind the Parademons', device('Jam their scanners', 'Feed false targets to the swarm.', hack), rescue('Steal the beacon', 'Slip through the swarm before it locks on.', rush)],
      ['Cut the invasion short', device('Crush the anchors', 'Rip the gate anchors out of the street.', breach), device('Bend the portal', 'Send the reinforcements back to Apokolips.', adapt)],
    ],
    middles: [rescue('Free the captives', 'Reach the prisoners before they cross the gate.', rush), device('Stabilize the Mother Box', 'Stop its pulse from tearing open another gate.', repair)],
    twist: { kind: 'pair', label: 'Crossfire', description: 'Attack both sides of the gate. Exactly two finale picks earn +1 team point.' },
  },
  'boss-2': {
    openings: [
      ['Divert the rampage', rescue('Lead him to the docks', 'Stay ahead of Doomsday through empty streets.', track), device('Drop the overpass', 'Block his route with reinforced concrete.', breach)],
      ['Save the trauma ward', rescue('Guard the entrance', 'Hold back the falling facade.', shield), device('Restore emergency power', 'Keep life support running during the blackout.', repair)],
    ],
    middles: [device('Predict the next leap', 'Read the impact craters to find his landing site.', track), rescue('Pull out the medics', 'Carry the rescue crew across broken ground.', escort)],
    counter: ['Ranged', 'Keep Your Distance', 'Hit Doomsday from beyond his reach.'],
  },
  'boss-3': {
    openings: [
      ['Stop the runaway train', device('Override the brakes', 'Take control before the tracks twist apart.', hack), rescue('Brace the engine', 'Catch the train before it hits the platform.', shield)],
      ['Save the suspension bridge', rescue('Empty the roadway', 'Weave between the lifting cars to reach drivers.', rush), device('Replace the cables', 'Find a way to hold the deck without steel.', adapt)],
    ],
    middles: [device('Ground the power grid', 'Divert the surge through a spare transformer.', repair), rescue('Catch the falling crane', 'Keep the boom from crushing a shelter.', shield)],
    counter: ['Telepath', 'Break His Focus', 'Disrupt Magneto’s concentration.'],
  },
  'boss-4': {
    openings: [
      ['Defend the palace', rescue('Hold the gates', 'Brace against the shock of each thunderclap.', shield), rescue('Move the guards', 'Lead the guards through the tunnels between strikes.', track)],
      ['Protect the airfield', device('Ground the jets', 'Take the aircraft offline before lightning hits.', hack), rescue('Catch the falling jet', 'Carry the damaged aircraft clear of the runway.', rush)],
    ],
    middles: [device('Seal the tomb', 'Restore the ancient wards beneath the city.', adapt), rescue('Rescue the tower crew', 'Pull workers off the antenna before the next strike.', escort)],
    counter: ['Magic', 'Ancient Wards', 'Turn the lightning back on Black Adam.'],
  },
  'boss-5': {
    openings: [
      ['Enter Castle Doom', device('Breach the gates', 'Smash through the armored doors under fire.', breach), device('Slip through the wards', 'Find a blind spot in the enchantment.', adapt)],
      ['Stop the robot patrol', rescue('Draw the patrol away', 'Stay one corner ahead of the Doombots.', track), device('Rewrite their orders', 'Replace Doom’s command signal.', hack)],
    ],
    middles: [rescue('Extract the scientists', 'Carry the prisoners past the automated turrets.', escort), device('Contain the reactor', 'Stabilize the armor factory’s damaged core.', repair)],
    twist: { kind: 'mixed', label: 'Unlikely Alliance', description: 'Outsmart Doom with both Marvel and DC in the finale for +1 team point.' },
  },
  'boss-6': {
    openings: [
      ['Stop the parade', rescue('Catch the lead float', 'Race through the crowd to seize the wheel.', rush), device('Change the route', 'Send the floats down an empty street.', hack)],
      ['Escape the funhouse', device('Solve the mirror maze', 'Find the exit among the false reflections.', adapt), rescue('Break down the walls', 'Punch a way out for the hostages.', breach)],
    ],
    middles: [rescue('Guard the jury', 'Shield the jurors from a shower of razor cards.', shield), device('Filter the laughing gas', 'Build a scrubber from the theater vents.', repair)],
    counter: ['Detective', 'Last Laugh', 'Spot the fake detonator.'],
  },
  'boss-7': {
    openings: [
      ['Rescue the prison staff', device('Unlock the cell block', 'Bypass the lockdown from the guard booth.', hack), rescue('Carry the guards out', 'Race the spreading tendrils to the yard.', rush)],
      ['Secure the blood bank', rescue('Defend the lab', 'Keep Carnage outside the quarantine doors.', shield), device('Move the samples', 'Improvise a safe route through the air ducts.', adapt)],
    ],
    middles: [device('Rewire the loudspeakers', 'Turn the stadium sound system into a sonic barrier.', hack), rescue('Track the host', 'Follow the trail before Carnage changes streets.', track)],
    counter: ['Sonic', 'Feedback', 'Shake the symbiote loose.'],
  },
  'boss-8': {
    openings: [
      ['Stop the prison break', rescue('Block the yard', 'Hold the prisoners behind the outer fence.', shield), device('Restore the locks', 'Bring the cell doors back online.', hack)],
      ['Save the informant', rescue('Beat the hit squad', 'Reach the safe house before Bane’s men.', rush), rescue('Stage a disappearance', 'Leave a convincing decoy for the ambush.', adapt)],
    ],
    middles: [device('Break the barricade', 'Punch through the concrete wall around the depot.', breach), rescue('Tail the lieutenant', 'Follow Bane’s second in command to the hideout.', track)],
    twist: { kind: 'solo', label: 'Single Combat', description: 'Send exactly one fighter into the finale for +1 point.' },
  },
  'boss-9': {
    openings: [
      ['Save the watchtower', device('Restart the shields', 'Reroute power before the next beam hits.', repair), rescue('Launch the escape pods', 'Time each launch between incoming beams.', track)],
      ['Silence the beacon', device('Crack the transmitter', 'Break the armored housing before it signals.', breach), device('Spoof the coordinates', 'Send the next wave into deep space.', hack)],
    ],
    middles: [rescue('Cross the kill zone', 'Carry the survivors between bursts of fire.', escort), device('Scatter the beams', 'Build a decoy that splits the tracking signal.', adapt)],
    twist: { kind: 'budget', label: 'Under the Radar', description: 'Spend $1–$4 in the finale to slip past the Omega Beams for +1.5 points.' },
  },
  'boss-10': {
    openings: [
      ['Beat the sniper', rescue('Shield the witness', 'Cover the witness as the first shot rings out.', shield), device('Trace the shot', 'Follow the bullet’s path back to the roof.', track)],
      ['Intercept the payment', device('Freeze the transfer', 'Lock the contract funds in escrow.', hack), rescue('Grab the briefcase', 'Catch the courier before the handoff.', rush)],
    ],
    middles: [device('Disable the tripwires', 'Bypass the traps in the service corridor.', adapt), rescue('Stop the getaway car', 'Force the armored car off the road.', breach)],
    counter: ['Detective', 'Read the Contract', 'Predict Deathstroke’s escape route.'],
  },
  'boss-11': {
    openings: [
      ['Protect the reservoir', device('Filter the water', 'Stop Ivy’s pollen from entering the pipes.', repair), rescue('Block the intake', 'Seal the floodgate against a wall of roots.', shield)],
      ['Reach the canopy', rescue('Race the vines', 'Scale the tower before it disappears under leaves.', rush), device('Lure the growth away', 'Trick the vines into chasing a new light source.', adapt)],
    ],
    middles: [device('Shut off irrigation', 'Override the controls feeding the roots.', hack), rescue('Find the missing botanist', 'Track a trail of broken branches through the maze.', track)],
    counter: ['Flight', 'Above the Thorns', 'Strike from above the vines.'],
  },
  'marvel-680-ultron': {
    openings: [
      ['Stop the upload', device('Destroy the server', 'Punch through the armored data center.', breach), device('Trap the signal', 'Route the upload into an isolated drive.', hack)],
      ['Protect the last satellite', rescue('Intercept the drones', 'Beat the swarm to orbit.', rush), device('Hide the uplink', 'Mask the signal among civilian broadcasts.', adapt)],
    ],
    middles: [rescue('Shield the engineers', 'Cover the crew while they disconnect the relay.', shield), device('Salvage a drone', 'Rebuild a downed scout to locate the hive.', repair)],
    twist: { kind: 'budget', label: 'Blind Spot', description: 'Ultron overlooks small threats. Spend $1–$4 in the finale for +1.5 points.' },
  },
  'marvel-299-green-goblin': {
    openings: [
      ['Save the cable car', rescue('Catch the cabin', 'Support the cabin as the cable snaps.', shield), device('Restart the winch', 'Bring the emergency motor online.', repair)],
      ['Find the bomb cache', device('Trace the timers', 'Locate the bombs through their radio signals.', hack), rescue('Tail the glider', 'Stay close enough to follow Goblin home.', track)],
    ],
    middles: [rescue('Catch the pumpkin bombs', 'Grab the bombs before they bounce into the crowd.', rush), device('Block the escape tunnel', 'Collapse the tunnel before the glider gets through.', breach)],
    counter: ['Flight', 'Aerial Pursuit', 'Keep pace with the glider.'],
  },
  'marvel-414-loki': {
    openings: [
      ['Free the palace guards', device('Break the enchantment', 'Find the flaw in Loki’s spell.', adapt), rescue('Break the chains', 'Tear the guards free by force.', breach)],
      ['Stop the false king', device('Expose the forgery', 'Trace the false royal seal to its maker.', track), rescue('Storm the throne room', 'Fight through the illusionary guards.', shield)],
    ],
    middles: [device('Recover the scepter', 'Find the real scepter among a dozen copies.', adapt), rescue('Catch the imposter', 'Overtake the fleeing double before he vanishes.', rush)],
    counter: ['Detective', 'Tell-Tale Detail', 'See through Loki’s disguise.'],
  },
  'marvel-391-kingpin': {
    openings: [
      ['Raid the docks', rescue('Stop the trucks', 'Smash through the convoy’s armored escort.', breach), device('Trace the shipment', 'Find the real cargo in the shipping manifests.', hack)],
      ['Disrupt the auction', rescue('Snatch the ledger', 'Grab the book before the bidding ends.', rush), device('Plant a fake bid', 'Trick Fisk’s buyers into revealing their names.', adapt)],
    ],
    middles: [rescue('Guard the prosecutor', 'Shield the prosecutor from Fisk’s hit squad.', shield), rescue('Follow the courier', 'Track the bribe back to its source.', track)],
    twist: { kind: 'pair', label: 'Two Witnesses', description: 'Bring exactly two picks to testify in the finale for +1 team point.' },
  },
};
