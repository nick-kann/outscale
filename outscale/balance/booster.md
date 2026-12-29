# Gauntlet opening playtest

Try [Reserve Five](http://127.0.0.1:4173/gauntlet?v=reserve-2) first. Pick two of five visible recruits, take two of three before fight two, then one per fight. This adds one fighter to the roster. Everyone still has two uses. Abilities are visible before recruiting and ratings stay hidden until confirmation.

Compare the same date across these versions. Each has separate progress and challenge links. The daily game stays on Legends 2. Playtests omit simulated ranks because the existing estimates use different packs.

| Version | Picks before fights 1–5 | Opening losses | Opening pairs that can win all five | Fewest choices of fighter per fight |
| --- | --- | ---: | ---: | --- |
| [Legends 2](http://127.0.0.1:4173/gauntlet?v=legends-2) · one from each of two packs | 2, 1, 1, 1, 1 | 46/252 (18.3%) | 178/252 (70.6%) | 2, 3, 2, 2, 2 |
| [Booster](http://127.0.0.1:4173/gauntlet?v=booster-1) · any two of six | 2, 1, 1, 1, 1 | 95/420 (22.6%) | 265/420 (63.1%) | 2, 3, 2, 2, 2 |
| [Reserve](http://127.0.0.1:4173/gauntlet?v=reserve-1) · any two of six | 2, 2, 1, 1, 1 | 95/420 (22.6%) | 318/420 (75.7%) | 2, 4, 3, 3, 3 |
| [Reserve Five](http://127.0.0.1:4173/gauntlet?v=reserve-2) · any two of five | 2, 2, 1, 1, 1 | 29/280 (10.4%) | 247/280 (88.2%) | 2, 4, 3, 3, 3 |

## Reproduce the comparison

Run `node outscale/balance/booster.mjs` from the repository root. The [audit](booster.mjs) gives every legal first pair equal weight across all 28 Legends 2 boards. The solver checks whether at least one continuation can win all five fights. All four versions allow a sweep on every board. These figures describe the available combinations. Actual players choose based on the characters and abilities they see.

Merging both packs offers six additional pairings per day, including two picks from the same tier. Those extra pairs lose 49 of 168 openers. For Reserve Five we screened each possible omission per board. We prioritized keeping all five recruits on at least one path to a sweep, then maximizing the number of first-fight wins, then maximizing the number of pairs with a path to a sweep. Original order breaks ties. The [rules](../gauntlet/rules.js) pin these omissions and the audit recomputes them. Every retained recruit can start a sweep and at least seven of the ten pairs win the opener each day. The improvement depends on which five cards are offered.

## Bench depth

The audit walks every legal sequence of deployments, recording the minimum eligible fighters. With six recruits, choosing uniformly among available pairs leaves a forced duo in 33.3%, 22.2% and 25.9% of fights three, four and five respectively. With seven recruits, even spending the same pair twice in a row leaves at least three legal duos in every later fight. Some of those duos may still lose.

Before promoting a playtest, watch people choose without coaching on small phones. Check whether they can see all five offers, whether they save someone for a later fight and whether they start a second day on their own. Generate new rank estimates for the selected rules before enabling ranks.
