# Pantheon · Legendary effects and extended Mythic summons

This standalone study uses OUTSCALE's board v3 viewer recordings and fighter art. The local redesign checkout was fast-forwarded to main at `4db0461`. The [board build](../../../pantheon/board/effect-build.mjs) packages the drawing modules for Pantheon Beta. The standalone review pages stay local.

## Review

Open any built page in a modern browser with ES modules and import maps. Each page embeds all its art and code. A local HTTP server gives the most reliable storage and clipboard behavior.

| Page | Contents |
| --- | --- |
| `index.html` | The 12 Legendary arrivals under review and all six v3 ability pairs |
| `mythic-v2/index.html` | Six extended summons with a fresh notebook |
| `mythic/index.html` | Original six summons with the original notebook |

Tap a portrait or Replay to start from the beginning. Play resumes a paused clip. Select ¼× or ½× to inspect contact frames, drag to seek, or skip to the settled board. The playback menu includes loop and reduced motion. Choose either arena at the same time in the clip. In Summons, tap A1–A7 or choose a home row. Undo interrupts placement. In Abilities, tap a different result to start its recording. Arrows page through each group. Switching fighters always interrupts the current effect.

Direct links include `?fighter=apollo`, `?fighter=athena`, `?phase=cast&fighter=hercules&trial=collision` and `mythic-v2/?fighter=reaper`. The opening pose is paused for review. Space and R work outside form fields.

Mythic notes are stored locally by fighter, version, browser and origin. They are never sent to a server. Review notes combines all six in roster order. Copy all notes uses the clipboard when available and otherwise selects the combined text for manual copying. If local storage is blocked, copy before leaving the page.

## Visual direction

The 1.16 s Legendary arrivals use the 420 × 468 board and local scenery. Loki summons two doubles in green foxfire, Ares breaks a shield wall, Hermes banks into a skid and Athena rises through olive branches as the owl sheds leaves. Apollo's plucked strings catch a small sunrise with broken reflections. Poseidon rolls in on the surf, Hades parts chained gates, Anubis raises a winged scarab and Michael descends through colored glass. Hercules forces bronze pillars apart. Merlin calls a dragon from his book. Santa's sleigh scatters snow and a parcel skids out.

The extended Mythic passes use a separate elapsed fraction (`reel`) so the new anticipation and environmental beats have their own timing. The original arrival clock is remapped around the reveal. These are proposed review durations. They do not extend a game turn.

| Fighter | Original | Extended | New action |
| --- | ---: | ---: | --- |
| Zeus | 1.66 s | 2.80 s | A gold eagle banks beneath the score. A single bolt opens short, glowing cracks at Zeus’s feet. |
| Odin | 1.66 s | 2.90 s | Yggdrasil grows into the aurora. Roots split around the river stones while the two ravens descend. |
| Ra | 1.66 s | 2.86 s | A dark disk uncovers the winged sun. Obelisks cast long shadows and daylight reaches the terrace. |
| Grim Reaper | 1.66 s | 3.10 s | A moving edge of night covers the arena. A scythe rises behind the cowl. Night holds over the full board around 1.0–2.1 s and retreats as he takes shape. The UI sits above the veil. |
| Sun Wukong | 1.66 s | 2.80 s | His staff extends above a ridge during the first cloud pass. He banks back and sends low clouds out on landing. |
| Buddha | 2.40 s | 2.95 s | A great lotus opens between temple roofs. A shaft of gold light descends onto the foreground lotus as it releases Buddha. |

The Buddha comparison deliberately keeps the earlier 576 × 576 temple study and its own two arena paintings. Its native aspect ratio is preserved. Both cuts use the same underlying summon art, including the earlier Wukong and Buddha sheets. No Mythic ability has changed.

## Engine and pose handoff

Use `sceneFor(scene, viewerSeat)` from board v3 or the already projected duel playback. Never send raw orders, hidden paths or a simulated opponent's state to this renderer. The review is scoped to these fixtures and the supplied fighter atlases. To integrate into a full match, supply the host's unit and coordinate adapters, attach only cues for the active effect and let the host advance its own phases. Skip or interrupt by discarding the old cosmetic time and painting the current authoritative snapshot. Nothing here commits a turn.

