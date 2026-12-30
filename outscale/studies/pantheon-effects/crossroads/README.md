# Pantheon · Crossroads

**[Current effects](../README.md)** — Use [Ascend](../ascend/README.md) for the Hermes, Michael and Santa arrivals and for Wings of Olympus. Keep the Genie’s arrival here. The Horseman and Musashi retain their reviewed Rare entrances.

An isolated review of twelve summons, twelve signatures and 37 outcomes. The previous Hercules revision lives separately in the twelve study. This study has no connection to the live beta. It changes no engine code, balance, deployment, shared fighter art or other agent's files.

## Review

Open the standalone HTML download in a recent browser, or serve this directory with `python3 -m http.server 3000 --bind 127.0.0.1` and visit http://127.0.0.1:3000/. Use /crossroads/ when serving the parent. Add `?fighter=genie` or any ID from the table to start at a particular portrait.

Tap Play for the complete entrance from the opening still. Select a tier, then a fighter. Tap a blue home square or choose A1 through A7 in the menu. Undo cancels the placement. Select the ability beside Summon and switch among its examples. Ashen Strand and Laurel Falls use the same logical board on desktop and mobile. Switching the arena preserves time.

Drag the timeline, pause, replay or skip to the result. Use ½× and ¼× to inspect timing. Playback settings include a loop and reduced motion, which initially follows the OS preference. Reduced motion shows settled positions and public health changes. Space toggles playback and R replays when the page body has focus. Switching examples, heroes or phases interrupts the old sequence.

## Rule and visual sources

The study is on docs/pantheon-board-redesign at 6f61d52. Main at afbe470 supplies the animation sheets, timing manifest, terrain and rule examples. See outscale/pantheon/PANTHEON-HANDOFF.md, board-design.md, board-abilities.md, collection-ideas.md and board/RULES.md. Detailed timing, including the Genie's wishes, takes precedence over older pitches. Stats come through board/roster.cjs. The 73 additional abilities are playtest drafts.

Tier assignments follow the working shortlist in roster.md with the illustrated groupings for the lower tiers. They remain provisional. The three clocks follow board/arrivals.js. Commons get a compact 620 ms gesture. Rares add a silhouette and follow-through over 830 ms. Legendaries have 1,160 ms for staged reveals, larger props and reflected light. No arrival inflicts damage.

| Fighter ID | Entrance | Ability and key frames in ms |
| --- | --- | --- |
| aladdin | A flame rises to the lamp | Magic Carpet travels from 300 to 1,070. The carpet clears an adjacent friend or enemy and lands directly beyond. A shared claim sends both back. |
| gingerbread | A flour-dusted hop with crumbs | Catch Me shows both public options in this position while ready. Reveal selects one. Run sideways through clear squares at 291–862. |
| billy | Saloon doors swing back on their hinges | Quick Draw checks a clear basic attacker within two. Hit for 2 at 582. If the opponent survives, the reply lands at 908. No basic means no shot. |
| zorro | The cape sweeps past a dropped rose | Disarming Slash cuts a Z into the target. At 860 the enemy loses 1. Each damaging signature hit loses 2 damage. Basic attacks retain full strength. |
| horseman | Firelit hooves emerge past cemetery railings | Pursuit marks a wounded enemy within three. Only a changed final position after movement draws the flaming pumpkin for 3 at 1,196. A clash fails the test. |
| musashi | Bamboo and a sunset silhouette | Two Swords guards against the sole adjacent enemy. Only a basic aimed at Musashi meets the parry and 3-point counter at 913. |
| suntzu | A bamboo manuscript unrolls | Divide ties seals to a touching pair. After movement each takes 2 at 1,220 if they still touch, including diagonally. Separating breaks the link. |
| genghis | Horsehair standards lift in the wind | Encircle traps an adjacent enemy between the archer and an ally directly opposite. The hit at 825 deals 4 or 1 before protection. |
| genie | A jade plume uncoils from the original lamp | Three Wishes spends the single charge on one ally within two. Life heals up to 4 at 751 before the hit at 1,340. Power adds 2 to a basic. Freedom uses the chosen direction from the post-step cell, after ordinary claims, off the goal. |
| hermes | Winged caduceus and a running arrival | Winged Sandals moves sideways up to three squares and ends beside a teammate. The path runs from 319 to 984. Check both distances and a collision. |
| michael | A stained-glass arch casts colored light on the stone | Guardian Wings gives an adjacent ally 2 shield. An absorbed hit at 885 releases one feather per enemy beside Michael and hits each for 1 at 1,309. No hit means no retaliation. |
| santa | A sleigh passes overhead, leaving a drift of snow | Special Delivery restores 1 to each of up to three wounded allies in distinct lanes. Parcels arrive at 984, 1,132 and 1,280. The host resolves these heals before attacks. |

