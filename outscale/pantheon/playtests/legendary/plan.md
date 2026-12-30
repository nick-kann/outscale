# Legendary trial design

This Node-only study uses the 90-fighter board engine from OUTSCALE main at 7d8efcd. The variant is pantheon-board-90-v2-six-r1. It changes the six signatures and their order priorities inside the test process. No prices, health, basic attack, hand, energy, scoring, Mythic rules or live assets change. All matches go through board validation and the same exchange used for search. The adapter fails if the pinned engine's source hooks change.

## Trial rulings

- **Hercules** hits for 3. A second enemy immediately behind the target on the planning board changes the attack to 4 and 1, with no push. Otherwise surviving targets can be pushed one cell in the original direction after normal moves, before traps and scoring. Blocked pushes fail. Their position after moving is the starting point for the push.
- **Athena** needs two distinct teammates in reach 2. Her first shield of 3 expires this round. If both targets survive and finish orthogonally adjacent on the field, the second gets 2 for the following round. The second shield cannot save someone this round.
- **Hermes** takes a neighboring ally one to three lanes sideways, preserving relative positions. Two orders and two initially empty destinations are required. A contested landing cancels the pair. The ally keeps its charge.
- **Heimdall** can aim at any empty legal tile on his home edge, including a threatened one. Opposing movement into the same cell cancels both moves. A wrong guess can take him all the way back. He cannot block two goal cells at once.
- **Ares** selects one or two enemies in circular reach 2. Heart loss dealt or received during the opening exchange counts for 2, both count for 3, neither for 0. Full shields deny the corresponding trigger. Resolve both Ares from one snapshot, before rescues. Later traps and delayed attacks do not count.
- **Hades** uses up to two different vacant death squares and the fallen allies’ printed range, line of sight and basic damage capped at 2. Both shades can target the same enemy. They fire in the volley and occupy no fighter slot. No movement, crossing, new charge or revived body. A revived ally's grave is retired. Fresh deployments on a grave block its shot. Only actual casualties leave graves.

## Reading the trials

A win earns 1 and a draw 0.5. Rates are points per 100 games. Each deal plays both seats. Both seats share a single deal for the uncertainty calculation. Uncertainty uses paired differences across distinct deals. Intervals are approximate and unadjusted for multiple comparisons. The first pass ranks combinations for further testing.

The broad screen and controls use the league's fast public-information planner with revised local preferences for the six abilities. Redraws and search decisions are deterministic given the seed and seat. Captain alternates between nominated partners. All opening duos are guaranteed in hand, with eight other distinct cards at random. Each rival has a random deck. The three styles rotate over all nine matchups. In the full-screen fighter rows both decks contribute. A card gets credit for the result even if never drawn, so these scores describe decks. Charge use is measured among deployments. A joint use only means both charges were spent in the same match.

The draws are reproducible with the integer mixer in run.cjs. Base offsets are 10 million for the initial screen, 20 million for the expanded screen, 40 million for the signature comparisons, 50 million for validation, 60 million for Hard, 70 million for extra-use tests, and 80 million for fixed opponents. Indexing and style rotation are in run.cjs. Matchups, exact deck lists and local tactics are in match.cjs and lineup.cjs.

## Reproduce

Run `bash outscale/pantheon/playtests/legendary/reproduce.sh` from a checkout with the original 7d8efcd commit available, Bash, Node 24 and Python 3. Pass `--smoke` to check a small sample. The script unpacks the pinned v2 sources under the ignored board build directory and runs the historical adapter there. A full run uses four processes and recreates the raw tables and local HTML explorer. Keep the adapter out of the v3 release.

For current rules, run `node --test outscale/pantheon-legendary.test.mjs` and see the [viewer-safe fixtures](../effect-fixtures.json). The [current engine](../../board/RULES.md) owns all playable behavior. The historical selection weights and score calculations are in [trial](trial/).

- **Screen** covers all 4,005 unordered duos at 18 independent deals and two seats. **Extra** adds 72 more deals to all 519 duos involving a rework. The first 36 games are included once in the pooled 180. Roster scores and ability event counts use only the initial screen.
- **Compare** forces the fighter as captain and excludes their mirror. For each fighter play 1,800 new deals in both seats twice, changing only that signature and its local selection weights. The other five reworks stay enabled. A focus on the captain can magnify weak starts.
- **Lineup** tests eight deliberately assembled lineups against eight fixed rivals, each on 144 deals in both seats. The first two cards in each test lineup are guaranteed, with the captain alternating. These are full-deck matchups and may be quite sensitive to bot strategy.
- **Confirm** draws 432 fresh deals per selected duo. Each deal runs from both seats with both charges, just the first, just the second, and neither. A disabled charge starts spent upon deployment. The fighters retain their ordinary stats and actions. Interaction is both minus first only minus second only plus neither. A large joint score can come from one excellent fighter.
- **Hard** uses the playtest lookahead planner on 72 more deals in both seats for each of four duos, followed by two more duos at offset 96 million. It tests sensitivity to stronger play. The small sample limits conclusions.
- **Stress** runs 432 deals per duo with more aggressive charge use for all six new fighters and earlier consideration of Hermes. **Relay** uses 1,800 new deals in both seats with Hermes as captain, excluding his mirror. Compare the standard priority to starting spent, then to considering Hermes first with a higher priority for his move. The last test uses a seed offset of 90 million.

The published examples contain viewer-safe orders, events, steps and results. Unit coordinates use zero-based row-major indexing. The 44 fixture exchanges compare search and playback results, including reflected counterexamples. All matches check the five-fighter cap, occupied tiles, valid health, and charge reuse.

These results use simultaneous plans, the 7 by 7 board, ten-card decks, a five-fighter cap, recruitment through round 12 and a final round of 20. The historical adapter only supplies research behavior. The v3 release also handles guest coordinates and prevents a missed or redirected punch from clipping a secondary target.
