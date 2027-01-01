# Earning Flank with a basic attack

**Version D is playable in [Captain Lab](../captains.md#thirteenth-pass).** It cuts down on repeated diagonal finishes and preserves the chance for a good attack to set up a winning run. The clearest effect was on how Mulan scored. The team score change was smaller and varied by deck. The live Beta is unchanged. [Full results](mulan-flank-results.json)

- **Pass twelve (A)** — Ascension readies Flank. After spending it at IV, wait one round for it to return.
- **Pass thirteen (D)** — At IV, deal HP damage with a basic attack to ready Flank for next round. A hit on the promotion turn counts. Ascending by itself gives no charge. A saved charge stays ready. A miss, a fully absorbed hit or damage from Flank itself earns nothing. Mulan keeps her usual 2 shield at III.

## Main comparison

| Team | Starts per rule | A score | D score | Mulan crossings, A → D | Repeat Flank finishes, A → D |
|---|---:|---:|---:|---:|---:|
| Stack | 32 | 78.1% | 70.3% | 19 → 16 | 9 → 3 |
| Guard | 64 | 69.5% | 62.5% | 20 → 16 | 11 → 4 |
| Relief | 64 | 64.1% | 64.8% | 25 → 21 | 11 → 4 |
| Raiders | 32 | 42.2% | 43.8% | 6 → 6 | 3 → 3 |
| All | 192 | 64.6% | 61.5% | 70 → 59 | 34 → 14 |

**How often did IV pay off?** Under D, 92 Mulans reached IV. Of those, 55 gained a usable refresh and 49 actually cast Flank again. Under A, 94 ascended, 85 gained a usable refresh and 72 cast again. In human duels, watch whether a player who spent Flank early can find a target for a basic and whether a defender can deny that hit by moving or shielding.

**How much did it change team strength?** Across the 192 pairs, D improved 10 outcomes, left 167 unchanged and worsened 15. The mean change was −3.1 percentage points, with an approximate 95% interval of −8.3 to +2.0. Stack, Guard and Relief together moved from 69.1% to 65.0% across 160 starts per rule. Their score fell in both batches of deals, though Relief held steady overall. The main comparison gives stronger evidence for a change in how Mulan finishes than for a specific change in team strength.

**What took the place of repeated Flanks?** Mulan crossed on a Flank of any kind in 38 games under A and 19 under D. Other Mulan crossings rose from 32 to 40. Her team also won without her crossing in 55 games under D, up from 50. If opponents commit to blocking her, check which teammate can take the other lane.

**Do teams still work with missing cards?** In the separate 128-game test, full Stack moved from 71.9% to 62.5%. With two supports replaced, the score moved from 78.1% to 73.4%. Only five of the 64 paired outcomes changed, all in the opponent’s favor. The 16 replacement lists were competitive as a group. Each played only two starts per rule.

**Should healing change?** Keep it for human testing. In 64 full Stack games across both schedules under D, allies healed teammates in multiple rounds in 52 games. Only one game reached round 20 and one ended in a draw. The median finish was round 14. The team is strong even with substitutions. Check whether defenders can break through or race the other lane. These tests cannot isolate healing from shields, positioning and the choice of runner.

## Three positions worth trying

These examples come from the unrestricted deals, with Mulan in the first seat. The bots can choose new orders under the changed rule.

- **Relief against Pins**, Strand, seed 646629255. Mulan spent Flank on round 4. On round 9 she ascended and hit Medusa, earning a charge. She Flanked to F2, hit Athena and used Flank again to score on round 12.
- **Guard against Harvest**, Strand, seed 3345885099. With automatic refresh, Mulan ascended while walking forward and Flanked across on round 11. With the hit requirement, she held on promotion and fell the next turn without earning a charge.
- **Relief against Duel**, Valley, seed 3267268004. With automatic refresh, Mulan Flanked across on round 10. Under the new rule she fell on round 10 and Bigfoot scored on round 20. Stopping Mulan and stopping the whole team are separate goals.

## How we tested

The [simulation](mulan-shield.cjs) uses the same openings as the [1 shield trial](mulan-shield.md#version-b). The runner uses the playable kit for D and restores only Mulan’s old end-of-round hook for A. The bot considers the test rule during planning. Each turn compares the quick simulation with the recorded game and checks that a surviving Mulan under D only gains a new charge through basic attack damage.

- **Main comparison, 384 games.** Both versions face Pins, Hunters, Harvest, Olympus, Warband, Commons, Duel and Highway on Valley and Strand from both seats. Stack, Guard, Relief and Raiders have 32 starts each per rule. Guard and Relief also replay 32 starts each with Robin guaranteed in the opening hand.
- **Collection comparison, 128 games.** New deals compare full Stack with the same deck missing two supports. Each substitute list keeps Mulan, Robin and six supports. Two [similar-cost Commons](collection-fill.cjs) fill the gaps. Both seats and rules use the same replacement cards for a given deal.
- **Counting.** A usable refresh requires a spent charge, Mulan still on the board and another planning turn. A repeat use counts a successful cast after an earlier charge was spent, including an interrupted first attempt. A repeat finish means Mulan crossed on that later cast. The [report](mulan-shield-report.cjs) counts games with each event, so three uses in one game still count as one game with a repeat.
- **Uncertainty.** A win earns one point and a draw earns half. The approximate 95% interval for the paired score difference groups results by deal because both seats and multiple decks share the same draw. The opponents and bot policy are fixed. Human win rates may differ.

## Reproduce

Use Node 24 at the repository root. For parallel runs, replace 0 and 1 with the shard index and count and combine all output before reporting.

```sh
set -e
suite=outscale/pantheon/playtests
games=$(mktemp)
for group in fresh repeat collection; do
  node "$suite/mulan-shield.cjs" "$group" 0 1 D >> "$games"
done
node "$suite/mulan-shield-report.cjs" < "$games"
```
