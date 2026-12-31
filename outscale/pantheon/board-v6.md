# Pantheon v6 · Ranged and melee balance

[Board rules](board-design.md) · [First 17 signatures](board-abilities.md) · [Other 73 signatures](collection-ideas.md) · [Earlier map trials](playtests/arena-events.md)

## Fighter stats

These rows replace the [original stats](playtests/fighter-results.md) for new matches. The board compiler reads this table. Values are final, including Achilles’s two changes.

| ID | Energy | Hearts | Basic damage | Basic range |
|---|---:|---:|---:|---:|
| mulan | 2 | 5 | 2 | 1 |
| hermes | 3 | 5 | 2 | 1 |
| invisible | 3 | 5 | 2 | 1 |
| leonidas | 3 | 7 | 2 | 1 |
| minotaur | 4 | 7 | 2 | 1 |
| achilles | 5 | 7 | 4 | 1 |
| monster | 3 | 7 | 2 | 1 |
| beowulf | 3 | 7 | 2 | 1 |
| thor | 5 | 6 | 4 | 1 |
| hercules | 5 | 7 | 4 | 1 |
| gilgamesh | 5 | 6 | 4 | 1 |
| arthur | 5 | 6 | 3 | 1 |
| blackbeard | 4 | 5 | 2 | 2 |
| napoleon | 3 | 4 | 2 | 2 |
| apollo | 5 | 4 | 2 | 3 |

## What changes on the board

New solo and friend games use `pantheon-board-90-v6`. Existing saved rooms keep the rules they started with. Both [arena events](board-design.md#arena-events) keep their v5 timing. There are no new deck limits or extra energy charges for stacking shooters.

- **Basic attacks** require a clear row or column on the starting board. Both teams can screen a shot. Fighters with printed range 2 or 3 deal 1 less damage against an adjacent enemy, minimum 1. The attack preview shows the adjusted damage. Signatures, Hades’s shades and shots linked to Earhart or Einstein keep their own targeting and power.
- **Range and cost** change for three fighters. Robin Hood, Apollo, Odin and Zeus retain range 3. Blackbeard and Napoleon drop to 2 for basics. Broadside still reaches 3. Apollo costs 5 energy. Zeus’s chain deals 4, 3 and 2. Odin hits for 3 now and 3 in the marked row next round.
- **Survivability and melee damage** increase selectively. Mulan, Hermes, Invisible Man, Leonidas, Minotaur, Achilles, Frankenstein’s Monster and Beowulf gain 1 heart. Achilles, Thor, Hercules, Gilgamesh and Arthur gain 1 basic damage.
- **Closing a gap** requires a target for each new lunge. Mulan and Achilles can strike two tiles straight ahead and advance one into an open gap. Minotaur can strike three ahead and advance two. The new options add no distance to an uncontested run.
- **Disruption** gives Hook and Piper longer pulls that cancel a basic attack. Perseus can reflect distant basics during Mirror Shield. Breaking Wave lets Poseidon push enemies toward their home edge or pull them toward himself. Pick the center of three tiles and choose the direction and axis. Pulls change rows first. The preview assumes current positions. Resolution uses the occupants after movement. An occupied landing or a conflicting displacement blocks movement.
- **Protection and area attacks** give players other ways to approach. Leonidas, Athena, Joan, Arthur and Michael shield teammates more effectively. Thor, Gilgamesh, Cerberus and Hercules can punish closely grouped enemies. See the linked card tables for exact amounts and targeting.

## Measured effect

Against six melee-heavy decks across both maps, Forward Volley fell from 83.8% to 54.0% on Hard and from 88.5% to 66.7% on Expert. Without Tin on the opposing side, Hard fell from 89.7% to 56.3%. The Expert sample is small and still favors ranged stacks. See the [matched comparison and replay commands](playtests/board-v6.md) for the deal counts, draws and individual opponents.
