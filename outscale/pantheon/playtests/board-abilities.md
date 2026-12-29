# OUTSCALE · Board ability trials

[Card text and answers](../board-abilities.md) · [Board design](../board-design.md) · [Previous board and deck tests](board-and-decks.md)

**First human test.** Bring exactly ten fighters each and play on the same 7×7 board with five active per side. Give each fighter one signature charge. Energy buys deployments. A signature takes the fighter’s order unless it is one of three passives. Keep the last recruitment at round 12 for this test.

The best test of the new abilities is a contested finish. Let Mulan choose a diagonal, give a defender a chance to call the landing square, and ask each player to explain what happened. Then try a marked goal under Odin’s spear. A player should see the danger before committing a move.

## Do abilities change who wins?

In **43,200 matched comparisons**, I switched off one side’s signatures while leaving both lineups, stats, seats and strategy scripts unchanged. Restoring the signatures changed the win, loss or draw in 10,878 cases (25.18%). The tested side got a better result in 7,131 and a worse one in 3,747. With a draw worth half a point, the net gain was **7.33 percentage points**. A poorly timed skill can cost a winning move.

This is a comparison against a side with its powers disabled. To measure each power separately, I also switched off just that ability on one side in deals where the fighter was in its deck. The paired results include games where the hero never entered play. The usage column counts the share of deployed copies that activated across both seats in the full-power games. The last column measures change in match points per 100 games. Small differences can easily come from the sample and the bots’ decisions.

| Fighter | Used when fielded | Compared games | Result changed | Net points per 100 |
|---|---:|---:|---:|---:|
| David | 48.2% | 25224 | 7.4% | +1.47 |
| Robin Hood | 43.0% | 25630 | 7.9% | +1.35 |
| Leonidas | 65.5% | 25087 | 8.4% | +0.72 |
| Mulan | 38.9% | 25092 | 5.3% | +0.77 |
| Werewolf | 18.7% | 25741 | 1.0% | +0.12 |
| Hercules | 29.6% | 25485 | 3.2% | +0.76 |
| Tin Woodman | 49.0% | 25636 | 3.6% | +1.25 |
| Blackbeard | 23.4% | 25715 | 1.6% | +0.43 |
| Zeus | 66.6% | 25753 | 4.9% | +1.44 |
| Sun Wukong | 49.9% | 24963 | 3.8% | +0.49 |
| Florence Nightingale | 28.8% | 25533 | 4.5% | -0.01 |
| Medusa | 73.2% | 25242 | 8.7% | +0.05 |
| Athena | 32.5% | 25741 | 5.6% | +0.21 |
| Ra | 26.6% | 25043 | 4.3% | +0.90 |
| Grim Reaper | 70.2% | 25769 | 6.1% | +0.81 |
| Odin | 89.6% | 24870 | 6.2% | +1.55 |
| Buddha | 23.4% | 25476 | 1.2% | +0.39 |

**How to use the table.** Medusa changed the result often, almost equally in both directions. Florence was cheap to deploy, but the scripts gained little by giving up her movement to heal. Werewolf rarely survived a qualifying knockout while wounded. A follow-up changed Florence to a two-heart group heal and let Werewolf heal on an adjacent enemy death while wounded. Across 19,800 games per version, neither change gave a clear improvement. Try both original cards with human players.

## Pace and tactics

Each row below covers 22,500 games. The strategy columns are outright win rates against the other two styles with draws in the denominator. The draw rate and round counts include mirrors. The Robin deal guarantees him in both openings. The shuffled deal picks the captain at random, so decks may omit Robin altogether.

| Opening and rule | Rush | Buildup | Defense | Draw | Median rounds | 90% finished by |
|---|---:|---:|---:|---:|---:|---:|
| Robin, abilities off | 46.4% | 49.6% | 51.9% | 1.72% | 13 | 18 |
| Robin, one charge | 45.2% | 48.9% | 52.9% | 2.25% | 14 | 18 |
| Shuffled, abilities off | 56.5% | 47.0% | 44.5% | 1.58% | 11 | 18 |
| Shuffled, one charge | 55.7% | 47.2% | 44.6% | 2.00% | 11 | 18 |
| Shuffled, pay 1 energy per active skill | 55.0% | 46.5% | 46.1% | 1.96% | 11 | 18 |
| Shuffled, recharge after sitting out a round | 55.3% | 47.1% | 44.6% | 2.29% | 11 | 18 |
| Shuffled, Mulan cannot score diagonally | 55.1% | 47.5% | 44.8% | 2.06% | 11 | 18 |
| Shuffled, form four up to two steps out | 48.4% | 57.7% | 41.5% | 2.02% | 11 | 18 |
| Shuffled, deploy through round 20 | 53.2% | 41.7% | 41.2% | 10.54% | 11 | 20 |

