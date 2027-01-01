# Achilles without Spear

[Captain Lab pass eight](../captains.md#eighth-pass) · [All counts](guard-results.json) · [How to play the trick decks](trick-ideas.md)

Achilles now relies on positioning. He blocks his row ahead at I and II, every forward angle at III and everything except attacks from behind at IV. His three adjacent rear tiles remain lethal if a targeted basic connects. He cannot dash away from a melee attack. Protect his rear with an ally or disrupt the attacker before melee.

## Results from 576 Hard bot games

| Team | Original list | Four Common replacements | Overall |
|---|---:|---:|---:|
| Achilles · Duel | 45.3% | 58.6% | 52.0% |
| Achilles · Duel against Flankers only | 50.0% | — | 50.0% |
| Captain Hook · Keelhaul | 44.5% | 46.9% | 45.7% |
| Captain Hook · Broadside | 46.9% | 49.2% | 48.0% |
| Frankenstein’s Monster · Parts | 52.3% | 41.4% | 46.9% |

**Keep Achilles passive.** Across the ordinary opponents, Duel fell from [62.1% with Spear](payoffs.md) to 52.0% on the same deals. Achilles crossed in 14 games, down from 22. Opponents executed him in 13 games, down from 15. Removing his dash reduced his scoring threat. It did little to increase executions. In the separate Flankers matchup he died to the heel only twice. Watch how often people deliberately move to cover or threaten the rear tiles.

**Keep Hook unchanged.** The bots used his skill in 99 of 128 Keelhaul games and 80 of 128 Broadside games. Both teams held up without Ahab and Piper. The [earlier 35.2% result](collections.md) for Keelhaul with four substitutions did not repeat across this set of deals. Try placing a defender where the enemy would land and see whether Hook can find another play.

**Keep Monster unchanged.** He took a part in 40 of 64 full-list games and 42 of 64 replacement games. He finished both slots in 20 and 19 respectively. Losing teammates hurt the team's score even though the trick still worked. Check whether players can use the stolen stats in time to stop a crossing before adding more power.

## What the test covers

We used the [same 32 deals and replacement rule as pass seven](payoffs.md). Each starting list faced eight opponents on Valley and Strand, with both seats played. In the replacement games two fixed partners and two rotating teammates became Commons close in cost. For Hook the fixed pair was Ahab and Piper. For Monster it was Robin and Thor. The separate Flankers test used the full Duel deck only. Each cell covers 64 games, so one win instead of one loss changes a score by about 1.6 percentage points.

The [event totals](guard-results.json) count games in which each event happened at least once. A cast can be interrupted. Dealing damage after collecting a part does not guarantee the part decided the fight. The bots use the same Hard policy on both sides. Scores describe these teams and deals. A single batch cannot establish a captain’s strength across the roster. These deals overlap earlier runs, so avoid adding scores together as independent evidence.

## Reproduce

From the repository root at [the five-slot revision](https://github.com/nick-kann/outscale/tree/4d14de34bc223749f47846b859c3d6721cb55569) with Bash and Node 24, leave SIXTH_CORE and SEVENTH_CORE unset.

```bash
suite=outscale/pantheon/playtests
tmp=$(mktemp -d)
for batch in 0 1
do
  FRESH=$batch node "$suite/payoff-trial.cjs" > "$tmp/deals-$batch"
done
node "$suite/guard-report.cjs" "$tmp"/deals-* > "$tmp/results.json"
diff -u "$suite/guard-results.json" "$tmp/results.json"
```
