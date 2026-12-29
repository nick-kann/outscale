# OUTSCALE · Can melee beat a ranged army?

[Board rules](../board-design.md) · [Signature cards](../collection-ideas.md) · [Original 90-fighter study](full-roster.md) · [Stats](fighter-results.md)

**Yes, against a ranged team that sets up to defend.** On the same opening deals against Robin Hood’s original ranged deck, The Tortoise’s team scored **65.4** with a coordinated advance and **32.4** with the old rush script. A ranged player who moved up early and fired whenever possible reversed the matchup. The melee team scored **34.7** against that plan.

These are scores per 100 simulated games. A win is worth 1, a draw ½ and a loss 0. Keep the 7×7 board, ten distinct cards each, five living fighters each, three energy per round banked to nine, round-12 recruitment cutoff and round-20 finish. Use the five revised signatures below. No base stats or ranged attacks were weakened.

## A deck to play

**Captain — The Tortoise.** Bring Tin Woodman, Leonidas, Athena, Frankenstein’s Monster, Werewolf, Invisible Man, Joan of Arc, Florence Nightingale and Hercules. Everyone’s basic attack is adjacent only. None of their signatures deals damage at a distance. Healing and shields can still reach allies.

1. **Recruit for the first three rounds.** Buy durable bodies as they become affordable. Hold the starting row and keep several files open. Cover a runner two steps out before its approach closes the recruitment square.
2. **Advance together around round four.** In a separate check, an average of 3.59 fighters could act that round and 3.58 had straight advances queued. Use more than one file. Avoid leaving the entire group in a tight cluster.
3. **Run through an opening.** Let one fighter occupy a guard. Keep moving a teammate with a clear path to the line. Take a fight when blocked, about to be knocked out or stopping an immediate crossing. Protect a runner with Athena or save Invisible Man’s step for a dangerous square.

The old rush comparison changes purchasing, placement and orders as well as timing. To separate them, keep the same deck and change one instruction at a time. Against the original ranged defense on a separate set of 2,800 games per row, releasing on round four scored 61.6. Releasing on round two scored 59.5, waiting until round six scored 45.3, attacking whenever possible scored 54.5 and favoring adjacent deployments scored 57.7. The two-point timing difference is small. A coordinated push matters more than a mandatory launch round.

### One actual finish

Use A–G from left to right with the melee home row at 7. These are selected turns from a win in the validation set, seed `20400000006`, melee in the first seat.

- **Round 3.** Leonidas and The Tortoise wait on A7 and B7. Werewolf and Frankenstein’s Monster occupy F7 and G7. Robin faces the right flank from G2.
- **Round 4.** All four advance. Athena enters on E7.
- **Round 7.** Athena shields Werewolf. Robin’s special leaves Frankenstein’s Monster on G3 with one heart. Werewolf reaches F3.
- **Round 8.** Frankenstein’s Monster and Robin trade attacks. The monster falls. Werewolf survives Captain Nemo’s shot and reaches F2.
- **Round 9.** Robin hits Werewolf, who survives with three hearts and crosses on F1. The melee side wins.

This example was selected to illustrate the plan. The full results include losses and draws.

## When ranged players adapt