- In the bundled Legendary page, `await createScene(canvas)` from `ascend/scene` returns `render(state, viewer)`. Pass `{id,phase:'cast',time,day,crowd:false,reduced:false,trial:0}`. Time is in milliseconds. Day selects Laurel Falls. Omitting viewer selects the paired example. The review's Full board option adds background spectators only to a local paint list. Untick it for the exact recording. The summon adapter uses `phase:'summon'`, `home:0..6` and `undo`.
- `events.js` maps confirmed viewer events to local presentation times. `frame` samples without mutating the viewer. The board pass is followed by floor effects, mirrored actors in depth order, foreground effects and status bars. `field.js` caches motion cels by sheet, frame and tint. All tinting happens on scratch surfaces. The original sprite proportions and sheet anchors stay intact.
- `heavens.js` adds the large Mythic scenery layers. `extend.py` inserts them at verified depth boundaries in memory during the extended build. The earlier studies stay unchanged. `review.js` supplies the two clocks. Reaper's veil runs after the actors and before HP. Undo, reduced motion and the end frame bypass the extra layers.
- Reuse the supplied idle, walk, attack, damage and defeat clips. No new pose or sheet is required. If bespoke casts are added later, keep the planted foot anchor. Hercules needs arm extension at 695 ms, Athena a shield lift before 487 ms, Hermes a takeoff by 398 ms and Heimdall a gate cue by 397 ms. Ares designates the targets by 372 ms and Hades raises the spirits by 634 ms. The effects own glow, dust, ghost tint, lift and recoil. Do not bake them into fighter cels.

| Effect | Playback boundary |
| --- | --- |
| Earthshaker | Read confirmed hits and the actual displacement. If both the target and `other` are hit, show Tin leaving D4 at 695 ms, striking Mulan at 905 ms and returning by 1,225 ms. The two contacts split a single volley visually. No displacement is issued for that bounce. The push example follows the recorded step. |
| Divine Phalanx | Show the 3 shield on the cast target. Only the confirmed relay passes 2 after movement at 1,590 ms. |
| Wings of Olympus | Read both steps sharing Hermes as source. A contested landing pulls the pair back without completing the flight. |
| Bifröst | Follow the supplied from and to squares. The bridge breaks on clash and Heimdall stays on his original square. |
| God of War | Mark predicted targets. Only confirmed signature hits fall at 1,280 ms after the normal volley. There is also a no-trigger example. |
| Army of the Underworld | Use each recorded spirit and origin, with Hades as caster. Shots land at 1,030 ms. Ghosts are temporary paint layers. Prior round shows the grave marks being created. |

The transport caps active drawing at 24 fps and sleeps while paused, offscreen, hidden or finished. Maps, sky plates and cels are cached on demand. Reduced motion samples the settled result with static indicators. Hardware power draw has not been measured.

## Rebuild and verify

Run from this directory. Python 3 builds all three pages with the standard library. The builder reads the neighboring studies plus `outscale/pantheon/motion/preview/art` and `playtests/effect-fixtures.json`. The standalone source archive supplies equivalent inputs under `../reference/` when the repository is absent. `clips.js` and `records.js` are generated. Edit `arrivals.js`, `props.js`, `spells.js` or `heavens.js` for art. The HTML files are generated outputs.

```sh
python3 build.py
node --test --test-isolation=none check.mjs
python3 -m http.server 3000 --bind 127.0.0.1
```

From a second shell in this directory with Playwright for Python and Chromium installed, run `python3 verify.py http://127.0.0.1:3000/`. Set `CHROMIUM` if needed. The browser test uses an isolated session for notes. It checks both arenas, mobile and desktop layouts, placement, outcome changes, replay, reduced motion, undo and offline playback. It compares both Mythic versions at their final frames. Node checks both viewers, contact timing and all final unit positions and hit points.
