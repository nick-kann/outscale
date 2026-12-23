# OUTSCALE · Six stats versus seven

**Adopted for harbor-2.** The [72-card sheet](six-roster.md) fits the results card in three pairs. Power and Speed occupy the first row, Defense and Skill the second, Intelligence and Tactics the third. The six-stat version passed all puzzle checks on 605 regenerated dates. Premium cards lost some ground, and a few openings need more variety. The [Skill version](../shop.html?v=harbor-2) remains available alongside [Combat](combat.md). [Legacy harbor-1](../shop.html?v=harbor-1) retains seven.

## What changed

[Version 6](../ratings-v6.json) removes Support from every card. I adjusted retained ratings on 24 cards and kept the other 48 intact. Simply dropping the column left 11 recruits with an equal or cheaper alternative as strong in every remaining stat. The final 72 have distinct profiles and zero such cases. All prices, the 8/6/4 shop, budgets, [score rules and screening checks](README.md#what-we-tested) stayed fixed. Cthulhu remains a boss only.

[The six-stat encounters](encounters-v6.json) replace the 18 jobs that used Support. Each names what the recruit actually does. An evacuation can require finding a fast route, carrying a casualty or holding off attackers. Each calls for different abilities. One more job changed in Eclipse. In early tests restoring the mirrors beat destroying the lens on all 30 training dates. Shielding the mirrors and coordinating a strike on the lens produced eight wins for the first opening, 21 for the second and one tie.

## Former Support specialists

Here a close finish means the recruit can join a lineup within one point of the best. Each row uses identical 2027 shop appearances before screening. These are solver opportunities, not player pick rates.

| Recruit | Six-stat role | Offers | Best seven → six | Close seven → six |
| --- | --- | ---: | ---: | ---: |
| Florence Nightingale | Intelligence 5 for triage, Skill 4 for treatment, Tactics 3 for organizing the ward | 90 | 40 → 35 | 78 → 82 |
| Joan of Arc | Defense 5 and Tactics 5 to hold a line and rally a retreat | 93 | 21 → 27 | 66 → 71 |
| Rapunzel | Skill 5 for a precise lift, Intelligence 3 for choosing an anchor | 90 | 21 → 20 | 73 → 78 |
| Mowgli | Skill 4 to follow tracks and Tactics 4 to coordinate animals | 92 | 32 → 33 | 80 → 84 |
| Peter Pan | Speed 5 and Skill 5 to guide others through a dangerous flight | 88 | 34 → 27 | 62 → 68 |
| Santa Claus | Speed 7 for one-night delivery, Intelligence 5 for routing, Skill 4 for landings | 91 | 19 → 6 | 38 → 48 |
| The Snow Queen | Defense 5 and Skill 4 to shape a safe ice crossing | 92 | 28 → 13 | 55 → 50 |

The first four had Support as their sole highest rating. All four gained close finishes. Santa and the Snow Queen lose many outright wins. Give them clear opportunities in route planning and precision construction when designing the next encounters. Check whether players can anticipate these uses before seeing the numbers. There is no hidden rescue bonus.

## What the solver found

The [matched audit](six_matched.py) uses the same 18 cards, boss and budget on each date. The middle version uses v6 missions with the first six v5 ratings. This separates the effect of adjusting ratings from the effect of replacing jobs. The generator favors overlooked cards and limits repeat appearances. These raw draws include poor puzzles.

| Raw dates | Version | All green | All checks | Recruits in a best lineup | Forced picks |
| --- | --- | ---: | ---: | ---: | ---: |
| 2027 · 365 | Seven | 151 | 6 | 72 | 203 |
| | Six before adjusting ratings | 198 | 22 | 70 | 185 |
| | Six rebalanced | 205 | 19 | 72 | 151 |
| 2032 · 120 | Seven | 54 | 6 | 70 | 71 |
| | Six before adjusting ratings | 61 | 8 | 65 | 64 |
| | Six rebalanced | 72 | 8 | 69 | 55 |

Most of the improvement in raw all-green availability came from the mission changes. The ratings pass recovered roster coverage and reduced dependency on specific recruits. Raw six-stat shops also exceeded the limit of ten close assignments more often, on 295 versus 263 training dates. More teams can do well, which could make some drafts easier.

**Regenerate the shops when switching versions.** Rescoring the exact 365 shops selected for seven stats gave six stats just 288 all-green optima and 54 full passes. The corresponding all-green and full counts were 99 and 16 on the 2030 sample, then 93 and 11 in 2032. Never overwrite previously played puzzles.

The [screened audit](six_screen.py) gives each version the same candidate stream and up to 576 tries per day. These draws use uniform sampling within price tiers. Only 2027 informed tuning. The 2030 sample repeats the historical v5 check. The first 120 dates of 2032 were held back until the candidate was frozen.

| Regenerated sample | Version | Candidates tried | All green | All checks | Median /45 | Forced picks | Best / close recruits | Affordable / premium days |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 2027 | Seven | 20,503 | 365 | 360 | 38.9 | 215 | 72 / 72 | 273 / 289 |
| | Six | 12,995 | 365 | 365 | 39.1 | 186 | 72 / 72 | 299 / 251 |
| 2030 | Seven | 6,857 | 120 | 120 | 38.9 | 59 | 58 / 72 | 90 / 96 |
| | Six | 5,068 | 120 | 120 | 39.1 | 58 | 63 / 72 | 103 / 90 |
| 2032 | Seven | 6,610 | 120 | 118 | 38.9 | 74 | 58 / 70 | 80 / 91 |
| | Six | 4,937 | 120 | 120 | 39.1 | 53 | 59 / 72 | 101 / 86 |

An all-green optimum scores at least 12 in each phase. A forced pick appears in every close lineup that day. Several can occur together. Affordable teams spend only on $2–$5 cards. Premium teams include at least one $6–$7 pick. Both can be close on the same date.

**Fixed Kraken at $14.** Both versions have the same unique best team, Santa Claus / Dracula / King Arthur, scoring 14.3 + 12.3 + 12.0 = 38.6. The other opening reaches 37.5. Both versions have ten close assignments. Santa is required within one point but replaceable within 1.3. In v6 the evacuation tests Speed and Intelligence equally.

## What still needs work

- Premium teams competed on 251 of 365 dates versus 289 previously. Ra made a close lineup just five times in 71 appearances. Neither Ra nor Anubis made a best lineup in either shorter screened sample. Test encounters that reward sustained force and protection before raising their numbers further.
- Achilles competed on 95 of 102 appearances, yet only four dates required him. Watch for an obvious default pick in playtests. Check whether people find Rapunzel and Mowgli useful as inexpensive second picks. They made just two and three best lineups respectively in the screened training year.
- Cthulhu’s signal opening won all ten times in each shorter screened sample. A small score gap alone cannot ensure two interesting choices. Revisit the feint opening.
- Keep v5 saves and links pinned to `harbor-1`. Keep `harbor-2` data and saves separate. Compare players’ first picks and explanations with both cards. Solver performance cannot establish clarity or difficulty for people.

## Reproduce from the repository root

```sh
cd prototypes/outscale/balance
python3 -B six_matched.py --output /tmp/raw-2027.json
python3 -B six_matched.py --suite validation --output /tmp/raw-2032.json
python3 -B six_screen.py --suite training --output /tmp/screen-2027.json
python3 -B six_screen.py --suite fresh --output /tmp/screen-2030.json
python3 -B six_screen.py --suite unseen --output /tmp/screen-2032.json
node verify-original.mjs v5
node verify-original.mjs v6
```

The Python runs retain the historical proposal-4 random seed with the proposal-5 roster. JSON scores use tenths. Each version matched 725,760 exhaustive public `scoreTeam` calls over five fixtures, including both openings.
