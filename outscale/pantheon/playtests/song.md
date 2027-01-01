# Captain Lab · Siren Song and Pulley

[Play the solo lab](../board/README.md#build-and-play) · [Ability timing](../support.md) · [Deck lists](../board/focus-decks.json) · [Results](song-results.json) · [Earlier comparison](focus.md)

**Pass four archive.** Reproduce with [revision 756f086](https://github.com/nick-kann/outscale/tree/756f0866120db36129c29e3a5d2916b868882a06). These scores predate the [Leonardo III and IV buffs](../captains.md#fourth-pass).

**Try Undercurrent for Mermaid and Switchyard for Leonardo.** A wounded ally can now survive an incoming hit thanks to the song and then heal again by landing their own attack. Pulley lets a fighter attack before melee while escaping to a safer row. Both work under another captain. The tests leave two open questions. Can a human keep Mermaid close enough to sing regularly? Is Leonardo worth promoting over a runner like Mulan?

## Captain or teammate?

Each row covers 32 Hard games per leader, with 16 deals played from both sides. Both potential leaders were in the opening hand. The two score columns for each leader compare the earlier version with the new abilities and bot decisions. Team scores give half credit for a draw, including games when a teammate stayed in hand.

| Deck | Captain | Before | Now | Alternate captain | Before | Now |
|---|---|---:|---:|---|---:|---:|
| Crossfire | Mermaid | 29.7% | 28.1% | Robin | 32.8% | 29.7% |
| Undercurrent | Mermaid | 42.2% | 51.6% | Napoleon | 29.7% | 37.5% |
| Workshop | Leonardo | 37.5% | 37.5% | Santa | 34.4% | 31.3% |
| Switchyard | Leonardo | 57.8% | 57.8% | Mulan | 81.3% | 71.9% |

**Mermaid** restored 46 HP in 15 of 64 games as captain across these decks. At least 21 HP came on turns without casting. She sang eight times across seven games and fell in 51 of 64. Only one game saw a second song. Keep an eye on how often a patient is wounded and in range at the start of a round. Reaching IV was uncommon, so a stronger Encore alone would affect few games. As a teammate she entered 26 of 64 games and healed in 14 of those, restoring 33 HP.

**Leonardo** used Pulley 53 times across 36 of 64 games as captain, up from 18 uses across 16 games. The passenger attacked on 48 of those 53 orders and dealt HP damage on 43. Both teams had the same overall scores as before. With Santa or Mulan leading, Leonardo entered 45 of 64 games and used Pulley in 44, up from 21 uses in 44 appearances. That gives him a useful action as a teammate even if another card leads.

**General teams** gave a different result. With each fighter leading the same two mixed lineups as before, Mermaid went from 43.0% to 50.0% and Leonardo from 46.1% to 39.8% over 64 games each. Avoid drawing a broad ranking from one set of 32 openings. In particular, the changes to Pulley and the bot's willingness to use it happened together.

## Mulan and support

The original [Stack](../board/mixed-decks.json) pairs Mulan and Robin with eight supports, including four repeatable healers. Each version played the same 32 deals from both sides. Bigfoot, Leonardo and Mermaid all cost 2.

| Lineup | Team score | Games with Mermaid deployed | Games she healed | HP restored by Mermaid |
|---|---:|---:|---:|---:|
| Original Stack | 69.5% | — | — | — |
| Mermaid replaces Bigfoot | 60.9% | 38 | 21 | 51 |
| Mermaid replaces Leonardo | 69.5% | 4 | 0 | 0 |
| Same five healers, Mermaid swaps draw slots with Bigfoot | 64.8% | 37 | 21 | 53 |

The five-healer lineup rarely deployed Mermaid in Leonardo’s slot, so we repeated it with her in Bigfoot’s slot. She actually healed in 21 games and her team still finished below the original Stack. No version improved on the baseline here. Deck order affects the cards available to the bot on a given seed. It also affects which teammates the bot plays. These figures cannot isolate Mermaid’s personal contribution.

## Reproduce the 640 games

Use Node 24 from the repository root. The [trial](song-trial.cjs) reuses the [pass three](focus.md) balanced Hard bot settings, seeds, eight rivals, maps and seats. It checks the fast and recorded resolutions against each other every round. There are 256 games in the tailored decks, 128 in the general teams and 256 with Mulan. Many games share a deal. These scores describe the tested matchups.

```sh
suite=outscale/pantheon/playtests
tmp=$(mktemp -d)
node "$suite/song-trial.cjs" > "$tmp/matches"
node "$suite/song-report.cjs" "$tmp/matches" > "$tmp/summary"
diff -u "$suite/song-results.json" "$tmp/summary"
```

For parallel runs, pass a zero-based shard index and a shard count to the trial, then give all the outputs to the [report](song-report.cjs). The optional third argument selects a single role. The report checks that each comparison covers the same deals from both sides. Earlier scores come from [the archived results](focus-results.json).

In the data, `used` counts games with a cast, `casts` counts individual uses and `captainIV` tracks the leader of that lineup. `healed` counts HP restored, including both heals on a song turn. `passive` counts healing on turns without a skill order. `shields` counts protection granted, which may expire unused. `shots` counts attack orders paired with Pulley and `hit` counts the ones where the passenger dealt HP damage before melee.
