# Mulan’s shield on a Flank turn

**Recommendation — keep the current ability for now.** Version C let defenders punish a few diagonal finishes. It added a condition to the card and left the same number of games with a Mulan crossing. If supported Mulan needs a small nerf, test 1 personal shield whenever the forward tile is occupied (Version B) before changing healers or her base ability.

[Current kit](../commons.md#mulan--conqueror) · [Previous six-slot study](field.md#mulan-with-support) · [Playtest checklist](../captains.md#main-game-playtests)

## What changed in the experiment?

- **A, current** — At rank III or IV, gain 2 shield if a fighter starts directly ahead.
- **C** — Same rule, except skip those 2 shield on the round Mulan uses Flank. She still receives teammates’ shields.

This is a simulation only. The solo lab and live game are unchanged. The 512 Hard games include 192 paired starts under both rules, 64 starts without Mulan on the tested team and 64 replays with Robin leading. A win earns one point and a draw earns half.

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

## A crossing the defender could stop

On Strand, Relief against Pins, seed 646629255, first seat, round 13 of Version C, Mulan had 3 HP at F3. The Headless Horseman stood in her way on G3. She used Flank to reach G2 and he used Pursuit. Holding all other orders fixed gives two different finishes.

- **Current** — Her 2 shield absorbs two of the three damage. She scores with 2 HP.
- **Version C** — All three damage lands. She falls before scoring. Relief still wins on round 14.

In a mirrored position test, holding still preserves her shield. Taking Tin along also works. His 1 shield lets her cross with 1 HP even in C. Flank’s straight dash already requires an empty tile ahead, so only the diagonal option can lose the shield.

## Method

The [trial](mulan-shield.cjs) runs Hard bots on the [pass twelve rules](field.md). Only Version C skips Mulan’s own rank III protection when she uses Flank. It applies on the promotion round and at IV. The experiment leaves her base ability, refresh timing and all ally effects intact. Bot search and turn resolution use the same rule. Bots see their own public views. The quick and recorded turn resolvers must agree on the final board and winner.

- **Fresh deals** — Stack, Guard, Relief and Raiders each play Pins, Hunters, Harvest, Olympus, Warband, Commons, Duel and Highway on both maps from both seats. Each opening is played with A and C. Two teams without Mulan use the same 32 starts each. The shuffle is unrestricted.
- **Earlier deals** — Repeat the 64 Mulan starts from the [Guard and Relief comparison](field.md#mulan-with-support), which guaranteed Robin alongside Mulan. Replay each with C. Also rerun the 64 Robin starts. The original team score, number of Ascensions and number of games with teammate healing in multiple rounds must match the prior report.
- **Uncertainty** — The [report](mulan-shield-report.cjs) pairs the same team, deal, opponent, map and seat. It averages score differences within each seed before estimating an approximate 95% t interval across seeds. Different teams and mirrored seats share deals. The same eight rivals recur, so these intervals describe variation in this schedule only.

## Reproduce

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
