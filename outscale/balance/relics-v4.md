# OUTSCALE Relics 4

[Play the three-relic draft](https://playoutscale.com/?v=relics-4&day=2026-12-23). Each New York date has one shared shop with 18 recruits, three relics and a $14 budget. Equip at most one recruit. Icarus’s Wings (+2 Speed), Nemean Lion’s Hide (+2 Defense) and Ariadne’s Thread now work in every phase and stay equipped when their bearer moves. Gungnir still needs a solo fighter. The Golden Fleece still needs a backup. Ratings remain hidden until lock-in.

Relics 4 is the default Team Draft with layout B on desktop and phones. Saves and challenge links include the relic and wearer when equipped. Earlier Tides drafts retain their own calendars, saves and challenge links.

## Which Thread?

The [comparison](compare-thread.mjs) used both 504-day calendars that predate the three-item experiment. On each date it paired the Thread with every possible pair of the 11 other relics. The same 55 trios shared recruits, missions, opening routes and budget across the two prices. The Wings and Hide were unlocked in both trials.

A competitive roster clears all three phases at 12 or higher and finishes within one point of the best. Count the roster once even if multiple assignments work. An exclusive roster qualifies with just one of the three relics and falls outside the competitive rosters of the unequipped control, which has its own maximum.

| Source | Thread | Trios with an exclusive Thread roster | Trios passing every shop check | Dates with a pass | Thread at maximum among passing trios |
| --- | --- | ---: | ---: | ---: | ---: |
| Tides 2 | $1, +1 Tactics | 15,687 | 35 | 17 | 0 |
| Tides 2 | $2, +2 Tactics | 4,260 | 13 | 9 | 0 |
| Relics 2 | $1, +1 Tactics | 13,817 | 174 | 57 | 0 |
| Relics 2 | $2, +2 Tactics | 4,808 | 53 | 28 | 4 |

Each row covers 27,720 combinations. The 55 combinations on a date are correlated. These counts measure how often existing shops can accommodate the Thread. They do not predict player purchases. Sol independently reproduced the counts and checked both variants against the original scorer across the 12 Relics 3 sample encounters. The $1 variant matched 39,475,614 scoreTeam calls and the $2 variant matched 36,830,622.

## Daily generation

The [generator](generate-relics.mjs) uses the original Tides 2 prices, ratings v8, all 12 encounter variants and the 8/6/4 mix of inexpensive, midrange and premium recruits. Seeded draws favor less frequent offers and recruits due to return. A recruit, boss or relic cannot repeat on consecutive days, including the wrap. All 72 recruits must appear in every rolling week. The [ordering pass](relic-order.mjs) spreads each relic across all three positions within one appearance.

Each shop requires an unequipped maximum of at least 38, a competitive unequipped team and an exclusive competitive team per item. At least one highest-scoring lineup must clear all three phases. Allow at most three assignments tied at the maximum and ten within one point. Count each bearer and purchase separately at its better opening. Both opening routes must have a strict win within 1.5 points. For every recruit there must be an all-green replacement within 1.3 points. The [audit](audit-relics-v4.mjs) checks these conditions and replays both openings for each near-best assignment. The [independent check](verify-relics-v4.mjs) uses the original Team Draft scorer on one shop for each of the 12 encounter variants.

## Selected calendar

**Use $1 for +1 Tactics.** In the matched checks the cheaper version fit twice as many dates across the two source calendars. At $2 for +2 Tactics, the Thread would match the Helm of Hades while avoiding its −1 Defense penalty. The cheaper Thread leaves a choice between a small bonus and a bigger one with a drawback. The unlocked Hide still has this advantage over Achilles’ Armor at equal prices, so the exclusive-roster check prevents those two from appearing together.

Sol also audited two separately generated 504-day rotations. Both passed all daily shop checks. The winning-phase columns count dates when a top-scoring lineup put the Thread in that phase. The calendars were screened separately, so the difference in win rates alone cannot establish a price effect.

| Thread | Offers | Wins | Required | Opening / middle / finale wins | Days with an equipped optimum | First-year recruit winners |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| $1, +1 Tactics | 141 | 9 | 8 | 2 / 3 / 4 | 184 | 72/72 |
| $2, +2 Tactics | 103 | 6 | 5 | 0 / 3 / 3 | 222 | 71/72 |

The $2 calendar gives equipment more wins overall. Poseidon never reaches its first-year maximum. The selected $1 rotation lets the Thread compete in all three phases and keeps every recruit represented. The Thread appears 47 times in each display position.

[Try a Thread shop](https://playoutscale.com/?v=relics-4&day=2026-12-29) · [Frozen calendar](relics-v4.json) · [Rules](../relics/rules.js)

- Sol verified all 504 unique shops. Each has three different offers, three exclusive competitive rosters, an all-green optimum and a competitive unequipped team. There are 159 distinct trios. All 72 recruits appear in a first-year all-green optimum.
- Against the same shops without equipment, the median number of competitive rosters rises from 3 to 7. The median best score rises from 40.1 to 40.3 out of 45. Best scores range from 38.0 to 42.5.
- An equipped lineup is optimal on 184 days (36.5%). It strictly improves the maximum on 129 dates and ties an unequipped lineup on 55. Only unequipped teams win on 320 dates.
- Sol matched all 85,898 retained assignments in the independent sample across 49,434,552 original scorer calls. This includes 10,533 assignments with the Thread.
- A separate attempt to keep the Tides 2 encounter order stalled on the last three dates. The selected rotation lets the encounter schedule vary while keeping consecutive bosses different. Kraken appears 157 times, Hydra 129, Fenrir 127 and Cthulhu 91. Five rolling weeks include just two bosses. Compare relics on matched drafts before attributing differences to a rule.

Wins include ties at an all-green optimum. Required means every such optimum uses that relic.

| Relic | Offers | Wins | Required |
| --- | ---: | ---: | ---: |
| Icarus’s Wings | 140 | 14 | 9 |
| Mímir’s Draught | 141 | 28 | 17 |
| Nemean Lion’s Hide | 114 | 5 | 4 |
| Gungnir | 128 | 2 | 0 |
| Ariadne’s Thread | 141 | 9 | 8 |
| Excalibur | 126 | 4 | 2 |
| Achilles’ Armor | 113 | 7 | 5 |
| Helm of Hades | 110 | 2 | 0 |
| Golden Fleece | 126 | 2 | 2 |
| Megingjörð | 136 | 26 | 11 |
| Pandora’s Box | 138 | 38 | 28 |
| Philosopher’s Stone | 99 | 48 | 42 |

**Astra’s assessment before launch** — Ready for local playtesting. Watch whether players skip equipment, buy the Stone on sight or can predict which phase benefits most from the Thread. Offer frequency, boss distribution and strength still vary. The next calendar pass should test a more even encounter schedule, more chances for the weaker items to win and a higher share of equipped optima.

## Reproduction

Run from the repository root. The optional final argument after `--v4` selects the Thread price and the matching Tactics bonus. Omitting `--v4` retains the Relics 2 generator.

```sh
node outscale/balance/compare-thread.mjs
node outscale/balance/compare-thread.mjs relics-v2.json
node outscale/balance/generate-relics.mjs /tmp/one.json --v4 1
cmp /tmp/one.json outscale/balance/relics-v4.json
node outscale/balance/generate-relics.mjs /tmp/two.json --v4 2
node outscale/balance/audit-relics-v4.mjs /tmp/two.json 2
node outscale/balance/audit-relics-v4.mjs
node outscale/balance/verify-relics-v4.mjs
node --test outscale/relics-v4.test.mjs
```
