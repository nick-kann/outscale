# OUTSCALE · Pantheon board and deck trials

[Board redesign](../board-design.md) · [Live beta](../README.md) · [Earlier deck study](deck-playtests.md)

**Try ten distinct fighters each on a shared 7×7 board.** Keep five active per side on every device. Try round 12 as the last chance to deploy and round 20 as the draw limit. Players get a choice of reinforcements without facing a fresh defender on every late turn.

These are offline simulations of a proposed game. The earlier [General study](general-v1.md) covered the live beta. None of these matches measured human understanding, enjoyment or minutes on a phone.

## Board size

The first experiment varied board width from 5 to 8 columns, depth from 6 to 9 rows and the fighter limit from 3 to 6 per side. The comparison below uses eight distinct cards from the first ten stat lines, one extra heart over the first draft, three energy per round, no hand limit, and recruitment throughout. Each row covers 18,000 games on the same 2,000 deal pairs. Both seats play each strategy.

| Columns × rows | Active per side | Rush wins | Army wins | Defense wins | All draws |
|---|---:|---:|---:|---:|---:|
| 6×6 | 4 | 49.8% | 46.1% | 51.3% | 2.3% |
| 6×7 | 4 | 49.3% | 41.7% | 52.6% | 5.2% |
| 7×7 | 4 | 63.3% | 41.1% | 42.0% | 3.0% |
| 7×7 | 5 | 48.7% | 47.3% | 52.3% | 1.4% |
| 7×7 | 6 | 27.5% | 56.8% | 64.5% | 1.3% |
| 8×7 | 5 | 61.0% | 43.8% | 44.3% | 0.8% |

Each strategy’s rate is outright wins against the other two, with draws in the denominator. Overall draws include mirror matches. Opening another column favored rush. One more active body on seven columns favored defense. On 7×7 with five living fighters, the army script aiming for four before release won 42.0% waiting at home, 47.8% staging one square out and 55.0% staging two squares out. A threat can prompt an earlier interception. These are strategy choices available on the same board.

## Deck size

Each test sets **one exact deck size for both players**. Each player gets their own shuffled lineup. This comparison expands the test pool to 17 fighters and caps the hand at five. Use the eight-card row here as the control for the other rows. The roster and draws differ from the earlier board study.

For each size, play the same deals twice. First allow recruitment through round 20. Then stop after round 12 with the same round-20 finish. The two draw columns are overall draw rates. The other measurements use the round-12 cutoff.

| Cards each | Draws with recruitment through R20 | Draws with recruitment through R12 | Mean deployed per player | Noncaptain cards seen by R5 | Entire deck seen |
|---|---:|---:|---:|---:|---:|
| 8 | 1.31% | 1.18% | 6.73 | 99.2% | 100% |
| 9 | 2.94% | 1.58% | 6.93 | 86.8% | 100% |
| **10** | **7.52%** | **1.75%** | **7.00** | **77.2%** | **99.9%** |
| 11 | 14.72% | 1.93% | 7.02 | 69.5% | 66.8% |
| 12 | 22.86% | 1.97% | 7.04 | 63.1% | 45.6% |
| 14 | 30.15% | 1.98% | 7.07 | 53.4% | 8.7% |
| 16 | 31.24% | 1.97% | 7.07 | 46.3% | 0% |

Recruitment ends **after** R12. Surviving fighters can still play through R20. Cards seen include the opening hand. The round-five measure is the mean fraction of all noncaptain slots revealed to their owner, regardless of identity.

### What the extra two cards bought

In 45,000 player runs with ten cards and a round-12 cutoff, **70.5%** deployed at least one of the last two cards in draw order. In **64.6%**, at least one survived to a turn when it could act. Only **19.2%** deployed nine or more fighters and **2.6%** deployed all ten. A late draw often replaced an earlier option. The tenth card itself entered play in 48.4% of runs.

Going from ten to twelve added fewer than 0.05 deployments per player on average. The share who saw their full deck fell from 99.9% to 45.6%. Ten gives a better chance of trying a particular partner while keeping room for a different plan.

### Why test a last deployment

