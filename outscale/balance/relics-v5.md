# OUTSCALE · Relics 5 and Legends 2

[Play a shop with seven newcomers](http://127.0.0.1:4173/?v=relics-5&day=2027-01-04) · [Open the Tortoise’s pack](http://127.0.0.1:4173/outscale/gauntlet/?v=legends-2&day=2026-12-24) · [Compare all 90 profiles](expansion-comparison.md)

Both modes use [proposal 8](../roster-v8.json) and [ratings v9](../ratings-v9.json). The 18 newcomers retain the [third trial’s prices and stats](expansion-v3.json). Anubis and Ra still cost $6 in play. The earlier [proposal 7](../prices-v7.json) was a price experiment. Relics 4 and Legends 1 retain the original 72 recruits, ratings v8, daily calendars and versioned saves.

## Team Draft

The [earlier trial](expansion.md) screened teams without relics. The [new 504-day calendar](relics-v5.json) uses the [Relics 4 rules](relics-v4.md) including $1 for +1 Tactics. Each $14 shop has eight inexpensive, six midrange and four premium recruits. Each day offers three relics and permits one purchase.

- All 504 distinct shops have a maximum that clears all three phases. The maximum ranges from 38.0 to 42.5 out of 45, with a median of 40.2. Every day has a strictly better use of each opening within 1.5 points of the best.
- Each relic opens a different competitive team that the other two offers and the unequipped shop cannot supply. A competitive team clears every phase and finishes within one point of the optimum. The median count rises from three unequipped teams to seven with the offers included. Every day still has a competitive unequipped team.
- Equipment raises the best score on 141 days and ties it on 37. Unequipped lineups alone win on 326 days. All 12 relics appear on an optimal team at least once. The calendar has 159 distinct trios.
- Every rolling week includes all 90 recruits, including weeks spanning the end of the calendar. Recruits appear 94–106 times each. No recruit, boss or relic repeats on adjacent dates. Kraken appears 156 times, Hydra 132, Fenrir 129 and Cthulhu 87.
- Each recruit features on at least one first-year all-green maximum. The [generator](generate-relics.mjs) discards the initial unconstrained shop before closing the cycle. For Poseidon, Merlin, the Sandman and Mowgli, the [coverage pass](relic-coverage.mjs) adapted earlier winning shops and moved displaced appearances to nearby dates. The same checks apply to every edited shop.
- The independent scorer matched all 89,555 retained assignments across 50,207,286 calls to the original Team Draft scorer. The sample takes one shop per encounter variant, including both openings, all affordable assignments and all 12 relics.

### Playtest watchlist

These are counts of dates, including ties and backup roles. They describe available choices, not player behavior.

| Recruit | Offered | Competitive | Optimal | Needed by every competitive team |
| --- | ---: | ---: | ---: | ---: |
| Albert Einstein | 103 | 48 | 5 | 0 |
| The Tortoise | 103 | 37 | 1 | 0 |
| Gilgamesh | 100 | 88 | 58 | 3 |
| Apollo | 96 | 58 | 31 | 0 |

Gilgamesh often reaches the maximum, though players have competitive alternatives on 97 of his 100 dates. The Tortoise has the narrowest winning role among the additions. Check whether players see the value of saving money with the two $2 specialists.

## Gauntlet

[Legends 2](../gauntlet/legends-2.json) uses the [revised offer distribution](gauntlet-distribution.md) and the tested passives, including Heavy Hitter for Jekyll and Hyde. The 28 dates alternate Fenrir and Cthulhu. All 90 recruits can fight on a five-win route. Each appears 4–9 times without consecutive offers. Every day has three viable opening picks, at least four winning opening pairs and random sweep odds below 0.05%. The last pack still draws from ten eligible recruits.

## Estimated ranks

Relics 5 keeps its original [score distributions](../estimates/relics-5.json). The [generator](estimate-ranks.mjs) now rebuilds [Relics 6](relics-v6.md) and [Reserve Five](booster.md). Legends 2 and regular Reserve Five keep their saved estimates. The generator uses a repeatable seed per mode and calendar position. Each row begins with the first observed score, followed by consecutive counts. Draft scores are in tenths. Gauntlet uses 76 times the number of wins plus points. Each row contains 10,000 simulated finishes. Repeated boards use the same row. The site only needs the stored counts.

The assumed mix is 40% casual, 45% regular, 12% experienced and 3% expert. Draft strategies commit to one mission at a time and compare 2, 3, 5 or 8 candidates. They estimate unfamiliar recruits by price. In Gauntlet, casual runs pick randomly. Other strategies use visible abilities and a noisy estimate of each hidden rating. For unfamiliar cards they start from 4, the midpoint of the rating scale. Casual and regular runs try one or two duos per fight. Experienced and expert runs preview up to three pairs and plan for the next boss. The mix is hypothetical.

Count only simulated scores strictly above the result. Round to the nearest whole percent, with halves rounding up and a minimum of Top 1%. The solver confirms the best possible result, which earns PERFECT · #1 even if many runs tied it. A result that beats every simulation but falls short of the true optimum earns Top 1%.

Across 5,040,000 Team Draft and 280,000 Gauntlet finishes, the median new ranks by exact original label were as follows.

| Old label | Relics 5 | Legends 2 |
| --- | --- | --- |
| Top 0.1% | Top 1% | Top 1% |
| Top 0.5% | Top 6% | Top 6% |
| Top 1.0% | Top 10% | Top 10% |
| Top 5% | Top 22% | Top 20% |
| Top 10% | Top 33% | Top 31% |

The adjusted Gauntlet model moved the median from Top 13% to Top 6% for results originally labeled Top 0.5%, and from Top 21% to Top 10% for the original Top 1%. The comparison holds for the same scores weighted by the previous sample as well as the new sample. The change affects the whole distribution. Some individual scores on boards 7 and 20 rank lower.

Both modes produced every whole percentage across their rotations. A single board can skip percentages because many runs share a score. Only 10 of 28 Gauntlet boards produced a simulated finish labeled exactly Top 1.0% under the original ranking. Each actual comparison uses the full board distribution. On challenge #6, Team Draft scores of 38.5 and 40.4 both showed Top 0.1%. They now earn Est. Top 1% and PERFECT · #1 respectively.

## Reproduce the checks

Run from the repository root. To regenerate the calendar separately, use the final two commands.

```sh
node --test outscale/expansion.test.mjs outscale/gauntlet.test.mjs outscale/relics-v4.test.mjs
node outscale/balance/audit-relics-v4.mjs --v5
node outscale/balance/verify-relics-v4.mjs --v5
node outscale/balance/generate-relics.mjs /tmp/relics-v5.json --v5
cmp /tmp/relics-v5.json outscale/balance/relics-v5.json
```
