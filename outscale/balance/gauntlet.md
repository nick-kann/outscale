# OUTSCALE Gauntlet · Legends 1

[Play Gauntlet locally](http://127.0.0.1:4173/outscale/gauntlet/) · [Fenrir](http://127.0.0.1:4173/outscale/gauntlet/?day=2026-12-23&v=legends-1) · [Cthulhu](http://127.0.0.1:4173/outscale/gauntlet/?day=2026-12-24&v=legends-1)

The [28-day cycle](../gauntlet/legends-1.json) starts December 23, 2026 and rolls over at New York midnight. The first three opponents come from the recruit pool and sit out their own packs. Fight four features Kraken or Hydra. **Cthulhu only appears in fight five**, alternating with Fenrir. All 72 recruits appear across the cycle. Keep the ordered offers and [rules](../gauntlet/rules.js) frozen for dated links and saves.

Open two packs before the first fight, then one before each remaining fight. Compare the three passives and flip cards to read their [stories](../gauntlet/stories.json). Flipping leaves the selection unchanged. Confirm one recruit to reveal their six base ratings. Each has one passive and two uses. Compare each pair’s combined ratings after bonuses and the boss penalty with three targets. Win by meeting at least two. Each met target earns five points. A miss earns five times the fraction reached, rounded down. Rank by wins, then points out of 75.

## Calendar checks

Each of the three opening picks supports a sweep on every date. Between four and nine of the opening pairs can sweep, averaging 6.18. The solver found 4–26 sweep routes per date and best scores of 65–73. Nine boards require passing up immediate points to sweep. Uniform random decisions gave sweep probabilities from 0.0068% to 0.0474%. Player testing remains open.

The [generator](gauntlet-calendar.mjs) reserves three eligible final offers and rescreens replacements for missing recruits. The [tests](../gauntlet.test.mjs) check every board and compare the complete score histogram with 29,889 uncached replays for each of two finale fixtures.

```sh
node outscale/balance/gauntlet-calendar.mjs > /tmp/legends-rebuilt.json
cmp /tmp/legends-rebuilt.json outscale/gauntlet/legends-1.json
node --test outscale/gauntlet.test.mjs
```

## Earlier feasibility study

This experiment predates the finale restriction. The following sample used Cthulhu in fight four and is excluded from the playable calendar.

**Start with one fixed Fenrir run.** The most interesting choice comes halfway through. You can win against the Snow Queen with either of two pairs. The pair that earns one more point spends Perseus’s last use and closes every route to a sweep from that position. Show the player Fenrir’s requirements before the first pick and give them enough information to spot that trade.

This is an offline study using [the 72 recruits](../roster-v6.md) and [v8 ratings](../ratings-v8.json). The proposed abilities, boss roles and targets are provisional. Tides and [OG Gauntlet](../../docs/gauntlet-v3.md#handoff) keep their own rules and saves.

## The first playtest

Show the five opponents in order. Let players inspect any fight’s three targets and special rule at any time. Each boss subtracts two from one total when its rule triggers. Check for misses after adding both recruits’ bonuses.

| Fight | Targets | Rule |
| --- | --- | --- |
| Captain Hook | 6 Speed, Combat, Tactics | Miss Tactics and lose 2 Combat. |
| Wicked Witch of the West | 8 Speed, Tactics, Intelligence | Miss Intelligence and lose 2 Speed. |
| The Snow Queen | 9 Power, Defense, Intelligence | Lose 2 Defense if both recruits fought in the previous fight. |
| Cthulhu | 10 Defense, Tactics, Intelligence | Miss Intelligence and lose 2 Tactics. |
| Fenrir | 12 Speed, Defense, Combat | Miss Speed and lose 2 Defense. |

Open the first two packs separately before fighting Hook. Open one more before each subsequent fight. Keep unopened packs hidden. Show tier finish and passive on each card. Confirm one recruit permanently, reveal all six ratings, then preview the pair’s totals, triggered abilities, boss penalty and last uses before committing. The first pair is forced.

| Pack | Left | Center | Right |
| --- | --- | --- | --- |
| 1 | Blackbeard | Pegasus | Leonidas |
| 2 | Perseus | Hannibal Barca | Beowulf |
| 3 | Invisible Man | Napoleon Bonaparte | Captain Nemo |
| 4 | Santa Claus | Anubis | Cyclops |
| 5 | Headless Horseman | Archangel Michael | Athena |
| 6 | Hermes | Odin | Buddha |

Use the printed 1–7 ratings directly. Clear two targets to win. Award five points per target met and round down five times the fraction reached for a miss. Spend a use per deployment even on defeat. Continue all five fights. Rank wins first and points out of 75 second. Distinguish a sweep, the best score and all 15 targets met. Keep Team Draft’s separate scoring and limits intact.

<details>
<summary>Solver result for the playtest facilitator</summary>

| Opponent | Pair | Totals in target order | Points |
| --- | --- | --- | ---: |
| Hook | Pegasus and Perseus | 13, 11, 6 | 15 |
| Witch | Pegasus and Invisible Man | 11, 8, 8 | 15 |
| Snow Queen | Invisible Man and Anubis | 7, 10, 11 | 13 |
| Cthulhu | Anubis and Athena | 14, 11, 10 | 15 |
| Fenrir | Perseus and Hermes | 14, 7, 13 | 12 |

The best run scores 70. Against the Snow Queen, Perseus and Anubis would earn 14. After those first two fights and that choice, no combination of later recruits and deployments wins all five. Saving Perseus lets his +3 Combat turn a combined 10 into 13 against Fenrir. Hermes adds +2 Speed on debut.

</details>

Ask what a player was saving for Fenrir, whether they noticed a last use, and whether they could explain a loss. Record player observations separately from solver results.

## What the solver found

Run from the repository root.

```sh
node outscale/balance/gauntlet-study.mjs --examples
node outscale/balance/gauntlet-study.mjs --reserve --examples
```

The [study](gauntlet-study.mjs) draws 96 candidates per finale. The first three opponents come from nine existing recruits, excluded from that run’s packs. Two different Tides bosses close the run. The six price bands are $2–4, $3–5, $3–5, $4–6, $4–7 and $6–7. Prices govern offers only. Each recruit gets two uses and one of ten shared abilities. No early packs or extra uses in this trial.

Eight of 384 initial draws could not fill the last pack, seven against Hydra and one against Cthulhu. With `--reserve`, earlier packs stop taking eligible final recruits when only three remain. All 384 draws filled. The following counts use that change.

| Finale | Any sweep | All three first picks and ≥4 opening pairs can sweep | Also pass random sweep cap | Selected opening pairs out of 9 | Sweep routes on selected board |
| --- | ---: | ---: | ---: | ---: | ---: |
| Kraken | 88 | 44 | 2 | 4 | 18 |
| Hydra | 57 | 22 | 2 | 5 | 15 |
| Fenrir | 57 | 19 | 1 | 6 | 8 |
| Cthulhu | 78 | 34 | 4 | 4 | 5 |

Of 119 candidates that passed opening fairness, nine met OG’s 0.05% cap on the probability of sweeping by choosing uniformly at each decision. This measures random play, not human difficulty. Two of the nine required giving up immediate points to sweep. The [V7 selection rule](../../src/gauntlet/gauntlet-v7.js) favors that trade and then wider openings. With `--examples`, the study replays all 29,889 legal runs per selected board to check the solver’s best sweep score, sweep count, opening pairs and random sweep probability. This sample tests feasibility. It does not establish calendar coverage or player enjoyment.