## Rendering and gameplay integration

`records.cjs` is an offline builder. It selects legal examples, calls resolveRound and extracts public outcomes from sceneFor(result, 0). records.js contains just those samples. The referee owns targets, timing order, health, charges, blocked movement and scoring. The preview cannot adjudicate arbitrary orders.

```js
import {createScene} from './scene.js'
const render = await createScene(canvas) // 420 × 468 logical pixels
render({id:'genie',phase:'cast',trial:'free',home:3,day:true,time:1120,reduced:false})
```

The optional second argument to render is a viewer snapshot in the shape returned by fixture in events.js. Supply fresh units, caster, target, other, gains, hits, steps, group, choice, landing, hints and the public reply cue. Keep linked unit references identical across the snapshot. Use seat-prefixed IDs for identity and bare names for asset lookup. Home is zero-based. Day selects Laurel Falls. For reduced motion pass the phase length and reduced true.

Use host events for timing. In particular, wait for Quick Draw before firing the reply and finish ordinary steps before testing Pursuit, Divide or Freedom. Never use a replay clock to apply damage. Read the host's actual attempted and absorbed hits, affected units and post-move destinations. Advertise every legal Catch Me option during planning without leaking a selected option. The preview gives these hints a short lead-in for review. Keep them visible for the whole ready planning window in a match. Replace the fixed demonstration angles and bar offsets with projected sockets and proximity checks for the host and mirror the appropriate cues for the opposite seat.

Draw terrain and tile cues first, then depth-sorted actors, foreground effects and status. The standalone clock caps animation at 24 fps and suspends while obscured, outside the viewport, paused or finished. Reuse the host clock and cached cels for the integrated renderer. A new snapshot cancels all transients with no outstanding effect timers. Skip and reduced motion use the same resolved state.

## Handoff to the motion artist

Use the original nearest-neighbor 112 × 96 cells anchored at (56, 96) in outscale/pantheon/motion/preview. The study imports the existing poses without drawing new limbs or editing the atlases. See outscale/art/fighter-animation.md for the approved Leonidas comparison. Preserve the foot pivot and supply these cues for integration.

- Keep Aladdin's soles on the carpet. His shadow follows the projected floor. Gingerbread can reuse his run. Billy's muzzle flash starts near 405 ms. Give Zorro three rapier endpoints between 497 and 837 ms for the three cuts.
- The Horseman keeps the lit pumpkin in his hand. The effect sends a spectral copy only after successful movement. Musashi needs a second hand socket for the parry, then the original overhead strike. Use the scroll edge as Sun Tzu's ribbon origin. The recurve releases at 582 ms for Genghis.
- Keep the Genie's lamp fixed during the reveal. The wish starts at the extended palm. Hermes needs a trailing sandal socket during the stride. Michael's protective feathers wrap the ally separately from his own wings. Santa's sheet includes a small parcel in flight. This study switches to recovery during its release. A clean hand-only recovery and three independent parcel cues will allow precise handoffs.

## Rebuild and checks

Edit arrivals.js, signatures.js and detail.js for the individual drawings. pixels.js holds the integer scan conversion. field.js projects the board and caches art. events.js sets timings and review text. The bundled assets, player.js, clips.js, landscape.js and records.js are generated. Playback works without a checkout or package installation.

```sh
python3 prepare.py /path/to/v2-checkout
node records.cjs /path/to/v2-checkout
node --test --test-isolation=none events.test.mjs
python3 offline.py /tmp/Pantheon-Crossroads.html
python3 -m http.server 3000 --bind 127.0.0.1
```

From another shell with Python Playwright and Chromium, run `python3 review.py http://127.0.0.1:3000/ /tmp/Pantheon-Crossroads.html`. The checks exercise 12 viewport sizes, ten fighters, every example in both arenas, touch placement, interruption, replay, undo, slow playback, reduced motion and 48 offline comparisons. Timing is from headless Chromium. Physical phone power use and heat remain unmeasured.

## Second review

Musashi uses the resting blade to catch the club at 530 ms and the original strike at 913 ms. Remove the earlier request for a second hand socket. Zorro reuses his extension cels in three thrusts at 180, 413 and 639 ms with recovery in between. Each has a separate point glint. No drawn glyph or duplicate blade remains. The Genie rises from his single lamp at giant scale framed by palace towers and reflected light. All three retain the same resolved effects. Use ?fighter=musashi&phase=cast or ?fighter=zorro&phase=cast to open their actions directly.
