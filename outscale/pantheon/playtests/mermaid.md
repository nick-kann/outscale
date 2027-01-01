# The Little Mermaid · protection in song range

[Captain Lab](../captains.md#tenth-pass) · [Earlier captain swaps](duo.md) · [Matched results](mermaid-results.json) · [Fresh deals](mermaid-fresh.json)

Mermaid gains **1 shield** at reveal if a teammate is within 2 tiles. Extra listeners do not stack the shield. Awakening expands the radius to 3 for the shield and both heals, and readies one song for the next turn even if she sang while promoting. Encore, healing amounts, energy and XP stay unchanged.

## Did the buff help?

**Keep the buff for human testing.** In each set of 128 captain starts she fell in 28 fewer games. She sang and healed more often. Wins were mixed. Over both sets the team score rose from 35.5% to 38.1%, which still warrants attention. Avoid assuming the buff fixes her competitive standing.

| As captain · 128 starts per column | Original deals before | Original deals after | Fresh deals before | Fresh deals after |
|---|---:|---:|---:|---:|
| Team score | 34.0% | 32.4% | 37.1% | 43.8% |
| Fell | 99 | 71 | 108 | 80 |
| Fell without healing an ally | 64 | 46 | 75 | 50 |
| Healed an ally | 60 | 73 | 47 | 61 |
| Total ally HP restored | 288 | 392 | 170 | 243 |
| Cast Siren Song | 40 | 51 | 29 | 36 |
| Sang more than once | 12 | 19 | 3 | 8 |
| Awakened | 59 | 78 | 45 | 63 |
| Ascended | 39 | 53 | 23 | 40 |

The extra score came from the fresh Normal games. On Hard the original deals moved from 34.4% to 32.0% and fresh deals from 40.6% to 39.1%. These differences are small. In human play, check whether the shield buys time to support a push, whether spending a charge before III feels worthwhile and whether the enemy can separate her from her team.

## Why use two sets of deals?

The [earlier comparison](duo.md#lineups-and-captain-swaps) guaranteed both possible leaders in each opening hand. We replayed those starts after the buff. The score drop in Escort prompted a second test with fresh seeds and ordinary hands. Only the captain was guaranteed on those deals. Both the old and new kit faced the same draws within each test.

Each set had 128 captain starts per kit. Crossfire, Undercurrent, Chorus and Escort each faced eight rival decks at two difficulty levels from both seats. Every rival appeared on both maps, one per difficulty. A draw scores half a win. The same shuffle positions recur across lineups, and seat swaps share a deal. These games show what the bots did. A human can time the song and position her differently.

| Team score · 32 games per kit per set | Original deals before → after | Fresh deals before → after |
|---|---:|---:|
| Chorus | 31.3% → 31.3% | 31.3% → 42.2% |
| Crossfire | 28.1% → 32.8% | 28.1% → 35.9% |
| Escort | 51.6% → 34.4% | 48.4% → 50.0% |
| Undercurrent | 25.0% → 31.3% | 40.6% → 46.9% |

### When a teammate leads

On the original deals Mermaid entered 109 of 128 games under another captain with each kit. Her deaths fell from 64 to 49 and healing rose from 157 to 172 HP. Team score moved from 43.8% to 41.8%. In 112 games the result stayed the same. Keep watching her as a cheap recruit alongside other repeatable support.

## Reproduce

Use the [pass ten checkout](https://github.com/nick-kann/outscale/tree/553af8766dafdbde2b57daeadf540e81dc3c11f5) to reproduce these results before the Commander XP change. Run from the repository root with Bash and Node 24. The [trial](duo-trial.cjs) loads [pass nine](https://github.com/nick-kann/outscale/tree/6297d4154d500f3e951822196da37d1a34abd11e) for the control and the pass ten engine for the buff. The [report](mermaid-report.cjs) checks both sides, opponents, maps and draw order. For parallel runs, use a zero-based shard number and count in place of 0 and 1. Pass all old files before `--after` and all new files after it.

```bash
suite=outscale/pantheon/playtests
tmp=$(mktemp -d)
git archive 6297d4154d500f3e951822196da37d1a34abd11e outscale/roster-v8.json outscale/pantheon/board 'outscale/pantheon/*.md' | tar -x -C "$tmp"
for test in song fresh
do
  SONG_BASE="$tmp/outscale/pantheon/board/core.cjs" node "$suite/duo-trial.cjs" 0 1 "$test" > "$tmp/$test-old"
  node "$suite/duo-trial.cjs" 0 1 "$test" > "$tmp/$test-new"
done
node "$suite/mermaid-report.cjs" "$tmp/song-old" --after "$tmp/song-new" > "$tmp/results.json"
node "$suite/mermaid-report.cjs" --fresh "$tmp/fresh-old" --after "$tmp/fresh-new" > "$tmp/fresh.json"
diff -u "$suite/mermaid-results.json" "$tmp/results.json"
diff -u "$suite/mermaid-fresh.json" "$tmp/fresh.json"
```
