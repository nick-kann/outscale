# Captain Lab · promotions with six fighters

[Review checklist](../captains.md#review-checklist) · [Rules and rank benefits](../captains.md#progression-to-test) · [Earlier five vs six comparison](economy.md) · [Results](promotion-results.json)

**Keep the current promotion schedule.** Six slots let players spend more energy on recruits. Even with that extra demand, about two thirds of players reached their first unique upgrade. Ascension stayed special and usually left time to play with the final form.

## How often captains leveled up

Each setting has 180 games and 360 player observations. Rates include captains who never entered. Rounds are medians among buyers of that rank.

| Rank | Total XP | Energy for this step | Promoted | Typical round |
|---|---:|---:|---:|---:|
| II · Veteran | 1 | 2 | 83.1% | 7 |
| III · Awakening | 2 | 2 | 66.1% | 9 |
| IV · Ascension | 3 | 3 | 43.6% | 10 |

Only six players bought IV by round 7. Of 157 who ascended, 143 had another planning turn with their captain. The median was three later turns. Stat and passive bonuses apply immediately. Some new orders need that next turn.

## Would cheaper or faster promotions help?

| One change at a time | IV on Normal | IV on Hard | IV overall | Median round of IV | Later turns with IV |
|---|---:|---:|---:|---:|---:|
| Current rules | 44.3% | 41.7% | 43.6% | 10 | 3 |
| II costs 1 energy | 46.2% | 42.7% | 45.3% | 10 | 3 |
| IV costs 2 energy | 46.2% | 41.7% | 45.0% | 10 | 3 |
| IV requires 2 XP | 50.8% | 43.8% | 48.9% | 10 | 3 |
| IV requires 4 XP | 29.5% | 21.9% | 27.5% | 11 | 2 |

The lower prices barely changed access. Of 360 players on current rules, 232 earned three XP. Only 189 had a planning turn with a rank III captain on the board and enough XP to ascend. Of those, 181 could afford IV at least once before committing to other orders. Eight never had the energy. Another 24 could pay but never bought it. Those choices can include recruiting a teammate or trying to win immediately. A bot declining a promotion tells us little about how much a human would value it.

Keep the third XP point. Requiring four cuts into time spent playing the final form. Requiring two lets the team go straight from Awakening to Ascension the following round without another class action. Each rank still takes a separate turn.

## Check Commanders first

[Follow-up with 24 captains](classes.md) revisits all 35 stalls at two XP and compares the three XP triggers on identical teams.

| Class · 120 players each | Earned 2 XP | Earned 3 XP | Bought III | Bought IV |
|---|---:|---:|---:|---:|
| Commander | 98 | 63 | 73 | 38 |
| Conqueror | 97 | 75 | 80 | 58 |
| Warrior | 100 | 94 | 85 | 61 |

The classes were close at two XP. The biggest gap opened at the third point. Commanders need to spend a charge in a qualifying round. Spending several charges together earns one XP, and free repeated heals or shields earn none. In a human game, watch for a Commander stuck at two with no charges left. Compare spending early to saving one skill. Also check captain survival and when the game ended.

Florence reached IV in 15 of 30 games and Zeus in 5 of 30. Each captain had one lineup. Test multiple affordable lineups before attributing the gap to the class, the fighter or the cost of their teammates.

## Method and reproduction

These 900 bot games measure access and timing. The same 12 decks played each setting with matched draws, seats and maps. Normal played every pairing twice, once per seat. Hard used fresh deals and four opponents per deck, also swapping seats. Both arenas appear in each setting. Each pairing used one map per difficulty. The same deals recur across settings and both sides share a game. Treat small differences as exploratory. No alternative rules ship in the lab.

Use Node 24 from the repository root at [pass nine](https://github.com/nick-kann/outscale/tree/6297d4154d500f3e951822196da37d1a34abd11e). The [simulation](promotion-trial.cjs) changes one rule at a time in memory. The [report](promotion-report.cjs) checks matched groups. To split the simulation across processes, replace the first two arguments with a zero-based shard number and the total shard count and pass every output file to the report.

```bash
suite=outscale/pantheon/playtests
tmp=$(mktemp -d)
node "$suite/promotion-trial.cjs" 0 1 tactics > "$tmp/normal"
node "$suite/promotion-trial.cjs" 0 1 lookahead > "$tmp/hard"
node "$suite/promotion-report.cjs" "$tmp/normal" "$tmp/hard" > "$tmp/report.json"
diff -u "$suite/promotion-results.json" "$tmp/report.json"
```
