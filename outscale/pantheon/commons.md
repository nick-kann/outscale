# OUTSCALE · Common captains

The [captain trial](captains.md) gives all 45 Commons an Awakening and an Ascension. Fourteen have a changed base ability that works even when someone else captains the deck. The [kit definitions](board/commons.js) contain each fighter’s card text, partners and counterplay. A missing base entry keeps the printed [board ability](board-abilities.md). The effects are experimental.

## Three Common-only teams to try

Start with the [Commons preset](board/captain-decks.json). It uses Leonidas, Robin Hood, Mulan, Tinker Bell, Tortoise, David, Aladdin, Florence Nightingale, Tin Woodman and Blackbeard. Change just the captain to compare the three classes with the same ten cards. These are suggested human playtests. Check the trial report for the exact decks used in simulations.

### Leonidas · Commander

- Spend a charge to save a runner or break a blockade. Even a spent Shield Wall leaves Leonidas useful. At III, each adjacent ally gets 1 shield at reveal. At IV, the first volley threatening lethal shieldable damage gives one adjacent ally 4 more shield.
- **Try it.** Leonidas at C3 guards a 1 HP David at C4. An enemy Robin at E4 deals 2. At III, David falls. At IV, the extra shield saves him. A second identical volley next round finishes him unless he moves or heals.
- **Counter.** An awakened Robin pierces David’s shields while he is wounded. Florence can deny that opening by healing him to full before shots. Splitting the formation also breaks the rescue.

### Robin Hood · Warrior

- Let inexpensive attacks build XP. At III, shoot through shields on wounded targets. At IV, a basic knockout readies Thread the Needle again. Try spending the signature early to clear a runner’s path.
- **Try it.** Robin at C3 shoots a 3 HP wounded Monster at F3 through its shield. A knockout restores the signature at round end. A hit against a 6 HP Monster leaves it standing and the charge empty.
- **Counter.** Move across the aim line, interpose cover or restore full HP. A blocked attack yields no Warrior XP.

### Mulan · Conqueror

- Use Aladdin and the low-cost runners to reach midfield with different fighters. At III, Mulan gains 2 shield when a fighter starts directly ahead of her. At IV, Flank recharges every round.
- **Try it.** Mulan at C3 faces an occupied D3. She can step diagonally to D4. If IV is active she can threaten E3 and E5 in the next planning window.
- **Counter.** Block both diagonal landings or aim a ranged shot at the expected destination. A diagonal step into the goal must still survive the round.

## Build around an ordinary recruit

| Pair | Play | Answer |
|---|---|---|
| Florence and Tin | Tin at C3 shields an ally at B3 every round. Florence at B2 heals the same ally for 1 whenever she Holds. Both work after their charges are spent. | Pull Tin out of line, force Florence to move or focus attacks on a single patient. |
| Ahab and Hook | Pull an enemy into a melee threat. Ahab adds 1 damage on displacement even after Harpoon is spent. | Block the landing or leave the line before the pull. |
| Mowgli and Alexander | Keep an ally beside Mowgli for stronger basics. March in step with Alexander for protection even without Companion Charge. | Separate the pack or line up a Broadside. |
| David and Earhart | Mark an expensive target. David gets +1 for shooting a giant and +1 from the spotter. | Block with a cheap runner or dodge the linked shot with an ability. |
| Bigfoot and Napoleon | Order a retreat. Bigfoot heals his patient before leaving and Napoleon shields allies ordered to step back. | Contest the retreat or race down another lane. |

Leonardo, Lupin, Tinker Bell, Tooth Fairy and Big Bad Wolf also gain protection or damage on their existing signatures. Their upgraded cards are in the same trial.

## Timing checks

- A promotion applies at reveal. A new order or a recharged active ability is available in the next planning window. Recharges never bank a second charge.
- Start-of-round effects use fighters already on the board. New arrivals cannot join a formation, receive its effects or become targets that round.
- Adjacent means sharing an edge. Shere Khan also checks diagonal neighbors for isolation.
- Leonidas reads incoming non-piercing damage after attack modifiers and Alice’s evasions, before armor, redirection and Ra. Prioritize the ally closest to crossing, then the upper row. The rescue can still fail against overwhelming damage.
- Run `node --test outscale/pantheon-commons.test.mjs` at the repository root. The [scenarios](../pantheon-commons.test.mjs) mirror both seats, validate legal orders and compare forecasts against recorded exchanges. They verify interactions. They do not establish win rates.
