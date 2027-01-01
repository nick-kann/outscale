# Shared board v12 implementation notes

[Timing](../board-design.md) · [Cards](../board-abilities.md) · [Drafts](../collection-ideas.md) · [Results](../playtests/board-90.md)

**Ascension.** The opt-in [captain rules](../captains.md#progression-to-test) use `pantheon-captains-13`. They inherit v12 phase order. Each side has six deployment slots. Wukong’s three bodies share one slot and a pending coffin return reserves one. Generate targets from the start-of-round position. Send `promote: true` on the same private plan as drops and orders. Validate total spending, require a fielded captain, and apply the promotion on reveal. New actions are selectable on the following turn. XP is cumulative and settles at round end. Use the fighter kits for revised text and effects. The public view exposes both captains, ranks and XP once the match starts. See [room visibility](MULTIPLAYER.md) for concealed orders and replay projection.

**Beta and saved games.** New Beta matches use `pantheon-board-90-v12`. Saved v11 rooms still resolve hits before ability movement. Rooms through v10 keep their old move order. Saved rooms through v9 retain post-movement returns. V8 rooms keep four stages and require an enemy target. In v9, basic ranged attacks can also aim at an empty tile. Check range and sight at lock, then check sight again after movement. Only a surviving enemy on that tile can take damage. No friendly fire, retargeting or hits on new summons. Saved matches through v7 resolve attacks before movement. V6 and v7 use straight basic shots. Saved games through v6 keep friendly blocking. Pass `strand` or `valley` as the third argument to `createMatch` to enable [arena events](../board-design.md#arena-events). Omit the map for an event-free simulation. Existing v5 rooms keep their events. All pre-v6 rooms use [the original rows](roster-v5.json) for the 25 changed cards through rematches. Existing saved v3 and v4 rooms play without events. Only v3 rejects follow orders. The name join in [roster.cjs](roster.cjs) combines fighter-results with the [v6 stat overrides](../board-v6.md) and the current 17 + 73 ability descriptions. A missing or repeated row stops the build. Internal cells are zero-based, with A1 at 0 and G7 at 48. Rotate paper files into horizontal lanes. A forward step adds 1 for the left player and subtracts 1 for the right. Prefix a seat-one ID with `r-` and call `baseId` for assets.

## Basic attacks and signatures

For ordinary attacks, use `basicBlocker` with the shooter’s side. They can travel in any direction within the circular range and pass through allies. Cover and intervening enemies still block the shot. For signatures requiring clear sight, `blocker` checks both teams. Subtract 1 damage for an adjacent attack by a fighter with printed range above 1, minimum 1. Apply that adjustment once when constructing the order. A signature, shade or linked shot uses its own targeting and damage. See the [v6 changes](../board-v6.md) and [matched trials](../playtests/board-v6.md).

## Ability order in v12

The four stages remain **Abilities → Melee → Move → Ranged**. The following steps all fit inside Abilities.

1. **Protect.** Apply control effects, heals and shields using the starting positions. A shield travels with its fighter.
2. **Move.** Resolve escapes, then charges, jumps, flights, pushes, pulls and swaps. Two abilities claiming one landing clash. A blocked fighter stays exposed. A normal step cannot contest an ability. Displacement cancels a planned step.
3. **Hit.** Resolve Quick Draw, signature hits and linked shots, then the returning hammer, Gungnir and Heavenly Palm. Direct attacks miss a fighter who left the targeted square. Ahab's own pull carries the harpoon hit with it. Undertow moves the shooter before the linked attack and preserves the original shot's reach. A failed charge still attacks its original target if that target stayed put.
4. **Resolve consequences.** Earthshaker pushes after a landed punch. Break the Line needs an enemy defeat to enter its square. Check entry hazards before melee. Traps also check ordinary steps in Move.

Mjölnir, Broadside and Gilgamesh hit their selected areas using the landing positions. Cerberus checks its bite zone, Wukong's clones scan neighboring rows and Sun Tzu checks whether his selected pair still touches. Crossing fighters must survive until scoring. A normal step is too late to avoid an ability hit.

For playback, `movesFirst` selects the order. Use `beforeTravel` for ability movement, `beforeReturns` for the result of direct hits, and `preMelee` after triggered movement and hazards. A `reaction` step follows the hit that enabled it. Use projected scenes on both seats. See [rush trials](../playtests/board-v12.md).

## Ability movement in v11

1. Resolve protection, escapes, direct hits, linked attacks and due returns in Abilities. Undertow links the selected ally’s basic attack to its retreat. Cerberus and Sun Tzu hit the formation at cast time. Resolve active travel for survivors from `beforeTravel` into `preMelee`. Flights, jumps, lunges, pulls, swaps and pushes share this window. Houdini and Merlin retain their early escape timing. Conflicts between ability destinations fail, including both halves of a flight or swap. Bull Rush damage still lands if its move clashes.
2. Recheck melee adjacency. Ares checks damage through melee, and Ra still needs a fallen ally and an open revival square.
3. Only normal steps and follow chains compete in Move. A successful displacement cancels a fighter’s planned step. An occupied destination stops the step. Static Trap and Ice Trail trigger on entry in either phase. Pursuit, Covering Fire and Mowgli check actual movement before ranged fire.
4. Ranged fighters shoot from their new positions. Recheck range, aim and intervening enemies. Score after shots, rescues and end-of-round shield checks. Ability movement alone never awards an early win.

The replay stores `ability` travel separately from `step`. Keep the former under the Abilities marker. Project and mirror the pre-travel board exactly as for the other snapshots.

## Returns in v10

After signature hits in Abilities, resolve Mjölnir, Gungnir and Heavenly Palm before melee. Use the pre-return board for animation and the post-return board for melee eligibility. Gungnir deals 3 immediately and 2 through shields and armor next round. The hammer and Palm give one full response round, then return two rounds after casting. Hold on the impact round to take 1 from Palm. New summons are safe on impact. The last Palm cast is round 18. A late Thor throw still deals outbound damage.

## Resolution in v8

After summons, the tracker above the board highlights **Abilities → Melee → Move → Ranged**. Every stage pauses for 340 ms at the end. Empty stages display for 730 ms total, including that pause. Both players still plan once per round.

- Resolve signatures and linked attacks first. Living melee fighters then strike together. A knockout cancels actions in later stages. Ares checks damage through melee. Sunrise can rescue after melee or ranged if still available.
- Resolve movement claims before basic shots from fighters with printed range above 1, even at point-blank range. A failed step leaves the target in place. A successful step dodges if the original ray misses the interior of the new tile or the target goes out of range. Recheck sight and arena restrictions against the new positions. No retargeting. A crosser must survive the shots, displacements and delayed damage to score.
- `preMelee`, `hits`, `alive` and `postShots` show the board after abilities, after melee, at movement start and after ranged fire. Project and mirror them like other snapshots. A missed shot carries the original aim cell and a reason. Earlier saved replays omit the new snapshots and use their original single volley.

## Plan and event contract

- Pass `boardIndex(state.board,state.marks,state.teams,eventAt(state.map,state.round),state.version)` to `legal` for terrain and recruitment. For search pass only a public view and the relevant sampled hand. Orders use a tap square `k`, optional actor destination `to`, a possible second `landing`, and target IDs. Keep the chosen object through validation. `optionKey` distinguishes choices on the same square. Damage is rebuilt from legal orders. A linked shot or Hold commits both orders. Changing a linked fighter releases the old commitment.
- A normal walk into a teammate’s square is conditional. `legal` supplies the occupant’s ID in `follow`. Reconstruct it from the starting board and validate the entire chain after links and assists, regardless of packet order. Every step needs a normal walk ahead, ending at an empty square. Reject cycles. Each square has at most one friendly claimant. During planning, release downstream orders on a changed step or a linked ability that replaces it. During resolution, propagate missing or failed claims before moving anyone. The same checks cover a line crossing the goal. Swaps and signature displacement keep their own rules.
- `resolveRound` returns authoritative `scene` and `next`. The forecast uses `exchange(...,false)` and skips playback boards. Compare the forecast’s `final` with `next.board`. The replay’s `scene.final` still shows the board before any incoming ridge displacement. Both paths return the same marks, winner, energy before income, cards spent and fallen pool. Do not give either bot a scene, the rival hand, planned orders or a draw order. The two teams sample future draws independently.
- **For effects**, use `sceneFor(scene,viewerSeat)`. Never render raw plans or raw simulation traces. Use `events` by phase, `id`, optional `target` and cell `k`. Hit events include attempted `amount`, actual `loss` and remaining `hp`. `steps` gives source, moving ID, phase, from, to and clash. Group by escape, step and displacement. Play Quick Draw before the other ability hits. Read the board snapshots for rescues, health and final positions. A reveal warning persists as a mark on the next position. The effects agent can attach visuals without deciding legality or rerunning damage.
- A vanished rival has no path, target cue or intermediate pawn. The public order shows the starting square. Show the final position at round end. Horses have only side and cell during playback. Hold back a rival's energy until it opens. The next planning position contains the passenger ready to act and no extra payment. This is a local practice UI boundary. A future online server must withhold authoritative state and future positions until reveal.
- Use the two-seat fixtures in [the collection suite](../../pantheon-collection.test.mjs) and [sample traces](../playtests/board-90.md) for integration. Motion sheets and bespoke summon or ability art stay in their independent studies.

## Legendary playback

Use the [Legendary rules](../board-design.md#legendary-signatures) and [recorded viewer examples](../playtests/effect-fixtures.json). Rebuild the examples with `node outscale/pantheon/playtests/effect-fixtures.cjs`. Friend duel guests use `duelViews.playback` for reflected coordinates. V3 uses a new handshake version to prevent mixing old and new orders.

| Signature | Read from the resolved viewer scene |
|---|---|
| Earthshaker | A collision has two planned hits and an `other` fighter. Show only landed attacks. A push uses a `reaction` step in v12 or an `ability` step in v11. Hercules is its `source`. |
| Divine Phalanx | Cast `target` receives 4 shield and `other` receives 3. Only a `relay` event confirms that `other` received 2 for next round. |
| Wings of Olympus | Two `ability` records share Hermes as `source`. Use their individual destinations and honor `clash`. A canceled flight has no successful step. |
| Bifröst | An `ability` move to home with `clash` leaves him in place. Do not show a completed teleport on a clash. |
| God of War | Cast `targets` are predictions. Show damage only for resolved Ares signature hits, after melee. Zero hits are possible. |
| Army of the Underworld | A `grave` mark records a fallen fighter. The planned shots list `grave` and `spirit`. Each fired attack and hit event has `origin` and `spirit`. Draw from that cell. Keep Hades as caster. Never add a persistent pawn. |

## Provisional rulings for human review

These resolve gaps in the short pitches. No new prices, base stats or rarity modifiers apply.

- Spend an attempted active even on interruption or a contested horse. Both Medusas can cast simultaneously. Vanishing wins direct targeting, including stone. Area hits include Broadside, the hammer path, clone splashes, lightning jumps, Frenzy and delayed board damage. Alice avoids distant shots in the main volley. Dive evades area damage too, reserves its slot and returns at round end. Houdini and a triggered blink relocate before attacks. A failed escape does not dodge. A basic canceled by stone cannot use a spotter. A spotter can help multiple shooters. Bent Light selects one shooter and enemy together.
- A teammate is another fighter. Adjacency is orthogonal unless touching or diagonal is specified. Leadership shields use starting cells. Holmes uses the friendly fighter nearest the prediction target, then cell index. Pulley, Walking Hut, Safe Passage, Happy Thought and Lost Tooth coordinate a Hold. Bifröst can start anywhere and lands on the home edge. Anubis needs a vacant slot, a legal home cell and a defeat, never a tied crosser. The revival costs the order only. Transformed damage belongs to that life.
- Heals and shields precede stripping and theft. Quick Draw can cancel an otherwise lethal shot. Within each volley, piercing sorts before other hits, then larger hits and lower source cell. Plate protects the volley, carried shields precede temporary protection, and Last Hour bypasses shields. Largest direct hit redirects once. Night Bite heals a surviving attacker for actual HP lost. Sunrise precedes Blood Hunt. Damage after ranged has no second rescue phase. Gungnir bypasses protection. A knockout cancels a Palm or hammer even if rescued. Palm checks Hold from the chosen order, including default Hold.
- Only ordinary steps and Flank can score. Freedom teleports before normal steps. Pulls, pushes and explicit swaps share a snapshot. Conflicting displacements fail, including both halves of a swap. Breaking Wave encodes Push or Pull and the axis in `choice`. V5 or older sends only the axis and always pushes. Resolve the chosen strip in Abilities. Follow Me moves along the screen's vertical axis first when lanes differ. A pull can interrupt a planned crossing. Traps use successful entries, including displacement. Graves never block a move or a shot. Ice Trail waits for enemy entry. Shelter blocks the following two planning windows unless entered or cleared. Ice Wall affects movement for one round. Sleep Dust lasts until damage or the next basic.
- The prototype still chooses a longest legal lightning continuation after the player selects its first target. The preview shows this path. The rules for competing rescues, conditional effects and overlapping terrain should be revisited with people before freezing replays.
