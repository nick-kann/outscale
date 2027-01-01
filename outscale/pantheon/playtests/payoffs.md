# Do the trick decks pay off?

**Historical comparison.** The [current lab](guard.md) removed Spear and its refreshes.

[Captain Lab pass seven](../captains.md#seventh-pass) · [Deck lists and example positions](trick-ideas.md) · [All counts](payoff-results.json)

We replayed 576 Hard bot games with the previous rules and 576 with the new ones. The last two columns split the new score by collection. Each row follows one team. Draws earn half a win.

| Team | Previous | New | Original list | Four Common replacements |
|---|---:|---:|---:|---:|
| Achilles · Duel | 56.3% | 62.1% | 57.0% | 67.2% |
| Achilles · Duel against Flankers only | 44.5% | 45.3% | 45.3% | — |
| Jack Frost · Highway | 37.9% | 45.7% | 39.1% | 52.3% |
| Sun Wukong · Monte | 39.1% | 47.3% | 44.5% | 50.0% |
| Frankenstein’s Monster · Parts | 48.0% | 45.7% | 50.0% | 41.4% |

## What to review

- **Can ordinary teams get behind Achilles?** He blocked skill damage in 24 of 128 games. The extra protection raised his team's score, especially with Common replacements. It barely changed how often opponents found his heel. They tried 23 of 27 available attacks and executed him in 15 games, down from 16. Flankers still held him below half, but that matchup swung from 57.8% to 32.8% between batches. Try a team without a dedicated flanker before deciding whether to narrow his guard at IV.
- **Does Jack get his team across?** A teammate rode the ice in 101 games. Jack crossed in 13, up from five. Try swapping slower partners out of the original Highway list before increasing the shield. The replacement teams did well.
- **Does Wukong want to reveal himself?** In 86 games with a split, the real Monkey earned the bonus in 55. Try making the opponent choose between chasing a potential scorer and breaking a decoy to prevent a big hit.
- **Can the Monster finish his body?** Previously the Monster saw a useful allied grave in reach in only 30 games. An enemy grave was nearby in 73. With the new rules he took a part in 82 games, up from 28. He used enemy graves in 70, assembled both parts in 39 (previously zero) and dealt damage after collecting a part in 58 (previously 22). This solved the shortage. The score still fell slightly, with 16 results improving and 19 worsening. Check whether a weak early donor locks him into a poor choice when several teammates are missing.

## How to play the changes

**Achilles.** Facing right from D4, block damage from E4 through G4 at I. At III the guard includes all rows in E, F and G. At IV it also covers D. A hit needs to come from A, B or C to hurt him. A named basic locked from C3, C4 or C5 still executes through shields if it connects. Melee can hit those diagonals. The guard checks the source at impact, including remote strikes from a grave. At IV even a hazard without a source on the board cannot damage him. Pulls, freezing and other control still work. Spear and the charge refreshes at III and IV remain.

**Jack Frost.** Lay new ice or slide at least one extra tile starting on friendly ice to gain 2 shield through the next round. At most one grant per fighter per round, including Jack. He still has to survive melee to step. The shield is available for ranged fire. A road outlives its builder. Rivals can use the shortcut without gaining its shield. A separate rider-only experiment scored 39.1% over the same 128 Highway scenarios. Shielding the builder as well gave Jack a reason to lead the way.

**Sun Wukong.** A real basic gains 2 damage per decoy still in play at the start of ranged fire, up to 4. A copy that reaches the goal contributes nothing. Melee can pop a decoy in time to cut the bonus. Simultaneous ranged damage comes too late to reduce the swing. The basic still has to connect. The crown, shared slot and two-round limit are unchanged. Try threatening a crossing while keeping the real Wukong close enough to attack.

**Frankenstein’s Monster.** End within 2 of a grave from either side and take one part. A melee donor grants at least 3 attack. A ranged donor supplies its range. A shooter with 3 or more attack can supply either part. Each slot fills once. The other player can stand on the grave to deny it. If two Monsters claim the same donor neither gets it. The card still takes hits for allies. See [the example positions](trick-ideas.md).

## What the numbers mean

Each version ran 576 Hard bot games. The four standard matchups use 32 deals, both seats and two collections. For the second collection we replaced the first two teammates and two rotating teammates with Commons close in cost, using [the same rule as last time](collections.md). Each standard deck therefore plays 64 games at full collection and 64 with gaps. The separate Flankers test uses the original Duel list from both seats. All scores count draws as half. Each deal has the same opponent, map and random seeds on both versions.

The [report](payoff-results.json) separates the dispersed half of the earlier collection test from 16 new deals. It includes games with the captain still in hand. Triggers count games where an event happened at least once, except that heel openings and attempts count individual attacks. A shield grant can expire unused. A boosted shot can still be absorbed. The new rules and bot preferences changed together and some opponents also have changed cards. Treat the results as a screening test for further play. In particular the bots sample one plausible Monkey identity. They cannot tell us whether a human read a bluff.

No change to the 20-round limit, promotion or recruitment costs, Dracula’s coffin or Odysseus’s horse. Depending on Mulan is acceptable given her Common rarity. The prior substitution study measures the effect of removing her even if most players can acquire her.

## Reproduce the matched comparison

Run from the repository root with Node 24 and Bash. The Node trial also accepts a zero-based shard and shard count. Both earlier engines run from archives. No checkout change is needed.

```bash
suite=outscale/pantheon/playtests
board=outscale/pantheon/board
tmp=$(mktemp -d)
git archive d7d0944 outscale/roster-v8.json "$board/*.js" "$board/*.cjs" "$board/*.json" "$suite/fighter-results.md" outscale/pantheon/{board-abilities,board-v6,collection-ideas}.md | tar -x -C "$tmp"
mkdir "$tmp/v7"
git archive b7381e1 outscale/roster-v8.json "$board/*.js" "$board/*.cjs" "$board/*.json" "$suite/fighter-results.md" outscale/pantheon/{board-abilities,board-v6,collection-ideas}.md | tar -x -C "$tmp/v7"
for batch in 0 1
do
  FRESH=$batch SIXTH_CORE="$tmp/$board/core.cjs" node "$suite/payoff-trial.cjs" > "$tmp/old-$batch"
  FRESH=$batch SEVENTH_CORE="$tmp/v7/$board/core.cjs" node "$suite/payoff-trial.cjs" > "$tmp/new-$batch"
done
node "$suite/payoff-report.cjs" "$tmp"/{old,new}-{0,1} > "$tmp/report.json"
diff -u "$suite/payoff-results.json" "$tmp/report.json"
```
