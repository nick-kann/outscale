# Shared board v3 implementation notes

[Timing](../board-design.md) · [Cards](../board-abilities.md) · [Drafts](../collection-ideas.md) · [Results](../playtests/board-90.md)

The match version is `pantheon-board-90-v3`. The beta uses a different engine. The name join in [roster.cjs](roster.cjs) takes only the four numbers from fighter-results and the current 17 + 73 ability descriptions. A missing or repeated row stops the build. Internal cells are zero-based, with A1 at 0 and G7 at 48. Rotate paper files into horizontal lanes. A forward step adds 1 for the left player and subtracts 1 for the right. Prefix a seat-one ID with `r-` and call `baseId` for assets.

## Plan and event contract

- Pass `boardIndex(state.board,state.marks,state.teams)` to `legal` for terrain and recruitment. For search pass only a public view and the relevant sampled hand. Orders use a tap square `k`, optional actor destination `to`, a possible second `landing`, and target IDs. Keep the chosen object through validation. `optionKey` distinguishes choices on the same square. Damage is rebuilt from legal orders. A linked shot or Hold commits both orders. Changing a linked fighter releases the old commitment.
- `resolveRound` returns authoritative `scene` and `next`. The forecast uses `exchange(...,false)` and skips playback boards. Both return the same final board, marks, winner, energy before income, cards spent and fallen pool. Do not give either bot a scene, the rival hand, planned orders or a draw order. The two teams sample future draws independently.
- **For effects**, use `sceneFor(scene,viewerSeat)`. Never render raw plans or raw simulation traces. Use `events` by phase, `id`, optional `target` and cell `k`. Hit events include attempted `amount`, actual `loss` and remaining `hp`. `steps` gives source, moving ID, phase, from, to and clash. Group by escape, step and displacement. Play Quick Draw before the ordinary volley. Read the board snapshots for rescues, health and final positions. A reveal warning persists as a mark on the next position. The effects agent can attach visuals without deciding legality or rerunning damage.
- A vanished rival has no path, target cue or intermediate pawn. The public order shows the starting square. Show the final position at round end. Horses have only side and cell during playback. Hold back a rival's energy until it opens. The next planning position contains the passenger ready to act and no extra payment. This is a local practice UI boundary. A future online server must withhold authoritative state and future positions until reveal.
- Use the two-seat fixtures in [the collection suite](../../pantheon-collection.test.mjs) and [sample traces](../playtests/board-90.md) for integration. Motion sheets and bespoke summon or ability art stay in their independent studies.

## Legendary playback

Use the [v3 rules](../board-design.md#legendary-signatures) and [recorded viewer examples](../playtests/effect-fixtures.json). Rebuild the examples with `node outscale/pantheon/playtests/effect-fixtures.cjs`. Friend duel guests use `duelViews.playback` for reflected coordinates. V3 uses a new handshake version to prevent mixing old and new orders.

| Signature | Read from the resolved viewer scene |
|---|---|
| Earthshaker | A collision has two planned hits and an `other` fighter. Show only landed attacks. A push uses a `displace` step whose `source` is Hercules. |
| Divine Phalanx | Cast `target` receives the initial shield. Only a `relay` event confirms that `other` received 2 for next round. |
| Wings of Olympus | Two `step` records share Hermes as `source`. Use their individual destinations and honor `clash`. A canceled flight has no successful step. |
| Bifröst | A `step` to home with `clash` leaves him in place. Do not show a completed teleport on a clash. |
| God of War | Cast `targets` are predictions. Show damage only for resolved Ares signature hits, after the normal volley. Zero hits are possible. |
| Army of the Underworld | A `grave` mark records a fallen fighter. The planned shots list `grave` and `spirit`. Each fired attack and hit event has `origin` and `spirit`. Draw from that cell. Keep Hades as caster. Never add a persistent pawn. |

## Provisional rulings for human review

These resolve gaps in the short pitches. No new prices, base stats or rarity modifiers apply.

- Spend an attempted active even on interruption or a contested horse. Both Medusas can cast simultaneously. Vanishing wins direct targeting, including stone. Area hits include Broadside, the hammer path, clone splashes, lightning jumps, Frenzy and delayed board damage. Alice avoids distant shots in the main volley. Dive evades area damage too, reserves its slot and returns at round end. Houdini and a triggered blink relocate before attacks. A failed escape does not dodge. A basic canceled by stone cannot use a spotter. A spotter can help multiple shooters. Bent Light selects one shooter and enemy together.
- A teammate is another fighter. Adjacency is orthogonal unless touching or diagonal is specified. Leadership shields use starting cells. Holmes uses the friendly fighter nearest the prediction target, then cell index. Pulley, Walking Hut, Safe Passage, Happy Thought and Lost Tooth coordinate a Hold. Bifröst can start anywhere and lands on the home edge. Anubis needs a vacant slot, a legal home cell and a defeat, never a tied crosser. The revival costs the order only. Transformed damage belongs to that life.
- Heals and shields precede stripping and theft. Quick Draw can cancel an otherwise lethal shot. Piercing sorts before other ordinary hits, then larger hits and lower source cell. Plate protects the volley, carried shields precede temporary protection, and Last Hour bypasses shields. Largest direct hit redirects once. Night Bite heals a surviving attacker for actual HP lost. Sunrise precedes Blood Hunt. Delayed damage has no second rescue phase. Gungnir bypasses protection. A knockout cancels a Palm or hammer even if rescued. Palm checks Hold from the chosen order, including default Hold.
- Only ordinary steps and Flank can score. Freedom uses the chosen direction from the ally’s post-step cell. Ordinary entry claims take priority over the teleport. Pulls, pushes and explicit swaps share a snapshot. Conflicting displacements fail, including both halves of a swap. Breaking Wave chooses a horizontal or vertical strip. Follow Me moves along the screen's vertical axis first when lanes differ. A pull can remove a crosser. Traps use successful entries, including displacement. Graves never block a move or a shot. Ice Trail waits for enemy entry. Shelter blocks the following two planning windows unless entered or cleared. Ice Wall affects movement for one round. Sleep Dust lasts until damage or the next basic.
- The prototype still chooses a longest legal lightning continuation after the player selects its first target. The preview shows this path. The rules for competing rescues, conditional effects and overlapping terrain should be revisited with people before freezing replays.
