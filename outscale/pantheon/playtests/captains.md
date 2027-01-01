# Captain Lab · first balance review

**Historical results.** [The second pass](captains-2.md) supersedes these cards and tests. Use [the first revision](https://github.com/nick-kann/outscale/tree/75f97a3a9dc4f793104bcf5ac07145b354ca4190) for the replay and simulation commands on this page.

**Keep 3 income, five active slots, ten cards and 20 rounds for human testing.** Promotions reduced wasted energy without increasing median match length. Expensive teams remain strong. A cheap fighter can take the field on round one and still leave enough energy for Zeus on round three.

[Play the solo lab](../board/README.md#build-and-play) · [Rules](../captains.md) · [Eight decks](../board/captain-decks.json) · [Detailed results](captain-results.json)

## What to try first

- **Harvest.** Let Reaper gain three souls, then decide whether to give up +3 basic damage for a delayed 8. Reaper reached IV in 31 of 56 games across Hard and Expert and spent souls in 23. Check whether the opponent sees how to split the mark.
- **Infirmary.** Try Florence leading, then Mulan leading the same ten. Florence can heal on Hold even after her charge is gone. Tin can shield the ally behind him repeatedly. Test whether leading the push as Florence is worth spending 7 energy.
- **Commons.** Try the starter-friendly all-Common deck with Leonidas, Mulan and Robin. The preset with Leonidas struggled in the main comparison. Broader evidence is needed before changing Common stats across the board.

## Main comparison · 672 games

Each row uses the same 112 deals and seat assignments, giving 224 player observations. Bases use all reworked cards without progression. Captains add the XP and promotion rules plus bot decisions about when to field and upgrade a captain.

| Bot | Rules | Median rounds | Draws | Reached round 20 | Captain played | Mean overflow | Full slots |
|---|---|---:|---:|---:|---:|---:|---:|
| Hard | v12 | 13 | 3 | 6 | 77.7% | 4.19 | 39.2% |
| Hard | Bases | 14 | 2 | 6 | 79.5% | 4.21 | 39.3% |
| Hard | Captains | 13 | 4 | 7 | 92.9% | 2.49 | 39.3% |
| Expert | v12 | 16 | 5 | 12 | 86.2% | 4.73 | 38.8% |
| Expert | Bases | 16.5 | 12 | 18 | 85.3% | 4.70 | 38.9% |
| Expert | Captains | 16 | 9 | 12 | 96.9% | 2.35 | 39.3% |

Overflow counts income lost at the bank limit per player. Full slots is the mean fraction of recruitment rounds starting with five active fighters. Players still hit the cap frequently. This trial held it fixed. The draw count rose on Expert even though the median held steady.

| Bot | Bought II | Bought III | Bought IV | Median III / IV round | Median active rounds at IV | Another turn after IV |
|---|---:|---:|---:|---|---:|---:|
| Hard | 76.8% | 54.0% | 29.5% | 8 / 10 | 4 | 90.9% |
| Expert | 86.2% | 69.6% | 42.9% | 8.5 / 10 | 4 | 91.7% |

Purchase rates include undeployed captains. Timing and duration condition on reaching that rank. The purchase round counts toward duration. About 47% of Hard and 52% of Expert ascenders spent a charge at IV, including charges spent on the promotion round. This measure misses passive benefits. Tests exercise individual effects separately.

### Score by deck

Scores count draws as half. Each cell covers 28 games against seven different opponents. One win changes a score by 3.6 percentage points. These are playtest leads, with substantial uncertainty.

| Deck · captain | Hard v12 | Bases | Captains | Expert v12 | Bases | Captains |
|---|---:|---:|---:|---:|---:|---:|
| Archers · Robin | 42.9 | 57.1 | 42.9 | 53.6 | 41.1 | 41.1 |
| Commons · Leonidas | 46.4 | 39.3 | 32.1 | 33.9 | 44.6 | 39.3 |
| Harvest · Reaper | 48.2 | 42.9 | 50.0 | 39.3 | 35.7 | 67.9 |
| Infirmary · Florence | 55.4 | 57.1 | 32.1 | 41.1 | 42.9 | 53.6 |
| Olympus · Zeus | 60.7 | 42.9 | 64.3 | 57.1 | 67.9 | 60.7 |
| Roundtable · Arthur | 30.4 | 48.2 | 57.1 | 50.0 | 50.0 | 37.5 |
| Vanguard · Mulan | 64.3 | 69.6 | 69.6 | 66.1 | 64.3 | 58.9 |
| Warband · Ares | 51.8 | 42.9 | 51.8 | 58.9 | 53.6 | 41.1 |

Vanguard uses the board starter, which includes two Mythics. Olympus packs all six. Harvest’s jump on Expert and the different readings for Arthur and Florence deserve human review. Changing the economy now could hide those differences.

## Waiting for Mythics · 224 Hard games

- **Unrestricted opening vs forced Zeus, 48 games each.** The ordinary Olympus bot scored 52.1%. Passing twice and forcing Zeus in the center on round three scored 66.7%. This changes the timing and placement of the captain as well as early spending.
- **Same Zeus, 64 games per plan.** On the first 32 eligible deals with an opening 1- or 2-cost fighter, both plans recruited Zeus in the center on round three. Playing the first affordable cheap ally on the second row and advancing it scored **73.4%**. Passing twice scored **56.3%**. Zeus reached IV in 62.5% versus 43.8%. Both plans resumed normal play after round three.

Passing can beat a bot that mishandles saving for Zeus. Players who recruit cheaply and still hit the same timing have a real alternative. The sample covers four opponents and one captain. It does not settle whether all six Mythics should fit comfortably in a single deck.

## Support and captain choice · 252 Hard games

In the main comparison, Infirmary restored 1.96 HP per game in v12 and 2.96 with captains on Hard. Expert rose from 2.14 to 3.57. Healing totals count actual HP restored by the whole team, excluding rescues. Infirmary reached round 20 in 0 of 28 Hard and 4 of 28 Expert games with captains. There is no clear need for a global healing cap from this sample.

The follow-up kept all ten cards and swapped which card started guaranteed. Each lineup played 36 games against Olympus, Warband and Harvest. Each tuning variant repeated its original 36 games.

| Deck | Captain | Trial | Isolated tuning |
|---|---|---:|---:|
| Commons | Leonidas | 48.6% | — |
| Commons | Mulan | 55.6% | 47.2% |
| Infirmary | Florence | 34.7% | 41.7% |
| Infirmary | Mulan | 70.8% | 63.9% |

**Keep these variants in the test script for now.** Mulan’s IV alternative requires a round between uses of Flank after the initial refresh. Florence’s III alternative heals the lowest-HP injured teammate within 2 for 1 when she acts instead of holding. The changes narrowed the gap in this panel. Each shift represents only a few wins, and Expert’s original Florence lineup scored 53.6% in the main field. Test the simpler versions with people first.

### How often did support matter?

**Most of the healing came from other effects.** We replayed the same 56 Infirmary games in the captain comparison. The recurring Hold effects of Florence and Santa together restored 17 of the team’s 183 HP healed, about 9%. The team total includes charged abilities and self-healing. These replays add no games to the original 1,508.

| Recurring effect | Hard · 28 games | Expert · 28 games |
|---|---|---|
| Florence healing teammates on Hold | 7 HP across 3 games | 8 HP across 5 games |
| Florence healing teammates on two or more rounds | 1 game | 2 games |
| Florence’s III shield on Hold | 6 shield granted, 2 less HP lost | 8 shield granted, 4 less HP lost |
| Santa healing his row on Hold | 1 HP across 16 games fielded | 1 HP across 16 games fielded |
| Tin shielding the teammate behind him | 3 shield granted, 0 less HP lost | 10 shield granted, 0 less HP lost |
| Alexander’s ordinary march | 0 shield in 5 games fielded | 0 shield in 2 games fielded |

Florence held on 38 of 441 available turns. Tin granted his shield on 13 of 281 turns. These bots seldom lined up behind him or held beside an injured fighter. Napoleon is outside the preset. Alexander had little play time. The [two-round position with David](../support.md#eleven-teammates-with-repeatable-support-at-base) shows how much stronger a deliberate formation can be.

**Design read.** Test access to support before raising its numbers. An extra point of healing cannot help on rounds when the healer needs to advance. Try a human session with a small preview of who will receive support. Compare the current Florence with a version that heals one nearby wounded teammate for 1 on a normal step. Keep her stronger group heal on Hold. Consider this a proposed experiment. The earlier III variant allowed healing on any non-Hold order.

**Measurement.** The [audit](support-audit.cjs) counts actual HP restored to teammates by each recurring effect, excluding charged casts. To estimate shield value, resolve the same locked round again with only that source’s recurring team shield suppressed. Compare the team’s total HP damage in that round. This cannot measure attacks deterred, alternative orders or later consequences. The original match always continues with the shield enabled. Winners and round counts matched all 56 original games.

```sh
audit=outscale/pantheon/playtests/support-audit.cjs
results=$(mktemp -d)
node "$audit" lookahead > "$results/hard.jsonl"
node "$audit" mcts > "$results/expert.jsonl"
node "$audit" summary "$results"/*.jsonl
```

## Roster coverage · 360 Normal games

Every captain appeared in at least one duel. 76 of 90 reached IV at least once. The other fourteen need more sampling before judging access. Each captain played only four games, backed by nine cards from Vanguard against the fixed Commons preset.

| Class | Games | Reached III | Reached IV | Score |
|---|---:|---:|---:|---:|
| Commander | 148 | 64.9% | 41.9% | 45.9% |
| Warrior | 112 | 67.9% | 51.8% | 48.7% |
| Conqueror | 100 | 61.0% | 26.0% | 57.0% |

Conquerors can win by crossing before their final upgrade. Check that distinction before reducing their XP requirement. The Common captain group scored 52.5% with mixed teammates. This group and the all-Common preset answer different questions.

## Reproduce the 1,508 games

Use Node 24.22.3 from the repository root. The [runner](captain-trial.cjs) uses the shared engine, balanced profile and public views. Expert uses 672 iterations. Each pairing swaps seats while keeping the shuffled hands and search seeds with the same deck. The original draw seed is 85107 plus the deal index. Even indices use Valley, odd indices use Strand. Main pairings use indices 0–55, the roster sweep 0–179, unrestricted openings 500–523, matched openings start at 800, and captain swaps use 1200–1217. The [report script](captain-report.cjs) summarizes results. The trial and optional tuning use separate Node processes.

```sh
suite=outscale/pantheon/playtests
results=$(mktemp -d)
for method in lookahead mcts; do
  for mode in live bases captains; do
    node "$suite/captain-trial.cjs" "$method" "$mode" > "$results/$method-$mode.jsonl"
  done
done
for mode in bank tempo swap tuning; do
  node "$suite/captain-trial.cjs" lookahead "$mode" > "$results/$mode.jsonl"
done
node "$suite/captain-trial.cjs" tactics screen > "$results/screen.jsonl"
node "$suite/captain-report.cjs" "$results"/*.jsonl > "$results/summary.json"
diff -u "$suite/captain-results.json" "$results/summary.json"
```

The runner also accepts a zero-based shard number and shard count after the mode. Include all shards exactly once. Each decision uses only the acting bot’s public view, original unordered deck and search seed. The fast forecast is checked against recorded resolution. These bots use general tactical heuristics and know little about a specialist deck’s intended combos. Human comprehension and enjoyment still need testing.
