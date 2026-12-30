# Pantheon • Common and Rare effects

This isolated review covers eight fighters, sixteen animations and 25 playable outcomes. The preview is under outscale/studies/pantheon-effects/eight on docs/pantheon-board-redesign at 6f61d52. It runs without the beta or the shared board. No original fighter sheets, roster values or engine files were changed.

## Using the preview

Serve this directory with `python3 -m http.server 3000 --bind 127.0.0.1` and open http://127.0.0.1:3000/. Use /eight/ when serving the parent. The single offline HTML copy needs no server. Select Common or Rare and tap a portrait. Tap any left-edge home square or use the menu to move the summon. Undo cancels a placement. To open a specific card directly, append ?fighter= and one of the IDs in the table below.

Tap the ability name beside Summon. The buttons below the description replay different legal examples. The board projects from the left seat, with A–G running left to right and 1–7 top to bottom. Choose Ashen Strand or Laurel Falls in the top menu. Changing the arena keeps the current playback position.

The transport supports play, pause, seek, skip, replay and ¼×, ½× and 1× speeds. Playback settings include loop and reduced motion. The latter displays the result immediately. Changing the hero, tier, placement or outcome interrupts the previous sequence. Space toggles playback and R replays when the body has focus.

## Sources and design

The art, animation timings, portraits, player, terrain and public simulation records were prepared from nick-kann/outscale main at 659b809, the 90-fighter board revision. A comparison with the subsequent main change found no changes to the fighter rules or art. Read outscale/pantheon/PANTHEON-HANDOFF.md, board-design.md, board-abilities.md, collection-ideas.md and board/RULES.md together. The current board implementation governs the examples. The proposed tier split in roster.md is provisional. All eight retain their original Common or Rare grouping under that proposal. The 620 ms Common and 830 ms Rare clocks come from board/arrivals.js. The Common effects concentrate around a weapon or footfall. The Rare effects use secondary motion and a larger local footprint.

| ID | Arrival | Signature and timing |
| --- | --- | --- |
| leonidas | Spear plant, grit and a glint along the bronze rim | Shield Wall gives Leonidas 3 protection and his three adjacent allies 2 each. At 842 ms, basic hits are absorbed and he may hit for 2. Lion’s Blow breaks through for 2. |
| mulan | Quick steel draw through plum petals | Flank trails her red sash along one forward diagonal. Movement runs from 221 to 684 ms. Two claims bounce back. A clear G5 finish scores. |
| robin | A forked oak branch parts in front of the bow | Thread the Needle checks wounds at lock. The arrow clears Leonidas and lands at 980 ms. Try healing after lock or absorbing 3 with Aegis. |
| nightingale | Moths circle the lit lantern and light catches the pavement | Field Dressing throws a roll of linen over Mulan. The wrap and heart gain resolve at 716 ms, before incoming damage at 1,120 ms. The gain is capped at max HP. |
| cerberus | Hot paw marks and snapping chains | Three Heads guards three forward squares. After movement at 612 ms, jaws strike the actual occupants at 1,090 ms. Review three, two and zero targets. |
| cyclops | Rocks rise and collapse under his weight | Boulder separates from the raised arms at 828 ms. The stone arcs over one occupied square, hitting exactly two away at 1,320 ms. Check both axes and Aegis. |
| midas | Stacks of gold with coins passing around the crown | Golden Touch converts an adjacent basic hit into 2 team energy, capped at 9. The meter shows the resolved gain. Lion’s Blow remains a lethal 5-point signature. |
| cheshire | A striped tail uncoils to reveal the cat | Only a Grin takes the first direct shot at 806 ms. A second hit or an area attack still damages the cat. The sideways step at 951–1,381 ms can collide independently. |

## Gameplay integration

records.cjs obtains legal orders from board/core.cjs in a separate checkout, runs resolveRound and keeps a small projection of sceneFor(scene, 0). The preview ships recorded public outcomes. It cannot adjudicate arbitrary orders or expose private plans. The referee remains responsible for legality, energy, charges, guard values, collision, victories and survival.

Call `const render = await createScene(canvas)` from scene.js on a 420 × 468 logical board. An example frame is `render({id:'cyclops',phase:'cast',trial:'over',home:3,day:false,time:933,reduced:false})`. Pass an optional second argument with the normalized view from fixture in events.js. For the host, replace the fixture with the approved viewer stream. Supply the caster, target, units, protected and final hearts, actual losses, shield recipients, movement records, decoy interception, score and energy delta. Link hit and movement references to the same unit objects. Keep the seat prefix for identity and remove it only for asset lookup. Reverse forward direction, weapon sockets and gold-bar placement for the opposite seat.

Shield Wall recipients in these controlled samples are identified by damage blocked and remaining protection. An engine adapter should supply the actual sources. Likewise use an explicit decoy interception event instead of the fixture builder’s known example of one canceled direct hit. Derive bite locations from the resolved caster position. Follow the host’s phase events when several abilities happen together. Never apply damage from the playback clock.

The preview draws terrain, ground marks, foot-sorted units, foreground effects and status bars in that order. Time is deterministic. Switching snapshots clears transients, so no separate effect timers need canceling. Reuse the host clock on integration. The standalone scheduler caps playback at 24 fps and suspends when paused, hidden, offscreen or finished. Palette highlights and sliced poses use the cached cels without modifying the source. Both layouts use the full board.

## Motion handoff

Use the original 112 × 96 fighter tiles anchored at (56, 96), with nearest-neighbor playback. See outscale/art/README.md and outscale/art/fighter-animation.md. The preview imports the existing motion clips without editing them. No replacement locomotion, attack, defeat or damage clips are included.

- For Leonidas, retain the spear windup and release for the optional strike. A dedicated shield brace could replace the held attack preparation during the no-strike case.
- Mulan uses the current sword swing and walking frames. A forward diagonal step can reuse the same projected foot anchor.
- Robin’s arrow starts just as the baked projectile clears the bow. The export should supply a fletching release cue near 580 ms. Florence needs the raised lantern socket during the 300–460 ms portion of her attack.
- Cerberus uses the three jaw origins on the existing lunge. For Cyclops, attack cel 17 has an empty row gap between the hands and the stone. The renderer clips just the held cel at the gap, then draws the released stone from that cel. A dedicated empty-handed recovery and independent projectile layer would remove the need for the temporary hold.
- Midas uses the scepter tip at the end of his reach. Cheshire uses a separate grin and a fading copy of his body. The cat always retains a public position. There is no hidden movement in this signature.

## Files and verification

arrivals.js and signatures.js contain the hand-authored effect drawings and timing. detail.js holds shared props and lighting. pixels.js provides integer rasterization. field.js handles projection and sprite caching. Generated files include assets, clips.js, player.js, landscape.js and records.js. The input art and cards retain OUTSCALE provenance.

To refresh from the reference checkout and rebuild, run the following in this directory.

```sh
python3 prepare.py /path/to/v2-checkout
node records.cjs /path/to/v2-checkout
node --test --test-isolation=none events.test.mjs
python3 offline.py /tmp/Pantheon-Eight.html
python3 -m http.server 3000 --bind 127.0.0.1
```

From another shell with Python Playwright and Chromium installed run `python3 review.py http://127.0.0.1:3000/ /tmp/Pantheon-Eight.html`. This checks 12 viewport sizes, all choices on both maps, ten-unit scenes, touch placement, replay equality, undo, interruption, reduced motion and 32 offline comparisons. The reported draw costs are for headless Chromium. Physical handset power use remains unmeasured.
