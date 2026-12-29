# OUTSCALE · Pantheon · First bot comparison

[Practice handoff](../README.md) · [Frozen rules](../pantheon-1.md) · [Preset lists](../cards.js) · [Trial runner](../trial.mjs)

The General won 82 of 120 games against a simple opponent. With the General on both sides, Giant killers won 64 of its 80 games. Keep the cards frozen while checking how the bot uses each deck.

## How the General decides

The [local referee](../duel.js) owns the deal and pending locks. Practice starts the [General](../general.js) in a [worker](../worker.js) with its seat, own hand, public board and a separate random seed. Both preset lists are public. A human can change an uncommitted move without triggering a new search. Private friend rooms would need a referee on the server.

1. During deployments, sample three possible opposing hands from the announced preset, accounting for the guaranteed captain and deployed cards. Rank legal formations by likely incoming damage and surviving strength. Keep up to eight of our own and five replies per sampled hand. After deployments, compare up to eight plans per side.
2. For each formation pair, simulate simultaneous skill choices with the actual combat engine. A win scores highest. Otherwise compare surviving attack, health, available energy, skill readiness and pressure from Odin’s mark.
3. Use regret matching to give more weight to plans that would have done better against the other side’s choices. The opponent can choose differently for each possible hand. The General plays one distribution across those hands and samples its move. The fixed search limits can miss good plans.
4. After the reveal, reconsider orders from the real board. Compare up to eight plans per side, including passing. In rounds five through eight, look one additional round ahead when each side has at most five legal order plans.

The simple opponent uses the same scoring function. It assumes the rival holds position and passes, chooses the best immediate formation, then reconsiders skills after the reveal.

## Reproduce

Run from the repository root with Node. The original run used v24.2.0.

```sh
node --test outscale/pantheon.test.mjs
node outscale/pantheon/trial.mjs 10
node outscale/pantheon/trial.mjs 20 self
```

Both runs cover all six ordered pairings of different presets. In the first, each pairing gets ten deals. For each deal, swap the two bots while keeping the decks and draws in their seats. Count only the General’s results. In the second, both seats use the General with separate decision streams. Each pairing gets twenty deals, including the first ten from the comparison. Count both seats. Each draw therefore appears twice in the self-play column.

| General’s deck | Against simple bot, wins / draws / losses | Self-play, wins / draws / losses |
| --- | ---: | ---: |
| Giant killers | 40 / 0 / 0 | 64 / 7 / 9 |
| Hold the line | 26 / 4 / 10 | 29 / 12 / 39 |
| Six Mythics | 16 / 3 / 21 | 13 / 9 / 58 |

The comparison averaged 6.72 rounds and self-play averaged 7.02. The General’s 95th percentile decision times were 13.67 ms and 13.75 ms respectively on the local machine. These measure the search function alone. Worker startup, messaging, rendering and phone performance need separate measurement.

## What to check next

- Replay paired openings, tracking David’s deployment, energy gained and spent, missed skills and first knockout. Check whether Six Mythics passes up Mulan or Nightingale when it needs energy.
- Compare another policy on those deals and let a human retry pivotal turns. These results combine the preset, captain, draws and bot preferences. They do not establish human win rates or a cause for the gap.
- Separately, watch a newcomer use practice without coaching. Record their first predicted attack, explanation of a knockout and choice to rematch. Browser automation cannot answer those questions.
