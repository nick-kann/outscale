# Gauntlet · Reserve Five

[Reserve Five](http://127.0.0.1:4173/gauntlet?v=reserve-4) is the daily default. Pick two of five visible recruits, take two of three before fight two, then one per fight. This adds one fighter to the roster. Everyone still has two uses. Abilities are visible before recruiting and ratings stay hidden until confirmation.

Compare the same date across these versions. Each has separate progress and challenge links. The daily game, regular Reserve Five and Legends 2 have their own simulated ranks. Experiments omit ranks.

| Version | Picks before fights 1–5 | Opening losses | Opening pairs that can win all five | Fewest choices of fighter per fight |
| --- | --- | ---: | ---: | --- |
| [Legends 2](http://127.0.0.1:4173/gauntlet?v=legends-2) · one from each of two packs | 2, 1, 1, 1, 1 | 46/252 (18.3%) | 178/252 (70.6%) | 2, 3, 2, 2, 2 |
| [Booster](http://127.0.0.1:4173/gauntlet?v=booster-1) · any two of six | 2, 1, 1, 1, 1 | 95/420 (22.6%) | 265/420 (63.1%) | 2, 3, 2, 2, 2 |
| [Reserve](http://127.0.0.1:4173/gauntlet?v=reserve-1) · any two of six | 2, 2, 1, 1, 1 | 95/420 (22.6%) | 318/420 (75.7%) | 2, 4, 3, 3, 3 |
| [Reserve Five](http://127.0.0.1:4173/gauntlet?v=reserve-2) · any two of five | 2, 2, 1, 1, 1 | 29/280 (10.4%) | 247/280 (88.2%) | 2, 4, 3, 3, 3 |
| [Reserve Five Plus](http://127.0.0.1:4173/gauntlet?v=reserve-3) · same cards, higher late targets | 2, 2, 1, 1, 1 | 29/280 (10.4%) | 239/280 (85.4%) | 2, 4, 3, 3, 3 |
| [Reserve Five Revised](http://127.0.0.1:4173/gauntlet?v=reserve-4) · regular Kraken, tougher Hydra and finale | 2, 2, 1, 1, 1 | 29/280 (10.4%) | 243/280 (86.8%) | 2, 4, 3, 3, 3 |

## Reproduce the comparison

Run `node outscale/balance/booster.mjs` from the repository root. The [audit](booster.mjs) gives every legal first pair equal weight across all 28 Legends 2 boards. The solver checks whether at least one continuation can win all five fights. All six versions allow a sweep on every board. These figures describe the available combinations. Actual players choose based on the characters and abilities they see.

Merging both packs offers six additional pairings per day, including two picks from the same tier. Those extra pairs lose 49 of 168 openers. For Reserve Five we screened each possible omission per board. We prioritized keeping all five recruits on at least one path to a sweep, then maximizing the number of first-fight wins, then maximizing the number of pairs with a path to a sweep. Original order breaks ties. The [rules](../gauntlet/rules.js) pin these omissions and the audit recomputes them. Every retained recruit can start a sweep and at least seven of the ten pairs win the opener each day. The improvement depends on which five cards are offered.

## Bench depth

The audit walks every legal sequence of deployments, recording the minimum eligible fighters. With six recruits, choosing uniformly among available pairs leaves a forced duo in 33.3%, 22.2% and 25.9% of fights three, four and five respectively. With seven recruits, even spending the same pair twice in a row leaves at least three legal duos in every later fight. Some of those duos may still lose.

## Late bosses

The daily version (`reserve-4`) uses the Plus rules below except against Kraken. All 14 Kraken battles keep the original targets of 10 Power, Defense and Tactics, including partial credit and the penalty. The 14 Hydra battles still require 11 Combat. Both finales use one target of 13. As before, two of three targets win the fight.

[Reserve Five Plus](http://127.0.0.1:4173/gauntlet?v=reserve-3) keeps the same recruits, five packs, two uses, abilities and bosses. On fight four, raise one of three targets from 10 to 11. On fight five, raise one from 12 to 13. The affected stat is the one the boss penalizes. The finale on rotation days 13, 18 and 27 instead raises the stat that determines whether the penalty applies. Its higher target also governs avoiding the penalty. Scouting, previews, fight results, partial points and the solver all use the same thresholds.

Raising all three targets in both fights would have removed every path to five wins on 10 of 28 boards. Raising just the penalized stat left three impossible boards. The exceptions above keep all 28 solvable and every opening recruit viable. Run `node outscale/balance/booster.mjs` to reproduce that check and `node --test outscale/gauntlet-trials.test.mjs` to check replay, sharing, targets and the best results.

## Blind comparison

Eight fresh Astra sessions played both versions across days 6–9, with one session per play order per day. Both runs used the same board and viewport. The instructions allowed a tie, neither or uncertainty. The browser hid version names, the date banner and estimated ranks. The testers saw the actual targets and learned the board as they played.

| Measure | Reserve Five | Plus | Tie |
| --- | ---: | ---: | ---: |
| More fun | 3 | 5 | 0 |
| Preferred for tomorrow | 1 | 0 | 7 |
| Won all five | 4/8 | 5/8 | — |
| Fights won | 36/40 | 36/40 | — |

Five sessions preferred whichever version came first for fun. All 16 recorded runs were also scored under both rules with the picks and duos held fixed. Plus turned four wins into losses, all against Kraken. Three more runs lost points alone. The number of late fights with no winning pair left rose from 6 to 9 out of 32. The higher finale target cost points twice and changed no wins.

Four boards and eight AI sessions give limited evidence about enjoyment. Measure actual return play with people over several days.

## Revised Reserve Five playtest

Eight new Astra sessions each played two different boards from days 10–17. The four pairs played days 10 then 11, 12 then 13, 15 then 14 and 17 then 16. One tester in each pair started with regular, the other with revised. They saw the same screens and packs for each date apart from the rule changes. Version labels and estimated ranks were hidden. The brief gave no preferred outcome. Testers recorded an impression after each game before comparing fun and replay interest.

| Measure | Regular | Revised | Tie |
| --- | ---: | ---: | ---: |
| More fun | 4 | 4 | 0 |
| Preferred for tomorrow | 2 | 2 | 4 |
| Enjoyment out of five | 3.75 | 3.75 | — |
| Challenge about right | 7/8 | 7/8 | — |
| Won all five | 3/8 | 0/8 | — |
| Fights won | 33/40 | 30/40 | — |

Both testers in each pair preferred the same board for fun. Six of eight preferred the second game. Both testers on day 12 described it as too hard and lost the last three fights. Replaying all 16 runs with identical choices under both rules changed two wins to losses against Hydra. Day 11 lost its only winning pair at that point. On day 16 another pair could still win. The other two regular sweeps still won all five on revised. Kraken was identical throughout.

The eight days were harder than average. With every draft equally weighted, 598 of 6,480 drafts could sweep on regular (9.2%) and 380 on revised (5.9%). See the full rotation below. These sessions measure stated preferences in one sitting. They cannot establish human retention.

## Full drafts

Run `node outscale/balance/gauntlet-difficulty.mjs` to enumerate each distinct set of recruits by day, without counting permutations inside a pack. The [audit](gauntlet-difficulty.mjs) checks the number of winning paths against the game solver. A draft can have several winning paths. Each draft gets equal weight, even if few players would choose it.

| Rules | Drafts with a path to five wins | All five wins when picking the best immediate score |
| --- | ---: | ---: |
| Legends 2 | 344 / 20,412 (1.7%) | 0.6% |
| Regular Reserve Five | 3,094 / 22,680 (13.6%) | 5.6% |
| Reserve Five Plus | 2,046 / 22,680 (9.0%) | 3.7% |
| Revised Reserve Five | 2,228 / 22,680 (9.8%) | 3.7% |

The first column of results allows any legal sequence of pairs for the given draft. The last column tries every available pair at the current fight and chooses the highest-scoring win, breaking ties uniformly. It never saves a fighter for later at the cost of a point. Both measures hold recruitment equally likely. They describe the room for planning in each version. The rank simulation below uses a different model of how people might recruit and play.

## Estimates

Run `node outscale/balance/estimate-ranks.mjs reserve-4` to rebuild the [daily ranks](../estimates/reserve-4.json). Each board uses the [same strategy mix](relics-v5.md#estimated-ranks) with 10,000 fresh runs. Two-card picks use one estimate per available card. Each simulated player commits both picks before seeing either card’s actual ratings. Random selections draw without replacement.

Across 280,000 simulations per version the model averaged 2.285 wins for regular Reserve Five, 2.211 for Plus and 2.236 for revised Reserve Five. There were 2,041, 1,486 and 1,599 sweeps respectively. These are hypothetical strategies with limited pair previews. Real players and the Astra sessions can try more pairs. The daily version has its own distribution. The older [regular Reserve Five](../estimates/reserve-2.json) and Legends 2 estimates are unchanged.
