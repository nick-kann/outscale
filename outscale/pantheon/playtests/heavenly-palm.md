# OUTSCALE · Heavenly Palm A

**December 30, 2026 · Shared board only.** Keep [Version A](../board-design.md#heavenly-palm) for the next human test. Buddha still costs 7 energy and has 8 hearts, 3 attack and range 1. Saving him for a crowded board looks strong. The warning gives opponents a useful chance to brace, but very little chance to defeat Buddha.

## What changed in matched games

Each cell shows **points per 100 games for the side with the tested card**. A win earns 1 and a draw earns ½. Lower scores in the Palm rows mean a better defense. Each column replays the same 9,000 deals under eight conditions.

| Card and opposing response | Shuffled | Save for captain | Cheap ally first | Delay captain |
|---|---:|---:|---:|---:|
| Buddha without a signature | 44.83 | 41.06 | 40.32 | 44.65 |
| Buddha with Five Elements Mountain | 44.76 | 41.10 | 40.08 | 44.83 |
| Zeus in the same slot | 51.36 | 48.84 | 47.16 | 55.14 |
| Palm · ignore the warning | 58.77 | 56.66 | 56.31 | 68.79 |
| Palm · prioritize hitting Buddha | 58.82 | 56.58 | 56.31 | 68.65 |
| Palm · brace vulnerable fighters | 57.81 | 52.09 | 52.76 | 63.77 |
| Palm · everyone holds | 55.49 | 49.92 | 51.12 | 58.08 |
| Palm · brace with exceptions | **55.25** | **49.59** | **50.23** | **57.80** |

- **Timing matters.** Against the best of these replies, delaying Buddha gained 12.97 points over the old seal and 2.66 over Zeus. Zeus also benefited from waiting. The estimated paired sampling margin for Palm versus seal in the delayed opening was ±1.20 points (approximately 95%). That margin does not measure uncertainty about how people would play.
- **The warning matters.** In the delayed opening, bracing with exceptions cut the score by 10.99 points versus ignoring the warning. It reduced Palm knockouts from 14,078 to 4,571 across the same 9,000 deals. Survivors paid for that protection with 30,501 Hold orders among 38,011 fighters hit.
- **Defeating the caster was rare.** With attacks prioritized in the delayed opening, 8,985 casts produced 8,933 warning rounds and all 8,933 landed. At the start of just 357 of those rounds (4.0%), an enemy had a clear basic attack on Buddha. In the shuffled runs, 4,031 of 4,032 warnings landed under the same policy. Casts without a warning round can include a knockout during the cast or a match ending before impact.
- **Deployment rates matter.** The shuffled deck fielded Buddha in 4,251 games and Zeus in 5,040. All three planned openings fielded the captain in every game. Scores include games where the chosen fighter never entered.

## Setup and limits

Run from the repository root.

```sh
node --test outscale/pantheon-palm.test.mjs
node outscale/pantheon/playtests/palm-trial.mjs 9000
```

The [trial](palm-trial.mjs) and [exchange resolver](palm-board.mjs) are local tools. They use the [first 17 shared-board cards](../board-abilities.md), including Petrification. The old seal is retained as a control. The [original 90-card scores](fighter-results.md) used different opponents, bots and abilities. Compare rows within this study.

- **Deals.** Seeds 81001–90000. Alternate the tested seat. Shuffle nine teammates from the 15 fighters other than Buddha and Zeus. The rival draws ten from those 15 plus Zeus. Each side has a 7×7 board view, five active slots, 3 energy per recruitment round capped at 9, a four-card opening, a hand cap of five, recruitment through round 12 and play through round 20. The nine ordered rush, buildup and guard pairings occur 1,000 times each.
- **Openings.** Shuffle the tested card into the ten, bank for the seven-cost captain from round one, allow one ally costing up to 2 on round one before banking, or play normally from the other nine through round three before saving for the captain. The delayed opening can recruit before round six if enough energy remains.
- **Orders.** Both bots plan from the starting board and their own hand. They prefer open crossings, threatening targets and available signature opportunities. The Palm bot usually casts against at least three opponents, a wounded runner close to scoring, or any remaining enemy from round 12. The seal bot looks for a runner one step out or a strong threat when it lacks a basic target.
- **Responses.** Ignore uses ordinary orders. Focus prioritizes Buddha where possible. The vulnerable-fighter policy usually braces unshielded fighters on 3 hearts or fewer. Blanket Hold spends the whole team’s orders. The last policy braces except for a safe straight crossing, healing, shielding or an apparent basic knockout. Even an ordinary Hold grants protection.
- **Uncertainty.** The 288,000 simulated games reuse deals across the four openings and eight conditions. The script reports the paired difference against the seal and 1.96 times the standard error of the per-deal differences. These bots use simple rules. They do not anticipate a cast several rounds ahead, optimize decks or search combinations. No human results or full-collection balance claims follow from this trial.

## Next playtest

Give a defender a wounded runner one step from scoring, a healthy runner and a shield while the hand descends. Ask them to predict each outcome before locking orders. Replay with Buddha behind guards and then in reach of two attackers. Check whether defenders can find a better reply than widespread Hold. If late Palm keeps forcing a lost turn, compare a requirement that Buddha leave his home row before casting. Keep A unchanged for that comparison.
