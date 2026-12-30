# Pantheon · Twelve fighter effects

**[Current effects](../README.md)** — Use [Ascend](../ascend/README.md) for the four Legendary arrivals and for Earthshaker and God of War. Lion’s Blow and Battle Frenzy below are historical examples.

An isolated study under outscale/studies/pantheon-effects/twelve on docs/pantheon-board-redesign at 6f61d52. Each of the twelve fighters has an entrance and three playable examples of one signature. Each scene starts with five fighters per side including the arrival. No changes to the live beta, shared rules, original sprites or other studies.

## Review

Open the offline HTML file directly in a modern browser or serve this directory with `python3 -m http.server 3000 --bind 127.0.0.1` and visit http://127.0.0.1:3000/. When serving the parent directory, use /twelve/. Append `?fighter=loki` to start on Loki or substitute another ID from the table.

The opening image is a still. Press Play for the full entrance. Tap a portrait to change the fighter and start their summon. Tap one of the seven home squares or select it from the menu to place the fighter. Undo cancels deployment. Select the signature next to Summon and try the three outcomes below it. Changing the arena preserves the clock. The same 7 × 7 field appears on mobile and desktop.

Drag the timeline to inspect a frame. Use pause, replay, skip, ½× and ¼× for timing. The settings menu includes loop and reduced motion. Reduced motion follows the OS preference initially and displays settled results. Space toggles playback and R replays when the page body has focus. Switching fighters, phases or outcomes interrupts the previous sequence.

## Direction and rules

Source art, motion, board projection and outcomes use the 90-fighter main checkout at 659b809. The subsequent main changes checked during this study did not alter the relevant rules or assets. Review PANTHEON-HANDOFF.md, board-design.md and board/RULES.md under outscale/pantheon for order timing. The current descriptions are in board-abilities.md and collection-ideas.md. The samples come from legal orders in that board implementation.

Tier assignments are provisional, following the roster.md proposal and existing reference entrances in board/arrivals.js. The three timing groups use the board clocks. Commons take 620 ms with one focal action near the weapon or feet. Rares take 830 ms and layer an emblem or secondary motion over the landing. Legendaries take 1,160 ms with larger props, stronger local illumination and a second motion beat. David and Blackbeard preserve the reference entrance routines with the study's pixel lighting, animated atlas and foot anchors.

| ID | Entrance | Signature review |
| --- | --- | --- |
| david | Stone skims the dust | Giant Slayer reaches three past Leonidas and hits a fighter costing at least 5 for 3 at 752 ms. Try Aegis and lethal damage. |
| blackbeard | Pistol flash and curling smoke | Broadside reaches three on a cardinal line and hits each enemy for 2 at 867 ms. Compare a gap and the vertical shot. |
| tin | Steam and skipping rivets | Riveted Plate activates on ranged contact. At 790 ms the combined damage drops by 2. Compare melee only and an already spent charge. |
| ahab | A break of seawater at his boots | Harpoon tags the first enemy up to four away for 1 at 723 ms. The rope follows movement and pulls one clear square at 1,236–1,588 ms. A blocked pull still deals damage. |
| werewolf | Moon behind the silhouette | Blood Hunt follows the basic hit at 590 ms. Only a surviving attacker whose target fell gets up to 2 health at 1,170 ms. Full health still spends the charge. |
| joan | Twin fleur-de-lis standards | Rally protects wounded allies within two. Each gets 1 shield and those ahead get another. Compare hits at 1,080 ms with unspent shields. |
| minotaur | A fiery maze traced into the stone | Bull Rush travels up to two forward squares at 258–737 ms. The horns stop before the first fighter and deal 3 to an enemy. Try adjacent and clear lanes. |
| pegasus | Feathers settle through a hoof landing | Air Lift moves wounded Mulan from E4 to C3 or C5 at 607–1,420 ms. If the landing is claimed, she stays put. Health stays at 2. |
| hercules | Two fluted bronze pillars slide apart as Hercules steps through | Lion’s Blow hits adjacent Leonidas for 5 at 891 ms. Try Shield Wall or lethal damage. The number shows actual health lost. |
| apollo | A golden lyre opens around a rising sun | Sunshaft crosses up to four clear diagonal steps for 3 at 1,042 ms. Try the short path and Aegis. |
| ares | Four spear standards hit the paving | Battle Frenzy strikes every edge neighbor on the opposing team at 885 ms. One takes 1. With two or more, each takes 2. |
| loki | Two serpent silhouettes converge | Switch Places exchanges two enemies at 849–1,459 ms using their positions after movement. Splitting up prevents the swap. |

