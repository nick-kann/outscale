# Achilles’ Heel and alternate builds

**Historical pass five.** The current lab uses [three vulnerable tiles](collections.md).

[Play Captain Lab](../board/README.md#build-and-play) · [Original lists](../board/trick-decks.json) · [New variants](../board/formation-decks.json) · [Results](heel-results.json) · [Four new tricks](trick-ideas.md)

**Keep the heel for human testing. Watch the runners.** The Achilles rework left all three team scores within two percentage points of the previous version. The heel itself was rarely exposed. Keep the other ways to beat him. A fast deck scored well even with a substitute captain.

## How to play

The lab replaces the Duel mark. The live game and saved rooms still use v12.

- Achilles faces the opponent’s edge. Basic hits from straight ahead in his row lose 2 damage. At IV he blocks those basics completely. His sides remain vulnerable and his guard does nothing against skills.
- Start on the marked tile directly behind him and target Achilles with a basic. If it lands, it kills through shields. A canceled, dodged or intercepted attack cannot execute him. Ordinary rescue rules still apply.
- His Spear strikes for 4 before melee, either one tile ahead or two tiles ahead with a dash into the open gap. III and IV each restore a spent charge for the next plan.
- **Try Flankers against Phalanx.** With Achilles on D3, Aladdin can jump from E3 to C3. Next round a basic from C3 kills even a fully promoted Achilles. The jump itself gives him a warning. A teammate on C3 blocks the jump. Spear can dash out of melee range if a target and gap are available. Ordinary walking comes too late to avoid melee.

[Mirrored examples](trick-positions.cjs) check both directions. [Rules tests](../../pantheon-legends.test.mjs) cover the shield bypass, interruption, redirect, movement, aimed fire, rank changes and legacy behavior.

## One core, several plans

The three Achilles decks share Achilles, Hook, Leonidas and Florence Nightingale. The other six cards vary. All scores count draws as half. Each column uses the same 32 deals played from both sides, 64 games per row. Hercules matches Achilles’s cost, HP, attack, range and XP class.

| Plan | Old Achilles | New Achilles | Hercules instead |
|---|---:|---:|---:|
| Duel · pull a defender into a fight | 56.3% | 55.5% | 53.1% |
| Phalanx · advance behind shields | 50.0% | 50.0% | 35.9% |
| Breakaway · race a second lane | 75.0% | 73.4% | 63.3% |
| Breakaway · fresh deals | — | 63.3% | 64.8% |

**Phalanx** is the most interesting test of Achilles’s role. He crossed in 19 games. The team did better than Hercules on 14 paired openings and worse on 10, so the size of his advantage remains uncertain. In the original **Breakaway** games he had no active turn in 18 games, including 12 wins. The new sample also points to the speed of the supporting cards. Check whether human opponents can cover both lanes.

**How often can a rival get behind him?** In 1,072 rounds with Achilles already deployed in the three main lineups, there were six legal basic attacks from his heel. Bots attempted four and landed three lethal hits. In 128 additional games against Flankers, there were four opportunities and four lethal hits. Ordinary opponents could still race or attack from another angle. The bot values a legal heel strike and a step onto the marked tile. It has no dedicated multi-round plan for arranging a jump. A human may do better.

| Same three cards | First plan | Second plan |
|---|---|---|
| Hook, Ahab, Piper | Keelhaul · 54.7% · pull and pin | Broadside · 47.7% · group enemies for Thor or Cerberus |
| Odysseus, Mulan, Peter Pan | Trojan · 46.1% · deliver a runner | Stowaway · 47.7% · threaten a close-range ambush |

Hook used his skill in 54 of 64 games in each build. Odysseus used his in 63 and 64. This checks access to the core play. It does not establish that the intended combination won those games. The [previous controls](tricks.md) used older rules. One of the eight preset opponents, Warband, also includes Achilles.

## Method

1,088 Hard bot games include 192 games each for old Achilles, new Achilles and Hercules, 128 against Flankers, 256 with Hook or Odysseus, and 128 fresh Breakaway games. All use the balanced lookahead policy on Valley and Strand. The first set reuses seeds 114000–114031 from the previous study. The repeat uses 127000–127031. These games share openings and are not independent observations.

Reproduce in Bash with Node 24 from the repository root at revision `9cf4b84`. The [trial](heel-trial.cjs) accepts a zero-based shard index and count. The [report](heel-report.cjs) checks every deck, rival, map, seed and seat before pairing.

```bash
suite=outscale/pantheon/playtests
board=outscale/pantheon/board
tmp=$(mktemp -d)
git archive 71f6bf9 outscale/roster-v8.json "$board/*.js" "$board/*.cjs" "$board/roster-v5.json" "$suite/fighter-results.md" outscale/pantheon/{board-abilities,board-v6,collection-ideas}.md | tar -x -C "$tmp"
OLD_CORE="$tmp/$board/core.cjs" node "$suite/heel-trial.cjs" > "$tmp/old"
for batch in all hercules repeat repeat-hercules
do
  node "$suite/heel-trial.cjs" 0 1 "$batch" > "$tmp/$batch"
done
node "$suite/heel-report.cjs" "$tmp"/{old,all,hercules,repeat,repeat-hercules} > "$tmp/results"
diff -u "$suite/heel-results.json" "$tmp/results"
```
