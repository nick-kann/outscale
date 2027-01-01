# Captain Lab · recurring healing and shields

[Play the lab](board/README.md#build-and-play) · [Captain rules](captains.md) · [What happened in duels](playtests/captains.md#how-often-did-support-matter)

These are the experimental cards. A repeatable effect can trigger on different rounds without spending a second promotion. A one-time recharge when a fighter ascends is a bonus use. Adjacent fighters share an edge. Shields protect against damage, while healing restores lost HP up to the fighter’s maximum. A heal at round end requires the patient to survive.

## Five teammates with repeatable support at base

| Fighter | What repeats | How to use it |
|---|---|---|
| Florence Nightingale | Hold to heal each adjacent teammate for 1 before attacks. | Place her between wounded teammates. Save her separate 3 HP Field Dressing for a crisis within 2 tiles. |
| Santa Claus | Hold to heal surviving teammates in his row for 1 at round end. | Stay behind a durable runner. Someone at full HP can take a hit and still benefit that round. |
| Tin Woodman | Give the teammate directly behind him 1 shield each round. | Put a shooter one tile behind him. He keeps shielding after spending his own armor charge. |
| Alexander the Great | An ordinary forward step gives 1 shield to teammates beside him who also order a forward step. | Advance in parallel rows. His charged march gives 2 instead. The orders count even if movement fails. |
| Napoleon Bonaparte | Give 1 shield to each teammate ordered one tile straight backward. | Cover a withdrawal while giving Napoleon another order. No adjacency required. |

**Try a two-round decision.** With home at column A, put Tin on C3, a 1-HP David on B3 and Florence on B2. Give the rival Robin on B5. All charges are spent and no one is promoted. In the resolver check on rounds 5 and 6, Florence held and Robin shot David twice. Each round, David healed to 2 HP, Tin blocked 1 of the 2 damage and David survived at 1 HP. Moving either protector out of position before the first round left David dead after one shot.

That formation ties down three fighters. Advancing the column leaves Florence behind unless she moves too. A rival can split the formation, focus a second attack on David or race down an empty row.

## More healers when promoted

Only the captain can unlock III and IV. These triggers restore teammates’ HP and can recur.

| Rank | Fighter | Trigger and effect |
|---|---|---|
| III | Santa Claus | Hold healing expands to the rows above and below him. |
| III | Baba Yaga | Adjacent teammates who Hold heal 2 at round end. Baba can act. |
| III | Pegasus | Changing rows with an ordinary step heals adjacent teammates for 1 at round end. |
| III | Ra | At round end, teammates within 2 who spent a charge heal 1. Sunrise is a separate rescue. |
| IV | Bigfoot | Teammates ending adjacent to Bigfoot heal 2. |
| IV | Dracula | When Dracula deals HP damage, adjacent teammates heal 2 at round end. |
| IV | Florence Nightingale | Hold also restores Field Dressing and heals Florence for 2. She can use the restored charge next round. |
| IV | Joan of Arc | After a successful forward step, heal each teammate still ahead for 2. |
| IV | Spartacus | Each defeated enemy heals Spartacus and adjacent teammates for 1. |
| IV | Tooth Fairy | Teammates who lost HP this round and survived heal 1. That also restores Lost Tooth. |

## More shielders when promoted

Shields apply this round unless the table specifies the next round. These are team effects, including signatures that can earn their charge back through play.

| Rank | Fighter | Trigger and effect |
|---|---|---|
| III | Tin Woodman | The teammate behind him gets 2 instead of 1. |
| III | Florence Nightingale · Leonidas · Bigfoot | Each grants 1 to adjacent teammates. Florence must Hold, Leonidas does it every reveal, and Bigfoot protects wounded teammates. |
| III | Albert Einstein · Leonardo da Vinci | Einstein gives 1 to adjacent ranged teammates ordering a basic. Leonardo gives 1 to teammates in his row who Hold. |
| III | Archangel Michael · Merlin | Michael gives 2 to adjacent teammates at 2 HP or less. Merlin gives 2 to a teammate targeted by at least two named basic attacks. |
| III | The Little Mermaid | Give 2 before ranged fire to teammates who have retreated. |
| III | Tooth Fairy | Give 1 to teammates who lost HP last round. At IV, the restored Lost Tooth can also heal and shield a qualifying teammate on Hold. |
| III | Tinker Bell | A teammate stopped by a collision gains 2 next round. At IV, teammates ordered forward gain 1 now and allied collisions restore Pixie Dust. |
| III | Anubis · The Genie | Anubis grants surviving allies and himself 1 next round per fallen teammate. The Genie grants 2 next round to each teammate who spent a charge. |
| III | Hermes | After a normal sidestep, teammates in his new row get 2 next round. |
| III | King Arthur · Joan of Arc | After a forward step, Arthur grants 2 next round to teammates who advanced and ended within 2. Joan grants 1 next round to teammates still ahead. |
| III | Peter Pan | Peter and a teammate successfully following his step gain 1 next round. At IV, a successful jump gives the jumper 3 on landing and restores the charge. |
| III | Buddha | If he survives, friendly fighters who Hold bank 2 for next round. At IV, ordinary steps starting within 2 of Buddha also grant 2 this round. |
| III | Sherlock Holmes | A correct prediction shields the friendly fighter nearest the suspect for 3 and restores Deduction. A miss spends it. |
| IV | Alexander the Great | Marching partners also gain 2 next round. |
| IV | Arsène Lupin | When his basic deals HP damage, he and adjacent teammates gain 2 next round. |
| IV | King Midas | Adjacent teammates share his shield of 1 per 3 energy banked before orders. |
| IV | Odysseus | A friendly fighter who successfully follows a teammate into their old tile gains 3 next round. |
| IV | Baba Yaga · Leonardo da Vinci | Walking Hut shields its passenger for 3 and recharges on a successful swap. Leonardo’s slide grants 2 and recharges if a teammate Holds. |

**Other forms of survival.** Reaper healing himself, Ares shielding himself, Ra rescuing a fallen ally and Anubis reviving one all help a team survive. None of those effects turn a regular recruit into a repeatable healer or shielder for teammates. Athena’s Phalanx is a burst shield with a possible follow-up and one refresh on ascension.

See the [Common](board/commons.js), [Rare and Legendary](board/legends.js) and [Mythic](board/mythics.js) kits alongside [resolution timing](board/exchange.js).
