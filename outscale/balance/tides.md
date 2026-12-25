# OUTSCALE Tides balance

## Tides 2

The [default calendar](tides-v2.json) changes which shops qualify. For each recruit, at least one lineup without them must clear all three phases and finish within 1.3 points of the maximum. A replacement can change the opening, the other recruits and their assignments. At most ten assignments may finish within one point, including those that miss a phase. An assignment counts once at its better opening. The $14 budget, encounter order, 72 recruits, prices, ratings and scoring are unchanged. The original [Tides 1 calendar](tides-v1.json) remains available through `?v=tides-1` with separate saves.

All 504 shops passed. Every day has an all-green optimum. The median maximum remains 39.9/45, with a range of 38.0–42.3. Every rolling week covers all 72 recruits, no consecutive days repeat a recruit and all 72 appear in a first-year all-green optimum. The generator used the same random seeds as Tides 1, tried 112,662 candidates and replaced the Pied Piper with the Little Mermaid on July 21, 2027 for first-year winner coverage.

The [shop trial](shop-trial.md) compares the calendars. Tides 1 had 130 dates where clearing all phases required a particular recruit. Tides 2 has none. At the tighter one-point threshold, 252 dates still require a particular recruit for an all-green result. No equipment is included.

### Verify Tides 2

The audit checks the replacement rule on all 504 dates. The playable solver matched every maximum, opening maximum, tie count and near-best count. On the first shop of each of the 12 variants, 2,934,144 exhaustive calls to `scoreTeam` matched the score histograms and the replacement check. Run from the repository root.

```sh
python3 -B outscale/balance/tides.py --report /tmp/tides-2-audit.json
node outscale/balance/verify-original.mjs v8 tides-2 /tmp/tides-2-audit.json
python3 -B outscale/balance/tides.py --generate /tmp/tides-2-rebuilt.json
cmp outscale/balance/tides-v2.json /tmp/tides-2-rebuilt.json
```

## Tides 1

**Every one of the 504 shops has a highest-scoring team that clears all three phases.** The first cycle runs from December 23, 2026 through May 9, 2028 in New York. All 72 recruits appear in at least one all-green optimum in the first 365 shops. This includes backups. The results measure solver opportunities.

The [calendar](tides-v1.json) uses [proposal 6](../roster-v6.json), [v8 ratings](../ratings-v8.json) and the [Anubis and Ra discounts](premium.md). Those two cost $6 each. Grim Reaper costs $7. Each $14 shop has eight $2–$3 recruits, six $4–$5 recruits and four $6–$7 recruits. No equal-or-cheaper recruit matches or beats another across all six ratings.

## Encounters and rotation

Each block of four days presents all four bosses in shuffled order. Each block of twelve presents each boss with each of its three middle missions once. Across the cycle, each variant appears 42 times. The [24 missions](tides-encounters.json) have distinct weight patterns.

The [generator](tides.py) favors less frequent and longer-absent recruits. It excludes yesterday’s cast and requires recruits missing from the preceding six shops. It also checks the transition from the last shop to the first. If 180 attempts fail on one date, the generator redraws the preceding two shops. It evaluated 40,338 candidate shops before the first-year substitutions below.

All 504 rolling seven-day windows cover the full cast, including six windows crossing the cycle boundary. Consecutive shops share zero recruits and never repeat a boss. Across the cycle, cheap recruits appear 123–128 times, mid-tier recruits 124–128 and premium recruits 124–128. Each tier’s median is 126.

### Which openings win?

Each row counts 126 dates. A win means that opening’s highest possible score exceeded the other’s. The largest difference was 1.5 points.

| Boss | A wins | B wins | Ties | Median best /45 | Range |
| --- | ---: | ---: | ---: | ---: | ---: |
| Kraken | 90 | 32 | 4 | 39.6 | 38.3–41.4 |
| Cthulhu | 22 | 77 | 27 | 39.2 | 38.1–41.2 |
| Hydra | 97 | 28 | 1 | 40.3 | 38.5–42.5 |
| Fenrir | 23 | 102 | 1 | 40.5 | 38.0–42.3 |
| **Cycle** | **232** | **239** | **33** | **39.9** | **38.0–42.5** |

