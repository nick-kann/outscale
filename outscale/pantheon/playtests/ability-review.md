# Captain Lab · final ability review

[Review checklist](../captains.md#review-checklist) · [Common kits](../commons.md) · [Rares and Legendaries](../legends.md) · [Mythics](../mythics.md)

**Historical review.** [Pass twelve](field.md) implemented the three proposals and tested them on the same openings. Use the [pass eleven checkout](https://github.com/nick-kann/outscale/tree/d9f85525f53980049ce21005f5f13ec4958d6a73) to reproduce the earlier counts below.

**Discuss Wukong’s Awakening first.** Golden Fur rewards waiting to split, even though the decoys help a Conqueror reach midfield and earn that very upgrade. The other flagged upgrades have narrower uses. Keep their base abilities. This review clarified the cards in the solo lab. All combat rules remain on `pantheon-captains-11`.

## Which upgrades earned their place?

We read all 90 kits for a recognizable role, a reason to pick teammates, a payoff after spending a charge, and a response the rival can plan. We then watched four particularly conditional upgrades in 256 Hard bot games. Each count below is games in which the event occurred at least once. These observations measure ability use. The broader balance test is still due.

| Captain | What happened in 64 starts | Recommendation for the next pass |
|---|---|---|
| Sun Wukong | 33 Awakenings. Monte was already spent in 31. **Zero** successful splits at III. At IV, 17 of 26 ascended games saw a new split. | **Change III.** On Awakening, give every current body 1 shield for the next round, even if only Wukong remains. Keep the existing shield for new splits. A split on the promotion turn gets just one grant. No extra split or damage. |
| Paul Bunyan | Reached IV in 33 games. He ordered a basic in 24, had a straight line through two enemies at planning in 6, and cleaved in 5. Both teams brought Ahab and Hook to help line it up. | **Try a wider swing.** Test 2 damage across the three tiles immediately behind the target in place of 3 on the single center tile. Keep shield piercing at III. Check crowded teams for excessive splash. |
| Van Helsing | Reached IV in 37 games. In 32 he had a basic in the attack volley. Only 3 qualified for the extra damage against recent healing. | **Try a second Silver Bolt at IV.** The player can save it for a healer or fire for ordinary damage. Keep the anti-heal bonus under observation against support-heavy teams. |
| Zeus | 27 Awakenings and just 5 Ascensions. All 5 used Chain Lightning again. None had a legal fourth target. | **Keep for now.** A second cast can already hit three enemies for 4/3/2. Check access to IV with cheap charge spenders before increasing damage. Five opportunities tell us little about his ceiling. |

These are proposals. No new shields, hit areas, charges or damage have been applied.

## What to keep and watch

- **The six Mythics.** Keep Reaper’s choice between stored attack and Death Sentence. Odin’s backup aim rewards prediction after throwing. Ra and Buddha give allies positioning decisions even after the signature fires. Preserve Zeus’s relay and Wukong’s hidden identity.
- **Accessible team leaders.** Ahab rewards every friendly pull, even on Hold. Leonidas gives formation protection after Shield Wall. Mulan’s refreshed Flank makes blocking the straight lane risky. Keep [Stack against Pins and Hunters](focus.md) on the human checklist.
- **Specialists.** David’s giant bonuses have zero targets against a deck entirely below 5 energy. Puss has a similar restriction against enemies costing 2 or less. Both can be useful cheap recruits. If testing them as captains, separate games with and without valid targets before judging either card.
- **Support.** Keep Florence’s choice between marching and tending the group, Mermaid’s incentive to stay near attacking allies, and Leonardo’s ability to reposition a shooter. Check actual HP saved, survival and repeated use with different partners. [Mermaid’s earlier comparison](mermaid.md) predates per-charge XP.
- **Trick decks.** Test the experience of defending a crossing against Achilles, breaking Dracula’s coffin and predicting the Trojan Horse passenger. Keep the signature partners and replace supporting cards. [The earlier substitution study](guard.md) used five slots.

## Card corrections in this review

- **Odysseus** uses a free slot through round 12. The lab card and order picker now say six slots. The v12 comparison still says five. The roster filter still counts 37 mechanical changes.
- **Odin** lets a normal step clear the line on the cast turn. Once the mark is visible, the return arrives before the next normal step. Use a movement skill. **Zeus** needs his relay in position when planning. **Wukong** gains Golden Fur on a new split.
- **Monster** intercepts the first eligible direct hit on an adjacent ally. In the example, he takes Zorro’s 1 damage and Beowulf still takes Hercules’s 4. **Earhart** allows a spotted shot through cover.
- **Sandman** can put a shielded enemy to sleep with Sleep Dust. His IV basic and **Jack Frost**’s IV basic must remove HP to apply their status. **Mermaid** needs a wounded teammate in range to sing.
- **Achilles** needs a targeted basic for a heel execution. **Minotaur** hits above and below his landing when Bull Rush moves him.

## Evidence and limits

The [roster check](ability-review.mjs) compares the fast and recorded engine on 1,080 synthetic positions. For each of 90 fighters in both seats it resolves one legal order at I, II, III and IV, then two separate promotions on Hold with a spent charge. It also checks the Odin, Monster, Sandman and Earhart examples above. These fixtures cover order legality and resolution. They cannot establish how often a player will want to buy an upgrade.

The [usage check](ability-use.cjs) runs two teams per captain against the [eight preset opponents](../board/captain-decks.json) on Valley and Strand from both seats. Each pair of seats shares a deal. Each opponent and map uses one seed per team. Bots may miss deliberate setups, and a rival spreading out can itself be a useful result. Counts include games where the captain stayed in hand. A triggered attack may still be shielded or redirected.

| Captain | First lineup · 32 starts | Second lineup · 32 starts |
|---|---|---|
| Wukong | Monte · 0 splits at III in 16 Awakenings | Monte with Nightingale, Tin and Peter · 0 in 17 |
| Bunyan | Ahab, Hook and Piper · 2 cleaves in 15 Ascensions | Ahab, Hook and Napoleon · 3 in 18 |
| Van Helsing | Hunters · 2 bonus games in 20 Ascensions | Crossfire · 1 in 17 |
| Zeus | Olympus · 2 recasts in 2 Ascensions | Vanguard · 3 in 3 |

Run from the repository root with Node 24. The second command accepts a fighter ID to reproduce one pair of lineups.

```sh
node outscale/pantheon/playtests/ability-review.mjs
node outscale/pantheon/playtests/ability-use.cjs
```