## Host integration

`records.cjs` calls legal, resolveRound and sceneFor(result, 0) in a separate checkout. Only the viewer's projected examples ship in records.js. No plan input or live referee runs in the browser. The host must own legal choices, targeting, charges, damage, shields, collision, survival and scoring.

```js
import {createScene} from './scene.js'
const render = await createScene(canvas) // 420 × 468 logical pixels
render({id:'loki', phase:'cast', trial:'move', time:1100, home:3, day:true, reduced:false})
```

Use phase 'summon' for entrances. Home is zero-based and day selects Laurel Falls. For reduced motion set time to the phase length exported by events.js. The optional second argument to render takes a normalized view as returned by fixture in events.js. Supply a fresh viewer snapshot for each clock position. Unit IDs include the seat prefix. Use the bare name for asset lookup. Keep references to those same unit objects in caster, target, other, group, hits and steps. Supply opening coordinates, current and final health, actual losses, passive triggers, heal, protection, landing and line. Steps are chronological with phase, to, start, end and clash. Use the final successful step for each destination.

The examples stage the left seat and fixed directions. For production, mirror sockets and forward direction for the opposite seat, transform weapon paths for the resolved axis and use host phase cues for concurrent effects. Replace sample cues such as Hercules's wall trial and Joan's forward bonus with explicit protection sources and amounts. Resolve displacement and passive eligibility in the host. Never change game state from an animation timer. To cancel, clear the playback callback and render the replacement snapshot. Each frame is deterministic and has no outstanding effect callbacks.

scene.js draws terrain, ground effects, depth-sorted actors, foreground effects and status in order. Reuse the host clock for these layers. The standalone player caps playback at 24 fps and stops work on pause, completion, invisibility or scrolling out of view. Coarse lighting and integer pixel paths use cached terrain and sprite frames. The preview uses the same canvas dimensions at every display density.

## Handoff to the fighter animator

Keep the 112 × 96 atlas with a (56, 96) foot anchor and nearest-neighbor sampling per outscale/art/README.md and fighter-animation.md. The study reads existing motion clips. All weapons in flight, wings around the passenger, marks and impact effects are separate drawings. No fighter poses were redrawn.

- David needs a sling release cue at 454 ms to meet the existing stone. Blackbeard uses a pistol flash on entry and separate deck gun recoil from 483 ms on cast. Tin's plate is automatic and requires no cast.
- Ahab currently retains his spear on the stock sheet. For production, separate the harpoon head at 518 ms and hold the hand on the cord through the reel. The released head is a separate effect here.
- Werewolf uses his basic attack and a survival cue. For Joan use the raised standard as the shield origin. Keep Minotaur's feet aligned with the charge and attach horns ahead of the face. Pegasus stays at the origin while spectral wings carry the other fighter. Keep the passenger shadow on the ground.
- Hercules needs the club contact at 891 ms. Give Apollo an arrow release at 575 ms and use the same bow origin for both ranges. Ares uses one extension per affected edge at the shared contact time. Loki needs a staff-tip cue for the two snakes before they wind around the resolved pair.

## Editable files and verification

Edit arrivals.js and signatures.js for animation, detail.js for props and lighting, pixels.js for raster primitives, field.js for projection and sprite caching and events.js for timing and descriptions. prepare.py refreshes assets, clips.js, player.js, landscape.js and classic.js, including the two adapted entrance functions from board/arrivals.js. Back up any edits to generated files before refreshing. The packaged files already contain the required art.

```sh
python3 prepare.py /path/to/v2-checkout
node records.cjs /path/to/v2-checkout
node --test --test-isolation=none events.test.mjs
python3 offline.py /tmp/Pantheon-Twelve.html
python3 -m http.server 3000 --bind 127.0.0.1
```

From another shell with Python Playwright and Chromium installed, run `python3 review.py http://127.0.0.1:3000/ /tmp/Pantheon-Twelve.html`. The 14 event tests cover legal sample outcomes, seven home placements per fighter, undo and seeking. Chromium checks 12 viewport sizes, both arenas, all 36 outcomes, ten fighters, playback controls, interruption, reduced motion and 48 hosted versus offline frame comparisons. Headless timing does not measure physical handset battery drain.

## Hercules revision

The old shockwave and explosive landing are retired. The bronze columns rise, slide apart, and settle beneath the pavement as the original walk resolves to idle. This is an entrance cue only. Lion’s Blow retains its own lion and impact timing.
