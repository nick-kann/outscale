# Commander XP, Frankenstein’s Monster and the Little Mermaid

[Captain checklist](../captains.md#review-checklist) · [Earlier class study](classes.md) · [Counts and matched outcomes](duo-results.json)

**Keep Monster’s kit. Revisit the Little Mermaid’s early turns.** Unlimited Commander XP is a good candidate for human testing if players feel punished for coordinating abilities. The alternative remains in the simulator. No game rules changed.

[Pass ten](mermaid.md) tests the subsequent Mermaid buff. This study uses her earlier abilities.

## One XP per charge

We replayed the earlier eight Commanders with two decks each, changing only the tested player’s XP trigger. Each row uses the same 128 starts, including 32 on Hard. The first two rows reuse the controls from the class study. Only abilities that spend charges qualify. Triggered passives count. Free healing, shields and collecting parts give no XP. In all tests a captain can earn one point in hand, needs three total and can buy one rank per round for 2, 2 and 3 energy.

| Points possible per round once deployed | Earned 3 XP | Awakened | Ascended | Score |
|---|---:|---:|---:|---:|
| One · current rules | 59 | 66 | 36 | 41.4% |
| Up to two | 74 | 70 | 44 | 39.1% |
| Every charge counts | 75 | 70 | 44 | 39.1% |

**The only difference between two and unlimited occurs at zero XP with three or more simultaneous spends.** That happened three times. Jack Frost ascended a round sooner. Holmes and Monster still finished below IV. All 128 match outcomes were identical between the two alternatives. Compared with today’s one point, unlimited gave eight more Ascensions. The median purchase round stayed at 10. These bots rarely plan a three-skill combo.

**Deliberate opening.** We checked both seats against an opponent who Holds. Play Monster on round 1 and Alice, Tortoise and Tinker Bell on round 2. Spend all three helpers’ charges on round 3. Unlimited XP gives all three points immediately. Promotions still cost energy on rounds 4, 5 and 6. With the current rule, spending one charge each round from 3 through 5 gets the same rank IV on round 6. Spending them all on round 3 under the current rule leaves Monster at one point until another charge is spent.

## What makes each captain work?

Each cell below gives team score and the number of Ascensions in 128 games. The swap column tracks the replacement captain’s Ascensions. The XP grant tests what happens when earning XP stops being a constraint. Promotions still cost energy and each takes a turn.

| Captain | Current | Teammate leads | Every charge counts | All XP on deployment | Wait until at least round 3 |
|---|---:|---:|---:|---:|---:|
| Monster | 47.7% · 30 | 34.4% · 51 | 50.8% · 43 | 58.2% · 100 | 46.9% · 71 |
| Little Mermaid | 34.0% · 39 | 43.8% · 46 | 33.6% · 42 | 32.8% · 69 | 30.1% · 56 |

### Frankenstein’s Monster

Monster led two competitive builds despite ascending in just 30 games. He outscored Earhart in Salvage and Leonidas in Wall. Robin and Mulan narrowly outscored him in the other two. His overall score was 42.2% on Normal and 53.1% on Hard. The two levels also differed on how much he gained from guaranteed XP. Normal rose to 62.5% and Hard to 53.9%. Treat the apparent gain from uncapped XP as provisional. It improved nine results and hurt four.

**Timing changes the trick.** The standard bot always deployed him in round 1. When he waited until at least round 3, he assembled both parts in 86 games instead of 42 and landed a damaging hit with both in 69 instead of 28. Team score barely moved overall. Try waiting for donors in Parts, where score went from 39.1% to 65.6%. Wall needs its front line early and fell from 50.0% to 29.7% with the same delay.

### The Little Mermaid

Mermaid led at 33.6% on Normal and 34.4% on Hard. Guaranteed XP moved her median Ascension from round 10 to 7 and nearly doubled her access to IV. Her score still landed at 32.8%. The bot also chose to play her on round 1 more often under that rule. This measures how the whole strategy changes, including deployment and promotion spending.

**She often falls before helping.** She fell in 99 games, including 64 where she restored no ally HP. She healed in 60 games, cast Siren Song in 40 and cast more than once in 12. Delaying her increased games with healing to 79, yet the team lost ground. As a teammate she healed in 52 of 109 deployments. Those figures support a closer look at her early impact. They cannot tell us how often a human would keep her protected.

Escort is viable with Mermaid at 51.6%, though Mulan led it to 79.7%. That single comparison accounts for nine of the 12.5 points gained across the four captain swaps. Across the other three decks, Mermaid scored 28.1% and the other leaders averaged 31.8%. Check those teams as well as the captain. First test a small survival benefit that rewards keeping a frontliner between the singer and the enemy. Increasing Encore alone would miss most of her games.

## Lineups and captain swaps

Each row compares 32 games per captain. Both candidate captains started in hand. Every other card stayed in the deck. New test lists are in the [trial](duo-trial.cjs). The other lists are [Parts](../board/collection-decks.json), [Crossfire and Undercurrent](../board/focus-decks.json).

| Lineup | Plan | Original leader | Alternate leader |
|---|---|---:|---:|
| Parts | Collect Robin’s range and Thor’s attack. | Monster 39.1% | Robin 40.6% |
| Wall | Stay adjacent to shielders. Use Billy and Robin for range. | Monster 50.0% | Leonidas 25.0% |
| Salvage | Bring several ranged donors, Thor and Hercules. Hook draws the fight closer. | Monster 54.7% | Earhart 20.3% |
| Trade | Trade cheap melee and ranged Commons while Mulan threatens a crossing. | Monster 46.9% | Mulan 51.6% |
| Crossfire | Let ranged attackers heal from basics while staying within earshot. | Mermaid 28.1% | Robin 35.9% |
| Undercurrent | Pull enemies toward the group and reposition behind Napoleon. | Mermaid 25.0% | Napoleon 28.1% |
| Chorus | Keep a durable front line in song range with Leonidas, Tin and Athena. | Mermaid 31.3% | Leonidas 31.3% |
| Escort | Protect Mulan and the advancing formation with shields and healing. | Mermaid 51.6% | Mulan 79.7% |

## Test design

The individual study has 1,280 games. Each of eight lineups faced eight opponents on Normal and Hard with both seats swapped. Each rival appeared on both maps, one per difficulty. Each lineup used the same 16 deals as its peers. Each deal was chosen to include both potential leaders in the opening hand. This controls draw luck and favors decks that want that particular pair. Treat small differences as exploratory. The bots know how to seek graves and wounded allies but cannot represent how well a player protects a healer or plans a sacrifice.

We matched hands, draw order, opponent, map, bot level, seeds and seats across five conditions.

- **Lead** uses the current rules with Monster or Mermaid as captain.
- **Swap** gives command to a teammate. The original captain stays in hand as a regular fighter. The alternate leader uses their own XP rule.
- **All** gives the original captain XP for every charge once fielded.
- **Grant** supplies all three XP on recruitment. The bot must still decide whether to spend energy and keep the captain on the field for three promotions. This is a diagnostic for XP timing. It can change the bot’s choices from the opening.
- **Wait** keeps the current rules. The test bot leaves the captain in hand through round 2 so teammates can go first. This is a separate follow-up prompted by early losses in the Normal games.

Scores give half credit for a draw. The tested side’s score can fall above or below 50% because the rival decks remain fixed. Each deck array in the results contains points, games where the designated captain reached IV, and games where Monster gained a part or Mermaid restored ally HP, in that order. Ascension rates include every start. Skill and survival statistics track the named fighter even when a teammate leads.

## Reproduce

Use Bash and Node 24 from the repository root at [pass nine](https://github.com/nick-kann/outscale/tree/6297d4154d500f3e951822196da37d1a34abd11e). To reuse the earlier [class study](classes.md), substitute its raw outputs for the Commander and pair runs. Run the [opening](duo-trial.cjs) separately. The [report](duo-report.cjs) checks that comparison groups match. For parallel runs, pass a zero-based shard index and the total shard count instead of 0 and 1, then pass all shards to the report.

```bash
suite=outscale/pantheon/playtests
tmp=$(mktemp -d)
for method in tactics lookahead
do
  for rule in Commander pair all
  do
    node "$suite/class-trial.cjs" 0 1 "$method" "$rule" > "$tmp/$method-$rule"
  done
done
node "$suite/duo-trial.cjs" 0 1 opening
node "$suite/duo-trial.cjs" 0 1 > "$tmp/main"
node "$suite/duo-trial.cjs" 0 1 wait > "$tmp/delay"
node "$suite/duo-report.cjs" "$tmp"/{tactics-*,lookahead-*,main,delay} > "$tmp/results.json"
diff -u "$suite/duo-results.json" "$tmp/results.json"
```
