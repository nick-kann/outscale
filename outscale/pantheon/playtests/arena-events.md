# Can map events balance Forward Volley?

[Board v5 rules](../board-design.md#arena-events) · [Decks and simulator](arena-events.cjs) · [Win, draw and loss counts](arena-events-results.json) · [Earlier counterplay study](counterplay.md)

**Forward Volley still dominates melee-heavy decks.** On Hard, Ash Storm lowered its score by 5.4 percentage points. Rising Ridge raised it by 2.1 points in these deals. Giving both maps equal weight puts Volley at 83.8%, down just 1.7 points from 85.4% with events off. A player can use the storm to close a gap, but both armies lose basic attacks and both can reposition. The ridge can also push an advancing melee fighter away from a target.

## Results with the v5 roster

All scores are from Forward Volley’s side. A win earns one point and a draw earns half. Parentheses show wins, draws and losses. Each column uses the same deals and both seats. The Expert sample has only two deal seeds, so treat it as a check on direction. These are bot matchups against a particular set of opponents. They cannot predict a human win rate or establish that a small map difference will persist.

| Opponents and games per column | Events off | Ashen Strand | Laurel Falls |
|---|---:|---:|---:|
| Hard against all six, 120 | 85.4% (102–1–17) | 80.0% (95–2–23) | 87.5% (104–2–14) |
| Hard without Tin, 80 | 91.3% | 86.9% | 92.5% |
| Hard with Tin, 40 | 73.8% | 66.3% | 77.5% |
| Expert against all six, 24 | 95.8% (23–0–1) | 83.3% (19–2–3) | 93.8% (21–3–0) |
| Expert without Tin, 16 | 100.0% | 93.8% | 90.6% |
| Expert with Tin, 8 | 87.5% | 62.5% | 100.0% |

Only Shield March and Werewolf include Tin among the six decks. Their other cards differ too, so the split cannot isolate his effect. His plate reduces direct damage by two on the first round a distant hit lands. Once spent, it cannot protect the next advance. The table below also checks Riveted Line, a mixed preset with Tin and four range-three fighters. It sits outside the six-deck average.

| Hard opponent, 20 games per column | Events off | Ashen Strand | Laurel Falls |
|---|---:|---:|---:|
| Shield March | 80.0% | 77.5% | 87.5% |
| Trojan Gambit | 90.0% | 100.0% | 100.0% |
| Winged Rush | 95.0% | 85.0% | 95.0% |
| Werewolf | 67.5% | 55.0% | 67.5% |
| Minotaur | 90.0% | 82.5% | 80.0% |
| Arthur | 90.0% | 80.0% | 95.0% |
| Riveted Line | 50.0% | 65.0% | 42.5% |

**Playing the presets.** For Forward Volley, summon Robin Hood on round one. Put a second shooter in a neighboring lane so both can hit the same defender. Save Robin’s signature for a wounded target. Once a lane opens, send a fighter through. On Ashen Strand, use the storm to advance or spend a signature. On Laurel Falls, avoid ending the warning round in column D if a push would undo your advance.

Against Volley, try Riveted Line. Bank at least one of the first three energy so Tin can enter on round two for four. Let him absorb the first distant volley while Robin or Blackbeard attacks from a separate lane. The matchup varied by map. A good result from one mixed preset leaves the broader melee problem open.

## Earlier experiments

These separate prototypes changed several rules together. Their scores cannot be attributed to the weather alone. Board v5 keeps the existing fighter stats, signatures, shot angles and adjacent damage.

- **Straight shots and fighter changes.** An experimental build required a clear row or column for ordinary basics, reduced adjacent damage by one for shooters, raised Apollo’s cost to five and shortened Blackbeard and Napoleon to range two. It kept Odin and Zeus at range three. Other changes included selected melee health and attack increases, stronger pulls, protection, lunges and attacks against clusters. With events off, Volley scored 57.2% in 264 Hard games and 59.4% in 48 Expert games against the six decks. In the 176 Hard games without Tin it scored 57.4%.
- **Shot angles mattered.** Letting only Odin and Zeus aim freely again raised Volley from 58.3% to 69.6% in the matched 120-game Hard subset. The analogous 24-game Expert check moved from 62.5% to 72.9%. This comparison changed aiming while keeping their reach at three.
- **Event variants.** On the same 120 Hard games with the experimental roster and straight shots, Volley scored 58.3% with events off, 58.3% with a range-one storm, 54.6% with all basic attacks suspended and 51.3% with a walkable ridge and push. A ridge that only blocked crossing shots scored 60.8%. The 24-game Expert storm check went from 62.5% with events off to 58.3% with basics suspended.
- **Watch individual picks and heavy decks.** A different earlier setup shortened all four of those shooters, including Odin and Zeus. Adding a one-damage penalty to distant basics every fourth round moved teams with a single original shooter from 52.1% to 43.8% in 72 Hard games. Winged Rush moved from 34.5% to 43.0% in 100 games and a heavy stack from 55.8% to 58.3% in 60. Repeat those three checks on any proposed rules change.

**Next experiment.** Test straight basic shots alone on the current maps, then add the adjacent penalty separately. Repeat on fresh deals against decks with and without Tin. Compare decks with one shooter, Winged Rush, heavy stacks and average rounds before changing the roster. Track crossing wins and draws separately. A lower Volley score caused by more draws could still mean slower games.

## Reproduce the v5 comparison

Use commit `63e3871` for this historical baseline. See the [v6 results](board-v6.md) for the current comparison. Run from the repository root with Node 24.22.3. The [runner](arena-events.cjs) reads the game presets, uses Raider on both sides and resolves every order through the board engine. Hard uses lookahead. Expert uses 672 simulations. Each opponent gets ten Hard deals or two Expert deals starting at 9400000, hashed as in the earlier [counterplay trial](counterplay.cjs). Decks, hands and planner seeds follow the player on the return leg. The control omits the map. The melee group includes three presets and three custom decks named for their captains. The rows share deals, so avoid treating the games as independent trials.

```sh
for arena in none strand valley
do
  node outscale/pantheon/playtests/arena-events.cjs "$arena" hard 10
  node outscale/pantheon/playtests/arena-events.cjs "$arena" expert 2
  node outscale/pantheon/playtests/arena-events.cjs "$arena" hard 10 riveted
done
```

The commands reproduce the v5 comparison only. The earlier experiments used temporary changes to a v4 copy and are recorded here as historical findings.
