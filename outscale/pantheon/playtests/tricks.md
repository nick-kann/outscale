# Captain Lab · Which trick decks work?

[Play the solo lab](../board/README.md#build-and-play) · [Nine decks](../board/trick-decks.json) · [Scores and counts](trick-results.json) · [Earlier Holmes games](focus.md#captains-in-decks-built-around-them)

**Pass four archive.** Use [revision 71f6bf9](https://github.com/nick-kann/outscale/tree/71f6bf98f4a83bcc9089dff5bc682452818b6834) to reproduce these tests, including the original Duel. The lab now uses [Achilles’ Heel](heel.md) and includes alternate builds for three captains.

**Start with Keelhaul.** The roster already has enough tricks for a few different playstyles. Hook has the clearest evidence that his trick helps his team win. Odysseus and Piper can pull off their signature plays regularly, with less consistent results. An earlier test of Holmes’s **Decoy** scored 53.1% in 32 games, with Deduction used in 31. That gives players a prediction deck alongside the pulls, traps and hidden arrivals.

Open **Try a trick deck** under **Your deck**. Each preset includes a play and a way to answer it. For a first human check, tell the opponent the trick in advance. See whether the deck still has a good second plan once the opponent knows what to stop. Keep the visible warning and the counter understandable from the board.

## What changed when the bot lost access to its captain’s skill?

The scores below count draws as half. Each row compares the same deals, maps, opponents and seats. The last column counts regular games with at least one cast. These samples can identify playtest candidates. They cannot rule out a dominant human strategy.

| Deck | Captain | Games per version | Regular score | Without skill | Used skill |
|---|---|---:|---:|---:|---:|
| Keelhaul | Captain Hook | 64 | 54.7% | 38.3% | 54 |
| Trojan | Odysseus | 64 | 45.3% | 39.8% | 63 |
| Tripwire | Pied Piper | 64 | 45.3% | 39.8% | 63 |
| Duel | Achilles | 64 | 56.3% | 51.6% | 38 |
| Icebox | Snow Queen | 64 | 29.7% | 35.2% | 64 |
| Fishhook | Captain Ahab | 32 | 37.5% | 45.3% | 8 |
| Vanish | Invisible Man | 32 | 39.1% | 28.1% | 31 |
| Mirrors | Perseus | 32 | 37.5% | 32.8% | 29 |
| Shellgame | Baba Yaga | 32 | 43.8% | 53.1% | 7 |

- **Choose Hook to lead the pull team.** Keelhaul beat its control in both sets of deals. The regular team scored 57.8% and 51.6%. In the first set, Ahab leading the same ten fighters scored 37.5%. His passive works as a teammate. The chance of having either fighter in the opening hand changes with the captain.
- **The horse and the lure are worth trying.** Across 64 games each, Odysseus delivered a passenger 63 times and Piper moved a rival in 63 games. Only three games saw the passenger cross. A horse can also deliver a blocker or a threat that opens another lane. Trojan slipped from 59.4% to 31.3% on fresh deals. Tripwire went from 48.4% to 42.2%. Both scored below their controls on the second set.
- **Winning with Achilles tells us little about Duel.** His team scored 56.3% in both sets. The marked pair ordered basics into one another in just nine games. Declining a trade can itself benefit Achilles, and the initial dash can deal damage. Test whether people enjoy the standoff before replacing it.
- **Several tricks still need work.** The same ten cards scored better under Piper than Snow Queen, whose Icebox fell from 46.9% to 12.5% on the repeat. Mirrors reflected shots in only nine games. Baba swapped in seven. Vanishing helped in these deals, but the team still finished under 40%. Try different partners or better timing before buffing those kits.

## Tricks and answers

These examples use [constructed positions](trick-positions.cjs) checked from both seats. They show what a player can do. A bot using its captain’s skill once does not mean it attempted the full combination.

- **Trojan.** Bring Odysseus to E3 with Mulan in hand. Reserve one space and 2 energy to put the horse on F3. The passenger stays hidden during the replay. Mulan can then Flank to G2 past a guard on G3. Medusa on G3 can see her by then and turn her to stone before she crosses.
- **Keelhaul and Fishhook.** Hook on C3 cancels Robin’s shot from F3 and reels him onto D3. Ahab deals 1 even on Hold. With Hook leading at III, the pull adds 2 more and defeats a full-health Robin. Occupy D3 ahead of time to deny the hook.
- **Tripwire and Icebox.** Piper on C3 can pull Robin from F3 onto Tesla’s trap on D3. At III the exact lure adds 2 to the trap’s 2. Alternatively, an awakened Snow Queen can leave ice there before Tesla sets the trap. With her leading, the same Robin survives at 1 HP but freezes and loses his shot. Step to F4 when Tesla sets up and the lure ends on E3 instead.
- **Vanish and Mirrors.** A disappearing runner avoids a direct shot but takes 2 from a Broadside through the landing tile. Perseus can reflect a distant basic. A melee attacker still hits him.
- **Shellgame.** Baba at E3 swaps places with a waiting Mulan at C3, giving her 3 shield and a two-tile head start. A rival Hook at E4 can contest the swap.

## Achilles

Achilles already punishes a straight fight. At IV, he took no damage trading basics with Beowulf. A second fighter hit him for 2 from either the side or behind. He has no special rear weakness. The marked Duel exchange and the captain’s independent III and IV bonuses are separate mechanics.

**Idea for review only.** If the goal is the story of the heel, test a lethal adjacent basic from the tile directly behind him, with the threat visible for a full planning turn. Check the attacker’s starting tile and require the hit to land. That gives Achilles time to escape or protect his back and stops a surprise pull from setting up an immediate execution. Test it alongside a clear benefit for facing opponents head-on. The current kit stays intact pending review.

## Method

The [trial](trick-trial.cjs) plays the eight original preset rivals on both arenas, from both seats, using balanced Hard bots with the same search seeds. Each of nine lineups gets 16 openings, played twice in each condition. Five lineups get 16 additional openings. That gives 448 regular games and 448 controls. No deck includes Leonardo. His III and IV changes have separate [rules checks](../../pantheon-commons.test.mjs).

The control removes only the named captain’s skill orders on the tested side. The same ten cards, stats, passive abilities and promotion rules remain. Bots can still react differently. In particular, losing a skill can slow Commander XP. A score difference estimates the value of having that option in these lineups. It cannot establish a fighter’s strength in isolation or predict a human matchup.

The [data](trick-results.json) includes games with a cast, observed effects and how often the regular deck did better or worse across the two seats combined for each deal. Effects track passenger deliveries, successful pulls or swaps, invisible steps, walls directly ahead of an opponent at next planning, reflected shots or mutually ordered basics against an active Duel mark. For Ahab this counts his own pull only. His passive remains active in both versions.

### Reproduce with Node 24 from the repository root

```sh
suite=outscale/pantheon/playtests
tmp=$(mktemp -d)
node "$suite/trick-positions.cjs"
node "$suite/trick-trial.cjs" > "$tmp/games"
node "$suite/trick-report.cjs" "$tmp/games" > "$tmp/results"
diff -u "$suite/trick-results.json" "$tmp/results"
```

For parallel runs, give the trial a zero-based shard index and a shard count. Pass all outputs to the report together. The optional third argument selects `first`, `repeat` or `both`.
