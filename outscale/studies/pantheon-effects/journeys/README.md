# Pantheon · Journeys

**[Current effects](../README.md)** — Use [Ascend](../ascend/README.md) for Merlin’s arrival and Heimdall’s v3 Bifröst. Keep Heimdall’s arrival here. Alexander, Beowulf, Napoleon, Captain Nemo and Jack Frost retain their reviewed Rare entrances.

An independent effects preview for the next 22 fighters with 44 animations and 66 playable examples. The previous Musashi, Zorro and Genie changes are in the separate Crossroads review. No file here is loaded by the published shared board, the beta, or the fighter editor.

## Review on a phone or desktop

Use the single offline HTML download in a current browser, or serve this folder with `python3 -m http.server 3000 --bind 127.0.0.1` and open http://127.0.0.1:3000/. Use /journeys/ when serving the parent folder. To select a portrait directly, append `?fighter=heimdall` or another ID from the table below. Open `?fighter=einstein&phase=cast` for the revised Bent Light.

Press Play to start the full animation from the opening still. Tap a portrait to replay its entrance. The arrows beside the rarity tabs step through six groups. A second tap on an active rarity cycles pages in that tier. The tabs remember their last selection. Choose a blue home square or use the placement menu to try A1 through A7. Undo removes the arriving fighter. Select the signature next to Summon to play three alternatives for that fighter. Changes interrupt the previous sequence.

Scrub the timeline, skip to the result, replay, or use ½× and ¼×. Settings include loop and reduced motion, initially taken from the device. The latter shows a settled result immediately. Space toggles playback and R replays when the page has keyboard focus. Switching arena keeps the same time and placement. All 49 cells remain visible in portrait and landscape.

## Sources

This is an isolated study on docs/pantheon-board-redesign at 6f61d52. Main at 7d8efcd supplies the 90-fighter board, projected example outcomes, art, motion sheets, timings and terrain. See outscale/pantheon/PANTHEON-HANDOFF.md, board-design.md, board-abilities.md, collection-ideas.md, board/RULES.md and board/motion.js. The examples use the current legal orders for the chosen board and the current resolver. The signature pitches for these 22 are still playtest material. Use the proposed Legendary shortlist in roster.md and the illustrated groups for Common and Rare until the roster is finalized.

The entrance budget follows board/arrivals.js. Common has one local cue over 620 ms. Rare adds a distinct silhouette and a second action over 830 ms. Legendary builds a landmark, throws light onto the paving and stages the actor's arrival over 1,160 ms. These are presentation settings only.

## Animation notes

| Page | ID | Summon | Skill and review cue |
| --- | --- | --- | --- |
| Common 1 | alice | Three playing cards fall | Drink Me changes the whole actor's scale for one exchange. A distant shot misses at 834 ms. A neighboring hit still lands. |
| Common 1 | hook | Striped sail on the tide | Crooked Hook catches a diagonal enemy. The rope tracks its step, then reels to the front square from 798 to 1,323 ms if it is clear. |
| Common 1 | houdini | Open shackles fall apart | Escape Act trades stage curtains before attacks. Shots land at the original cell after he appears at home. |
| Common 1 | einstein | A chalkboard appears | Bent Light joins two orders. A glint moves from Einstein’s hand to Robin’s bow. One fletched arrow bends over the blocker to reach a fourth square. Protection still counts at 1,020 ms. |
| Common 2 | bunyan | A stump splits underfoot | Clear Cut meets layered armor at 838 ms. Compare 2 base damage, 5 into three protection and 5 into five protection. |
| Common 2 | shere | Tall grass parts | Ambush requires isolation, including diagonals. The pounce deals 3 within two squares at 758 ms. The foot pivot returns to origin. |
| Common 2 | spartacus | Shackles snap | Break the Line hits for 2 at 694 ms. On defeat only, advance into the opening after movement. |
| Common 2 | helsing | Bats retreat from the cross | Silver Bolt hits at 1,015 ms. Compare recent healing this round and last round against the unmodified shot. |
| Common 3 | mermaid | A scallop shell opens | Undertow follows a basic at 678 ms. A wave carries the ally one or two clear squares toward her. Holding cancels the pull. |
| Common 3 | bigfoot | Ferns and footprints | Safe Passage moves two allies back together from 401 to 1,120 ms. Both stay put if either landing is contested. |
| Common 3 | monster | Two electrodes arc | Take the Blow places the Monster in the path of the largest direct attack. The second, smaller shot still reaches Mulan. |
| Common 3 | tortoise | Two lily pads part | Shell limits total direct damage to 1. A cracked scute remains visible to show the spent charge even with no incoming hit. |
| Rare 1 | alexander | Macedonian sun rays | Companion Charge shields a neighbor who also committed a forward step. Damage resolves at 721 ms before the steps or clash. |
| Rare 1 | beowulf | Broken tusks part | Grapple locks the pair. Only an attempted step triggers 2 damage. A committed basic can still hit him. |
| Rare 1 | napoleon | Tricolor and field gun wheel | Covering Fire flags the old square. If the ally retreats, the shells hit enemies adjacent to it after movement at 1,197 ms. |
| Rare 1 | holmes | Lamplight through fog | Deduction compares a public prediction with the revealed order. A correct call gives the nearest teammate 3 shield. |
| Rare 2 | nemo | A brass porthole rises | Dive hides Nemo through the volley, including area hits. The board draws only the old cell until 1,402 ms, then reveals his resurfacing. |
| Rare 2 | jekyll | Two colored silhouettes merge | Transformation spends 2 hearts at 659 ms. Two green pips indicate the lasting basic bonus. Next hit shows a real second exchange at 1,588 ms. |
| Rare 2 | frost | Ice spires grow beneath the scarf | Ice Trail coats his starting square. An enemy entering in the next exchange is marked frozen for the following round. An ally leaves the ice armed. |
| Rare 2 | perseus | Serpents turn to stone | Mirror Shield reflects the attempted sleep or binding at the existing shield. A normal attack deals its usual damage. |
| Legendary | heimdall | Aurora and bridge towers | Bifröst runs one or two squares along home. In Contest, the two claims collide and both return before scoring. |
| Legendary | merlin | A book projects a constellation | Foresight opens a pair of doorways. Only a basic on the protected ally triggers relocation before contact. |

