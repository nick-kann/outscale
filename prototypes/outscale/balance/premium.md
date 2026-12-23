# OUTSCALE • Premium price trial

**The [next playtest](../roster-v6.md#the-72-by-price) uses Anubis and Ra at $6 and Grim Reaper at $7.** This moves from five $6 and eleven $7 recruits to seven and nine. The two discounts let both premium and lower-cost teams compete on 292 dates. Adding the Reaper discount raises that to 297 but costs 32 dates with a competitive team made entirely of $2–$5 recruits.

To reproduce the working prices, select `anubis+ra` in the experiment output. Use [proposal 6](../roster-v6.json) with [ratings v8](../ratings-v8.json) and [jobs v7](encounters-v7.json). The [proposal 7 file](../prices-v7.json) lists all three discounts. Applying them together reproduces the separate eight/eight experiment. No published version reads this file.

## What changed on identical shops?

The experiment uses the existing [screening criteria](README.md#what-we-tested) on 365 dates in 2027 and 120 more from January 1 through April 29, 2036. Each of the eight combinations uses the same dates, encounters and random streams. A competitive team scores within one point of best. A forced recruit appears on every competitive team for a shop. Premium means $6 or $7. Awards for an all-green optimum require at least 12/15 in every phase.

On the same 485 shops with budgets fixed at $12–$14, the three discounts made these recruits competitive much more often. Results count distinct dates, including backup appearances.

| Recruit | Offers | Competitive at $7 → $6 | In an optimum at $7 → $6 | Forced at $7 → $6 |
| --- | ---: | ---: | ---: | ---: |
| Anubis | 100 | 10 → 46 | 2 → 22 | 0 → 1 |
| Ra | 114 | 17 → 81 | 3 → 27 | 0 → 2 |
| Grim Reaper | 106 | 20 → 90 | 8 → 37 | 0 → 3 |

The three discounts raised the optimum on 69 dates. On 13 dates the higher score left one phase below 12. The original all-green teams remain affordable. The number of shops meeting every preference dropped from 483 to 399, mostly because 71 shops now exceeded ten near-best assignments.

**Fixed Kraken.** Only Anubis appears. The $14 shop retains its unique all-green 39.6 optimum and the same opening maxima. The new 38.6 alternative puts Anubis on fortification (14.0), the Headless Horseman on tentacles (13.3) and Mulan on the final hold (11.3). That raises near-best assignments from ten to eleven, one over the screening preference.

## What happens when shops are generated for the new prices?

The second pass independently selects the first passing shop or closest green fallback for each date. This can change which cards and budgets players see. All eight variants found green optima on all 485 dates. The first two number columns below show fixed-shop results. The rest show regenerated results.

| Discount to $6 | Fixed green | Fixed full pass | New full pass | Premium option | $2–$5 option | Both options | Forced instances |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| None | 485 | 483 | 483 | 354 | 397 | 266 | 241 |
| Anubis | 483 | 468 | 485 | 369 | 391 | 275 | 246 |
| Ra | 481 | 452 | 484 | 385 | 384 | 284 | 260 |
| Grim Reaper | 478 | 437 | 485 | 408 | 360 | 283 | 230 |
| **Anubis and Ra** | **479** | **439** | **485** | **395** | **382** | **292** | **259** |
| Anubis and Grim Reaper | 476 | 424 | 485 | 420 | 354 | 289 | 233 |
| Ra and Grim Reaper | 474 | 410 | 485 | 426 | 351 | 292 | 236 |
| All three | 472 | 399 | 485 | 432 | 350 | 297 | 237 |

The triple discount produces fewer total forced picks than the recommended pair. The concern is how often the generator selects the Reaper and how frequently he wins. Lowering only his price puts him in an optimum on 150 of 191 offers. The pattern persists across both samples when all three cost $6.

| All three at $6 | 2027 optimal / offered | 2036 optimal / offered | Combined competitive / offered | Combined forced |
| --- | ---: | ---: | ---: | ---: |
| Anubis | 22/90 | 9/25 | 52/115 | 6 |
| Ra | 38/96 | 16/40 | 101/136 | 7 |
| Grim Reaper | 101/139 | 30/40 | 163/179 | 30 |

With only Anubis and Ra discounted, Anubis reaches an optimum on 39/119 offers, Ra on 76/159 and the Reaper on 5/105. The Reaper is rare at $7. Watch that tradeoff in playtesting. No player preferences were measured here.

## Can a $6 + $6 + $2 team win?

On the same 171 shops with a $14 budget, near-best two-premium teams rose from 2 to 14. None cleared every phase. In regenerated shops with all three discounts, 13 of 159 dates at $14 allowed a competitive two-premium team and zero allowed an all-green one, even outside the near-best window.

With three recruits each has to cover a phase alone. Across 48 weighted jobs, only the Sandman solving the Sphinx’s riddle reaches 12 by himself for $2. Lower premium prices alone cannot solve this problem. Test a mission that lets a cheap specialist lead before expecting two-premium clears to become common.

## Reproduction

From the repository root, run the commands below. The solver matched 1,172,160 exhaustive public scorer calls across seven fixtures and both openings, including a mixed shop with all three discounts.

```sh
cd prototypes/outscale
python3 -B balance/premium_screen.py --output /tmp/outscale-premium.json
node balance/verify-original.mjs v8 proposal-7
node --test harbor.test.mjs proposal6.test.mjs
```
