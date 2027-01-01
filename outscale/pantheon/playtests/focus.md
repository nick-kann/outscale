# Captain Lab · Mulan, Commons and captain choices

**Pass three archive.** To reproduce these results, use [revision bf13c4b](https://github.com/nick-kann/outscale/tree/bf13c4b316992bbeaa04304eab00ae6c88320fce). See [pass four](song.md) for Mermaid, Leonardo and the new support comparisons.

[Play the solo lab](../board/README.md#build-and-play) · [Deck lists](../board/focus-decks.json) · [Data](focus-results.json) · [Previous study](mixed.md)

**Review before changing cards.** These 2,240 Hard bot games use the same third-pass rules as the [mixed deck study](mixed.md). The 56 previous Stack games are reproduced here. The experimental removals run in the test script only. Scores are team points per game with half for a draw. Each pair of seats shares a deal. The number of independent openings is at most half the number of games.

**For the next review.** Keep Blackbeard and Sandman as they are. Prioritize testing Mermaid’s positioning and Leonardo’s ability to protect a moving team. Nemo and Holmes scored above 50% with general teammates. Check whether players can use their specialties consistently. All four captain kits are unchanged pending feedback.

## Mulan

The first 56 games gave Stack 43 wins. In those wins Mulan crossed 30 times. She used Flank for 15 of the crossings, including 13 on a repeat use. In 486 rounds with Mulan already on the field, she never received immediate shields from two different teammates in the same round. Her own shield, teammate healing and one teammate’s shield can still combine.

We replayed each round with someone directly ahead of awakened Mulan, keeping both orders and removing just her personal 2 shield for that round. She lost more HP in 44 of 72 such rounds. Across all those rounds her own shield saved a net 79 HP and prevented six knockouts. This measures immediate damage on the original path. It cannot tell us who would win after a different decision.

**A concrete crossing.** In the Valley against Harvest, seed 97002, first seat, Mulan used Flank from C4 to D3 on round 4 and promoted to IV on round 8. On round 13 the square straight ahead was occupied. She used Flank again from F1 to G2 and won. [A mirrored rules test](../../pantheon-commons.test.mjs) shows how Medusa can spend stone to cancel a diagonal finish.

### Separate the effects

Stack brings Mulan, Robin and eight supports. Split replaces the four new supports with David, Billy, Aladdin and Loki at the same prices and rarities. Changing the leader swaps the first two cards. The first and last samples allow a normal shuffle. In the middle sample we chose deals that always start both possible leaders in hand, whichever one leads.

| Deals | Lineup | Leader | Score | Mulan fell | Mulan crossed | With reused Flank |
| --- | --- | --- | --- | --- | --- | --- |
| Original 28 | Stack | Mulan | 76.8% | 14 | 30 | 13 |
| Original 28 | Stack | Mulan without IV reloads | 56.3% | 23 | 17 | 0 |
| Both in hand · 32 | Stack | Mulan | 57.8% | 15 | 22 | 11 |
| Both in hand · 32 | Stack | Robin | 60.2% | 36 | 9 | 0 |
| Both in hand · 32 | Stack | Mulan without III shield | 52.3% | 27 | 15 | 4 |
| Both in hand · 32 | Stack | Mulan without IV reloads | 49.2% | 21 | 11 | 0 |
| Both in hand · 32 | Split | Mulan | 53.1% | 21 | 22 | 14 |
| Both in hand · 32 | Split | Robin | 39.1% | 44 | 6 | 0 |
| Fresh 32 | Stack | Mulan | 69.5% | 10 | 33 | 10 |
| Fresh 32 | Stack | Robin | 64.1% | 25 | 8 | 0 |
| Fresh 32 | Stack | Mulan with just the promotion reload | 67.2% | 11 | 31 | 8 |

**Interpretation.** Removing all reloads cost Mulan’s side 20.5 (9.3 to 31.8) percentage points in the original sample and 8.6 (-1.8 to 19.0) when both heroes started in hand. Keeping the reload on promotion and removing only later refreshes changed the result by 2.3 (-1.2 to 5.9) points in favor of the regular version. Parentheses show approximate 95% intervals for paired differences. The original lead over Robin varied substantially with the deals. Keep the first recharge for now. Test defending that attempt with people before reducing Flank or team shielding.

### Can opponents adapt?

These scores are **for Stack** over 48 games per opponent with fresh, unfiltered hands. Hunters is entirely Common. Van Helsing punishes healing, Wolf and Lupin strip shields, Beowulf can pin a runner. Pins instead combines Medusa’s stone, pulls and displacement.

| Opponent | Stack score | Mulan fell | Mulan crossed |
| --- | --- | --- | --- |
| Commons | 64.6% | 7 | 22 |
| Hunters | 63.5% | 15 | 18 |
| Pins | 66.7% | 14 | 14 |

Both defenses defeated Mulan more often, but teammates could still win. A good next test is a second human player holding a charge until the winning diagonal is available. Check if that leaves a different row undefended.

## Commons in mixed decks

Each candidate started in hand for 64 Hard games. Two teams led by Ares or Arthur rotated the same slot. The comparisons match energy, starting HP, attack and range. Keep games spent on the bench in the score. The previous [16-game Normal screen](mixed.md#all-45-commons) used different decks, so differences between studies cannot be attributed to a single change.

| Ally | Team score | Recruited | Had a turn | Casts |
| --- | --- | --- | --- | --- |
| Blackbeard | 50.8% | 49 | 44 | 38 |
| Cyclops | 39.1% | 49 | 45 | 30 |
| Sandman | 46.9% | 64 | 64 | 56 |
| Jack Frost | 46.1% | 64 | 64 | 22 |
| Van Helsing | 55.5% | 64 | 64 | 59 |
| Spartacus | 50.8% | 64 | 64 | 32 |
| Pied Piper | 50.8% | 58 | 58 | 56 |
| Aladdin | 50.8% | 56 | 56 | 28 |

- Broadside hit more than one enemy on 10 of 38 casts and dealt 86 HP of damage. The paired score difference from Cyclops was 11.7 (-3.5 to 26.9) points.
- Sleep Dust targeted a basic order on 39 of 56 casts, left a sleeping opponent at round end 15 times and did neither twice. A basic order can also be disrupted by other effects. The difference from Jack Frost was 0.8 (-16.9 to 18.4) points.
- The very low scores from the first screen did not persist. Keep these abilities for now.

## Captains in decks built around them

Each plan played the eight original opponents on both maps, with both seats, for 32 games per leader. The alternate leader was already in the deck. Swapping the top two cards preserves the ten fighters, starting hand members and draw pile on these selected deals. The alternate may also change XP class. Try each plan in the lab by selecting its named preset, then making the second card captain.

**Leading** and **alternate** give team scores. The other columns count games with the intended captain leading. Used means at least one signature cast. Planning at IV requires a turn after promotion. A fighter promoted and defeated on the same turn never gets one.

| Leader | Plan | Leading | Alternate | Used | Fell | Reached IV | Planned at IV |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Leonardo | Workshop | 37.5% | Santa 34.4% | 7 | 23 | 5 | 3 |
| Leonardo | Switchyard | 57.8% | Mulan 81.3% | 9 | 24 | 6 | 6 |
| Mermaid | Crossfire | 29.7% | Robin 32.8% | 4 | 29 | 6 | 6 |
| Mermaid | Undercurrent | 42.2% | Napoleon 29.7% | 3 | 23 | 1 | 1 |
| Holmes | Manhunt | 23.4% | Odin 34.4% | 30 | 21 | 12 | 11 |
| Holmes | Decoy | 53.1% | Hook 59.4% | 31 | 16 | 11 | 10 |
| Nemo | Periscope | 23.4% | Athena 39.1% | 8 | 10 | 8 | 8 |
| Nemo | Regatta | 45.3% | Aladdin 53.1% | 5 | 16 | 13 | 12 |

**How much did the leader add?** Switchyard and Decoy cleared 50% with Leonardo and Holmes respectively, but both scored higher under the alternate captain. Neither of the other two original leaders broke 50% in these decks. All eight paired intervals include zero with just 16 deals per pair. Treat this as a reason to test how each plan works in human hands.

### Shared decks as a comparison

We also tried the same leaders and two reference captains in the Ares and Arthur teams. Each candidate leads with those nine cards as partners for 64 games. Jack Frost is a 2-energy Commander and Hannibal a 3-energy Conqueror.

| Captain | Score | Used | Fell | Reached IV | Planned at IV |
| --- | --- | --- | --- | --- | --- |
| Frost | 45.3% | 28 | 42 | 10 | 9 |
| Hannibal | 44.5% | 23 | 29 | 21 | 19 |
| Holmes | 53.1% | 64 | 39 | 30 | 29 |
| Leonardo | 46.1% | 14 | 48 | 8 | 8 |
| Mermaid | 43.0% | 4 | 46 | 5 | 5 |
| Nemo | 52.3% | 30 | 35 | 37 | 31 |

### What actually triggered

The following counts combine only the two tailored decks led by each subject, 64 games per captain. The bots have access to legal team orders and public information. They do not follow a scripted strategy. Low usage may show where their planning fails. The rules tests check selected plays directly.

**Leonardo da Vinci.** Workshop puts a shooter in his row with Santa healing survivors. Switchyard uses Pulley to move a waiting runner past a blocker, with Baba for a second reposition. Pulley was available on 365 of 452 turns. He cast it 18 times and moved a partner 18 times. Across 38 turns without casting he granted row shields. His starting 3 HP and the passenger’s need to Hold make it costly to set up. Try the tested Workshop position with Leonardo on B3 at III, Santa on A3 and a wounded David on D3 surviving Robin’s shot from F3.

**The Little Mermaid.** Crossfire aims to fire a ranged basic early and pull the shooter to safety. Undercurrent uses Napoleon, Frost and Cheshire to turn retreats and sidesteps into protection. Undertow was available on 65 of 409 turns. She cast it 10 times. A partner ordered a basic on 7 of those casts. Only 3 produced an actual linked IV attack after a successful pull. She starts at 3 HP and must stay behind her patient. Try Mermaid at B2, Robin at D3 and an enemy at F3. A successful IV pull with a shot deals 4 in the rules test.

**Sherlock Holmes.** Manhunt threatens lanes with Odin and Thor. Decoy uses runners to force a response. He matched 93 of 147 opposing orders. Deduction dealt HP damage on 61 casts. An early wrong call spends the only charge until III. At IV he can try every round. In the Manhunt test predicting Skill catches Mulan dashing off Odin’s mark. A normal step avoids Deduction but happens too late to evade the mark.

**Captain Nemo.** Periscope combines Athena’s banked shield with row changes and ranged teammates. Regatta rushes different runners to midfield for Conqueror XP. Dive was available on 511 of 538 turns and used 13 times. At IV he started 13 rounds with banked shield, ordered 10 boosted basics and damaged an enemy on 5 of them. Dive changes rows without advancing. The payoff requires a target in range on the next turn. The Periscope test dives from B2 to B4, then fires at D4 for 5 and readies Dive.

## Reproduce

[Runner](focus-trial.cjs) · [Report builder](focus-report.cjs) · [Preset decks](../board/captain-decks.json) · [Captain rules](../captains.md)

From the repository root with Node 24, use the commands below. The runner uses the balanced Hard bot, both seats and both maps. It checks the fast exchange against the recorded board, progress and winner every round. Search and resolution both see the same experimental Mulan changes, applied only to the tested side. To parallelize, append the shard index and shard count to the runner, writing one file per shard such as race-0 to race-3 instead of race.

```sh
set -e
suite=outscale/pantheon/playtests
tmp=$(mktemp -d)
for mode in race audit fresh counter allies captains builds
do
  node "$suite/focus-trial.cjs" "$mode" > "$tmp/$mode"
done
node "$suite/focus-report.cjs" "$tmp" > "$tmp/results.json"
diff -u "$suite/focus-results.json" "$tmp/results.json"
REPLAY=Stack/97002/0 node "$suite/focus-trial.cjs" audit
```

The replay key is role/seed/seat. The report checks matched deals, counts and the earlier Stack scores. The descriptive intervals average each deal’s two seat differences, then use a Student t interval over deals. They do not account for selection of weak cards, multiple comparisons or bot play style. The same bots can repeat the same mistakes even across hundreds of games.
