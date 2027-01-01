# OUTSCALE · Six Mythics in the captain trial

The [captain experiment](captains.md) gives each Mythic a job in any deck. Only the chosen captain gains III and IV. The shared board’s [v12 cards](board-abilities.md) stay playable under v12. The [earlier paper cards](mythics-v2.md) belong to a different game.

| Fighter | Class | Deck plan | Counterplay |
|---|---|---|---|
| Grim Reaper | Warrior | Let David and Werewolf trade while Tin protects Reaper. | Race the finisher or share a marked fighter’s damage. |
| Zeus | Commander | Move Mulan into gaps between enemies. | Dodge a link before the bolt lands. |
| Odin | Commander | Pull enemies onto the return line with Hook. | Leave the line on the cast turn. |
| Sun Wukong | Conqueror | Send three Monkeys toward different lanes. | Spoil the split or hit several bodies at once. |
| Ra | Commander | Leave an open row behind Aladdin. | Block the rescue lane or take down Ra first. |
| Buddha | Commander | Brace with Arthur and Leonidas, then march. | Leave one neighbor on Hold to cover a runner. |

Active signatures take an order and one charge. Unlocking an order opens it for the **next** planning window. New passives work on reveal. A recharge fills an empty slot to one, including when an active signature was spent on the promotion turn. Ra’s passive recharge arrives before rescues. Adjacency means one shared edge. Touching includes diagonals.

## Grim Reaper

- **Soul Harvest.** After rescues, each other fighter’s first confirmed defeat on either team gives Reaper one soul. Each stored soul adds 1 basic damage, up to three. Reaper must start on the field and stay active. Tied crossings, rescues and repeat defeats after Anubis returns someone give no souls.
- **III · Soul Devourer.** Also heal 1 per qualifying defeat, even at the cap. At full stacks the basic hits for 7 at range or 6 against an adjacent target.
- **IV · Death Sentence.** Once, through round 19, spend all stored souls to mark any enemy for 4, 6 or 8 damage. The mark follows them through next round’s Move. After entry hazards, divide damage evenly among the target and adjacent teammates, leaving the remainder on the target. Apply protection separately. New arrivals, petrified fighters and divers stay outside the split. If either the caster or target falls before impact, even if rescued, the sentence ends without a refund. Reaper can harvest again.

**Try it.** A Reaper on B4 spends three souls on a lone enemy at F4. The enemy faces 8 damage. A teammate stepping from E5 to F5 turns it into 4 each. A second teammate at E4 makes the split 4, 2 and 2. Check whether giving up three points of basic damage ever feels worthwhile against a formation.

## Zeus

- **Chain Lightning.** Begin with a clear enemy within 3, then jump between touching enemies for 4, 3 and 2 damage. One friendly conductor can bridge two enemies it touches. It keeps its order and takes no damage. For each first target, the trial offers the longest direct route and the longest available bridged route, favoring lethal jumps for ties. A dodge or displaced conductor breaks the locked route.
- **III · Static.** An ordinary basic that removes HP arcs for 1 to another enemy touching the victim. Pick the lowest HP at the start of the volley, then the lowest cell index. The arc cannot chain.
- **IV · King of Olympus.** Ready Chain Lightning. A fourth enemy can take 1 damage.

**Try it.** Zeus on B4 targets D4. A friend on E4 connects F4 and F5. An enemy on F4 vanishing before impact ends the chain after the first hit.

## Odin

- **Gungnir.** Through round 19, throw for 3 at a clear target within 3 and mark its starting row or column. After ability movement next round, deal 2 through shields and armor on that line. The line persists even if the original hit misses or Odin falls.
- **III · Two Ravens.** An ordinary prediction can include a second legal empty tile. Check the primary first after Move, then the backup if needed. Fire only once, using the selected tile’s original point-blank adjustment. A named attack gets no backup.
- **IV · Ragnarök.** Ready Gungnir. Mark both lines and hit their intersection once.

**Try it.** From C4 throw at E4. A normal step to E5 dodges the returning row but stays in the column. Mulan can Flank to D5 on the cast turn to escape the initial shot and both lines.

## Sun Wukong

- **Three-Card Monte.** Choose two neighboring open interior tiles and secretly pick the real body among three. All three can step for two rounds. Only the real one can attack or score. Damage pops a fake. His basic gains 2 damage per surviving decoy at ranged fire. A real attack or a hit through the real body’s shield ends the bluff.
- **III · Golden Fur.** Awakening gives every surviving body 1 shield for the next round, even if Wukong is alone or the split fails. A new split at III starts each body with 1 shield. Splitting and awakening together grant it once.
- **IV · Great Sage.** Restore the charge. Each new body gains 2 shield instead.

**Try it.** Make a decoy look precious by shielding it. A rival can occupy a chosen tile to spoil the split or use Broadside on a cluster. [Try Monte](playtests/trick-ideas.md#sun-wukong--monte).

## Ra

- **Sunrise.** Once, after melee or ranged fire, return one fallen teammate at 3 HP within 2 or farther away in Ra’s clear row. Nearby rescues ignore sight. Fighters and cover block the longer lane. Ra must survive. Prioritize the most advanced ally, then the lowest row number. Rescues restore no actions or charges.
- **III · Sunlight.** At round end, heal each surviving teammate within 2 for 1 if they spent a charge that round.
- **IV · Second Dawn.** Ready Sunrise. Bring back all eligible allies in the same rescue window for one charge. A later volley gets no second rescue.

**Try it.** Ra at B4 can save a runner on F4 until someone blocks D4. If another ally falls at B5 in the same volley, base Ra saves only the runner when the lane is clear. Ascended Ra saves both.

## Buddha

- **Heavenly Palm.** Through round 18, warn the enemy team of a hit for 3 in two rounds. After ability movement, anyone who chose Hold or stands adjacent to a teammate who chose Hold takes 1 instead. A failed step grants no cover. Defeating Buddha cancels the Palm.
- **III · Meditation.** If Buddha remains on the field, friendly fighters who Hold, including Buddha, carry 2 shield into the following round. Repeated Holds refresh it.
- **IV · Walking Meditation.** Friendly fighters starting within 2 of Buddha, including himself, gain 2 shield this round when they order an ordinary step, even on a clash.

**Try it.** An enemy on F4 Holds beside a runner on E4. Both take 1 while the runner steps. If ability movement separates them first, the runner takes 3. To test the march, Hold with Buddha at C4 and a friend at D4, then step together behind 4 shield apiece.

## Verification

[Kit data and order generation](board/mythics.js) · [Resolution](board/exchange.js) · [Mirrored tests](../pantheon-mythics.test.mjs)

Run `node --test outscale/pantheon-mythics.test.mjs` from the repository root. The scenarios compare recorded rounds and bot forecasts in both seats. They verify timing and legal orders. Match balance and readability still need playtesting.
