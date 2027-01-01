# Captain Lab · energy and match settings

[Review checklist](../captains.md#review-checklist) · [Current progression](../captains.md#progression-to-test) · [Earlier economy tests](captains-2.md#match-length-and-promotions)

**Recommendation for Experimental.** Try six active slots as the only rules change. Keep ten distinct cards, an opening hand of four including the captain, a hand limit of five, 3 energy each round through round 12 and a bank limit of 9. Keep the 20-round finish, promotions at 2, 2 and 3 energy, and the ability to spend saved energy on promotions after recruitment ends. The lab adopted six slots in [pass nine](promotions.md). “Current” in this study refers to the earlier five-slot rules.

## What limits spending?

Players with a full board often had enough energy to recruit. In 39.7% of recruitment turns, all five slots were taken despite an open home tile and an affordable card. In just 2.1% of turns a player had room and cards but could afford none. Energy can feel plentiful even when it matters on the turns a slot opens.

Paid promotions absorbed 4.27 energy per player on average. Compared with the same reworked base cards without progression, average overflow fell from 4.92 to 2.47. At the current settings, 24.2% of players faced a direct promotion tradeoff at least once. With six slots, 48.1% did. The sixth slot gave cheap recruits a place alongside an expensive captain. It also made it easier to deploy more Mythics.

### Normal bots · 132 matches per row

| Change from current rules | Recruits per player | Overflow | Blocked by slots | Reached III | Reached IV | Median rounds |
|---|---:|---:|---:|---:|---:|---:|
| Current Captain Lab | 7.09 | 2.47 | 39.7% | 65.9% | 42.0% | 13 |
| Same base kits, no promotions | 7.20 | 4.92 | 40.4% | — | — | 13 |
| Start at 3, then gain 2 | 6.53 | 0.18 | 29.6% | 47.3% | 22.0% | 11 |
| Start at 3, then alternate 2 and 3 | 6.88 | 0.94 | 35.9% | 63.6% | 31.8% | 12 |
| Six slots | 8.46 | 1.20 | 27.6% | 71.6% | 47.0% | 15 |
| Recruitment and income through round 14 | 7.38 | 3.22 | 41.1% | 67.4% | 45.1% | 13 |
| Twelve cards | 7.03 | 2.72 | 40.4% | 58.3% | 41.3% | 11 |

- **Income.** Cutting it to 2 cost too many captain upgrades. Even alternating 2 and 3 reduced access to the most distinctive forms. With 3 income, a player can spend 2 on a teammate in round one and still afford Zeus for 7 in round three. With 2 income after the opener, spending even 1 delays Zeus. Slower income can give players a reason to pass.
- **Deck and hand.** With ten cards, both players saw their entire deck in every game. Only 3.8% of players recruited all ten. With twelve, just 46.2% saw the full deck and average recruitment barely changed. The chance of opening with a specific noncaptain partner falls from 3 in 9 to 3 in 11. Keep combos accessible. A full hand with cards left in the pile occurred on just 1.5% of recruitment turns under current rules.
- **Deadline and duration.** Two more rounds of recruitment added 0.29 recruits per player. The share of games reaching round 20 rose from 6.8% to 9.8%. With current rules, captains who reached IV did so in round 10 at the median and had a median four active rounds including the purchase. A longer game is unnecessary for scaling.

## Should the board fit a sixth fighter?

**Test six in Experimental and watch how long turns take on phones.** On Normal, 97.3% of players reached six occupied slots at least once. Average match length rose from 13.00 to 14.44 rounds. The extra space cut energy overflow roughly in half. Nearly 28% of players recruited their whole deck, so the last few cards matter more.

The Hard check used 24 fresh matchups from the same twelve teams, each played from both seats. Each team faced four rivals. These games are separate from the opening test.

| Hard bots · 48 games each | Five slots | Six slots |
|---|---:|---:|
| Recruits per player | 6.76 | 8.39 |
| Energy overflow | 3.01 | 1.09 |
| Players facing a promotion tradeoff | 20.8% | 52.1% |
| Players reaching IV | 30.2% | 43.8% |
| Average rounds | 12.33 | 13.88 |
| Games reaching round 20 | 0 | 6 |
| Draws | 0 | 4 |

Both levels found more uses for energy and fielded more fighters. The effect on draws was mixed. Normal had fewer draws with six slots, while Hard had four more. Extra fighters also mean more orders to plan and more potential blockers. Keep five if six makes late turns drag or if a support formation consistently seals the board. Leave the income and deck size fixed while testing that choice.

## Is it still better to wait for Mythics?

The rules give 36 energy before overflow. All six Mythics cost 35 together and a full promotion path costs 7 more. Spending on Zeus’s upgrades already competes with filling out the most expensive team.

| Hard opening with Olympus at five slots · 96 games each | Team score | Zeus reached IV | Mythics recruited |
|---|---:|---:|---:|
| Play a 1–2 cost ally, then Zeus on round 3 | 62.0% | 50.0% | 2.86 |
| Pass twice, play Zeus on round 3, then recruit freely | 53.1% | 40.6% | 2.84 |
| Pass twice, play Zeus on round 3, then recruit only Mythics | 42.2% | 10.4% | 4.44 |

A cheap opening let the team contest a lane and clear hand space without delaying Zeus. The team still recruited about as many Mythics as the flexible waiting plan. Passing twice remained viable. The clearest downside came from insisting on Mythics afterward. Treat the smaller difference between the two flexible plans cautiously. Test this matchup again if the slot limit changes.

## What the numbers can tell us

Each ruleset got 132 Normal bot games with the same matchups, seats and shuffle seeds. The eight [standard decks](../board/captain-decks.json) plus Stack, Duel, Trojan and Parts played each other on one of two maps, then swapped sides with the same hands. Each deck had only 22 games per ruleset. Use the combined results for match settings. Use the larger [captain-specific comparisons](guard.md) for individual fighters.

- **Overflow** is income lost at the 9-energy limit per player per match. Energy still banked at round 12 can pay for a later promotion.
- **Blocked by slots** counts recruitment turns starting with every slot taken, an open home tile and at least one affordable card. This counts opportunities. The bot might have chosen to save. Wukong’s copies share a slot. A pending coffin reserves one.
- **Promotion tradeoff** counts players who could afford either a promotion or a particular recruit, with a free slot and home tile, but could not afford both in the same round. It misses saving for future recruits, buying several cards together and choices made before the captain entered play.
- **Awakening and Ascension** count all player appearances, including captains left in hand or defeated early. Timing measures only those who reached that form. Draws count as half a win.
- **Twelve cards** adds two random distinct teammates at random positions while preserving the captain and the original teammates’ relative order. This measures dilution with an expanded collection. A deliberately built twelve-card deck could do better. The **round 14** variant extends income, draws and recruitment together, keeping the round 20 finish.

The separate Hard opening test used the same 48 eligible shuffles from both seats for each of three plans. Each faced Commons, Infirmary, Warband, Harvest, Vanguard, Archers, Roundtable and Stack on both maps. The cheap opening played the first eligible card in the opening hand on the second row and stepped forward when possible. All three placed Zeus in the middle on round three. Afterward the bots chose freely, except that the Mythics-only bot could recruit only Mythics. It could still promote Zeus. Cheap recruits also open hand space for a draw. One Olympus list cannot settle the strength of every Mythic or predict how people will play.

## Reproduce

Use Node 24 from the repository root at [the five-slot revision](https://github.com/nick-kann/outscale/tree/4d14de34bc223749f47846b859c3d6721cb55569). The [trial](economy-trial.cjs) makes its changes in memory. The [report](economy-report.cjs) checks all matched groups before summarizing them. For a parallel run, pass a zero-based shard index and total shard count and give every output file to the report.

```bash
suite=outscale/pantheon/playtests
games=$(mktemp)
node "$suite/economy-trial.cjs" > "$games"
node "$suite/economy-trial.cjs" 0 1 hard >> "$games"
node "$suite/economy-report.cjs" "$games"
```
