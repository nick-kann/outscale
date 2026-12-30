# Pantheon shared board league

[Handoff](../PANTHEON-HANDOFF.md) · [Rulings](../board/RULES.md) · [Individual and opening-pair data](board-90.csv) · [Validation results](board-90-validation.json) · [Replay cues](effect-fixtures.json)

This league used the original 90-fighter bots at [659b809](https://github.com/nick-kann/outscale/commit/659b8091e25ef042c68d7cf0281216da01e2ed33). Use that revision to reproduce the figures below. The [Raider follow-up](raider.md) compares the same rules with revised bots and a larger Hard sample. The [counterplay trial](counterplay.md) then revisits delayed Palm and advancing ranged armies with the full collection.

## Design decisions

The final series covers **193,536 games** across the screen and separate tests. Keep the printed stats, the seven revised abilities, the five adopted changes and Expert 672. A scripted player losing with a particular plan is a reason to test its decisions first. These are bot matches. They tell us nothing about comprehension, match duration in minutes or whether a human defender will see the right answer.

## Roster and strategy screen

In 144,180 games the tested side won 68,725, drew 7,733 (5.36%) and lost 67,722. Mean length was 13.05 rounds. Every signature fired. In 1,399 of 4,005 opening pairs the two charges never both fired together. That is an important limit on claims about combinations. The CSV includes all 90 cards, all captains and every opening pair.

| Fighter | Deck appearances | Deployed | Charge spent | Points per 100 |
|---|---:|---:|---:|---:|
| Buddha | 32,050 | 22,056 | 18,450 | 59.49 |
| Zeus | 32,040 | 21,231 | 11,787 | 57.33 |
| Odin | 32,000 | 25,636 | 20,910 | 55.17 |
| Blackbeard | 31,810 | 28,276 | 8,314 | 54.70 |
| Invisible Man | 31,894 | 20,695 | 14,859 | 49.90 |
| Jekyll | 32,126 | 23,517 | 13,290 | 46.86 |
| Leonardo | 32,126 | 21,207 | 4,781 | 45.95 |
| Odysseus | 31,856 | 25,961 | 16,181 | 45.74 |

**Palm deserves the first human review.** Of 17,512 warnings present at planning, 17,474 produced at least one hit event. The other 38 include empty target sets and interruptions. Of 71,214 target events, 43,731 (61.4%) were reduced to one before protection by Hold. This does not count warnings lost to a game ending on the cast round. Test whether the defender can still race a runner or reach Buddha without sacrificing the whole formation. Compare a late cast with an immediate one before considering changes.

**Rush scored lowest in the original fast screen.** Each cell is 16,020 games, scored for the row using the forced opening pair against a shuffled ten. The reverse pairing uses a different collection of deals. Warden mirrors drew 2,581 times and took 17.42 rounds on average. Raider mirrors drew 43 times and took 9.17.

| Policy | Raider | Regent | Warden |
|---|---:|---:|---:|
| Raider | 51.00 | 42.40 | 42.36 |
| Regent | 59.20 | 49.09 | 51.11 |
| Warden | 58.95 | 49.68 | 49.34 |

## Ability toggles on different deals

Each row uses 432 deals in both seats, with the same deal played four ways. Disable charges on the tested team only. Each score column represents 864 games. The last column is both minus first minus second plus neither, with one standard error calculated across deal-level seat averages. The count is games with both charges spent when enabled.

| Pair | Both | First | Second | Neither | Joint uses | Interaction ± SE |
|---|---:|---:|---:|---:|---:|---:|
| Buddha + Blackbeard | 63.72 | 61.69 | 48.73 | 47.40 | 192 | +0.69 ± 1.21 |
| Buddha + Zeus | 60.42 | 58.33 | 51.56 | 49.83 | 159 | +0.35 ± 0.67 |
| Zeus + Sun Tzu | 53.12 | 51.10 | 51.97 | 49.71 | 342 | −0.23 ± 1.01 |
| Bigfoot + Jekyll | 45.02 | 46.30 | 44.91 | 46.64 | 14 | +0.46 ± 0.46 |
| Odysseus + Jekyll | 42.07 | 41.61 | 41.78 | 43.63 | 394 | +2.31 ± 2.16 |

Buddha's charge accounts for most of the measured improvement in both leading rows. Bigfoot + Jekyll fell from 85.2 in the small pilot screen to 45.0 on fresh openings. Fourteen joint uses give little information about that interaction. None of these interaction estimates clears even two standard errors. This does not exclude rare combinations or a stronger human plan.

The final screen's extreme pairs also regressed on fresh openings. Repeating the same four-way test on 216 deals per pair gave Alice + Piper 48.26 with both enabled (screen 91.67), Lupin + Buddha 52.43, Nightingale + Zeus 62.50, Pegasus + Piper 47.22 (screen 8.33) and Leonardo + Ra 45.95. Nightingale + Zeus scored 61.81 even with both disabled. The data do not support a skill nerf. The full toggle results are in the validation file under `extremes`.

## Buff opportunities

A separate diagnostic put each low-scoring fighter in a rotating deck slot, excluded opposing mirrors and played 432 deals from both seats in three conditions. Seeds start at 11,000,000. The last condition temporarily increases maximum and starting HP by one in the test process only. That also changes how often the bot recruits that fighter.

| Recruit | Approved | Charge off | Extra heart | HP gain ± SE |
|---|---:|---:|---:|---:|
| Odysseus | 48.50 | 50.29 | 48.44 | −0.06 ± 1.59 |
| Leonardo | 52.89 | 53.07 | 50.06 | −2.84 ± 1.54 |
| Jekyll | 51.10 | 51.39 | 50.81 | −0.29 ± 2.01 |

Keep the HP lines unchanged. Horse is the first decision to audit. Its measured charge gain was −1.79 ± 1.81 points. Compare the passenger’s saved travel against the carrier's lost attack or step, and count wasted slots. Check whether Pulley is worth two stationary orders before trying a version that permits an allied attack. Compare transforming with two safe attacks remaining against immediately running. For rare effects, build deliberate examples of Safe Passage (254 uses in 26,009 deployments) and shield theft (424 in 17,188) before calling either weak.

## Counterplay

All rows show the first side's score. Deck and style names match the runner. For example, sweep starts Buddha and includes Zeus and Sun Tzu. Battery starts Zeus and brings five other ranged basics at range three. Relief starts Buddha without any range-three basic. Breakaway uses only adjacent basics.

| First team | Opponent | Fast score | Games |
|---|---|---:|---:|
| Melee, stage | Range, defense | 20.2 | 504 |
| Melee, stage | Range, fire | 12.7 | 504 |
| Melee, rush | Range, defense | 40.9 | 504 |
| Melee, dash | Range, defense | 42.5 | 360 |
| Melee, dash | Range, fire | 37.8 | 360 |
| Breakaway, dash | Range, fire | 43.3 | 360 |
| Breakaway, dash | Sweep, build | 46.1 | 360 |
| Relief, rush | Sweep, build | 47.6 | 504 |
| Sweep, build | Range, fire | 62.5 | 504 |
| All six Mythics, build | Range, fire | 36.1 | 504 |
| Cheap, rush | Range, defense | 20.6 | 504 |

The prior melee study used a different recruiting script. The staged group here struggles to cross the firing line, even against Warden, who can advance. Skipping fights and trying to cross earlier helps. The two Dash rows for Melee and Breakaway against Fire share deals with each other. Stage and Dash differ in buying and ordering as well as release timing.

On the same shuffled ten, Raider scored 37.5 against Regent and 39.1 against Warden. Regent scored 48.7 against Warden. With their own preset decks those scores were 41.5, 43.7 and 63.7 (504 games per cell). The faster dash alone did not fix rushing. Preserve the crossing rules. The next bot trial should vary runner recruitment and threat recognition independently and measure lost crossing opportunities.

Hard used 18 paired deals per matchup (252 games total). Melee rush scored 34.7 against Range defense. Sweep buildup scored 56.9 against Range defense, while Relief rush scored 38.9 against Sweep buildup and Battery defense scored 44.4 against it. On identical tens, Raider scored 34.7 against Regent, Warden scored 68.1 against Raider and Regent scored 52.8 against Warden. Treat these as directional checks only. They do not establish equal viability.

## Performance and mobile checks

Node 24.22.3, Linux Cloud host, Chromium headless. Each row uses 72 timed Expert decisions after six warmups, fixed 672 budget. Historical positions cycle through the lab fixture. Crowded positions rotate the entire roster through ten occupied cells with charges ready. CPU is process CPU including background threads, so it can exceed elapsed time. Compare builds on this host only. The tournament had finished, though the repository test suite was still running.

| Build and positions | Mean CPU ms | Median elapsed ms | p95 elapsed ms |
|---|---:|---:|---:|
| 1da0047, lab | 133.4 | 64.4 | 152.8 |
| v2, lab | 205.9 | 108.2 | 209.0 |
| v2, crowded | 232.9 | 123.9 | 215.1 |

**Search cost increased.** The matched lab run used about 54% more process CPU. A 48-position Node CPU profile put tactical plan generation and exchange resolution first by self samples. Profile the larger hidden draw pool and new orders separately before changing search. Keep one dedicated search per planning window. Do not silently reduce the mobile budget. At 390 × 844 with Chromium's CPU throttling rate set to 6, the worker reported a median 175.7 ms and p95 236.0 ms across 32 crowded positions after four warmups. That is elapsed worker time under a browser setting, not a calibrated physical phone speed. During simultaneous CPU-heavy tournament work the same p95 reached 2,550.5 ms. Avoid running league simulations during timing comparisons.

Idle renderer sample at 390 × 844, ten identical fighters, four seconds after warmup. DevTools TaskDuration covers renderer main-thread work only. Ashen Strand went from 59.6 to 59.4 FPS and 77.4 to 66.7 task ms/s. Laurel Falls went from 58.5 to 60.0 FPS and 122.8 to 105.4 task ms/s. One short run per condition cannot establish a speedup. Terrain and cached animation sources did not change.

Both arenas passed touch checks at 320 × 568 and 390 × 844 and a 1280 × 900 layout check. These check 49 tile bounds, both deck editors, custom worker recruitment, selecting a wish, visible Palm warning, ten fighters, concealed replay steps, skip and replay. A separate Chromium sweep painted 543 playback beats from 90 mixed positions, with 70 distinct charges fired. The two-seat engine fixtures cover all 90. The standalone duel HTML is about 5.7 MiB with embedded portraits and sprites. Measure launch time, sustained frame pacing, heat and battery on hardware with the integrated animation sheets before setting a device target.

## How to reproduce

Use Node 22 or later. Run the first command from the repository root. The browser checks use Python Playwright and Chromium. Keep other heavy jobs off the machine while timing.

```sh
node outscale/pantheon/board/build.mjs
cd outscale/pantheon/board
for i in 0 1 2 3; do
  node ../playtests/league.cjs screen "$i" 18 > "dist/screen$i.json" &
done
wait
sh ../playtests/validate-league.sh
node ../playtests/league.cjs probe odysseus,leonardo,jekyll 432 > dist/probe.json
node ../playtests/report.cjs matches pairs dash hard extremes probe
node ../playtests/effect-fixtures.cjs
node ../playtests/league.cjs replay 7000061
node tests/performance.cjs
python3 tests/collection.py
python3 tests/playback.py
python3 tests/ambient.py
```

For a local before/after comparison, pass the original board directory from commit `1da0047` to `tests/performance.cjs`. Copy its generated practice page to `dist/original.html` in the updated build and pass `original.html` to `tests/ambient.py`.

Use [league.cjs](league.cjs) for exact ten-card deck IDs in captain-first order. The replay command writes an authoritative seeded match with plans, cast IDs, hits, moves and crossings in dist. The [two-round fixture](effect-fixtures.cjs) shows both seats during a Palm warning, concealed arrival, secret step and impact. Use its viewer projection for effects.

### Method and limits

- The final screen uses `pantheon-board-90-v2`, 4,005 pairs × 18 deals × 2 seats = 144,180 matches. Sort by the order in fighter-results, enumerate pairs with the first index less than the second, and use seeds 1,000,000 + 1,000 × zero-based pair index + 0…17. Alternate the two captains and guarantee the other partner in the opening four. Draw the rest without replacement. Both seats may own a fighter. Rotate through all nine ordered policy pairings twice per pair. Swap whole deals, including the opening hand, draw order, personality and decision seed.
- Fast uses the first local joint plan from the playable tactical generator with limit one. This is deterministic conditional on the deal. It does not use reply search. Every plan goes through the production validator and full resolver. Hard uses the normal three sampled rival hands and selective second round. Dash adds 15 to a straight step unless threatened by an immediate finish. Stage adds 14 to Hold through round three and 6 to a forward step thereafter. Fire rewards the first step out and later advances by 4 and attacks by 9. These probes change priorities, never stats or legal actions. They are different from the historical scripts.
- The CSV reports wins, draws, mean rounds, points per 100 (half credit for draws), games fielded and games using the signature. For pairs, both must deploy or both spend a charge respectively. Individual rows count appearances in either deck. Captain rows restrict that to captains. Overall and policy rows use the tested side and have no card filter. A charge can be wasted or interrupted. A card's inclusion score reflects teammates, price, captain selection and the planner. It is not the value of its signature.
- Seat swaps are paired observations. The 36 games per pair represent only 18 shuffles. Even before searching 4,005 pairs the worst-case approximate 95% margin is 23 points for a single opening pair. Use this screen to select follow-ups only. Reused deals and cards make the various comparisons dependent. Validation uses distinct seed families. Fixed matchups start at 8,000,000. Skill toggles start at 9,000,000. The fast and Hard matchup probes deliberately share deals. The worst-case approximate 95% margins are 6.2 points for 252 deals and 23 for 18. No adjustment for selecting extreme results.
- The first 216,270-game development screen is excluded. It exposed a zero-use score for Spartacus. The old local priority measured the distance from his victim to itself. The new test checks his lethal advance from both ends. The planner also now stages closer to contact and saves the Horse for forward pressure. The final screen reuses 18 of those pilot deals per pair. It is not independent validation of the bot edits.
