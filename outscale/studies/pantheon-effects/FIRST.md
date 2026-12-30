# Invisible Man and Buddha

[All 90 fighters](README.md) · [Extended Buddha summon](ascend/README.md)

This is the original four-effect study at the root of the preview. Use the Invisibility and Heavenly Palm cues here. For Buddha’s arrival, the extended cut supersedes the 2.40 s version.

## Run

Serve this directory with `python3 -m http.server 3000 --bind 127.0.0.1` and open http://127.0.0.1:3000. Or run `python3 offline.py Pantheon.html` to build a single file to open in a current browser. No package installation is required for playback.

The first view is the persistent hand shadow. Select **Heavenly Palm** to watch it spread over the field. Choose **Resolve round** to bring the stone hand down. Tap red fighters to change Hold, then resolve or defeat the caster. **Replay** repeats the current clip and its choices. Use **Cast again** to restart the whole sequence. Choose ¼× or ½× before replay or during playback. Drag the timeline to inspect an individual beat. The sliders menu contains reduced motion and looping. Planning waits even when looping is enabled. Switching effects interrupts playback.

**Invisibility** shows the opposing player's view. Each new selection chooses a private cardinal step. Replay keeps that choice. Try a direct miss, an area hit, and a competing claim. For either **Summon**, tap any blue home cell, change the home selector or undo placement. This fixture jumps straight to the public arrival. It does not implement the private hand, deck, drag reservations or order engine.

## Reference status and ownership

The first study used original stand-ins for Ashen Strand and Laurel Falls. The [board prototype](../../pantheon/board/README.md#build-and-play) now includes the reference entrances and terrain. For integration, map lighting and reflections to the host terrain and use the [current signature timing](../../pantheon/board-design.md#signature-timing).

The ten PNGs and two portrait WebPs are unmodified copies from outscale/art/sprites and outscale/art/sizes/384. The parent project's outscale/art/README.md holds their provenance and terms. The scene, hand, flowers, linen and masks are editable pixel drawings in JavaScript. The board is always 576 × 576 source pixels. CSS scales the same backing store on both devices. A–G run left to right, 1–7 top to bottom in this fixture. Invisible Man uses provisional Common staging. Buddha is Mythic.

## Engine handoff

* **events.js** is a throwaway fixture provider. The engine owns legal orders, privacy, health, outcomes, charge consumption, timing and both sides' simultaneous resolution. Use stable actor instance IDs including the seat, even for mirror lineups. Separate the art ID from that instance key. Never send raw private replay data to an opponent. The local harness holds both halves for demonstration only.
* **scene.js** composes one frame from a supplied view and clock. Replace sample() with the viewer's sanitized event snapshot. Keep the engine's board transform, health UI, draw order and pose scheduler. For a different board size, replace arena.tile, the lighting mask and the projection around the board center. Use the functions in effects.js and palm.js as the rendering boundary. They own no timers, game state or network I/O.
* Render terrain, field lighting and warning, then ground shadows and depth-sorted units. Render health bars with their units. Draw the stone hand and debris above them, then draw damage forecasts and actual losses last. The clips in effects.js use elapsed milliseconds converted to normalized progress. Paint once more from current state on interruption or skip. Never fire damage callbacks from the clock. Keep the warning in the snapshot between phases. End the clock on a finished duel. Freeze offscreen. Reduced motion uses settled poses, the persistent warning, and still results.
* **Invisibility** begins on order reveal before attacks. Pass the public start pose to unweave with amount 1 → 0. Remove all drawing, targeting, marker, shadow, health, path, sound and accessibility anchors while hidden. Only the referee resolves occupancy, area hits, movement and collisions. On roundEnd, provide the public final cell and paint amount 0 → 1 there before planning starts. If defeated, omit reassembly. Public hit cues may refer to the starting cell before movement. Withhold collision outcomes until round end. The sanitized event and canvas parity tests cover all four possible destinations.
* **Heavenly Palm A** uses warning with cast 0 → 1. The cast is a shadow on the terrain with a broken reflection on the water. Only the resolve phase brings the stone carving into view. The carving is centered near D4. Its thumb and little finger reach beyond the goal edges and its middle finger extends past the near rank. A longer forearm in the master drawing keeps the palm low without detaching it from the top of the frame. The stone treatment supersedes the golden prop described in the board document for this study. Begin only on a valid cast in rounds 1–19 after Petrification. Store the warning by cast ID and caster instance. Both players see the same warning across the next planning window. Show each viewer only their authorized forecasts, including their own pending Holds. Do not disclose a rival's pending orders. Buddha is free to act. In this fixture, tapping a fighter plays the defender's role.
* After movement, traps, hammer and marked columns, accept either cancellation or an authoritative impact before scoring. An earlier knockout permanently retires this cast ID even on revival. Freeze the last skyState and increase breakup to 1 on cancellation. Petrification after casting does not revoke a living caster's warning. Both due Palms use the same survival snapshot. Composite one arena response and supply both sets of results simultaneously. The fixture renders a single cast. Call stoneHand for the descent with down 0 → 1. Start cracks and debris only at the 1320 ms contact cue in the resolve clip. The after value drives the settling and rebound of each chip. All fragments are seeded for scrubbing and replay. The referee supplies actual losses after Hold (1 instead of 3), resistance, shields, Petrification and arrival immunity. Blocked steps receive no Hold discount. Warning-round arrivals are vulnerable. Impact-round arrivals are protected. Hidden enemies still take area damage, with no hidden location painted. Remove casualties before scoring. The on-screen cases use unshielded enemies.
* **Performance** uses seeded thresholds, cached land and water, light shafts, flower cels, carved stone and silhouette masks. The 24 Hz preview clock sleeps during planning, pause, offscreen and settled states. Keep those optimizations when replacing the scene. Use a device profiler for heat and battery claims.

## Handoff to the fighter animator

Supply a current cel as `{image, sx, sy, w, h, ax, ay}` to cel() in effects.js. Source coordinates address an atlas, and ax and ay are the foot point in that rectangle. The original 64 × 72 has anchor (32,72). The approved 112 × 96 Leonidas example has anchor (56,96). Mirror around the foot anchor. The scratch surface allows 160 × 128 with the feet at (80,110). Expand it for larger weapons. Keep native transparent outlines. No poses were redrawn here.

| Cue | Requested pose or socket | Fallback and release |
|---|---|---|
| Invisible Man arrival | Existing neutral pose. Keep boots planted and preserve the binding in his raised hand. | Neutral throughout. Return to idle at 1350 ms. |
| Invisibility | Optional pull on the loose strip at reveal, 0–80 ms. Hold the final cel during disassembly. | Neutral. Glasses glint at (+13, −59) facing right. No walk cel in the opponent stream. Resume idle after reassembly at 2640 ms. |
| Buddha arrival | Seated neutral, knees anchored on the blossom. | Existing sprite throughout. Settle by 2400 ms. |
| Heavenly Palm | Optional slight wrist opening from 0–250 ms. Give the raised palm socket in local pixels per cel. | Neutral already presents the palm at (+17, −43). Release by 1050 ms. Never lock a pose through planning. Defeat and hit clips remain with the fighter animator. |

## Verification

Run `node --test events.test.mjs`. With the preview running on port 3000, `python3 review.py` uses Playwright Python and /usr/bin/chromium for viewport checks, interruption, forecast changes, cancellation, reduced motion, both maps, replay, undo and frame comparisons. The benchmark measures host draw dispatch time, excluding screen presentation. Full repository checks are npm run check and npm test at the repository root.
