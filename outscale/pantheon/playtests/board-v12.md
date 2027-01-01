# Pantheon v12 · Movement before ability damage

[Rules](../board/RULES.md#ability-order-in-v12) · [Earlier delayed ability tests](board-v10.md)

**Rush scored 66.4% with v12 and 68.8% with v11** on the same 64 matchups. Hard and Expert moved in opposite directions. This small sample gives no clear evidence that moving first makes rush stronger overall. Winged Rush scored 14 of 16 on Hard and 9 of 16 on Expert in v12. Check more deals and opponents before deciding on nerfs.

## Matched scores

Each row shows points earned by the rush deck. A win counts as one point and a draw as half. The rows describe overlapping groups of games.

| Group | Games per version | v11 | Prototype | v12 |
| --- | ---: | ---: | ---: | ---: |
| All | 64 | 68.8% | 70.3% | 66.4% |
| Hard | 32 | 67.2% | 78.1% | 78.1% |
| Expert | 32 | 70.3% | 62.5% | 54.7% |
| Winged Rush | 32 | 75.0% | 78.1% | 71.9% |
| Wild Hunt | 32 | 62.5% | 62.5% | 60.9% |
| Against Forward Volley | 16 | 62.5% | 62.5% | 62.5% |
| Against Heavenly Palm | 16 | 68.8% | 78.1% | 78.1% |
| Against Shield March | 16 | 59.4% | 53.1% | 53.1% |
| Against Floodgate | 16 | 84.4% | 87.5% | 71.9% |

The original 128 games compared v11 and a temporary movement-first prototype. The follow-up ran 64 games on the implemented v12 rules. The prototype approximated several interactions. V12 checks Wukong's clone rows and Sun Tzu's pair after movement, preserves damage from Ahab's own pull and resolves movement triggered by a knockout. Seven outcomes changed from the prototype.

V11 had 43 rush wins, 19 losses and 2 draws. V12 had 41 wins, 20 losses and 3 draws. Rush improved in 5 paired games and worsened in 7. Average length went from 13.06 to 13.16 rounds. These are selected bot matchups. Both sides and difficulties reuse deals, so the results have limited coverage of opening hands and human strategies.

## Deals

Use the preset order in [menu.js](../board/menu.js). Rush indices are 11 and 1. Opponent indices are 6, 4, 7 and 9. Keep the listed captains. Use the rush profile for both rush decks, build for Forward Volley and Heavenly Palm, and defense for Shield March and Floodgate.

For each pairing use deal seed `84214 + 100 * rushIndex + 10 * opponentIndex + i`. Use Ashen Strand for i = 0 and Laurel Falls for i = 1. Swap seats for each deal. Use each bot's public view, its own deck and a planner seed of `dealSeed + 19 * round`, adding one for the opponent of rush. Run Hard lookahead and Expert with 672 simulations. Use the engine and planners from commit `85c32eb` for v11.
