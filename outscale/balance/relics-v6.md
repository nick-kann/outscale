# OUTSCALE Team Draft · Relics 6

[Play Team Draft](https://playoutscale.com/team-draft) · [504 daily shops](relics-v6.json) · [Rank tables](../estimates/relics-6.json) · [Previous $14 calendar](relics-v5.md)

The shared budget is $15. Prices, [ratings](../ratings-v9.json), relic effects and phase scoring stay the same. A player can spend $5 on each of three recruits or save money for a backup or one relic. The version in each link selects the calendar, budget, saved lineup and rank table. Use `?v=relics-5` to reopen a $14 draft.

## Balance results

The new calendar uses the [daily screening rules](relics-v4.md) at $15. Each shop draws eight $2–$3 recruits, six $4–$5 recruits and four $6–$7 recruits. The search tested candidate shops and relic combinations together, then changed offers on selected days to give rarely winning recruits a place on an optimal team. The committed calendar fixes the order used by share codes.

| Measure across 504 shops | Relics 5 | Relics 6 |
| --- | ---: | ---: |
| Budget | $14 | $15 |
| Median best score out of 45 | 40.2 | 40.6 |
| Median number of competitive teams | 7 | 7 |
| Days with a competitive team for each of the three relics | 504 | 504 |
| Days with a competitive team without a relic | 504 | 504 |
| Days when equipment raises the best score | 141 | 115 |

A competitive team clears all three phases and finishes within one point of the best score. Count distinct sets of recruits. The separate limit of ten near-best assignments includes changes to placements, relics and wearers. Each opening has an advantage for at least one assignment within 1.5 points of the best. Every recruit can be left out of an all-clear lineup within 1.3 points of the best.

- All 504 shops are distinct. Each has an all-clear maximum between 38.8 and 42.8. Each relic offers a competitive team the other two relics and the unequipped shop cannot supply.
- Every rolling week offers all 90 recruits, including across the wrap. No boss, recruit or relic repeats on consecutive days. All 90 recruits appear on a top-scoring all-clear team in the first 365 days. All 12 relics appear on an optimal team during the cycle.
- Three $5 recruits are available on 411 days. They can form a competitive team on 83 days and reach the maximum on 52, including ties. Check how often people choose that split in playtests.
- The [rank simulation](estimate-ranks.mjs) uses the same [hypothetical player mix](relics-v5.md#estimated-ranks) and 10,000 runs per shop. These estimates use simulated scores only.

## Verification

The [daily audit](audit-relics-v4.mjs) checks every shop. The [independent scorer](verify-relics-v4.mjs) checked one shop for each of the 12 encounter variants, including both openings and all affordable purchases across the full relic catalog. All 671,686 retained assignments matched across 94,189,038 reference scoring calls.

Run from the repository root. The last command regenerates only the Relics 6 rank table.

```sh
node --test outscale/relics-v4.test.mjs outscale/estimates.test.mjs
node outscale/balance/audit-relics-v4.mjs --v6
node outscale/balance/verify-relics-v4.mjs --v6
node outscale/balance/estimate-ranks.mjs relics-6
```
