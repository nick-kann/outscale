# Heavenly Palm and advancing ranged armies

[Shared board](../board/README.md) · [Previous Raider trial](raider.md) · [Runner and exact decks](counterplay.cjs) · [Match results](counterplay-results.json)

**Keep the cards as printed.** Delaying Heavenly Palm is much stronger than casting early. When Buddha waits for a full board, the reliable response is to protect vulnerable fighters and keep trading where possible. Killing him in the warning round was extremely rare. Advancing shooters are the bigger concern for deck variety. Several teams could fight back, but the choice of recruits mattered a great deal.

The trial covers 4,928 Hard games and 14,208 games with a faster planner. All tables below use Hard. **Scores are points per 100 for the side facing the threat.** A win earns one point and a draw earns half. Each deal is played twice, swapping seats. Uncertainty is one standard error across deal averages. Changes compare the same deals. Small changes can easily be noise. See [trial design](#trial-design) for the policies and limitations.

## Heavenly Palm

The bots check whether the army can deal enough damage to finish Buddha, including his Aegis. They consider holding, trading, protecting a runner, delaying recruitment until impact and attacking the caster together. They account for the hit landing before scoring. A fighter at one heart without protection dies even if it holds. That fighter may still be able to take an opponent with it.

### When does the cast matter?

Each row uses the same 64 deals and 128 games per version. The opponent is the earlier Regent playing a shuffled deck led by Buddha. It makes a normal opening, starts prioritizing the captain in round four and waits for three opposing fighters or round ten to cast. The defending player has ten random fighters.

| Defender | Previous | Revised | Paired change ± SE | Palm knockouts before → after |
|---|---:|---:|---:|---:|
| Raider | 40.6 | 40.6 | 0.0 ± 5.2 | 118 → 95 |
| Regent | 36.3 | 37.1 | +0.8 ± 4.6 | 79 → 64 |
| Warden | 37.5 | 42.6 | +5.1 ± 5.0 | 90 → 84 |

Palm dealt 2,318 damage, down from 2,687. It finished 243 fighters, down from 287. This is a clear reduction in the recorded casualties. The games give much weaker evidence of a change in final score. The defenders held with 1,213 of 1,765 fighters present at planning, up from 1,085 of 1,762. They held with the entire army in 88 of 380 warnings, up from 48. **A basic shot at Buddha was available in 76 of the revised warnings. The defenders canceled zero casts and scored zero crossings that round.** The original defenders canceled zero in 380 warnings with 78 shooting opportunities. A knockout puzzle shows what is possible. It overstates what a typical defender can count on.

On the same deals against the revised Raider, saving from round one and casting immediately gave the defender **62.1** points, up 21.5 ± 5.7 compared with waiting. Substituting Hold whenever the Regent chose Palm gave the defender **58.6**, up 18.0 ± 5.1. That policy can waste several turns and still leaves Palm available in search. It only measures the cost of declining the cast this way. Replacing the captain with Zeus and keeping the other nine gave the defender **37.5**, a difference of −3.1 ± 5.6 from delayed Buddha. This test places delayed Buddha in strong company.

### Should everyone Hold?

For all 380 revised warning rounds above, lock the attacking orders and replay that single round with different replies. The original match continues only from the chosen reply. Deaths include other damage that round. Net crossings subtract the attacker's crossings.

| Reply | Defender deaths | Of those, killed by Palm | Enemy deaths | Net crossings |
|---|---:|---:|---:|---:|
| Bot's chosen reply | 381 | 243 | 125 | −10 |
| Everyone holds | 312 | 164 | 0 | −14 |
| Replan without seeing the Palm warning | 812 | 681 | 177 | −10 |
| Redirect available attacks at Buddha | 404 | 264 | 123 | −10 |

Holding with everyone saved another 69 fighters at the cost of 125 enemy knockouts and four more net crossings conceded. Ignoring the warning was disastrous. Focusing Buddha canceled zero casts. It uses the strongest stationary hit each independent fighter can aim at him while preserving linked orders and special deployments. The Hold comparison retains ordinary recruits and forgoes order-based arrivals. These alternatives measure immediate trades. They give no estimate of eventual wins for the three alternative policies.

### Deliberate answers

The first three teams faced Buddha backed by Zeus, Sun Tzu, Blackbeard, Robin, David, Tin, Ra, Werewolf and Odin. The last faced a Buddha lineup with no range-three basics. Each played 48 deals in both seats.

| Defender | Opponent | Score ± SE | Warnings in 96 games |
|---|---|---:|---:|
| Robin ranged Warden | Buddha and Zeus | 65.6 ± 4.1 | 96 |
| Tin mixed Warden | Buddha and Zeus | 53.6 ± 5.2 | 96 |
| Tin assault Raider | Buddha and Zeus | 41.7 ± 5.4 | 96 |
| Werewolf with covering fire | Buddha with close support | 67.2 ± 4.5 | 92 |

The first two teams have no Buddha. Both won points while letting Palm land. On 40 fresh pairs the same two Wardens scored 55.6 and 54.4 against an ordinary revised Regent using the Buddha and Zeus list. The Regent produced just 7 and 19 warnings in 80 games respectively. Forcing the cast remains important for a serious stress test.

**Replay 501001, seat 0.** In round eight Robin shoots from D2 and takes Tin’s last three hearts at C4. Blackbeard shoots Robin, then Palm takes his last heart. Odin and Nemo Hold and each lose one heart. Sun Tzu hits Buddha and Blackbeard, survives Palm and leaves the defender with three fighters. Robin’s side wins in round 19. In the replay where everyone holds the defender still loses two fighters and Tin survives.

## Advancing ranged armies

Once an enemy with basic range three leaves home, Warden and Regent also evaluate the combined volley the Raider already considers. The bots recruit into separate lanes, try to match a shooter’s reach, prioritize a threatened ally for healing or shielding and consider shooting before a fatal volley. The response uses visible positions. The enemy may choose completely different orders.

### An opponent held fixed across versions

Robin commands Blackbeard, Napoleon, Apollo, Sun Tzu, Zeus, the Reaper, Odin, Werewolf and Nemo. The test Warden is biased toward advancing and firing. Each comparison uses 64 deals, 128 games per version. The last column counts games where at least one enemy with range three survived two or more steps beyond home by the end of round six.

| Defender | Previous | Revised | Paired change ± SE | Early advance against revised |
|---|---:|---:|---:|---:|
| Tin assault Raider | 47.3 | 50.0 | +2.7 ± 4.7 | 86% |
| Werewolf escort Raider | 41.4 | 40.6 | −0.8 ± 5.4 | 77% |
| Tortoise melee Raider | 26.6 | 27.3 | +0.8 ± 4.2 | 83% |
| Preset Warden | 32.8 | 37.5 | +4.7 ± 5.1 | 92% |
| Tin mixed Warden | 49.6 | 54.7 | +5.1 ± 6.0 | 88% |
| Tin shield Regent | 13.3 | 15.6 | +2.3 ± 3.9 | 95% |

The style of attack changed more clearly than the outcome. On the first 48 pairs, an ordinary Warden with the same cards advanced this far in 70% of games against Tin assault and 67% against Tin mixed. The defenders scored 58.9 and 52.1, compared with 54.2 and 53.6 against the advancing script on those same deals. Other viable answers to the script included using Robin's own ten as Raider (65.1 ± 4.7) and building around Buddha and Zeus (59.9 ± 4.6).

### What if Robin plays the actual Raider?

The revised Raider used Robin’s ten without any script. It pushed a range-three fighter forward in 98–100% of games across these matchups. It was a tougher opponent than the weighted Warden for several decks. The two experiments used different deals.

| Defender | Paired deals | Score ± SE |
|---|---:|---:|
| Tin assault Raider | 40 | 35.6 ± 5.9 |
| Tin mixed Warden | 40 | 47.5 ± 5.4 |
| Zeus ranged Warden | 48 | 46.9 ± 4.6 |
| Buddha and Zeus Raider | 48 | 43.8 ± 5.3 |
| Buddha and Zeus Regent | 48 | 39.6 ± 4.9 |
| Tin mixed Raider, first test | 48 | 52.1 ± 4.5 |
| Tin mixed Raider, fresh deals | 96 | 47.4 ± 3.2 |
| Werewolf with adjacent basics, same fresh deals | 96 | 28.1 ± 3.1 |

**Try Tin, Zeus, Leonidas, Apollo, David, Nemo, Ra, Robin, Blackbeard and Werewolf.** This mixed Raider scored **49.0 ± 2.6** across 144 pairs against advancing Robin. The previous Raider using those same ten scored 47.1 in the 96-pair repeat, a paired gain of only 0.3 ± 4.3 for the revision. The deck is a credible answer under either policy. Its four range-three fighters matter when judging how broadly available that answer is.

This same Tin Raider also scored **65.1 ± 3.1** facing the delayed Buddha and Zeus lineup on the fresh deals. Of 192 warnings, it could make a basic attack on Buddha in 74, canceled just two and crossed during none. Replaying those warnings with everyone holding would have saved only three extra fighters and given up 72 enemy knockouts. Across all revised Hard trials there were **two cancellations in 1,106 warnings**. Both came from a single deal played in both seats. The usual defense was surviving and winning later.

**Replay 801015, either seat.** On round seven the seat 0 defender has Robin at D5 and David at E7 against a wounded Buddha at G5. Each spends a charge to deal three damage. Buddha falls before his planned step and the Palm never lands. The same two charges work in the reverse game. Tin’s team wins both times.

**Replay 702000, seat 0.** On round five Robin on D3 and Blackbeard on A6 combine to remove the enemy Robin on D6. Both Robins fall. Zeus later shoots Napoleon twice, and Werewolf runs along the first file to G1 in round 17 while Zeus shoots Blackbeard. The score comes from a runner after several trades.

### Melee follow-up

**Keep the existing Raider.** A separate check of 432 Hard games found no consistent improvement against advancing Robin. Both melee teams had adjacent basic attacks only. The Werewolf team includes Buddha. The second team used Minotaur, Tin, Invisible Man, Shere Khan, Mulan, Werewolf, Leonidas, Hercules, Tortoise and Aladdin. It could use charges to close distance or strike beyond basic range.

| Melee Raider vs Robin | Current | Close on shooters | Avoid unanswered fire |
|---|---:|---:|---:|
| Werewolf vs advancing Raider | 24.0 | 24.0 | 19.8 |
| Minotaur vs advancing Raider | 6.3 | 4.2 | 16.7 |
| Werewolf vs Warden | 37.5 | 52.1 | 47.9 |
| Minotaur vs Warden | 12.5 | 27.1 | 10.4 |

Robin’s Raider advanced in every game. The second adjustment reduced early ranged attack events from 175 to 137 against Minotaur, but the team still lost heavily. The Warden results come from just 12 pairs per cell. Neither change justified tuning the game around this opponent. The mixed Tin result above is a useful comparison for players.

**Try deal 901000, seat 0.** In round six Robin and Napoleon leave Musashi at one heart. Bigfoot finishes Robin in round seven, but Bigfoot, Musashi and Werewolf all fall that round. Nemo and Sun Tzu cross together in round 14. Try protecting the approach or threatening the other side before committing to the trade.

<details>
<summary>Trial setup and replay</summary>

Start at [9d87fba](https://github.com/nick-kann/outscale/commit/9d87fba3f2072b762c135e37cfcd75c3c16542a3). Use the runner's `run` function with `lookahead`, start 901000, variant `new` and 24 pairs for `column/rush/range/liveRush`. Use the first 12 pairs for `column/rush/range/ward`, loading the same 9d87fba bot and planner as the frozen Warden in `dist/pre-counter`. Repeat with the Minotaur list in place of `column`. The Raider mirror uses the bot under test on both sides. The scores are exploratory and reuse deals across columns.

Both trials gave the Raider eight extra points in `orderWeight` for each advanced range-three enemy adjacent to a proposed melee destination. The first also added five times the fighter's basic attack in `positionScore` when a melee flanker ended adjacent to an advanced shooter. The second replaced that bonus with a penalty of five times potential incoming basic damage capped at remaining hearts, for melee flankers without a target before the penultimate file. No production weights changed.

After the [standard setup](#reproduce), replay the original match from the board directory.

```sh
node ../playtests/counterplay.cjs lookahead 901000 1 new column/rush/range/liveRush 0
```

</details>

### What to test with players

- Give one player the mixed Tin lineup and let the other choose delayed Buddha or the advancing Robin deck. Swap sides and ask which pieces they felt forced to recruit. Try removing the longest-range covering fire in a second set. The adjacent Werewolf deck includes Buddha but still struggles badly here.
- Check whether a player recognizes a safe arrival on impact, a fatal Hold at one heart and a protected crossing. In particular, see whether the warning feels like an interesting decision when the caster is out of reach. Distinguish frustration with a lost turn from a lack of ways to win the match.
- Use player feedback to decide whether to revisit this matchup. The games do not establish a human win rate or prove that any one recruit is required.

## Trial design

The [runner](counterplay.cjs) contains every list, opening policy and seed interval. Results use `defending deck/personality/attacking deck/policy`. The first fighter is captain. `cover` is the mixed Tin team above, `assault` is Tin with Buddha, Zeus and Sun Tzu, `sweep` is the Buddha and Zeus team, `range` is Robin's lineup with six range-three fighters, `battery` is led by Zeus, and `column` is the adjacent Werewolf lineup. The original three in-game decks are unchanged.

- Deck order, draw, planner seeds and opening hand travel with the player on seat reversal. Random lists sample distinct cards within a deck from the 88 other fighters. Replacing Buddha with Zeus preserves the other nine cards and the defender's ten. Both planners see their own hand and deck plus public information. Every round goes through the game validator and resolver.
- In the main comparison only the defender changes. Attackers use the pre-trial bot at [3c408ed](https://github.com/nick-kann/outscale/commit/3c408edccbf6aab96954bb52224213a08630db2f) except `liveRush` and `liveBuild`, which use the revised in-game policies on both versions of the comparison. All use the same rules.
- `late` allows the usual early recruitment, then banks or prioritizes the captain from round four when feasible. Buddha casts at the first opportunity with three enemies or from round ten onward. `early` prioritizes him from round one and casts as soon as possible. `pass` replaces selected casts with Hold. These are scripted legal decisions. Search itself still evaluates ordinary replies.
- `fire` raises the earlier Warden’s advance weight from 0.84 to 1.7, adds four to a forward step from home or from round four, and nine to orders with hits. `ward` leaves it unchanged. An early advance only requires one surviving shooter that far forward in any of the first six rounds. It does not measure a coordinated formation. The `shots` count includes separate attack events from multi-target orders.
- Hard uses the playable lookahead search. The fast screen takes the first locally ranked option without search on 192 pairs per row. Easy samples among up to three. The fast screen gave the Robin Warden just 46.6 against the delayed Buddha and Zeus deck where Hard scored 65.6. Use the fast results to find follow-ups only.
- The main and captain rows start at 501000, fast at 603000, ordinary rivals at 701000 and 702000, and the extra confirmation at 801000. Related rows reuse deals. Each digit of `pairs` is twice the sum of the two game scores, so multiplying a digit by 25 gives points per 100 for that deal. The arrays `points` and `gain` give the estimate and its standard error. Multiple exploratory comparisons and chosen follow-ups limit any claims of statistical significance.

## Checks and performance

The [four Palm puzzles](../board/tests/puzzles.cjs) exercise waiting to cross, a protected crossing, a two-shot knockout to save a crossing and a final shot at one heart. Across both seats, three personalities and four seeds, Normal, Hard and Expert 672 each went from 18/96 to 96/96. Easy went from 0/96 to 42/96. On the other twelve positions, including a crossing under advancing fire, Normal through Expert each retained 288/288. The fixtures check every legal initial order of the lone rival, with a passive second round in the two-step cases.

The worker and direct planner agreed on 16 positions per layout across four difficulties at 390 × 844 on Laurel Falls and 1280 × 900 on Ashen Strand. Both layouts chose identical moves. The deck editor, duel and replay checks also passed at 320, 390 and 1280 pixels on both arenas. No device-specific gameplay or search budget changes.

On Node 24.22.3 the Expert 672 lab averaged 155.2 ms of process CPU per decision before and 170.1 ms after, about 10% higher. Crowded positions averaged 189.5 ms after. Each run measured 72 decisions after six warmups with the repository tests still running. In Chromium at 6× slowdown on the 390-pixel layout, 32 crowded worker decisions after four warmups took 151.2 ms median and 270.2 ms at p95. The [previous run](raider.md#checks-and-performance) measured 142.7 and 258.5 ms. Treat the increase as a profiling lead. The host timings fluctuate and cannot measure sustained speed, heat or battery use on a physical phone.

## Reproduce

From a checkout containing the earlier bot revision and this trial, run the following from the repository root. The report verifies row identities, counts and scores before writing results. The three trace commands print the starting boards, marks, both sets of orders and resolved events.

```sh
node outscale/pantheon/board/build.mjs
cd outscale/pantheon/board
mkdir -p dist/pre-counter
baseline=3c408edccbf6aab96954bb52224213a08630db2f
for file in engine abilities exchange bot planners tiers
do
  git show "$baseline:outscale/pantheon/board/$file.js" > "dist/pre-counter/$file.js"
done
trial=../playtests/counterplay.cjs
node "$trial" suite >dist/counterplay.jsonl
node "$trial" report <dist/counterplay.jsonl >dist/counterplay-results.json
cmp dist/counterplay-results.json ../playtests/counterplay-results.json
node "$trial" lookahead 501001 1 new range/defense/sweep/late 0
node "$trial" lookahead 702000 1 new cover/rush/range/liveRush 0
node "$trial" lookahead 801015 1 new cover/rush/sweep/late 0
node tests/puzzles.cjs --before
node tests/puzzles.cjs
git show "$baseline:outscale/pantheon/board/core.cjs" | sed "s|require('./roster.cjs')|require('../../roster.cjs')|" > dist/pre-counter/core.cjs
node tests/performance.cjs dist/pre-counter
python3 tests/raider.py
python3 tests/collection.py
```
