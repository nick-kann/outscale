# Can the Raider compete?

[Shared board](../board/README.md) · [Original league](board-90.md) · [Match data](raider-results.json) · [Runner and decks](raider.cjs)

Use [3c408ed](https://github.com/nick-kann/outscale/commit/3c408edccbf6aab96954bb52224213a08630db2f) to reproduce the revised Raider below. The [next trial](counterplay.md) tests the response to Heavenly Palm and to advancing shooters, including the playable Raider with Robin’s deck.

**On Hard, rushing was already close to even with equal random decks.** The old results near 40 came mainly from the fast screen. This follow-up covers 4,672 Hard games and 18,432 games with that faster script. The larger Hard test puts the original Raider at 47.1 against buildup and 49.7 against defense. The strongest evidence of a bot mistake is the ranged mirror. With the same ten archers and support cards available, the Raider scored only 11.5 against the Warden. The revised bot scored 56.0.

The dedicated ranged deck still punishes the standard Mulan deck. A player who wants to rush Robin Hood should bring durable runners and a way to take out his shooters. Keep all character numbers, abilities, decks, rules and difficulty budgets. Nothing here establishes how often people will spot the same defenses.

## Hard results

Each row uses the same 96 deals per version in both seats, or 192 games per score. SE means standard error. Higher is better for the Raider. A win scores one and a draw scores half. The last column measures whether any Raider fighter survived within two steps of the goal or crossed by the end of round seven. This measures early pressure independently of the final score.

| Raider and opponent | Original | Revised ± 1 SE | Early pressure, old → new |
|---|---:|---:|---:|
| Same random ten vs Regent | 47.1 | 49.7 ± 3.7 | 94% → 80% |
| Same random ten vs Warden | 49.7 | 53.4 ± 4.0 | 89% → 60% |
| Preset vs Regent preset | 44.8 | 49.7 ± 3.6 | 94% → 74% |
| Preset vs Warden preset | 41.4 | 50.3 ± 3.3 | 91% → 64% |
| Preset vs Robin's ranged Warden | 10.2 | 13.5 ± 2.5 | 87% → 63% |
| Tortoise melee vs ranged Warden | 34.1 | 28.4 ± 3.1 | 94% → 85% |
| Werewolf with covering fire vs ranged Warden | 31.0 | 42.2 ± 3.3 | 88% → 63% |
| Same Robin ranged ten vs Warden | 11.5 | 56.0 ± 3.6 | 63% → 24% |

The small changes in the first few rows could be sampling noise. The ranged mirror changed substantially, at a cost to pace. The new Raider's mean number of attack events through round seven almost doubled from 2.29 to 4.43 in that matchup. Games averaged 18.0 rounds, up from 16.6. It won 93, drew 29 and lost 70. That result shows better decisions with ranged support. It gives little evidence for a pure footrace.

## Can the ranged army be beaten?

For the following tests, Robin’s ranged Warden always brings Robin Hood, Blackbeard, Napoleon, Apollo, Sun Tzu, Zeus, the Reaper, Odin, Werewolf and Captain Nemo. The first card in each list is the captain. All are test configurations, accessible through Edit deck.

- **Switching commander alone had little effect.** Using the Mulan preset against this opponent, Regent scored 19.8 and Warden 14.1 on the first 48 paired deals. Even the buildup and defense bots struggled to use these ten cards against concentrated ranged fire.
- **Try Tin with two shooters.** Tin, Aladdin, Invisible Man, Hercules, Werewolf, Bigfoot, Tortoise, Buddha, Sun Tzu and Zeus scored 49.0 ± 4.6 on 48 paired deals. That compares with 44.8 for the original Raider. It threatened a finish by round seven in 61% of games. The plan is to buy time for runners with covering fire and Palm. This test cannot separate their individual contributions.
- **Try Werewolf with adjacent basics only.** Werewolf, Tin, Tortoise, Invisible Man, Hannibal, Beowulf, Bigfoot, Hercules, Buddha and Musashi scored 45.3 ± 4.6, down from 48.4. It threatened a finish by round seven in 79% of games. This lineup still has abilities that reach past adjacent tiles. The Tortoise deck without Buddha struggled.

**Fresh draws.** On 48 more paired deals starting at 105000 the revised Raider scored 56.8 with Tin, 49.0 with Werewolf's adjacent team and 34.9 with the Tortoise team. Original Tortoise scored 31.8 on those same draws. Across both batches, Tin scored **52.9** with early pressure in 58% of games. Werewolf scored **47.1** with pressure in 82%. Tortoise scored **30.6** compared with the original 33.3. The direction of the Tortoise change flipped between batches. The stronger conclusion is that this team struggles with the matchup under both policies.

### Facing the original opponent

On 40 additional deals per row, both Raider versions faced the opponent from 659b809. The revised Raider still pushed ahead of Regent and Warden early with the same random cards. In the ranged mirror both bots tended to trade shots first. The Mulan preset still struggled.

| Hard matchup | Original | Revised | Paired gain ± 1 SE | Early pressure, revised Raider vs rival |
|---|---:|---:|---:|---:|
| Same random ten vs Regent | 47.5 | 65.6 | +18.1 ± 9.0 | 78% vs 53% |
| Same random ten vs Warden | 36.3 | 58.1 | +21.9 ± 8.3 | 60% vs 43% |
| Mulan vs ranged Warden | 10.0 | 18.8 | +8.8 ± 6.1 | 66% vs 16% |
| Robin mirror | 20.0 | 62.5 | +42.5 ± 6.8 | 18% vs 19% |

These differ from the larger comparison in both deals and opponent version. Avoid attributing the entire difference to adaptation.

### Fast screen

The first locally ranked plan played 256 paired deals per version per matchup. It uses no search. Easy samples up to three plans and can play differently. Results moved from 43.2 to 64.6 against buildup and 39.5 to 65.3 against defense with the same random ten. Those gains overstate the change in the playable Hard matchup.

The advancing ranged script adds weight to shooting and moving forward. Against it the Werewolf escort team went from 29.7 to 45.1, but Tortoise melee fell from 38.3 to 29.5 and the Tin team fell from 53.7 to 45.1. A separate trial with an extra forward bonus and more spread-out melee recruitment improved the fast Tortoise score against this script to 35.5. It also drove the adjacent Werewolf team's Hard score against the ranged Warden from 45.3 to 37.5. I left that variation out. Use the fast script to find difficult positions for review.

## What changed

- **Choose the lane by reach.** Recruit a shooter to challenge an enemy in the same file when its weapon can reach as far. Send short-range fighters into gaps, with more weight on the outside lanes after seeing range-three deployments. Preserve emergency blocks.
- **Count the whole volley.** The old bot rewarded running past each enemy whose individual basic attack it could survive. The new estimate adds clear basic shots before a step, including attack bonuses, sleep, intervening fighters, cover, Aegis and Tin's plate. It discounts a finish under lethal fire. Actual simultaneous orders still decide the outcome. One shooter can threaten several squares but can only choose one order.
- **Keep a second way through.** A goal step used to crowd every other option out of the shortlist. When the target can be contested or a volley could kill the runner, the search can also consider shooting. An uncontested crossing keeps first priority. The Raider still gives forward movement the highest weight of the three personalities and saves the least energy.
- **Let opponents respond.** Regent and Warden keep their own evaluation and recruitment preferences. Their search also samples possible Raider orders. The main comparison runs both players on each version. The separate frozen-opponent check below isolates the change in the player making the rush.

## Two games to inspect

On Hard, deal 70003, seat 0, the Mulan preset faces Robin's ranged defense. In the old game both Werewolves try to reach E7 from D7 and F7 for two rounds in a row. The two claims collide. In the revised game Athena arrives on A7 in round 10 and runs down the outside. Wukong attacks Nemo from C6 on round 15. Athena reaches G7 on round 16. Both commanders chose their own orders again, so this is an illustration of an available line.

With the Werewolf escort deck, deal 70009, seat 0, the original Raider loses to Nemo on round 14. In the revised game Blackbeard shoots the approaching Werewolf twice while Tin advances from A1. Tin crosses on round 16 with Blackbeard still firing. Inspect both losses as well as both wins when reviewing how much time an attack buys.

## Trial design

The board, 90 fighters, rule version, ten-card lists and preset captains are fixed. The first ID of every test list is the captain. In the same-deck tests the players use the same IDs and captain with independent shuffles. Decks, hands, draws and planner seeds move with the player on the return leg. The bot receives a public position, its own hand and its own deck composition. The full validator and resolver play every round. No opponent sees pending orders, the actual rival hand or future draws.

Use deal averages for uncertainty. The two seats have correlated outcomes. The data give the mean and standard error as fractions in `score`. When a command runs both versions together, `gain` reports the mean paired change and its standard error. Main Hard results use separately recorded runs over matching deals. The JSON combines rows with matching method, matchup, start and sample size. The table shows uncertainty on each revised estimate. Comparisons share deals and many related tests were explored. Use the smaller comparisons to suggest further trials.

The runner records wins, draws, mean final round, field size after round three, early pressure, net movement toward the goal including displacements and recorded attack events through round seven. A multi-target order can create several events. In the frozen-opponent trials `rivalPressure` uses the same round-seven cutoff for the opponent. `battery` here means the **Robin mirror**. The prior league's Zeus-captained Battery is a different list.

## Checks and performance

All 11 tactical positions passed from both seats on Hard and Expert, 264 checks each. The phone and desktop worker checks gave the same legal Raider moves across both arenas and all four levels with the standard and all-melee decks. The roster editor and duel passed at widths 320, 390 and 1280. Expert remains at 672 simulations. Gameplay and visuals still use the same sources on all devices.

The Node 24.22.3 lab measured mean process CPU of 187.6 ms before and 170.2 ms after the change on the historical fixtures. The revised bot averaged 175.2 ms on crowded positions. Each run timed 72 decisions after six warmups. The tournament had finished and the repository suite was still running. In throttled Chromium at 390 × 844 with 6× slowdown, the crowded worker median was 142.7 ms and p95 was 258.5 ms across 32 decisions after four warmups. The [previous run](board-90.md#performance-and-mobile-checks) measured 175.7 and 236.0 ms. The tail was slower this time. A single host run cannot establish a speedup or measure physical phone heat, battery or sustained performance.

## Reproduce

From the repository root, build once. Run the other commands from the board directory. The baseline is the first full-roster build on main. Its six source files are read from Git into the ignored build directory. Use a checkout containing that commit.

```sh
node outscale/pantheon/board/build.mjs
cd outscale/pantheon/board
mkdir -p dist/v2
for file in engine abilities exchange bot planners tiers
do
  git show "659b8091e25ef042c68d7cf0281216da01e2ed33:outscale/pantheon/board/$file.js" > "dist/v2/$file.js"
done
trial=../playtests/raider.cjs
main=build,defense,regent,warden,range,melee,battery,escort
node "$trial" lookahead 96 70000 old "$main"
node "$trial" lookahead 96 70000 current "$main"
node "$trial" lookahead 48 70000 old,current column,assault
node "$trial" lookahead 48 70000 current stage,defend
node "$trial" lookahead 40 88000 old,fixed build,defense,range,battery
node "$trial" lookahead 48 105000 current melee,column,assault
node "$trial" lookahead 48 105000 old melee
node "$trial" fast 256 20000 old,current build,defense,regent,warden,range,melee,battery,advance,breakaway,escort,escortFire,column,columnFire,assault,assaultFire,palm,mixed,guard
# Append the tested seat to trace one game. Select old or current.
node "$trial" lookahead 1 70003 current range 0
node "$trial" lookahead 1 70009 current escort 0
# Optional worker and CPU checks. Finish the games before timing.
git show 659b809:outscale/pantheon/board/core.cjs | sed "s|require('./roster.cjs')|require('../../roster.cjs')|" > dist/v2/core.cjs
node tests/performance.cjs dist/v2
python3 tests/collection.py
python3 tests/raider.py
```
