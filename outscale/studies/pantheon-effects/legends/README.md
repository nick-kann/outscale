# Pantheon • Legendary effects

**[Current effects](../README.md)** — Use this page for Breaking Wave and Weigh the Heart. [Ascend](../ascend/README.md) replaces all four arrivals and the historical Shade and Aegis examples with the new arrivals, Army of the Underworld and Divine Phalanx.

This study covers Poseidon, Hades, Anubis and Athena. It lives under outscale/studies/pantheon-effects/legends on docs/pantheon-board-redesign (6f61d52). It runs independently of the beta, board, fighter animator and earlier studies. It does not change card data, balance or combat rules.

## Review

Open the single offline HTML file in a browser or serve this directory with `python3 -m http.server 3000 --bind 127.0.0.1`. When serving the parent study, use /legends/. You can start on a particular card with ?fighter=hades, ?fighter=anubis, ?fighter=athena or ?fighter=poseidon. The first frame is a still. Play starts the whole summon.

Tap a portrait, then choose any left-edge square on the board or in the Home square menu. Undo cancels placement. Tap the ability name to play an exchange. Each option is a resolved example. Hades and Athena hold at the next planning phase until you select an outcome. Tapping the ability again restarts its first round. The Shade button previews a passive trigger. It never gives the player a manual cast in a match.

Use the transport for pause, replay, skip, seek, ¼×, ½× and 1×. The settings menu has loop and reduced motion. Changing heroes interrupts a clip. Changing maps preserves the clock. The same 420 × 468 logical board is used at every viewport. A–G run left to right and 1–7 top to bottom.

## Artistic and rules references

The source for the current samples is nick-kann/outscale main at 659b809. See outscale/pantheon/PANTHEON-HANDOFF.md, board-design.md, board-abilities.md, collection-ideas.md, board/RULES.md and board/core.cjs. The proposed 15 in roster.md include all four. Treat that list as provisional. The four use the board prototype’s Legendary timing of 1,160 ms with illumination close to the entry square. The existing Athena wreath comes from board/arrivals.js with a pixel light adapter. The other entrances are new. No fighter drawings were changed. See outscale/art/README.md and outscale/art/fighter-animation.md for art provenance and motion standards.

| Hero | Summon | Signature and sample cues |
| --- | --- | --- |
| Poseidon | Two curls of surf lift him out of the paving, then break around his feet. | Breaking Wave covers a three-cell strip. A long crest travels along the vertical selection. A single breaker runs through the horizontal selection. Read ordinary steps first. At 815–1,210 ms, move only fighters with successful displacements. Occupied destinations resist even if the occupant is also pushed. The wave costs no hearts. |
| Hades | Hot cracks open into two iron gates. Chains part as he appears. | Hercules hits Leonidas at 610 ms. The passive consumes a charge. At 1,140 ms the shade takes the fallen ally’s square. It holds through planning, blocks both sides and sinks after movement in the following round. The sample shows legal detours or waiting. It starts with ten fighters and continues with nine plus the shade. |
| Anubis | Sand exposes two carved obelisks and a gold disk. | Weigh the Heart tips the scales, balances the heart against a feather and carries it to the selected home. The wrappings reveal the fighter at 1,540 ms. Each example spends Anubis’s order in round 12 and fills a vacant fifth slot. There are nine fighters before the return and ten after it. The ally has 3 hearts, no unused charge and can act next round. |
| Athena | Olive leaves grow around her bronze shield. | Aegis gives another ally within reach 2 three shield points at 580 ms. Blackbeard hits at 1,050 ms. Two points are spent before Leonidas moves to E4. Follow the remaining stud into the next round. Hercules breaks through for 2 hearts, David’s stone is fully absorbed, or the point expires at round end. |

## Integration and motion handoff

- The inputs are scripted examples. records.cjs selects legal orders in a separate engine checkout, calls resolveRound and reduces sceneFor(scene, 0) to the fields in records.js. No planner or private orders run in the browser. For production, use the authorized viewer projection. Keep legality, charge state, targeting, HP, shields and scoring with the referee. Use public displacements, block marks, drops and actual losses. Never derive gameplay from animation timing.
- Call `const render = await createScene(canvas)` from scene.js with a 420 × 468 backing store. For example, `render({id:'athena',phase:'next',trial:'absorb',time:680,home:3,day:false,reduced:false})`. Pass an optional normalized second argument matching fixture in events.js. It contains a caster, units with seat-specific IDs, hits and timed steps, plus the applicable strip, shade, returned ally or guarded ally. Link hits and steps to the same unit objects. Respect actual kill and end-of-round events. Replace the sample phase boundaries with host cues and schedule effects alongside other actors.
- These samples cast from the left. Mirror horizontal offsets, shield side, wave direction and home selection for a right-side caster. Keep screen projection with the host. Supply the actual previous shade mark, shield carrier and return target. Do not key those by the sample IDs. The planning hold ends on a host event. Cancel a sequence by discarding its state and drawing the new snapshot. Undo, interruption, skipping and a new duel leave no separate particle timelines.
- Preserve the original sprite player, 112 × 96 atlas and (56, 96) anchor. Use nearest-neighbor sampling. Keep the existing idle and attack sequences. Poseidon needs a forward trident socket near 550 ms. Athena’s owl release at about 350 ms can provide the outgoing shield cue. Anubis uses the forward staff while the scales settle. A held upright crook through the balance would be a useful optional cel. Hades remains in idle since Shade is passive. The existing defeat plays on the casualty. Revival reveals a clipped idle cel, with no replacement sprite or pose edits required.
- The renderer redraws from elapsed time. The preview caps playback at 24 fps, caches poses and terrain, and suspends the timer off-screen, when hidden, on pause, while waiting for planning and at rest. Reduced motion goes directly to the settled outcome, including a persistent shade or carried shield where applicable. Device power draw still needs measurement on physical phones.

## Editable files and checks

Edit arrivals.js for entrances, signatures.js for abilities, detail.js for foam, chain links and lighting, and pixels.js for the raster helpers. field.js and scene.js handle projection, layering and pose selection. The generated files are wreath.js, landscape.js, player.js, clips.js, assets and records.js. Rebuild from the reference checkout only when art or rules change.

```sh
python3 prepare.py /path/to/v2-checkout
node records.cjs /path/to/v2-checkout
node --test --test-isolation=none events.test.mjs
python3 offline.py /tmp/Pantheon-Legends.html
python3 -m http.server 3000 --bind 127.0.0.1
```

In a second shell with Playwright and Chromium installed, run `python3 review.py http://127.0.0.1:3000/ /tmp/Pantheon-Legends.html`. This exercises all 13 choices in both arenas, 12 viewport sizes, touch placement, undo, interruption, replay equality, reduced motion, planning holds and offline pixel parity. The frame costs reported by the script measure only the local Chromium run.
