# OUTSCALE Team Draft shop trial

**Tides 2 uses the all-green replacement rule at the original limit of ten.** It removes unavoidable recruits when the goal is to clear all three phases. Raising the assignment limit to 20 adds more choices, but makes a straightforward three-pick strategy more successful at clearing. “Published” below refers to the original Tides 1 control. Equipment remains an offline experiment.

## What changed

We used the [published calendar](tides.md) as the control. We regenerated three calendars with the same random seeds, encounters, dates, $14 budget, 18 slots, prices, ratings, rotation rules and first-year coverage procedure. Changing a rule changes later draws. The regenerated shops differ even on dates that already passed the new rules.

- **Green** requires an all-green team within 1.3 points of the best score that excludes each recruit in turn. The existing rule allows the replacement team to miss a phase.
- **20** raises the cap from 10 to 20 assignments within one point, including assignments that miss a phase. As in Tides 1, we count an assignment at its better opening.
- **Both** combines these rules.

A **competitive team** clears each phase at 12 or better and finishes within one point of the maximum. We count distinct sets of recruits. Moving them between phases, changing the opening or equipping an item does not create another team.

## Results across the 504 dates

| Measure | Published | Green | 20 | Both |
| --- | ---: | ---: | ---: | ---: |
| Candidates tried before coverage adjustments | 40,338 | 112,662 | 8,698 | 14,171 |
| Days with an all-green optimum | 504 | 504 | 504 | 504 |
| Different recruits in first-year all-green optima | 72 | 72 | 71 | 72 |
| Median maximum out of 45 | 39.9 | 39.9 | 39.9 | 40.0 |
| Median competitive teams | 4 | 5 | 7 | 8 |
| Days needing a particular recruit to clear | 130 | 0 | 94 | 0 |
| Days needing a particular recruit to compete | 356 | 252 | 280 | 188 |
| Days with different competitive price splits | 349 | 410 | 407 | 464 |
| Days with competitive teams both with and without a $6–$7 card | 232 | 284 | 301 | 351 |
| Days with a three-recruit all-green optimum | 475 | 470 | 417 | 397 |
| Simple picks clear | 362 | 389 | 402 | 416 |
| Simple picks clear within one point | 136 | 146 | 142 | 153 |
| Simple picks hit the exact maximum | 67 | 43 | 62 | 44 |

**Simple picks** take the strongest available solo recruit costing at most $5 and within the remaining budget. Pick the finale first, then the middle, then the better opening. Break ties by lower price and then ID. This test uses exact hidden ratings. It measures how far a player with perfect knowledge could get without planning ahead. It cannot measure how obvious an answer feels.

All four calendars kept the 8/6/4 price mix, no consecutive repeats and full coverage in every seven-day window including wraparound. The limit-only calendar missed Medusa in first-year all-green optima. Boss preferences persisted. With both changes, pursuit led on 98 of 126 Fenrir days and outflanking led on 103 of 126 Hydra days, compared with 102 and 97 today.

### First year and remaining dates

The first 365 dates run from December 23, 2026 through December 22, 2027. The final 139 dates end May 9, 2028 and have no first-year coverage substitutions. Each cell shows year / remaining dates.

| Measure | Published | Green | 20 | Both |
| --- | ---: | ---: | ---: | ---: |
| Median competitive teams | 4 / 4 | 5 / 5 | 8 / 7 | 7 / 8 |
| Days needing a recruit to compete | 256 / 100 | 182 / 70 | 203 / 77 | 141 / 47 |
| Simple picks clear | 257 / 105 | 276 / 113 | 296 / 106 | 300 / 116 |
| Simple picks hit the maximum | 49 / 18 | 30 / 13 | 41 / 21 | 34 / 10 |

## Optional equipment

On the same shops, offer boots (+1 Speed) and a shield (+1 Defense) beside the 18 recruits. Buy at most one from the shared budget and equip one recruit, capping the rating at seven. Compare a $1 price with $2 for the same effect. Recompute the score and lead order for both openings. This tests two specific stat boosts with no item rotation.

On the published December 24 Fenrir draft, Shere Khan, Beowulf and the Tin Woodman cost $13 and score 37.6. Boots on Shere Khan raise that to 38.4, within 0.3 of the best team with Minotaur. This offers a different finale choice, though it still rewards picking Shere Khan.

| Calendar | Price | Median competitive teams | Days with a new competitive team | Days with a required recruit to compete | Days the maximum rose | Days lacking an all-green optimum |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Published | $1 | 8 | 448 | 249 | 83 | 10 |
| Published | $2 | 5 | 115 | 351 | 2 | 0 |
| Green | $1 | 9 | 442 | 175 | 65 | 0 |
| Green | $2 | 5 | 126 | 232 | 0 | 0 |
| Both | $1 | 13 | 476 | 122 | 83 | 3 |
| Both | $2 | 8 | 246 | 185 | 2 | 0 |

A new competitive team has a set of recruits that did not qualify before equipment. Every date in all six tests retained a competitive unequipped team. On Green, a $1 purchase and no purchase both competed on 475 dates, including 128 of the final 139. The $1 items raised the maximum on 46 of the first 365 and 19 of the remaining 139. Buying an item was necessary for that exact maximum on those days. Some other calendars lost all-green optima when equipment raised the score of a team missing a phase. Any version with items should check its best score with equipment included.

## What to playtest

If equipment returns to scope, try Green with and without $1 equipment on matched Fenrir shops, alternating which version players see first. Keep ratings hidden. Ask whether they changed a recruit to afford equipment, whether the bonus made sense after lock-in and which version they would play again. A $1 item can turn an otherwise awkward budget into a choice. It can also feel like a routine way to use the last dollar. A solver cannot distinguish those experiences. Show the actual contribution on reveal. A +1 rating can have a smaller effect at higher ratings.

Keep 18 recruit slots when expanding. A nine-recruit batch of four cheap, three mid and two premium cards preserves the current proportions. At 90 recruits, an even rotation offers a given character every five days on average, up from four. Seven days provide at most 56 cheap, 42 mid and 28 premium slots. Rotation flexibility falls before reaching those limits. Update the 72-card loader for a new version, revisit weekly coverage as the roster grows and repeat the screen with the actual new profiles. This trial uses the existing 72.

## Reproduce

Run from the repository root with Python 3.13. The [trial](shop_trial.py) reads both frozen calendars at the limit of ten and regenerates the two twenty-assignment variants in memory. No command below writes a calendar.

```sh
python3 -B outscale/balance/shop_trial.py --items
python3 -B outscale/balance/shop_trial.py --green --items
python3 -B outscale/balance/shop_trial.py --limit 20
python3 -B outscale/balance/shop_trial.py --green --limit 20 --items
```

A separate check enumerated both openings on the first shop of each of the 12 variants for the published and combined calendars. The playable solver matched the full score histograms from 5,904,144 exhaustive scoreTeam calls. Competitive team counts at all three prices, increases in the maximum and all-green optimum flags agreed with an independent enumeration that also scored 11,420,472 equipped options using the playable scorer with adjusted fits.
