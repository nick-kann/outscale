# Outscale — Gauntlet

**Next version** · [Five-fight preview handoff](gauntlet-v3.md#handoff) and [build checklist](gauntlet-v3.md#build-checklist). This page records the playable three-boss rules and the original experiments behind them.

[Gauntlet v2](../gauntlet.html?v=2) remains playable through its versioned link. The [rules and solver](../src/gauntlet/gauntlet.js) use the v16 roster. The [UI](../src/gauntlet/gauntlet-ui.js) handles pack opening, saved runs and fight playback. The [calendar audit](../scripts/audit-gauntlet.mjs) checks daily solutions. The experiment ideas below remain available for tuning.

## V2 daily selection

V2 keeps the v1 candidate seeds and fight rules. Each candidate needs two or more first picks that can sweep and a random sweep probability of at most 10%. Each available recruit and each legal pair is equally likely at its decision. This accounts for the forced finale when both starters are exhausted. The [difficulty audit](../scripts/gauntlet-difficulty.mjs) checks those probabilities independently. Use `?v=1` to reopen a v1 save or challenge.

## V1 rules

Four packs draw from price bands $2–4, $3–5, $4–6 and $6–7. Each hero has a fixed passive, including special rules for standard Batman, Hulk, Captain America and Wolverine. Other characters share six abilities based on their strongest rating, with ties resolved in stat order. Most grant three raw points when paired with a complementary partner. Heroes have two uses except Wolverine, who has three.

Each fight tests three stats. Apply stat passives, then the boss modifier. Sum the three combined stats, count the weakest twice more and add point bonuses. Targets are 24, 30 and 37. Score 12 plus half the difference from target rounded down, clamped to 0–15. Wins take priority over total score. The v1 generator keeps days with at least two winning first picks and at most 32% sweeps across legal runs.

The Pages build saves the accepted attempt for each day. Local generation screens the same seeds. Keep the version, roster, pack order, boss rotation and passive rules pinned for historical links.

## Player promise

See three bosses coming. Pick one hero from each pack, fight in pairs and live with your choices. A good run rewards knowing the characters and planning when to use them. The conversation afterward should be about a decision like “Did you take the safer pick against Magneto or gamble on finding a counter to Ultron later?”

Aim for a two-to-four-minute solo run that friends can compare asynchronously. Everyone receives the same ordered bosses, rules, cards and pack order for the New York day. Give each player one scored attempt with resume support. Gauntlet has its own rules, saves and results. Team Draft stays playable independently.

## Agreed run structure

| Moment | What the player sees and does |
| --- | --- |
| Preview | See all three bosses in order, their important stats and signature rules. Future packs stay hidden. |
| Packs 1 and 2 | Open one three-card pack at a time. Choose one permanent recruit from each. Passing on a card closes that opportunity. |
| Fight 1 | Field the starting duo. Resolve one fight, reveal both fighters’ ratings and show the outcome. |
| Pack 3 and fight 2 | Recruit one of three. Choose two available heroes from the roster of three. Resolve the fight. |
| Pack 4 and finale | Recruit one of three. Choose two available heroes from the roster of four. Resolve the final fight. |
| Results | Show victories first, total points second, each fight’s outcome, and a spoiler-free share action. Put the best possible run and alternate choices behind a disclosure. |

- No money. Recruitment slots are scarce. Start with twelve distinct cards across four packs. Keep every recruit on the roster, including benched or exhausted heroes.
- Allow changes to the selected duo until the fight is committed. Confirm a recruit before closing its pack. Resolve every fight even after a loss. No rerolls, early elimination, random critical hits or persistent damage.
- Show identities, incarnations and relevant traits before recruitment. Reveal numerical ratings only after a hero participates in a completed fight. Remember those ratings for the rest of the run. A benched recruit stays hidden. Avoid previews that leak exact scores or the best duo.
- Both fighters contribute equally to one combined score. No lead, discounted backup, individual job assignment or separate sub-objectives inside a fight.
- Keep the three encounters progressively harder. Stronger packs can offset stronger bosses, so check actual win rates by position.

## Victory and difficulty

Rank runs by **bosses defeated**, then **total points**. A three-win run beats a higher-scoring two-win run. Among runs with the same win count, reward a decisive victory or a close loss. Equal records and scores tie.

- **All green** means three victories. Require at least one legal all-green run every day, including fallback days.
- **Daily best** means the highest total among three-win runs. Credit all tied paths. Label the comparison clearly if a two-win run earns more points. Show wins and points separately rather than a percentage that could exceed 100%.
- **Maximum possible points** means reaching the scoring ceiling in all three fights. This has no daily guarantee. Use explicit labels to avoid ambiguity around “perfect.”

Proposed playtest target for returning players on their first scored attempt each day is **10–20% all green**, centered around 15%. This is a design hypothesis. The player wants a sweep to feel rarer than 25–40%. Measure first-time and experienced players separately, and track abandoned starts alongside completed runs.

One possible difficulty curve is 80% winning the opener, 55% of those winners winning fight two, and 35% of players entering the finale undefeated winning it. Those conditional rates yield 15.4% sweeps. Track per-fight wins across all players as well. Never adjust difficulty based on a particular player's performance. Aim for close losses and worthwhile recoveries even after missing a sweep.

## Combat experiments

Use the six existing ratings and the versioned roster. Each boss tests three stats. For each tested stat add both fighters’ raw ratings. Compare the following formulas on identical runs.

| Variant | Raw score for three combined stats A, B, C |
| --- | --- |
| Equal stacking | `A + B + C` |
| Capped stacking | `min(A, cap) + min(B, cap) + min(C, cap)` |
| Weakest counts twice | `A + B + C + min(A, B, C)` |
| Weakest counts three times, first candidate | `A + B + C + 2 × min(A, B, C)` |

Count the minimum once per bonus even when multiple stats tie. Example using v16 Power, Defense and Tech against a hypothetical Ultron before any boss modifier. Hulk and Thor combine to 14, 11, 2 and score 31 with the last formula. Hulk and Batman combine to 8, 8, 7 and score 37. Batman covers Hulk’s vulnerable stat. Test whether generalists become too dominant.

These values are internal. Keep the existing 15 per fight and 45 overall ceilings for the first experiment. Calibrate a transparent conversion and victory thresholds per difficulty tier. Use the displayed score for win checks and tie comparisons. See the v1 rules above for the initial calibration. Avoid normalizing each fight to its best available duo, which could erase meaningful recruitment differences.

### Stamina and pack experiments

- First candidate is two fights per character. Each appearance costs one use, including losses. Benching costs nothing. Show remaining uses before committing. Compare unlimited use and a consecutive-fight penalty. If a pair fights twice together, both are exhausted and the last two recruits must fight the finale. Test whether this makes the last decision obvious or frustrating.
- Try increasing internal price bands of $2–3, $3–4, $4–5 and $6–7. Compare mixed bands and packs of similarly priced recruits. Hide prices. Check whether opening picks remain useful in the finale.
- Audit the forced opening duo carefully. Screen out days where a reasonable first pick routinely fails because the player could not see the second pack. Test a preview of the second pack only if the problem persists.

## Boss personality is a core requirement

Use a stat-only baseline to measure the effect of adding signature mechanics. A finished boss should change which duo or recruit makes sense. Start with one short visible rule per boss. Combine universal hero passives with boss-specific effects. Keep the individual traits consistent with the specific incarnation.

Illustrative first run, subject to balance and character review:

| Boss | Stats to test | Candidate rule | Decision to watch |
| --- | --- | --- | --- |
| Kingpin | Power, Defense, Tactics | His enforcers reduce the duo’s Defense unless a Strategist anticipates the ambush. | Can raw durability and planning both win? |
| Magneto | Speed, Utility, Tactics | Metal-dependent fighters lose effectiveness against his magnetic field. | Is a strong metal user still worth picking for the finale? |
| Ultron | Power, Defense, Tech | Armor reduces the duo’s Power. Sufficient combined Tech disables it. | Can two moderately technical heroes compete with one specialist? |

Other ideas include Taskmaster copying martial artists, Darkseid targeting the less durable fighter, or Doomsday adapting to a previous fight. Use these as design prompts. Pick effects with understandable counterplay and multiple answers. Prefer one visible interaction over a list of exceptions. Show triggered effects in the recap. Track how often the rule changes a decision and whether a counter becomes compulsory.

## Evidence so far

Earlier exploratory simulations used the 265-card v16 roster. The scripts ran in the session and were not checked in. Reproduce the experiments before relying on them for release decisions.

- In 10,000 random three-stat matchups with same-price recruit packs, changing the teammate produced a completely different set of best recruits 0% of the time under addition and about 12.1% when the weakest stat counted three times. The latter tied for best on about 12.6% of individual choices. This tests pair dependence only.
- In 3,000 synthetic runs with escalating packs, full rating knowledge, unlimited usage and no signature rules, immediate optimization averaged 98.6% of the best raw score and planning averaged 99.6%. The planning strategy sampled plausible future packs. Both used optimal duos. Random recruitment averaged 86.6% and highest-Power recruitment 85.6%. The small planning advantage motivates stamina testing.
- These experiments used raw scores and randomly chosen stat combinations. They did not measure real player skill, fun, sweep rates, hidden-rating decisions or the proposed victories-first ranking.

## Experiment plan

1. Build a standalone simulator following the [balance workflow](balance/workflow.md). Freeze seeds and compare the same scenarios. Exhaustively enumerate recruit and duo choices. Four packs give 81 recruitment paths. With unlimited use there are 1,458 complete runs. With two uses there are 567 before other restrictions. Verify optimized results against exhaustive scoring.
2. Compare scoring, stamina and pack variants on the base game. Track ties, forced choices, recruit longevity, how often the third recruit fights, and how often both starters get benched for the finale. Test on a year of generated days and an independent holdout.
3. Separate knowledge from planning. Compare imperfect versus accurate estimates of hidden ratings, crossed with immediate versus forward-looking decisions. Add random, highest-Power and full-information optimal baselines. Give simulated players only their legally visible packs and update estimates after fights. Keep the perfect-information solver as a ceiling. Log victories, sweep rates, total points and the cost of hidden future information.
4. Add boss mechanics and repeat. Record near-best and must-pick rates within the same victory count, with appearance counts by pack, boss and tier. Check for repeated dominant heroes, mandatory traits, dead recruits and unavoidable losses after plausible choices. Measure the number of viable early decisions, not just a single winning path.
5. Playtest identical days with powerscalers and casual comic fans. Ask why they passed on a card, whether the loss made sense and whether they would play tomorrow. Look for different defensible choices. Tune the sweep target with first-attempt data. Solver win rates are insufficient to estimate human difficulty.

## Implementation handoff

- Give Gauntlet its own versioned daily data, save namespace and challenge identity. Pin the roster version, boss rules, thresholds, pack order and stamina rules. Preserve previous days and the existing Team Draft generator, saves, all-green guarantee and challenge links.
- Reuse the New York day key, portraits, bitmap sprites and [Motion Comic playback](roadmap.md#motion-comic-playback). Keep fights short and skippable. Respect reduced motion. Follow the [UI preview workflow](ui.md#previewing) at desktop and phone widths.
- Precompute screened days and verify the fallback reproduces the same run. Save every committed pick and fight before playback so refreshing resumes cleanly. Check resume, rollover, duplicate actions, result ties and historical links. One attempt on static hosting is a browser-level convention.
- Keep copied results spoiler-free. Include the day, mode, three outcome squares, wins and total score. Reserve picks, boss details and alternate paths for after completion.
- Run `npm run check` and `npm test` for code changes. Record reproducible measurements in [balance history](balance/history.md) and update the roadmap.
