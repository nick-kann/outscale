# OUTSCALE stat system

[Relics 5](balance/relics-v5.md) and [Legends 2](balance/gauntlet-distribution.md) use the same [90 recruits](roster-v8.json) and [six ratings per recruit](ratings-v9.json), each from 1 to 7.

- **Team Draft** shows two or three weighted stats per [mission](balance/tides-encounters.json). The dots show how much each stat counts. Lock in the team to reveal recruit ratings.
- **Gauntlet** shows all six base ratings once you confirm a recruit. Each boss tests three stats. A pair wins by meeting at least two targets after abilities and the boss rule apply.

Both modes use the [shared stat icons](../src/shared/stat-icons.js). The sword represents Combat. Older `harbor-1` and `harbor-2` challenges use the same sword for Skill and keep their original ratings. The cross represents Support in `harbor-1`.

## Original Kraken draft

Combat replaced Skill in `harbor-3`. Match the [72 recruits](balance/combat.md#ratings) in [v7](ratings-v7.json) to [proposal 5](roster.json) by ID. Use the [Combat missions](balance/encounters-v7.json). Earlier versions used [six stats](balance/six.md) or [seven stats](ratings.md).

## What players need to know

| Stat | What it measures | Example job |
| --- | --- | --- |
| **Power** | How much force can they deliver? | Break the chains across the harbor. |
| **Speed** | How quickly can they move or react? | Reach the last boat before it sinks. |
| **Defense** | How well can they withstand harm or shield others? | Keep the sea wall standing through the next wave. |
| **Combat** | How well can they fight with weapons or bare hands? | Parry an attack or shoot a moving target. |
| **Intelligence** | How well can they investigate, reason or invent? | Work out why the lighthouse went dark. |
| **Tactics** | How well can they anticipate and outmaneuver opposition? | Draw the fleet into an ambush. |

## Where to draw the line

- **Intelligence, Tactics and Combat.** Einstein calculates a trajectory. Napoleon decides where to fire to cover a retreat. Robin Hood makes the shot. Diagnosing a broken generator uses Intelligence. Fighting through guards to reach it adds Combat.
- **Defense and rescue.** The Three Little Pigs earn Defense for a shelter that absorbs a blast. Nightingale uses Intelligence to triage the wounded.
- **Speed and rescue.** The Gingerbread Man can reach survivors first. Pegasus can carry them to safety with Speed and Power.
- **Power and Combat.** Cyclops can smash a gate. Musashi can win a duel. Only give Combat weight when the task involves fighting. Opening a lock or repairing a mast calls for a different ability.

### Supernatural abilities

Rate the result a character can reliably produce. Zeus’s lightning delivers Power. The Snow Queen can make an ice crossing with Power or shield them with Defense. Magic and Tech describe how someone works. Control mixes several different jobs, from deception to containment. None needs a separate rating.

**Check that the rating travels well.** Giving Medusa enough Power to lift a ship because she can petrify a charging attacker would distort every strength challenge. Give her credit for stopping a threat where that translates to holding ground. Handle a narrow advantage through the existing visible finale counter when the exact method matters.

For example, a finale asking players to **stop the giant without breaking the dam** could reward a recruit who can immobilize it without impact. Mark eligible cards such as Medusa and the Sandman before lock-in. Award the stated bonus once for the phase, even if both join. Keep a viable route without the counter. There is no hidden matchup table or general magic bonus. Check that specialists have a useful job on ordinary days too.

## Rating and phase rules

Use the same scale at every price. Rate the [chosen version of the character](roster.json) with their usual equipment. A cheap specialist can earn a 7. Price, fame and the sum of a card’s ratings are poor reasons to raise a number.

| Rating | Anchor |
| --- | --- |
| 1 | Little or no useful ability in this area |
| 2 | Ordinary ability |
| 3 | Trained or consistently capable |
| 4 | Strong enough to lead a typical task in this area |
| 5 | Expert or exceptional |
| 6 | Among the roster’s best |
| 7 | A benchmark for the whole roster |

Use six weight dots per phase, split **3/3**, **3/2/1** or **2/2/2**. Omit all zero weights. Follow the [Team Draft scoring rules](../docs/team-draft.md) for the first balance pass, including the current fit curve, shared $12–$14 budget, underspending, two openings, three phases and 15/45 ceilings. Keep at least one all-green optimum. Version OUTSCALE independently of the original game.

### Kraken example

| Phase | Job | Weights |
| --- | --- | --- |
| 1A | Route the last evacuation boats | Speed 3 · Intelligence 3 |
| 1B | Fortify the fleet before impact | Defense 3 · Power 2 · Intelligence 1 |
| 2 | Sever the tentacles without hitting the crew | Power 2 · Speed 2 · Combat 2 |
| 3 | Bait the Kraken away from the city and hold it there | Tactics 3 · Defense 2 · Power 1 |

The evacuation needs a fast problem solver. Fortifying the ships calls for a strong defender who might also excel in the finale. The first 18 recruits share $14.

## Roster review

Each [proposal 5 recruit](roster.json) appears once below. These are matchups to test. The stats describe the **job**, not fixed specialties or a promise that each candidate will score equally well.

| Job | Stats to emphasize | Candidates to compare |
| --- | --- | --- |
| Pinpoint the source of a strange signal before it fades | Intelligence · Speed | Sherlock Holmes, Albert Einstein, Nikola Tesla |
| Free the crew from a locked hold before it floods | Intelligence · Speed | Leonardo da Vinci, King Midas, Harry Houdini |
| Locate a ship lost in fog | Intelligence · Speed | Amelia Earhart, Captain Nemo, Odin |
| Predict a feint and set a trap | Tactics · Intelligence | Sun Tzu, Merlin, Odysseus |
| Coordinate a flanking attack through rough ground | Tactics · Speed | Genghis Khan, Hannibal Barca, Mulan |
| Cover a retreat with a broadside | Tactics · Power | Napoleon Bonaparte, Blackbeard |
| Bluff a hostile commander into letting a convoy through | Tactics · Intelligence | Cleopatra, Puss in Boots, Loki |
| Slip past a guarded checkpoint | Tactics · Speed | Invisible Man, Arsène Lupin, Dracula, Alice |
| Divert sentries while allies pass | Tactics · Intelligence | Cheshire Cat, The Sandman, Pied Piper |
| Disrupt the enemy’s command before a raid | Tactics · Power | The Mummy, Wicked Witch of the West |
| Rally a scattered defensive line | Tactics · Defense | Joan of Arc, Athena, King Arthur |
| Hold several gates at once | Defense · Tactics | Cerberus, Sun Wukong, Hades |
| Shield the harbor from a surge | Defense · Power | Three Little Pigs, Poseidon, The Snow Queen |
| Stop a charge without collateral damage | Defense · Combat | Medusa, Buddha, Zorro |
| Fight through repeated attacks without tiring | Defense · Power | Phoenix, Achilles, Tin Woodman |
| Win a close duel on a pitching deck | Combat · Tactics | Miyamoto Musashi, Captain Hook |
| Interrupt an attack in a split second | Combat · Speed | Robin Hood, Billy the Kid |
| Break an armored barricade | Power · Speed | Thor, Big Bad Wolf, Minotaur |
| Hit a moving target offshore | Power · Combat | Zeus, Cyclops (Polyphemus) |
| Force a monster off a trapped ship | Power · Defense · Combat | Archangel Michael, Hercules, Beowulf, Frankenstein’s Monster |
| Catch and fight a fleeing target in the woods | Speed · Combat | Headless Horseman, Werewolf |
| Carry supplies through a storm | Speed · Power · Defense | Santa Claus, Bigfoot |
| Deliver a warning before the exits close | Speed · Tactics | Gingerbread Man, Dorothy |
| Extract people from a cliff face | Defense · Speed | Pegasus, Peter Pan, Rapunzel |
| Reach and stabilize stranded survivors | Intelligence · Speed | Florence Nightingale, The Little Mermaid, Mowgli |
| Guide lost souls safely out of darkness | Defense · Intelligence | Anubis, Grim Reaper, Ra |

## First balance checks

1. Rate the first 18, then the full pool. Give each recruit a signature job and a limitation. Compare Napoleon’s artillery with Sun Tzu’s feints, Genghis Khan’s mobility and Hannibal’s use of difficult terrain. For similar recruits, test two missions where the preferred pick should switch.
2. Check whether Intelligence and Tactics actually change picks. The [original roster’s Smarts trial](../docs/balance/history.md#candidate-stat-results-first-pass) found a 0.78 correlation with Tactics. Repeat the comparison on this cast. Try technical and adversarial objectives on the same shops.
3. Check specialists both with and without counters. Track affordable alternatives, near-best appearances, forced picks and both openings using the [balance workflow](../docs/balance/workflow.md). Verify the solver against exhaustive scoring. Record measured results separately from player recognition and preference.
