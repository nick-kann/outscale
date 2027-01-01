# Captain Lab · second balance review

**Historical results.** Use [the second revision](https://github.com/nick-kann/outscale/tree/c98863e5c44d061139ac5800b2671554596c4da8) to reproduce this page. See [the mixed deck study](mixed.md) for current cards and bots.

**Keep healing on the move and the existing economy for human playtests.** Recurring team healing rose from 17 to 81 HP across the same 56 matchups. Infirmary still struggled to win with Florence leading. The clearest next test is whether a player can protect her long enough to promote her. For a balance check, pit Commons against Harvest and Olympus.

[Play the lab](../board/README.md#build-and-play) · [22 revised fighters](../captains.md#second-pass) · [Support guide](../support.md) · [First pass](captains.md) · [Results](captain-results-2.json)

This is a solo experiment. The live game and friend rooms stay on v12. The original 1,508-game suite ran again with the same deals, maps and seats. A further 112 games checked the biggest captain swap on fresh deals. The 56 support replays below are part of the main comparison. A win counts as one point and a draw as half.

## Support in 56 Infirmary games

**Movement made healing useful.** Florence and Santa restored 81 HP through recurring team effects, up from 17 in [the first pass](captains.md#how-often-did-support-matter). They helped in 33 of 56 games. Of those 81 HP, 79 came on rounds when the healer took an action other than Hold. Florence helped on multiple rounds in 11 games, up from three. Keep the choice between treating one patient while advancing and staying beside a group. Bots rarely took advantage of the group heal.

| Recurring effect | First pass · both levels | Hard · 28 games | Expert · 28 games |
|---|---:|---:|---:|
| Florence, team HP restored | 15 | 29 | 24 |
| Florence, games healing teammates more than once | 3 | 6 | 5 |
| Santa, team HP restored | 2 | 13 | 15 |
| Florence III, shield granted / HP saved | 14 / 6 | 21 / 5 | 22 / 7 |
| Tin, shield granted / HP saved | 13 / 0 | 17 / 4 | 52 / 9 |
| Leonidas, shield granted / HP saved | No base aura | 46 / 7 | 37 / 8 |
| Alexander, shield granted / HP saved | 0 / 0 | 0 / 0 | 1 / 0 |

Tin saved 13 HP and Leonidas saved 15. Many grants expired unused. Alexander's ordinary march only granted one shield across eight games fielded. He needs a deliberate formation test. Napoleon was outside this preset. The [mirrored fixtures](../../pantheon-commons.test.mjs) exercise a sidestep under Covering Fire, synchronized steps two rows apart and the two-turn David rescue.

Infirmary restored 243 HP in total, including charged casts and self-healing. The recurring effects accounted for 33.3% of that total, up from 9.3%. Three of 56 games reached round 20, compared with four previously.

The [audit](support-audit.cjs) counts actual teammate healing after the HP cap. Florence's Field Dressing and Santa's initial gift are excluded. Santa's recurring row heal still counts after a gift. Leonidas's base protection still counts on a Shield Wall turn. For each source, remove just its recurring team shield and replay the same locked orders. HP saved measures the change in team damage that round. Shield effects can overlap, so avoid adding these estimates together. This misses attacks deterred and any change to later choices. All 56 replays matched the original winner, round count and deck order. The bots also changed how they prioritize healing, so the comparison measures both rules and play.

## Who should lead Infirmary?

The 144 Hard games in the captain swap kept the same ten cards per deck, moving the selected captain to the guaranteed hand slot. Each version faced Olympus, Warband and Harvest over 36 games. The sensitivity checks repeated three of those lineups for another 108 games.

| Deck · captain | Score | Reached IV | Score with one rule reverted |
|---|---:|---:|---:|
| Commons · Leonidas | 48.6% | 11/36 | — |
| Commons · Mulan | 41.7% | 16/36 | 50.0% |
| Infirmary · Florence | 36.1% | 6/36 | 38.9% |
| Infirmary · Mulan | 75.0% | 19/36 | 75.0% |

The alternate rule restores every-round Flank for Mulan or requires Florence as captain to Hold for recurring care. All other changes stay. Neither change alone explains the large gap in Infirmary. Mulan did worse than Leonidas in Commons. The same captain can play differently with other teammates.

**Fresh deals against all seven other presets.** The difference narrowed to 56.3% for Mulan and 41.1% for Florence. Mulan did better on 19 paired observations, worse on 11 and the same on 26. Each captain played 56 games. Against Warband, the largest gap in the original test, the two versions finished just half a point apart over eight games.

| Infirmary captain | Mean HP healed by team | Earned 3 XP | Had a turn to buy IV | Bought IV | Captain fell |
|---|---:|---:|---:|---:|---:|
| Florence | 4.18 | 12 | 9 | 7 | 48 |
| Mulan | 2.63 | 34 | 25 | 25 | 19 |

Each count is out of 56 games. A chance to buy IV requires a living rank III captain, 3 XP and at least 3 energy at the start of planning. This comparison changes the guaranteed starter, class, stats and upgrade choices together. Florence fell without reaching 3 XP in 38 games. Her team healed more but she only spent a charge at IV once in these 56 games. Look first at escort positioning and the bot’s choice to deploy her early. Check those with human players before testing a defensive perk at II or III. A stronger IV alone would leave most of these games unchanged.

## Match length and promotions

Each row covers 112 games, 224 player observations, both maps and both seats. Bases use the new base cards without progression. Captains add paid promotions and bot choices about promotion and recruitment. Both v12 summaries reproduced the first report exactly.

| Bot | Rules | Median rounds | Draws | Round 20 | Energy lost | Full slots |
|---|---|---:|---:|---:|---:|---:|
| Hard | v12 | 13 | 3 | 6 | 4.19 | 39.2% |
| Hard | Bases | 13.5 | 2 | 4 | 4.17 | 38.7% |
| Hard | Captains | 13 | 7 | 8 | 2.7 | 39.6% |
| Expert | v12 | 16 | 5 | 12 | 4.73 | 38.8% |
| Expert | Bases | 16 | 8 | 13 | 5.03 | 39.9% |
| Expert | Captains | 16 | 10 | 17 | 2.75 | 39.9% |

Energy lost counts average income per player that overflowed the bank. Full slots measures the fraction of recruitment rounds starting with all five slots occupied, averaged across players. This trial held the cap and round limit fixed.

| Bot | II | III | IV | Median III / IV round | Active rounds at IV | Another turn after IV | Spent charge at IV |
|---|---:|---:|---:|---:|---:|---:|---:|
| Hard | 77.2% | 56.3% | 33.9% | 8 / 10 | 4 | 86.8% | 47.4% |
| Expert | 88.4% | 68.8% | 46.0% | 9 / 10 | 4 | 96.1% | 53.4% |

Rates of reaching each rank include undeployed captains. Timing is conditional on reaching that rank. Active duration includes the purchase round. Charge use at IV includes that round too, so it cannot by itself measure the value of refreshing a spent charge. Passive upgrades can matter without a cast.

### Deck scores

Each cell represents 28 games against seven opponents. One win moves a score by 3.6 percentage points. A deck score combines ten cards, a guaranteed opener, the AI's decisions and opposing decks.

| Deck | Hard first | Hard second | Expert first | Expert second |
|---|---:|---:|---:|---:|
| Archers | 42.9% | 28.6% | 41.1% | 55.4% |
| Commons | 32.1% | 41.1% | 39.3% | 28.6% |
| Harvest | 50.0% | 57.1% | 67.9% | 69.6% |
| Infirmary | 32.1% | 35.7% | 53.6% | 42.9% |
| Olympus | 64.3% | 60.7% | 60.7% | 67.9% |
| Roundtable | 57.1% | 64.3% | 37.5% | 46.4% |
| Vanguard | 69.6% | 66.1% | 58.9% | 44.6% |
| Warband | 51.8% | 46.4% | 41.1% | 44.6% |

**Prioritize Commons against high-rarity decks.** Across both difficulties, Commons scored 34.8%, Infirmary 39.3%, Harvest 63.4% and Olympus 64.3%. The Common-only deck still struggled even though Leonidas reached IV in 29 of 56 games. Harvest’s Reaper reached IV in 33 and spent a charge there in 25. The mix of opponents and large swings for Archers and Vanguard across difficulties make individual card rankings unreliable.

**Keep the 20-round limit under review.** Medians held at 13 and 16 rounds. More games reached the limit with captains, 25 of 224 compared with 19 in the first pass. Draws went from 13 to 17. Infirmary appeared in only three games at the limit. Check stalled lanes and late-game shields before imposing a global healing cap. Both levels still had a median four active rounds at IV.

## Is it worth waiting for Zeus?

**Recruit cheaply when the opening hand permits it.** On 32 eligible deals played from both seats, both plans summoned Zeus in the center on round three. Playing a 1- or 2-cost ally on round one and advancing it scored 69.5%. Passing twice scored 52.3%. The cheap opening scored better on 22 of the 64 paired observations, worse on 11 and the same on 31. Zeus reached IV in 56.3% versus 43.8%. This 128-game test used Hard bots and four opponents.

A separate 96-game test scored 53.1% for unrestricted play versus 61.5% for passing twice and forcing Zeus in the center. That comparison also changes when and where Zeus enters. It helps explain how waiting can look strong against a player who misses the round-three summon. The controlled test addresses the cost of waiting more directly. Both tests use Olympus, a single six-Mythic deck.

## Roster coverage

Every fighter took the captain slot for four Normal games with nine Vanguard teammates against Commons. 73 of 90 captains reached IV at least once, compared with 76 before. This checks access to each rank. Four games per card provide little evidence of individual power.

| Class | Games | Reached III | Reached IV | Score |
|---|---:|---:|---:|---:|
| Commander | 148 | 66.2% | 43.9% | 43.2% |
| Conqueror | 100 | 61.0% | 24.0% | 56.5% |
| Warrior | 112 | 68.8% | 52.7% | 45.5% |

All 90 entered at least once. Conquerors scored highest while reaching IV least often. A successful push can end the game before another upgrade. Test the reward for holding the last three energy before changing XP thresholds.

## Reproduce the tests

Use Node 24.22.3 from the repository root. [The runner](captain-trial.cjs) uses public views, the balanced profile and 672 Expert iterations. It checks fast resolution against recorded outcomes. Search seeds and shuffled hands stay with the same lineup through each seat swap. Map and deal assignments match [the first test](captains.md#reproduce-the-1508-games). The extra recheck uses deal indices 1400–1427. Each mode can be sharded by appending a zero-based index and shard count. Include all shards exactly once.

```sh
suite=outscale/pantheon/playtests
results=$(mktemp -d)
mkdir "$results/games" "$results/audit"
for method in lookahead mcts; do
  for mode in live bases captains; do
    node "$suite/captain-trial.cjs" "$method" "$mode" > "$results/games/$method-$mode"
  done
  node "$suite/support-audit.cjs" "$method" > "$results/audit/$method"
done
for mode in bank tempo swap tuning recheck; do
  node "$suite/captain-trial.cjs" lookahead "$mode" > "$results/games/$mode"
done
node "$suite/captain-trial.cjs" tactics screen > "$results/games/screen"
node "$suite/captain-report.cjs" "$results/games"/* > "$results/summary.json"
diff -u "$suite/captain-results-2.json" "$results/summary.json"
node "$suite/support-audit.cjs" summary "$results/audit"/* "$results/games"/*-captains
```
