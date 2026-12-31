# Pantheon · Fables

This standalone study covers the final 22 recruits, with one arrival, one signature and three playable signature examples each. Sources were read from the local `docs/pantheon-board-redesign` checkout fast-forwarded to `main` at `e4fae80`. The seven earlier arrivals under rarity discussion are outside this directory. No changes are required to the live board, fighter clips, roster, rules or deployment.

## Play

Open the self-contained Pantheon-Fables.html or serve this folder with `python3 -m http.server 3000 --bind 127.0.0.1`. Start at `/` on that server. The existing server rooted in the parent study uses `/fables/`. Append `?fighter=baba` or `?fighter=odysseus&phase=cast` to select a portrait and phase.

The first frame is a still. Play starts the whole clip. Choose Common or Rare to switch tiers and tap the selected tier to advance. Arrows move through all seven pages. Tap a portrait or a left-edge square for a summon. Use the selector for any of the seven home squares. Undo immediately removes a placement and Restore restarts it.

Each fighter's named ability sits beside Summon. The three buttons below the description switch examples. For multi-round effects, select the next example when ready. A persistent state stays visible until the reviewer advances or interrupts. All phase lengths are presentation times. No planning deadline runs in the preview.

Use the scrubber, skip, replay, quarter or half speed and the settings menu for loop or reduced motion. Switching arenas preserves time and placement. Each frame uses the same 420 × 468 projection in both orientations. Space and R control play and replay outside form controls.

## Direction and coverage

Commons use 620 ms for one local gesture. Rares have 830 ms for a second beat with a stronger silhouette and ground response. Effects use hard-edged color clusters, anchored shadows, broken reflections, dust or debris. The source fighters are drawn directly from the unmodified sprite atlases.

| Fighter | Entrance | Signature and review cases |
| --- | --- | --- |
| Amelia Earhart | A red aircraft and its passing shadow | Reconnaissance guides Robin's arrow over Leonidas. Compare a clear hit, armor and interruption by Medusa. |
| Hannibal Barca | An elephant standard rises in the dust | Over the Alps clears a rival or ally on the flank. Competing steps prevent the landing. |
| Leonardo da Vinci | A winged mechanism unfolds | Pulley draws Mulan one or two rows on a winch. A prior step can occupy the landing. |
| Arsène Lupin | A stolen jewel disappears into a silk hat | The Heist transfers actual protection before the club lands. Compare 3, 1 and 0. |
| Mowgli | Ferns part for the pair | Wolf Pack guards an ally, bites an entering enemy or watches the other flank. |
| The Mummy | Linen unravels beneath a gold burial mask | Binding Wraps arrests a retreat or sidestep. A club swing still lands. |
| The Third Little Pig | Brick courses fall into place | Brick Shelter builds, crumbles on entry or expires after its second round. |
| Pied Piper | Rats follow the first notes | Follow Me marks a square and previews a pull. The same target can move first or be blocked. |
| Puss in Boots | A coin flips from the bag | Wide Eyes strips shield and weakens the basic. Compare no armor and Hold. |
| The Sandman | A crescent sheds sand | Sleep Dust cancels a shot, lingers on Hold or ends on damage. |
| Tinker Bell | A pink flower opens | Pixie Dust grants 3 next-round shield only after a failed step due to collision. |
| The Tooth Fairy | A tooth glints on a pillow | Lost Tooth heals a wounded ally on Hold. The clips show full healing, the health cap and another incoming hit. |
| Big Bad Wolf | Straw blows across the paving | Huff and Puff sweeps three cells. Cover and shields break while the fourth square stays outside the gust. |
| Achilles | Bronze comes ashore in the surf | Duel marks Hercules. Choose their next exchange to see a mutual basic pair or a one-way strike. |
| King Arthur | Excalibur rises as the stone splits | Round Table protects four, three or two touching allies. Mulan tests the shield with an incoming hit. |
| Baba Yaga | A hut strides through chimney smoke | Walking Hut swaps with Mulan on Hold. Test two directions and a hit before displacement. |
| Dracula | A coffin opens into a flight of bats | Night Bite carries back only actual hearts lost. Try zero, one and two points of protection. |
| Gilgamesh | A glazed lion gate divides | Stand Alone raises stones toward the nearest enemy. Compare distance, a closer target and full protection. |
| Odysseus | Striped sail and banks of oars | Trojan Horse stays sealed until the separately selected planning example. A contested horse never deploys. |
| Peter Pan | He catches up with his lost shadow | Happy Thought lifts Mulan over Tin in two directions. A prior step can block the landing. |
| The Snow Queen | A crystal throne rises and breaks | Ice Wall closes two adjacent tiles across or along a lane. Thaw shows the following round end. |
| Wicked Witch of the West | Green smoke curls from a bubbling cauldron | Winged Monkeys pass the front guard and hit the rearmost fighter. Compare lanes and armor. |