## Integration contract

The offline builder records.cjs constructs legal ten-unit examples with board/core.cjs, calls resolveRound, then takes sceneFor(result, 0). The browser loads records.js without a match engine or private orders. These are curated review situations. Their outcomes do not generalize to arbitrary live plans. The host remains responsible for legality, cost, hidden information, collisions, survival, protection, scores and statuses.

```js
import {createScene} from './scene.js'
const render = await createScene(canvas) // 420 × 468 logical pixels
render({id:'hook',phase:'cast',trial:'run',time:1070,home:3,day:true,reduced:false})
```

The optional second argument to render is a normalized viewer snapshot matching fixture in events.js. Supply unit references, current and final hearts, per-hit loss and impact time, healing, source and destination cells, phase, success or clash, trigger status and marks. Keep shared identity for each unit across arrays. Retain seat prefixes for identity and strip them only for asset lookup. Home is zero-based. Day selects Laurel Falls.

Render from the host's one playback clock. Use terrain and floor marks, actors sorted by foot position and lift, foreground effects, then bars. Replace isolated review clocks with the corresponding reveal, escape, damage, move, displacement, delayed and result beats. The step for an escape is visually discontinuous. Never infer a continuous route. A visual lunge, substitution or pounce never changes an occupied cell. Replace the current sample IDs, bar offsets and attack directions with host-provided recipients, sockets, occlusion checks and mirrored projections for the second seat.

The Frost and Jekyll follow-ups compress two exchanges on the review timeline. In a match, retain the ice mark and damage bonus between rounds and take the next result from the referee. The Nemo study uses the acting viewer and compares the same rendered scene for different reserved cells until reveal. For an opposing viewer, never ship the acting seat record, labels or landing choices. Accept the rival projection with no pawn or steps during absence and reveal only the supplied final location at round end.

Frames have no independent effect timers. Stop the current request and replace the snapshot to interrupt or cancel. Skip and reduced motion use the resolved end of each phase. The player caps playback at 24 fps and sleeps while paused, offscreen, hidden or finished. Rasterization uses integer pixels with cached terrain and source poses. Browser performance measurements do not establish physical phone heat or battery use.

## Handoff to the motion artist

Keep the existing 112 × 96 tiles, (56, 96) foot anchor and nearest-neighbor sampling. See outscale/art/fighter-animation.md and the approved Leonidas linked cels. The review uses stock clips as authored. No source atlas has been edited.

- Alice needs a vial near her lifted hand. Her intentional shrinking retains proportions. Hook needs a wrist cue near 422 ms. Keep the hook line separate from the original cuff. For Houdini, use one covered cut under each curtain. Einstein’s hand lights the nocked arrow from 341 to 521 ms. The stock gestures lead into Robin’s 490 ms release cel at study time 537 ms. Use the palm, nock and actual release event when those sockets are available. Move the shaft, trail and ground shadow together. Only a real shield invokes the blue crest.
- Follow Bunyan's axe through the first impact near 838 ms. Shere Khan's paws lead the short leap. Spartacus uses the sword contact before any advance. Van Helsing needs a separate bolt release at 604 ms.
- The Mermaid's hand points along the current. Keep the rider above the crest. A Bigfoot carry pose can replace the temporary sling. The Monster steps across the intended victim then returns after contact. Tortoise can supply a tucked idle for the shell.
- Alexander uses the existing mounted walk. Beowulf's forward hand needs a hold during contact. Napoleon's pointing hand cues the volley around 784 ms. Use Holmes's magnifier as the lens origin.
- Nemo uses two waterline cuts. Jekyll raises his vial before the health cost. Jack leaves the trail at his old pivot. Perseus catches the reflected effect at the shield face.
- Preserve Heimdall's horn pose until travel and release the first bridge band beneath his feet. Merlin's book opens at the extended palm before either doorway activates.

## Editing and validation

The authored drawings are in arrivals.js, signatures.js and detail.js. Edit effect clocks in events.js and actor staging in scene.js. field.js projects the terrain and caches sprites. pixels.js supplies the raster primitives. The included assets, clips.js, player.js, landscape.js and records.js are generated. No build step is needed for playback.

```sh
python3 prepare.py /path/to/v2-checkout
node records.cjs /path/to/v2-checkout
node --test --test-isolation=none events.test.mjs
python3 offline.py /tmp/Pantheon-Journeys.html
python3 -m http.server 3000 --bind 127.0.0.1
```

Run `python3 review.py http://127.0.0.1:3000/ /tmp/Pantheon-Journeys.html` in a second shell with Python Playwright and Chromium. The 24 event checks cover the 22 abilities, tier clocks, seven placements and seeking. Browser tests cover 12 viewports, both maps, 10-unit scenes, every example, touch placement, cancellation, slow playback, repeatability, reduced motion, Nemo's hidden return and 88 offline frame comparisons.
