# OUTSCALE Relics 2

**Playtest locally.** Run `npm run dev` and open [today’s shop](http://127.0.0.1:4173/outscale/relics/?v=relics-2). Use the arrows beside the date to move a day at a time. The practice draft uses the Team Draft shop, sticky controls, playback and results. Select a relic above the recruit grid to inspect it and choose its bearer. The [original relic trial](relics.md), Tides calendars, saves and challenge links are unchanged. This practice version stays out of Pages and has no persistent saves or sharing.

Two relics appear beside 18 recruits. Spend up to $14 on the team and at most one relic. Draft its bearer before buying. Change the bearer, swap relics or remove the purchase before lock-in. Removing the bearer or breaking a grouping requirement refunds the purchase. Ratings stay hidden until lock-in, when the report compares your score with the same lineup unequipped.

## Decision

**Keep two daily offers for playtesting.** Sol verified the scoring and calendar. Astra judged the result ready for a local trial and flagged the gap between relics, uneven boss results and a bias in which item appeared first. The display now balances both positions. The next question is whether players learn to buy the Stone or Box on sight and ignore the Fleece or Helm. These counts measure solver opportunities. We have no player pick rates yet.

Try [Fenrir with the Stone and Excalibur](http://127.0.0.1:4173/outscale/relics/?v=relics-2&day=2026-12-24), [Hydra with Gungnir and the Fleece](http://127.0.0.1:4173/outscale/relics/?v=relics-2&day=2026-12-25) and [Cthulhu with the belt and helm](http://127.0.0.1:4173/outscale/relics/?v=relics-2&day=2026-12-26). Ask who the player would replace to afford the item, what they think it changes and whether they would skip both. After lock-in, ask them to explain the gain or loss.

## Results across 504 shops

A competitive team clears every phase at 12 or higher and finishes within one point of the best. Count a recruit set once regardless of assignments, openings, relic or bearer. The control removes equipment from each newly generated shop and recomputes its own maximum. These shops were screened for equipment, so the control differs from published Tides 2.

| Measure | Same shops without items | Relics 2 |
| --- | ---: | ---: |
| Median maximum /45 | 39.95 | 40.1 |
| Maximum range | 38.0–42.3 | 38.0–42.5 |
| Median competitive teams | 4 | 7 |
| Days requiring a specific recruit to compete | 372 | 176 |
| Days with a competitive team using a $6–$7 recruit | 426 | 433 |

- All 504 have an all-green maximum and a competitive unequipped team. Both offers enable at least one new competitive recruit set exclusive to that relic on every date. On 24 dates they also share a new set.
- An equipped team reached the maximum on **249/504 days (49.4%)**. Buying raised the maximum on 202 days. Equipped and unequipped all-green teams tied on 47 days. Only unequipped teams won on 255 days. The generator explicitly favors an equipped optimum on about half of dates.
- All 72 recruits appear in every rolling week and in at least one first-year all-green optimum. Each appears 122–130 times. Buddha was competitive just 6 times in 124 offers, Tesla 10 in 129. Ra appeared in an all-green optimum 88 times in 127 offers.
- All 504 recruit sets are distinct. Each relic appears 84 times, split 42/42 between the two display positions. The daily draw used 64 of 66 possible pairs. The most frequent pair was Pandora’s Box and the Stone on 27 days.

The first 365 dates run December 23, 2026 through December 22, 2027. The remaining 139 end May 9, 2028. Both periods participated in generation and refinement. The later dates measure consistency within the calendar.

| Dates | Days | Equipped wins including ties | Ties with plain | Unequipped only | Forced recruit before → after |
| --- | ---: | ---: | ---: | ---: | ---: |
| First year | 365 | 181 | 34 | 184 | 270 → 128 |
| Remaining dates | 139 | 68 | 13 | 71 | 102 → 48 |
| Kraken | 126 | 82 | 17 | 44 | 105 → 49 |
| Cthulhu | 126 | 40 | 2 | 86 | 91 → 39 |
| Hydra | 126 | 71 | 20 | 55 | 80 → 37 |
| Fenrir | 126 | 56 | 8 | 70 | 96 → 51 |

## Item results

Wins count dates with an all-green maximum using the relic, including ties. Required counts dates on which every all-green maximum uses that specific relic. Each row has 84 offers. Every item was competitive every time it appeared by design.

| Relic | Cost | Effect | Wins | Required |
| --- | ---: | --- | ---: | ---: |
| Philosopher’s Stone | $1 | +2 to every stat tied for lowest | 61 | 57 |
| Pandora’s Box | $2 | +3 Power, −2 Intelligence | 51 | 43 |
| Megingjörð | $2 | +2 Power | 27 | 17 |
| Ariadne’s Thread | $1 | +2 Tactics in the middle | 26 | 19 |
| Mímir’s Draught | $2 | +2 Intelligence, −1 Combat | 25 | 19 |
| Icarus’s Wings | $2 | +2 Speed in the opening | 24 | 22 |
| Nemean Lion’s Hide | $2 | +2 Defense in the finale | 10 | 5 |
| Achilles’ Armor | $2 | +2 Defense, −1 Speed | 10 | 10 |
| Excalibur | $2 | +1 Power, +1 Combat | 6 | 4 |
| Gungnir | $2 | +2 Combat alone | 5 | 2 |
| Helm of Hades | $2 | +2 Tactics, −1 Defense | 3 | 1 |
| Golden Fleece | $1 | First backup in the bearer’s phase earns ¼ fit instead of ⅛ | 2 | 2 |

Ratings clamp to 1–7. Recalculate the lead after changing stats. The Fleece works on a group of two or more, regardless of which member wears it. Apply its multiplier before rounding and the 15-point cap. For the next balance study, compare a $2 Stone, a smaller Power boost on the Box and stronger backup support from the Fleece on these same shops before regenerating.

## Generation and checks

The [seeded generator](generate-relics.mjs) keeps the Tides 2 encounter schedule, v8 ratings, proposal 6 prices with the two Tides discounts and the 8/6/4 price mix. It draws recruits using recency, frequency and weekly coverage, tries compatible relic pairs and ranks passing combinations with a seeded random component. Neither a boss, recruit nor relic repeats on adjacent days, including the wrap. Everyone sees the same [frozen pair and shop](relics-v2.json) on the same New York date.

The search tried 485,707 candidate shops before a final pass that can change the offers and swap one same-tier recruit per date. It retained a minimum unequipped maximum of 38 and screened the combined options for a maximum of at least 38 with an all-green solution, at most three ties for best and at most ten assignments within one point. Count each assignment at its better opening, including missed phases and every legal bearer separately. Both openings must have a strict win within 1.5 of best. Every recruit must be replaceable within 1.3 with all phases green.

A first search allowed both relics to qualify via the same new roster. Only 354 dates had an exclusive team for each. Requiring both exclusive teams raised that to 504. The [audit](audit-relics.mjs) compares the generated schedule against the playable scorer for every near-best assignment. The [independent verifier](verify-relics-v2.mjs) made 42,371,466 exhaustive scoreTeam calls on the first shop of each encounter variant, testing both routes, all 12 relics and no purchase. All results in the solver’s retained range matched. The 36.5 cutoff covers every screen because a maximum of at least 38 is guaranteed.

```sh
node outscale/balance/generate-relics.mjs /tmp/relics-v2-rebuilt.json
cmp /tmp/relics-v2-rebuilt.json outscale/balance/relics-v2.json
node outscale/balance/audit-relics.mjs
node outscale/balance/verify-relics-v2.mjs
node --test outscale/relics-v2.test.mjs
npm run check
npm test
```
