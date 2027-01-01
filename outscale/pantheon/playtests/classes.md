# Captain Lab · how the three XP rules play

[Captain rules](../captains.md#progression-to-test) · [Promotion study](promotions.md) · [Results](class-results.json) · [Earlier replay checks](class-audit.json)

**The initial study favored keeping all three XP rules.** A [follow-up](duo.md) led to [counting every charge for deployed Commanders](../captains.md#eleventh-pass). Warriors had the easiest path to Ascension. Switching the same decks to Warrior or Conqueror XP made a much smaller difference to match scores. Check whether Commanders get enough chances to use their unique upgrades, particularly when they deploy late.

## What happened to the missing third XP?

The [previous comparison](promotions.md#check-commanders-first) had 35 Commanders who earned two XP and never earned a third. We replayed those exact cases. The new test used eight Commander captains with two lineups each.

| What happened after earning the second point | Earlier study | New study |
|---|---:|---:|
| Match ended that round | 8 | 5 |
| Captain left that round and never got another turn | 2 | 9 |
| At least one selectable skill appeared | 13 | 17 |
| A charge was ready but no skill could be selected | 8 | 4 |
| No ready charge on the field on any remaining captain turn | 4 | 0 |
| Total | 35 | 35 |

Each column counts captains who ended on two XP. The first two rows cover captains who never had another planning turn on the board. The last three cover all remaining cases. A ready passive like Ra’s rescue can earn XP without a selectable order. A skill that needs a target can be ready with no legal target. Achilles and a teammate Reaper have no charge to spend. An available skill may be a poor use of a turn if a fighter can cross or stop a rival instead.

All four earlier cases with no ready charges came from Zeus’s six-Mythic Olympus deck. Zeus also accounted for all seven stalls where his team spent charges after earning the first point in hand and before his first active turn. Under these rules, deploying late can cost a Commander chances to progress. In the new study Zeus still won 11 of 16 games despite ascending twice. Each of his two decks got him to IV once.

In the new study, 13 of the 35 stalled Commanders won anyway. Look at decisions in close games. Ask whether a player felt forced to waste a skill that would have been useful later, or simply saw a better route to victory.

## Does faster XP help a team win?

We changed **only the tested player’s XP rule**. That player kept the same captain, base kit, upgrades and teammates. Both players kept their starting hands, draw order, map, seats and bot seeds. The rival always used its own XP trigger. Both bots could change decisions as the game unfolded. Compare across rows to isolate the effect of changing how XP is earned.

| XP trigger on the same 48 lineups | Awakened | Ascended | Median round of IV | Score | Score on Hard |
|---|---:|---:|---:|---:|---:|
| Commander · spend a charge | 55.5% | 37.2% | 10 | 46.2% | 49.0% |
| Warrior · cause enemy HP loss | 71.4% | 53.4% | 9 | 48.0% | 49.5% |
| Conqueror · reach midfield with a new fighter | 69.5% | 45.1% | 9 | 49.1% | 49.5% |

Scores count a win as one and a draw as half. Each row covers the same 384 starts. Compare that with the following results when each captain used their usual rule. These smaller groups also differ in fighters and team composition.

| Captains using their own trigger · 128 starts each | Awakened | Ascended | Score |
|---|---:|---:|---:|
| Commander | 51.6% | 28.1% | 41.4% |
| Warrior | 64.1% | 50.8% | 48.0% |
| Conqueror | 75.8% | 50.0% | 53.1% |

Across all 24 captains, switching from Commander to Warrior XP improved scores for ten, left four unchanged and hurt ten. Conqueror improved twelve, left two unchanged and hurt ten. On Hard each alternative gained half a point in 96 games. The faster promotion path on its own gives little reason for a class-wide nerf.

The eight Commander captains deserve a closer look. Their score rose from 41.4% to 50.4% with Warrior XP and 46.9% with Conqueror XP. The Monster alone accounted for 4.5 of the 11.5 additional points with Warrior XP. Try him and Mermaid with more lineups. Mermaid earned her third XP just three times and reached IV once in 16 starts. Check whether their charges fit turns when the team needs to move, attack or save a teammate.

## A Commander alternative

[Follow-up with no per-round cap](duo.md) includes matched leader swaps, four decks each for Monster and Mermaid, and a check of a deliberate three-skill opening.

We tested a second XP in the same round if two different fighters spend charges while their captain is on the board. The team can still earn only one point in hand. A captain still needs three total XP, one promotion per turn and 7 energy in total to ascend.

| Only the eight Commander captains · 128 games each | Earned 3 XP | Awakened | Ascended | Score |
|---|---:|---:|---:|---:|
| One per round | 59 | 66 | 36 | 41.4% |
| Two spenders can earn 2 XP | 74 | 70 | 44 | 39.1% |

The extra point bought eight more Ascensions, with the same median purchase round of 10. In 121 of the 128 paired starts, the match result stayed the same. Two results improved and five got worse. That is too few changed outcomes to conclude the rule weakens Commanders. It offers a way to show more final forms if humans find that too rare. It also gives players a reason to spend two charges at once.

## Scope and reproduction

The 1,280 games include 24 captains, eight per class. Each has two ten-card lineups. Some promote a teammate in an existing deck. The [trial](class-trial.cjs) lists all lineups. Each lineup faces three rival classes on Normal and one fresh matchup on Hard, with both seats per deal and both arenas represented. That makes 48 lineups × 4 deals × 2 seats × 3 triggers, plus 128 extra games for the Commander alternative. The 35 replays verify earlier observations and are counted separately.

Bots use general tactics. A human may time a cast for XP or plan a different deck around it. Each captain has just 16 starts per trigger. Results from swapped seats and repeated deals are related. Small score changes need more evidence. In the [results](class-results.json), each captain’s arrays give score points, times earning three XP and times buying IV, in that order. The two lineup arrays use their original trigger.

Use Node 24 from the repository root at [pass nine](https://github.com/nick-kann/outscale/tree/6297d4154d500f3e951822196da37d1a34abd11e). All experimental changes happen inside the simulation process. For parallel runs, replace 0 and 1 with each shard index and the total shard count. Give the [report](class-report.cjs) all shards.

```bash
suite=outscale/pantheon/playtests
tmp=$(mktemp -d)
for level in tactics lookahead
do
  node "$suite/class-trial.cjs" 0 1 "$level" > "$tmp/swap-$level"
  node "$suite/class-trial.cjs" 0 1 "$level" pair > "$tmp/pair-$level"
done
node "$suite/class-report.cjs" "$tmp"/swap-* "$tmp"/pair-* > "$tmp/results.json"
diff -u "$suite/class-results.json" "$tmp/results.json"

for level in tactics lookahead
do
  node "$suite/promotion-trial.cjs" 0 1 "$level" current > "$tmp/previous-$level"
  node "$suite/class-trial.cjs" 0 1 "$level" audit "$tmp/previous-$level" > "$tmp/audit-$level"
done
node "$suite/class-report.cjs" audit "$tmp"/audit-* > "$tmp/replay.json"
diff -u "$suite/class-audit.json" "$tmp/replay.json"
```
