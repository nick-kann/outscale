# Pantheon v10 · Delayed abilities

Odin's follow-up hit at least one enemy on **32 of 69 marks (46.4%)**, up from **3 of 72 (4.2%)** in v9. A mark counts even if the game ends before the return. Multiple targets count as one successful mark. Across both decks containing Odin, the follow-up hit 39 fighters for 76 total HP in v10. The immediate hit stayed at 3.

## Matched deck scores

Each cell covers 32 games against Wild Hunt and Shield March. A win scores 1 and a draw scores ½. Odin led Forward Volley and Thor led Floodgate. Heavenly Palm used its usual captain and included Odin.

| Deck | Hard v9 | Hard v10 | Expert v9 | Expert v10 |
| --- | ---: | ---: | ---: | ---: |
| Heavenly Palm | 64.1% | 60.9% | 51.6% | 43.8% |
| Forward Volley | 39.1% | 42.2% | 32.8% | 57.8% |
| Floodgate | 21.9% | 25.0% | 26.6% | 29.7% |

The 192 new games averaged 15.23 rounds, compared with 15.31 for the matched v9 games. The two difficulties use the same deals. Forward Volley scored 50% combined, but Expert scored higher than Hard. Check more opponents before drawing conclusions about ranged decks overall. Floodgate remained weak here. The hammer hit on 6 of 47 marks.

## Timing comparison

The earlier trial moved all three returns to Abilities two rounds after casting. Odin dealt 3 on return and connected on 5 of 70 marks. Forward Volley scored 45.3% on both difficulties. V10 keeps the two-round delay for Buddha and Thor. Odin now deals 2 to the row in the next Abilities stage. Bots also stop prioritizing normal sidesteps once that hit is due. The results measure the combined rules and bot changes.

## Deals

Use the board presets in the order Heavenly Palm, Forward Volley, Floodgate, Wild Hunt and Shield March. Move the specified captains to the front while retaining the order of the other cards. Use profiles build, build, defense, rush and defense. For zero-based indices a (0–2) and b (3–4), use seed 18390000 + 100a + 10b + i, with i from 0 through 7. Even i uses Strand and odd i uses Valley. Swap seats for each seed. Give each planner its own public view and seed the planner with the deal seed plus 19 times the round, plus 1 for the opposing deck. Run Hard lookahead and Expert with 672 simulations. Compare against the saved v9 runs on the same deals.
