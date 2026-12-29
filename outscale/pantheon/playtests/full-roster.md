# OUTSCALE · The 90-fighter board test

[Results for all 90 fighters](fighter-results.md) · [First 17 cards](../board-abilities.md) · [Other 73 cards](../collection-ideas.md) · [Board rules](../board-design.md)

**Follow-up.** This report records the original experiments. See [melee versus range](melee-vs-range.md) for the five adopted signature updates, the corrected Einstein test and a challenger with no ranged attacks.

**Keep the original stats and allow strong combinations.** No fighter or pair has shown enough evidence to warrant a nerf. For this design, consider a nerf only when a strategy repeatedly dominates varied opponents even after they know what is coming and try credible counters. If that happens, isolate the cause and retest the smallest change that restores counterplay. Some pairings should be stronger than others.

**Watch repeated ranged attacks.** A deck with six range-three basics beat every other fixed lineup in the first comparison. The best opening pair on fresh deals was Zeus with Sun Tzu. Both were strong individually. Turning their abilities on together gave no reliable extra advantage beyond those separate effects. An opponent who [built a deck to answer ranged defense](#can-an-opponent-adapt-without-a-nerf) could beat the original lineup without Sun Tzu. Zeus was harder to replace.

These are exploratory bot games. The deck size is ten per player, the board is 7×7 and each player can have five living fighters. The experiment uses one signature per fighter, three energy per round banked to nine, a four-card opening, a five-card hand cap, no recruitment after round 12 and a finish by round 20. Costs and stats for the 73 additions are first drafts. Nothing here changes the live beta.

## Opening pairs

**Score means points per 100 games.** A win earns one, a loss zero and a draw half. Both fighters started in the opening four. The other eight teammates and the enemy deck varied. A fighter could stay in hand. These are opening scores, so they include the price of waiting to afford an expensive hero.

| Pair | Both skills on | First only | Second only | Both off | Extra from combining |
|---|---:|---:|---:|---:|---:|
| Zeus + Sun Tzu | 62.78 | 60.14 | 61.20 | 57.94 | −0.63 |
| Zeus + Napoleon | 62.47 | 62.54 | 60.73 | 60.76 | −0.04 |
| Zeus + Apollo | 61.81 | 59.81 | 59.43 | 57.66 | +0.24 |
| Blackbeard + Zeus | 61.35 | 59.88 | 61.35 | 59.98 | +0.10 |
| Apollo + Minotaur | 55.20 | 52.71 | 52.50 | 50.21 | +0.20 |
| Mulan + Ra | 52.68 | 52.04 | 51.78 | 50.60 | −0.54 |
| Merlin + Poseidon | 48.69 | 49.04 | 49.94 | 50.55 | +0.26 |
| Ra + Anubis | 47.21 | 49.23 | 45.93 | 48.61 | +0.67 |
| Headless Horseman + Pied Piper | 39.87 | 45.10 | 41.86 | 46.38 | −0.71 |

For each row, play 5,400 fresh deals four ways. Change only the named abilities on the tested side. The last column asks whether the first ability helps more when its partner is enabled. It is the difference between two matched gains. Figures use unrounded counts.

- **Zeus + Sun Tzu.** They punish neighboring fighters. Both signatures actually fired in 2,294 of the 5,400 games. The pair gained 4.84 points when enabled together. Individually the gains added to 5.47. Keep both cards available together.
- **Zeus + Napoleon.** Both fired in just 143 games. Napoleon can already shoot three squares on ordinary turns. Weakening Covering Fire would leave that advantage intact.
- **Merlin + Poseidon.** Their estimated extra benefit fell from +5.56 in the small screen to +0.26 on fresh deals. This is why the screen alone should never determine a nerf.
- **Ra + Anubis.** The one-heart revival used a deployment slot that could have held a fresh fighter. Track who gets sidelined when trying this with people.
- **Horseman + Piper.** A lure can pull an enemy closer to victory. The scripts rarely created the retreat that Pursuit wants. Test the destination preview and whether a human can deliberately line up the two orders.

## Individual experiments

**No nerfs recommended.** These comparisons show what each change would cost. The goal is to give opponents a credible answer while keeping distinctive strengths. The follow-up kept the original stats and tested five revised abilities.

Each row is a separate experiment using the same deal before and after the change. The named card is present on one side and absent from the other. This gives about 11,000 comparisons per row. These scores have a different denominator from the opening pairs.

| Fighter | Change tried | Before | After | Interpretation |
|---|---|---:|---:|---|
| Zeus | Basic damage 3 → 2 | 58.90 | 53.52 | A substantial drop even with the 3–2–1 chain intact. Keep the original damage. |
| Sun Tzu | Divide deals 1 per enemy instead of 2 | 54.42 | 52.30 | Players can split up in response to the warning. Test how often that works. |
| Napoleon | Basic range 3 → 2 | 54.29 | 49.91 | A shorter basic takes away a major reason to pick him. |
| Apollo | Basic range 3 → 2 | 54.49 | 50.37 | The four-step diagonal was unchanged in this trial. |
| Blackbeard | Basic range 3 → 2 | 54.41 | 50.24 | Broadside kept its reach of three. Its use rose from 32.9% to 57.4% of deployments. |
| Werewolf | Hearts 5 → 4 | 52.14 | 50.00 | A cheap attacker winning slightly more often is fine. |
| Anubis | Ally returns with 3 hearts instead of 1 | 47.51 | 48.86 | Give the revived fighter a better chance to act. |
| Dr. Jekyll & Mr. Hyde | Hearts 4 → 5 | 48.33 | 49.83 | Keep paying two hearts to transform. |
| Headless Horseman | Pursuit hits a wounded enemy that changes square in any direction | 47.82 | 48.68 | Try this before lowering his cost. |
| Hannibal | Vault either team’s blocker in either of the two outer files on each side | 50.00 | 50.46 | Fix how seldom his signature is available. Its use went from 0.19% to 15.06% of deployments. |
| Pied Piper | Add one heart | 44.63 | 44.43 | Leave health alone. Change targeting and show the predicted pull. |

**The weakest cast can be a bad decision.** Restricting the bot to using the flute only when it would otherwise hold raised Piper’s score to 48.37. Favoring a lure square no closer to the threatened goal raised it to 46.68. Neither test established that an expert would struggle with this card. Similar caution applies to Jack Frost, Billy the Kid and The Tortoise. A safer bot improved their scores by saving the skill when an ordinary move or attack was available.

**Some signatures need more opportunities.** The initial Einstein experiment checked an ally’s list index instead of the selected enemy when deciding whether a shot needed help. Use the [corrected trial](melee-vs-range.md#five-signature-changes) for his expanded ability. Older experiments that included his expanded ability predate that fix. Tesla’s link often had no shield to transfer. Giving the first ally two shield raised use from 10.13% to 31.72%, again with little score change. Check whether players can predict who benefits.

**Keep the price comparison in context.** Zeus and Buddha are the only seven-energy cards in this pool. Buddha trails his only same-price alternative by 9.53 points, but his own shuffled decks scored 48.71. Raising his basic reach to two took him to 53.19 in a separate trial. Compare him with other ways of spending seven energy.

## The bigger risk is stacking range

The first fixed ranged lineup took 77.73 points per 100 against shuffled decks and 63.12 against all six Mythics. The following table repeats the comparison on a different sample. Every fixed deck keeps the first named fighter as captain. Opposing seats switch, and every matchup includes all nine ordered strategy pairings. The scores below belong to the ranged lineup.

| Opponent | Original | Only reduce distant basic hits | Targeted changes |
|---|---:|---:|---:|
| Shuffled ten | 77.5 | 59.5 | 62.2 |
| All six Mythics | 64.0 | 53.5 | 53.8 |
| Inexpensive | 65.8 | 47.8 | 52.2 |
| Fast attackers | 74.4 | 54.0 | 64.7 |
| Shield formation | 70.8 | 50.5 | 53.7 |

Each cell covers 3,600 games. The middle column subtracts one damage from every basic fired from more than one square away, with a minimum of one. Even a diagonal counts. This can make it easier to run past a guard.

**The targeted version was a sensitivity test. Keep it out of the baseline.** It retains full damage within each fighter’s reach. Basic damage falls to two for Zeus and Grim Reaper. Basic range falls to two for Napoleon, Apollo, Blackbeard and Odin. Their specials keep their own rules. Odin’s initial shot still requires his basic line of sight. Robin loses one heart, Werewolf loses one and Hyde gains one. Divide deals one per victim. The trial also includes the Hannibal, Horseman, Anubis, Einstein and Tesla revisions described above. Scores for a group of changes cannot identify which individual adjustment caused the shift.

In 4,200 separate opening deals per pairing with the targeted version, Zeus + Sun Tzu fell from 61.50 to 55.51. Zeus + Apollo fell from 61.92 to 52.73. Headless Horseman + Pied Piper still scored 43.32. Keep investigating the lure. Even with these edits the ranged deck scored 64.7 against fast attackers. Broad changes can also make rushing too strong against other opponents.

### Can an opponent adapt without a nerf?

**Yes, but the best answer we found still relies on range.** All scores in this section belong to the challenger against the original ranged lineup. Both sides played the original cards with all signatures enabled. Both could use the same fighter.

1. **Try different lineups.** Five deck searches trained against all nine strategy matchups. On fresh deals, a lineup with no range-three basics scored 43.2 with the default plans. A lineup without Zeus scored 47.7. These are averages across rush, buildup and defense, 18,000 games per lineup. The search was limited and the results are not ceilings.
2. **Scout the opponent.** Ranged defense was especially difficult to beat. A second search built a deck for each plan against that defense. The successful defensive challenger kept Apollo, Zeus, Sun Tzu, Captain Nemo, Robin Hood, Blackbeard and Werewolf. It swapped out Napoleon, Grim Reaper and Odin for **Headless Horseman as captain, David and Ra**. It scored 61.1 against ranged defense, 63.2 against buildup and 81.7 against rush on 6,000 fresh games each. With earlier interception and staging it still scored 60.4 against defense. None of the three challengers built without range-three basics reached 40 against ranged defense under either set of scripts.
3. **Check the credit.** In a separate comparison with both sides defending, switching the challenger’s captain to Tin Woodman helped. Replacing Sun Tzu with Leonidas still left it ahead. Replacing Zeus with Buddha cost over 20 points here. That swap also trades range three for melee in a matchup where melee struggles.

| Challenger captain and two slots | Original plans | Earlier interception |
|---|---:|---:|
| Headless Horseman, Zeus, Sun Tzu | 60.98 | 60.02 |
| Tin Woodman, Zeus, Sun Tzu | 63.03 | 64.66 |
| Tin Woodman, Zeus, Leonidas | 58.45 | 59.20 |
| Tin Woodman, Buddha, Sun Tzu | 40.25 | 39.81 |
| Tin Woodman, Buddha, Leonidas | 34.93 | 33.74 |

Each cell uses 8,000 games on the same new deals, playing both seats. The other seven cards are Apollo, David, Captain Nemo, Ra, Robin Hood, Blackbeard and Werewolf. The three substitutions keep energy costs fixed.

**Does this particular answer need Zeus?** Keep Tin Woodman and Leonidas. With Sun Tzu out of the lineup, try every other legal card in Zeus’s slot, allowing energy costs to vary. The screen compared Zeus with 79 alternatives on 1,400 games each per policy. The top eight repeated on 10,000 new games each per policy. Zeus scored 57.8 with the default scripts and 58.8 with earlier interception. Odin was the closest substitute at 48.9 and 48.4. This makes Zeus the first card to watch in a ranged mirror. It does not establish that everyone needs him in other decks or matchups.

**Follow-up with players.** Use the [updated board test](melee-vs-range.md). Let the challenger see the ranged lineup, choose a counter and play both sides. Record whether the answer is available without collecting the same core fighters. Watch how often players can block a shot, split a formation or threaten the other flank. If a single core still crowds out credible alternatives, isolate the cause before changing a card.

### Decks to reproduce

- **Range** — Robin Hood, Blackbeard, Napoleon Bonaparte, Apollo, Sun Tzu, Zeus, Grim Reaper, Odin, Werewolf, Captain Nemo.
- **All six Mythics** — Robin Hood, Zeus, Odin, Buddha, Grim Reaper, Ra, Sun Wukong, Florence Nightingale, Mulan, David.
- **Inexpensive** — Robin Hood, David, Leonidas, Mulan, Werewolf, Hercules, Tin Woodman, Blackbeard, Florence Nightingale, Medusa. This is a test deck. Starter ownership remains open.
- **Fast attackers** — Werewolf, Aladdin, Mulan, Spartacus, Invisible Man, David, Peter Pan, Bigfoot, The Tortoise, Cheshire Cat.
- **Shield formation** — Leonidas, King Arthur, Archangel Michael, Joan of Arc, Athena, Ra, Tin Woodman, Frankenstein’s Monster, Nikola Tesla, Florence Nightingale.

### Strategy sensitivity

The deck matchup scores above differ from the outright wins below. Each tactics row covers 18,900 games on shuffled decks. Each style plays 8,400 games against the other two with draws in the denominator. Mirror games only count toward total games and draw rates.

| Rules and scripts | Rush | Buildup | Defense |
|---|---:|---:|---:|
| Original, default plans | 56.7% | 49.7% | 42.0% |
| Original, earlier interception and staging two steps out | 44.7% | 50.2% | 53.4% |
| Targeted, default plans | 61.2% | 48.8% | 38.2% |
| Targeted, earlier interception and staging two steps out | 48.7% | 49.6% | 50.1% |
| Distant hit reduction plus selected edits, default plans | 67.5% | 47.5% | 33.0% |

Earlier interception pushes defenders out to meet threats, saves one rear guard until round seven and prioritizes contested files earlier. Staging allows buildup to wait up to two steps beyond home before advancing together. The last row also reduces Zeus’s basic and Werewolf’s health, increases Hyde’s health and uses the Sun Tzu, Hannibal, Horseman and Anubis revisions.

**The 48.7 / 49.6 / 50.1 row depends on the bots.** Let two people play the same opening twice with different plans before locking numbers. Check whether an inexperienced defender can see the interception without coaching.

## What the tests can establish

1. **Individual cards.** Screen 6,500 deals per card. Repeat on 9,500 fresh deals per card. Match the same slot, random choices, allies and rival when switching off a signature or swapping the card for a same-price alternative. No card appears twice on one team. A fighter can appear on both teams. The 71 isolated edits use a separate pool, excluding mirrors of the changed card.
2. **Every pair.** 4,005 unordered pairs × 432 deals = 1,730,160 opening cases. Randomize both slots within the first four. Reuse the same deal for every ability toggle. When a disabled signature never fired, the unchanged replay can be skipped. A separate 72,000-run check verified this shortcut. All 90 signatures fired in the individual study.
3. **Check surprising results.** Recheck 116 high, low or tactically interesting pairs on 5,400 new deals each. Compare the extra effect to its paired standard error. No positive or negative opening interaction cleared a two-sided 5% Bonferroni check across the 116 tests (about 3.52 standard errors). In a separate comparison substituting same-price cards across the same 116 pairs, no extra interaction cleared that threshold either. Low joint use still limits detection.
4. **Force contact.** In 144 initial pairs the two powers never both fired. Place low-use pairs and the follow-up candidates into 796 constructed round-eight scenarios, 840 variations each. Each side starts with three fighters on the board, up to two hearts missing per fighter, five cards in hand and all abilities ready. Use several formations with alternating sides. These stress positions are separate from the opening scores.
5. **Retest crowded fights.** Repeat 20 selected pairs on 12,500 fresh positions each. Zeus + Sun Wukong scored 71.26 in those crowded conditions and 64.92 with both powers off. Their extra interaction was −0.27 points. Only Zeus + Sun Tzu cleared the adjusted screen for 20 tests, with a **negative** interaction of −1.78. Their attacks can cover the same victims. The trial did not measure wasted damage. No tested pair showed a repeatable oversized positive interaction under these scripts.
6. **Check the rarest triggers.** After another 15,000 opening cases each for the remaining 14 pairs, three still lacked a joint use. In direct fixtures Hannibal jumped Robin on an edge while Einstein bent Robin’s shot, Heimdall contested a crossing or Genghis Khan struck a surrounded enemy. These three demonstrations check legality and resolution only.

### Assumptions and limitations

The rules for the 73 new fighters start from their short pitches. The simulator chooses one interpretation when the pitch leaves timing open. Orders use the starting board. Deployments and a revival reserve roster slots before combat. New arrivals act next round. A revived fighter retains no available charge. Ordinary movement uses empty cells and surviving movers contest the same destination. Explicit swaps can exchange occupied cells. Forced moves cannot score. Post-move pulls use a common snapshot. Simultaneous claims fail. A target that already reached a back row can be pulled away before scoring.

Quick Draw checks before ordinary hits. Healing and shields precede direct damage. Resolution uses a deterministic card-slot order for tied choices and overlapping effects such as shield theft, redirection and draining. Some skills only get attempted in a narrow situation. For instance, the scripts use Encircle only with the flanking ally present and predict basic attacks or moves with Sherlock. They do not plan coordinated turns ahead or learn to exploit a particular combination. The expanded planner differs from the earlier 17-card test. Changing the pool also changes the available counters.

The separate tests share seeds within each comparison. They are not independent human games. A powerful deck can score well because of its captain, cheap bodies, range, timing or the script’s purchasing preferences. Opponents who adapt, rare chains of three or more cards and deliberate skill sequencing still need human trials. No game length in minutes, mobile readability or player enjoyment was measured.
