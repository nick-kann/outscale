# OUTSCALE · Common captains

The [captain trial](captains.md) gives all 45 Commons an Awakening and an Ascension. Nineteen have a changed base ability that works even when someone else captains the deck. The [kit definitions](board/commons.js) contain each fighter’s card text, partners and counterplay. A missing base entry keeps the printed [board ability](board-abilities.md). The effects are experimental.

In [pass twelve](playtests/field.md), Bunyan’s IV basic also deals 2 across the three tiles behind the target. Only the main hit pierces shields. Van Helsing readies Silver Bolt once at IV, even if he fires it on the promotion turn. His basic still punishes recent healing.

In [pass ten](playtests/mermaid.md), stay within song range of an ally for a shield on Mermaid. Awakening readies a spent song, even if she sang on the promotion turn.

In [pass six](playtests/trick-ideas.md), try **Highway** to send a runner along Jack’s ice or **Parts** to build a ranged Monster from either team’s graves. Both effects work when another fighter leads.

In [pass four](playtests/song.md), try **Crossfire** for Siren Song or **Workshop** for a Pulley attack. Switch to the second fighter as captain to try the same support at base.

The [follow-up study](playtests/focus.md) checks Blackbeard, Sandman and four other low-scoring allies with more deals. For a defense against Mulan, try **Hunters**, an all-Common team led by Van Helsing, or **Pins**, a mixed team led by Medusa.

## Three all-Common decks

The [mixed deck study](playtests/mixed.md) tests every Common in two roles. Try **Raiders** to race with Mulan and ranged attackers, **March** to shield a formation behind Alexander, and **Commons** to guard a runner with Leonidas. See the [additional deck lists](board/mixed-decks.json).

## Three captains for the same ten cards

Start with the [Commons preset](board/captain-decks.json). It uses Leonidas, Robin Hood, Mulan, Tinker Bell, Tortoise, David, Aladdin, Florence Nightingale, Tin Woodman and Blackbeard. Change just the captain to compare the three classes with the same ten cards. These are suggested human playtests. Check the trial report for the exact decks used in simulations.

### Leonidas · Commander

- Spend a charge to save a runner or break a blockade. Even a spent Shield Wall leaves Leonidas useful. At base he shields teammates directly above and below for 1. At III, that reaches every teammate within 2 at reveal. IV restores Shield Wall. The first volley threatening lethal shieldable damage gives one adjacent ally 4 more shield.
- **Try it.** Leonidas at C3 guards a 1 HP David at C4. An enemy Robin at E4 deals 2. At III, David falls. At IV, the extra shield saves him. A second identical volley next round finishes him unless he moves or heals.
- **Counter.** An awakened Robin pierces David’s shields while he is wounded. Florence can deny that opening by healing him to full before shots. Splitting the formation also breaks the rescue.

### Robin Hood · Warrior

- Let inexpensive attacks build XP. At III, shoot through shields on wounded targets. IV readies Thread the Needle on promotion and after basic knockouts. Try spending the signature early to clear a runner’s path.
- **Try it.** Robin at C3 shoots a 3 HP wounded Monster at F3 through its shield. A knockout restores the signature at round end. A hit against a 6 HP Monster leaves it standing and the charge empty.
- **Counter.** Move across the aim line, interpose cover or restore full HP. A blocked attack yields no Warrior XP.

### Mulan · Conqueror

- Use Aladdin and the low-cost runners to reach midfield with different fighters. At III, Mulan gains 2 shield when a fighter starts directly ahead of her. At IV, a basic attack that deals HP damage readies Flank for the next round. A hit on the promotion turn counts. Mulan keeps any unused charge. Ascending or waiting alone gives none.
- **Try it.** Mulan spent Flank earlier. From C3, promote her to IV and attack the defender on D3. If the basic gets through, she can Flank to D4 next round. Fully shielding the defender denies the recharge. [See the 512-game comparison](playtests/mulan-flank.md).
- **Counter.** Block both diagonal landings or aim a ranged shot at the expected destination. A diagonal step into the goal must still survive the round.

## Build around an ordinary recruit

| Pair | Play | Answer |
|---|---|---|
| Florence and Tin | Tin at C3 shields his lowest-HP neighbor at B3. Florence at B2 can step or attack while healing that wounded ally within 2. Hold treats the whole adjacent group. Both work after their charges are spent. | Pull Tin away, separate the patients or focus attacks on a single patient. |
| Ahab and Hook | Pull an enemy into a melee threat. Ahab adds 1 damage on displacement even after Harpoon is spent. | Block the landing or leave the line before the pull. |
| Mowgli and Alexander | Keep an ally beside Mowgli for stronger basics. Let Alexander march while Mowgli attacks within 2. | Separate the pack or line up a Broadside. |
| David and Earhart | Mark an expensive target. David gets +1 for shooting a giant and +1 from the spotter. | Block with a cheap runner or dodge the linked shot with an ability. |
| Bigfoot and Napoleon | Order a retreat. Bigfoot heals his patient before leaving and Napoleon shields allies ordered to step back or sideways. | Contest the retreat or race down another lane. |

Leonardo protects a row even when Pulley is spent. Tooth Fairy can heal from across the board. Bigfoot treats adjacent survivors at the end of the round. See [support timing](support.md) and the [third pass](captains.md#third-pass) for the other changes.

## Timing checks

- A promotion applies at reveal. A new order or a recharged active ability is available in the next planning window. Recharges never bank a second charge.
- Start-of-round effects use fighters already on the board. New arrivals cannot join a formation, receive its effects or become targets that round.
- Adjacent means sharing an edge. Shere Khan also checks diagonal neighbors for isolation.
- Leonidas reads incoming non-piercing damage after attack modifiers and Alice’s evasions, before armor, redirection and Ra. Prioritize the ally closest to crossing, then the upper row. The rescue can still fail against overwhelming damage.
- Run `node --test outscale/pantheon-commons.test.mjs` at the repository root. The [scenarios](../pantheon-commons.test.mjs) mirror both seats, validate legal orders and compare forecasts against recorded exchanges. They verify interactions. They do not establish win rates.