Each cell below uses 2,000 new shuffles played from both seats. Scores belong to The Tortoise’s team. Each row is a fixed opposing deck with the captain listed first. See the [earlier lineups](full-roster.md#decks-to-reproduce) and [earlier counters](full-roster.md#can-an-opponent-adapt-without-a-nerf).

| Ranged opponent | Defend | Intercept sooner | Advance and fire |
|---|---:|---:|---:|
| Robin Hood, original range | 65.4 | 54.6 | 34.7 |
| Tin Woodman, Zeus and Sun Tzu | 64.2 | 54.9 | 34.8 |
| Robin Hood, cheaper shooters | 74.3 | 67.6 | 46.6 |
| Headless Horseman, Zeus and Sun Tzu | 64.1 | 54.8 | 34.8 |
| Zeus with Einstein | 61.0 | 51.1 | 27.8 |
| Equal-weight average | **65.8** | **56.6** | **35.7** |

**Defend** uses the original guard script. **Intercept sooner** moves some defenders farther out and reacts earlier to approaching files. **Advance and fire** recruits for reach, stages one step out, advances from round four and attacks when a target is available unless it can cross. These are different scripts chosen before the match. The bots cannot see hidden orders.

A second all-melee option uses Werewolf as captain with Tin Woodman, Miyamoto Musashi, Beowulf, Leonidas, The Tortoise, Buddha, Hannibal Barca, Bigfoot and Hercules. It advances as soon as possible. It scored 66.1, 51.4 and 44.1 across the same three columns. **The early ranged advance remains the tough matchup.** The short-range support trial with Ra scored 42.5 against it.

### Does this depend on five opponents?

A separate check generated 100 more distinct decks. Each drew four or five of Robin Hood, Blackbeard, Napoleon, Apollo and Odin. Half added Zeus. The rest came from a pool of twenty supporting fighters. Each deck faced the same melee ten in 100 shuffles from both seats for each plan.

| Opposing plan | Melee score | Decks against which melee scored above 50 |
|---|---:|---:|
| Defend | 73.3 | 100 of 100 |
| Intercept sooner | 62.2 | 95 of 100 |
| Advance and fire | 43.4 | 18 of 100 |
| Both use the same coordinated advance | 57.1 | 93 of 100 |

Treat these as checks across a chosen pool. The results share decks and shuffles. The sample does not predict which decks people will build. The scripted defender and a human choosing when to leave cover may play very differently.

## Five signature changes

Use these in the shared-board design. Keep the earlier study and frozen lane beta as historical comparisons. The [card table](../collection-ideas.md) has the current wording.

| Fighter | Adopted change | What happened in the test |
|---|---|---|
| Hannibal Barca | Vault a friendly or enemy blocker on A, B, F or G. Stop short of the goal. | Use rose from 0.17% to 15.08% of deployments. |
| Anubis | Return one fallen ally with 3 hearts and its charge spent. | Score rose from 47.52 to 48.76. |
| Headless Horseman | Pursuit triggers if the wounded target finishes on a different square in any direction. | Effective triggers rose from 67 to 1,303 in 20,000 starts. |
| Pied Piper | Pick the target and mark. Preview the landing and keep the chosen target after movement. | Score rose from 44.20 to 47.66. The bot also became more selective. |
| Albert Einstein | An adjacent ranged ally gets +1 basic reach and can ignore intervening fighters and cover for that shot. | Use rose from 0.97% to 22.70%. Score slipped from 48.04 to 47.38. |

For each row, force the named fighter into one random deck slot, exclude it from the rival deck and play 20,000 matched deals with the old and revised rules. All five changes are enabled together for both sides on the second pass. These are deck comparisons and include any other revised cards drawn. The Piper bot projects the pull from current positions and avoids moving the rival closer to victory. The actual preview needs a human usability test. The retest fixed a simulator error that checked the wrong unit when deciding if Einstein could help. His script can still interrupt a good move. Check whether people can identify when to skip the shot.

## Test record

- Screened formation, recruitment, movement and attack policies, then searched for lineups against the original and Tin Woodman defenses. Used separate deals to search for responses to the early ranged advance.
- The final fixed-deck comparison covers six challenger plans × five lineups × eight rival plans × 4,000 games, or 960,000 games. The 100-deck check adds 80,000. Search results are excluded from both counts. Per-cell sample sizes count seat swaps. The same seeds recur across comparisons.
- The cheaper shooter deck is Robin Hood, Sun Tzu, Napoleon Bonaparte, Blackbeard, Apollo, Captain Nemo, David, Werewolf, Tin Woodman and Mulan. The Zeus deck adds Einstein, Ra, Apollo, Sun Tzu, Blackbeard, Tin Woodman, Napoleon, Robin Hood and Leonidas. The other three decks come from the earlier study.
- The counter uses no newly buffed card. The results support a change of tactics. They do not establish that the five buffs caused the improvement. No nerf is recommended.
- **Next playtest.** Give the same opening to two people, swap sides and let the ranged player try the early push. Check whether the melee player can identify a second route without coaching and whether both can explain the crossing.
