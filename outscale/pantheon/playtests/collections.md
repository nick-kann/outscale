# Captain Lab · Can the trick survive missing cards?

**Pass six.** See the [seventh pass](payoffs.md) for the new guard, ice shields, decoy attacks and grave rules.

[Build and play](../board/README.md#build-and-play) · [How to play each trick](trick-ideas.md) · [New presets](../board/collection-decks.json) · [Other starting lists](../board/trick-decks.json)

The goal is a recognizable trick that a player can put together with the cards they have. A captain can have favorite partners. Give the rival a reason to change their plan, let the owner adapt when the obvious counter arrives and leave the variations to players. Check how often the play happens alongside team score. A deck can be carried by the other nine cards.

## Why Achilles almost never died to the heel

**Getting a legal shot was the bottleneck for these bots.** The original rule offered six legal attack rounds across 192 games. Only one attacker with a legal shot could also order an immediate crossing. That fighter chose the goal. The bot already gave a large bonus to an execution and a smaller one to moving behind Achilles, so the simulation tells us little about whether a human would choose to hunt him.

The lab now marks the tile directly behind him **and both rear diagonals**. With Achilles on D3 facing right, hit him from C2, C3 or C4. Even melee can make that diagonal attack against him. Start there and target him with a basic. If the hit connects, it kills through shields. A side attack works normally. His frontal guard, Spear, interruption, redirection and rescue rules stay the same. Jumping behind him creates a threat for the following round. He can dash out of melee reach first.

### Matched test of the heel alone

The [640-game comparison](flank-results.json) uses the [fifth-pass roster](heel.md) in both conditions. The only difference is the expanded target and the matching changes to legal orders, reach and bot recognition. The ordinary pool covers three Achilles teams against eight rivals. The dedicated Flankers comparison covers Duel and Phalanx. Scores are for Achilles’s side, with draws worth half a win.

| Rivals | Target | Games | Games with an active Achilles | Games with a legal shot | Legal rounds | Attempts | Executions | Score |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Ordinary | One tile | 192 | 158 | 6 | 6 | 4 | 3 | 59.6% |
| Ordinary | Three tiles | 192 | 158 | 42 | 46 | 43 | 31 | 53.6% |
| Flankers | One tile | 128 | 86 | 4 | 4 | 4 | 4 | 46.5% |
| Flankers | Three tiles | 128 | 86 | 21 | 23 | 21 | 16 | 42.2% |

Against ordinary rivals, **29 of 31 executions came from a diagonal**. Of 1,072 original rounds with Achilles on the board, opponents could order a move onto a rear tile in 53 and did so in 27. The wider target offered 132 such rounds out of 1,027 and rivals took 69. These are orders toward his starting position, which can change before the next turn. They exclude follow orders as setup options and immediate crossings. A move can serve another purpose. A legal attack can miss or be stopped.

| Team | One tile | Three tiles | Executions with three tiles |
|---|---:|---:|---:|
| Duel | 55.5% | 48.4% | 16 |
| Phalanx | 50.0% | 46.1% | 9 |
| Breakaway | 73.4% | 66.4% | 6 |

**Keep three tiles for human review.** Duel and Phalanx have a real vulnerability and still compete. Breakaway won frequently even with Hercules in the [earlier control](heel.md). Review its runners separately. Watch whether people intentionally avoid leaving all three tiles exposed. A protected heel can affect a match even without an execution.

## Missing cards in the sixth pass

**Achilles is the strongest candidate for a flexible trick.** Duel still competed with four substitutions. Dracula also has a promising floor, though the full lineup deserves a close look. **Odysseus is the clearest warning.** Both blocks lost ground without Mulan and lost more without Peter and two other cards as well. The horse was still cast in 189 of 192 games. Test additional affordable passengers before changing the horse itself. Hook’s team could lose Ahab alone but missed the larger package.

[1,344 Hard games](collection-results.json) compare the same seven decks with the full list, one partner missing and four teammates missing. Each score covers 64 games.

| Captain | First card replaced | Full | One swap | Four swaps |
|---|---|---:|---:|---:|
| Jack Frost | Hermes | 39.1% | 37.5% | 30.5% |
| Frankenstein’s Monster | Robin Hood | 48.4% | 49.2% | 39.8% |
| Sun Wukong | Athena | 40.6% | 41.4% | 36.7% |
| Dracula | Leonidas | 60.9% | 50% | 46.1% |
| Achilles | Captain Hook | 53.9% | 57% | 62.5% |
| Odysseus | Mulan | 50.8% | 36.7% | 26.6% |
| Captain Hook | Captain Ahab | 44.5% | 52.3% | 35.2% |

## What happened on the board?

Each count is the number of games out of 64 in which this happened at least once. Casts measure use. A cast can still miss or be interrupted.

| Deck | Event | Full | One swap | Four swaps |
|---|---|---:|---:|---:|
| Highway | Ally slides | 47 | 49 | 45 |
| Parts | Part taken | 15 | 14 | 11 |
| Monte | Successful split | 41 | 37 | 42 |
| Coffin | Dracula returns | 10 | 20 | 16 |
| Duel | Rival executes Achilles | 7 | 7 | 8 |
| Trojan | Horse cast | 63 | 62 | 64 |
| Keelhaul | Hook cast | 43 | 43 | 45 |

## How sensitive were scores to the deals?

Read each group from left to right as full, one swap and four swaps. Each figure here covers 32 games. The last two columns count different substitutions across all 32 deals, before mirroring.

| Deck | Consecutive seeds | Dispersed seeds | Single swaps | Four-card sets |
|---|---|---|---:|---:|
| Highway | 46.9% / 34.4% / 17.2% | 31.3% / 40.6% / 43.8% | 9 | 32 |
| Parts | 43.8% / 51.6% / 39.1% | 53.1% / 46.9% / 40.6% | 10 | 32 |
| Monte | 37.5% / 46.9% / 35.9% | 43.8% / 35.9% / 37.5% | 10 | 32 |
| Coffin | 53.1% / 39.1% / 43.8% | 68.8% / 60.9% / 48.4% | 10 | 32 |
| Duel | 65.6% / 62.5% / 60.9% | 42.2% / 51.6% / 64.1% | 12 | 32 |
| Trojan | 37.5% / 28.1% / 23.4% | 64.1% / 45.3% / 29.7% | 13 | 32 |
| Keelhaul | 35.9% / 46.9% / 23.4% | 53.1% / 57.8% / 46.9% | 9 | 32 |

### Where to spend the next playtest

- **Monster first.** In the early Normal pilot that required standing on the grave, only 1 of the first 48 games produced a part. The lab now reaches within 2 and a rival can deny a part by standing on its grave. In 192 Hard games he took a part in 40 and completed both slots in just 2. The two runs used different bots and lineups. They cannot isolate the effect of this change. Check whether donors are dying too late, too far away or after the Monster falls.
- **Jack and Wukong need a human pilot.** Teammates used the ice in 141 games and rivals used it in 34. Highway lost ground with substitutions in the first block and gained in the second. Wukong entered play in 155 games, split in 120 and had a decoy take damage in 37. Check whether the extra bodies force defenders to waste movement. Both full teams scored near 40%. Keep the tricks for now and review their payoff.
- **Dracula merits counterplay testing.** The coffin appeared in 178 games. Dracula returned in 46 and enemies broke it in 18. The original lineup had the highest full-deck score of these seven. Test early coffin breaks before increasing his returns or changing his durability.

### What we changed between games

One starting list per captain. For each of 32 deals, play both seats on Hard against the same rival on the same map with three collections. Keep the captain. First use the full list, then remove the first teammate, then remove both of the first two teammates and two rotating teammates. Replace each missing fighter with an unused Common from outside the list as close as possible to the original cost. Use the same positions in the shuffle. No roles or combos were handpicked to rescue a weak substitution. These are deliberately tough substitutions. A player who can choose among several Commons could do better.

Each column covers 64 games per captain. The totals include games in which the captain stayed in hand. Each of the [eight opponents](../board/captain-decks.json) appears on both maps in both blocks. Identical deals make the comparison fairer, but outcomes are correlated. A few hands can swing a score. The [full report](collection-results.json) gives paired improvements and declines relative to the full list and the number of distinct replacements.

**Draw order matters.** The first 16 seeds were consecutive. The shuffle put the second teammate last in the draw pile every time and the single replacement was the same Common within each deck. We kept those 672 games and added 672 more using dispersed seeds for both the draw and the choices among equally priced Commons. Check the two blocks separately before deciding that a captain needs a buff.

### What to ask players

- Before explaining the counter, ask what they think the next move will be. Watch for a defender covering a rear diagonal or racing instead.
- Ask which Monkey they believe is real and why. The bots sample one plausible identity and cannot judge the quality of a bluff.
- Have someone remove a favorite partner from the list and pick a substitute from their own collection. Check whether they can still perform the same trick and name a way the opponent spoiled it.

## Reproduce both comparisons

Run with Node 24 and Bash at the repository root at revision `d7d0944`. Both trials accept a zero-based shard and a shard count. The files below are the unsharded runs. The old engine is used only for the isolated heel comparison.

```bash
suite=outscale/pantheon/playtests
board=outscale/pantheon/board
tmp=$(mktemp -d)
git archive 9cf4b84 outscale/roster-v8.json "$board/*.js" "$board/*.cjs" "$board/roster-v5.json" "$suite/fighter-results.md" outscale/pantheon/{board-abilities,board-v6,collection-ideas}.md | tar -x -C "$tmp"
FIFTH_CORE="$tmp/$board/core.cjs" node "$suite/flank-trial.cjs" > "$tmp/flank"
node "$suite/flank-report.cjs" "$tmp/flank" > "$tmp/heel.json"
diff -u "$suite/flank-results.json" "$tmp/heel.json"
node "$suite/collection-trial.cjs" > "$tmp/games"
node "$suite/collection-report.cjs" "$tmp/games" > "$tmp/decks.json"
diff -u "$suite/collection-results.json" "$tmp/decks.json"
```
