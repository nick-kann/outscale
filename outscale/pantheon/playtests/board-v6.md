# Forward Volley after the v6 changes

[Rules and fighter changes](../board-v6.md) · [v6 game counts](board-v6-results.json) · [v5 event trials](arena-events.md) · [v5 game counts](arena-events-results.json) · [Runner](arena-events.cjs)

Forward Volley came close to even on Hard. Expert still favored Volley in a smaller sample. The four decks without Tin also improved, so counterplay extends beyond Riveted Plate. The decks differ in many ways, which prevents isolating Tin’s contribution.

Scores are from Volley’s side. A win earns 1 point, a draw earns half and a loss earns 0. Counts show wins, draws and losses. Both versions use the same two maps with events enabled, the same deals and both seats. The comparison measures the whole update, including bot evaluation changes. It cannot attribute the improvement to straight shots alone.

| Opponents | v5 both maps | v6 both maps | v6 Ashen Strand | v6 Laurel Falls |
|---|---:|---:|---:|---:|
| Hard · all six | 83.8% (199–4–37) | 54.0% (128–3–109) | 57.1% | 50.8% |
| Hard · without Tin | 89.7% (143–1–16) | 56.3% (89–2–69) | 58.8% | 53.8% |
| Hard · with Tin | 71.9% (56–3–21) | 49.4% (39–1–40) | 53.8% | 45.0% |
| Expert · all six | 88.5% (40–5–3) | 66.7% (30–4–14) | 62.5% | 70.8% |
| Expert · without Tin | 92.2% (27–5–0) | 71.9% (21–4–7) | 62.5% | 81.3% |
| Expert · with Tin | 81.3% (13–0–3) | 56.3% (9–0–7) | 62.5% | 50.0% |

## Opponents on both maps

| Opponent | Hard | Expert |
|---|---:|---:|
| Shield March | 70.0% (28–0–12) | 37.5% (3–0–5) |
| Trojan Gambit | 56.3% (22–1–17) | 68.8% (4–3–1) |
| Winged Rush | 57.5% (23–0–17) | 75.0% (6–0–2) |
| Werewolf | 28.8% (11–1–28) | 75.0% (6–0–2) |
| Minotaur | 55.0% (22–0–18) | 56.3% (4–1–3) |
| Arthur | 56.3% (22–1–17) | 87.5% (7–0–1) |
| Floodgate | 57.5% (23–0–17) | 75.0% (6–0–2) |
| Riveted Line | 65.0% (24–4–12) | — |

The first six form the melee-heavy comparison. Shield March and Werewolf include Tin. Floodgate tests an extra opponent with Poseidon’s new Push or Pull choice. Riveted Line is a mixed preset with Tin. Neither extra opponent enters the six-deck average.

Expert has only two deals per opponent and map. Reversing seats helps check seat bias, but the same starts recur across maps and opponents. These scores give a direction for playtesting. They do not estimate a human win rate or establish that every ranged fighter is balanced. Next, try fresh deals and rush against opponents other than Volley. Track game length alongside draws.

## Mixed decks on Hard

Each of the six shooters took the captain slot with the same nine teammates and the same opposing ten for each deal. Both teams drew the other cards from the remaining 84 fighters, including some with range 2. The captain starts in hand and the bot decides whether to field them. These are deck scores, so the test does not isolate the value of a single fighter.

| Captain | Ashen Strand | Laurel Falls | Both maps (wins–draws–losses) |
|---|---:|---:|---:|
| Robin Hood | 30.0% | 60.0% | 45.0% (18–0–22) |
| Apollo | 35.0% | 57.5% | 46.3% (18–1–21) |
| Odin | 50.0% | 75.0% | 62.5% (25–0–15) |
| Zeus | 70.0% | 65.0% | 67.5% (27–0–13) |
| Blackbeard | 45.0% | 35.0% | 40.0% (16–0–24) |
| Napoleon | 55.0% | 70.0% | 62.5% (25–0–15) |
| All six | 47.5% | 60.4% | 54.0% (129–1–110) |

Zeus, Odin and Napoleon performed well. Blackbeard scored lowest in these deals. Try him in other lineups before deciding whether to adjust him. Each captain saw just ten different supporting lineups, with both seats on both maps.

## Reproduce

Use commit `81e6056` for v6. See [v7 results](board-v7.md) for the change to friendly blocking. Run from the repository root with Node 24.22.3. [The runner](arena-events.cjs) uses Raider on both sides, with lookahead on Hard and 672 simulations on Expert. Deal indices begin at 9400000 for Volley and 6500000 for the captain comparison before hashing. Hand and planner seeds follow each player when seats reverse. For the earlier results, use commit `63e3871` and the [v5 commands](arena-events.md#reproduce-the-v5-comparison).

```sh
for arena in strand valley
do
  node --single-threaded outscale/pantheon/playtests/arena-events.cjs "$arena" hard 10
  node --single-threaded outscale/pantheon/playtests/arena-events.cjs "$arena" expert 2
  node --single-threaded outscale/pantheon/playtests/arena-events.cjs "$arena" hard 10 solo
  node --single-threaded outscale/pantheon/playtests/arena-events.cjs "$arena" hard 10 riveted
  node --single-threaded outscale/pantheon/playtests/arena-events.cjs "$arena" hard 10 floodgate
  node --single-threaded outscale/pantheon/playtests/arena-events.cjs "$arena" expert 2 floodgate
done
```
