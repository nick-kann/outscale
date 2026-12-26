# OUTSCALE relic trial

**Try the rotating $2 shop.** Start the server with `npm run dev` and open the [Kraken practice draft](http://127.0.0.1:4173/outscale/relics/?v=relics-1). The other examples are [Hydra](http://127.0.0.1:4173/outscale/relics/?v=relics-1&day=2026-12-25), [Cthulhu](http://127.0.0.1:4173/outscale/relics/?v=relics-1&day=2026-12-26) and [Fenrir](http://127.0.0.1:4173/outscale/relics/?v=relics-1&day=2027-01-05). Any Tides date works with `?day=YYYY-MM-DD`. The local `relics-1` experiment uses the 18 recruits, dates, missions and $14 budget from [Tides 2](tides.md). It writes no saves or links and stays out of Pages.

## What the player buys

Draft a recruit, then equip at most one relic across the team. The player can swap it or return it for a full refund before locking. Removing the bearer refunds it. Adding a second recruit to Gungnir’s phase returns the spear. Ratings stay hidden until lock-in and stay within 1–7. Recalculate the lead and backups using the adjusted ratings. The results show the difference against the same team without the item.

| Relic | Story behind the rule | Effect | Days offered |
| --- | --- | --- | ---: |
| Icarus’s Wings | Fly before the wax melts | +2 Speed in the opening only | 115 |
| Mímir’s Draught | Odin trades an eye for wisdom | +2 Intelligence, −1 Combat | 105 |
| Nemean Lion’s Hide | Save the lion’s arrowproof skin for the last stand | +2 Defense in the finale only | 34 |
| Gungnir | Entrust Odin’s spear to a lone fighter | +2 Combat when alone in a phase | 58 |

**Example with spoilers.** On January 12, 2027, send Sherlock Holmes to route the evacuation boats, Ra to relight the beacon and Leonidas to hold the Kraken. The three cost $12 and score 36.3. Holmes has Speed 2. With the Wings, his Speed reaches 4 and the opening rises from 10.1 to 13.1. All three phases clear at 39.3, beating the best unequipped lineup by 0.3. The three-point gain comes from the mission’s three Speed dots and the low end of the fit curve. A fast recruit may gain much less.

## Matched comparison

Can relics make different teams competitive while keeping a good unequipped answer? Each row uses the same 504 shops. A competitive team clears every phase at 12 or higher and finishes within one point of that row’s best. Count each recruit set once, regardless of placement or equipment. A new team did not qualify under the control. A forced recruit appears on every competitive team that day. The last five columns count days.

| Offer | Median best /45 | Median teams | New team | Forced recruit | Best rose | Purchase needed to compete | Passed screen |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| No relics | 39.9 | 5 | 0 | 252 | 0 | 0 | 504 |
| All four at $1 | 40.4 | 19 | 500 | 66 | 384 | 31 | 16 |
| All four at $2 | 40.0 | 10 | 466 | 135 | 64 | 1 | 138 |
| Rotating $1 | 40.0 | 6 | 164 | 235 | 88 | 0 | 504 |
| Rotating mixed | 40.0 | 6 | 255 | 211 | 48 | 0 | 504 |
| **Rotating $2** | **39.9** | **6** | **252** | **212** | **17** | **0** | **504** |

Offering all four exceeded the ten-assignment limit on 477 dates at $1 and 363 at $2. Four $1 shops and one $2 shop lost their all-green maximum. Mixed pricing put the Hide and Gungnir at $1. It added three more dates with new teams than uniform $2 pricing, but required a purchase for the exact maximum on 48 days versus 17. Use $2 for the first playtest.

The rotating screen tries each single item and each pair. Require an all-green optimum of at least 38, a strict win for each opening within 1.5, at most three optimal assignments, at most ten within one point and an all-green replacement within 1.3 for every recruit. Each assignment counts at its better opening. Changing the item or bearer counts as another assignment, even if the bonus has no effect. Require a competitive unequipped team and at least one new competitive team per offered relic. Prefer the most distinct new teams, then more offers, then catalog order.

**Availability is the tradeoff.** The $2 version has 60 two-relic days, 192 single-relic days and 252 ordinary shops. Those ordinary shops count in the 504 passes. The best ranged from 38.0 to 42.3 and all 72 recruits appeared in a first-year all-green optimum.

| Window | Dates | New team | Best rose | Forced recruit before → after |
| --- | ---: | ---: | ---: | ---: |
| Dec 23, 2026 – Dec 22, 2027 | 365 | 178 | 14 | 182 → 156 |
| Dec 23, 2027 – May 9, 2028 | 139 | 74 | 3 | 70 → 56 |

These are solver results on an existing calendar. For a player test, alternate the order of the same dated draft with and without relics. Ask which recruit they gave up to save $2, whether the actual gain matched expectations and whether a one-item day felt like a hint. If every day needs a choice of two, regenerate shops for a new version and repeat the screen.

## Reproduce

Run from the repository root. The [audit](relic-trial.mjs) includes single-item tests at both prices and checks every screened winning lineup against the playable scorer. The [independent check](verify-relics.mjs) made 15,328,548 exhaustive calls to the original scoreTeam across both openings of all twelve encounter variants. It checked every assignment retained by the [solver](../relics/solve.js), including its bearer, budget, opening totals and clear status. The minimum retained total of 36.5 covers every screen because these frozen shops already score at least 38.0. An empty phase caps a team at 30.

```sh
node outscale/balance/relic-trial.mjs
node outscale/balance/verify-relics.mjs
node --test outscale/relics.test.mjs
```