Watch Fenrir’s pursuit and Hydra’s outflanking route in playtests. Both lead frequently even though the alternatives stay close. Of the 504 shops, 463 have one optimal assignment, 39 have two and two have three.

## Changes after the first screen

The initial cycle had 69 recruits in an optimum. Tesla, the Pied Piper and the Big Bad Wolf never won. Tesla’s best solo score was 10.4. Hoisting and repairing the Kraken beacon now uses Power and Intelligence for a 13.1 Tesla score. Collapsing the ridge behind Fenrir gives the Wolf a 12.6 solo fit. Calculating Fenrir’s leap uses Intelligence and Tactics, and tracing Cthulhu’s signal adds Tactics to Speed and Intelligence.

On the original shops these four revisions brought all 72 into an optimum but cost 40 green optima. Only 319 shops still passed every check. Rebuilding the shops restored 504 full passes. The [first-year coverage pass](tides.py) then changed three slots within their original tiers, testing every substitution against the same screen and weekly coverage rules.

| Date | Removed | Added | New opportunity |
| --- | --- | --- | --- |
| April 20, 2027 | Puss in Boots | Florence Nightingale | Nightingale backs up Napoleon on the opening |
| May 22, 2027 | King Midas | Cheshire Cat | The Little Mermaid backs up Cheshire Cat on evacuation |
| June 27, 2027 | Athena | Merlin | Medusa ties Beowulf on the final hold |

## Calendar comparison

Uniform shops draw independently within the same price tiers on the same dates, with identical bosses, missions, recruitment prices and budget. The year runs December 23, 2026 through December 22, 2027. The remaining 139 days run through May 9, 2028 and receive no coverage substitutions.

| Sample | Green optima | Full passes | Mean repeats | Median weekly cast | Median near-best assignments | Forced picks | Both price options |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Year, uniform | 292/365 | 16 | 4.385 | 63 | 35 | 116 | 313 |
| Year, Tides | 365/365 | 365 | 0 | 72 | 8 | 198 | 220 |
| Holdout, uniform | 113/139 | 11 | 4.406 | 62 | 33 | 45 | 121 |
| Holdout, Tides | 139/139 | 139 | 0 | 72 | 8 | 69 | 87 |

The [screen](README.md#what-we-tested) requires at least 12/15 in every phase of an optimum, a best score of 38 or more, a strict opening gap of at most 1.5, at most three winning assignments, at most ten within one point, and a substitute for every pick within 1.3. Assignments count once at their better opening. A forced pick appears in every assignment within one point. Both price options means a team with a premium recruit and a team without one each come within one point.

The screen narrows the field. It raised forced picks and reduced the number of dates with both price options. In the final cycle, Hannibal had the highest forced rate at 21/123 offers. Leonardo da Vinci (5/128) and Tesla (6/127) competed least often. All 72 competed in the holdout, with 58 appearing in a winning assignment.

Teams spending $6 + $6 + $2 came within one point on 16 dates. Five shops allowed an all-green team with that split, all outside the one-point window. The Sandman can score 12 alone on **Set the snare**. Check whether players see that opportunity before lock-in.

## Reproduce

Run from the repository root with Python 3.13 and Node 24. The first command checks the playable file directly and writes detailed results to a temporary file. The verifier runs the actual dated draft, scores its winning assignment and compares every date’s best, opening maxima, tie count and near-best count to the offline solver. For the first shop of each variant it also compares the entire playable score distribution against exhaustive public `scoreTeam` calls. All 3,138,804 calls across both openings, 12 fixtures and 72 recruits agreed. The last two commands regenerate the calendar separately and compare the files.

```sh
python3 -B outscale/balance/tides.py --version tides-1 --report /tmp/tides-audit.json
node outscale/balance/verify-original.mjs v8 tides-1 /tmp/tides-audit.json
python3 -B outscale/balance/tides.py --version tides-1 --generate /tmp/tides-rebuilt.json
cmp outscale/balance/tides-v1.json /tmp/tides-rebuilt.json
```
