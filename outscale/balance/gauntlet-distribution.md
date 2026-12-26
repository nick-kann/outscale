# Gauntlet offer rotation • 90 recruits

[Legends 2](../gauntlet/legends-2.json) uses the [revised 28-day calendar](gauntlet-distribution-v1.json) from the [expansion trial](expansion.md). The [published Legends 1 calendar](../gauntlet/legends-1.json) is unchanged. Both trial calendars use the same [ratings](expansion-v3.json), [passives](expansion-gauntlet.mjs), bosses, prices, pack limits and combat rules.

## Why the Genie appeared on 17 days

**Sixteen appearances came in pack six.** The last pack needs three $6–$7 recruits with a passive that can apply to the finale. Preparation and Momentum have no time to activate. Power bonuses have no target against either boss. Quick Start works on debut across every stat. The Genie qualifies against both Fenrir and Cthulhu.

Nine recruits qualify for Fenrir and eight for Cthulhu. Seven qualify for both, leaving only ten distinct candidates for 84 slots. At least one recruit must appear nine times. The new rotation achieves that lower bound for the highest offer count.

The original [generator](gauntlet-calendar.mjs) first reserves three eligible finalists. It then screens whole boards for playable openings and difficulty. On the original seed, the Genie appeared in the last pack on 3,533 of 9,266 candidates (38.1%), 110 of 241 passing boards (45.6%) and 16 of 28 selected days (57.1%). The generator rewards previously unseen cards, but once a card appears, one more prior offer changes its ranking by just 1/12 of the value of one extra viable opening pair. It never checks how recently the card appeared. These counts describe one deterministic run.

## Same bosses, different offers

| Metric over 28 days | Original trial | Counts only | Revised rotation |
| --- | ---: | ---: | ---: |
| Fewest to most offers per recruit | 1–17 | 4–9 | 4–9 |
| Consecutive-day repeats, including wrap | 105 | 85 | 0 |
| Genie offers | 17 | 9 | 9 |
| Tortoise offers | 1 | 4 | 4 |
| Viable opening pairs, mean out of nine | 5.61 | 6.32 | 6.36 |
| Days requiring a lower immediate fight score to sweep | 12 | 12 | 12 |
| Offers where the recruit can fight in a sweep | 316/504 | 329/504 | 334/504 |
| Mean probability of sweeping with random decisions | 0.0310% | 0.0325% | 0.0350% |

Balancing counts alone left the Genie in four straight packs on days 25–28. In the revised rotation he appears on days 3, 6, 9, 13, 15, 17, 20, 25 and 27. He can fight in a sweep on five of those days. The Tortoise can do so on all four of his days. All ten potential finalists appear nine times overall. The other 80 recruits appear four to six times.

**Tradeoffs** — More opening pairs can win, and the average random sweep probability increased slightly. Every day remains under the 0.05% ceiling. Offers are more evenly spaced, while combat usefulness still varies. Athena can fight in a sweep on one of her nine days. Check how players perceive this and the size of the finale pool before changing abilities or pack eligibility.

## How the rotation is built

1. Rebuild the expansion trial using the original generator, deployment repairs and final Jekyll & Hyde passive. Keep boss order fixed.
2. Prefer replacements that lower half the sum of squared offer counts. Apply six extra penalty points per offer above nine and three per consecutive appearance, including the wrap. The counts-only comparison omits the consecutive-day penalty. A tied move must improve opening variety or planning without reducing the other.
3. Keep every opening pick viable, at least four viable opening pairs and random sweep odds at or below 0.05% per day. Preserve each recruit’s last chance to fight in a sweep. Across the calendar, retain at least the original total viable opening pairs, offers usable in a sweep and days requiring a short-term sacrifice.
4. Exchange offers between dates in the same pack to remove the remaining repeat. Then spread final-pack appearances across dates and bosses by reducing squared gaps and the squared difference in appearances by finale. The revised rotation took 186 replacements and eight exchanges. Replay checks independently count five-win paths and compare each day with the solver.

Run from the repository root with Node 24.2 or newer. The JSON report includes the candidate counts, both alternatives, the swap history, results by recruit and all dated packs.

```sh
node outscale/balance/gauntlet-distribution.mjs > /tmp/gauntlet-offers.json
node --input-type=module -e "import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs'; const read = p => JSON.parse(readFileSync(p)); assert.deepEqual(read('/tmp/gauntlet-offers.json').spaced.calendar, read('outscale/balance/gauntlet-distribution-v1.json'))"
node outscale/balance/gauntlet-calendar.mjs > /tmp/legends-rebuilt.json
cmp outscale/gauntlet/legends-1.json /tmp/legends-rebuilt.json
```
