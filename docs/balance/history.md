# Team Draft balance history

This file preserves past proposals, checklists, and measured results. For current work, use the [balance workflow](workflow.md) and [roadmap](../roadmap.md).

**Recommended pilot.** Keep the current five-stat game as the control. Test new numerical stats, then rebalance scoring, weights, prices, and the shop together. Compare **6 cheap, 6 mid-price, and 4 premium cards** with **7/5/4** for a 16-card shop. The stat list, formula, and shop mix are open decisions.

This plan keeps the draft short enough to play with a friend in about three minutes. The balance goal is to make good character knowledge and phase assignments pay off, with viable solo and paired strategies and a daily best near 40. How hard it is to approach the daily best matters more than whether a lineup can reach 45.

## Version history

- [Version 21 Doomsday shop trim](#version-21-doomsday-shop-trim)
- [Version 20 Doomsday finale lineup](#version-20-doomsday-finale-lineup)
- [Version 19 Doomsday fog draft](#version-19-doomsday-fog-draft)
- [Version 18 Doomsday bonus draft](#version-18-doomsday-bonus-draft)
- [Version 17 rotating encounters](#version-17-rotating-encounters)
- [Version 16 Apocalypse and Kyle Rayner](#version-16-apocalypse-and-kyle-rayner)
- [V15 backup contribution audit](#v15-backup-contribution-audit)
- [Version 15 Absolute Bane](#version-15-absolute-bane)
- [Version 14 variant balance](#version-14-variant-balance)
- [Version 13 three-green drafts](#version-13-three-green-drafts)
- [Version 12 roster expansion](#version-12-roster-expansion)
- [Version 11 Marvel encounters](#v11-marvel-encounters)

## Version 21 Doomsday shop trim

The 16-card shop drops Nightcrawler, Namor, and Mystique. The $48 recording lineup still scores 8.8 across three failed phases. Earlier versions retain their original shop positions in shared lineups.

## Version 20 Doomsday finale lineup

The $48 budget covers Ant-Man, the five fog picks, and Captain America (Steve Rogers), Thor, Sue Storm, and Magneto in the finale. The shop sorts by price and the finale shows three dots on all six stats. Fit remains out of 15. The recording lineup scores 0, 3.5, and 5.3 for three reds, and all lineups still fail every phase.

## Version 19 Doomsday fog draft

The recording lineup spends all $32 on Ant-Man in the cannon phase, Sam Wilson, Johnny Storm, Ben Grimm, Winter Soldier, and Shuri in the fog, and Thor in the finale. It scores 0, 3.5, and 1.5 points. The eight-point setback per pick means a lead can contribute at most seven points and every backup contributes zero. The test confirms a red outcome with the full shop assigned to any phase under either approach.

## Version 18 Doomsday bonus draft

The fixed Doomsday draft uses the V17 fit and scoring rules with an 18-card Marvel shop and a $14 budget. It has a separate save and share version. The daily calendar continues to use V17.

| Lineup | Disarm the cannon | Evacuate the X-Mansion | Fight Doctor Doom | Total |
| --- | ---: | ---: | ---: | ---: |
| Ant-Man, Cyclops, Thor | 7.8 | 6 | 7.5 | 21.3 |
| Best lineup | 12.5 | 12.8 | 12.8 | 38.1 |

The exhaustive test scores both openings for every legal lineup. Disarming leads at 38.1 points and flooding leads at 37.9. The 38.1-point optimum clears all three phases.

## v11 Marvel encounters

V11 keeps the six ratings, roster, shop sizes, and score caps from v10. The 16-encounter calendar uses a deterministic shuffle. Each encounter runs once per cycle, and the two Darkseid encounters cannot run on consecutive days.

Across the 365 days of 2027, the four new bosses appeared 23 times each. The solver's best lineup matched `scoreTeam` on all 365 days. The calendar used its closest-shop fallback on 14 days. Of the new bosses, only Kingpin used it, on one of his 23 days.

| Boss | Average daily best | What the best lineups did |
| --- | ---: | --- |
| Ultron | 39.15 | Network Override added an average of 1.53 points after the phase cap. |
| Green Goblin | 38.76 | Best lineups averaged 1.91 finale picks and gained 1.05 points from the boosted backup. |
| Loki | 38.66 | Moving one finale weight from Speed to Defense on the illusion route cut Power/Defense wins from 21 to 14 of 23 days. The average gap fell from 1.24 to 1.02 points, and all 23 shops passed screening. On the 2028 holdout calendar, Power/Defense led on 9 of 23 days, the gap averaged 1.03 points, and all 23 shops passed. |
| Kingpin | 39.19 | Best lineups left an average of $1.39 unspent after the reserve increased to one point per dollar. |

### Boss rotation bias in v10

In v10, the daily pick hashes the date with each boss key (`boss-0` … `boss-11`) and takes the lowest value. Those near-identical keys bias the result:

| Boss | Days in 2027 | Days in 2028 |
| --- | ---: | ---: |
| Deathstroke | 86 | 93 |
| Poison Ivy | 79 | 86 |
| Bane | 52 | 38 |
| Darkseid (Omega Beams) | 44 | 42 |
| Every other boss | 9–16 | 8–21 |

V11 uses a seeded cycle where every encounter appears once per cycle, with no consecutive appearances of the same boss. Darkseid retains two separate encounters.

## Super-picks

The [super-pick plan](super-picks.md) covers Superboy-Prime and Franklin Richards, their proposed $11 abilities, all 20 prototype tests, and the shop screening that keeps ordinary lineups competitive.

## Original pilot backlog

### Scoring and money

- [ ] Compare three ways to turn fit into points before the visible boss penalty. At **12 fit**, the current rule awards **10.8**, the milder penalty awards **11.4**, and direct fit awards **12**. Choose based on the ceiling, rarity of strong lineups, and whether solo and paired drafts both remain viable.
- [ ] Keep the **25%, 6.25%, and quarter-per-additional-backup** rates for the first pilot. Round each contribution to a tenth and cap each phase at 15. Try a higher backup rate on the expanded roster only if cheap pairs consistently lag behind solo picks.
- [ ] Use **Power, Speed, Defense, Tactics, and Utility** on the current **1–7** scale as the control for stat experiments. Keep the current fit values `1, 2, 3, 4, 4.5, 4.75, 5` in the pilot. Explain the weighted fit calculation and each player's contribution after lock-in. A previous relabeling to 1–10 gave identical results, and the hand-tuned 1–10 trial brought little benefit.
- [ ] Keep the regular budget ceiling at **$12–$14**. Players can lock with money left. Retest **$13–$15** on the expanded roster as a separate setting. An extra dollar helped modestly, and a blanket +$2 made several combinations too forgiving.
- [ ] Keep **/15 per phase and /45 total**. Use the same scoring rules in the UI, playback, daily solver, and historical challenge comparisons. Show the daily best after lock-in.

### Shop, roster, and sprites

- [ ] Make the shop **16 cards**. Start with **6 at $2–$3, 6 at $4–$5, and 4 at $6–$8**. Compare **7/5/4** again after the cheap pool grows. The one-card increase gives four complete desktop rows.
- [ ] Grow the roster from **89 to roughly 115–125 cards** in the first batch. The current pool has **19 cheap, 40 mid-price, and 30 premium cards**. Prioritize enough distinct $2–$3 additions to bring that cheap pool to about **35–40**, with most other additions at $4–$5. Draft roles, pricing, and characterization should give each addition a reason to exist.
- [ ] Include a mix of Marvel and DC, lesser-used characters, and recognizable alternate or screen versions. Keep franchise and alignment open within each lineup. Candidates worth evaluating include Mister Fantastic, additional Great Lakes Avengers, street-level specialists, and Absolute or screen variants with a distinct role.
- [ ] Price narrow specialists for what they contribute to a draft. Include cheap options for rescue, protection, investigation, and disruption. Audit frequent optimal picks for their price and stat spread, and prefer adjustments supported by matchup and mission data.
- [ ] Revisit Cyborg and Squirrel Girl as part of that pass. Test Cyborg at **7 Utility / 4 Tactics** against technology phases and check his $5 price. Test Squirrel Girl at **$4 / 6 Utility** on the new shop mix. Treat both as comparison cases on the five-stat roster. Re-rate them under each new stat schema and check their prices again.
- [ ] Track how often the same cards appear, especially in the cheap tier. Use a short, deterministic recency preference if rotation still feels repetitive. Preserve affordable teams and qualifying lineups when recent-card suppression constrains a shop.
- [ ] Give **every new draft card and playable variant its own bitmap sprite**. Match the current roster sheet's three-quarter stances, outlines, proportions, palette, and signature silhouettes. Check each sprite at actual gameplay size alongside teammates. Generate and validate the packaged sprites through the existing builder. [Roster sheet](../../art/roster-sprite-sheet.jpg) · [Sprite builder](../../scripts/build-draft-sprites.mjs)

### Adding a draft character

See the current [character workflow](workflow.md#adding-a-draft-character).

### Version 12 roster expansion

[The v12 card table](../../src/team-draft/draft-roster-v12.js) defines 136 additions, bringing Team Draft to 265 cards. Prices run from $2 to $7. The 16-encounter cycle and 18-card shop split carry forward. Power Matchup keeps its existing roster and seeds. Hal Jordan was already playable. Guy Gardner enters as his comics incarnation. Superboy-Prime and Franklin Richards stay in [the super-pick study](super-picks.md).

The v12 pool, boss tags, shop portraits, playback effects, and versioned challenge links are wired into the game. All 136 additions from the [sprite handoff](../archive/v12-sprite-handoff.md) have packaged bitmaps, and the test suite verifies their presence.

The initial roster audit enumerated legal lineups on both approaches for each generated shop. A must-pick appears in every lineup within one point of the day's best. The first 120 dates of 2028 were held out from the initial stat tuning.

| Measure | v11, 365 dates in 2027 | v12, same dates | v12, 120 holdout dates |
| --- | ---: | ---: | ---: |
| Distinct cards drawn | 129 | 265 | 265 |
| Median best score /45 | 38.4 | 38.3 | 38.4 |
| Days using the closest shop | 14 | 10 | 7 |
| Days with a near-best lineup using only $2–$5 cards | 220 | 225 | 78 |
| Days with a near-best lineup using a $6–$7 card | 279 | 272 | 88 |
| Days with an all-green lineup tied for best | 224 | 221 | 60 |

In the first pass with the 265-card pool, X-23, Wonder Girl, and Sif were must-picks on 10/26, 7/24, and 9/34 shop days. Lowering X-23's Power and Sif's Speed by one and raising Wonder Girl to $6 brought those rates down to 1/17, 0/16, and 1/24. The 2027 audit put 90 of 136 additions in at least one optimal lineup. A few existing cards still dominated some shops. Bane was a must-pick on 26/64 v12 shop days and 7/12 in the holdout.

#### Rebalancing cards that never competed for the best score

Across 365 dates in 2027 and the first 120 dates of 2028, 18 cards never appeared in a lineup within one point of the daily best. We tried changes on the same shops first, then reran shop selection with the adjusted roster. The final pass also covered 120 fresh dates in 2028. All 265 cards appeared in at least one near-best lineup across the resulting 605 dates, with 205 appearing in at least one optimal lineup. The median 2027 best stayed at 38.3, and closest-shop days went from 10 to 11.

Cyclops went from $5 to $4 and Tactics 4 to 5. With Power 6 intact, he reached a near-best lineup on 6 of 39 shop days. Wally West went from $7 to $6 and kept Speed 7. He reached a near-best lineup 9 times in 36 shops and tied the optimum on 7 of those dates. Barry also costs $6 and now has Speed 6 in v12. A larger buff made Gamora a must-pick on 9 of 24 dates in the 2027 pass. Keeping only the Power increase brought her to 3 of 31 across the final audit. Reverse-Flash, Black Bolt, and Red Hulk moved to $6 after the first rerun. Among the adjusted cards, Reverse-Flash had the highest must-pick rate at 5 of 26 appearances.

### Version 13 three-green drafts

The shop screen requires a legal lineup at the daily maximum with 12 or more points in each phase. The reveal prefers an all-green lineup among tied optima. The search tries up to 576 shops. If none passes every check, it keeps the closest shop with an all-green optimum. A verified shop for each encounter covers dates whose search finds zero qualifying all-green shops. Scoring and challenge reconstruction retain their historical rules for older versions.

The [Pages build](../../.github/workflows/pages.yml) publishes [120 days of drafts](../../scripts/precompute-drafts.mjs) in advance. The browser loads the date's file and can generate the same draft locally if the file is missing.

The audit scored every legal assignment on both approaches. It compares v12 and v13 on the same 605 dates in 2027 and 2028, with a further 120 dates in 2029 as a holdout. Near-best means within one point of the daily optimum. Must-pick means the card appears in every near-best lineup on that date.

| Measure | v12, 605 dates | v13, same dates | v13, 120 holdout dates |
| --- | ---: | ---: | ---: |
| Days with an all-green optimal lineup | 351 | 605 | 120 |
| Median best score /45 | 38.4 | 38.5 | 38.4 |
| Average must-picks per shop | 1.02 | 1.00 | 0.98 |
| Days with a near-best lineup using only $2–$5 cards | 362 | 441 | 89 |
| Days with a near-best lineup using a $6–$7 card | 461 | 409 | 79 |
| Days with an opening-approach gap over 1.5 | 7 | 3 | 1 |
| Days using the closest shop | 20 | 29 | 8 |

The initial green-only screen produced seven cards that never made a near-best lineup and increased Bane's must-pick rate. After two tuning passes, 262 of 265 cards were near-best at least once on the matched dates. Bullseye and Doctor Strange each reached near-best in the holdout, leaving Apocalypse at 0 of 29 shop appearances across all 725 dates. Bane's must-pick rate fell from 44/98 in v12 to 3/42 in v13 on the matched dates. Absolute Batman had the highest must-pick rate among regularly appearing cards, at 23/56. Kingpin's first opening led on 36 of 38 matched days, with the other approach within 1.5 points on all 38. Every tested date found an all-green optimum in its regular search.

### Version 14 variant balance

Each playable family was compared against the incarnation named on its card. V14 reuses v13's candidate seeds to make the before-and-after calendars comparable. It keeps the scoring formula, shop size, budget, and three-green screen.

| Card | Change | Feats or role |
| --- | --- | --- |
| Superman | Power 6 → 7 at $7 | Mainline Clark has the strongest established raw power in the family. [DC profile](https://www.dc.com/characters/superman) |
| Superman (2025) | $7 → $6, Power, Speed, and Defense 6 → 5 | Still a heavy hitter. His portrayal has a narrower record of physical feats, including the fight with a kaiju and recovery from injuries with concentrated sunlight. [DC's film breakdown](https://www.dc.com/blog/2025/06/11/superman-the-solar-battery) · [Warner Bros. kaiju scene](https://www.youtube.com/watch?v=fSlFLNktqvI) |
| Batman (The Batman) | $4 → $3 | His armored detective role remains useful alongside comics Bruce's broader gadgets and planning. [DC's film page](https://www.dc.com/movies/the-batman-2022) |
| Absolute Batman | Power 4 → 3 at $4 | The opening-arc axe and armor support a stronger physical profile than regular Bruce, within a human scale. [Snyder and Dragotta interview](https://www.dc.com/blog/2024/09/06/inspiring-the-next-generation-snyder-and-dragotta-talk-absolute-batman) |
| Absolute Flash | Speed 7 → 6, Utility 6 → 5 at $5 | This card depicts an early Wally discovering his powers. Mainline Wally keeps Speed 7 and the broader Speed Force toolkit. [DC's *Of Two Worlds*](https://www.dc.com/graphic-novels/absolute-flash-2025/absolute-flash-vol-1-of-two-worlds) |
| Absolute Catwoman | Defense 2 → 3, Tech 3 → 5 at $3 | Her armored suit uses an AI, a powered tail, and an EMP. [DC's Absolute Catwoman profile](https://www.dc.com/blog/2026-06-15/who-is-selina-kyle-in-absolute-catwoman) |
| Absolute Wonder Woman | Utility 5 → 6 at $6 | Her spellcraft and weapons give her a wider toolkit, while mainline Diana leads in Defense and Tactics. [DC's *The Last Amazon*](https://www.dc.com/blog/2025-08-15/diana-is-hell-on-earth-in-absolute-wonder-woman-vol-1-the-last-amazon) |
| Absolute Bane | $5 → $6, Power and Defense 5 → 6 | The card depicts his giant Abomination-arc Venom form. [DC's Absolute Batman rogues gallery](https://www.dc.com/blog/2026-01-28/we-rank-absolute-batman-s-rogues-gallery) |
| Absolute Black Canary | $4 → $3, Power 4 → 3 | The executive-protection incarnation keeps Defense 3. Mainline Dinah leads in Power with her established sonic cry. [DC's Absolute series announcement](https://www.dc.com/blog/2026-02-18/dc-expands-the-absolute-universe-with-absolute-catwoman-and-absolute-green-arrow) · [Mainline profile](https://www.dc.com/characters/black-canary) |
| King Shark | $5 → $6, Power and Defense 5 → 6 | Comics Nanaue can fight Aquaman evenly. His film version stays at $5 with Defense 6. [DC's Aquaman retrospective](https://www.dc.com/blog/2025-10-15/come-out-writing-stop-sleeping-on-aquaman) |
| Human Torch | Power 5 → 6 at $5 | The comics Torch has Nova Flame. [Marvel's Fantastic Four reference](https://catalogimages.wiley.com/images/db/pdf/9781394299386.excerpt.pdf#page=13) |
| Human Torch (First Steps) | Tactics 2 → 3 at $5 | Johnny decodes Shalla-Bal's transmission and persuades her to help. [Film ending breakdown](https://www.radiotimes.com/movies/scifi/fantastic-four-first-steps-ending-explained-spoilers/) |
| Thing | Power 5 → 6 at $5 | Comics Ben has demonstrated higher-end strength. His film counterpart has a different mobility and Utility profile. [Comics Hulk fight analysis](https://muse.jhu.edu/pub/30/article/969127) · [Disney's film character guide](https://d23.com/meet-the-characters-of-marvel-studios-the-fantastic-four-first-steps/) |
| Silver Surfer (First Steps) | $7 → $6 | Shalla-Bal's cosmic powers remain formidable. The lower price gives her a draft role alongside Norrin's stronger Power rating. [Disney's film character guide](https://d23.com/meet-the-characters-of-marvel-studios-the-fantastic-four-first-steps/) |

We also reviewed the other playable incarnations in these families, including both Reeds, both Sues, both Riddlers, and Absolute Superman. The existing cards already reflected their differences. Standalone screen characters without a playable counterpart were outside this comparison.

#### Calendar results

The [calendar audit](../../scripts/audit-draft-calendar.mjs) regenerated v13 and v14 on all 365 dates in 2027 and the first 240 dates of 2028. All 16 v14 encounter backups were verified separately.

| Measure | v13 | v14 |
| --- | ---: | ---: |
| All-green optimal days | 605/605 | 605/605 |
| Median best score in 2027 /45 | 38.5 | 38.5 |
| Median best score in the 2028 holdout /45 | 38.5 | 38.6 |
| Average must-picks per shop | 1.00 | 0.96 |
| Days with a near-best lineup using only $2–$5 cards | 441 | 383 |
| Days with a near-best lineup using a $6–$7 card | 409 | 455 |
| Days using the closest shop | 29 | 46 |
| Days with an approach gap above 1.5 | 3 | 12 |
| Cards that never made a near-best lineup | 3 | 2 |

Absolute Batman went from must-pick on 23 of 56 shop days to 1 of 35. Movie Superman went from near-best on 5 of 28 to 15 of 29. Shalla-Bal became competitive on 46 of 50 shop days at $6, with 15 must-pick days. Absolute Black Canary reached near-best on only 2 of 69 shop days. Apocalypse and Kyle Rayner were the two cards with zero near-best appearances. The additional closest-shop days preserved the three-green guarantee. No calendar date needed a fixed encounter backup.

### Version 15 Absolute Bane

Absolute Bane moved from $6 to $5 and Power 6 to 5. His Abomination form keeps Defense 6 and Tactics 5. The full v15 statline is 5 Power, 3 Speed, 6 Defense, 5 Tactics, 2 Utility, and 1 Tech. V15 reuses v14's candidate seed namespace and all 16 verified backup seeds. V14 challenge links retain their original prices and ratings.

The calendar audit regenerated both versions on the 365 dates beginning 2027-01-01 and the 240 holdout dates beginning 2028-01-01. Reproduce with `node scripts/audit-draft-calendar.mjs 15 2027-01-01 365` and `node scripts/audit-draft-calendar.mjs 15 2028-01-01 240`, using version 14 for the baseline.

| Measure | v14 | v15 |
| --- | ---: | ---: |
| All-green optimal days | 605/605 | 605/605 |
| Median best score in 2027 /45 | 38.5 | 38.5 |
| Median best score in the 2028 holdout /45 | 38.6 | 38.6 |
| Days with a near-best lineup using only $2–$5 cards | 383 | 395 |
| Days with a near-best lineup using a $6–$7 card | 455 | 448 |
| Days using the closest shop | 46 | 47 |
| Days with an approach gap above 1.5 | 12 | 13 |
| Absolute Bane near-best / shop appearances | 14/33 | 46/57 |
| Absolute Bane optimal / shop appearances | 6/33 | 39/57 |
| Absolute Bane must-pick / shop appearances | 0/33 | 14/57 |

All 265 cards appeared in each date range. Apocalypse, Kyle Rayner, and Professor X never reached near-best across both v15 ranges. Professor X reached near-best in v14. V15 used no fixed encounter backups during the audit. The lower price made Absolute Bane more competitive despite the Power reduction. Track his must-pick rate on fresh dates.

### V15 backup contribution audit

The [backup-rate audit](../../scripts/audit-backup-rates.mjs) compared 1/6, 1/8, and 1/10 on the same 365 v15 shops in 2027. It also regenerated shops with the same candidate seeds for each rate on those dates and on January 1 through April 30, 2029. Scoring kept Green Goblin's 1/4 first-backup bonus and the regular phase caps. The optimized solver agreed with exhaustive scoring on all 16 encounters at each rate.

Run `node scripts/audit-backup-rates.mjs 6 matched 2027-01-01 365` for the fixed shops, then use `regenerate` for the new shops. Change the rate argument to `8` or `10` as needed. Use `regenerate 2029-01-01 120` for the holdout. At 1/8, the regenerated calendar also serves as the fixed-shop baseline.

On the same 365 shops, the median best was 38.5 for each rate. The 1/6 rate pushed 170 shops above the 10-near-best-lineup screening target, compared with seven at 1/8 and six at 1/10. At 1/10, one fixed shop lost its all-green optimum and 24 shops exceeded the 1.5-point opening gap target, up from seven at 1/8.

All 16 existing backup shops passed at 1/8. Seven failed at 1/6 and two at 1/10. Either experimental rate would need to revalidate or replace the affected backup shops before release.

| Measure across 485 regenerated dates | 1/6 | 1/8 | 1/10 |
| --- | ---: | ---: | ---: |
| Days with an all-green optimum | 485 | 485 | 485 |
| Days using the closest shop | 91 | 40 | 24 |
| Days with a near-best lineup using a $6–$7 card | 327 | 358 | 366 |
| Days with a near-best lineup using only $2–$5 cards | 355 | 316 | 313 |
| Days with a near-best three-phase lineup stacking two $2–$3 cards in one phase | 239 | 157 | 121 |
| Days with both a solo-per-phase and a stacked three-phase lineup in near-best | 252 | 166 | 127 |
| Must-pick instances | 492 | 459 | 416 |
| Cards with zero near-best appearances | 12 | 5 | 8 |

Keep 1/8. The stronger 1/6 rate increases stacking options, but more shops miss screening and fewer premium picks compete. The 1/10 rate screens faster and concentrates must-picks less often across the calendar, but offers fewer days where both solo and stacked lineups are viable and leaves more cards with zero competitive appearances. All 265 cards appeared at each rate. The median best was 38.5 for each rate in 2027. In the holdout it was 38.4 at 1/6 and 38.5 at the other two rates.

At 1/8, five cards missed near-best across the combined ranges. Near-best means within one point of the day's optimum. A must-pick appears in every lineup within that range.

| Card | Near-best / shop appearances |
| --- | ---: |
| John Constantine | 0/21 |
| Green Lantern (Kyle Rayner) | 0/20 |
| Thor | 0/19 |
| Apocalypse | 0/17 |
| Vision | 0/16 |
| Professor X | 1/25 |
| Bullseye | 2/69 |
| Red Hood | 2/60 |

Spider-Man was must-pick on 20/58 shop appearances and optimal on 54/58. Red Robin was must-pick on 20/68, Black Panther on 19/68, Absolute Bane on 11/46, and Silver Surfer (First Steps) on 9/38. The recurring concentration in some mid-priced characters warrants targeted work alongside the underperformers.

#### Targeted card trials

The `cards` mode changed one card at a time in the original 1/8 shops, keeping the opponents and budget fixed. The table combines the 2027 calendar and 2029 holdout.

| Card | Current near-best | With $1 discount | With one rating point added |
| --- | ---: | ---: | ---: |
| Apocalypse | 0/17 | 12/17 at $6 | 1/17 with Power 7 |
| Kyle Rayner | 0/20 | 11/20 at $6 | 1/20 with Defense 6 |
| Professor X | 1/25 | 4/25 at $4 | 1/25 with Utility 6 |

None of these trials made the changed card a must-pick. At $6, Apocalypse was optimal on 4/17 days and Kyle on 5/20. The Apocalypse trial displaced the all-green optimum on one fixed shop. Try both $6 prices together in a future versioned calendar run, since the price changes would also affect which shops generate. Professor X's $4 trial gave a smaller lift.

### Version 16 Apocalypse and Kyle Rayner

Apocalypse and Green Lantern (Kyle Rayner) move from $7 to $6. The fixed-shop trial favored the discount for both cards. V16 uses the same ratings, 1/8 backup rate, and candidate seed namespace as v15. The previous Carnage backup shop failed screening at the new prices, so v16 uses the passing shop from `2027-01-04:169`. The other 15 backups still pass.

The [calendar audit](../../scripts/audit-draft-calendar.mjs) regenerated the 365 dates starting 2027-01-01 and the 120 dates starting 2029-01-01. Reproduce with `node scripts/audit-draft-calendar.mjs 16 2027-01-01 365` and `node scripts/audit-draft-calendar.mjs 16 2029-01-01 120`, using version 15 for the baseline.

| Measure | v15 | v16 |
| --- | ---: | ---: |
| Days with an all-green optimum | 485/485 | 485/485 |
| Median best in 2027 / 2029 | 38.5 / 38.5 | 38.5 / 38.6 |
| Days with a premium near-best lineup | 358 | 359 |
| Days with an affordable near-best lineup | 316 | 314 |
| Days using the closest shop | 40 | 40 |
| Days with an approach gap above 1.5 | 10 | 9 |
| Must-pick instances | 459 | 467 |
| Cards with zero near-best appearances | 5 | 4 |
| Apocalypse near-best / shop appearances | 0/17 | 13/20 |
| Kyle Rayner near-best / shop appearances | 0/20 | 10/19 |

Apocalypse was optimal on 7/20 shop days and Kyle on 5/19. Each was a must-pick once. All 265 cards appeared, and the calendar used no fixed backups. John Constantine, Gambit, Vision, and Thor had zero near-best appearances. Gambit had a near-best appearance in the v15 baseline. Professor X remained at 1/25, Bullseye fell from 2/69 to 1/68, and Red Hood went from 2/60 to 2/61. The v16 tests also verify the original $7 prices and scores on historical v15 challenge links.

### Candidate numerical stats

Every card will have a **1–7 rating** for each stat that ships. A phase can give any stat zero weight. The shop shows the character and the phase shows the weighted stat icons. The results reveal the character's full statline.

| Candidate | What it measures | What to test |
| --- | --- | --- |
| **Tech** (was Technical Expertise) | Gadgets, computers, and machines: building, hacking, or fixing them. | Reed on scientific problems and Cyborg on electronic sabotage. Compare with a broad **Smarts** stat for the same slot. Check whether broad Smarts rewards too many unrelated jobs. |
| **Senses** (was Awareness) | Noticing hidden people, threats, and clues. | Daredevil locating survivors or a scout spotting an ambush. Test the distinction between finding a threat and planning a response with Tactics. |
| **Capture** (was Control) | Trapping, tying up, or pinning down a target instead of just hitting it. | Webs, ice, force fields, and vines in capture and containment phases. Separate it from raw force and protection. |
| **Stealth** | Getting in and out without being seen. | Infiltration and covert extraction. Test whether enough cards and phases distinguish it from Speed, Utility, and Tactics. |

Stat names must explain themselves to a player who sees only the icon and one line of text. Start with Tech versus Smarts as alternative candidates, then test Senses, Capture, and Stealth individually. Test the best pair only after the single-stat runs. Look for ratings that make sense across both publishers and multiple price tiers.

### Candidate stat results (first pass)

`node scripts/stat-experiments.mjs [verify|audit|singles|pairs|holdout]` reproduces these runs. Every card has a provisional 1–7 rating in all five candidates. Matched missions move existing phase weight into the candidate, so each phase still sums to 6. The calendar runs use **365 dates in 2027**, one unscreened seeded **6/6/4** shop per date, **$12–$14**, and 25% backups. Every configuration sees the same shops. The harness scorer matches `scoreTeam` on 4,744 random v9 lineups, the solver matches the published v9 benchmarks and brute force for every schema and payout, and an unused stat leaves scores unchanged.

| Direct fit, 365 dates | Median best /45 | Shops passing rarity | Both approaches close | Solo close | Solo and cheap pair close | Days changed |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Five-stat control | 38.3 | 76 | 175 | 296 | 286 | – |
| **+ Tech** | 38.2 | **95** | 166 | **311** | **297** | 160 |
| + Smarts | 38.3 | 78 | 167 | 304 | 295 | 143 |
| + Senses | 38.3 | 86 | 175 | 294 | 284 | 115 |
| + Capture | 38.2 | 76 | 169 | 286 | 276 | 110 |
| + Stealth | 38.3 | 74 | 169 | 297 | 287 | 90 |
| + Tech and Senses | 38.2 | **103** | 165 | 310 | 296 | 266 |

- **Tech is the strongest candidate.** It touches 8 of 12 encounters and spreads scores apart, so fewer lineups crowd the daily best. A reduced Tech run with the same total weight as the other candidates still raised rarity passes from 18 to 30 on the encounters it touched, so the effect comes from the stat, not only its coverage. Mister Terrific, Rocket Raccoon, Static, and Green Goblin gain real roles. Squirrel Girl, Doorman, and Green Arrow lose ground as generic Utility picks. Mister Terrific becomes a must-pick on 26% of the days he appears, so his $4 price needs review.
- **Smarts duplicates Tactics.** Its ratings correlate 0.78 with Tactics, it barely changes rarity, and it rewards Penguin, Bane, and Robin on technical jobs. Reject it in favor of Tech.
- **Senses is a reasonable second stat but a modest one.** It improves rarity and leaves approach balance alone, but only 4 encounters currently use it. Daredevil becomes a must-pick on 67% of his days at $2. If Senses ships, remove "enhanced senses" from the Tactics description.
- **Capture hurts more than it helps.** It reduces approach balance and solo viability, only 1 of 19 cheap cards rates 5 or higher, and players found the original name unclear. Reject it.
- **Stealth lacks phases.** Only four existing phases involve sneaking, so the test barely registers. It is the only candidate that favors cheap cards (8 of 19 cheap cards rate 5 or higher, correlation −0.36 with price). Revisit it only if the expanded phase pool adds infiltration phases.
- **Payout matters more than any stat.** The current, milder, and direct payouts produce median bests of **34.5, 36.3, and 38.3** on the control. Only direct fit reaches the 38 target. The milder payout passes the most rarity checks (134 against 76) but rarely reaches 38.

**Holdout check.** On 120 dates in 2028, with up to 24 fresh shops per date under the full filter, direct fit accepted **49** dates for the control, **43** for Tech, **45** for Senses, and **40** for Tech and Senses. The rejection rates per shop were nearly identical across setups: about 59% fail the approach gap, 75% fail rarity, and 42% fall below 38. The differences in accepted dates are within sampling noise. Adding a stat does not fix the screening bottleneck, which is opening-approach balance and near-best crowding. The milder payout accepted only 13–21 dates because most shops fall below 38.

**Recommendation.** Carry **Tech** forward as the sixth stat, with Senses as an optional seventh after the phase pool grows. If Tech ships, narrow Utility's description to versatile powers so the two do not both claim gadgets. Next, rebalance opening approaches and prices (Mister Terrific, Daredevil) on the Tech schema before testing shop mixes and budgets.

### Version 10 (built)

Version 10 ships **Tech**, **direct fit**, **18-card 8/6/4 shops**, and **three phase-two options per boss** (36 in total, adding sabotage, repair, investigation, pursuit, counter-ambush, and containment jobs). Versions 1–9 keep their original ratings, weights, shops, and scoring. `node scripts/stat-experiments.mjs v10calendar` reproduces the published calendar. `v10compare`, `v10diag`, `v10levers`, and `v10tune` reproduce the steps below. The numbers in the first bullets below come from the 16-card stage.

- **Backups earn an eighth, not a quarter.** With direct fit and 25% backups, two $2–$3 characters reached the 15-point cap for $4. Premium cards appeared in an optimal lineup on only **79 of 355** days, against 211 in v9, and Catwoman and Daredevil were in 94–98% of optimal lineups when shown. At one eighth, premium cards return on **227** days, must-picks above 25% fall from 10 cards to 4, and a cheap pair stays within 1.5 points on about three days in four. A $1 premium discount barely helped (61 days). A flatter fit scale could not reach 38.
- **Opening approaches were lopsided wherever one side leaned on Tactics and Utility**, because cheap street-level cards rate well in both. Bane's "Force a path" now uses Power and Defense, and Deathstroke's "Get ahead of the ambush" uses Speed and Utility. Doomsday, Joker, and the second Darkseid encounter were evened out by hand. Fallback days fell from 82 to 4 of 365.
- **Prices stay inside each character's tier.** Street-level humans cost $2–$4, enhanced or heavily equipped heroes $4–$6, and cosmic powers $6–$7. Mister Terrific, Wolverine, and Static rise to $5. Catwoman rises to $3, level with Batgirl. The $8 tier (Superman, Thanos, Darkseid, Scarlet Witch, Silver Surfer) drops to $7, because at $8 they were almost never worth the money. Cheaper street-level humans (Hawkeye, Red Hood, Deadshot, and Moon Knight at $2) made too many lineups tie near the best, so they stay at $3. Taskmaster at $4 broke screening on 56 days, so he stays at $3.
- **Screening keeps the planned rules** (best of 38 or more, all three phases covered, at most 3 ties and 10 lineups within a point, both approaches within 1.5). Version 10 tries up to 288 shops per day. Generation takes 11 ms at the median and 150 ms at worst.

| Published calendar | Days without fallback | Median best | Premium in an optimal lineup | Cards optimal on 10%+ of shown days | Must-pick above 25% |
| --- | ---: | ---: | ---: | ---: | --- |
| v9, 2027 | 365/365 | 34.7 | 211 | 46/89 | 9 cards |
| **v10, 2027** | **361/365** | **38.3** | **254** | **46/89** | Taskmaster 29%, Venom 27% |
| v10, 2028 holdout | 119/120 | 38.4 | 85/119 | 43/84 | Iron Fist 38% (13 days shown), Taskmaster 34% |

On identical unscreened v10 shops, Tech against the same phases with Tech folded into Utility raises rarity passes from **213 to 248 of 730**, lowers Daredevil's optimal rate from 74% to 60%, and changes the best score or optimal cards on half the shops.

### Version 10 roster expansion (built)

The v10 pool grows from **89 to 129 cards**: 21 at $2–$3 (the cheap pool goes from 19 to 40), 14 at $4–$5, and 5 at $6–$7. Additions include the Great Lakes Avengers, street-level specialists (Jessica Jones, Punisher, Elektra, Black Cat, the Question, Red Robin), cheap Tech competitors (Moon Girl, the Atom, Star-Lord, Ant-Man), and missing classics (Mister Fantastic, Human Torch, Namor, Quicksilver, Professor X, Gamora, Drax, Ghost Rider, Doctor Fate, Phoenix). New cards carry the boss-rule tags that fit them, and those tags cannot affect earlier versions because the cards never appear in earlier shops.

- **Rating fixes.** Wolverine and Taskmaster drop from Speed 4 to 3. Neither is fast, and both were frequent must-picks. Wolverine returns to $4.
- **Price fixes.** Vision rises to $7, Beast to $5, and Ghost Rider to $7, each in line with the character's standing.
- **Result on 2027.** 67 of 129 cards are optimal on 10% or more of the days they appear, up from 46 of 89. Premium cards appear in an optimal lineup on 264 days. Only Bane (28%) and Magneto (27%) are must-picks above 25%. The cheap cards that appear most in optimal lineups are now spread across Red Robin, Bane, Jessica Jones, the Atom, Daredevil, and Moon Girl. 355 of 365 days pass screening without a fallback, and the 2028 holdout passes 118 of 120. Generation takes 16 ms at the median and 262 ms at worst on a desktop.
- **Sprites.** Each new card has a generated bitmap sprite. Sheets of four are generated per image, using an existing sprite for style and each character's portrait for costume. `scripts/slice-sprite-sheet.mjs` splits a sheet into `art/sprites`. Blue-costumed characters are generated on green, and the builder removes enclosed background (chains, bows, energy loops) for listed sprites. Catwoman's whip loops were fixed the same way.

- **Shop split recheck on 129 cards.** 6/6/4 kept the most screened days (355) and the fewest must-picks (2). 7/5/4 dropped to 344 days with 5 must-picks, 8/5/3 to 325 days with 8, and 8/6/2 to 306 days with Magneto a must-pick on 58% of his days. Extra cheap or mid slots add little variety to a 40-card cheap pool, and every slot taken from the premium tier turns the remaining premium cards into must-picks. Keep 6/6/4.
- **Squirrel Girl re-rated.** Her squirrel army and talent for talking villains down now read as Defense 3, Tactics 5, Utility 7, and Tech 4, at $4. She goes from optimal on 3% of shown days to 23%, with a 10% must-pick rate. At $3 the same ratings made her optimal on 45% of days.

- **18-card shops and the closest-shop rule.** With the 129-card roster, 8/6/4 kept strategy balance slightly ahead of 6/6/4 (solo and cheap pair both close on 274 days against 264) and gave the bigger cheap pool more room, at a small cost in variety (63 useful cards against 67). 7/7/4 lost more variety (57). Instead of one saved fallback shop per boss, a day with no passing shop now keeps the candidate that misses the rules by the smallest margin. On 2027 that gives **365 distinct shops**: 338 pass screening outright, and the closest shops on the other 27 days have bests of at least 37.5. Three cards sit at the 25–27% must-pick line (Bane, Blue Beetle, Iron Fist). Generation takes 62 ms at the median and 750 ms at worst on a desktop. Browsers store the chosen attempt and the card list per day, so later visits rebuild the day from one candidate in about 2 ms.

**Still open.** Median bests sit near the 38 floor, so reaching the 40–42 target needs the expanded roster or a $13–$15 budget test. Spider-Man is optimal on about 90% of his days without being a must-pick, so watch him in play. A headless Chrome pass at 390 px and 1280 px confirmed the 16-card grid, six-stat breakdown, scoring text, playback with new sprites, and the phone bar fixed to the bottom of the screen (money left, phase buttons that keep the scroll position, and **Lock lineup**), with no console errors.

### Missions and approaches

- [ ] Keep **three phases** per encounter and **two approaches in phase one**. Give the approaches different stat profiles and meaningful assignment choices. Preserve the chosen approach across reloads.
- [ ] Expand the phase pool with electronic sabotage, engineering failures, investigation, counter-ambush, pursuit, evacuation, and containment. Give new stats some phases where they matter and others where they carry zero weight. Show what matters in the briefing and weighted icons.
- [ ] For matched tests, move weight from overlapping existing stats into the new stat on the same mission. For example, move some Utility weight to Technical Expertise in an electronic shutdown. Use the current visible boss rules in the control and in candidate screening.

### Required new balance experiments

1. **Run a five-stat control and matched candidate rosters.** Give each card a rating in each candidate stat and audit coverage across price tiers and publishers. Use the same seeded shops and budgets when comparing stat sets. Track which cards change rank, when a specialist becomes an obvious pick, and whether cheap alternatives exist. Reject or merge stats that duplicate existing ratings or seldom affect a meaningful choice.
2. **Test fit and contribution formulas separately.** Keep phase fit out of 15. With the existing adjusted rating maximum of five, begin with **fit = 3 × weighted average of adjusted ratings**. This matches the current weighted sum divided by two when the phase weights sum to six. Compare the current, milder, and direct fit payouts on the same candidate inputs. Verify that an unused stat has no effect and that adding a stat does not increase a phase's point budget by itself.
3. **Rebalance after choosing a candidate schema.** Re-rate overlapping stats where warranted, then test backup scaling, prices, the $12–$14 and $13–$15 budgets, and both 16-card shop mixes one change at a time. Test the strongest combinations together, including the expanded roster. Report achievable score ranges, how many lineups are near the top, approach viability, and how often cheap pairs and solo picks are competitive.
4. **Validate on fresh days and in the UI.** Rerun the solver on holdout dates and verify fallbacks and generation speed. Compare its best scores with actual locked lineups. Playtest how readable the new icons and breakdown are in a three-minute draft. Document the chosen stats, weights, scoring formula, prices, and tradeoffs before making a new daily version.

### Play and sharing

- [x] Keep phase selection, money remaining, and **Lock lineup** within reach while browsing the shop. Use a compact persistent control on mobile and make phase switching preserve the current scroll position.
- [ ] Keep **Copy results** to the date, total, and game URL. Friends can paste their scores in chat. Preserve support for opening older challenge links.
- [ ] Keep full source portraits visible in the shop. Use four columns on desktop and two on small screens. Keep the centered **Mission Cleared**, **Partial Success**, or **Mission Failed** hold during playback.
- [ ] Verify the browser flow at phone and desktop sizes. Test changing approach, moving characters, locking while underspent, reloading a draft, skipping animation, and copying the result.

## Screen the new rules before release

1. **Keep the difficulty rules.** Cap the published daily shop at three best-scoring assignments and ten within one point. Count a lineup at its better approach for screening. On the same shop, both approaches should have a lineup within 1.5 points that actually fares better on its own approach. Make sure a best lineup can cover all three phases.
2. **Measure the choices, not just the best number.** Track a one-per-phase lineup and a lineup with two $2–$3 characters in a phase. Measure how often both come within 1.5 points, how often a premium card is essential, and how often the exact same cheap picks carry a shop. Read those figures across a calendar of shops. Individual puzzles can favor either plan.
3. **Raise the target in stages.** Compare settings around a **38** minimum best score while preserving healthy shops for every encounter. Aim for a longer-term typical best around **40–42**, with the usual scarcity checks around that day's best. Test a $15 ceiling or better-tailored shops if the pilot scores still feel too compressed. A 45 carries the same screening rules as any other best score.
4. **Check real play.** Run the expanded roster through both seeded and fresh dates, and confirm deterministic fallbacks for each encounter. Check the number of distinct shops, the pace of repeated cards, the range of achievable scores, and slower-phone generation time. Then ask a few players to draft the same shop and explain where their plans diverged. The exhaustive solver can measure options and scores. Player testing tells us whether the choices are readable in three minutes.
5. **Version the rollout.** Use a new draft version for the changed shop or scoring rules. Preserve the original ratings, prices, scoring, and saved challenges for previous versions. Run `npm test` and `npm run check` with independent checks that the solver totals agree with actual lineup scoring.

## What the five-stat balance tests found

I enumerated legal nonempty lineups for **365 local version 9 dates in 2027** under 16 configurations. For wider shops I kept the existing cards in each price tier where possible and added or removed cards deterministically. The real roster stayed fixed at 89. To compare ordinary scores, I also counted lineups covering all three phases and spending within $2 of budget, using the better opening approach. Those figures describe simulated lineups, not actual players.

| Configuration on the 365 fixed dates | Median best /45 | Highest /45 | Simulated median /45 | Both solo and cheap pair close | Shops passing score rarity |
| --- | ---: | ---: | ---: | ---: | ---: |
| Current v9, 5/5/5, 25% first backup | 34.7 | 38.2 | 25.9 | 271 | 365 |
| Current scoring, +$2 | 36.6 | 39.5 | 27.6 | 308 | 137 |
| 7/5/4, 32% backup, current scoring | 35.4 | 40.0 | 25.9 | 244 | 208 |
| Direct fit, current shop, 25% backup | 38.1 | 42.3 | 30.9 | 281 | 158 |
| **Direct fit, 6/6/4, 25% backup** | **38.5** | **42.5** | **30.8** | **272** | **103** |
| Direct fit, 7/5/4, 25% backup | 38.7 | 42.5 | 30.6 | 242 | 76 |
| Direct fit, 8/5/3, 25% backup | 38.9 | 42.5 | 30.6 | 208 | 59 |
| Direct fit, 7/5/4, 32% backup | 39.3 | 42.5 | 31.1 | 169 | 87 |
| Direct fit, 6/6/4, 32% backup, +$1 | 40.0 | 43.3 | 32.1 | 144 | 57 |
| Direct fit, 7/5/4, 40% backup, +$2 | 42.2 | 45.0 | 33.4 | 25 | 24 |

“Both close” means each strategy finished within 1.5 points of the daily best. “Score rarity” counts shops with at most three assignments tied for best and at most ten within a point. The alternative settings used the original shops without re-screening, so low pass counts are evidence that a rule change requires regenerating the shops.

- **Changing the fit scale matters as much as changing backup rates.** At 7/5/4 with direct scoring and 25% backup, the current v9 fit values produced a median best of **38.7**. The tighter v8 fit values brought it down to **37.0**, and dividing raw 1–7 ratings by 7 before scaling brought it down to **29.3**. Keep the existing conversion and change the lead payout first.
- **More cheap cards make pairing viable.** The current rules put a cheap pair in a best lineup on **109 of 365 days**. Direct fit with 25% backups raised that to **277** with 6/6/4 and **296** with 7/5/4. The bigger cheap pool, higher backup rate, and extra budget compound quickly when combined.
- **Aggressive settings narrow the choice of strategy.** With 40% backups and +$2, both a solo lineup and a cheap pair stayed competitive on only **25 of 365 days**. Use that configuration as a stress test for the next roster and generator.
- **Direct fit raises the ceiling and makes good alternatives more common.** On the same 365 6/6/4 shops, the current, milder, and direct rules produced median bests of **34.9, 36.6, and 38.5**, respectively. Both strategies were close on **301, 297, and 272** days, and **233, 179, and 103** shops passed the rarity check. The milder penalty is the middle option to retest with the expanded roster.

### Fresh-shop check

I drew up to **24 candidates** on each of **120 holdout dates in 2028**, taking every third date from January 1. Each shop was seeded by date and attempt, drew from the existing roster, and excluded the boss. Candidates needed at least two cards affected by the boss rule. The full filter required a best score of at least 38, both approaches within 1.5 points, a best lineup that covered all phases, and the existing rarity limits. The first passing candidate represents each accepted date below.

| Direct-fit setting | Dates with a passing shop within 24 tries | Median daily best on accepted dates | Both solo and cheap pair close |
| --- | ---: | ---: | ---: |
| 5/5/5, 25% backup, $12–$14 | 49/120 | 38.9 | 38/49 |
| **6/6/4, 25% backup, $12–$14** | **40/120** | **38.6** | **32/40** |
| 7/5/4, 25% backup, $12–$14 | 39/120 | 38.8 | 31/39 |
| 6/6/4, 25% backup, $13–$15 | 44/120 | 39.3 | 31/44 |
| 6/6/4, 32% backup, $12–$14 | 49/120 | 39.3 | 29/49 |

The +$1 and 32% options reached the same median daily best on accepted dates. The +$1 group preserved both competing styles more often. The pilot remains at the current budget because the new roster and pricing are still untested. Production needs more than 24 candidates or a bank of independently validated backups. **None of these prototypes is ready to serve indefinitely from the holdout results alone.**

## Scope decisions

- A new trait or badge system, gear, unique moves on every card, extra phases, and additional game modes stay outside this release.
- Test fit payout as part of the contribution calculation. Keep the score curve and the flat +3 for skills already counted in a phase outside the release plan.
- Version 9's two approaches, weighted icons, underspend, centered outcome hold, and spoiler-free copy action are already present in the local code. The statline, scoring, shop, roster, and mobile controls in this document are the next work. No gameplay changes were made as part of writing this plan.

## Gauntlet v1 calendar audit

Run `node scripts/audit-gauntlet.mjs 1` with the [v1 rules](../gauntlet.md#v1-rules). The screen requires two or more viable first picks and limits sweeps to 32% of legal runs. The question was whether players could recover from different opening choices while keeping a sweep uncommon.

| Dates inclusive | Days with a sweep | All three opening picks viable | Sweeps / legal runs |
| --- | --- | --- | --- |
| 2027-01-01 to 2027-12-31 | 365/365 | 305/365 | 33,950 / 208,575 (16.3%) |
| 2028-01-01 to 2028-04-29 | 120/120 | 106/120 | 11,551 / 68,715 (16.8%) |

The longest search used five candidates. Keep these settings for first-play testing. Exhaustive runs weight each legal path equally. Human first-attempt difficulty and the effects of hidden ratings remain unmeasured.

## Gauntlet v1 decision-level difficulty

Run `node scripts/gauntlet-difficulty.mjs`. Enumerate every legal path, weighting each recruit and available pair equally at its decision. This accounts for forced finales. The border strategy chooses the highest visible frame tier and maximizes summed frame tiers for each fight, splitting ties equally. Both strategies use only current choices. Average probabilities across days.

| Period | Random | Border strategy | Random with +3 to each target | Days made impossible by +3 | Screened random | Screened border |
| --- | --- | --- | --- | --- | --- | --- |
| 2027, 365 days | 16.61% | 40.05% | 6.60% | 15 | 5.72% | 17.45% |
| Jan 1–Apr 29 2028, 120 days | 17.51% | 40.94% | 6.64% | 7 | 5.71% | 16.47% |

The +3 comparison holds packs fixed. The proposed screen keeps v1 days with at most 10% random sweeps and replaces others with the first seeded candidate meeting that cap and allowing sweeps from at least two opening picks. All 485 dates passed. The largest replacement search took 29 attempts. On December 17, 2026 the random sweep probability was 22.77%, or 28.81% after recruiting Multiple Man first.

The border strategy alone exceeds the intended 10–20% human first-attempt range. Test the stricter screen in a separate version before changing gameplay. Check human results and generation latency first. No v1 seeds changed.

## Version 17 rotating encounters

V17 tests whether changing openings and boss incentives can keep more lineups competitive. It uses the v16 roster, prices, backup shares and 16-encounter calendar. Each encounter rotates three opening pairs and two rule options over six cycles. The shop search draws the middle from five missions. Attempt 576 uses the verified v16 encounter and shop as an emergency backup.

Run `node scripts/audit-draft-calendar.mjs 17 2027-01-01 365` and `node scripts/audit-draft-calendar.mjs 17 2029-01-01 120`. The audit ran these ranges in batches of up to 40 days and summed the counts. The baseline uses the same dates from the v16 audit. A must-pick instance counts one card on one day when every lineup within a point of best contains it.

| Measure across 485 days | v16 | v17 first pass | v17 with substitute check |
| --- | ---: | ---: | ---: |
| All-green optima | 485 | 485 | 485 |
| Distinct cards seen | 265 | 265 | 265 |
| Must-pick instances | 467 | 498 | 347 |
| Cards never within one point | 4 | 2 | 3 |
| Days with a competitive premium lineup | 359 | 375 | 382 |
| Days with a competitive affordable lineup | 314 | 321 | 335 |
| Closest shops | 40 | 20 | 60 |
| Opening gap above 1.5 | 9 | 7 | 10 |
| Fixed backups | 0 | 0 | 0 |

In the first pass Daredevil was required on 30/58 appearances. The final screen prefers shops where every card has an alternative within 1.3 points of the best. This is a soft target alongside the earlier checks. The closest shop still needs an all-green optimum. Daredevil dropped to 12/44 and the highest rate was Mister Terrific (DCU) at 10/35. Juggernaut, Kid Flash and Hela missed near-best. The first approach led 169 times and the second led 312 times, with four ties. Monitor route dominance and the three underused cards.

For the 64 days starting 2027-01-01, 32 used the new rules. On those shops, remove only the new finale twist, keep any Metal penalty, and run `lineupScores` with both approaches. Rescore its selected winner under the live rule. It fell below the new optimum on 10/32 days. The displayed optimum earned a bonus on 22/32. Neither the pair nor solo bonus displaced the original winner in their small samples (four and two days). Review these with more days before tuning. These are solver comparisons. Player difficulty and enjoyment need playtesting.

### V17 rating trial on fixed shops

Rebuilt the 365 v17 days starting 2027-01-01 and the 120 starting 2029-01-01. Held shops, prices, budgets and missions fixed. Recomputed the daily best for each variant and measured the best legal lineup containing each card. Near-best means within one point of the recomputed daily best.

| Card and rating change | Near-best before | Near-best after | Average gap before → after |
| --- | ---: | ---: | ---: |
| Juggernaut Power 5 → 6 | 0/24 | 3/24 | 2.86 → 2.62 |
| Kid Flash Utility 4 → 5 | 0/31 | 1/31 | 2.81 → 2.57 |
| Hela Utility 5 → 6 | 0/21 | 1/21 | 1.94 → 1.90 |
| Kid Flash Defense 2 → 3 alone | 0/31 | 1/31 | 2.81 → 2.21 |
| Kid Flash Utility 4 → 5 and Defense 2 → 3 | 0/31 | 4/31 | 2.81 → 2.01 |

The first three changes ran together. The Kid Flash alternatives kept the Juggernaut and Hela boosts. Each modified shop retained an all-green optimum and none of the tested cards became optimal or mandatory. The holdout produced one near-best appearance for Juggernaut at Power 6 and two for Kid Flash with both boosts. Hela missed near-best on all five holdout appearances. The trial leaves v17 ratings in place.

## Gauntlet v2 daily selection

V2 adopts the 10% decision-level cap above, preserving the candidate order, boss targets and two viable opening picks. Run `node scripts/gauntlet-difficulty.mjs` to compare the shipped selector against independent enumeration. Across all 365 dates in 2027, random play swept 5.72% and the border strategy swept 17.45%. Across the first 120 dates of 2028 those rates were 5.71% and 16.47%. All 485 days passed the opening check. The longest search evaluated 29 candidates. These are simulated strategies. First-attempt player results remain open.

### Gauntlet v2 finale choices

The same difficulty audit now tracks forced finales after pack four. Uniform random decisions left only one legal pair 32.94% of the time in 2027 and 32.78% in the 120-day holdout. At least one sweep kept multiple legal pairs available for the finale on 362/365 and 120/120 days respectively. These counts measure available choices, including pairs that would lose. The fourth recruit remains a choice even when both starters are exhausted.

## Gauntlet v3 shared passives

The [first pool](../gauntlet-v3.md#first-pool) aims to keep timing, coverage and extra stamina competitive on undefeated routes. Run `node scripts/gauntlet-passives.mjs 301` for the tuning sample and `node scripts/gauntlet-passives.mjs 302` for the holdout.

Each seed draws 50,000 six-hero lineups without replacement from the v16 catalog. The provisional price bands are 2–4, 3–5, 3–5, 4–6, 4–6 and 6–7. Each fight draws three distinct stats with equal probability. Targets rise from 6 through 10. Clearing two challenges wins. Search legal deployments for a sweep with fixed recruits, then give one hero a passive and repeat on the same lineup. Rotate the tested slot across all six positions. Baseline sweeps were possible for 2,143 and 2,071 lineups respectively.

Each cell shows newly sweepable lineups / eligible lineups. The percentage is the change in sweep availability for that passive’s eligible sample. Eligibility varies by slot, remaining tests and printed ratings.

| Passive | Tuning | Holdout |
| --- | ---: | ---: |
| Heavy Hitter | 727 / 41,584 (1.75%) | 721 / 41,600 (1.73%) |
| Burst Speed | 775 / 41,633 (1.86%) | 705 / 41,689 (1.69%) |
| Armor | 810 / 41,703 (1.94%) | 745 / 41,744 (1.78%) |
| Field Tactics | 884 / 41,585 (2.13%) | 860 / 41,639 (2.07%) |
| Wild Card | 924 / 41,735 (2.21%) | 957 / 41,556 (2.30%) |
| Overclock | 819 / 41,798 (1.96%) | 799 / 41,627 (1.92%) |
| Leadership | 894 / 47,906 (1.87%) | 850 / 47,926 (1.77%) |
| Adaptation | 879 / 46,199 (1.90%) | 861 / 46,208 (1.86%) |
| Mastery | 668 / 38,600 (1.73%) | 614 / 38,432 (1.60%) |
| Quick Start | 1,115 / 50,000 (2.23%) | 1,037 / 50,000 (2.07%) |
| Prep Time | 775 / 41,667 (1.86%) | 751 / 41,667 (1.80%) |
| Momentum | 769 / 41,667 (1.85%) | 827 / 41,667 (1.98%) |
| Regeneration | 654 / 33,334 (1.96%) | 630 / 33,334 (1.89%) |
| Fourth Wall combat bonus | 586 / 24,999 (2.34%) | 594 / 24,999 (2.38%) |

On seed 301, a flat +2 Speed opened 1,128 sweeps, while +2 Utility and +2 Tech opened 664 and 546. Reduce Speed on the second use and raise Utility and Tech to +3. A repeated-duo +1 across all tests opened only 189 of 41,667 eligible lineups. Drop that trigger.

**Fourth Wall.** Separately, sample an undefeated prefix with at least two winning duos. Compare choosing the best current duo across three possible next packs with choosing separately for each revealed pack. Both strategies optimize the next recruit and pair. The preview alone improved next-fight win probability by 0.11, 0.11 and 0.13 percentage points in packs 3–5 on seed 301 (18,965, 5,225 and 1,492 decisions). Seed 302 gave 0.11, 0.11 and 0.05 points (18,918, 5,320 and 1,478). Test the preview with a timed combat bonus. The two experiments have different outcomes and their rates cannot be added.

These estimates isolate mechanics on synthetic fights. The solver knows future recruits. Real assignment, simultaneous passives, boss rules, points and player decisions could shift their relative value. Recheck the pool with those systems before release, especially Fourth Wall and Mastery at opposite ends of the holdout range.

## Gauntlet v3 preview calendar

Run `node scripts/audit-gauntlet-v3.mjs` for the 2027 calendar and the first 120 days of 2028. Both ranges informed preview tuning. Reserve fresh dates for release validation. V3 uses all 265 v16 cards, one of 15 passives per hero, 15 bosses and targets 6, 8, 9, 10 and 11. Each day must allow a sweep from at least two first picks. The cap on the probability of sweeping through uniform random decisions is 0.025%. This is a generator setting. Human difficulty still needs playtesting.

The initial 6–10 targets, 2% random cap and 4–6 fifth pack let the immediate strategy sweep 169/365 and 49/120 days. Four heroes never appeared. Widening pack 5 to 4–7, raising later targets and tightening screening produced the following results.

| Measure | 2027 | First 120 days of 2028 |
| --- | ---: | ---: |
| Days passing the two-opening check | 365/365 | 120/120 |
| Average random sweep probability | 0.0137% | 0.0143% |
| Highest total printed ratings, then best current pair | 10/365 | 3/120 |
| Best immediate fight | 66/365 | 20/120 |
| Immediate fight plus future stamina value | 91/365 | 31/120 |
| Planner forced to use one final pair | 1/365 | 0/120 |
| Same boss as yesterday, by tier | 594/1,820 | 194/595 |
| Days offering Fourth Wall | 44/365 | 8/120 |
| Highest accepted attempt index | 122 | 112 |

All 15 bosses appeared in each period and all 265 heroes appeared across both. The immediate strategy uses the first boss’s printed stat sum for pick one and prioritizes victory then points on later decisions. The planner adds 30% of the best remaining printed stat sums each hero could cover with their remaining uses. Both see only available packs. Ties take the first option. The planner swept 122/485 days (25.2%), so check real first attempts against the provisional 5–10% target.

### Passive checks on assigned heroes

For each offer, remove just that hero’s ability, including any extra stamina or early pack access, then solve the same day again. “Changed” counts offers where the random sweep probability moved in either direction. “Essential” counts offers where removing the ability eliminated all sweeps. Results include effects of the assigned heroes and pack restrictions.

| Passive | Offers | Changed | Essential |
| --- | ---: | ---: | ---: |
| Fourth Wall | 52 | 26 | 10 |
| Mastery | 752 | 347 | 117 |
| Heavy Hitter | 882 | 344 | 98 |
| Quick Start | 1,032 | 351 | 97 |
| Wild Card | 629 | 174 | 57 |
| Overclock | 635 | 130 | 54 |
| Leadership | 750 | 229 | 59 |
| Momentum | 437 | 124 | 31 |
| Burst Speed | 299 | 81 | 18 |
| Rage | 465 | 128 | 27 |
| Armor | 674 | 176 | 39 |
| Prep Time | 488 | 136 | 27 |
| Adaptation | 912 | 234 | 35 |
| Strategist | 397 | 115 | 7 |
| Regeneration | 326 | 140 | 4 |

Fourth Wall now advances one manual pack opening, limited to packs 3 and 4. Review its high essential rate (10/52) alongside Mastery (117/752). Test whether Strategist and Regeneration give enough alternate winning choices. Test consecutive-day boss variety before launch.

## Gauntlet v4 opening fairness

V4 accepts dates where all three first picks and at least four of the nine opening duos can sweep. At least one sweep uses neither Deadpool nor She-Hulk, so early recruiting cannot be compulsory. The final target rises to 12. The uniform random sweep cap is 0.05%. Among candidates that pass those checks, the generator prefers days where even with full recruitment knowledge, every sweep requires fielding a duo that gives up points in a fight it wins. It searches up to 96 candidates for that preference, then uses the first otherwise eligible day. If none qualify, the search continues until one does.

Run `node scripts/audit-gauntlet-v3.mjs` for v3 and append `--v4` for the balanced preview. Both start with the same seeded candidates. Raising the finale target to 13 or tightening the cap to 0.022% increased candidate search lengths on the first 120 dates of 2027, with planner sweep rates of 40.0% and 37.5% respectively.

| Measure | V3 | V4 |
| --- | ---: | ---: |
| Days with a sweep from every first pick | 125/485 | 485/485 |
| Planner's opening duo has no sweep | 199/485 | 64/485 |
| Planner sweeps | 122/485 (25.2%) | 178/485 (36.7%) |
| Immediate strategy sweeps | 86/485 (17.7%) | 122/485 (25.2%) |
| Strongest printed ratings strategy sweeps | 13/485 (2.7%) | 33/485 (6.8%) |
| Fourth Wall required on days offered | 10/52 | 0/48 |
| Forced planner finale | 1/485 | 1/485 |

All 265 heroes appeared across the two periods. The greatest accepted attempt indices were 205 in 2027 and 201 in 2028. Fifty dates required giving up immediate points on every sweep. The broader opening coverage made five greens more attainable for both visible-information strategies despite the higher final target. This is a fairness pass. Test human sweep frequency before release and consider moving difficulty into later deployment decisions if needed.

In the matched removal audit, Mastery remained essential on 144 of 794 offers and Heavy Hitter on 140 of 846. Regeneration changed random sweep odds in 204 of its 338 offers without ever becoming compulsory. Use these results to prioritize the next passive experiments. Each test removes one offered hero's passive with all other cards and boss rules held fixed.

The first 120 dates of 2029 passed all opening and Fourth Wall checks. The planner swept 37/120 (30.8%) and picked a dead opening duo on 25/120 (20.8%). The immediate strategy swept 24/120 (20.0%). The highest accepted attempt index was 266. Run the same audit with `--v4 --fresh` to reproduce.

## Gauntlet v4 sweep routes and finale choices

Run `node scripts/measure-gauntlet-v4.mjs 2027-01-01 365` and `node scripts/measure-gauntlet-v4.mjs 2029-05-01 120` for the full 2027 calendar and the May 1–August 28, 2029 holdout. The script enumerates undefeated paths and checks each day's sweep count, random odds and best score against the production solver. Hero counts use deployments. A recruit who stays benched for a whole sweep counts as unused, including when they trigger Fourth Wall. The script emits per-hero and per-boss results as JSON.

| Measure | 2027 | Holdout |
| --- | ---: | ---: |
| Sweep-capable finale decisions with exactly one legal duo | 218/6,065 | 84/1,992 |
| Sweep-capable finale decisions with multiple winning duos | 195/6,065 | 70/1,992 |
| Days with at least one undefeated finale decision offering multiple winning duos | 46/365 | 15/120 |
| Days where every sweep has a forced legal finale duo | 10/365 | 3/120 |
| Days with tied daily-best routes | 231/365 | 80/120 |
| Days with a perfect 75-point route | 0/365 | 0/120 |
| Sweep routes benching the sixth recruit throughout | 162/6,279 | 123/2,064 |

V2's forced-finale baseline weights all random decisions. V4's first two rows count each sweep-capable decision equally and include the final recruit choice in the prefix. For a day-level comparison, at least one sweep kept more than one legal finale duo on 355/365 V4 dates in 2027 and 117/120 in the holdout, compared with 362/365 and 120/120 in the [V2 audit](#gauntlet-v2-finale-choices), which used a different holdout. A legal alternative can still lose. The table shows that viable alternatives are scarce even when stamina leaves several legal pairs.

With uniform random decisions, the chance of winning each fight among runs that entered undefeated was 84.9%, 30.7%, 22.8%, 12.0% and 4.2% across 2027. The holdout gave 84.8%, 28.3%, 22.1%, 11.7% and 4.9%. Poison Ivy was the easiest fight-two boss in both samples at 40.5% and 42.4%. Green Goblin was the hardest at 22.1% and 18.6%. These rates weight every recruit and legal deployment equally at its decision and describe the screened dates.

Mastery heroes were deployed on every sweep in 159/599 offers in 2027 and 42/199 in the holdout. Heavy Hitter heroes were deployed on every sweep in 149/636 and 59/220. Across the same offers, Mastery went unused on all sweeps 213/599 and 68/199 times, and Heavy Hitter 256/636 and 74/220. These counts reflect the hero's ratings, pack and bosses as well as the passive.

### Trials on fixed bosses and packs

| Variant | Days losing every sweep, 2027 / holdout | Days below the V4 opening guarantee, 2027 / holdout |
| --- | ---: | ---: |
| Mastery applies to ratings of 6+ | 54/365 · 14/120 | 101/365 · 27/120 |
| Heavy Hitter grants +1 Power | 66/365 · 29/120 | 95/365 · 45/120 |

Mastery at 6+ also makes 276 of 599 existing Mastery offers ineligible in 2027 and 94 of 199 in the holdout. Heavy Hitter at +1 preserves offer eligibility. Keep the current effects for the preview while testing narrower changes.

Lowering the final target from 12 to 11 increased days with multiple winning pairs at an undefeated finale decision to 223/365 and 70/120. Average random sweep odds rose from 0.030% in both samples to 0.122% and 0.105%. The 0.05% cap was exceeded on 261/365 and 90/120 days. Keep 12 for V4. The next experiment should compare finale boss rules or a generator preference for multiple winning finale pairs, with the V4 opening guarantees and sweep cap held in place. These trials used identical packs and bosses. A regenerated calendar and hidden-rating playtests remain open.

## Gauntlet finale selection trial

Run `node scripts/compare-gauntlet-finale-selection.mjs 2027-01-01 365` for the full year, `node scripts/compare-gauntlet-finale-selection.mjs 2029-05-01 120` for the previous holdout range, and `node scripts/compare-gauntlet-finale-selection.mjs 2030-01-01 120` for the fresh January 1–April 30, 2030 holdout. Each policy starts with the same versioned candidate sequence and keeps the all-three first-pick, four opening-duo, optional Fourth Wall and 0.05% random sweep guarantees. The script checks the baseline attempt against V4 for every date. It counts candidate evaluations, including when the search continues past the stated limit to find its first eligible day.

The planning-first and finale-first policies prefer a date with both a sweep-capable finale decision offering multiple winning duos and a required trade of immediate points earlier in the route. They differ in which of those conditions takes priority when no date has both. The broadest-finale policies choose the date with the highest fraction of sweep-capable finale decisions offering at least two winners. They break equal fractions in favor of the required points trade. Each finale decision includes the final recruit and an undefeated deployment history.

| Policy | Days with at least one alternative finale, 2027 / 2029 / 2030 | Days the planner reached an alternative finale, 2027 / 2029 / 2030 | Mean candidates evaluated in 2027 |
| --- | ---: | ---: | ---: |
| V4 | 46/365 · 15/120 · 22/120 | 4/365 · 0/120 · 3/120 | 92.9 |
| Planning first | 102/365 · 36/120 · 42/120 | 13/365 · 1/120 · 6/120 | 97.7 |
| Finale first | 113/365 · 43/120 · 46/120 | 14/365 · 2/120 · 6/120 | 97.7 |
| Finale first, 192 candidates | 196/365 · 72/120 · 78/120 | 24/365 · 9/120 · 9/120 | 190.5 |
| Broadest finale | 113/365 · 43/120 · 46/120 | 16/365 · 3/120 · 8/120 | 98.0 |
| Broadest finale, 192 candidates | 196/365 · 72/120 · 78/120 | 31/365 · 12/120 · 10/120 | 192.0 |

Across the full year, the 192-candidate broadest-finale policy raised the average share of sweep-capable decisions with multiple winning duos from 2.48% to 12.45%. The planner still encountered those choices on only 31/365 dates. It swept 151/365, versus 137/365 under V4, while the immediate strategy swept 103/365, versus 89/365 under V4. Both policies preserve the random cap. The planner knows every available card's ratings and sees packs as they open. These are simulated decisions with more information than players have in V4.

Keep this as a selector experiment. The 96-candidate planning-first policy preserves V4's required points-trade days in all three samples and provides a comparison with modest extra search. The 192-candidate broadest-finale policy provides the most alternatives, with roughly twice the generation work and a small improvement in how often the planner reaches them. Test changes to the finale boss rules on fixed packs before versioning a new preview, then use hidden-rating decisions to compare the combined changes.

## Gauntlet boss rule and hidden-rating trials

Run `node scripts/compare-gauntlet-finale-rules.mjs 2027-01-01 365 fixed v4 flat-one rest-one rest-zero` and repeat with `2030-05-01 120` for the May 1–August 28, 2030 holdout. The fixed comparison uses each original V4 day's seed, packs and bosses. Switch `fixed` to `regenerate` and use `v4 rest-one rest-zero v4-choice rest-zero-choice` to compare whole calendars. Regeneration preserves the V4 opening checks, optional Fourth Wall and 0.05% uniform random sweep cap. The `choice` variants keep the first qualified day requiring an immediate points trade when found. Otherwise they prefer a candidate with a finale decision that has multiple winning pairs.

The hidden-rating strategies use the average ratings for the recruit's visible passive, rounded by stat, until the recruit first fights. They see only current offers and use real results to update revealed ratings. One strategy chooses for the current fight and the planner also values future uses. A first loss is the first uncleared fight, even if the strategy later recovers. This simulation treats knowledge of character identity as ability knowledge and gives no estimate of human sweep rates.

### Finale penalties

At the same target of 12, compare the current penalty of 2 with a flat penalty of 1. The rest variants reduce the penalty to 1 or 0 if at least one fighter was already recruited and sat out fight four. A new finale recruit can fight beside a rested hero. The new recruit alone does not trigger the reduction.

| Fixed-packs finale rule | Days with at least one alternative finale, 2027 / holdout | Days above the random sweep cap, 2027 / holdout |
| --- | ---: | ---: |
| V4 | 46/365 · 15/120 | 0/365 · 0/120 |
| Flat penalty of 1 | 105/365 · 36/120 | 104/365 · 36/120 |
| Rested hero reduces penalty to 1 | 83/365 · 26/120 | 61/365 · 15/120 |
| Rested hero cancels penalty | 119/365 · 34/120 | 107/365 · 30/120 |

| Regenerated finale rule and selector | Days with at least one alternative finale, 2027 / holdout | Days the hidden-rating planner swept, 2027 / holdout |
| --- | ---: | ---: |
| V4 | 46/365 · 15/120 | 11/365 · 2/120 |
| Rested hero reduces penalty to 1 | 58/365 · 22/120 | 9/365 · 5/120 |
| Rested hero cancels penalty | 72/365 · 27/120 | 10/365 · 4/120 |
| V4 with finale choice preference | 102/365 · 33/120 | 12/365 · 2/120 |
| Rested hero cancels penalty with finale choice preference | 145/365 · 48/120 | 11/365 · 5/120 |

The combined rest and selection change produces more days with a possible backup duo at an average of 94.5 candidate evaluations in 2027, versus 92.9 for V4. With ratings known, the simulated planner reaches a finale with multiple winning duos on 18/365 days versus 4/365 under V4. With estimated ratings it does so on 1/365 in both cases and 0/120 in the holdout. The current preview keeps its penalty. More routes in the solver establish how much choice a well-prepared roster can have. The simulations with hidden ratings give limited evidence that this change would make those choices easier to reach.

The targeted trials `thanos-defense` and `thanos-rest-zero` use fixed days and change only Thanos. Moving Infinity Crush from Power to Defense yielded 51/365 and 14/120 days with an alternative finale, versus 46/365 and 15/120 under V4, and reduced the number meeting the opening guarantees to 311/365 and 96/120. Letting one rested hero cancel Infinity Crush raised alternative finales to 81/365 and 23/120. It pushed 47 and 16 dates over the sweep cap. Keep the Power rule for the preview.

### Early fights and information before the first deployment

Run the same script with `fixed v4 opener-five fight-two-one fight-two-seven` and `regenerate opener-five fight-two-one fight-two-seven` on both ranges. The V4 hidden-rating planner most often lost its first green on fight two, on 108/365 and 42/120 days. Lowering the opener target from 6 to 5 cut first-fight losses from 45 to 20 in 2027 and from 24 to 10 in the holdout after regeneration. Both samples produced the same number of sweeps as V4. Lowering fight two from 8 to 7 cut first losses there from 108 to 77 and from 42 to 21, while first losses on fights three and four increased. After regeneration the hidden-rating planner swept 11/365 and 6/120, compared with 11/365 and 2/120 under V4. The planner with known ratings swept 104/365 and 22/120, down from 137/365 and 41/120. The smaller fight-two penalty generated 7/365 and 2/120 hidden-rating sweeps. Keep the existing targets and penalties for the rating clue trial.

Run `node scripts/compare-gauntlet-finale-rules.mjs 2027-01-01 365 clues` and repeat with `2030-05-01 120`. Use the same V4 days and planner. The strengths strategy sees the names of the two highest stats and substitutes average ratings among heroes with those strengths. The band strategy sees ranges of 1–3, 4–5 and 6–7 and uses estimates of 2, 5 and 6. Printed ratings replace those estimates after the first fight. The clue comparison preserves the underlying routes and random sweep odds because the fights, packs and decisions available to players are identical.

| Clues for unrevealed recruits | Planner sweeps, 2027 / holdout | Planner picked an opening duo with no sweep route, 2027 / holdout |
| --- | ---: | ---: |
| Ability only | 11/365 · 2/120 | 123/365 · 47/120 |
| Two strongest stats | 22/365 · 4/120 | 93/365 · 42/120 |
| Rating ranges | 58/365 · 10/120 | 77/365 · 33/120 |

The planner with ranges reached a finale with more than one winning duo on 3/365 and 0/120 dates. Rating clues made the bigger difference to finishing a sweep and made blind openings less common. V5 exposes the ranges for playtesting on the same V4 calendar. Exact ratings and fight totals still unlock through deployment. Test whether players can use the extra information quickly and whether it leaves enough discovery. [V5 rating-range preview](../../gauntlet.html?v=5)

## Gauntlet passive decisions

Run `node scripts/audit-gauntlet-passive-decisions.mjs 2027-01-01 365 decisions` and repeat with `2031-06-01 120` for the June 1–September 28, 2031 holdout. Enumerate every undefeated path on the V4 calendar used by V5. Count one opportunity per available hero and deployment decision that offers at least one winning pair. Remove that hero's passive from the current decision while preserving previous results, recruits and deployments. The numerator counts decisions where at least one winning pair disappears. An essential result removes every winning pair from that particular decision. The audit checks enumerated sweep counts against the solver on each date.

Regeneration is tested by removing duos using the hero's third deployment. Fourth Wall is tested only at the fight where its early recruit is available, by removing pairs that use that recruit. The Fourth Wall row describes those early-pack decisions. It cannot be compared directly with abilities that are counted every time their owner is available.

| Passive | Changes a winning choice, 2027 | Changes a winning choice, holdout |
| --- | ---: | ---: |
| Mastery | 5,488/10,697 (51.3%) | 1,892/3,759 (50.3%) |
| Heavy Hitter | 3,887/8,551 (45.5%) | 1,181/2,798 (42.2%) |
| Rage | 2,305/5,811 (39.7%) | 835/2,249 (37.1%) |
| Leadership | 3,144/8,795 (35.7%) | 943/3,059 (30.8%) |
| Armor | 2,192/7,092 (30.9%) | 593/1,812 (32.7%) |
| Wild Card | 2,398/7,854 (30.5%) | 1,017/3,519 (28.9%) |
| Momentum | 1,300/4,598 (28.3%) | 544/1,579 (34.5%) |
| Burst Speed | 1,519/5,705 (26.6%) | 522/2,040 (25.6%) |
| Prep Time | 1,381/5,697 (24.2%) | 355/1,539 (23.1%) |
| Adaptation | 1,953/8,984 (21.7%) | 708/3,080 (23.0%) |
| Strategist | 705/4,020 (17.5%) | 293/1,508 (19.4%) |
| Overclock | 1,291/7,388 (17.5%) | 453/2,374 (19.1%) |
| Quick Start | 2,835/16,220 (17.5%) | 1,332/5,301 (25.1%) |
| Regeneration | 767/6,700 (11.4%) | 208/1,821 (11.4%) |
| Fourth Wall | 709/781 (90.8%) | 460/523 (88.0%) |

Every finale tests Power and Defense. At the finale, removing Mastery took away a winning pair in 72.4% and 74.9% of opportunities. Heavy Hitter affected 62.8% and 66.8%, Armor affected 63.0% and 63.4%, and Rage affected 78.2% and 76.6%. Burst Speed affected none because Speed is absent from the finale. Adaptation and Quick Start also affected none there on these screened days, after contributing to earlier fights. These are opportunities weighted equally across enumerated histories, not rates of player choices.

### Fixed pack trials

Use the same command and dates with `fixed`. `mastery-follow-up` keeps the 5+ threshold on debut and raises it to 6+ on the second deployment. `heavy-follow-up` grants +2 Power on debut and +1 on the second deployment. `heavy-rest` grants +2 Power except when appearing in consecutive fights, when it grants +1. `combined` tests the Mastery and Heavy Hitter rest changes together. The Darkseid variants replace Power with Speed or Tactics and keep the same Defense and Utility tests and Omega Beams rule.

| Fixed pack variant | Days losing every sweep, 2027 / holdout | Days below the opening guarantees, 2027 / holdout |
| --- | ---: | ---: |
| Mastery follow-up | 22/365 · 9/120 | 57/365 · 19/120 |
| Heavy Hitter follow-up | 15/365 · 5/120 | 27/365 · 12/120 |
| Heavy Hitter rest | 13/365 · 4/120 | 23/365 · 10/120 |
| Combined | 36/365 · 13/120 | 79/365 · 28/120 |
| Darkseid tests Speed | 68/365 · 12/120 | 81/365 · 17/120 |
| Darkseid tests Tactics | 56/365 · 11/120 | 73/365 · 16/120 |

The passive trials keep the same offers eligible. Both Darkseid trials make 106 existing offers ineligible in 2027 and 30 in the holdout because their passive can no longer affect any remaining test. The changed fight appears only on Darkseid days. Compare the regenerated calendars to evaluate the variants with their own eligible offers.

### Regenerated calendars

Use the same dates with `regenerate`. Each variant draws packs using its own boss tests and passive eligibility and applies the existing V4 guarantees. The planner sees the V5 rating ranges until a hero fights. The audit checks all three first picks, four opening duos, optional Fourth Wall and the 0.05% random sweep cap on every generated day.

| Variant | Rating-range planner sweeps, 2027 / holdout | Days with more than one winning duo at some undefeated finale, 2027 / holdout |
| --- | ---: | ---: |
| V4 rules | 58/365 · 18/120 | 46/365 · 22/120 |
| Mastery follow-up | 53/365 · 16/120 | 53/365 · 24/120 |
| Heavy Hitter follow-up | 57/365 · 18/120 | 38/365 · 20/120 |
| Heavy Hitter rest | 57/365 · 18/120 | 40/365 · 21/120 |
| Combined passive changes | 55/365 · 16/120 | 46/365 · 22/120 |
| Darkseid tests Speed | 49/365 · 15/120 | 41/365 · 18/120 |
| Darkseid tests Tactics | 61/365 · 15/120 | 46/365 · 17/120 |

Mastery follow-up reduced the finale decisions it changed to 63.1% and 67.4%, compared with 72.4% and 74.9% in V4. Its changes raised the reliance on Heavy Hitter to 64.5% and 72.7% from 62.8% and 66.8%. Heavy Hitter rest cut its own rates to 60.8% and 62.0%, while Mastery rates rose to 74.2% and 78.9%. Darkseid's Speed test gave Burst Speed a way to enable a winning finale duo and lowered the planner's sweep count in both samples. Tactics lowered Heavy Hitter reliance in both samples and had mixed planner results across the year and holdout.

The combined change reduced Mastery's rates to 65.9% and 66.6%, and Heavy Hitter's rates to 61.5% and 63.5%. Days with alternative finale duos matched V4 in both samples, and the rating-range planner swept fewer days. Keep the current passive rules and boss tests for the V5 preview. The next balance work is to give underused passives clearer boss matchups and test targeted assignments using the same decision audit.

## Gauntlet undertested stat matchups

Run `node scripts/audit-gauntlet-passive-decisions.mjs 2027-01-01 365 regenerate v4 darkseid-speed-10` and repeat with `2032-05-01 120` for the fresh May 1–August 28, 2032 holdout. Both dates use the V5 rating-range planner. Use `fixed` instead of `regenerate` to compare the same V4 packs and bosses, with only the named matchup changed. All regenerated days met the three-first-pick, four-opening-duo and optional Fourth Wall guarantees and the 0.05% random sweep cap.

Darkseid at Speed 10 preserves the Defense and Utility targets at 12 and uses the original Omega Beams rule. Darkseid at Speed 11 uses the same matchup with a higher Speed target. Thanos Utility replaces Defense with Utility at 11 and leaves Power and Tactics at 12. The combined variant uses Darkseid at Speed 11 and Thanos at Utility 11. The two Tactics variants swap Darkseid's Defense challenge for Tactics and make it the answer to Omega Beams. Doomsday's fourth-fight trial replaces Power with Speed and moves his penalty to Speed. Doctor Doom's fourth-fight trial replaces Power with Utility and moves his penalty to Utility.

| Regenerated matchup | Rating-range planner sweeps, 2027 / holdout | Days with an alternative winning finale duo, 2027 / holdout |
| --- | ---: | ---: |
| V5 calendar | 58/365 · 18/120 | 46/365 · 19/120 |
| Darkseid Speed 10 | 54/365 · 18/120 | 49/365 · 18/120 |
| Darkseid Speed 11 | 49/365 · 18/120 | 48/365 · 13/120 |
| Thanos Utility 11 | 45/365 · 21/120 | 47/365 · 25/120 |
| Combined Speed 11 and Utility 11 | 39/365 · 23/120 | 49/365 · 15/120 |
| Darkseid Speed 10 and Tactics 12 | 44/365 · 13/120 | 37/365 · 14/120 |
| Darkseid Speed 10 and Tactics 11 | 44/365 · 13/120 | 47/365 · 16/120 |
| Doomsday Speed | 51/365 · 17/120 | 45/365 · 16/120 |
| Doctor Doom Utility | 46/365 · 18/120 | 46/365 · 17/120 |

Other variant names are `darkseid-speed-11`, `thanos-utility-11`, `diverse-finales`, `darkseid-evasion`, `darkseid-evasion-11`, `doomsday-speed` and `doom-utility`. At fixed packs, Darkseid Speed 10 removed the last sweep on 42/365 and 10/120 dates, so V6 regenerates eligible packs and screened attempt numbers. Mean random sweep odds on V6 were 0.030% and 0.029%, versus 0.030% and 0.028% on V5. The immediate strategy swept 38/365 and 15/120 on V6, versus 37/365 and 17/120 on V5.

On the regenerated Speed-10 calendar, Burst Speed changed 25.8% and 13.2% of qualifying finale decisions, up from zero in both V5 samples. Adaptation changed 4.7% and 9.8%, also up from zero. Armor's rates increased from 63.0% to 66.2% and from 55.5% to 69.2%. In the holdout, the rating-range planner beat the new Darkseid 8 of 13 times after entering undefeated, versus 5 of 8 on V5. V6 makes this matchup available for playtesting with a separate save version. The dated example uses the same boss lineup in V5 and V6, with packs generated for each version's tests. [V6 Darkseid preview](../../gauntlet.html?day=2027-01-02&v=6) · [V5 comparison](../../gauntlet.html?day=2027-01-02&v=5)

## Gauntlet packs and stamina trials

Run `node scripts/audit-gauntlet-packs-stamina.mjs 2027-01-01 365 matched` and repeat with `2033-05-01 120` for the fresh May 1–August 28, 2033 holdout. The matched trial preserves V6's accepted attempt and boss lineup. Pack variants preserve the offers before the changed pack. The stamina variants preserve every offer. Use `regenerate` in place of `matched` to screen each variant's own days. The planner and immediate strategy see the V5 and V6 rating ranges and actual ratings after deployment.

The pack trials cap pack four at $5, raise pack five's minimum from $4 to $5, or lower pack six's minimum from $6 to $5. The stamina trials give the first recruit three uses at recruitment or let a two-use first recruit earn a finale-only third use by sitting out fight two or fight three. Regeneration keeps all three normal uses under either reserve variant.

| Regenerated rule | Planner sweeps, 2027 / holdout | Planner used an opening recruit in fight four or five, 2027 / holdout | Days with an alternate winning finale, 2027 / holdout |
| --- | ---: | ---: | ---: |
| V6 | 54/365 · 22/120 | 103/365 · 31/120 | 49/365 · 23/120 |
| Pack four caps at $5 | 53/365 · 15/120 | 131/365 · 39/120 | 46/365 · 22/120 |
| Pack five starts at $5 | 39/365 · 18/120 | 113/365 · 35/120 | 55/365 · 12/120 |
| Pack six starts at $5 | 41/365 · 15/120 | 111/365 · 34/120 | 51/365 · 12/120 |
| First recruit starts with three uses | 55/365 · 16/120 | 164/365 · 58/120 | 129/365 · 42/120 |
| First recruit earns a reserve by resting in fight two | 53/365 · 17/120 | 126/365 · 43/120 | 64/365 · 23/120 |
| First recruit earns a reserve by resting in fight three | 49/365 · 12/120 | 158/365 · 56/120 | 66/365 · 26/120 |

At fixed V6 seeds, changing the later packs removed all sweeps on 103–147 dates in 2027 and 35–51 dates in the holdout, depending on the pack. Keep the V6 bands for the preview. In V6, 2,472 of 8,311 sweep routes used an opening recruit in one of the last two fights. The planner fielded the sixth recruit on 471 of 485 dates. The first recruit with three uses increased the number of sweeps the solver could find and lowered random sweep odds from about 0.030% in V6 to 0.023% and 0.022%. Uniform random play also had more legal choices to divide its probability across. The planner saw more alternative finales but had a lower sweep rate in the holdout.

Under uniform random decisions, one legal finale duo remained in 20.1% and 20.7% of V6 runs. The fight-two reserve reduced that to 14.6% and 15.2%. The fight-three reserve reduced it to 3.0% in both samples. The always-on third use eliminated it. The V6 rating-range planner reached a forced finale on 3/485 dates and the immediate strategy on 14/485. Those rates support keeping two normal uses while testing whether players can manage stamina with the existing clues.

Every regenerated day passed the V6 opening checks, optional Fourth Wall and 0.05% random sweep cap. To verify every legal history, the audit enumerates stamina and pack-timing states through the finale, including after lost fights. Histories that differ only in stats or stat bonuses have the same legal choices and share a memoized calculation. Before fight `r + 1`, at least `r + 2` heroes have joined, each starts with at least two uses, and exactly `2r` uses have been spent. That leaves at least four uses across the roster. With at most three uses on one hero, at least two are available.

## Gauntlet boss difficulty and daily-best ties

Run `node scripts/audit-gauntlet-boss-scoring.mjs 2027-01-01 365 fixed v6` and repeat with `2034-05-01 120` for the fresh May 1–August 28, 2034 holdout. The audit counts conditional win rates for the rating-range planner, the immediate strategy, a planner with exact available ratings, and uniform random decisions. The denominators are runs that reached that fight undefeated. The JSON gives all 15 bosses. The independent path traversal checks daily sweep counts, random sweep odds, and the best score against the solver.

| Fight | Rating-range planner, 2027 | Rating-range planner, holdout | Random win rate, 2027 / holdout |
| --- | ---: | ---: | ---: |
| 1 | 360/365 (98.6%) | 120/120 (100%) | 85.3% · 85.3% |
| 2 | 284/360 (78.9%) | 87/120 (72.5%) | 30.1% · 28.8% |
| 3 | 189/284 (66.5%) | 58/87 (66.7%) | 23.3% · 23.0% |
| 4 | 116/189 (61.4%) | 40/58 (69.0%) | 12.9% · 11.8% |
| 5 | 54/116 (46.6%) | 22/40 (55.0%) | 3.9% · 4.5% |

The rating-range planner found Deathstroke the hardest fight-two boss in both samples, at 82/116 and 24/41. Poison Ivy was the easiest at 126/148 and 38/46. The hardest fight-three boss was Magneto, at 45/78 and 16/29. The finale recorded the lowest conditional win rate in both samples. The holdout planner cleared fight four slightly more often than fight three among the runs that reached each undefeated.

Every boss had multiple pairs that could beat it on some sweep paths in both samples. In 2027, this was true on all 365 dates for fights one and two, 334/365 for fight three, 284/365 for fight four, and 174/365 for the finale. This counts pairs across different paths, including their individual picks and deployments.

### How much score rounding contributes to ties

| Scoring or tie measure | 2027 | Holdout |
| --- | ---: | ---: |
| Daily best tied under V6 | 247/365 | 75/120 |
| Daily-best runs fielded different sets of heroes | 234/365 | 71/120 |
| Tie remains after preferring more cleared challenges | 224/365 | 68/120 |
| Tie remains after comparing unrounded capped points | 170/365 | 49/120 |
| Daily best tied when points are rounded once per fight | 247/365 | 75/120 |

The score trials use the same fights and sweep routes. Exact points compare ties using capped `5 × total / target` values before rounding, with integer fractions in the audit. The once-per-fight trial adds those capped points for a fight and rounds the subtotal down. Both respect the 15/75 ceilings. Most ties already reward different teams. Exact tie scoring would add a comparison beyond the shown integer score and still leaves 219 tied days across the samples. Keep the current scoring and credit tied runs equally. The planner matched the daily best on 21/365 and 9/120 days.

### Deathstroke and Magneto trials

Run the same commands with `fixed` and `regenerate`, leaving the variant names blank to run every option. Deathstroke trials either lower his Defense penalty from 2 to 1 or lower his Speed target from 8 to 7. Magneto trials either lower his Speed penalty from 2 to 1 or trigger it only at base Tech 6+, which aligns with the visible 6–7 rating range. The combined trial lowers both penalties to 1.

On fixed V6 days, Deathstroke's Speed target of 7 increased the planner's conditional wins from 82/116 to 95/116 in 2027 and from 24/41 to 33/41 in the holdout. It also pushed 68 and 21 days above the random sweep cap. The smaller penalty changed the planner's conditional results to 80/116 and 28/41, with 15 and 11 days above the cap. Magneto's variants produced small, mixed changes in the planner's win rate on fixed packs. Rescreening is required for a playable rules variant.

| Regenerated rule | Planner sweeps, 2027 / holdout | Immediate strategy sweeps, 2027 / holdout |
| --- | ---: | ---: |
| V6 | 54/365 · 22/120 | 38/365 · 12/120 |
| Deathstroke penalty of 1 | 50/365 · 22/120 | 35/365 · 12/120 |
| Deathstroke Speed target of 7 | 44/365 · 15/120 | 28/365 · 9/120 |
| Magneto penalty of 1 | 54/365 · 22/120 | 37/365 · 12/120 |
| Magneto triggers at Tech 6+ | 54/365 · 21/120 | 35/365 · 8/120 |
| Both penalties of 1 | 51/365 · 23/120 | 34/365 · 13/120 |

All regenerated candidates kept the V6 opening guarantees, optional Fourth Wall and the 0.05% random sweep cap. The lower Speed target improved the chance of clearing Deathstroke, even after rescreening. Across the full days, both simulated strategies swept less often and the planner matched the daily best less often. The mild Magneto nerf made little difference. Keep the current V6 boss rules and track Deathstroke and Magneto in playtests.

## Gauntlet planning and boss rotation

Run `node scripts/audit-gauntlet-daily-selection.mjs 2027-01-01 365` and repeat with `2035-05-01 120` for the fresh May 1–August 28, 2035 holdout. Each policy searches the same V6 candidate sequence. Every chosen day retains all three first picks, four opening duos, a sweep without Fourth Wall, and the 0.05% random sweep cap. The script verifies V6's accepted attempt on every day. The planner uses the visible rating ranges and values remaining uses against later bosses. The immediate strategy uses the same information and prioritizes the current fight.

V6 prefers a day where every sweep requires giving up points in at least one fight it wins. The openings-first trial chooses more sweepable opening duos when candidates share that property. The all-tier schedule prefers each boss once in every three days. The pair and weekly selectors compare with the previously selected day inside each group. The planning-first selectors prioritize days that require a points trade. Weekly rotation first prioritizes fewer repeated bosses. An uncached browser using an anchored selector has to rebuild the earlier days in its group to recover the same challenge.

| Selector | Planner sweeps, 2027 / holdout | Immediate sweeps, 2027 / holdout | Boss repeats across adjacent dates, 2027 / holdout | Mean uncached candidates evaluated, 2027 / holdout |
| --- | ---: | ---: | ---: | ---: |
| V6 | 54/365 · 18/120 | 38/365 · 7/120 | 604/1,820 · 211/595 | 92.0 · 92.6 |
| Openings first | 50/365 · 19/120 | 35/365 · 10/120 | 596/1,820 · 221/595 | 97.0 · 99.4 |
| All-tier schedule | 49/365 · 18/120 | 35/365 · 10/120 | 599/1,820 · 207/595 | 97.7 · 99.4 |
| Paired planning first | 48/365 · 20/120 | 40/365 · 6/120 | 499/1,820 · 179/595 | 141.1 · 140.6 |
| Weekly planning first | 42/365 · 18/120 | 36/365 · 7/120 | 445/1,820 · 159/595 | 385.8 · 383.1 |
| Weekly rotation first | 44/365 · 19/120 | 38/365 · 7/120 | 419/1,820 · 140/595 | 385.8 · 383.1 |

On V6 in 2027, the planner swept 29 dates the immediate strategy missed, and the immediate strategy swept 13 the planner missed. The holdout split was 14 to 3. Openings first reduced planner picks of an opening duo with no sweep route from 65 to 47 in 2027 and from 24 to 17 in the holdout. In 2027 it also produced fewer days with an alternative winning finale and fewer planner sweeps. The strongest weekly rotation cut many repeats but cost about four times as much cold generation. It favored the required points trade on 28/365 dates versus 43/365 under V6.

### Rotate the finale before drawing packs

Preference-only finale selectors reduced repeats modestly. Replacing V6 only when a pair or week would repeat the finale kept more of its daily boards. Paired replacement reduced finale repeats from 131 to 107 in 2027 and from 43 to 32 in the first holdout at about 1.5 times the cold-generation work. Locking the finale by rejecting mismatched boards eliminated the repeats but evaluated an average of 144.8 candidates in 2027.

V7 assigns the finale boss before drawing packs. It rotates through all three finale bosses in a three-date block and shuffles the second and third slots. The first slot stays fixed so there is no consecutive repeat at the block boundary. Packs are drawn for the selected boss's challenges. V7 prefers candidates where a sweep requires a points trade, then those with more opening duos that can sweep. Each date can be rebuilt independently, including when precomputed attempts are unavailable.

Run `node scripts/audit-gauntlet-daily-selection.mjs 2027-01-01 365 v6 direct-finales direct-openings` and repeat for `2035-05-01 120` and the second fresh holdout `2036-05-01 120`. The `direct-openings` option checks its accepted attempts against V7. `direct-finales` applies the same scheduled boss with the old opening preference.

| Measure | V6, 2027 / 2035 / 2036 | V7, 2027 / 2035 / 2036 |
| --- | ---: | ---: |
| Consecutive finale repeats | 131/364 · 43/119 · 46/119 | 0/364 · 0/119 · 0/119 |
| Planner sweeps | 54/365 · 18/120 · 13/120 | 49/365 · 18/120 · 19/120 |
| Immediate strategy sweeps | 38/365 · 7/120 · 10/120 | 37/365 · 12/120 · 17/120 |
| Planner opening duos without a sweep route | 65/365 · 24/120 · 32/120 | 57/365 · 15/120 · 19/120 |
| Mean sweepable opening duos, out of nine | 5.66 · 5.42 · 5.60 | 6.21 · 6.19 · 6.42 |
| Planner reached a forced finale | 2/365 · 0/120 · 0/120 | 2/365 · 1/120 · 0/120 |
| Mean candidate evaluations | 92.0 · 92.6 · 87.8 | 97.5 · 99.9 · 95.9 |

The old opening preference with direct rotation produced 42, 17 and 15 planner sweeps and 78, 22 and 23 planner picks from dead opening duos. V7's wider-opening preference kept the planner ahead in all three windows. The aggregate sweep advantage over the immediate strategy narrowed from 30 days to 20. V7 lowered the number of dead openings from 121 to 91 and kept every existing sweep guarantee. Other bosses can still repeat. Compare how players notice the finale rotation and plan after the opening. [V7 preview](../../gauntlet.html?v=7)

## Gauntlet targeted passive assignments

Run `node scripts/audit-gauntlet-hero-assignments.mjs 2027-01-01 365 offers` and repeat with `2037-05-01 120` for the May 1–August 28, 2037 holdout. The audit enumerates sweep routes for every offer and verifies their count against the V7 solver. It measures how often a card is fielded in every sweep or in none. It then removes the passive from that one card with the same heroes, packs and bosses. Removing Regeneration also removes its third use, and removing Fourth Wall removes early recruitment.

| V7 hero | Offers, 2027 / holdout | Offers where no sweep fielded the hero, 2027 / holdout | Offers where removing the passive removed every sweep, 2027 / holdout |
| --- | ---: | ---: | ---: |
| Sentry | 32 · 9 | 4 · 0 | 12 · 4 |
| General Zod | 40 · 12 | 16 · 4 | 13 · 2 |
| Vision | 28 · 15 | 11 · 5 | 9 · 4 |
| Firestorm | 26 · 12 | 22 · 10 | 1 · 0 |
| Mister Miracle | 31 · 9 | 26 · 5 | 0 · 0 |
| Rogue | 23 · 7 | 21 · 6 | 0 · 0 |
| Cable | 39 · 19 | 29 · 14 | 4 · 1 |

Firestorm, Mister Miracle and Rogue never appeared in a winning finale in these samples, despite offers in packs four to six. Vision's Armor was required for a sweep on 13 of its 43 offers. General Zod's Leadership had a comparable rate in the full year. The concentration extends beyond a single ability.

### Assignment trials

With the same start and count, use `fixed` for the original boards and `regenerate` to draw and screen a new calendar from each variant's eligible heroes. Select variants by name after the mode. The planner sees rating ranges for unrevealed recruits and exact values once a recruit fights. The global Armor and Mastery counts remove that passive from every offered hero who carries it, then check whether every sweep disappears.

- `armor-tech` assigns Overclock to Vision, Steel and War Machine. It uses their Tech ratings while maintaining the printed Defense on their cards.
- `armor-flex` assigns Wild Card to Jessica Cruz and Burst Speed to Superman (2025). Their Utility and Speed give them distinct matchups.
- `mastery-specialists` assigns Burst Speed to Sentry and Wild Card to Phoenix, narrowing their bonuses to specific strengths.
- `utility-tech` assigns Wild Card to Firestorm and Mister Miracle, and Overclock to Cable. These bonuses use transmutation, escape tools and advanced weapons to give the three roles more chances at a late deployment.
- `terrific-overclock` assigns Overclock to Mister Terrific (2025) for his T-Spheres.
- `combined` runs `armor-flex` and `utility-tech` together. `firestorm-wild`, `miracle-wild`, `miracle-prep`, `cable-overclock` and `rogue-wild` isolate assignments. Mister Miracle's Prep Time trial rewards benching him before deployment.

The matched Armor Tech, Armor Flex and Mastery Specialists trials removed all sweeps on 18, 14 and 22 of 485 existing days respectively. The Utility and Tech group removed all sweeps on two days. It also made 86 existing offers ineligible after the assignment changes. Regeneration is required to compare how each roster works with its own offers.

| Regenerated assignment | Planner sweeps, 2027 / 2037 | Days where Armor was essential, 2027 / 2037 | Days with an alternative winning finale duo, 2027 / 2037 |
| --- | ---: | ---: | ---: |
| V7 | 49/365 · 23/120 | 67/365 · 18/120 | 47/365 · 19/120 |
| Armor Tech | 56/365 · 14/120 | 43/365 · 11/120 | 48/365 · 16/120 |
| Armor Flex | 54/365 · 27/120 | 49/365 · 20/120 | 42/365 · 16/120 |
| Mastery Specialists | 52/365 · 21/120 | 69/365 · 24/120 | 46/365 · 16/120 |
| Utility and Tech | 50/365 · 14/120 | 81/365 · 15/120 | 50/365 · 17/120 |
| Mister Terrific Overclock | 45/365 · 17/120 | 66/365 · 21/120 | 58/365 · 18/120 |
| Combined | 57/365 · 15/120 | 48/365 · 18/120 | 43/365 · 21/120 |

In the individual tests, Mister Miracle could fight in a winning finale on 6 of 40 original offers with Prep Time, up from zero with Adaptation. Each fixed day still had a sweep through at least four opening duos covering all three first picks. After regeneration, he could fight in a winning finale on 4 of 18 offers, and the planner swept 68 of 485 days versus 72 on V7. Wild Card gave him more winning finales and produced mixed planner results across the samples. Firestorm and Rogue with Wild Card were offered less often under their new eligibility. Cable with Overclock improved his finale use on fixed offers in 2027, but the regenerated planner swept fewer days in the holdout.

Use `jessica-wild` and `superman-speed` to isolate Armor Flex. A second holdout starts on May 1, 2038 and runs 120 dates. Both isolated changes produced fewer planner sweeps than V7 in 2027. In the fresh holdout, Armor Flex swept 22/120 versus 20/120 for V7. Across all three samples it reduced Armor-essential dates from 99 to 77, raised Mastery-essential dates from 168 to 181, and reduced days with multiple winning finale duos from 84 to 72. Mister Miracle with Prep Time swept 18/120 against 20/120 and could fight in a winning finale on one of nine offers. All regenerated variants preserved the V7 opening guarantees, optional Fourth Wall, and the 0.05% random sweep cap.

Keep the V7 assignments for playtesting. January 10, 2027 offers a Darkseid finale where Burst Speed opens additional winning routes and a sweep also survives without the Armor bonus. February 19, 2027 offers an Ultron matchup where Vision's Armor is essential. Use these days to observe whether players recognize a specialist as a finale counter and save a deployment for it. [Darkseid fixture](../../gauntlet.html?day=2027-01-10&v=7) · [Ultron fixture](../../gauntlet.html?day=2027-02-19&v=7)