- **One charge limits overlapping effects.** With shuffled captains, both players together used 5.29 active skills a match. Recharging raised that to 7.50. The share of rounds with at least two active skills rose from 10.5% to 16.6%. Passives are excluded from those counts. No elapsed time or comprehension was measured.
- **Keep the diagonal finish for now.** Removing it changed the rush win rate by 0.59 percentage points in the shuffled trial. Preview both exits while Mulan has her charge. A defender can contest either one.
- **A buildup can threaten space while waiting.** With shuffled captains, setting a target of four fighters and allowing them to stage one square out gave buildup 48.6%. Two squares gave it 57.7%. The script could intercept early and released by round seven. Check how a human defender adjusts.
- **The last call still matters.** Keeping deployment open through round 20 led to 21.4% draws in shuffled defense mirrors. Closing after round 12 brought those to 4.9%. Allowing 22 rounds with recruitment throughout brought overall draws to 2.9%, with 90% finished by round 21.
- **Opening cards need a closer look.** In a separate 22,500-game set, I promoted each possible captain in turn within the same ten cards, swapping them with the first card on one side. David gave the largest estimated lift (+2.79 points per 100 eligible games). Florence gave +2.01 and Robin −0.03. The first two cost one energy. The Robin-versus-shuffled rows also change who is in the deck. They cannot isolate a captain bonus.

## Six Mythics in one deck

Use all six Mythics with Robin, David, Mulan and Florence. Swap seats against each lineup below. Both sides name Robin captain. Each cell gives the six-Mythic deck’s points per 100 games over 19,800 games. Each win earns one and a draw earns half.

| Rival | Original ranges, powers off | Original ranges, powers on | Revised ranges, powers off | Revised ranges, powers on |
|---|---:|---:|---:|---:|
| Inexpensive | 63.0 | 61.2 | 56.6 | 55.7 |
| Formation | 47.4 | 48.5 | 46.9 | 49.4 |
| Fast | 62.2 | 61.0 | 58.8 | 57.6 |
| Shuffled with Robin | 52.7 | 52.8 | 49.3 | 50.6 |

- **Inexpensive** brings Robin, David, Leonidas, Mulan, Werewolf, Hercules, Tin, Blackbeard, Florence and Medusa. This is a test lineup. Starter ownership is undecided.
- **Formation** brings Robin, Leonidas, Werewolf, Hercules, Tin, Athena, Ra, Florence, Zeus and Wukong.
- **Fast** brings Robin, David, Mulan, Florence, Werewolf, Medusa, Athena, Blackbeard, Leonidas and Ra.

The original low-cost lineup had one basic attack reaching three squares. The six-Mythic lineup had four. Giving Blackbeard range 3 and Ra range 2 narrowed that gap. The six-Mythic deck still had an advantage against the inexpensive deck. Replacing Medusa with Athena brought the Mythic score to 54.8%. Replacing Blackbeard with Athena raised it to 59.3%. Test more accessible decks before changing rarity rules.

## How the trial was run

- **Controls.** The simulator reproduced the previous ten-card control’s six matchup totals, round histograms and deployment counts across 22,500 games. Targeted checks cover all 17 signatures, contested steps, healing through a finisher, rescue before movement, marked crossings and single-use charges.
- **Main comparison.** 450,000 scripted match runs. Each of ten conditions used two deal rules and 2,500 seed pairs (141001–143500) for all nine ordered pairings of rush, buildup and defense. Reused seeds keep the same shuffles and bot variations. Some conditions repeat identical games. The fee variant buys recruits first and can spend banked energy after R12. The repeat variant recharges after one intervening round. The extra captain variant moves the first affordable ranged card to the front if present.
- **Other deals.** The single-power comparisons use 4,800 seed pairs (144001–148800), all nine strategy pairings and a tested seat alternating by seed and matchup. The fixed decks use 1,100 seed pairs (149001–150100) in each seat assignment. Captain swaps use seeds 159001–161500. The two support variations use 162001–164200. Earlier tuning used separate deals.
- **Behavior.** Each side first plans an ordinary turn with the [earlier scripts](board-and-decks.md#how-to-read-the-trial). It then considers eligible skills, visible threats and committed friendly damage. It can avoid a warned column. Scripts see their own hand and the starting board. They cannot see opposing orders. They use local rules, do not search future turns and may waste a charge or overlook a better movement. They choose recruits mainly by stats.
- **Revision history.** The early square-only spear hit 74 times in 3,594 uses. Adding an immediate strike and warning the whole file gave Odin a reason to choose a target even when everyone dodges. Other revisions included a surviving Ra’s rescue without paying hearts, diagonal lightning chains, and Athena’s shield lasting through the following round. Several changes were bundled. Use small per-card effects to choose what to playtest next.

The [73 additional fighters](../collection-ideas.md) joined the later [90-fighter study](full-roster.md). See the [full trial stats](fighter-results.md). Check movement clarity, phone readability, match time and the appeal of each ability with people before treating any of these figures as balance targets.
