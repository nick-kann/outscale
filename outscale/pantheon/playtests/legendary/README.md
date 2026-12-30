# Pantheon · Six Legendary signatures

Across 382,068 simulated games, I found no evidence of a broken interaction among the 24 duos retested. The first human check should be Hermes’s two-order cost. The experimental engine keeps the current 90 fighters, all six Mythic signatures, and the original stats. It tests Earthshaker, Divine Phalanx, Wings of Olympus, Bifröst, God of War and Army of the Underworld. This is a simulation study on OUTSCALE 7d8efcd. The [v3 board](../../board-design.md#legendary-signatures) adopts all six tested designs. The scores below are from the original experiment. A separate 8,010-game integration check exercised all 90 charges on v3.

[Rules and reproduction](plan.md) · [All 90](heroes.csv) · [All 4,005 pairs](all-pairs.csv) · [Controlled pairs](interaction.csv) · [Old and new](before-after.csv) · [Example exchanges](../effect-fixtures.json)

## Which abilities changed results?

In the broad screen every fighter spent a charge at least once. The opening-pair side won 66,372 of 144,180 games, drew 10,910 and lost 66,898. In the controlled comparisons, each hero captained 1,800 distinct deals, with both seats played once per version. The opposing deck excluded their mirror. The remaining five reworks stayed active. Each score is wins plus half of draws per 100.

| Fighter | Broad deck score | Old as captain | New as captain | Change ± approximate 95% half-width |
|---|---:|---:|---:|---:|
| Hades | 53.05 | 48.62 | 51.54 | +2.92 ± 1.82 |
| Hercules | 50.58 | 52.96 | 50.19 | −2.76 ± 1.08 |
| Heimdall | 50.21 | 48.12 | 49.10 | +0.97 ± 0.83 |
| Ares | 49.99 | 49.43 | 49.03 | −0.40 ± 1.20 |
| Athena | 48.80 | 48.11 | 48.29 | +0.18 ± 1.46 |
| Hermes | 47.36 | 44.33 | 43.85 | −0.49 ± 1.52 |

**Hades** improved the most. He selected both shades in 46.5% of his casts, dealing an average of 2.20 hearts per activation overall. Occupied graves, line of sight and revivals limit what he can do. The two shades cannot cross or stay on the board.

**Hercules** gave up a guaranteed five-damage hit. Of 17,670 casts, 5,509 successfully pushed and 1,640 lined up a collision. Some of the rest were lethal. At 50.19 with the new punch as captain he has room to keep the positional play.

**Heimdall** contested a runner in 5,285 of 6,569 casts. That measures the bot's aim, not the number of games saved. The runner can try again. The split-lane example shows one crossing still winning the match.

**Ares** spent his charge in 64.0% of deployments as captain, up from 7.7%. In the full screen 36.7% of casts dealt no heart damage. Six casts out of 14,529 reached the theoretical six-heart maximum. A player should be able to tell which targets actually dealt or received damage.

**Athena** passed the second shield in 2,894 of 10,540 casts. The main question for players is whether they can coordinate their final positions without giving away an attack or a crossing.

**Hermes** needs a human timing check. In 10,800 additional games, the same 1,800 new deals played in both seats scored 46.82 with the charge disabled, 45.04 with ordinary use and 43.57 with higher priority. Higher priority raised use from 27.6% to 56.9% of deployments. Ordinary use versus disabled was −1.78 ± 1.20. Extra priority versus ordinary use was −1.47 ± 1.55. That is evidence to investigate how the bot spends two orders. It leaves room for a player to get more out of switching flanks.

## Do the Mythics still stand out?

I would keep the big moments distinct. Buddha can hit every established enemy. He took hearts off all five in 5,356 out of 23,328 casts. Zeus damaged three in 7,185 of 19,130, with 4.91 hearts per cast. Wukong reached seven hearts and Odin reached eight across his initial and delayed hits. These are observed results after protection and overkill. Ares, Hercules and Hades peaked at six, five and four respectively.

Ra returned a real ally 14,962 times. The Grim Reaper's shot reduced its target to zero in 18,239 of 18,606 activations before any rescue. Those two have a different kind of impact. Ra's lasting rescue matters more for a crossing than any number of temporary shades. A human playtest should check whether it feels that way.

## Testing combinations

The broad screen included all 4,005 unordered pairs. An extra 74,736 games brought each duo involving a rework to 180 games. Across these 519 pairs, 29 never spent both charges in the same game. Focused retests used 24 selected duos with 432 fresh deals in both seats per setting. The estimates below give the opening side's score with both charges available, then each alone, then neither. Both fighters stayed in every deck.

| Duo | Both | First only | Second only | Neither | Interaction ± approximate 95% half-width |
|---|---:|---:|---:|---:|---:|
| Hercules + Zeus | 67.07 | 59.90 | 65.74 | 58.91 | +0.35 ± 1.77 |
| Hades + Zeus | 64.70 | 60.01 | 62.09 | 58.33 | +0.93 ± 2.49 |
| Ares + Zeus | 60.19 | 56.13 | 59.20 | 55.21 | +0.06 ± 1.75 |
| Hercules + Hermes | 50.52 | 52.89 | 51.27 | 52.49 | −1.16 ± 1.36 |
| Heimdall + Ra | 50.52 | 50.17 | 47.86 | 47.86 | +0.35 ± 1.42 |
| Hades + Anubis | 48.55 | 50.00 | 44.56 | 46.30 | +0.29 ± 3.42 |

All 24 approximate intervals for interaction included zero. The largest positive estimate belonged to Ares + Hades at +1.85 ± 2.20. Their combined score was 49.31. The strong Zeus results deserve attention as a separate matchup question. Hercules + Zeus still scored 65.74 with Earthshaker disabled. Nothing here calls for weakening the new punch.

**Counters** mattered. With varied draws, the Ares + Zeus lineup in the fixed lineup test scored 92.01 against shield formation and 38.89 against ranged defense. Hades + Zeus scored 74.31 and 40.28 against those same opponents. Every matchup used 288 games. Team composition and bot decisions changed together, so these are examples of answers. The tests cannot assign those differences to one fighter.

**Stronger search** used 144 Hard matches per duo. The scores were 72.22 for Buddha + Zeus, 64.93 for Hades + Zeus, 64.58 for Hercules + Zeus, 63.54 for Ares + Zeus, 59.03 for Buddha + Hercules and 47.92 for Hercules + Hermes. The approximate 95% half-widths are 7.4 to 8.5 points. Buddha + Zeus merits a separate look against adapted opponents. In the larger ability comparison those two together added −1.16 ± 1.90 points beyond their individual effects.

**Limits** include bot timing, rarely used abilities and the small opening samples outside the 24 retests. For example, Beowulf + Hades spent both charges only ten times in 864 fresh games with both available. No result rules out an undiscovered tactic or a better human defense. Keep the six designs under review, with no pair-specific nerf.

## Recheck with stronger play

The two Hard samples used the same lookahead search budget and independent deals.

| Pair | Hard score | Both spent in 144 games |
|---|---:|---:|
| Buddha + Zeus | 72.22 | 47 |
| Hades + Zeus | 64.93 | 54 |
| Hercules + Zeus | 64.58 | 66 |
| Ares + Zeus | 63.54 | 60 |
| Buddha + Hercules | 59.03 | 56 |
| Hercules + Hermes | 47.92 | 14 |

The extra-use trial on eight pairs gave the six new abilities more priority. Ares + Zeus led at 60.94 and Hercules + Hermes scored 44.79. The other six ranged from 47.74 to 58.39. These games changed selection policy only.

## Sample ledger

| Trial | Games |
|---|---:|
| All duos | 144,180 |
| Expanded coverage for the six | 74,736 |
| Old and new comparisons | 43,200 |
| Fixed opponents | 18,432 |
| Four ability settings | 82,944 |
| Hard lookahead, both samples | 864 |
| Higher priority for all six | 6,912 |
| Hermes priority check | 10,800 |
| **Total** | **382,068** |

The total counts matches, including seat swaps and repeated deals under different conditions. It excludes deterministic fixtures, smoke tests and search simulations.
