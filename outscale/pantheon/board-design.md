# OUTSCALE · Pantheon board redesign

**Shared board rules.** Get a fighter to the opponent’s home edge. You can rush an open row, bring a group forward together or keep a defender home and counterattack. The important decision is when to leave a fight and run for the line.

[Shared board handoff](PANTHEON-HANDOFF.md) · [Current stats](board-v6.md) · [Pair and deck results](playtests/full-roster.md) · [First 17 signatures](board-abilities.md) · [Board and deck trials](playtests/board-and-decks.md) · [Earlier practice handoff](README.md#agent-handoff) · [Frozen beta rules](pantheon-1.md) · [Product vision](concept.md#playing-alone-and-with-friends)

## What carries forward

- **Same game on every device.** Phone and desktop use the same board, deck size, fighter limit, information and legal orders. Reflow the controls to fit the screen.
- **Ten cards each.** Both players bring exactly ten distinct fighters. They choose their own lineups and may both bring the same hero. Each may have **five living fighters on the board at once**. A casualty opens a slot for a later round.
- **Positioning and army building.** A player can hold a formation for several rounds, save energy for a Mythic or deploy several inexpensive fighters. Each fighter has a job beyond their price. Keep one distinctive signature and a way to answer it.
- **Strong combinations are part of deck building.** Keep them unless a threat repeatedly dominates different opponents even after they adapt. Check whether positioning, timing and accessible cards give players a real answer. If players still have no credible answer, test the smallest change that restores one.
- **Readable consequences.** In the current beta, attacks can happen too fast to follow and remaining health is hard to read. Keep the attack, the health change and the resulting opening visible long enough to connect them.
- **Same product goals.** Keep instant practice and friend duels, followed by solo progression and later competitive play. The [collection and pack ideas](concept.md#collection-packs-and-progression) and [Rewrite Fate](v1-checklist.md#rewrite-fate) remain relevant. Daily Team Draft and Gauntlet stay independent of ownership.

The current build uses [shared board v12](board/RULES.md). The earlier eight-card game keeps its original `pantheon-1` rules. Ten cards each is the chosen deck size. The settings below describe new matches. Future captain upgrades are listed separately.

## Match settings

| Decision | Current setting |
|---|---|
| Field | One shared 7×7 board. Start empty and defend opposite edges. |
| Deck | Exactly 10 cards per player. Name one captain. No rarity limit or deck budget. |
| Hand | Open with the captain and three shuffled teammates. The captain has ordinary stats and may wait. |
| Draw | Before rounds 2–12, draw one if fewer than five cards are in hand and cards remain. A full hand pauses the draw. Keep the next card on top. |
| Economy | Start round 1 with 3 energy. Add 3 each round through round 12, capped at 9. Bank unused energy. Only recruitment costs energy. |
| Reinforcements | Deploy from hand in rounds 1–12, including the first round. Skip or play several if energy and spaces allow. Each card may enter once. Round 12 is the last call. |
| Orders | One per fighter already on the board. Move one square, attack one target, use a signature when available, or hold. No order means hold. |
| Signatures | One charge per fighter. Both players see remaining charges. Use the [first 17 cards](board-abilities.md) and [other 73](collection-ideas.md), including the [latest playtest rules](#signature-timing). |
| Finish | First side with more crossings in an exchange wins. If both sides cross with the same number, remove those fighters and keep playing. Continue through round 20 at most. |

The hand limit is five. Each player can also have up to five fighters on the board at once. A side can field more than five different fighters over the duel. In the [deck comparison](playtests/board-and-decks.md#deck-size), ending reinforcements was the main reason large decks produced fewer draws.

## Arena events

Tap the icon beside the map name for the countdown and rules. A badge appears above the board at the start of each round for 2.4 seconds, or 3.2 seconds for the warning and active rounds. The badge pulses three times before fading. With reduced motion enabled, it stays steady and disappears on schedule. The icon keeps the count, shows an exclamation mark one round ahead and lights up during the event. Events last for rounds 4, 8, 12, 16 and 20 only. Movement, signatures and shots granted by signatures keep their usual rules.

- **Ashen Strand · Ash Storm** disables basic attacks for both sides, including attacks on adjacent fighters.
- **Laurel Falls · Rising Ridge** pushes fighters in column D toward their own home edge once, before planning. Use the nearest open square in the same row. Skip occupied squares, walls and cover. Stay put if none is open. Basic shots cannot cross from A–C to E–G or vice versa. They can start or end in D. Fighters can step back onto the ridge.

See [Forward Volley against melee-heavy decks](playtests/arena-events.md) for matched tests of both events. The [v6 comparison](playtests/board-v6.md) keeps these events on both maps.

## One round

1. **Plan privately at the same time.** Mark deployments first, then orders in any sequence. Both players use the board at round start. Edit until lock. Reveal once both are ready. There is one planning window. No player reacts to a hidden plan.
2. **Deploy on the home edge** unless using [Trojan Horse](#trojan-horse). Use empty cells, count all existing fighters toward five and reserve the cost. During summoning, a red tile with an exclamation mark warns that an enemy two steps away has a clear forward step. Show it only when the player can summon there. If an enemy is one step from crossing, the cell straight ahead of them is closed to new recruits. An existing ally can still move to contest it. New arrivals block their squares and first act next round. Targeting and sight use the starting board. New recruits cannot take a hit or block a shot until next round.
3. **Abilities.** Apply shields and healing, resolve ability movement, then land signature hits and linked attacks. Successful ability moves can dodge direct hits or enter an area attack. Then resolve any [returning hammer](#returning-hammer), Gungnir and [Heavenly Palm](#heavenly-palm) due this round. Odin hits for 3 and marks the row for 2 next round through shields and armor. A knockout stops a fighter’s later actions. Knockback and movement into a defeated fighter’s square follow the hit that triggers them. Two abilities claiming one destination clash. Normal steps cannot contest an ability landing. A successful displacement cancels a queued normal step.
4. **Melee.** Surviving fighters with range 1 strike together if their target is still adjacent. They can knock each other out. Resolve [reactions and rescues](board-abilities.md#resolution-details).
5. **Move survivors.** Step one square horizontally or vertically. A normal step can enter an empty square or follow an adjacent ally who also has a normal step. Order the front fighter first. The line can turn corners or follow a crossing. No swaps, loops, following enemies or following a signature. Reserve each friendly destination once. Opposing claims on one cell stop both fighters. A clash, interruption or knockout stops everyone behind that fighter, even if a casualty leaves the square empty. Fighters ahead still move. Changing a confirmed step clears all orders that depend on it. Previewing or confirming the same step keeps them.
6. **Ranged.** Surviving ranged fighters fire together, even when aiming at adjacent tiles. A target can dodge by moving off the original shot path or leaving range. A new obstruction can block a shot. A failed move leaves the target exposed. Resolve remaining rescues.
7. **Check the goal edges.** Resolve traps before scoring. One crossing beats zero, two beat one. When counts match, remove any fighters who crossed and continue with the others. A wipe alone gives no victory. Draw if neither side has a fighter or possible reinforcement left, or if no side leads after round 20. After round 12 the remaining fighters decide the game.

## Signature timing

### Legendary signatures

**Adopted in shared board v3.** Each costs the fighter’s order and one charge for the duel. The table includes the [v6 balance changes](board-v6.md). See the [382,068-game study](playtests/legendary/README.md) and [replay examples](playtests/effect-fixtures.json). An adjacent square shares an edge. Reach 2 uses circular distance. Sideways means changing lanes without moving closer to either finish.

| Fighter | Order and timing | Counterplay |
|---|---|---|
| Hercules · Earthshaker | Choose an adjacent enemy. If another enemy begins immediately behind them along the punch, hit for 4 and 3 with no push. Otherwise hit for 3 and push the survivor one cell in the punch direction before melee. A blocked push fails. | Stagger defenders. Dodging or redirecting the punch also prevents the collision hit. |
| Athena · Divine Phalanx | Choose two distinct teammates within reach 2 of Athena. The first gains 4 shield and the second gains 3 this round. After movement and delayed damage, if both remain alive on the field and orthogonally adjacent, the second gets 2 shield for the following round. | Disrupt their formation or attack the second ally before the handoff. |
| Hermes · Wings of Olympus | Choose an adjacent teammate. Move the pair one to three lanes sideways, jumping intervening cells and preserving their relative positions. Both spend their orders. The passenger keeps their charge and cannot attack. Both destinations must be empty at planning. A clash on either, or either fighter becoming unable to move, cancels the entire flight. | Contest either landing with another ability or aim an area attack at the destination. |
| Heimdall · Bifröst | Teleport from any lane to one empty tile on your home edge during Abilities. An existing defender can contest a threatened tile where a new summon is forbidden. A rival ability can contest the destination. An ordinary runner stops in front of him. A missed guess still sends him home. | Split two runners or hold back to draw him out of position. |
| Ares · God of War | Mark one or two enemies within reach 2. After melee and Guardian Wings, check actual hearts dealt and lost so far. Each surviving mark takes 0 for neither, 2 for one, 3 for both. Resolve both teams’ marks from one snapshot before rescues. Shielded damage, the War hits themselves and later hazards cannot start another trigger. | Shield the marked fight or disengage. |
| Hades · Army of the Underworld | Actual deaths leave graves, even before Hades arrives. Choose up to two different open allied grave tiles. Each shade attacks once during the volley, using the original basic range, line of sight from the grave and printed damage capped at 2. Both can hit one enemy. They occupy no fighter slot, cannot cross and disappear immediately. No passive block remains. | Stand on the grave or block the shot. A deployment on that grave or reviving its owner cancels that shade. Tied crossings and successful rescues leave no grave. |

### Petrification

Check the first two squares straight ahead of Medusa toward the opponent’s home edge. She needs clear sight. A fighter or cover in the first square blocks the second. On reveal, the target turns to stone for this round. It stays in place, blocks movement and projectiles, takes no damage and loses its entire order, including a committed signature. Two Medusas looking at each other petrify each other simultaneously.

### Heavenly Palm

**Once per duel.** Buddha spends his order in rounds 1–18 to summon a golden palm above the entire board. Reveal the warning to both players. Keep it visible for one response round, then show expected damage during impact planning. Buddha can act normally during that round.

Two rounds after casting, during Abilities, deal **3 damage to every enemy** regardless of distance, cover or invisibility. A fighter who chose **Hold** takes **1** instead. A blocked move does not count as Hold. Apply remaining shields and resistance. Arrivals on the impact round have the usual protection, while arrivals on the warning round face the strike. Remove casualties before counting crossings.

Defeating Buddha before impact cancels the strike, even if Ra returns him. Petrification can prevent the original cast. Once summoned, the palm only requires Buddha to survive. If both palms are due, check survival together and resolve both simultaneously. No strike extends a finished duel.

See the [matched board trials](playtests/heavenly-palm.md) for bracing, shielding and timing comparisons.

### Three Wishes

The Genie spends his only charge on one ally within reach 2. Choose **one** of the three wishes for the whole duel.

- **Life** restores 4 hearts before attacks, up to the ally’s maximum.
- **Power** adds 2 damage to the ally’s basic attack this round.
- **Freedom** teleports the ally one square forward, back or sideways during Abilities. Choose the direction before lock. The landing must be empty, uncontested and off the scoring edge.

### Returning hammer

Thor aims Mjölnir one to three squares in a cardinal direction. Check enemy positions after ability moves on both passes. Aladdin can jump over Thor to escape the throw. Deal 3 to each enemy along the path, including the landing square. Other enemies sharing an edge with a path square take 1 each. Leave the hammer visible there so both players can plan around it. It occupies no fighter slot and blocks no square.

Two rounds after casting, during Abilities, trace a straight line from the hammer to Thor’s new position. Deal 2 to each enemy on that path, including the starting square. Use the [usual corner rule](#range-and-blocking). Each enemy can be hit once per pass. If Thor has fallen, the hammer disappears. Throws in rounds 19 and 20 have no return.

### Trojan Horse

During recruitment through round 12, spend Odysseus’s order and choose a fighter from hand. Reserve their full recruitment cost and one of the five slots. Place the horse on an empty square sharing an edge with Odysseus, outside columns A and G. If opposing horses claim the same square, neither deploys. Keep both cards and their energy.

Reveal only the horse. It occupies its square and follows the usual protection for new arrivals. At the start of the next round, before orders, replace it with the concealed fighter, ready to act. There is no second payment or extra slot.

### Static Trap

Tesla marks one adjacent empty square. Show the square to both players on reveal. The trap is active only during the following round. Deal 2 damage to the first enemy entering it before scoring, then clear it. An ally or a blocked step does not trigger it. An unused trap expires at round end.

### Invisibility

Once per duel, Invisible Man can spend his order to vanish and take one ability step. Choose an adjacent empty square straight ahead, behind or to either side. He cannot attack or enter the opponent’s home edge this round.

He vanishes when orders are revealed, before attacks resolve. Enemy orders targeting him directly miss without retargeting. Area attacks still hit him, and he still occupies his square. Resolve his step before area damage. Another ability can contest his destination.

Hide his movement and destination from the opponent until the round ends. Reveal his final square before either player plans again.

## Range and blocking

Choose a basic target within a circle on the starting board. Check sight again after movement for ranged attacks. They pass through any number of teammates. An intervening enemy or cover blocks the shot, even when an ally stands on the cover. A fighter with printed range above 1 deals 1 less basic damage against an adjacent target, minimum 1. Blackbeard and Napoleon have range 2. Robin Hood, Apollo, Odin and Zeus keep range 3. Signatures and shots linked to Earhart or Einstein follow their own rules.

For signatures with a radius, use center-to-center distance. An offset is in range if `dx² + dy² ≤ range²`. Range 3 includes two across and two up, and excludes three across and one up. Another fighter on either side blocks a shot if the segment passes through the interior of their square. A corner touch alone is clear. Highlight obstructed targets separately from targets outside the radius.

Tap a playable card and a home square to preview its reach. Hover offers the same preview. Tap a target to queue an attack, even when only one is in range. Keep Hold available. A player may want to stay in formation or leave a low-health enemy blocking a stronger one.

### One position to put on the table

Label columns A–G and rows 1–7. You defend column A. Your Mulan is on F5, Robin on D4 and Leonidas on A1. Their wounded Tin is on G4 with 2 hearts and Riveted Plate already spent. Their Werewolf is on B2. The opponent has privately ordered Tin to G5 and Werewolf to A2.

- Mulan can use Flank to reach G5 before Tin steps.
- If Mulan holds, Tin steps off row 4 and dodges Robin. If Mulan takes G5, Tin stays on G4 and Robin’s shot defeats him.
- If Leonidas holds, Werewolf crosses. That ties a successful Flank or wins if Mulan stays back. If Leonidas steps into A2, he and Werewolf clash and Mulan can win this round.

Let the players choose without showing the rival’s orders. Replay with a different defense. This constructed example explains why a sideways move can matter more than another attack.

## Arena and art direction

Use pixel art for the fighters **and the environment**. Borrow the stepped silhouettes and crisp bands of color from [Gauntlet’s harbor backgrounds](../art/README.md#harbor-references). Give the scene depth with cast shadows under the fighters, light spilling across the ground and scenery beyond the play area. Keep the sprites crisp and their feet anchored to their squares.

**Make the grid part of the ground.** All 49 squares should be traceable even with nothing selected. In a dark coliseum, torchlight can catch the bevels between paving stones. In a bright valley, thin strips of exposed earth and changes in the grass can mark the same boundaries. Strengthen the outlines for legal moves and targets during planning. Keep both goal edges recognizable in either setting.

**First layout to try.** Show the armies facing left and right on both phone and desktop. Keep the full field in view from a slightly elevated angle. Check the existing side-facing sprites with five fighters per team before commissioning new poses. When using older paper examples, rotate positions and directions together so the home edges are columns A and G.

### Battle effects and lighting

**Use the arena’s pixel grid for every effect.** Apply the [playback art standards](../art/README.md#visual-standards) to spells, particles, ground markings, movement arrows and targeting cues. Pick a few colors from the fighter and scene. Draw stepped contours, vary the thickness of a stroke and break highlights into small clusters. Keep edges crisp when scaling. Avoid smooth vector paths, uniform neon outlines, airbrushed halos and large soft gradients. A glow should have a visible source and catch nearby surfaces.

**Show scale through the scenery.** A local effect can kick up dust at a fighter’s feet. For an arena-wide effect, the far side of the field must visibly respond. Dimming the screen or enlarging a single bolt is insufficient. Keep the hand, health bars, grid and occupied squares legible. Reserve flashes for the moment of impact and provide a still result with reduced motion.

**Zeus’s summon shows the intended scale.** Forks travel across the sky from one edge to the other. The water reflects the strike in broken streaks and the stone edges catch light across both halves of the board. One main bolt lands on Zeus’s square. Keep other fighters clear of hit markers and damage reactions. His [Chain Lightning attack](#combat-playback) is a separate action with visible targets.

**Check the whole effect before calling it done.** Watch at normal speed on a populated board, then inspect the buildup, impact and recovery at actual phone and desktop size. Try both a bright and a dark arena and place the fighter near each end of the home edge. Can you tell where it landed, what changed on the opposite side and who took damage? Confirm that undo, skip and replay leave no stray lighting behind.

## Controls and playback

### Summoning

Drag a card onto the board or tap the card and then a home square. Lift the portrait out of the hand, dissolve it into pixels and show a translucent fighter with its attack range. As soon as a legal square turns gold, releasing the drag or tapping the square again reserves the square and energy. Finish any remaining dissolve there. Allow another summon, undo or orders immediately. Keep the placement private and reversible until lock. Reveal both sides’ arrivals together. For Trojan Horse, keep the fighter hidden until next round.

Give each fighter a recognizable entrance. Scale its duration and reach with rarity. A Common might spin a sling stone or fire a pistol. A Legendary might raise an olive wreath around a shield or crack the paving stones on landing. A Mythic like Zeus can change the light across the whole arena. Follow the [battle effects and lighting checks](#battle-effects-and-lighting) for every tier.

### Giving orders

After deployment or a skip, focus the first fighter who can act. Keep the camera steady. Let the player tap any fighter or banner to switch or revise an order. After each order, focus the next fighter without one. Keep **Hold** available and make it the default at lock. Give orders individually, with no **Advance all** button.

Keep the plan visible before lock. Use blue arrows for movement, red lines to attack targets, gold marks for signatures and a hold icon for fighters staying put. Distinguish the marks by shape as well as color. Repeat each order on the fighter’s banner.

Show hearts or a segmented health bar on each piece. The selected banner gives exact health, attack, range and signature readiness. Make enemy threats inspectable. Use the same information for touch, keyboard and pointer. Show when the hand is full, which card arrived and how many reinforcement rounds remain.

### Combat playback

Reveal both plans and summons. Highlight Abilities, Melee, Move and Ranged in order above the board. Show damage on contact and label missed shots. Group hits without implying one side attacks first. Keep a short explanation and the full exchange available after playback.

Give higher-tier signatures a brief cinematic moment. For Zeus’s Chain Lightning, try dimming the arena, briefly showing his portrait and tracing the bolt from one target to the next. Keep the targets visible and let players see the health changes before anyone moves. When several signatures fire together, try a shared reveal to avoid a string of interruptions. Preserve skip and reduced motion, including a still view of the affected squares and results.

Aim for a duel within ten minutes after learning. Measure thinking and playback time separately. Develop [fighter motion and battle effects](PANTHEON-HANDOFF.md#art-and-playback) in parallel using replayable examples.

## What still needs a decision

1. **Test the last call.** Play the same deal with and without the round-12 cutoff. Can players anticipate the final deployment and explain why they held a fighter back? Check whether a player who loses their last fighter can still see a reason to watch the finish.
2. **Try different captains and built decks.** The first scripts mostly guaranteed Robin. Compare fast, slow and mixed lineups with both players free to adapt. Record voluntary rematches and whether a player missed a favorite.
3. **Try the [full-roster findings](playtests/full-roster.md) with people.** The simulations used earlier abilities. Use the [v6 stats](board-v6.md) and the current signatures. Try [The Tortoise’s melee lineup against ranged defense](playtests/melee-vs-range.md). Swap sides, then let the ranged player advance earlier. Play Mulan’s contested diagonal, Odin’s marked finish and the Pied Piper’s pull. Show the Pied Piper’s predicted landing cell before lock and the actual landing before melee. Check whether both players can explain the difference.
4. **Observe the same position on phone and desktop.** Ask a newcomer to show Robin’s range, order a sidestep, explain a blocked crossing, and find the survivors’ health without opening the log. Record confusion and elapsed time before changing the layout.

### OUTSCALE captain progression

**Proposal for a future rules version.** In v12, the captain starts in hand and has no stat bonus. The idea is to give players a reason to weigh early board pressure against saving a stronger captain for later. Healing is scarce, so requiring a captain to fight every round could put melee captains at a disadvantage.

- **Team experience.** Earn 1 XP for the captain in any round when the captain or an ally damages an enemy. Three hits in one round still earn just 1 XP. Progress counts both in hand and on the board. XP thresholds are open.
- **Round-based alternative.** Award upgrades automatically at the start of rounds 5, 9, 13 and 17. A captain held until the last recruitment round (12) would enter with the first two upgrades.

Both proposals use the same upgrade order. Add 1 HP, then 1 basic attack damage, then repeat once. Each HP upgrade increases both current and maximum HP by 1. Cap the total bonus at +2 HP and +2 basic attack damage. Keep range and signature damage unchanged.

Show earned upgrades on the captain’s card and crown. Decide what a revived captain keeps. Check whether team XP gives an early leader too much of an advantage and whether automatic upgrades make waiting until round 12 too attractive.
