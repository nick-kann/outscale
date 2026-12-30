# Pantheon • Mythic effects

**[Current effects](../README.md)** — Use this page for the four signatures. The [extended Mythic summons](../ascend/README.md) replace all four original arrivals.

A standalone review for Zeus, Odin, Grim Reaper and Ra. The four summons use the 1,660 ms Mythic timing from the board prototype. Their signatures play independently and consume public outcomes recorded from the 90-fighter resolver. No changes are needed to the live beta, roster, engine, sprite sheets or earlier reviews.

## Review

Serve this folder with `python3 -m http.server 3000 --bind 127.0.0.1` and open http://127.0.0.1:3000/. When serving the parent study, open /mythics/. Use `?fighter=odin`, `?fighter=reaper`, `?fighter=ra` or `?fighter=zeus` to select a starting portrait. The opening frame is a still and Play begins the full arrival. Tap a portrait or a blue home square to replay an entrance. The home menu covers all seven squares and Undo removes the placement.

Tap the signature beside Summon to play an exchange. The buttons under the board show other outcomes. Odin pauses indefinitely on his marked lane. Select an outcome to see movement and the delayed strike. Tap Gungnir to start the mark again. Sunrise demonstrates Ra’s passive with recorded incoming hits. In a duel the player cannot order Sunrise or choose its target.

The transport supports play, pause, replay, skip, scrubbing and ¼×, ½× and 1× speed. Use the settings menu for reduced motion or looping. Switching scenes interrupts playback. Switching maps preserves the current time. The preview uses one 420 × 468 pixel board for desktop, landscape and portrait. A–G run left to right and 1–7 top to bottom.

## References

The work stays under outscale/studies/pantheon-effects/mythics on docs/pantheon-board-redesign at 6f61d52. The newer reference is nick-kann/outscale main at 659b809. Consult outscale/pantheon/PANTHEON-HANDOFF.md, board-design.md, board-abilities.md, roster.md and board/RULES.md there. All four cards belong to the first 17. The confirmed Mythics also include Buddha and Sun Wukong, reviewed separately. The frozen beta and historical paper trials have different targeting and timing.

The sprites, motion clips, portraits and scenery come from OUTSCALE. See outscale/art/README.md for provenance and outscale/art/fighter-animation.md for pose standards. The sheets are unchanged. The study uses the timing manifest, animated PNG sprite atlases and player from pantheon/motion/preview. The terrain and Zeus entrance come from pantheon/board, including its original hand-plotted storm forks, cloud banks, two lighting plates, water, contact seal and fragments. The standalone adapter binds their drawing functions to the review canvas and its clock.

## Art and cues

| Fighter | Arrival | Ability and visible results |
| --- | --- | --- |
| Zeus | One bolt lands at his feet. The rest of the storm lights the horizon, both banks and wet stone. | Chain Lightning shows his portrait in the sky, then traces the ordered path through touching enemies. The three HP changes share a 1,060 ms cue. The effect can stop after one or two enemies. Aegis on the first target prevents its loss and the chain continues. |
| Odin | Two ravens cross an aurora, bank and fold into his cloak. | Gungnir strikes Athena for 2 at 866 ms and marks all of lane 4. Movement finishes by 550 ms of the second clip. The engraved spear crosses the lane and resolves at 1,240 ms before scoring. Review staying, dodging, crossing and Odin falling first. His mark survives his death. |
| Grim Reaper | A hood rises behind the water. Wisps pull into a torn shroud on the chosen stone. | Last Hour drains the hanging glass into a scythe stroke at 957 ms. A target on 3 hearts can be reached through a guard. Aegis does not absorb piercing damage. Tin’s armor reduces the loss to 1. Florence’s earlier heal leaves Leonidas on 3. |
| Ra | A winged solar disk unfurls over the water and casts a shaft of light to the home stone. | Sunrise is passive. Incoming hits land at 593 ms. The ankh pulls a rescued fighter back to the same square on 3 hearts at 1,470 ms. No step follows. Try two casualties or prevent the rescue by distance or Ra's death. |

## Engine and motion handoff

- records.cjs builds 16 scripted ten-fighter exchanges against a separate checkout. It asks board/core.cjs for legal orders, resolves them, then extracts only the needed fields from sceneFor(scene, 0). records.js holds the compact public samples. The preview ships no engine or hidden plans. It offers example outcomes, without implementing a full match or open-ended targeting.
- For a live adapter, key actors by the seat-specific ID. Strip the r- prefix only for the art lookup. Use the authorized opening, protectedBoard, damage events, saved IDs, step records, marks and final board. Use the public Zeus order to preserve chain order. Use actual loss and HP for the numbers. The host owns legality, timing, statuses, charge use, scoring and private information. Keep each saved fighter in its original slot. A new hero on impact round is outside Gungnir's eligible set. Petrification prevents that damage. Let the referee decide which targets receive a cue.
- The review casts from the left. Mirror the cast sockets, lane direction and weapon travel together for the other seat. Both primary and lateral motions should use the host projection. Replace events.js fixtures with normalized public snapshots. In particular, carry the marked lane from the initial Odin event into the delayed phase. The sample gets it from the preceding odin-mark record. A host cancellation or duel end clears both stages. Defeating Odin alone leaves the warning intact.
- Use createScene(canvas) from scene.js to get a synchronous render(state, view) callback after asset loading. A sample state is `{id:'odin',phase:'next',trial:'cross',home:3,day:true,time:1180,reduced:false}`. Omitting view uses the bundled record. Render from elapsed time. Never apply damage from an animation timer. Draw background and ground effects, then foot-sorted units, foreground weapons and finally status overlays. Keep the host UI and scheduler when integrating. Skip or interrupt by replacing the current view. The preview timer stops at rest, when offscreen or hidden, and while waiting for the next round.
- Fighter motion stays with the animator. The original 112 × 96 cel anchors at (56, 96). Keep nearest-neighbor sampling. Zeus uses the existing raised bolt and throw. A clean palm socket around 567 ms would help replace the baked short bolt. Odin needs the forward spear tip at 636 ms and can release into idle after the mark. Reaper uses the stock windup and the spectacle follows his blade after 583 ms. Ra borrows the raised ankh from his attack at 688 ms after incoming damage. For the rescued ally, this preview reverses the early defeat cels before returning to neutral. A dedicated get-up clip from the motion team can replace this fallback. No art poses are overwritten.

## Source and checks

Edit arrivals.js for the three new arrival drawings and Zeus staging. sky.js contains the palettes, reflections, feathers and shared lighting. signatures.js owns the four ability passes. field.js handles projection and pose caching. The generated files are storm.js, landscape.js, player.js, clips.js, assets and records.js. To refresh them from main run these commands in this directory using a checkout at the reference revision.

```sh
python3 prepare.py /path/to/v2-checkout
node records.cjs /path/to/v2-checkout
node --test events.test.mjs
python3 offline.py Pantheon-Mythics.html
```

The included files work without rebuilding. With a local server, Python Playwright and /usr/bin/chromium, run `python3 review.py http://127.0.0.1:3000/ Pantheon-Mythics.html` to check responsive layout, replay, interruption, undo, both maps, outcome branches, reduced motion and offline parity. Testing used 12 Chromium viewport sizes down to 320 × 568. The timing sample covers 794 ten-unit frames on the host, excluding screen presentation. No physical phone battery, heat or sustained frame pacing measurements were made.