## Integration and fighter handoff

The board handoff, board-design.md, board/RULES.md, board-abilities.md and collection-ideas.md govern timing and outcomes. The labels and short rules come from the same name join as the game in board/roster.cjs. The working tiers come from board/rarities.json. All scripts here are review-only.

1. `records.cjs` sets up isolated positions with the actual v3 board API, validates orders through the resolver, and saves a subset of `sceneFor(result.scene,0)`. Only the projection reaches the renderer. Do not forward raw plans, full simulation state or hidden rival information. Previous public marks are included for the follow-up clips.
2. Import `createScene` from `scene.js` and `fixture` from `events.js`. The renderer accepts a state such as `{id:'piper',phase:'cast',trial:'1',day:true,home:3,time:1092,reduced:false}` and a sampled scene. Call `render(state,fixture(state,projection))` with the same shape as the projected examples. The review defaults to a recorded example if no projection is supplied. Use the host's viewer coordinates and seat transform when integrating. This subset and the examples assume the reviewed matchups and left-seat orientation. Live use requires the host's full actor registry and scheduling.
3. Playback reads actual hits, HP, shield use, heals, steps, failed claims and marks. The floor pass precedes actors sorted by depth and lift. Foreground props render below final health indicators. The clock never applies game damage, grants a shield, or commits a move. Reduced motion samples the settled state. To interrupt, discard elapsed time and paint the replacement state. The review stops timers when hidden, offscreen or paused. Drawing is limited to 24 fps. Ground plates and source cels are cached. Physical-phone thermal and battery behavior is unmeasured.
4. A horse fills an available slot. The public arrival has nine visible fighters and a horse. The contested example needs an open slot on both sides, so it has eight visible fighters. Neither contains a passenger ID. Never emit a passenger shadow, status pip or walk before the next planning position. The separate next-round example uses only an already public board plus the prior horse square. In a connected match the server must withhold the future snapshot. The normal summons and all other examples start with ten fighters.
5. Reuse existing idle, walk, attack, damage and defeat clips. No fighter sheet edits are requested. For pose coordination, keep the sole and weapon anchors. Robin releases at the 490 ms bow cel before his shot. Leonardo needs an extended hand from 300 to 720 ms, the Mummy reaches before the wrap tightens at 560 ms, the Piper holds his flute during the pull, and the Witch points before the dive. If the fighter team supplies optional held casting cels, keep ropes, linen, notes and creatures separate. The effects layer owns those props, local light, vault arcs and landing dust.

## Editing and tests

`arrivals.js` and `signatures.js` contain the individual effects, with palette and reusable drawings in `detail.js`. `events.js` defines the cosmetic timings. `scene.js` samples poses and layers. `field.js` owns the projection. The source package includes the art subset and generated data, so serving the study and rebuilding the standalone HTML require no repository access.

Run from this directory, with Node 24 and Python 3 available.

```sh
node --test --test-isolation=none events.test.mjs
python3 offline.py /tmp/Pantheon-Fables.html
python3 -m http.server 3000 --bind 127.0.0.1
```

With the server running, the browser checks use Python Playwright and Chromium. The optional silent reel also needs Pillow, DejaVu fonts and FFmpeg.

```sh
python3 review.py http://127.0.0.1:3000/ /tmp/Pantheon-Fables.html
python3 film.py http://127.0.0.1:3000/ /tmp/Pantheon-Fables.mp4
```

Refresh the source data only when the board or art changes. From the project tree, `python3 prepare.py /path/to/outscale` takes the repository root. `node records.cjs /path/to/outscale/outscale/pantheon/board` takes the board directory. Rebuild the offline copy after edits.
