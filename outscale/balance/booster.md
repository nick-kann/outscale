# Gauntlet · Reserve Five

[Reserve Five](http://127.0.0.1:4173/gauntlet?v=reserve-2) is the daily default. Pick two of five visible recruits, take two of three before fight two, then one per fight. This adds one fighter to the roster. Everyone still has two uses. Abilities are visible before recruiting and ratings stay hidden until confirmation.

Compare the same date across these versions. Each has separate progress and challenge links. Reserve Five and Legends 2 have their own simulated ranks. Experiments omit ranks.

| Version | Picks before fights 1–5 | Opening losses | Opening pairs that can win all five | Fewest choices of fighter per fight |
| --- | --- | ---: | ---: | --- |
| [Legends 2](http://127.0.0.1:4173/gauntlet?v=legends-2) · one from each of two packs | 2, 1, 1, 1, 1 | 46/252 (18.3%) | 178/252 (70.6%) | 2, 3, 2, 2, 2 |
| [Booster](http://127.0.0.1:4173/gauntlet?v=booster-1) · any two of six | 2, 1, 1, 1, 1 | 95/420 (22.6%) | 265/420 (63.1%) | 2, 3, 2, 2, 2 |
| [Reserve](http://127.0.0.1:4173/gauntlet?v=reserve-1) · any two of six | 2, 2, 1, 1, 1 | 95/420 (22.6%) | 318/420 (75.7%) | 2, 4, 3, 3, 3 |
| [Reserve Five](http://127.0.0.1:4173/gauntlet?v=reserve-2) · any two of five | 2, 2, 1, 1, 1 | 29/280 (10.4%) | 247/280 (88.2%) | 2, 4, 3, 3, 3 |
| [Reserve Five Plus](http://127.0.0.1:4173/gauntlet?v=reserve-3) · same cards, higher late targets | 2, 2, 1, 1, 1 | 29/280 (10.4%) | 239/280 (85.4%) | 2, 4, 3, 3, 3 |

## Reproduce the comparison

Run `node outscale/balance/booster.mjs` from the repository root. The [audit](booster.mjs) gives every legal first pair equal weight across all 28 Legends 2 boards. The solver checks whether at least one continuation can win all five fights. All five versions allow a sweep on every board. These figures describe the available combinations. Actual players choose based on the characters and abilities they see.

Merging both packs offers six additional pairings per day, including two picks from the same tier. Those extra pairs lose 49 of 168 openers. For Reserve Five we screened each possible omission per board. We prioritized keeping all five recruits on at least one path to a sweep, then maximizing the number of first-fight wins, then maximizing the number of pairs with a path to a sweep. Original order breaks ties. The [rules](../gauntlet/rules.js) pin these omissions and the audit recomputes them. Every retained recruit can start a sweep and at least seven of the ten pairs win the opener each day. The improvement depends on which five cards are offered.

## Bench depth

The audit walks every legal sequence of deployments, recording the minimum eligible fighters. With six recruits, choosing uniformly among available pairs leaves a forced duo in 33.3%, 22.2% and 25.9% of fights three, four and five respectively. With seven recruits, even spending the same pair twice in a row leaves at least three legal duos in every later fight. Some of those duos may still lose.

## Late bosses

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

Keep regular Reserve Five as the daily game. Plus remains available for comparison. Four boards and eight AI sessions give limited evidence about enjoyment. Measure actual return play with people over several days.

## Estimates

Run `node outscale/balance/estimate-ranks.mjs reserve-2` to rebuild the [Reserve Five ranks](../estimates/reserve-2.json). Each board uses the [same strategy mix](relics-v5.md#estimated-ranks) with 10,000 fresh runs. Two-card picks use one estimate per available card. Each simulated player commits both picks before seeing either card’s actual ratings. Random selections draw without replacement.

Across 280,000 simulated games per version the model averaged 2.285 wins for Reserve Five and 2.211 for Plus. There were 2,041 and 1,486 sweeps respectively. These are hypothetical strategies with limited pair previews. Real players and the Astra sessions can try more pairs. Only the regular version uses these new distributions in the game. Existing Legends 2 estimates are unchanged.
