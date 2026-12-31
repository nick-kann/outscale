# Basic attacks through teammates

In v7, a shooter can fire down a row or column from behind any number of allies. Enemy fighters and cover still block the shot. Point-blank damage, signature targeting and arena events are unchanged.

## Forward Volley against melee-heavy decks

The score counts a win as one point and a draw as half a point. Both versions used the same deals and switched seats on Ashen Strand and Laurel Falls. Each version played 240 Hard games and 48 Expert games. The two Tin opponents were Shield March and Werewolf. The other four were Trojan Gambit, Winged Rush, Minotaur and Arthur.

| Bots | Opponents | Games per version | v6 | v7 |
| --- | --- | ---: | ---: | ---: |
| Hard | All six | 240 | 61.5% | 61.7% |
| Hard | With Tin | 80 | 63.1% | 56.2% |
| Hard | Without Tin | 160 | 60.6% | 64.4% |
| Expert | All six | 48 | 45.8% | 71.9% |
| Expert | With Tin | 16 | 31.2% | 59.4% |
| Expert | Without Tin | 32 | 53.1% | 78.1% |

Hard changed little overall, but Forward Volley gained ground against decks without Tin. The Expert increase is large enough to warrant testing more deals before drawing conclusions about competitive balance.

These scores describe six specific matchups. The Expert sample uses only two deals per opponent per map. The deck groups also differ in other fighters, so the split cannot isolate Tin’s effect.

## Reproduce

Run [arena-events.cjs](arena-events.cjs) from the repository root with Node 24.22.3 at `3e704c1` for v6 and at the v7 change for v7. Both use the updated bot lineup, which differs from the [earlier v6 study](board-v6.md). Both seats use Raider. See [results by map and opponent](board-v7-results.json).

```sh
for map in strand valley
do
  node --single-threaded outscale/pantheon/playtests/arena-events.cjs "$map" hard 10
  node --single-threaded outscale/pantheon/playtests/arena-events.cjs "$map" expert 2
done
```
