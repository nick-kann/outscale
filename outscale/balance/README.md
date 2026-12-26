# OUTSCALE rating experiments

**[Relics 5 and Legends 2](relics-v5.md)** · The [90-recruit trial](expansion.md) supplied prices and ratings for the new three-relic calendar and [revised Gauntlet packs](gauntlet-distribution.md).

**[Relics 4 daily draft](relics-v4.md)** · The earlier 504-day calendar adds three offers per day from 12 relics. Players may equip one recruit from the shared $14 budget.

**[Tides daily rotation](tides.md)** · The 504-day playable cycle uses proposal 6, v8 ratings, $6 Anubis and Ra, $7 Grim Reaper and 24 missions across four bosses. Each shop passed the full screen.

**[Gauntlet port study](gauntlet.md)** · Test a fixed Fenrir run and compare four finales with the original five-fight solver.

**[Premium price experiment](premium.md)** · The `anubis+ra` variant supplies the [Tides prices](../roster-v6.md#the-72-by-price). The experiment covers all eight variants and checks $6 + $6 + $2 teams separately.

**[Roster and price experiments](proposal6.md)** · The original [proposal 6](../roster-v6.json) study used [v8](../ratings-v8.json) and the v7 jobs offline. See the [cast by price](../roster-v6.md).

**[Kraken Combat version](combat.md)** · Use [v7](../ratings-v7.json) with [the v7 encounters](encounters-v7.json) and $14 for harbor-3.

**[Six-stat comparison](six.md)** · The [v6 roster](six-roster.md) and [adapted jobs](encounters-v6.json) passed all checks across 605 regenerated dates. Keep the original fixtures for v5 and earlier.

**Use [v6](../ratings-v6.json) and $14 for harbor-2.**

## Historical v5 benchmark for harbor-1

The original shop uses [v5](../ratings-v5.json). All 72 recruits reached a winning lineup in the 365-day simulation. All 120 fresh dates passed the full screen. Use [the rating sheet](../ratings.md) for individual characters and [the stat guide](../stats.md) for definitions. This is an offline Team Draft experiment for [proposal 5](../roster.json). Prices, shop size and the public game stayed fixed.

## What we tested

The [original balance workflow](../../docs/balance/workflow.md) compares rating changes on identical shops before regenerating shops. The [v17 audit](../../docs/balance/history.md#version-17-rotating-encounters) also checks whether every pick has a substitute.

The historical prototype benchmark predates the daily calendar. [Twelve benchmark encounters](encounters.json) supply 48 weighted jobs. The first four jobs reproduce the Kraken example. The other scenarios exercise the seven stats across different combinations. Each has two opening choices, a middle and a finale. Proposal 5 reserves Cthulhu exclusively for boss encounters. In [proposal 4](roster-v4.json), Cthulhu sat out its own shop but could be drafted on other days. The tests omit special boss bonuses and penalties to isolate base ratings.

- **Scoring.** Use the public 1–7 fit curve (1, 2, 3, 4, 4.5, 4.75, 5). Multiply by the six weight dots, sum and divide by two. Count the strongest recruit in full and each successive backup at one eighth the preceding rate. Round each contribution to tenths, cap phases at 15 and allow underspending. The [solver](solver.py) uses integer arithmetic and discards branches only when they cannot change the measured results.
- **Matched shops.** The [calendar audit](calendar_audit.py) keeps shops, budgets, encounters and both approaches fixed across rating sets. It samples eight cheap, six mid and four top recruits, rotates budgets from $12 through $14, prefers overlooked cards, caps yesterday’s repeats at two and skips third consecutive appearances. These raw samples include bad puzzles.
- **Regenerated shops.** The [screen](screen.py) separately samples up to 576 candidates per date per version with the same random stream across versions. Like v17, it varies the budget and shop and keeps the first full pass or the closest all-green candidate. It holds each benchmark’s jobs fixed and draws uniformly within tiers. This isolates shop screening from the rotation experiment. A date with no green optimum fails the run.
- **Gates.** An optimal lineup must score at least 12 in every phase. Prefer a best score of 38+, opening gap ≤1.5, at most three tied best assignments, at most ten within one point, and a substitute within 1.3 for each recruit. Each assignment counts once at its better opening. The original gap compares the optimum to each route’s best score on assignments where that route strictly wins. The audit also records each route’s independent maximum.
- **Card measures.** A recruit competes on a date when any assignment within one point of best includes them. A forced pick appears in every such assignment. One day can have several forced picks. Affordable lineups use only $2–$5 cards. Premium lineups use at least one $6–$7 card. Both can compete on the same day. These are solver results, not observed player choices.

## Tuning history

1. [v1](../ratings-v1.json) translates the roster’s story roles to numbers. Thirteen cards had an equal-or-cheaper alternative at least as strong in all seven stats. King Midas and the Grim Reaper never competed in the first 365 screened shops.
2. [v2](../ratings-v2.json) removes all 13 cases. Midas gets credit for disabling mechanisms and providing resources through gold. The Reaper gains speed, power and precision for arriving and severing a bond. Medusa can hold a line against a charge. Wukong keeps his combat strengths with less general planning and rescue value. Holmes specializes in deduction while Einstein sets the Intelligence ceiling. Tesla restores infrastructure and da Vinci excels at fabrication.
3. [v3](../ratings-v3.json) gives Alice credit for growing as well as shrinking, strengthens the Pigs’ shelter, Genghis Khan’s mobility, Loki’s impersonation and the Wolf’s destructive breath. Pegasus keeps Speed 6 but trades some Support for a narrower transport role. Its forced rate fell from 19/89 to 7/81 on regenerated 2027 shops.
4. [v4](../ratings-v4.json) completed the original 72-recruit pass. Robin Hood gains one Tactics for ambushes (3 → 4), Mulan one Speed for mounted attacks (3 → 4), and Blackbeard one Power for his cannon broadside (4 → 5). They never made an optimal lineup across the screened v3 training year or its first 120-day holdout. In the v4 training year they made optimal lineups on 15/96, 3/81 and 8/92 appearances respectively. Increasing Robin’s Skill or Mulan’s Skill instead crowded the fixed Kraken puzzle with 19 or 15 near-best assignments respectively.

5. **[v5](../ratings-v5.json) replaces Cthulhu with Archangel Michael at $7.** Michael specializes in shielding allies and driving back a threat. The other 71 ratings, all prices and all encounter weights are unchanged. The Cthulhu encounter now has 16 eligible premium recruits. We retained the v4 seeds for comparison and regenerated both samples.

## Current roster results

| Sample | Candidates tried | All-green optima | Every check passed | Median best /45 | Forced pick instances | Recruits in an optimum |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 2027 v5 | 20,503 | 365/365 | 360 | 38.9 | 215 | 72 |
| 2030 v5 | 6,857 | 120/120 | 120 | 38.9 | 59 | 58 |

Michael made an optimal lineup on 27/98 training appearances and 8/30 appearances in the 2030 sample. He was required in every near-best lineup on six of his 128 appearances. All 72 recruits came within one point in each sample. Five training shops missed the substitute preference and one of those also had eleven near-best assignments. No equal-or-cheaper recruit matches or beats another across all seven stats.

The $14 Kraken opener is unchanged. Monitor affordable lineups as the missions evolve. In 2027, 273 selected shops offered a competitive team with no premium cards, down from 289 under v4. The [individual results](recruits.md) cover v5.

## Historical results for proposal 4

The training period was January 1 through December 31, 2027. The first holdout ran January 1 through April 30, 2029. Since those results helped identify the three v4 candidates, the final comparison uses fresh dates from January 1 through April 30, 2030. Calendar dates are simulation seeds only.

### Identical shops before screening

| Sample | All-green optima | Every check passed | Forced pick instances | Recruits ever within one point |
| --- | ---: | ---: | ---: | ---: |
| 2027 v1 | 139/365 | 10 | 230 | 70 |
| 2027 v2 | 136/365 | 5 | 208 | 72 |
| 2027 v3 | 133/365 | 5 | 203 | 72 |
| 2027 v4 | 139/365 | 5 | 207 | 72 |
| 2030 v3 | 45/120 | 1 | 68 | 72 |
| 2030 v4 | 47/120 | 3 | 64 | 72 |

The ratings alone cannot guarantee a good puzzle. On the same fresh shops, v3 → v4 improved near-best appearances for Robin Hood from 17 to 22 of 28, Mulan from 15 to 21 of 29, and Blackbeard from 11 to 17 of 30. The same raw shops also show why testing rotation matters. They gave each recruit 88–93 appearances over a year, while the separate selection process below exposed some cards much more often than others.

### Regenerated shops

| Sample | Candidates tried | All-green optima | Every check passed | Median best /45 | Forced pick instances | Recruits in an optimum |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 2027 v1 | 20,414 | 365/365 | 362 | 38.9 | 218 | 59 |
| 2027 v2 | 21,355 | 365/365 | 356 | 38.8 | 226 | 67 |
| 2027 v3 | 20,498 | 365/365 | 361 | 38.8 | 210 | 68 |
| **2027 v4** | **21,766** | **365/365** | **360** | **38.8** | **213** | **72** |
| 2029 v3 | 6,569 | 120/120 | 120 | 38.9 | 65 | 61 |
| 2030 v3 | 7,229 | 120/120 | 120 | 38.8 | 67 | 61 |
| **2030 v4** | **7,506** | **120/120** | **120** | **38.8** | **65** | **59** |

**Proposal 4 decision.** We selected v4. All 72 recruits made an optimum in training and all 72 came within one point on the fresh sample. This costs 6.2% more candidate evaluations than v3 in training. Five training dates needed the closest green shop after 576 attempts. All five missed the 1.3-point substitute preference and one also had eleven near-best assignments. The other 480 of 485 v4 dates passed every check.

- **First shop.** Choose $14 with the [Kraken weights](../stats.md#kraken-example). The two routes peak at 38.6 and 37.5, with one optimal assignment and ten within one point. The top phase scores are 14.3, 12.3 and 12.0. The $12 and $13 optima score 36.9 and 37.9 but miss an individual phase clear.
- **Affordability.** In 2027, 289 selected shops offered competitive teams without premium cards and 282 offered competitive teams with one or more. Both options worked on 206 days. Fresh counts were 91, 90 and 61 respectively.
- **Watch list.** Santa was forced on 20/117 training appearances and Tesla on 13/78. Anubis and Hades each competed just once on 27 fresh appearances. Monitor both across more mission types. The first opening led on 208 training days, the second on 142, with 15 ties. Check the approach split by encounter once real missions and counters exist.
- **Intelligence versus Tactics.** The v4 ratings correlate at 0.313. In 25 jobs using exactly one of the two stats, swap its weight to the other. Across 365 uniform shop draws per job, the old and new sets of top solo scorers had no overlap on 4,757/9,125 cheap, 3,910/9,125 mid and 3,005/9,125 premium comparisons. Keep both stats. All 72 profiles are distinct and no equal-or-cheaper recruit meets or beats another on every stat.

Test the rotation preferences together with screening before using the experiment to generate daily puzzles. Repeat the comparison after adding boss rules.

## Reproduce

Run from `outscale/` with Python 3.11+ and Node. No external Python packages are needed. The recorded runs used Python 3.13.7 and Node 24.2.0. JSON reports store scores in tenths.

```sh
python3 -B balance/solver.py --verify
node balance/verify-original.mjs v5
python3 -B balance/profiles.py ratings-v5.json
python3 -B balance/screen.py ratings-v5.json --output /tmp/outscale-screen-v5-training.json
python3 -B balance/screen.py ratings-v5.json --suite fresh --output /tmp/outscale-screen-v5-fresh.json

# Historical proposal 4 runs
node balance/verify-original.mjs v4
python3 -B balance/profiles.py ratings-v4.json
python3 -B balance/calendar_audit.py --ratings ratings-v1.json ratings-v2.json ratings-v3.json ratings-v4.json --output /tmp/outscale-matched.json
python3 -B balance/calendar_audit.py --suite fresh --ratings ratings-v1.json ratings-v3.json ratings-v4.json --output /tmp/outscale-fresh.json
python3 -B balance/screen.py ratings-v4.json --rescore ratings-v1.json ratings-v3.json --output /tmp/outscale-screen-v4-training.json
python3 -B balance/screen.py ratings-v4.json --suite fresh --output /tmp/outscale-screen-v4-fresh.json
```

For the other rows, run `screen.py` with the corresponding ratings file and `--suite training`, `--suite holdout` or `--suite fresh`. The optional `--rescore` holds selected boards fixed and evaluates alternative versions on them. The table above regenerates boards separately for each version.

The Python verification compares the optimized search with exhaustive direct scoring, including a case with identical openings. The [Node check](verify-original.mjs) calls the original public `scoreTeam` 725,760 times across five 18-card cases and both openings. It checks the best scores, all-green status, opening gap, ties, near-best counts and which cards occur or are required in competitive assignments.

## Playable Kraken check

The [three Kraken versions’ tests](../harbor.test.mjs) compare each phase and total in the playable draft against the original v17 scorer using the prototype fixtures. For each version, all 219,240 calls matched across both openings for 109,620 legal nonempty assignments. The optimized solver matched the entire score distribution when counting each assignment once at its better opening. The openings peaked at 39.6 and 38.6 for Combat and 38.6 and 37.5 for both legacy versions. One assignment reached the overall maximum and cleared every phase. Run `node --test outscale/harbor.test.mjs` from the repository root.

The displayed percentile uses the original Team Draft comparison group. Of those assignments, 50,586 put at least one recruit in each phase. The comparison counts every covered assignment at or above the player’s score, using its better opening. The tests compare every score through each version’s optimum with the original percentile labels. The score strip and copied results show the challenge best as the denominator. The scoring ceiling remains 45.
