# OUTSCALE · Pantheon V1

**First playtest rules · 28 December 2026**

**Historical rules.** Use [`pantheon-1`](pantheon-1.md) for new duels. This sheet preserves Stone Copy for replaying the original games.

These rules and numbers remain provisional. Two Astra pilots completed [opposed paper duels](playtests/paper-duels.md). Human playtests and automated balance simulations are still open. The [design review](design-review.md#version-1) explains the alternatives and the [working concept](concept.md) covers the wider product.

> Pick eight different fighters and name a captain. Start with the captain and two random cards. Play one, keep two and draw one before the next arrival. Spend the energy your fighters bring or save it. Everyone strikes together. After five arrivals, the last team alive wins.

## Build eight and field five

Choose **any eight different fighters** from the available collection. There is no deck budget, required energy total or rarity limit. The [90-fighter rarity proposal](roster.md) groups collectible cards. The same deck rules apply to every tier.

Name any fighter captain. Reveal both captains together after deck lock. Your captain starts in your hand with two uniformly random teammates. Keep the rest of your hand and deck order private. You can field the captain immediately, save them or leave them out. They receive no stat bonus. Both players can bring the same cards.

Start with the neutral Colosseum. There is no mulligan. All three choices are always legal.

| When | Cards in hand | Action |
|---|---|---|
| Round 1 | Captain and two random teammates | Deploy one and keep two. |
| Rounds 2 through 5 | Keep two and draw one at the start of each round | Deploy one and keep two. |
| Round 6 onward | No further draws | Fight with survivors. |

You see seven cards. Five fight, two finish in hand and one stays undrawn.

## One energy pool

The team starts empty. **Only fighters you actually deploy bring energy.** Add the printed gain when both players reveal their placements. You can spend it immediately on any ready friendly fighter, including the new one. Carry unused energy forward up to **6**. Anything above 6 is lost when you gain it. Defeats never refund or remove energy.

Show gains as **+0** through **+5**. Preview “2 → 6 energy, 1 lost” when a player selects a +5 with 2 saved. Show both pools publicly after the reveal. There is no other income during the five arrivals. From round six, both teams gain 3 each round, still capped at 6.

For example, Hercules brings 1 energy and his skill costs 3. If you open Wukong (+0) then Hercules (+1), both can attack but you cannot order the extra hit yet. If you open Leonidas (+4) and spend 2 on his shield, Hercules brings you to 3 on arrival. He can use the extra hit immediately against a foe in his column.

## The exchange

1. **Place.** Each side has front and rear rows across three shared columns. Round one starts center front. From round two, optionally slide one survivor to an empty friendly cell, then deploy to an empty cell if reinforcements remain. No swaps. Reveal both placements together. Positions and wounds persist.
2. **Read.** Basics aim at the frontmost enemy in the same column, otherwise the nearest occupied column. For a center tie a visible arrow points left on odd rounds and right on even rounds, identical on both screens. Show the incoming damage and any automatic arrival effects. Lock targets. Excess damage is wasted.
3. **Order, starting on round one.** Privately queue up to two affordable skills from different fighters or pass. Lock and reveal together. A used skill rests next round and returns the round after. An automatic arrival effect happens once, for free, only on entry. Skip a window when both sides publicly have no legal order.
4. **Resolve.** Determine legal targets from the revealed position. Heal up to maximum HP, apply shields, suppress basics, then intercept. A shield absorbs damage from the combined total this exchange. Only the largest shield applies. All remaining basics and skill damage land together, including hits from fighters taking lethal damage. A suppressed basic leaves the skill intact. Remove casualties, then award survivor bonuses.
5. **Finish.** A side wiped before the fifth arrival still gets its next recruit. From round five, a single surviving team wins and a double wipe draws. If both teams survive round seven, all survivors lose 1 HP through shields. Repeat with 2 on round eight. Check victory after each pulse. Round nine is the last exchange. If both still stand, draw. Offer an immediate same-deck rematch.

Use untimed practice first. For friend rooms try 15 seconds per decision and four seconds of grouped playback. Never show a rival's pending orders.

## Twelve fighters for the first table test

**Gain** is what the fighter brings when deployed. A skill costs the amount in bold. Passive and arrival effects are automatic. The gain on a card stays the same even if its team has no room to store the full amount.

| Fighter | Gain | HP / ATK | Signature |
|---|---:|---:|---|
| David | +5 | 5 / 2 | **2** · Deal 3 additional damage to any enemy with +0, +1 or +2 printed on their card. Highlight eligible targets. |
| Florence Nightingale | +5 | 5 / 1 | **3**, once per duel · Heal another wounded ally for 3. |
| Leonidas | +4 | 7 / 2 | **2** · Shield himself for 2 while in front. |
| Mulan | +4 | 6 / 2 | **2** · Deal 2 additional damage to any front enemy. |
| Robin Hood | +4 | 5 / 2 | **4** · Deal 3 additional damage to any wounded enemy, including the rear. |
| Blackbeard | +3 | 6 / 2 | **4** · Deal 2 additional damage to each enemy in one occupied column. |
| Tin Woodman | +3 | 8 / 2 | Passive · Reduce total incoming skill damage by 1 each exchange. Basics still hit normally. |
| Athena | +2 | 8 / 2 | **2** · Shield another ally for 3. |
| Medusa | +2 | 6 / 3 | **3** · Stop one enemy basic this exchange. |
| Werewolf | +2 | 7 / 2 | Passive · Gain 1 ATK permanently the first time he survives an exchange in which his unsuppressed, unintercepted basic hits a fighter who falls. |
| Hercules | +1 | 8 / 3 | **3** · Deal 2 additional damage to his basic target if it is in his column. |
| Sun Wukong | +0 | 9 / 3 | Arrival · A copy catches the largest basic aimed at his column partner this exchange, then disappears. Alone, he spends the opportunity. |

The copy occupies no cell and earns no kill or revival credit. For equal hits it catches the earlier arrival's attack. Suppression precedes interception. Treatment cannot invalidate a shot aimed at a wounded fighter. Tin's reduction precedes shields. The closing pulse never awards a kill bonus.

## Five more fighters for the Mythic trials

Use the [six Mythic cards and timing](playtests/mythics-v1.md#cards) alongside this table. Odin, Buddha, Grim Reaper, Zeus and Ra bring the test pool to 17. Wukong is unchanged. The [opposed trials](playtests/mythics-v1.md#opposed-trials) restrict paid skills on one side to probe balance. Normal V1 play has no lifetime limit on skill orders. For the next comparison use the [second Mythic draft](mythics-v2.md) in place of all six original Mythic cards, including Wukong above.

## Does the opener change the result?

These hand calculations illustrate tradeoffs. Hold the draw fixed so that both candidate openers are available. Both teams know the enemy captain, but choose their lead before seeing the rival's placement.

### Which fighter should lead?

Suppose your opening hand is David, Mulan and Tin Woodman. The rival shows Hercules as captain. Here is what happens if both players use available damage skills. Hercules brings only 1 energy and cannot afford his skill yet.

| Your lead | If they lead Hercules | If they lead Tin Woodman |
|---|---|---|
| David · +5 | Deal 5, keep 2 HP and 3 energy. | Deal 2, keep 3 HP and 5 energy. |
| Mulan · +4 | Deal 4, keep 3 HP and 2 energy. | Deal 3, keep 4 HP and 2 energy. |
| Tin Woodman · +3 | Deal 2, keep 5 HP and 3 energy. | Deal 2, keep 6 HP and 3 energy. |

David hits hardest if the rival leads with their giant. If they hold him back, David loses his special shot. Mulan can pressure either front line, even through Tin's skill resistance. Tin keeps the healthiest defender on the board. Saving David until the giant appears is a fourth consideration.

### Leonidas first can save the copy

Both players have Leonidas and Wukong. One opens Leonidas and braces. The other opens Wukong. In round two both complete the same column with Leonidas in front. The second player slides Wukong back and braces with their new Leonidas.

| Order | After round one | After round two | Saved energy after round two |
|---|---|---|---:|
| Leonidas → Wukong | Leonidas 6 HP | Leonidas 4, Wukong 9 | 2 |
| Wukong → Leonidas | Wukong 7 HP | Leonidas 4, Wukong 7 | 2 |

The late copy catches a 3-point basic. The early one had no partner. Both guards end on 4, but the first player's Wukong is healthier and their brace is ready again in round three.

### Wukong first can take away an enemy attack next round

Repeat those two orders against Tin Woodman in front, joined by Werewolf behind him in round two. Keep the same brace timing. Both opponents have 2 ATK. In either line Leonidas ends at 5.

| Order | Damage to Tin across both rounds | Fighters remaining |
|---|---|---|
| Leonidas → Wukong | 2 + 5 = 7 | Tin survives at 1 alongside Werewolf. Wukong has 9. |
| Wukong → Leonidas | 3 + 5 = 8 | Only Werewolf remains on the other side. Wukong has 7. |

Giving up the copy bought enough damage to remove a defender. If the rival shows Tin as captain, that line is worth considering. They might lead someone else.

### When Florence can save someone Wukong cannot

Leonidas has 1 HP, his brace is ready and the team has zero energy. Two enemy basics of 3 and 2 are headed for him. Assume no enemy skills. Put the new arrival behind him.

- **Wukong** catches 3. The remaining 2 kills Leonidas. Wukong added no energy for the brace.
- **Florence** brings 5. Spend 3 to heal Leonidas to 4 and 2 on his shield. He takes 3 and survives at 1. Both allies can attack next round.

## First test decks

- **Protect the archer.** Wukong, Athena, Tin Woodman, Robin Hood, Leonidas, Mulan, David, Florence. Compare Wukong, Leonidas and David as captain.
- **Break the formation.** Hercules, Medusa, Blackbeard, Tin Woodman, Robin Hood, Mulan, David, Florence. Compare Hercules, Mulan and Blackbeard as captain.
- **Test the strongest bodies together.** Tin Woodman, Hercules, Wukong, Werewolf, Athena, David, Mulan, Florence. Try the [first five in that order](design-review.md#can-a-team-ignore-energy), then allow free choices. Can the other decks compete without copying that lineup?

The [full example duel](design-review.md#a-full-v1-paper-duel) shows one way to record a game. For each matchup swap pilots and captains, then replay the same opening cards in reverse order. Record unused energy, cap overflow, kills before round three, whether the leading side keeps an extra attacker, the next decision that could swing the game and whether the loser requests another try. Then restore ordinary random draws.

For a quick adversarial test, use the [two fixed draws and rival responses](playtests/deck-playtests.md#duel-one--win-without-pressing-a-skill). Lead Tin into Wukong. Try to win without ordering a skill. Replay with the rival protecting Mulan on round two, then let both sides spend. The [rarity and smaller-deck trials](playtests/deck-playtests.md#when-a-mythic-takes-two-slots) are separate comparisons. Keep the printed fighter stats and the eight-card format for the baseline.

**What would make us reconsider?** Watch for a fixed guard-then-god opening and teams that win on basics and free effects while ignoring skills. Track whether players voluntarily field David or Florence when a sturdier alternative is in hand. Check which skills they had to delay. If one fighter dominates, adjust that fighter first. If many unrelated teams can ignore energy and win, revisit the tradeoff before adding any deck restriction.