With ten cards, the defense mirror drew **14.5%** of games with recruitment throughout and **3.5%** with the cutoff. With twelve those rates were 56.2% and 5.0%. A new fighter needs at least six moves to cross. Someone arriving after R14 can block a late push but cannot cross by R20 under these movement rules.

With the cutoff, the ten-card games lasted a median **13 rounds**, with 90% finished by round 18. Rush won 47.2%, buildup 49.2% and defense 51.6% against the other two styles. With randomized captains on a smaller sample those rates moved to 55.7%, 47.1% and 45.1%. Test captain choice before drawing conclusions about strategy balance.

The five-card hand limit is a separate interface proposal. Without it, 31.7% of ten-card player runs in a matched subset reached at least six cards in hand with recruitment throughout. The cutoff still helped without the hand limit. Other comparisons included ending reinforcements after R13 or R14 and allowing only eight deployments.

A simpler alternative is to let players deploy all the way through a 22-round game. With ten cards in 13,500 games, draws fell to 1.71% and players deployed 7.86 fighters on average. The tradeoff was a longer finish. The 90th percentile rose to 20 rounds and defense won 54.1% against the other styles, compared with 45.0% for rush. Try this version if people find a recruitment deadline hard to remember.

## How to read the trial

- **Main run.** 2,500 seed pairs per setting, 81,001–83,500. For each pair, use all nine ordered combinations of rush, buildup and defense. That gives 22,500 games per setting, including 2,500 per mirror. Each style has 10,000 games against different styles. Hands and random choices stay with the seats when strategies swap. Larger decks extend the same shuffled prefix. Conditions share seeds and some moves.
- **Deal.** Robin is the guaranteed captain in the main run. Shuffle the other 16 without replacement, take the required number and open with Robin and three others. Draw one at the start of each subsequent reinforcement round if there is space. A full hand defers the next card. No duplicate or replayed card. The [board rules](../board-design.md#one-round) describe the exchange.
- **Behavior.** Rush prefers cheap bodies and clear lanes. Buildup values health and attack, usually waits for three or four on the board and releases by round seven. Defense prioritizes range, holds a rear guard and counterattacks on a nearby threat, loss or deadline. Each seat uses one of three variations. The scripts react to the board and their own hand. They do not plan several turns ahead.
- **Checks.** The earlier eight-card control matched all six matchup totals and round histograms over 18,000 games. Additional runs varied the captain, the army’s staging point, the hand limit and the reinforcement deadline. Neither study included signature abilities, player-built decks, individual movement speeds or terrain. The larger study added seven provisional stat lines. No card here changes the frozen beta.
- **Human comparison.** Try ten against ten with the same opening on both devices. Repeat one position with later deployments available. Ask what the player saved energy for, whether they noticed the last call, which fighter they would swap out and whether they want another game. Check if the final rounds contain meaningful decisions.

## Simulation cards

All move one square. These are the tested HP values including the extra heart. The first ten also supplied the earlier board trials. The seven additions let the simulator deal larger distinct decks. All attacks use the same range and blocking rules.

| Fighter | Energy | Hearts | Damage | Range |
|---|---:|---:|---:|---:|
| David | 1 | 3 | 1 | 2 |
| Robin Hood | 3 | 3 | 2 | 3 |
| Leonidas | 3 | 6 | 2 | 1 |
| Mulan | 2 | 4 | 2 | 1 |
| Werewolf | 2 | 5 | 2 | 1 |
| Hercules | 5 | 7 | 3 | 1 |
| Tin Woodman | 4 | 7 | 2 | 1 |
| Blackbeard | 4 | 5 | 2 | 2 |
| Zeus | 7 | 5 | 3 | 3 |
| Sun Wukong | 6 | 6 | 3 | 2 |
| Florence Nightingale | 1 | 3 | 1 | 1 |
| Medusa | 2 | 4 | 1 | 2 |
| Athena | 3 | 5 | 2 | 1 |
| Ra | 4 | 5 | 2 | 3 |
| Grim Reaper | 5 | 5 | 3 | 2 |
| Odin | 6 | 6 | 2 | 3 |
| Buddha | 7 | 8 | 3 | 1 |
