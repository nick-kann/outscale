# Mulan’s Awakening shield

**Keep the current 2 shield for human playtests.** Version B made Mulan easier to kill. Her support teams still won just as often. The [follow-up Ascension trial](mulan-flank.md) tested whether she should earn Flank through basic attack damage.

[Current kit](../commons.md#mulan--conqueror) · [Six-slot study](field.md#mulan-with-support) · [Playtest checklist](../captains.md#main-game-playtests)

## Version B

At rank III or IV, Mulan gains **1 shield instead of 2** when someone starts directly ahead. Flank, teammate protection and all other mechanics stay the same. This change exists only in the simulation. All shield comparisons use pass twelve’s automatic Flank. The [current lab](mulan-flank.md) uses 2 shield with a new IV.

We ran **512 Hard bot games**. The main comparison used 192 matched starts per rule. All 192 current-rule games reproduced the earlier results. A further 128 games checked Stack with missing cards. Draws count half.

| Team | Starts per rule | Current score | B score | Mulan crossings, A → B | Mulan deaths, A → B |
|---|---:|---:|---:|---:|---:|
| Stack | 32 | 78.1% | 79.7% | 19 → 17 | 9 → 9 |
| Guard | 64 | 69.5% | 69.5% | 20 → 22 | 32 → 35 |
| Relief | 64 | 64.1% | 64.8% | 25 → 23 | 25 → 27 |
| Three support teams | 160 | 69.1% | 69.7% | 64 → 62 | 66 → 71 |
| Raiders | 32 | 42.2% | 40.6% | 6 → 5 | 22 → 23 |
| All | 192 | 64.6% | 64.8% | 70 → 67 | 88 → 94 |

**The team effect was small and uncertain.** With B, 10 results improved, nine worsened and 173 stayed the same. The approximate 95% interval for the change in team score spans −3.9 to +4.5 percentage points. Support teams won 37 games in which Mulan fell, up from 33. In human games, record who crosses after she falls and what the defender spent trying to stop her.

**The shield mattered during fights.** Mulan gained her personal shield in 284 rounds on the original paths. Only 45 of those were Flank turns. Replaying each of the 284 turns with the same orders and 1 shield cost her HP in 152 rounds and caused 20 extra knockouts. None immediately prevented a crossing. These are isolated replays. Across complete games with both bots free to adapt, the difference was six extra deaths.

**Collection gaps.** Across 32 new starts per rule, full Stack scored 71.9% under A and 68.8% under B. Keeping Mulan, Robin and six supports while replacing two other supports with Commons gave 78.1% and 71.9%. The 16 replacement lists each played from both seats. This suggests the strategy can survive missing cards. Individual lists had too few starts to rank them.

### Why a smaller shield can still produce a win

The bots plan with the tested rule. They can change their target, spend an ability earlier or move along a different route. Two examples from Strand show why comparing full games and replaying one turn answer different questions.

- **Stack against Hunters**, first seat, seed 1596613969. On round 6, Van Helsing used a basic under A and Silver Bolt under B. Under A, Mulan first gained her personal shield on round 9 and scored that round. Under B she never received it, fell on round 10 and the opposing Robin scored on round 19.
- **Relief against Pins**, first seat, seed 646629255. Under A, Mulan gained 2 shield on round 6 and fell on round 13. Under B, she gained 1 on round 6, took a different route and scored on round 10. That win tells us little about how strong 1 shield is in isolation.

### How to reproduce Version B

The [runner](mulan-shield.cjs) uses the same maps, decks, opponents, opening shuffles, seats and bot seeds as the [Version C comparison](#version-c). Each paired run starts from a new match. The follow-up with collection gaps uses separate deals. Each pair of missing teammates and their [Common replacements](collection-fill.cjs) stays fixed across both seats and rules. The [report](mulan-shield-report.cjs) checks the pairs and reports the collection test separately. Draws count half. Intervals use the opening deal as the unit of uncertainty because mirrored seats and different teams share it.

Run with Node 24 at the repository root. To parallelize, replace 0 and 1 with the shard index and count and combine every shard before reporting.

```sh
set -e
suite=outscale/pantheon/playtests
games=$(mktemp)
for group in fresh repeat collection; do
  node "$suite/mulan-shield.cjs" "$group" 0 1 B >> "$games"
done
node "$suite/mulan-shield-report.cjs" < "$games"
```

## Version C

Skipping the personal shield on Flank turns let defenders punish a few diagonal finishes. The extra condition left the same number of games with a Mulan crossing.

### What changed in the experiment?

- **A, current** — At rank III or IV, gain 2 shield if a fighter starts directly ahead.
- **C** — Same rule, except skip those 2 shield on the round Mulan uses Flank. She still receives teammates’ shields.

This is a simulation only. The shield exception was never adopted. The 512 Hard games include 192 paired starts under both rules, 64 starts without Mulan on the tested team and 64 replays with Robin leading. A win earns one point and a draw earns half.

| Deck | Starts per rule | Current score | C score | Games with Mulan crossing, A → C |
|---|---:|---:|---:|---:|
| Stack, eight supports | 32 | 78.1% | 78.1% | 19 → 19 |
| Guard | 64 | 69.5% | 68.0% | 20 → 20 |
| Relief | 64 | 64.1% | 64.8% | 25 → 24 |
| Raiders, racing team | 32 | 42.2% | 40.6% | 6 → 7 |
| All | 192 | 64.6% | 64.1% | 70 → 70 |

**Results changed in eight of 192 pairs.** C improved three and worsened five. The overall change was −0.5 percentage points, with an approximate paired interval from −2.9 to +1.9. Mulan fell in 88 games under A and 87 under C. The three support lists together scored 69.1% under A and 68.8% under C. The separate samples moved in opposite directions. Fresh support deals rose from 73.4% to 75.5%. Repeated Guard and Relief deals fell from 62.5% to 58.6%.

**Why the small effect?** On the original paths, Mulan used Flank while eligible for her own shield in only 44 games. Across 45 such turns, switching just that turn to C with orders fixed cost her HP 16 times, caused three extra knockouts and denied zero immediate crossings. Bots could also change their plans under C. On those paths, restoring the shield for one turn would have saved her from seven knockouts, including six goal attempts. Those are hypothetical rescues. Across full games, each version still produced 70 Mulan crossings.

**Support without Mulan.** Replacing her with the same-price Aladdin gave Stack 65.6% with Aladdin leading and Infirmary 43.8% with Florence leading. They healed teammates in multiple rounds in 24 and 29 of 32 games respectively. The support package can work with another runner. These two lists give little reason for a blanket healing nerf.

**Correction to the earlier comparison.** The [earlier study](field.md#mulan-with-support) saved only the last scorer per team. That missed Mulan when a teammate also crossed or play continued after simultaneous goals. Counting every game in which she crossed gives **19 as captain and five under Robin**, across 64 starts each. All 128 original outcomes matched. Team scores remain 62.5% and 50.8%.

### A crossing the defender could stop

On Strand, Relief against Pins, seed 646629255, first seat, round 13 of Version C, Mulan had 3 HP at F3. The Headless Horseman stood in her way on G3. She used Flank to reach G2 and he used Pursuit. Holding all other orders fixed gives two different finishes.

- **Current** — Her 2 shield absorbs two of the three damage. She scores with 2 HP.
- **Version C** — All three damage lands. She falls before scoring. Relief still wins on round 14.

In a mirrored position test, holding still preserves her shield. Taking Tin along also works. His 1 shield lets her cross with 1 HP even in C. Flank’s straight dash already requires an empty tile ahead, so only the diagonal option can lose the shield.

### Method

The [trial](mulan-shield.cjs) runs Hard bots on the [pass twelve rules](field.md). Only Version C skips Mulan’s own rank III protection when she uses Flank. It applies on the promotion round and at IV. The experiment leaves her base ability, refresh timing and all ally effects intact. Bot search and turn resolution use the same rule. Bots see their own public views. The quick and recorded turn resolvers must agree on the final board and winner.

- **Fresh deals** — Stack, Guard, Relief and Raiders each play Pins, Hunters, Harvest, Olympus, Warband, Commons, Duel and Highway on both maps from both seats. Each opening is played with A and C. Two teams without Mulan use the same 32 starts each. The shuffle is unrestricted.
- **Earlier deals** — Repeat the 64 Mulan starts from the [Guard and Relief comparison](field.md#mulan-with-support), which guaranteed Robin alongside Mulan. Replay each with C. Also rerun the 64 Robin starts. The original team score, number of Ascensions and number of games with teammate healing in multiple rounds must match the prior report.
- **Uncertainty** — The [report](mulan-shield-report.cjs) pairs the same team, deal, opponent, map and seat. It averages score differences within each seed before estimating an approximate 95% t interval across seeds. Different teams and mirrored seats share deals. The same eight rivals recur, so these intervals describe variation in this schedule only.

### Reproduce

Use Node 24 from the repository root on the pass twelve branch. For parallel runs, replace the last two arguments with the zero-based shard number and total shard count. Combine all outputs before reporting.

```sh
set -e
suite=outscale/pantheon/playtests
games=$(mktemp)
for group in fresh repeat robin; do
  node "$suite/mulan-shield.cjs" "$group" 0 1 >> "$games"
done
node "$suite/mulan-shield-report.cjs" < "$games"
```
